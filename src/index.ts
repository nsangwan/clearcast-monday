import { captureRun, priceFeedback } from "./evals";
import mondayManifest from "../monday-app-manifest.json";
import type {
  BoardSchema,
  ClearCastRecipeAst,
  MondayBoardItem,
  MondayRowValues
} from "./ast/types";
import {
  DEFAULT_SANDBOX_BOARD_ID,
  DEFAULT_SANDBOX_SCHEMA
} from "./data/sandbox-board";
import { FormulaBoardDO } from "./runtime/formula-board-do";
import { verifyMondayWebhookAuth } from "./runtime/monday-auth";
import { VERIFIED_RECIPE_TEMPLATES } from "./templates/recipes";
import {
  renderDemoVideoPage,
  renderHowToUsePage,
  renderPricingPage,
  renderPrivacyPage,
  renderSupportPage,
  renderTermsPage
} from "./ui/docs-pages";
import { buildLlmsTxt, buildRobotsTxt, buildSitemapXml } from "./ui/marketplace";
import {
  buildPostCompileProCardModel,
  resolveCompileTelemetryStage
} from "./ui/conversion";
import {
  handleConfigGet,
  handleIntentPost,
  handleLeadPost,
  resolveCheckoutConfig
} from "./conversion";
import {
  buildUpgradeMetadata,
  handleMcpGetDiscovery,
  handleMcpOptions,
  handleMcpPostJsonRpc,
  handleMcpServerCardGet
} from "./mcp";
import { renderStudioPage } from "./ui/studio-page";
import { OPS_APP, emitOps, sanitizeOpsMessage } from "./opsTelemetry";

import { monthlyTokens, receiptTier } from "./receipt";
import { handlePolar, PolarBilling } from "./polar";

export { FormulaBoardDO, PolarBilling };

function htmlResponse(html: string, allowMondayIframe: boolean = false): Response {
  const frameAncestors = allowMondayIframe
    ? "frame-ancestors 'self' https://*.monday.com https://monday.com;"
    : "frame-ancestors 'self';";
  return new Response(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin",
      "Content-Security-Policy": `default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline' https://ops.pistacks.com; img-src 'self' data:; connect-src 'self' https://api.monday.com https://ops.pistacks.com; ${frameAncestors}`
    }
  });
}

function jsonResponse(payload: unknown, status: number = 200): Response {
  return Response.json(payload, {
    status,
    headers: {
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "no-store"
    }
  });
}

function sanitizeBoardId(raw?: string | null): string {
  const cleaned = (raw ?? "").trim().replace(/[^a-zA-Z0-9_-]/g, "");
  return cleaned.length > 0 ? cleaned.slice(0, 64) : DEFAULT_SANDBOX_BOARD_ID;
}

function readOptionalSigningSecret(env: Env): string | undefined {
  const val: unknown = Reflect.get(env, "MONDAY_SIGNING_SECRET");
  return typeof val === "string" && val.trim().length > 0 ? val.trim() : undefined;
}

async function parseJsonOrFormBody(
  request: Request
): Promise<Record<string, unknown>> {
  const contentType = request.headers.get("content-type") ?? "";
  if (contentType.includes("application/x-www-form-urlencoded") || contentType.includes("multipart/form-data")) {
    const fd = await request.formData();
    const out: Record<string, unknown> = {};
    for (const [k, v] of fd.entries()) {
      if (typeof v === "string") {
        out[k] = v;
      }
    }
    return out;
  }
  return (await request.json()) as Record<string, unknown>;
}

const router = {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const { pathname } = url;

    try {
      if (pathname === "/api/price-feedback") return priceFeedback(request, env);

      if (pathname === "/checkout/pro" || pathname === "/checkout/enterprise") {
        if (request.method !== "GET") return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
        const checkout = resolveCheckoutConfig(env).checkout;
        const target = pathname === "/checkout/pro" ? checkout.pro : checkout.enterprise;
        if (!target || !target.startsWith("https://buy.polar.sh/polar_cl_")) {
          return jsonResponse({ error: "Checkout unavailable" }, 503);
        }
        return new Response(null, { status: 307, headers: { Location: target, "Cache-Control": "no-store" } });
      }

      const lookup = pathname === "/api/v1/entitlement";
      if (lookup && request.method !== "GET") {
        return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
      }
      const usesBilling = pathname === "/api/v1/compile" || pathname.startsWith("/api/v1/boards/") ||
        pathname === "/api/v1/recipes" || (pathname === "/mcp" && request.method === "POST");
      const tier = lookup || (usesBilling && request.headers.has("Authorization"))
        ? await receiptTier(request, env) : "free";
      if (!tier) return jsonResponse({ error: "A valid ClearCast bearer receipt is required" }, 401);
      const tokenLimit = monthlyTokens[tier];
      if (lookup) return jsonResponse({ tier, monthlyTokens: tokenLimit });

      // Static & Marketplace HTML pages
      if (request.method === "GET" && pathname === "/") {
        const boardId = sanitizeBoardId(url.searchParams.get("boardId"));
        const stub = env.FORMULA_BOARD_DO.getByName(boardId);
        const snapshot = await stub.getBoardSnapshot(boardId);
        const checkoutConfig = resolveCheckoutConfig(env);
        return htmlResponse(
          renderStudioPage({
            mode: "landing",
            boardId,
            schema: snapshot.schema,
            checkoutConfig
          }),
          false
        );
      }

      if (request.method === "GET" && pathname === "/board-view") {
        const boardId = sanitizeBoardId(url.searchParams.get("boardId"));
        const stub = env.FORMULA_BOARD_DO.getByName(boardId);
        const snapshot = await stub.getBoardSnapshot(boardId);
        return htmlResponse(
          renderStudioPage({
            mode: "board_view",
            boardId,
            schema: snapshot.schema
          }),
          true
        );
      }

      if (request.method === "GET" && (pathname === "/pricing" || pathname === "/monday-pricing")) {
        return htmlResponse(renderPricingPage(), true);
      }

      if (request.method === "GET" && pathname === "/demo-video") {
        return htmlResponse(renderDemoVideoPage(), true);
      }

      if (request.method === "GET" && pathname === "/how-to-use") {
        return htmlResponse(renderHowToUsePage(), true);
      }

      if (request.method === "GET" && pathname === "/privacy") {
        return htmlResponse(renderPrivacyPage(), true);
      }

      if (request.method === "GET" && pathname === "/terms") {
        return htmlResponse(renderTermsPage(), true);
      }

      if (request.method === "GET" && pathname === "/support") {
        return htmlResponse(renderSupportPage(), true);
      }

      if (request.method === "GET" && env.INDEXNOW_KEY && pathname === `/${env.INDEXNOW_KEY}.txt`) {
        return new Response(env.INDEXNOW_KEY, {
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "X-Content-Type-Options": "nosniff"
          }
        });
      }

      if (request.method === "GET" && pathname === "/robots.txt") {
        return new Response(buildRobotsTxt(), {
          status: 200,
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "public, max-age=3600",
            "X-Content-Type-Options": "nosniff"
          }
        });
      }

      if (request.method === "GET" && pathname === "/sitemap.xml") {
        return new Response(buildSitemapXml(), {
          status: 200,
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=3600",
            "X-Content-Type-Options": "nosniff"
          }
        });
      }

      if (request.method === "GET" && pathname === "/llms.txt") {
        return new Response(buildLlmsTxt(), {
          status: 200,
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "public, max-age=3600",
            "X-Content-Type-Options": "nosniff"
          }
        });
      }

      if (pathname === "/.well-known/mcp/server-card.json") {
        if (request.method === "OPTIONS") {
          return handleMcpOptions();
        }
        if (request.method === "GET") {
          return handleMcpServerCardGet(env);
        }
      }

      if (pathname === "/mcp") {
        if (request.method === "OPTIONS") {
          return handleMcpOptions();
        }
        if (request.method === "GET") {
          return handleMcpGetDiscovery(env);
        }
        if (request.method === "POST") {
          return handleMcpPostJsonRpc(request, env, ctx, tier);
        }
      }

      if (request.method === "GET" && pathname === "/monday-app-manifest.json") {
        return jsonResponse(mondayManifest);
      }

      // Health & Templates API
      if (request.method === "GET" && (pathname === "/api/health" || pathname === "/health")) {
        return jsonResponse({
          ok: true,
          app: env.APP_NAME,
          version: env.APP_VERSION,
          aiModel: env.AI_MODEL,
          zeroEvalAstEngine: true,
          zeroTokenWebhookRuntime: true,
          templatesCount: VERIFIED_RECIPE_TEMPLATES.length,
          defaultBoardId: DEFAULT_SANDBOX_BOARD_ID
        });
      }

      if (request.method === "GET" && pathname === "/api/v1/templates") {
        return jsonResponse({
          count: VERIFIED_RECIPE_TEMPLATES.length,
          templates: VERIFIED_RECIPE_TEMPLATES
        });
      }

      if (request.method === "GET" && pathname === "/api/v1/config") {
        return handleConfigGet(env);
      }

      if (pathname === "/api/v1/intent") {
        return handleIntentPost(request, env, ctx);
      }

      if (pathname === "/api/v1/lead") {
        return handleLeadPost(request, env, ctx);
      }

      // Board Snapshot API: GET /api/v1/boards/:boardId
      const boardMatch = /^\/api\/v1\/boards\/([a-zA-Z0-9_-]+)$/.exec(pathname);
      if (request.method === "GET" && boardMatch) {
        const boardId = sanitizeBoardId(boardMatch[1]);
        const stub = env.FORMULA_BOARD_DO.getByName(boardId);
        const snapshot = await stub.getBoardSnapshot(boardId, tokenLimit);
        return jsonResponse({ ...snapshot, tier });
      }

      // Custom Board Schema Upsert: POST /api/v1/boards/:boardId/schema
      const schemaUpdateMatch = /^\/api\/v1\/boards\/([a-zA-Z0-9_-]+)\/schema$/.exec(pathname);
      if (request.method === "POST" && schemaUpdateMatch) {
        const boardId = sanitizeBoardId(schemaUpdateMatch[1]);
        const body = (await request.json()) as {
          schema?: BoardSchema;
          items?: MondayBoardItem[];
        };
        if (!body.schema || !Array.isArray(body.schema.columns)) {
          return jsonResponse(
            {
              error:
                "Provide a valid BoardSchema object with a 'columns' array so ClearCast can verify active recipes against your updated schema."
            },
            400
          );
        }
        const stub = env.FORMULA_BOARD_DO.getByName(boardId);
        const updated = await stub.upsertBoardSchemaAndItems(
          boardId,
          body.schema,
          body.items,
          tokenLimit
        );
        return jsonResponse({ ok: true, ...updated });
      }

      // Simulate / Trigger Column Rename Schema Drift: POST /api/v1/boards/:boardId/schema-drift
      const driftSimMatch = /^\/api\/v1\/boards\/([a-zA-Z0-9_-]+)\/schema-drift$/.exec(pathname);
      if (request.method === "POST" && driftSimMatch) {
        const boardId = sanitizeBoardId(driftSimMatch[1]);
        const body = (await request.json()) as {
          renameColumnId?: string;
          newColumnId?: string;
          newColumnTitle?: string;
        };
        const fromId = (body.renameColumnId ?? "total_burn").trim();
        const toId = (body.newColumnId ?? "approved_spend_usd").trim();
        const toTitle = (body.newColumnTitle ?? "Approved Spend USD").trim();

        const stub = env.FORMULA_BOARD_DO.getByName(boardId);
        const snapshot = await stub.getBoardSnapshot(boardId, tokenLimit);

        const nextSchema: BoardSchema = {
          ...snapshot.schema,
          columns: snapshot.schema.columns.map((col) =>
            col.id === fromId
              ? { ...col, id: toId, title: toTitle }
              : col
          )
        };
        const nextItems: MondayBoardItem[] = snapshot.items.map((item) => {
          const nextVals: MondayRowValues = { ...item.values };
          if (fromId in nextVals) {
            nextVals[toId] = nextVals[fromId] ?? null;
            delete nextVals[fromId];
          }
          return { ...item, values: nextVals };
        });

        const updated = await stub.upsertBoardSchemaAndItems(
          boardId,
          nextSchema,
          nextItems,
          tokenLimit
        );
        return jsonResponse({
          ok: true,
          renamedFrom: fromId,
          renamedTo: toId,
          ...updated
        });
      }

      // Apply 1-Click Verified Self-Healed Drift Alert: POST /api/v1/boards/:boardId/drift-alerts/:alertId/apply
      const applyDriftMatch =
        /^\/api\/v1\/boards\/([a-zA-Z0-9_-]+)\/drift-alerts\/([a-zA-Z0-9_-]+)\/apply$/.exec(
          pathname
        );
      if (request.method === "POST" && applyDriftMatch) {
        const boardId = sanitizeBoardId(applyDriftMatch[1]);
        const alertId = applyDriftMatch[2]!;
        const stub = env.FORMULA_BOARD_DO.getByName(boardId);
        const applied = await stub.applyDriftAlertHeal(boardId, alertId);
        return jsonResponse({ ok: true, ...applied });
      }

      // Compile + Static Verifier + 10-Item Dry-Run Diff: POST /api/v1/compile
      if (request.method === "POST" && pathname === "/api/v1/compile") {
        const body = await parseJsonOrFormBody(request);
        const prompt = typeof body?.prompt === "string" ? body.prompt.trim() : "";
        if (prompt.length < 4) {
          const error = "Provide a plain-English formula instruction (at least 4 characters) describing which monday.com columns to compute and mutate.";
          return jsonResponse({
            error, code: -32602,
            repairHint: {
              rule: "PROMPT_TOO_SHORT", recommendedAction: error,
              minimalValidExample: { prompt: "Sum subitem costs into Total Burn" }
            },
            _meta: { tier, upgrade: buildUpgradeMetadata(env) }
          }, 400);
        }
        const telemetry = resolveCompileTelemetryStage({
          runMode: body.runMode,
          presetId: body.presetId,
          prompt
        });
        emitOps(ctx, request, {
          app: OPS_APP,
          kind: "funnel",
          stage: telemetry.stage,
          route: pathname,
          context: telemetry.context
        });
        const boardId = sanitizeBoardId(
          typeof body.boardId === "string" ? body.boardId : DEFAULT_SANDBOX_BOARD_ID
        );
        const previousAst =
          body.previousAst && typeof body.previousAst === "object"
            ? (body.previousAst as ClearCastRecipeAst)
            : undefined;
        const schemaOverride =
          body.schema && typeof body.schema === "object"
            ? (body.schema as BoardSchema)
            : undefined;
        const itemsOverride = Array.isArray(body.items)
          ? (body.items as MondayBoardItem[])
          : undefined;

        const stub = env.FORMULA_BOARD_DO.getByName(boardId);
        const compiled = await stub.compilePromptOnBoard({
          boardId,
          prompt,
          previousAst,
          schemaOverride,
          itemsOverride,
          tokenLimit
        });

        captureRun(ctx, request, env, "/api/v1/compile", body, compiled);
        if (!compiled.verification.valid) {
          const firstDiag =
            compiled.verification.diagnostics.find((d) => d.severity === "error") ??
            compiled.verification.diagnostics[0];
          emitOps(ctx, request, {
            app: OPS_APP,
            kind: "friction",
            route: pathname,
            category: "verifier_fail",
            rule: firstDiag?.code || "AST_VERIFIER_FAIL",
            message: sanitizeOpsMessage(
              firstDiag?.message || "Static AST schema verification rejected draft formula."
            )
          });
        }

        ctx.waitUntil(
          Promise.resolve().then(() => {
            console.log(
              JSON.stringify({
                message: "formula_compiled_and_dry_run_verified",
                boardId,
                compilerEngine: compiled.compilerEngine,
                valid: compiled.verification.valid,
                itemsEvaluated: compiled.dryRun.itemsEvaluated,
                itemsChanged: compiled.dryRun.itemsChanged,
                tokensUsed: compiled.totalTokensUsed
              })
            );
          })
        );

        const proUpgrade = buildPostCompileProCardModel({
          recipeName: compiled.compiledAst.name,
          valid: compiled.verification.valid,
          itemsEvaluated: compiled.dryRun.itemsEvaluated,
          totalCellMutations: compiled.dryRun.totalCellMutations
        });

        return jsonResponse({
          ok: compiled.verification.valid,
          boardId,
          runMode: telemetry.stage === "sample_run" ? "sample" : "real",
          ...(telemetry.matchedPresetId ? { presetId: telemetry.matchedPresetId } : {}),
          tier,
          ...(tier === "free" ? { proUpgrade } : {}),
          ...compiled
        });
      }

      // Activate Verified Recipe: POST /api/v1/recipes
      if (request.method === "POST" && pathname === "/api/v1/recipes") {
        const body = (await request.json()) as {
          boardId?: string;
          name?: string;
          prompt?: string;
          ast?: ClearCastRecipeAst;
        };
        if (!body.ast || !Array.isArray(body.ast.actions)) {
          emitOps(ctx, request, {
            app: OPS_APP,
            kind: "friction",
            route: pathname,
            category: "verifier_fail",
            rule: "MISSING_RECIPE_AST",
            message: "Attempted recipe activation without verified ClearCastRecipeAst actions."
          });
          return jsonResponse(
            {
              error:
                "Cannot activate recipe without a verified ClearCastRecipeAst JSON payload. Compile and dry-run verify your rule first."
            },
            400
          );
        }
        const boardId = sanitizeBoardId(body.boardId);
        const stub = env.FORMULA_BOARD_DO.getByName(boardId);
        try {
          const activated = await stub.activateRecipe({
            boardId,
            name: body.name ?? body.ast.name,
            prompt: body.prompt ?? body.ast.description,
            ast: body.ast
          });
          return jsonResponse({ ok: true, tier, recipe: activated }, 201);
        } catch (err) {
          const msg = err instanceof Error ? err.message : String(err);
          if (msg.includes("Cannot activate unverified AST")) {
            emitOps(ctx, request, {
              app: OPS_APP,
              kind: "friction",
              route: pathname,
              category: "verifier_fail",
              rule: "ACTIVATE_UNVERIFIED_AST",
              message: sanitizeOpsMessage(msg)
            });
          }
          throw err;
        }
      }

      // Monday.com Webhook Endpoint: POST /api/webhooks/monday
      if (request.method === "POST" && pathname === "/api/webhooks/monday") {
        const body = (await request.json()) as {
          challenge?: unknown;
          event?: {
            type?: string;
            boardId?: string | number;
            pulseId?: string | number;
            itemId?: string | number;
            pulseName?: string;
            columnId?: string;
            value?: unknown;
            subitemValues?: {
              subitemId: string;
              subitemName?: string;
              values: MondayRowValues;
            };
            itemOverride?: MondayBoardItem;
          };
        };

        // 1. Monday.com Webhook Registration Challenge Handshake (MUST echo immediately!)
        if (typeof body.challenge === "string" && body.challenge.length > 0) {
          console.log(
            JSON.stringify({
              message: "monday_webhook_challenge_handshake_completed"
            })
          );
          return jsonResponse({ challenge: body.challenge }, 200);
        }

        // 2. Verify Monday JWT signature when MONDAY_SIGNING_SECRET is configured
        const signingSecret = readOptionalSigningSecret(env);
        const authCheck = await verifyMondayWebhookAuth(
          request.headers.get("Authorization"),
          signingSecret
        );
        if (!authCheck.authenticated) {
          return jsonResponse(
            {
              ok: false,
              error:
                authCheck.reason ??
                "Unauthorized monday.com webhook signature — verify MONDAY_SIGNING_SECRET."
            },
            401
          );
        }

        if (!body.event) {
          return jsonResponse(
            {
              ok: false,
              error:
                "Missing 'event' or 'challenge' payload in monday.com webhook request."
            },
            400
          );
        }

        const boardId = sanitizeBoardId(
          body.event.boardId !== undefined
            ? String(body.event.boardId)
            : DEFAULT_SANDBOX_BOARD_ID
        );
        const itemId = String(
          body.event.pulseId ?? body.event.itemId ?? "item-101"
        );

        let extractedScalar: string | number | boolean | null | undefined;
        if (body.event.value !== undefined) {
          if (
            typeof body.event.value === "string" ||
            typeof body.event.value === "number" ||
            typeof body.event.value === "boolean" ||
            body.event.value === null
          ) {
            extractedScalar = body.event.value;
          } else if (typeof body.event.value === "object") {
            const valObj = body.event.value as {
              value?: string | number;
              label?: { text?: string } | string;
              date?: string;
            };
            if (typeof valObj.label === "string") {
              extractedScalar = valObj.label;
            } else if (valObj.label && typeof valObj.label.text === "string") {
              extractedScalar = valObj.label.text;
            } else if (typeof valObj.date === "string") {
              extractedScalar = valObj.date;
            } else if (valObj.value !== undefined) {
              const maybeNum = Number(valObj.value);
              extractedScalar = Number.isFinite(maybeNum)
                ? maybeNum
                : String(valObj.value);
            }
          }
        }

        const stub = env.FORMULA_BOARD_DO.getByName(boardId);
        const runtime = await stub.executeWebhookEvent({
          boardId,
          itemId,
          itemName: body.event.pulseName,
          triggerType:
            body.event.type === "create_pulse"
              ? "create_item"
              : body.event.type === "update_subitem"
                ? "update_subitem"
                : "update_column_value",
          changedColumnId: body.event.columnId,
          newColumnValue: extractedScalar,
          subitemValues: body.event.subitemValues,
          itemOverride: body.event.itemOverride
        });

        ctx.waitUntil(
          Promise.resolve().then(() => {
            console.log(
              JSON.stringify({
                message: "monday_webhook_executed_zero_token",
                boardId,
                itemId,
                evaluatedRecipes: runtime.evaluatedRecipes,
                mutationsEmitted: runtime.executedMutations.length,
                driftAlerts: runtime.driftAlertsTriggered.length,
                totalRuntimeMs: runtime.totalRuntimeMs,
                llmTokensUsed: 0
              })
            );
          })
        );

        return jsonResponse({
          ok: true,
          authMode: authCheck.mode,
          runtime
        });
      }

      return jsonResponse(
        {
          error: `Route ${request.method} ${pathname} not found on ClearCast for monday.com.`,
          availableRoutes: [
            "GET /",
            "GET /board-view",
            "GET /how-to-use",
            "GET /privacy",
            "GET /terms",
            "GET /support",
            "GET /monday-app-manifest.json",
            "GET /.well-known/mcp/server-card.json",
            "GET /llms.txt",
            "POST /mcp",
            "GET /api/health",
            "GET /api/v1/config",
            "GET /api/v1/templates",
            "POST /api/v1/intent",
            "POST /api/v1/lead",
            "POST /api/v1/compile",
            "POST /api/v1/recipes",
            "POST /api/webhooks/monday"
          ]
        },
        404
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      emitOps(ctx, request, {
        app: OPS_APP,
        kind: "error",
        route: pathname,
        errorName: error instanceof Error ? error.name : "Error",
        message: sanitizeOpsMessage(message),
        stack: error instanceof Error ? error.stack : undefined
      });
      console.error(
        JSON.stringify({
          message: "unhandled_worker_error",
          path: pathname,
          method: request.method,
          error: message
        })
      );
      return jsonResponse(
        {
          ok: false,
          error: message,
          defaultSchemaBoard: DEFAULT_SANDBOX_SCHEMA.boardId
        },
        500
      );
    }
  }
} satisfies ExportedHandler<Env>;

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    if (new URL(request.url).pathname === "/api/webhooks/polar") {
      return handlePolar(request, env);
    }
    const isHead = request.method === "HEAD";
    const routedRequest = isHead ? new Request(request, { method: "GET" }) : request;
    const response = await router.fetch(routedRequest, env, ctx);

    if (routedRequest.method === "GET" && response.ok && !response.headers.has("Allow")) {
      response.headers.set("Allow", "GET, HEAD");
    }
    return isHead ? new Response(null, response) : response;
  }
} satisfies ExportedHandler<Env>;
