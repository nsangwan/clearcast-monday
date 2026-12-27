import { bannedPublicCopy } from "./public-copy";
import { env } from "cloudflare:workers";
import { createExecutionContext, waitOnExecutionContext } from "cloudflare:test";
import { describe, expect, it, vi } from "vitest";
import worker from "../src/index";
import {
  BILLING_CURRENCIES,
  resolveCheckoutConfig,
  validatePolarCheckoutUrl,
  type ConversionBindings,
  type RateLimitBinding,
  type SendEmailBinding
} from "../src/conversion";

function makeLimiter(allow = true): RateLimitBinding & { keys: string[] } {
  const keys: string[] = [];
  return {
    keys,
    async limit({ key }: { key: string }) {
      keys.push(key);
      return { success: allow };
    }
  };
}

function makeEnv(overrides: Partial<ConversionBindings> = {}): ConversionBindings {
  return {
    ...env,
    INTAKE_LIMIT: makeLimiter(true),
    INTENT_LIMIT: makeLimiter(true),
    ...overrides
  };
}

function mockOpsFetch() {
  const events: Array<Record<string, unknown>> = [];
  const origFetch = globalThis.fetch;
  const spy = vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
    const urlStr =
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.toString()
          : input.url;
    if (urlStr === "https://ops.pistacks.com/v1/ingest") {
      events.push(JSON.parse(String(init?.body ?? "{}")) as Record<string, unknown>);
      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    }
    if (urlStr.includes("sentry.io")) {
      return new Response(JSON.stringify({ id: "0" }), { status: 200 });
    }
    return origFetch(input as RequestInfo, init);
  });
  return { events, spy };
}

describe("GET /api/v1/config & Polar URL validation", () => {
  it("validates strict HTTPS buy.polar.sh and sandbox.polar.sh URLs and rejects all others", () => {
    expect(validatePolarCheckoutUrl("https://buy.polar.sh/polar_cl_abc123")).toBe(
      "https://buy.polar.sh/polar_cl_abc123"
    );
    expect(validatePolarCheckoutUrl("https://sandbox.polar.sh/polar_cl_sandbox_1")).toBe(
      "https://sandbox.polar.sh/polar_cl_sandbox_1"
    );

    // Invalid protocol, host, path, credentials, port, or non-URLs
    expect(validatePolarCheckoutUrl("http://buy.polar.sh/polar_cl_abc")).toBeNull();
    expect(validatePolarCheckoutUrl("https://evil.polar.sh/polar_cl_abc")).toBeNull();
    expect(validatePolarCheckoutUrl("https://buy.polar.sh.evil.com/polar_cl_abc")).toBeNull();
    expect(validatePolarCheckoutUrl("https://buy.polar.sh/")).toBeNull();
    expect(validatePolarCheckoutUrl("https://buy.polar.sh")).toBeNull();
    expect(validatePolarCheckoutUrl("https://user:pass@buy.polar.sh/polar_cl_abc")).toBeNull();
    expect(validatePolarCheckoutUrl("https://buy.polar.sh:8443/polar_cl_abc")).toBeNull();
    expect(validatePolarCheckoutUrl("javascript:alert(1)")).toBeNull();
    expect(validatePolarCheckoutUrl("")).toBeNull();
    expect(validatePolarCheckoutUrl(null)).toBeNull();
    expect(validatePolarCheckoutUrl(undefined)).toBeNull();
  });

  it("returns configured live Polar checkout URLs from wrangler vars and lists Wise currencies", async () => {
    const ctx = createExecutionContext();
    const res = await worker.fetch(
      new Request("https://clearcast.pistacks.com/api/v1/config"),
      env,
      ctx
    );
    await waitOnExecutionContext(ctx);

    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    expect(await res.json()).toEqual({
      checkout: {
        pro: "https://buy.polar.sh/polar_cl_5mDPNkywMomK3lsPUqN21RVQ5ebULhx8WhkTk19vQOD",
        enterprise: "https://buy.polar.sh/polar_cl_PzYfmLRFPnxEtzZ1aFanGx9mJZ1qOENHiWMqr4LwNaU"
      },
      currencies: [...BILLING_CURRENCIES]
    });
  });

  it("returns null checkout URLs cleanly when unprovisioned and lists Wise currencies", async () => {
    const unprovisionedEnv = makeEnv({
      POLAR_CHECKOUT_PRO_URL: undefined,
      POLAR_CHECKOUT_ENTERPRISE_URL: undefined,
      POLAR_CHECKOUT_URL: undefined,
      POLAR_CHECKOUT_BUSINESS_URL: undefined
    });
    const ctx = createExecutionContext();
    const res = await worker.fetch(
      new Request("https://clearcast.pistacks.com/api/v1/config"),
      unprovisionedEnv as unknown as Env,
      ctx
    );
    await waitOnExecutionContext(ctx);

    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    expect(await res.json()).toEqual({
      checkout: {
        pro: null,
        enterprise: null
      },
      currencies: [...BILLING_CURRENCIES]
    });
  });

  it("returns validated Polar checkout URLs from env and nulls out invalid ones", async () => {
    const testEnv = makeEnv({
      POLAR_CHECKOUT_PRO_URL: "https://buy.polar.sh/polar_cl_clearcast_pro",
      POLAR_CHECKOUT_ENTERPRISE_URL: "http://buy.polar.sh/insecure_rejected"
    });
    const ctx = createExecutionContext();
    const res = await worker.fetch(
      new Request("https://clearcast.pistacks.com/api/v1/config"),
      testEnv as unknown as Env,
      ctx
    );
    await waitOnExecutionContext(ctx);

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      checkout: {
        pro: "https://buy.polar.sh/polar_cl_clearcast_pro",
        enterprise: null
      },
      currencies: ["USD", "EUR", "GBP", "CAD"]
    });

    // Also verifies sandbox.polar.sh support and fallback env var names
    expect(
      resolveCheckoutConfig(
        makeEnv({
          POLAR_CHECKOUT_PRO_URL: undefined,
          POLAR_CHECKOUT_ENTERPRISE_URL: undefined,
          POLAR_CHECKOUT_URL: "https://sandbox.polar.sh/polar_cl_test",
          POLAR_CHECKOUT_BUSINESS_URL: "https://sandbox.polar.sh/polar_cl_ent"
        })
      )
    ).toEqual({
      checkout: {
        pro: "https://sandbox.polar.sh/polar_cl_test",
        enterprise: "https://sandbox.polar.sh/polar_cl_ent"
      },
      currencies: ["USD", "EUR", "GBP", "CAD"]
    });
  });

  it("supports HEAD /api/v1/config with matching headers and empty body", async () => {
    const ctx = createExecutionContext();
    const res = await worker.fetch(
      new Request("https://clearcast.pistacks.com/api/v1/config", { method: "HEAD" }),
      env,
      ctx
    );
    await waitOnExecutionContext(ctx);

    expect(res.status).toBe(200);
    expect(res.headers.get("Allow")).toBe("GET, HEAD");
    expect(res.body).toBeNull();
  });
});

describe("POST /api/v1/intent", () => {
  it("accepts legacy intent without recording a checkout", async () => {
    const { events, spy } = mockOpsFetch();
    const intentLimiter = makeLimiter(true);
    const testEnv = makeEnv({ INTENT_LIMIT: intentLimiter });

    try {
      const ctx = createExecutionContext();
      const res = await worker.fetch(
        new Request("https://clearcast.pistacks.com/api/v1/intent", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "CF-Connecting-IP": "203.0.113.10",
            "x-ops-telemetry-test": "1"
          },
          body: JSON.stringify({
            action: "upgrade_click",
            source: "post-compile-polar",
            tier: "pro",
            currency: "EUR"
          })
        }),
        testEnv as unknown as Env,
        ctx
      );
      await waitOnExecutionContext(ctx);

      expect(res.status).toBe(200);
      expect(await res.json()).toEqual({ ok: true, recorded: false });
      expect(intentLimiter.keys).toEqual(["intent:203.0.113.10"]);
      expect(events).toHaveLength(0);
    } finally {
      spy.mockRestore();
    }
  });

  it("enforces method, content-type, schema validation, and rate limits", async () => {
    const testEnv = makeEnv();

    // GET -> 405
    const ctx405 = createExecutionContext();
    const r405 = await worker.fetch(
      new Request("https://clearcast.pistacks.com/api/v1/intent", { method: "GET" }),
      testEnv as unknown as Env,
      ctx405
    );
    await waitOnExecutionContext(ctx405);
    expect(r405.status).toBe(405);

    // Non-JSON -> 415
    const ctx415 = createExecutionContext();
    const r415 = await worker.fetch(
      new Request("https://clearcast.pistacks.com/api/v1/intent", {
        method: "POST",
        headers: { "Content-Type": "text/plain" },
        body: "{}"
      }),
      testEnv as unknown as Env,
      ctx415
    );
    await waitOnExecutionContext(ctx415);
    expect(r415.status).toBe(415);

    // Invalid action -> 422
    const ctx422 = createExecutionContext();
    const r422 = await worker.fetch(
      new Request("https://clearcast.pistacks.com/api/v1/intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "other_event" })
      }),
      testEnv as unknown as Env,
      ctx422
    );
    await waitOnExecutionContext(ctx422);
    expect(r422.status).toBe(422);

    // Rate limited -> 429
    const limitedEnv = makeEnv({ INTENT_LIMIT: makeLimiter(false) });
    const ctx429 = createExecutionContext();
    const r429 = await worker.fetch(
      new Request("https://clearcast.pistacks.com/api/v1/intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "upgrade_click" })
      }),
      limitedEnv as unknown as Env,
      ctx429
    );
    await waitOnExecutionContext(ctx429);
    expect(r429.status).toBe(429);
  });
});

describe("POST /api/v1/lead (Wise B2B invoice intake)", () => {
  it("delivers multi-currency Wise invoice email and emits delivery-gated lead_intent on success", async () => {
    const { events, spy } = mockOpsFetch();
    const sentMessages: Array<Record<string, unknown>> = [];
    const mockEmail: SendEmailBinding = {
      async send(msg) {
        sentMessages.push(msg);
      }
    };
    const intakeLimiter = makeLimiter(true);
    const testEnv = makeEnv({
      INTAKE_EMAIL: mockEmail,
      INTAKE_LIMIT: intakeLimiter
    });

    try {
      for (const currency of BILLING_CURRENCIES) {
        const ctx = createExecutionContext();
        const res = await worker.fetch(
          new Request("https://clearcast.pistacks.com/api/v1/lead", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "CF-Connecting-IP": "198.51.100.42",
              "x-ops-telemetry-test": "1"
            },
            body: JSON.stringify({
              email: "finance@northwind.example",
              company: "Northwind RevOps Ltd",
              plan: "pro",
              currency,
              notes: "PO-2026-991",
              website: "",
              source: "workbench-wise-modal"
            })
          }),
          testEnv as unknown as Env,
          ctx
        );
        await waitOnExecutionContext(ctx);

        expect(res.status).toBe(200);
        const json = (await res.json()) as {
          ok: boolean;
          delivered: boolean;
          referenceId: string;
          mailtoHref: string;
          nextSteps: string;
        };
        expect(json.ok).toBe(true);
        expect(json.delivered).toBe(true);
        expect(json.referenceId).toMatch(/^ref_[a-f0-9]{24}$/);
        expect(json.mailtoHref).toContain("mailto:nitin@pistacks.com?");
        expect(json.nextSteps).toContain(currency);
      }

      expect(sentMessages).toHaveLength(4);
      expect(sentMessages[0]).toMatchObject({
        from: "intake@pistacks.com",
        to: "nitin.sngwn@gmail.com",
        replyTo: "finance@northwind.example"
      });
      expect(intakeLimiter.keys).toHaveLength(4);

      const leadEvents = events.filter((e) => e.stage === "lead_intent");
      expect(leadEvents).toHaveLength(4);
      expect(leadEvents[1]).toMatchObject({
        app: "clearcast-monday",
        kind: "funnel",
        stage: "lead_intent",
        route: "/api/v1/lead",
        context: "pro:EUR:workbench-wise-modal"
      });
    } finally {
      spy.mockRestore();
    }
  });

  it("rejects invalid emails, header injection, and unsupported currencies with 422", async () => {
    const mockEmail: SendEmailBinding = { send: vi.fn(async () => {}) };
    const testEnv = makeEnv({ INTAKE_EMAIL: mockEmail });

    const invalidPayloads = [
      { email: "not-an-email", company: "Acme", currency: "USD" },
      { email: "a@b.com\r\nBcc: evil@attacker.com", company: "Acme", currency: "USD" },
      { email: "ops@acme.com", company: "   ", currency: "USD" },
      { email: "ops@acme.com", company: "Acme", currency: "JPY" }
    ];

    for (const payload of invalidPayloads) {
      const ctx = createExecutionContext();
      const res = await worker.fetch(
        new Request("https://clearcast.pistacks.com/api/v1/lead", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        }),
        testEnv as unknown as Env,
        ctx
      );
      await waitOnExecutionContext(ctx);
      expect(res.status).toBe(422);
    }

    expect(mockEmail.send).not.toHaveBeenCalled();
  });

  it("returns 200 silently on hidden website honeypot without sending email or emitting lead_intent", async () => {
    const { events, spy } = mockOpsFetch();
    const sendSpy = vi.fn(async () => {});
    const testEnv = makeEnv({ INTAKE_EMAIL: { send: sendSpy } });

    try {
      const ctx = createExecutionContext();
      const res = await worker.fetch(
        new Request("https://clearcast.pistacks.com/api/v1/lead", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-ops-telemetry-test": "1"
          },
          body: JSON.stringify({
            email: "bot@spam.example",
            company: "Spam Corp",
            currency: "USD",
            website: "https://spam.example"
          })
        }),
        testEnv as unknown as Env,
        ctx
      );
      await waitOnExecutionContext(ctx);

      expect(res.status).toBe(200);
      const json = (await res.json()) as { ok: boolean; delivered: boolean };
      expect(json.ok).toBe(true);
      expect(json.delivered).toBe(false);
      expect(sendSpy).not.toHaveBeenCalled();
      expect(events.filter((e) => e.stage === "lead_intent")).toHaveLength(0);
    } finally {
      spy.mockRestore();
    }
  });

  it("enforces per-IP rate limiting with 429 and returns 503 if limiter binding is missing", async () => {
    const sendSpy = vi.fn(async () => {});
    const limitedEnv = makeEnv({
      INTAKE_LIMIT: makeLimiter(false),
      INTAKE_EMAIL: { send: sendSpy }
    });

    const ctx429 = createExecutionContext();
    const r429 = await worker.fetch(
      new Request("https://clearcast.pistacks.com/api/v1/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "ops@acme.com",
          company: "Acme",
          currency: "USD"
        })
      }),
      limitedEnv as unknown as Env,
      ctx429
    );
    await waitOnExecutionContext(ctx429);
    expect(r429.status).toBe(429);
    expect(sendSpy).not.toHaveBeenCalled();

    const noLimiterEnv = makeEnv({
      INTAKE_LIMIT: undefined,
      INTAKE_EMAIL: { send: sendSpy }
    });
    const ctx503 = createExecutionContext();
    const r503 = await worker.fetch(
      new Request("https://clearcast.pistacks.com/api/v1/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: "ops@acme.com",
          company: "Acme",
          currency: "USD"
        })
      }),
      noLimiterEnv as unknown as Env,
      ctx503
    );
    await waitOnExecutionContext(ctx503);
    expect(r503.status).toBe(503);
  });

  it("returns 503 and emits ZERO lead_intent telemetry when email delivery fails or binding is absent", async () => {
    const { events, spy } = mockOpsFetch();
    const failingEmail: SendEmailBinding = {
      async send() {
        throw new Error("SMTP upstream timeout");
      }
    };

    try {
      // Case 1: send() throws
      const ctxThrow = createExecutionContext();
      const resThrow = await worker.fetch(
        new Request("https://clearcast.pistacks.com/api/v1/lead", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-ops-telemetry-test": "1"
          },
          body: JSON.stringify({
            email: "ops@acme.com",
            company: "Acme Ltd",
            plan: "enterprise",
            currency: "GBP"
          })
        }),
        makeEnv({ INTAKE_EMAIL: failingEmail }) as unknown as Env,
        ctxThrow
      );
      await waitOnExecutionContext(ctxThrow);

      expect(resThrow.status).toBe(503);
      const bodyThrow = (await resThrow.json()) as {
        ok: boolean;
        delivered: boolean;
        mailtoHref: string;
      };
      expect(bodyThrow.ok).toBe(false);
      expect(bodyThrow.delivered).toBe(false);
      expect(bodyThrow.mailtoHref).toContain("mailto:nitin@pistacks.com?");

      // Case 2: INTAKE_EMAIL binding missing
      const ctxMissing = createExecutionContext();
      const resMissing = await worker.fetch(
        new Request("https://clearcast.pistacks.com/api/v1/lead", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-ops-telemetry-test": "1"
          },
          body: JSON.stringify({
            email: "ops@acme.com",
            company: "Acme Ltd",
            plan: "pro",
            currency: "CAD"
          })
        }),
        makeEnv({ INTAKE_EMAIL: undefined }) as unknown as Env,
        ctxMissing
      );
      await waitOnExecutionContext(ctxMissing);

      expect(resMissing.status).toBe(503);

      // Strictly delivery-gated: ZERO lead_intent events recorded!
      expect(events.filter((e) => e.stage === "lead_intent")).toHaveLength(0);
      expect(events.filter((e) => e.kind === "error")).toHaveLength(2);
    } finally {
      spy.mockRestore();
    }
  });
});

describe("Standalone / UI & /board-view monday.com Isolation", () => {
  it("renders ?checkout=success banner, Polar CTA when configured, and Wise B2B modal on / only", async () => {
    const proUrl = "https://buy.polar.sh/polar_cl_clearcast_live";
    const testEnv = makeEnv({ POLAR_CHECKOUT_PRO_URL: proUrl });

    const ctx = createExecutionContext();
    const res = await worker.fetch(
      new Request("https://clearcast.pistacks.com/?checkout=success"),
      testEnv as unknown as Env,
      ctx
    );
    await waitOnExecutionContext(ctx);
    expect(res.status).toBe(200);
    const html = await res.text();

    // ?checkout=success confirmation banner (accessible & dismissible)
    expect(html).toContain('id="checkout-success-banner"');
    expect(html).toContain('role="status"');
    expect(html).toContain('id="btn-dismiss-checkout-banner"');
    expect(html).toContain("ClearCast Pro checkout complete");
    expect(html).toContain('params.get("checkout") === "success"');

    // Live Polar checkout CTA wired on standalone /
    expect(html).not.toContain(proUrl);
    expect(html.match(/href="\/checkout\/pro"/g)).toHaveLength(3);
    expect(html).toContain('id="post-compile-polar-cta"');
    expect(html).toContain('id="standalone-polar-cta"');

    // Wise B2B invoice modal with hidden website honeypot and 4 currencies
    expect(html).toContain('<dialog id="wise-invoice-dialog"');
    expect(html).toContain('id="wise-website" name="website"');
    expect(html).toContain('value="USD"');
    expect(html).toContain('value="EUR"');
    expect(html).toContain('value="GBP"');
    expect(html).toContain('value="CAD"');
    expect(html).not.toContain("/api/v1/config");
    expect(html).not.toContain("/api/v1/intent");
    expect(html).toContain("/api/v1/lead");

    // Zero double-counting: standalone / does not directly post to ops.pistacks.com/v1/beacon
    expect(html).not.toContain("https://ops.pistacks.com/v1/beacon");
  });

  it("keeps /board-view, /pricing, /monday-pricing, and /monday-app-manifest.json 100% isolated even when Polar URLs are configured", async () => {
    const testEnv = makeEnv({
      POLAR_CHECKOUT_PRO_URL: "https://buy.polar.sh/polar_cl_clearcast_live",
      POLAR_CHECKOUT_ENTERPRISE_URL: "https://buy.polar.sh/polar_cl_clearcast_ent"
    });

    for (const path of [
      "/board-view",
      "/pricing",
      "/monday-pricing",
      "/monday-app-manifest.json"
    ]) {
      const ctx = createExecutionContext();
      const res = await worker.fetch(
        new Request(`https://clearcast.pistacks.com${path}`),
        testEnv as unknown as Env,
        ctx
      );
      await waitOnExecutionContext(ctx);
      expect(res.status).toBe(200);
      const body = (await res.text()).toLowerCase();

      expect(body, `${path} must not contain Polar checkout links`).not.toContain("polar.sh");
      expect(body, `${path} must not contain checkout-success-banner`).not.toContain(
        "checkout-success-banner"
      );
      expect(body, `${path} must not contain Wise invoice modal`).not.toContain("wise-invoice");
      expect(body, `${path} must not call /api/v1/lead`).not.toContain("/api/v1/lead");
      expect(body, `${path} must not call /api/v1/config`).not.toContain("/api/v1/config");
    }
  });
});

describe("Polar checkout navigation", () => {
  const headers = {
    "x-ops-telemetry-test": "1", "CF-Connecting-IP": "203.0.113.12",
    "User-Agent": "Mozilla/5.0 Chrome/130.0", "Sec-Fetch-Site": "same-origin",
    "Sec-Fetch-Mode": "navigate", "Sec-Fetch-Dest": "document", "Sec-Fetch-User": "?1"
  };
  async function navigate(tier: string, changes = {}, method = "GET", secret = "fixture") {
    const ctx = createExecutionContext();
    const target = tier === "pro" ? env.POLAR_CHECKOUT_PRO_URL : env.POLAR_CHECKOUT_ENTERPRISE_URL;
    const bindings = { ...env, OPS_EVAL_INGEST_TOKEN: secret };
    const res = await worker.fetch(new Request("https://clearcast.pistacks.com/checkout/" + tier,
      { method, headers: { ...headers, ...changes } }), bindings, ctx);
    await waitOnExecutionContext(ctx);
    expect(res.status).toBe(307);
    expect(res.headers.get("location")?.split("?")[0]).toBe(target);
  }

  it("redirects both tiers and sends only an opaque, keyed actor", async () => {
    const { events, spy } = mockOpsFetch();
    try {
      await navigate("pro");
      await navigate("enterprise");
      await navigate("pro", {}, "GET", "other");
      expect(events).toHaveLength(3);
      expect(events[0]).toMatchObject({ stage: "upgrade_click", route: "/checkout/pro", ipHash: expect.stringMatching(/^[a-f0-9]{16}$/) });
      expect(events[1]).toMatchObject({ route: "/checkout/enterprise", ipHash: events[0]!.ipHash });
      expect(events[2]!.ipHash).not.toBe(events[0]!.ipHash);
      expect(JSON.stringify(events)).not.toContain("203.0.113");
    } finally { spy.mockRestore(); }
  });

  it("redirects without counting HEAD, missing identity, bots, speculation and non-user navigations", async () => {
    const { events, spy } = mockOpsFetch();
    try {
      for (const change of [
        ...["none", "same-site", "cross-site", ""].map(site => ({ "Sec-Fetch-Site": site })),
        { "Sec-Fetch-User": "" }, { "Sec-Fetch-Mode": "cors" }, { "Sec-Fetch-Dest": "iframe" },
        { "CF-Connecting-IP": "" }, { "CF-Connecting-IP": "2a06:98c0:3600::103" },
        { "User-Agent": "Mozilla/5.0 HeadlessChrome" }, { "User-Agent": "Mozilla/5.0 ExampleBot" },
        { "Sec-Purpose": "prefetch;prerender" }, { "X-Moz": "prefetch" }, { "X-PiStack-Internal": "1" }
      ]) await navigate("pro", change);
      await navigate("enterprise", {}, "HEAD");
      await navigate("pro", {}, "GET", "");
      expect(events).toHaveLength(0);
    } finally { spy.mockRestore(); }
  });
});

it("loads the analytics beacon on published docs only", async () => {
  for (const host of ["localhost:5102", "clearcast.pistacks.com"]) {
    const ctx = createExecutionContext();
    const res = await worker.fetch(new Request("http://" + host + "/support"), env, ctx);
    await waitOnExecutionContext(ctx);
    expect(res.status).toBe(200);
    expect((await res.text()).includes("https://ops.pistacks.com/beacon.js")).toBe(host === "clearcast.pistacks.com");
  }
});

it("keeps public pages and MCP discovery free of banned copy and cold-load conversions", async () => {
  const { events, spy } = mockOpsFetch();
  try {
    for (const path of ["/", "/board-view", "/pricing", "/monday-pricing", "/how-to-use", "/demo-video",
      "/privacy", "/terms", "/support", "/llms.txt", "/.well-known/mcp/server-card.json", "/mcp"]) {
      const ctx = createExecutionContext();
      const res = await worker.fetch(new Request("https://clearcast.pistacks.com" + path, {
        headers: { "x-ops-telemetry-test": "1" },
        ...(path === "/mcp" ? { method: "POST", body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }) } : {})
      }), env, ctx);
      await waitOnExecutionContext(ctx);
      expect(res.status).toBe(200);
      if (path.includes("server-card")) expect(res.headers.has("Set-Cookie")).toBe(false);
      const body = await res.text();
      expect(body.match(bannedPublicCopy), path).toBeNull();
      if (path === "/") {
        expect(body.match(/Need a lower price\?/g)).toHaveLength(1);
        expect(body).toMatch(/id="standalone-polar-cta"[^>]*>[^<]+<\/a>\s*<details class="price-feedback">\s*<summary>Need a lower price\? Tell us what's fair\.<\/summary>/);
      } else if (path === "/pricing") {
        expect(body).toMatch(/href="\/checkout\/pro"[^>]*>Get Pro · \$19\/mo<\/a>\s*<details class="price-feedback">/);
      }
    }
    expect(events).toMatchObject([{ stage: "mcp_call", route: "/mcp", toolName: "tools/list" }]);
  } finally { spy.mockRestore(); }
});
