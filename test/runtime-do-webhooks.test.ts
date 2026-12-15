import { env, exports } from "cloudflare:workers";
import { createExecutionContext, waitOnExecutionContext } from "cloudflare:test";
import { describe, expect, it, vi } from "vitest";
import worker from "../src/index";
import {
  createMondayWebhookJwt,
  verifyMondayWebhookAuth
} from "../src/runtime/monday-auth";
import { VERIFIED_RECIPE_TEMPLATES } from "../src/templates/recipes";

describe("FormulaBoardDO SQLite Runtime, Monday Webhooks, Self-Healing Drift & HTTP Endpoints", () => {
  it("completes the monday.com webhook challenge handshake immediately with HTTP 200", async () => {
    const challengeToken = "monday_challenge_handshake_token_2027_xyz";
    const res = await exports.default.fetch("https://clearcast-monday.example.com/api/webhooks/monday", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ challenge: challengeToken })
    });

    expect(res.status).toBe(200);
    const json = (await res.json()) as { challenge: string };
    expect(json).toEqual({ challenge: challengeToken });
  });

  it("verifies HS256 Monday webhook Authorization JWTs and rejects tampered or expired tokens", async () => {
    const secret = "test_monday_signing_secret_32_bytes_minimum!";
    const nowSec = Math.floor(Date.now() / 1000);

    const validJwt = await createMondayWebhookJwt(
      { accountId: 42, userId: 99, exp: nowSec + 300 },
      secret
    );
    const okRes = await verifyMondayWebhookAuth(`Bearer ${validJwt}`, secret);
    expect(okRes.authenticated).toBe(true);
    expect(okRes.mode).toBe("verified_jwt");

    const tamperedRes = await verifyMondayWebhookAuth(`Bearer ${validJwt}tamper`, secret);
    expect(tamperedRes.authenticated).toBe(false);
    expect(tamperedRes.mode).toBe("rejected");

    const expiredJwt = await createMondayWebhookJwt(
      { accountId: 42, exp: nowSec - 60 },
      secret
    );
    const expiredRes = await verifyMondayWebhookAuth(expiredJwt, secret);
    expect(expiredRes.authenticated).toBe(false);
    expect(expiredRes.reason).toContain("expired");

    const missingRes = await verifyMondayWebhookAuth(null, secret);
    expect(missingRes.authenticated).toBe(false);
  });

  it("executes activated AST recipes on Monday subitem webhooks with ZERO LLM tokens and emits GraphQL column mutations", async () => {
    const boardId = "test-board-webhook-zero-token";
    const recipeTpl = VERIFIED_RECIPE_TEMPLATES[0]!; // Subitem Filtered Budget Burn & Health Status

    const activateRes = await exports.default.fetch("https://clearcast-monday.example.com/api/v1/recipes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        boardId,
        name: recipeTpl.title,
        prompt: recipeTpl.plainEnglishPrompt,
        ast: recipeTpl.ast
      })
    });
    expect(activateRes.status).toBe(201);

    // Fire Monday subitem webhook on item-101 (Budget = 50,000; initial Approved = 22,000 USD + 21,000 EUR*1.08 = 44,680)
    const webhookRes = await exports.default.fetch("https://clearcast-monday.example.com/api/webhooks/monday", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event: {
          type: "update_subitem",
          boardId,
          pulseId: "item-101",
          pulseName: "Atlas Core SSO Migration",
          subitemValues: {
            subitemId: "sub-101-extra",
            subitemName: "SOC2 Penetration Retest",
            values: {
              sub_cost: 1000,
              sub_currency: "USD",
              sub_status: "Approved"
            }
          }
        }
      })
    });

    expect(webhookRes.status).toBe(200);
    const body = (await webhookRes.json()) as {
      ok: boolean;
      runtime: {
        evaluatedRecipes: number;
        totalWebhookLlmTokensUsed: number;
        skippedNoChangeCount: number;
        executedMutations: Array<{
          llmTokensUsed: number;
          changedColumns: Record<string, unknown>;
          mondayGraphqlMutation: { query: string; variables: { columnValues: string } };
        }>;
      };
    };

    expect(body.ok).toBe(true);
    expect(body.runtime.evaluatedRecipes).toBe(1);
    expect(body.runtime.totalWebhookLlmTokensUsed).toBe(0);
    expect(body.runtime.executedMutations.length).toBe(1);

    const mutation = body.runtime.executedMutations[0]!;
    expect(mutation.llmTokensUsed).toBe(0);
    // 44,680 + 1,000 = 45,680 (> 85% of 50,000 -> At Risk, Utilization 91.4%)
    expect(mutation.changedColumns).toEqual({
      total_burn: "45680",
      utilization_pct: "91.4",
      budget_health: { label: "At Risk" }
    });
    expect(mutation.mondayGraphqlMutation.query).toContain("change_multiple_column_values");

    // Firing the exact same webhook with no value changes skips redundant mutations (loop prevention!)
    const repeatRes = await exports.default.fetch("https://clearcast-monday.example.com/api/webhooks/monday", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event: {
          type: "update_column_value",
          boardId,
          pulseId: "item-101"
        }
      })
    });
    const repeatBody = (await repeatRes.json()) as typeof body;
    expect(repeatBody.runtime.executedMutations.length).toBe(0);
    expect(repeatBody.runtime.skippedNoChangeCount).toBe(1);
  });

  it("detects column rename schema drift, pauses broken recipe safely, proposes verified AST remap, and heals on 1-click apply", async () => {
    const boardId = "test-board-self-healing-drift";
    const stub = env.FORMULA_BOARD_DO.getByName(boardId);
    const tpl = VERIFIED_RECIPE_TEMPLATES[0]!;

    const activated = await stub.activateRecipe({
      boardId,
      name: tpl.title,
      prompt: tpl.plainEnglishPrompt,
      ast: tpl.ast
    });
    expect(activated.status).toBe("active");

    // Simulate board admin renaming column 'total_burn' -> 'approved_spend_usd' ("Approved Spend USD")
    const driftRes = await exports.default.fetch(
      `https://clearcast-monday.example.com/api/v1/boards/${boardId}/schema-drift`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          renameColumnId: "total_burn",
          newColumnId: "approved_spend_usd",
          newColumnTitle: "Approved Spend USD"
        })
      }
    );
    expect(driftRes.status).toBe(200);
    const driftData = (await driftRes.json()) as {
      ok: boolean;
      driftAlertsTriggered: Array<{
        id: string;
        healedReady: boolean;
        brokenColumns: string[];
        remapDiff: Array<{ brokenColumnId: string; proposedColumnId: string }>;
      }>;
    };

    expect(driftData.ok).toBe(true);
    expect(driftData.driftAlertsTriggered.length).toBe(1);
    const alert = driftData.driftAlertsTriggered[0]!;
    expect(alert.healedReady).toBe(true);
    expect(alert.brokenColumns).toContain("total_burn");
    expect(alert.remapDiff[0]!.proposedColumnId).toBe("approved_spend_usd");

    // Verify recipe was immediately paused so partial/corrupt writes cannot execute
    const snapPaused = await stub.getBoardSnapshot(boardId);
    expect(snapPaused.recipes[0]!.status).toBe("drift_paused");

    // Apply 1-click verified self-healed AST remap
    const applyRes = await exports.default.fetch(
      `https://clearcast-monday.example.com/api/v1/boards/${boardId}/drift-alerts/${alert.id}/apply`,
      { method: "POST" }
    );
    expect(applyRes.status).toBe(200);

    const snapHealed = await stub.getBoardSnapshot(boardId);
    expect(snapHealed.recipes[0]!.status).toBe("active");
    expect(snapHealed.recipes[0]!.version).toBe(2);

    // Execute webhook after healing and verify it writes to the newly renamed 'approved_spend_usd' column!
    const postHealWebhook = await stub.executeWebhookEvent({
      boardId,
      itemId: "item-101"
    });
    expect(postHealWebhook.executedMutations.length).toBe(1);
    expect(postHealWebhook.executedMutations[0]!.changedColumns.approved_spend_usd).toBe("44680");
    expect(postHealWebhook.totalWebhookLlmTokensUsed).toBe(0);
  });

  it("enforces per-board monthly AI token quota ledger while preserving deterministic compile & zero-token webhooks", async () => {
    const boardId = "test-board-quota-ledger";
    const stub = env.FORMULA_BOARD_DO.getByName(boardId);

    // Exhaust AI token quota (limit 500, used 500)
    const quotaBefore = await stub.configureTokenLimit(500, 500);
    expect(quotaBefore.quotaExhausted).toBe(true);
    expect(quotaBefore.remainingTokens).toBe(0);

    // Compiling still succeeds cleanly via deterministic pattern compiler with 0 extra LLM tokens!
    const compiled = await stub.compilePromptOnBoard({
      boardId,
      prompt: "Multiply Deal Value by Win Probability into Weighted Forecast"
    });
    expect(compiled.verification.valid).toBe(true);
    expect(compiled.totalTokensUsed).toBe(0);
    expect(compiled.quota.compileCalls).toBe(1);

    // Activating and executing webhooks still burns 0 tokens
    await stub.activateRecipe({
      boardId,
      name: compiled.compiledAst.name,
      prompt: "Weighted Forecast",
      ast: compiled.compiledAst
    });
    const wh = await stub.executeWebhookEvent({
      boardId,
      itemId: "item-101"
    });
    expect(wh.executedMutations.length).toBe(1);
    expect(wh.totalWebhookLlmTokensUsed).toBe(0);

    const quotaAfter = await stub.getQuotaSummary();
    expect(quotaAfter.webhookExecutionsZeroToken).toBe(1);
  });

  it("isolates storage strictly across distinct FormulaBoardDO board instances", async () => {
    const stubA = env.FORMULA_BOARD_DO.getByName("isolated-board-alpha");
    const stubB = env.FORMULA_BOARD_DO.getByName("isolated-board-beta");

    await stubA.activateRecipe({
      boardId: "isolated-board-alpha",
      name: "Alpha Rule",
      prompt: "Weighted Forecast",
      ast: VERIFIED_RECIPE_TEMPLATES[1]!.ast
    });

    const snapA = await stubA.getBoardSnapshot("isolated-board-alpha");
    const snapB = await stubB.getBoardSnapshot("isolated-board-beta");

    expect(snapA.recipes.length).toBe(1);
    expect(snapB.recipes.length).toBe(0);
  });

  it.each(["clearcast.pistacks.com", "clearcast.preps.in"])(
    "serves embedded views directly on %s with query-free primary canonicals",
    async (host) => {
      for (const path of ["/board-view", "/pricing", "/monday-pricing"]) {
        const res = await exports.default.fetch(`https://${host}${path}?boardId=123`, { redirect: "manual" });
        expect(res.status).toBe(200);
        expect(res.headers.get("Content-Security-Policy")).toContain("frame-ancestors 'self' https://*.monday.com https://monday.com");
        const canonicalPath = path === "/monday-pricing" ? "/pricing" : path;
        expect(await res.text()).toContain(`<link rel="canonical" href="https://clearcast.pistacks.com${canonicalPath}">`);
      }
    }
  );

  it("serves /, /board-view, /pricing, /demo-video, /how-to-use, /privacy, /terms, /support, /llms.txt, /sitemap.xml, /robots.txt, /monday-app-manifest.json, and /api/v1/compile", async () => {
    const routes = [
      { path: "/", expectText: "Turn Plain English into Verified Cross-Board Rollups" },
      { path: "/board-view", expectText: "Embedded monday.com Board View Context Active" },
      { path: "/pricing", expectText: "ClearCast Pricing for monday.com Workspaces" },
      { path: "/monday-pricing", expectText: "native monday.com Marketplace monetization" },
      { path: "/demo-video", expectText: "STEP 1 OF 3" },
      { path: "/how-to-use", expectText: "How to Use ClearCast for monday.com" },
      { path: "/privacy", expectText: "Privacy Policy — ClearCast for monday.com" },
      { path: "/terms", expectText: "Terms of Service — ClearCast for monday.com" },
      { path: "/support", expectText: "Support &amp; Troubleshooting — ClearCast for monday.com" }
    ];

    for (const r of routes) {
      const res = await exports.default.fetch(`https://clearcast-monday.example.com${r.path}`);
      expect(res.status, `Route ${r.path} failed`).toBe(200);
      const html = await res.text();
      expect(html).toContain(r.expectText);
      if (r.path === "/board-view") {
        expect(res.headers.get("Content-Security-Policy")).toContain("https://*.monday.com");
      }
      if (r.path === "/pricing") {
        expect(html).toContain("Up to 3 users");
        expect(html).toContain("$0/mo");
        expect(html).toContain("Up to 15 users");
        expect(html).toContain("$19/mo");
        expect(html).toContain("Up to 50 users");
        expect(html).toContain("$39/mo");
        expect(html).toContain("Unlimited users");
        expect(html).toContain("$79/mo");
        expect(html.toLowerCase()).not.toContain("polar.sh");
      }
      if (r.path === "/how-to-use") {
        expect(html).toContain("hello@pistacks.com");
      }
    }

    const llmsRes = await exports.default.fetch("https://clearcast-monday.example.com/llms.txt");
    expect(llmsRes.status).toBe(200);
    expect(await llmsRes.text()).toContain("13051718");

    const sitemapRes = await exports.default.fetch("https://clearcast-monday.example.com/sitemap.xml");
    expect(sitemapRes.status).toBe(200);
    expect(sitemapRes.headers.get("Content-Type")).toContain("application/xml");
    const sitemap = await sitemapRes.text();
    expect(sitemap).not.toContain("preps.in");
    const locations = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), ([, url = ""]) => url);
    expect(locations).toHaveLength(9);
    expect(new Set(locations).size).toBe(9);
    expect(locations).toContain("https://clearcast.pistacks.com/demo-video");
    for (const location of locations) {
      expect(new URL(location).origin).toBe("https://clearcast.pistacks.com");
    }

    const robotsRes = await exports.default.fetch("https://clearcast-monday.example.com/robots.txt");
    expect(robotsRes.status).toBe(200);
    expect(await robotsRes.text()).toContain("Sitemap: https://clearcast.pistacks.com/sitemap.xml");

    const manifestRes = await exports.default.fetch(
      "https://clearcast-monday.example.com/monday-app-manifest.json"
    );
    expect(manifestRes.status).toBe(200);
    const manifestJson = (await manifestRes.json()) as { app: { slug: string } };
    expect(manifestJson.app.slug).toBe("clearcast-monday");

    const compileApiRes = await exports.default.fetch(
      "https://clearcast-monday.example.com/api/v1/compile",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          boardId: "api-compile-test",
          prompt:
            "Sum Subitem Cost where Status is Approved, convert EUR rows at 1.08, write to parent Total Burn, and flip Budget Health to At Risk when Total Burn exceeds 85% of Budget."
        })
      }
    );
    expect(compileApiRes.status).toBe(200);
    const compileJson = (await compileApiRes.json()) as {
      ok: boolean;
      dryRun: { itemsEvaluated: number; totalCellMutations: number };
    };
    expect(compileJson.ok).toBe(true);
    expect(compileJson.dryRun.itemsEvaluated).toBe(10);
    expect(compileJson.dryRun.totalCellMutations).toBeGreaterThan(0);
  });

  it("allows https://ops.pistacks.com in CSP, embeds /beacon.js + data-ops-report, and emits funnel & verifier_fail telemetry", async () => {
    const studioRes = await exports.default.fetch("https://clearcast-monday.example.com/board-view");
    const csp = studioRes.headers.get("Content-Security-Policy") ?? "";
    expect(csp).toContain("script-src 'self' 'unsafe-inline' https://ops.pistacks.com");
    expect(csp).toContain("connect-src 'self' https://api.monday.com https://ops.pistacks.com");
    const html = await studioRes.text();
    expect(html).toContain('src="https://ops.pistacks.com/beacon.js" data-app="clearcast-monday"');
    expect(html).toContain("data-ops-report");

    const captured: any[] = [];
    const sentryEnvelopes: string[] = [];
    const origFetch = globalThis.fetch;
    const spy = vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
      const urlStr = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
      if (urlStr === "https://ops.pistacks.com/v1/ingest") {
        captured.push(JSON.parse(String(init?.body ?? "{}")));
        return new Response(JSON.stringify({ ok: true }), { status: 200 });
      }
      if (urlStr.includes("o4511750465650688.ingest.de.sentry.io/api/4512593907089488/envelope/")) {
        sentryEnvelopes.push(String(init?.body ?? ""));
        return new Response(JSON.stringify({ id: "00000000000000000000000000000000" }), { status: 200 });
      }
      return origFetch(input as any, init);
    });

    try {
      const ctx = createExecutionContext();
      const shortRes = await worker.fetch(
        new Request("https://clearcast.pistacks.com/api/v1/compile", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-ops-telemetry-test": "1"
          },
          body: JSON.stringify({ prompt: "x" })
        }),
        env,
        ctx
      );
      expect(shortRes.status).toBe(400);
      await waitOnExecutionContext(ctx);

      expect(captured).toContainEqual(
        expect.objectContaining({
          app: "clearcast-monday",
          kind: "funnel",
          stage: "real_run",
          route: "/api/v1/compile"
        })
      );
      expect(captured).toContainEqual(
        expect.objectContaining({
          app: "clearcast-monday",
          kind: "friction",
          route: "/api/v1/compile",
          category: "verifier_fail",
          rule: "PROMPT_TOO_SHORT"
        })
      );
      expect(sentryEnvelopes).toHaveLength(1);
      const sentryPayload = JSON.parse(sentryEnvelopes[0]!.split("\n")[2]!);
      expect(sentryPayload.level).toBe("warning");
      expect(sentryPayload.tags).toMatchObject({
        app: "clearcast-monday",
        rule: "PROMPT_TOO_SHORT"
      });
    } finally {
      spy.mockRestore();
    }
  });
});
