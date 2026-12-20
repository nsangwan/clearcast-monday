import { env } from "cloudflare:workers";
import { createExecutionContext, waitOnExecutionContext } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import worker from "../src/index";

const url = "https://clearcast.example/api/webhooks/polar";
const secret = "test-key-for-polar";
const configured = { ...env, POLAR_WEBHOOK_SECRET: "whsec_" + btoa(secret) };
const product_id = env.POLAR_PRODUCT_PRO_ID;

async function send(request: Request, bindings: Env = configured) {
  const ctx = createExecutionContext();
  const response = await worker.fetch(request, bindings, ctx);
  await waitOnExecutionContext(ctx);
  return response;
}

async function signed(type: string, data: object, offset = 0, timestamp = new Date().toISOString()) {
  const body = JSON.stringify({ type, timestamp, data: { product_id, ...data } });
  const id = crypto.randomUUID();
  const time = Math.floor(Date.now() / 1000) + offset;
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
