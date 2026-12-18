import { env, exports } from "cloudflare:workers";
import { createExecutionContext, waitOnExecutionContext } from "cloudflare:test";
import { describe, expect, it, vi } from "vitest";
import worker from "../src/index";
import { compileAndVerifyRecipe } from "../src/compiler";
import {
  DEFAULT_SANDBOX_ITEMS,
  DEFAULT_SANDBOX_SCHEMA
} from "../src/data/sandbox-board";
import { reportOps, shouldSkipOpsFetch } from "../src/opsTelemetry";
import {
  buildPostCompileProCardModel,
  buildUpgradeClickPayload,
  CLEARCAST_PRO_DELIVERABLES,
  createDeduplicatedUpgradeClickHandler,
  emitUpgradeClickBeacon,
  FORMULA_PRESETS,
  getPromptLengthGuidance,
  MIN_PROMPT_LENGTH,
  OPS_BEACON_URL,
  renderPostCompileProCardHtml,
  resolveCompileTelemetryStage
} from "../src/ui/conversion";
import { escapeHtml } from "../src/ui/styles";

describe("Conversion Optimization: 1-Click Presets, Short-Prompt Guard, Pro Deliverables & Deduped Beacon", () => {
  it("renders sharpened above-the-fold copy, 3 1-click presets above the input, <4 char guidance, Pro card, and zero external checkout links", async () => {
    const landingHtml = await (
      await exports.default.fetch("https://clearcast-monday.example.com/")
    ).text();
    const boardViewHtml = await (
      await exports.default.fetch("https://clearcast-monday.example.com/board-view")
    ).text();

    for (const html of [landingHtml, boardViewHtml]) {
      expect(html).toContain("AST-verified monday.com formulas");
      expect(html).toContain("0 monday AI credits");
      expect(html).toContain("1-Click Live Formula Presets");

      // All 3 1-click presets exist and appear above <form id="compile-form"
      const formIndex = html.indexOf('<form id="compile-form"');
      expect(formIndex).toBeGreaterThan(-1);
      for (const preset of FORMULA_PRESETS) {
        const presetMarker = `data-preset-id="${preset.id}"`;
        const presetIdx = html.indexOf(presetMarker);
        expect(presetIdx, `Missing preset ${preset.id}`).toBeGreaterThan(-1);
        expect(presetIdx).toBeLessThan(formIndex);
        expect(html).toContain(preset.label);
      }

      // Client-side <4 character guidance wiring
      expect(html).toContain('minlength="4"');
      expect(html).toContain('id="formula-prompt-guidance"');
      expect(html).toContain('"minPromptLength":4');

      // Contextual ClearCast Pro card inside post-compile result container (hidden until compile)
      expect(html).toContain('id="post-compile-pro-container" hidden');
      expect(html).toContain('data-upgrade-cta="post-compile-result"');
      expect(html).toContain('href="/pricing"');
      for (const deliverable of CLEARCAST_PRO_DELIVERABLES) {
        expect(html).toContain(escapeHtml(deliverable));
      }

      // Deduped upgrade_click wiring & sample run mode
      expect(html).toContain("upgrade_click");
      expect(html).toContain("stopPropagation()");
      expect(html).toContain('runMode: "sample"');
    }

    // Standalone `/` routes upgrade_click solely via POST /api/v1/intent (zero double-counting);
    // embedded `/board-view` keeps its isolated native beacon.
    expect(landingHtml).toContain("/api/v1/intent");
    expect(landingHtml).not.toContain("https://ops.pistacks.com/v1/beacon");
    expect(boardViewHtml).toContain("https://ops.pistacks.com/v1/beacon");

    // Zero external Polar/Stripe checkout links across all monday.com embedded & marketplace HTML pages
    const mondayIsolatedRoutes = [
      "/board-view",
      "/pricing",
      "/monday-pricing",
      "/demo-video",
      "/how-to-use",
      "/privacy",
      "/terms",
      "/support"
    ];
    for (const route of mondayIsolatedRoutes) {
      const res = await exports.default.fetch(`https://clearcast-monday.example.com${route}`);
      expect(res.status).toBe(200);
      const html = (await res.text()).toLowerCase();
      expect(html).not.toContain("polar.sh");
      expect(html).not.toContain("stripe.com");
      expect(html).not.toContain("checkout.stripe");
      expect(html).not.toContain("lemonsqueezy");
      expect(html).not.toContain("paddle.com");
      expect(html).not.toContain("wise-invoice");
      expect(html).not.toContain("checkout-success-banner");
    }
  });

  it("compiles and dry-runs all 3 1-click presets cleanly including Tiered Sales Commission %", async () => {
    expect(FORMULA_PRESETS).toHaveLength(3);

    for (const preset of FORMULA_PRESETS) {
      expect(preset.prompt.trim().length).toBeGreaterThanOrEqual(MIN_PROMPT_LENGTH);
      const compiled = await compileAndVerifyRecipe({
        prompt: preset.prompt,
        schema: DEFAULT_SANDBOX_SCHEMA,
        items: DEFAULT_SANDBOX_ITEMS,
        aiGenerator: null
      });
      expect(
        compiled.verification.valid,
        `Preset ${preset.id} failed verification: ${JSON.stringify(compiled.verification.diagnostics)}`
      ).toBe(true);
      expect(compiled.dryRun.itemsEvaluated).toBe(10);
      expect(compiled.dryRun.itemsChanged).toBeGreaterThan(0);
    }

    // Verify Tiered Sales Commission % math across tiers ($120k+ => 12%, $75k+ => 8%, <$75k => 5%)
    const commissionPreset = FORMULA_PRESETS.find((p) => p.id === "tiered-sales-commission")!;
    const commResult = await compileAndVerifyRecipe({
      prompt: commissionPreset.prompt,
      schema: DEFAULT_SANDBOX_SCHEMA,
      items: DEFAULT_SANDBOX_ITEMS,
      aiGenerator: null
    });

    // item-102: Deal Value $140,000 -> 12%, payout $16,800, tier Commit
    const row102 = commResult.dryRun.rows.find((r) => r.itemId === "item-102")!;
    expect(row102.diffs.find((d) => d.columnId === "utilization_pct")!.after).toBe(12);
    expect(row102.diffs.find((d) => d.columnId === "weighted_forecast")!.after).toBe(16800);
    expect(row102.diffs.find((d) => d.columnId === "forecast_tier")!.after).toBe("Commit");

    // item-101: Deal Value $85,000 -> 8%, payout $6,800, tier Upside
    const row101 = commResult.dryRun.rows.find((r) => r.itemId === "item-101")!;
    expect(row101.diffs.find((d) => d.columnId === "utilization_pct")!.after).toBe(8);
    expect(row101.diffs.find((d) => d.columnId === "weighted_forecast")!.after).toBe(6800);
    expect(row101.diffs.find((d) => d.columnId === "forecast_tier")!.after).toBe("Upside");

    // item-106: Deal Value $68,000 -> 5%, payout $3,400, tier Pipeline
    const row106 = commResult.dryRun.rows.find((r) => r.itemId === "item-106")!;
    expect(row106.diffs.find((d) => d.columnId === "utilization_pct")!.after).toBe(5);
    expect(row106.diffs.find((d) => d.columnId === "weighted_forecast")!.after).toBe(3400);
    expect(row106.diffs.find((d) => d.columnId === "forecast_tier")!.after).toBe("Pipeline");

    // item-104: Deal Value $0 -> 5%, payout $0, tier Pipeline
    const row104 = commResult.dryRun.rows.find((r) => r.itemId === "item-104")!;
    expect(row104.diffs.find((d) => d.columnId === "weighted_forecast")!.after).toBe(0);
    expect(row104.diffs.find((d) => d.columnId === "forecast_tier")!.after).toBe("Pipeline");
  });

  it("provides clear client-side length guidance when input is shorter than 4 characters", () => {
    const empty = getPromptLengthGuidance("");
    expect(empty.isTooShort).toBe(true);
    expect(empty.trimmedLength).toBe(0);
    expect(empty.charsRemaining).toBe(4);
    expect(empty.message).toContain("0/4 min characters");
    expect(empty.message).toContain("presets above");

    const oneChar = getPromptLengthGuidance("  x ");
    expect(oneChar.isTooShort).toBe(true);
    expect(oneChar.trimmedLength).toBe(1);
    expect(oneChar.charsRemaining).toBe(3);
    expect(oneChar.message).toContain("1/4 min characters (add 3 more)");

    const threeChars = getPromptLengthGuidance("sla");
    expect(threeChars.isTooShort).toBe(true);
    expect(threeChars.trimmedLength).toBe(3);
    expect(threeChars.charsRemaining).toBe(1);

    const fourChars = getPromptLengthGuidance("SLA!");
    expect(fourChars.isTooShort).toBe(false);
    expect(fourChars.trimmedLength).toBe(4);
    expect(fourChars.charsRemaining).toBe(0);
    expect(fourChars.message).toContain("4 characters ready");
  });

  it("classifies sample_run vs real_run cleanly and emits accurate ops.pistacks.com telemetry without unmocked live traffic", async () => {
    expect(
      resolveCompileTelemetryStage({
        runMode: "sample",
        presetId: "weighted-pipeline-forecast",
        prompt: FORMULA_PRESETS[0]!.prompt
      })
    ).toMatchObject({
      stage: "sample_run",
      context: "preset:weighted-pipeline-forecast"
    });

    expect(
      resolveCompileTelemetryStage({
        runMode: "real",
        prompt: FORMULA_PRESETS[0]!.prompt
      })
    ).toEqual({
      stage: "real_run",
      context: "custom"
    });

    expect(
      resolveCompileTelemetryStage({
        prompt: "Multiply Deal Value by 0.15 into Weighted Forecast"
      })
    ).toEqual({
      stage: "real_run",
      context: "custom"
    });

    // Verify normal Vitest requests skip ops.pistacks.com automatically
    expect(shouldSkipOpsFetch(new Request("https://clearcast.pistacks.com/api/v1/compile"))).toBe(true);
    const noTrafficSpy = vi.spyOn(globalThis, "fetch");
    await reportOps(
      { app: "clearcast-monday", kind: "funnel", stage: "sample_run", route: "/api/v1/compile" },
      new Request("https://clearcast.pistacks.com/api/v1/compile")
    );
    expect(noTrafficSpy).not.toHaveBeenCalled();
    noTrafficSpy.mockRestore();

    // Verify worker /api/v1/compile telemetry emission with mocked fetch
    const captured: Array<Record<string, unknown>> = [];
    const origFetch = globalThis.fetch;
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
      const urlStr = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
      if (urlStr === "https://ops.pistacks.com/v1/ingest") {
        captured.push(JSON.parse(String(init?.body ?? "{}")) as Record<string, unknown>);
        return new Response(JSON.stringify({ ok: true }), { status: 200 });
      }
      if (urlStr.includes("sentry.io")) {
        return new Response(JSON.stringify({ id: "0" }), { status: 200 });
      }
      return origFetch(input as RequestInfo, init);
    });

    try {
      const preset = FORMULA_PRESETS[2]!; // Tiered Sales Commission %
      const ctxSample = createExecutionContext();
      const sampleRes = await worker.fetch(
        new Request("https://clearcast.pistacks.com/api/v1/compile", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-ops-telemetry-test": "1"
          },
          body: JSON.stringify({
            boardId: "telemetry-preset-board",
            prompt: preset.prompt,
            runMode: "sample",
            presetId: preset.id
          })
        }),
        env,
        ctxSample
      );
      expect(sampleRes.status).toBe(200);
      await waitOnExecutionContext(ctxSample);

      const sampleJson = (await sampleRes.json()) as {
        ok: boolean;
        runMode: string;
        presetId: string;
        proUpgrade: {
          ctaHref: string;
          ctaContext: string;
          deliverables: string[];
          summary: string;
        };
      };
      expect(sampleJson.ok).toBe(true);
      expect(sampleJson.runMode).toBe("sample");
      expect(sampleJson.presetId).toBe("tiered-sales-commission");
      expect(sampleJson.proUpgrade.ctaHref).toBe("/pricing");
      expect(sampleJson.proUpgrade.ctaContext).toBe("post-compile-result");
      expect(sampleJson.proUpgrade.deliverables).toEqual([...CLEARCAST_PRO_DELIVERABLES]);
      expect(sampleJson.proUpgrade.summary).toContain("0 monday AI credits consumed");

      const ctxReal = createExecutionContext();
      const realRes = await worker.fetch(
        new Request("https://clearcast.pistacks.com/api/v1/compile", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-ops-telemetry-test": "1"
          },
          body: JSON.stringify({
            boardId: "telemetry-real-board",
            prompt: "Multiply Deal Value by Win Probability into Weighted Forecast",
            runMode: "real"
          })
        }),
        env,
        ctxReal
      );
      expect(realRes.status).toBe(200);
      await waitOnExecutionContext(ctxReal);

      const realJson = (await realRes.json()) as { runMode: string };
      expect(realJson.runMode).toBe("real");

      expect(captured).toContainEqual(
        expect.objectContaining({
          app: "clearcast-monday",
          kind: "funnel",
          stage: "sample_run",
          route: "/api/v1/compile",
          context: "preset:tiered-sales-commission"
        })
      );
      expect(captured).toContainEqual(
        expect.objectContaining({
          app: "clearcast-monday",
          kind: "funnel",
          stage: "real_run",
          route: "/api/v1/compile",
          context: "custom"
        })
      );
    } finally {
      fetchSpy.mockRestore();
    }
  });

  it("renders ClearCast Pro deliverables natively and deduplicates upgrade_click beacons with stopPropagation()", async () => {
    const model = buildPostCompileProCardModel({
      recipeName: "Tiered Sales Commission % & Payout",
      valid: true,
      itemsEvaluated: 10,
      totalCellMutations: 30
    });
    const cardHtml = renderPostCompileProCardHtml(model);
    expect(cardHtml).toContain("ClearCast Pro");
    expect(cardHtml).toContain('data-upgrade-cta="post-compile-result"');
    expect(cardHtml).toContain('href="/pricing"');
    expect(cardHtml).toContain("30 cell updates previewed");
    for (const item of CLEARCAST_PRO_DELIVERABLES) {
      expect(cardHtml).toContain(escapeHtml(item));
    }
    expect(cardHtml.toLowerCase()).not.toContain("polar.sh");
    expect(cardHtml.toLowerCase()).not.toContain("stripe.com");

    expect(buildUpgradeClickPayload("/board-view", "post-compile-result", "https://monday.com")).toEqual({
      app: "clearcast-monday",
      kind: "funnel",
      stage: "upgrade_click",
      route: "/board-view",
      context: "post-compile-result",
      referrer: "https://monday.com"
    });

    // Test deduped handler + stopPropagation preventing beacon.js document listener double-counting
    const sentBeacons: Array<{ url: string; blob: Blob }> = [];
    const handler = createDeduplicatedUpgradeClickHandler({
      getRoute: () => "/board-view",
      getReferrer: () => "https://monday.com/boards/123",
      transport: {
        sendBeacon: (url, blob) => {
          sentBeacons.push({ url, blob });
          return true;
        }
      }
    });

    let propagationStopped = false;
    let immediateStopped = false;
    let documentBeaconListenerCalled = false;

    const fakeClickEvent = {
      stopPropagation() {
        propagationStopped = true;
      },
      stopImmediatePropagation() {
        immediateStopped = true;
      },
      currentTarget: {
        getAttribute: (attr: string) => (attr === "data-upgrade-cta" ? "post-compile-result" : null)
      }
    };

    const emittedFirst = handler.handleClick(fakeClickEvent);
    // Simulate bubble phase to document where beacon.js sits:
    if (!propagationStopped) {
      documentBeaconListenerCalled = true;
    }

    expect(emittedFirst).toBe(true);
    expect(propagationStopped).toBe(true);
    expect(immediateStopped).toBe(true);
    expect(documentBeaconListenerCalled).toBe(false);

    // Second click for the same post-compile result still stops propagation and is deduped!
    let secondPropagationStopped = false;
    const emittedSecond = handler.handleClick({
      stopPropagation() {
        secondPropagationStopped = true;
      },
      currentTarget: fakeClickEvent.currentTarget
    });
    expect(secondPropagationStopped).toBe(true);
    expect(emittedSecond).toBe(false);

    expect(sentBeacons, "sendBeacon should emit 1 deduped beacon").toHaveLength(1);
    expect(sentBeacons[0]!.url).toBe(OPS_BEACON_URL);
    const sentBody = JSON.parse(await sentBeacons[0]!.blob.text()) as Record<string, unknown>;
    expect(sentBody).toEqual({
      app: "clearcast-monday",
      kind: "funnel",
      stage: "upgrade_click",
      route: "/board-view",
      context: "post-compile-result",
      referrer: "https://monday.com/boards/123"
    });

    // After compiling a new rule, resetDedupe allows 1 click on the new result
    handler.resetDedupe();
    const emittedAfterReset = handler.handleClick({
      stopPropagation() {},
      currentTarget: fakeClickEvent.currentTarget
    });
    expect(emittedAfterReset).toBe(true);

    // Test keepalive fetch fallback when sendBeacon is unavailable (strictly mocked)
    const fetchCalls: Array<{ url: string; body: string; keepalive?: boolean }> = [];
    const sentFallback = emitUpgradeClickBeacon("/", "post-compile-result", "", {
      fetchImpl: (async (input, init) => {
        const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
        const keepalive = (init as { keepalive?: boolean } | undefined)?.keepalive;
        fetchCalls.push({ url, body: String(init?.body ?? ""), keepalive });
        return new Response(null, { status: 204 });
      }) as typeof fetch
    });
    expect(sentFallback).toBe(true);
    expect(fetchCalls, "fetch fallback should emit 1 beacon").toHaveLength(1);
    expect(fetchCalls[0]!.url).toBe("https://ops.pistacks.com/v1/beacon");
    expect(fetchCalls[0]!.keepalive).toBe(true);
    expect(JSON.parse(fetchCalls[0]!.body)).toMatchObject({
      app: "clearcast-monday",
      kind: "funnel",
      stage: "upgrade_click",
      route: "/",
      context: "post-compile-result"
    });
  });
});
