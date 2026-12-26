import { env } from "cloudflare:workers";
import { runInDurableObject, runDurableObjectAlarm, createExecutionContext, waitOnExecutionContext } from "cloudflare:test";
import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import worker from "../src/index";

beforeEach(() => {
  vi.spyOn(globalThis, "fetch").mockImplementation(async () => new Response(null, { status: 202 }));
});
afterEach(() => { vi.restoreAllMocks(); });

const url = "https://clearcast.pistacks.com/api/webhooks/polar";
const secret = "test-key-for-polar";
const configured = { ...env, POLAR_WEBHOOK_SECRET: "whsec_" + btoa(secret) };
const product_id = env.POLAR_PRODUCT_PRO_ID;

async function send(request: Request, bindings: Env = configured) {
  const ctx = createExecutionContext();
  const response = await worker.fetch(request, bindings, ctx);
  await waitOnExecutionContext(ctx);
  return response;
}

async function signed(type: string, data: object, offset: number | string = 0, timestamp = new Date().toISOString()) {
  const body = JSON.stringify({ type, timestamp, data: { product_id, ...data } });
  const id = crypto.randomUUID();
  const time = typeof offset === "string" ? offset : Math.floor(Date.now() / 1000) + offset;
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = await crypto.subtle.sign("HMAC", key, encoder.encode(`${id}.${time}.${body}`));
  return new Request(url, { method: "POST", body, headers: {
    "webhook-id": id, "webhook-timestamp": String(time),
    "webhook-signature": "v1,invalid v1," + btoa(String.fromCharCode(...new Uint8Array(mac)))
  } });
}

function state(id: string, kind = "subscription") {
  return env.POLAR_ENTITLEMENTS.get(`entitlement:${kind}:${id}`, "json");
}

describe("Polar fulfillment", () => {
  it("serves JSON health", async () => {
    const response = await send(new Request("https://clearcast.example/health"));
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ ok: true });
  });

  it.each(["GET", "HEAD", "OPTIONS", "PUT"])("rejects %s", async method => {
    const response = await send(new Request(url, { method }));
    expect(response.status).toBe(405);
    expect(response.headers.get("Allow")).toBe("POST");
  });

  it.each([undefined, "8", "262145"])("caps streamed bodies with length %s", async length => {
    const body = new ReadableStream({
      start(controller) {
        controller.enqueue(new Uint8Array(262144));
        controller.enqueue(new Uint8Array(1));
        controller.close();
      }
    });
    const headers = new Headers();
    if (length) headers.set("content-length", length);
    expect((await send(new Request(url, { method: "POST", headers, body }))).status).toBe(413);
  });

  it.each([-310, 310])("rejects signed timestamps offset by %i seconds", async offset => {
    expect((await send(await signed("order.paid", { id: "old" }, offset))).status).toBe(401);
  });

  it("fails closed without a secret, signature, or matching raw body", async () => {
    const request = await signed("order.paid", { id: "bad" });
    expect((await send(request.clone(), env)).status).toBe(401);
    const changed = new Request(url, { method: "POST", headers: request.headers, body: (await request.clone().text()) + " " });
    expect((await send(changed)).status).toBe(401);
    request.headers.delete("webhook-signature");
    expect((await send(request)).status).toBe(401);
    expect(await state("bad", "order")).toBeNull();
  });

  it("serializes duplicate ordinary checkouts and processes refunds without metadata", async () => {
    const data = { id: "purchase", subscription_id: "sub1", customer: { id: "customer1", email: "private@example.org" } };
    const request = await signed("order.paid", data);
    const responses = await Promise.all([send(request.clone()), send(request)]);
    expect(responses.map(r => r.status)).toEqual([200, 200]);
    expect(await Promise.all(responses.map(r => r.json()))).toEqual(expect.arrayContaining([
      { result: "activated" }, { result: "duplicate" }
    ]));
    const record = await state("sub1");
    expect(record).toMatchObject({ tier: "pro", customerId: "customer1" });
    expect(JSON.stringify(record)).not.toContain("private");
    expect((await send(await signed("order.refunded", data))).status).toBe(200);
    expect(await state("sub1")).toMatchObject({ tier: "free" });
  });

  it("ignores unrelated products and pending orders", async () => {
    for (const data of [{ product_id: "other", paid: true }, { product_id: null, paid: true }, { paid: false }]) {
      const response = await send(await signed("order.created", { id: "pending", ...data }));
      expect(await response.json()).toEqual({ result: "ignored" });
    }
    expect(await state("pending", "order")).toBeNull();
  });

  it("supports paid standalone orders and raw secrets", async () => {
    const bindings = { ...env, POLAR_WEBHOOK_SECRET: secret };
    expect((await send(await signed("order.created", { id: "solo", paid: true }), bindings)).status).toBe(200);
    expect(await state("solo", "order")).toMatchObject({ tier: "pro" });
  });

  it("tracks plan changes, preserves workspace and rejects stale updates", async () => {
    const id = "sub2";
    const data = { id, status: "active" };
    await send(await signed("subscription.created", { ...data, metadata: { workspace_id: "ws1" } }));
    expect(await state(id)).toMatchObject({ tier: "pro" });
    await send(await signed("subscription.updated", { ...data, product_id: env.POLAR_PRODUCT_ENTERPRISE_ID }));
    expect(await state(id)).toMatchObject({ tier: "enterprise", workspaceId: "ws1" });
    await send(await signed("subscription.updated", data, 0, "2020-01-01T00:00:00Z"));
    expect(await state(id)).toMatchObject({ tier: "enterprise" });
    await send(await signed("subscription.revoked", { id }));
    expect(await state(id)).toMatchObject({ tier: "free" });
  });

  it("does not reopen revoked subscriptions or refunded orders on redelivery with a new ID", async () => {
    for (const [kind, revoke, grant] of [
      ["order", "order.refunded", "order.paid"],
      ["subscription", "subscription.revoked", "subscription.active"]
    ] as const) {
      const id = "terminal-" + kind;
      await send(await signed(revoke, { id }, 0, "2025-01-01T00:00:00Z"));
      const response = await send(await signed(grant, { id }));
      expect(await response.json()).toEqual({ result: "ignored" });
      expect(await state(id, kind)).toMatchObject({ tier: "free" });
    }
  });

  it("honors scheduled cancellation and downgrades on immediate cancellation", async () => {
    const id = "sub3";
    await send(await signed("subscription.active", { id }));
    expect(await state(id)).toMatchObject({ tier: "pro" });
    const end = Date.now() + 60000;
    await send(await signed("subscription.canceled", { id, cancel_at_period_end: true, ends_at: new Date(end).toISOString() }));
    expect(await state(id)).toMatchObject({ tier: "pro", expiresAt: end });
    await send(await signed("subscription.canceled", { id }));
    expect(await state(id)).toMatchObject({ tier: "free" });
  });
});

const billing = { ...configured, POLAR_RECEIPT_SECRET: "test-receipt-key".repeat(3) };

async function receipt(id: string, kind = "subscription") {
  const message = `cc1.${kind}.${id}`;
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", encoder.encode(billing.POLAR_RECEIPT_SECRET),
    { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(message));
  return "Bearer " + message + "." + Array.from(new Uint8Array(signature), n => n.toString(16).padStart(2, "0")).join("");
}

const demoSession = crypto.randomUUID();
function api(path: string, authorization?: string, payload?: object) {
  return send(new Request(new URL(path, url), {
    method: payload ? "POST" : "GET",
    headers: { "Content-Type": "application/json", cookie: `__Host-cc-demo=${demoSession}`, ...(authorization ? { authorization } : {}) },
    body: JSON.stringify(payload)
  }), billing);
}

describe("Consumption of Polar receipts", () => {
  const lookup = "/api/v1/entitlement";
  it("rejects unsigned or altered identifiers before lookup and never reads a grant from KV", async () => {
    const token = await receipt("private");
    await env.POLAR_ENTITLEMENTS.put("entitlement:subscription:private", JSON.stringify({ tier: "enterprise" }));
    for (const auth of [undefined, "Bearer private", token.replace("private", "other")]) {
      expect((await api(lookup + "?id=private", auth)).status).toBe(401);
    }
    const response = await api(lookup, token);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(await response.json()).toEqual({ tier: "free", monthlyTokens: 50000 });
    expect((await api(lookup, token, {})).status).toBe(405);
  });

  it("applies live quota to compile and snapshot per caller, including upgrades and immediate revocation", async () => {
    const id = "paid-board";
    const token = await receipt(id);
    const board = "/api/v1/boards/" + id;
    const stub = env.FORMULA_BOARD_DO.getByName(`demo:${demoSession}:${id}`);
    await stub.configureTokenLimit(250000, 60000);
    await send(await signed("order.paid", { id: "payment", subscription_id: id }));
    const result = await api("/api/v1/compile", token, { boardId: id, prompt: "Sum subitem costs" });
    expect(await result.json()).toMatchObject({ tier: "pro", quota: { tokenLimit: 250000, quotaExhausted: false } });
    expect(await (await api(board)).json()).toMatchObject({ tier: "free", quota: { tokenLimit: 50000, quotaExhausted: true } });
    await send(await signed("subscription.updated", { id, status: "active", product_id: env.POLAR_PRODUCT_ENTERPRISE_ID }));
    expect(await (await api(board, token)).json()).toMatchObject({ tier: "enterprise", quota: { tokenLimit: 2500000 } });
    const rpc = await api("/mcp", token, { jsonrpc: "2.0", id: 1, method: "tools/list" });
    expect(await rpc.json()).toMatchObject({ result: { _meta: { tier: "enterprise" } } });
    await send(await signed("subscription.revoked", { id }, 0, "2020-01-01"));
    expect(await (await api(lookup, token)).json()).toEqual({ tier: "free", monthlyTokens: 50000 });
  });

  it("blocks delayed refunded payments across intervening subscription updates", async () => {
    const id = "late-refund";
    const token = await receipt(id);
    const order = { id: "first", subscription_id: id };
    await send(await signed("order.paid", order, 0, "2025-01-01"));
    await send(await signed("subscription.active", { id }, 0, "2025-01-03"));
    await send(await signed("order.refunded", order, 0, "2025-01-02"));
    await send(await signed("subscription.active", { id }, 0, "2025-01-04"));
    expect(await (await api(lookup, token)).json()).toMatchObject({ tier: "free" });
    await send(await signed("order.paid", { ...order, id: "second" }, 0, "2025-01-05"));
    await send(await signed("order.paid", { ...order, product_id: env.POLAR_PRODUCT_ENTERPRISE_ID }));
    expect(await (await api(lookup, token)).json()).toMatchObject({ tier: "pro" });
  });

  it("rejects conflicting product IDs and respects standalone order receipts", async () => {
    const id = "single";
    const token = await receipt(id, "order");
    await send(await signed("order.paid", { id, product: { id: "unrelated" } }));
    expect(await (await api(lookup, token)).json()).toMatchObject({ tier: "free" });
    await send(await signed("order.paid", { id }));
    expect(await (await api(lookup, token)).json()).toMatchObject({ tier: "pro" });
    await send(await signed("order.refunded", { id }));
    expect(await (await api(lookup, token)).json()).toMatchObject({ tier: "free" });
  });

  it("silently rejects empty or missing signatures", async () => {
    const spy = vi.spyOn(globalThis, "fetch");
    const warn = vi.spyOn(console, "warn");
    try {
      for (const headers of [new Headers(), new Headers({ "webhook-signature": " " })]) {
        expect((await send(new Request(url, { method: "POST", body: "{}", headers }))).status).toBe(401);
      }
      expect(spy).not.toHaveBeenCalled();
      expect(warn).not.toHaveBeenCalled();
    } finally {
      spy.mockRestore();
      warn.mockRestore();
    }
  });
});

it("keeps a renewal active when an older invoice is refunded later", async () => {
  const subscription_id = "renewal";
  const first = { id: "earlier", subscription_id, created_at: "2025-01-01" };
  const renewal = { id: "later", subscription_id, created_at: "2025-02-01" };
  await send(await signed("order.paid", first, 0, "2025-01-01"));
  await send(await signed("order.paid", renewal, 0, "2025-02-01"));
  await send(await signed("order.refunded", first, 0, "2025-02-02"));
  expect(await state(subscription_id)).toMatchObject({ orderId: "later", tier: "pro" });
  await send(await signed("subscription.canceled", { id: subscription_id }, 0, "2025-02-03"));
  await send(await signed("order.paid", renewal, 0, "2025-02-04"));
  expect(await state(subscription_id)).toMatchObject({ tier: "free" });
});

function payment(id: string) {
  return env.POLAR_BILLING.getByName("checkout_paid:" + id);
}

describe("Polar payment reporting", () => {
  it.each(["", "123", "1e9", "1234567890.0", "invalid"])("rejects missing or malformed timestamp %s", async time => {
    const request = await signed("order.paid", { id: "malformed" }, time);
    if (!time) request.headers.delete("webhook-timestamp");
    expect((await send(request)).status).toBe(401);
    expect(await runDurableObjectAlarm(payment("malformed"))).toBe(false);
  });

  it.each([-300, 300])("accepts the timestamp boundary %i and multiple signatures", async offset => {
    const now = Date.now();
    vi.spyOn(Date, "now").mockReturnValue(now);
    const request = await signed("unknown", {}, offset);
    const mac = request.headers.get("webhook-signature")!.split(" ")[1];
    request.headers.set("webhook-signature", "v1," + btoa("x".repeat(32)) + "\t" + mac);
    expect((await send(request)).status).toBe(200);
  });

  it("acknowledges foreign, conflicting and unhandled events without side effects", async () => {
    const id = "ignored";
    for (const [type, data] of [
      ["order.paid", { product_id: "other" }],
      ["order.paid", { product_id: "other", product: { id: product_id } }],
      ["order.paid", { product: { id: env.POLAR_PRODUCT_ENTERPRISE_ID } }],
      ["subscription.active", { product: { id: "other" } }],
      ["order.created", { paid: false }],
      ["order.updated", {}]
    ] as const) {
      const response = await send(await signed(type, { id, ...data }));
      expect(response.status).toBe(200);
      expect(await response.json()).toEqual({ result: "ignored" });
    }
    expect(await state(id)).toBeNull();
    expect(await state(id, "order")).toBeNull();
    expect(await runDurableObjectAlarm(payment(id))).toBe(false);
  });

  it("counts each order once across concurrent deliveries, active subscriptions and renewals", async () => {
    const subscription_id = "recurring";
    await send(await signed("subscription.active", { id: subscription_id }));
    expect(await runDurableObjectAlarm(payment(subscription_id))).toBe(false);
    expect(fetch).not.toHaveBeenCalled();
    for (const [id, digest] of Object.entries({
      initial: "ac1b5c0961a7269b6a053ee64276ed0e20a7f48aefb9f67519539d23aaf10149",
      renewed: "b50946a2af60a94cb1c8546d31bd44be5b3991a5591b336f2e7bb26a30df9baa"
    })) {
      const data = { id, paid: true, total_amount: 7900, subscription_id, product_id: undefined, product: { id: env.POLAR_PRODUCT_ENTERPRISE_ID } };
      const requests = await Promise.all([signed("order.paid", data), signed("order.created", { ...data, paid: true })]);
      for (const request of requests) {
        request.headers.set("User-Agent", "curl/8");
      }
      expect((await Promise.all(requests.map(request => send(request)))).map(r => r.status)).toEqual([200, 200]);
      expect(await runDurableObjectAlarm(payment(id))).toBe(true);
      expect(fetch).toHaveBeenLastCalledWith("https://ops.pistacks.com/v1/ingest", expect.objectContaining({
        method: "POST", redirect: "manual",
        headers: { "Content-Type": "application/json", "Idempotency-Key": "clearcast-monday:checkout_paid:" + digest }
      }));
      expect(JSON.parse(String(vi.mocked(fetch).mock.lastCall?.[1]?.body))).toEqual({
        app: "clearcast-monday", kind: "funnel", stage: "checkout_paid", isBot: false,
        route: "/api/webhooks/polar", context: "enterprise", order_id: digest, paid: true, totalAmountCents: 7900
      });
      await send(await signed("order.paid", data));
      expect(await runDurableObjectAlarm(payment(id))).toBe(false);
    }
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(await state(subscription_id)).toMatchObject({ tier: "enterprise" });
  });

  it.each([
    { paid: undefined }, { paid: "true" }, { paid: false }, { total_amount: undefined },
    { total_amount: 0 }, { total_amount: -1 }, { total_amount: 1.1 }, { total_amount: "19" },
    { total_amount: Number.MAX_SAFE_INTEGER + 1 }, { subtotal_amount: 1900, discount_amount: 1900 },
    { refunded_amount: 1900 }, { sandbox: true }, { is_test: true }, { livemode: false },
    { metadata: { internal: "1" } }, { metadata: { source: "preview-build" } },
    { customer: { metadata: { isSynthetic: true } } }, { environment: "sandbox" }
  ])("suppresses invalid payment evidence %j", async overrides => {
    const id = crypto.randomUUID();
    await send(await signed("order.paid", { id, paid: true, total_amount: 1900, ...overrides }));
    expect(await runDurableObjectAlarm(payment(id))).toBe(false);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("ignores created, preview and internal deliveries even with positive totals", async () => {
    const data = { id: "excluded", paid: true, total_amount: 1900 };
    await send(await signed("order.created", data));
    const request = await signed("order.paid", data);
    await send(new Request("https://preview.example/api/webhooks/polar", request.clone()));
    request.headers.set("X-PiStack-Internal", "1");
    await send(request);
    expect(await runDurableObjectAlarm(payment(data.id))).toBe(false);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("discards legacy alarms without a retry", async () => {
    const stub = payment("legacy");
    await runInDurableObject(stub, async (_, ctx) => {
      await ctx.storage.put("payment", { orderId: "legacy", tier: "pro", attempts: 1 });
      await ctx.storage.setAlarm(Date.now() + 60000);
    });
    expect(await runDurableObjectAlarm(stub)).toBe(true);
    expect(await runDurableObjectAlarm(stub)).toBe(false);
    expect(fetch).not.toHaveBeenCalled();
  });

  it.each(["order.refunded", "subscription.revoked"])("cancels pending and late conversions after %s", async type => {
    const subscription_id = crypto.randomUUID();
    const data = { id: crypto.randomUUID(), subscription_id, paid: true, total_amount: 1900 };
    await send(await signed("order.paid", data));
    await send(await signed(type, type === "order.refunded" ? { id: data.id, subscription_id } : { id: subscription_id }));
    await send(await signed("order.paid", data));
    await runDurableObjectAlarm(payment(data.id));
    expect(await runDurableObjectAlarm(payment(data.id))).toBe(false);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("retries network errors and non-2xx responses with a stable digest", async () => {
    const id = "retry";
    await send(await signed("order.paid", { id, paid: true, total_amount: 1900 }));
    const digest = "06b29bb318814108e94270528fe7994c096308b3692923723bf1ae6f98d50b4f";
    const ops = vi.mocked(fetch);
    ops.mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce(new Response(null, { status: 503 }));
    for (let attempt = 0; attempt < 3; attempt++) {
      expect(await runDurableObjectAlarm(payment(id))).toBe(true);
    }
    expect(await runDurableObjectAlarm(payment(id))).toBe(false);
    expect(ops).toHaveBeenCalledTimes(3);
    for (const [, init] of ops.mock.calls) {
      expect(new Headers(init?.headers).get("Idempotency-Key")).toBe("clearcast-monday:checkout_paid:" + digest);
    }
    expect(await state(id, "order")).toMatchObject({ tier: "pro" });
  });
});
