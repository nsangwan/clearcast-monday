import { routeAgentRequest } from "agents";
import { readBoundedBody } from "./body";
import { verifyRecipeAst } from "./compiler/verifier";
import { captureRun, priceFeedback } from "./evals";
import mondayManifest from "../monday-app-manifest.json";
import type {
  BoardSchema,
  ClearCastRecipeAst,
  MondayBoardItem,
  MondayRowValues
} from "./ast/types";
import {
  CastAdvisorAgent,
  INTERNAL_BOARD_ID_HEADER,
  INTERNAL_BOARD_KEY_HEADER
} from "./agent/cast-advisor-agent";
import {
  constantTimeEqual,
  deriveAdvisorInstanceName,
  extractSandboxSession,
  mintAdvisorToken,
  resolveWorkspaceIdentity
} from "./auth/workspace-identity";
import {
  DEFAULT_SANDBOX_BOARD_ID,
  DEFAULT_SANDBOX_SCHEMA
} from "./data/sandbox-board";
import { buildComputedImportCsv } from "./export/csv-import";
import { buildRuleSpecJson } from "./export/rule-spec";
import { buildSignoffReportHtml, SIGNOFF_REPORT_CSP } from "./export/signoff-report";
import { buildXlsxAuditWorkbook } from "./export/xlsx-audit";
import {
  INTAKE_LIMITS,
  IntakeLimitError,
  parseMondayCsvBoard,
  parseMondayJsonBoard,
  parseMondayXlsxBoard
} from "./intake/board-parser";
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
  validateOptionalSchema, validateOptionalItems, promptProblem, MAX_PROMPT_LENGTH,
  handleMcpServerCardGet
} from "./mcp";
import { renderStudioPage } from "./ui/studio-page";
import { OPS_APP, emitOps, sanitizeOpsMessage, trackCheckout } from "./opsTelemetry";

import { monthlyTokens, receiptTier } from "./receipt";
import { handlePolar, PolarBilling } from "./polar";

export { CastAdvisorAgent, FormulaBoardDO, PolarBilling };

function resolveWsConnectOrigin(requestUrl?: string): string {
  const prodWs = "wss://clearcast.pistacks.com wss://clearcast.preps.in";
  if (!requestUrl) return prodWs;
  try {
    const u = new URL(requestUrl);
    if (["localhost", "127.0.0.1", "[::1]"].includes(u.hostname)) {
      const proto = u.protocol === "https:" ? "wss:" : "ws:";
      return `${prodWs} ${proto}//${u.host}`;
    }
    return prodWs;
  } catch {
    return prodWs;
  }
}

function htmlResponse(html: string, allowMondayIframe: boolean = false, requestUrl?: string): Response {
  const frameAncestors = allowMondayIframe
    ? "frame-ancestors 'self' https://*.monday.com https://monday.com;"
    : "frame-ancestors 'self';";
  const wsOrigins = resolveWsConnectOrigin(requestUrl);
  return new Response(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin",
      "Content-Security-Policy": `default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline' https://ops.pistacks.com; img-src 'self' data:; connect-src 'self' https://api.monday.com https://ops.pistacks.com ${wsOrigins}; ${frameAncestors}`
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
): Promise<Record<string, unknown> | null> {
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
  const body = await request.json<Record<string, unknown> | null>();
  return body !== null && typeof body === "object" && !Array.isArray(body) ? body : null;
}

// A receipt changes quota, never board ownership. Only a board-scoped grant
// can select the original storage namespace shared with signed monday events.
async function boardAccess(request: Request, env: Env, id: string) {
  const grant = request.headers.get("X-ClearCast-Board-JWT");
  if (grant !== null) {
    const auth = await verifyMondayWebhookAuth(grant, readOptionalSigningSecret(env));
    const claims = auth.claims;
    if (auth.mode === "verified_jwt" && claims?.aud === "clearcast-board" &&
        claims.boardId === id && typeof claims.exp === "number" && claims.exp > Date.now() / 1000) {
      return env.FORMULA_BOARD_DO.getByName(id);
    }
    return null;
  }
  const session = sandboxSession(request);
  if (session) return env.FORMULA_BOARD_DO.getByName(`demo:${session}:${id}`);
  if (id === DEFAULT_SANDBOX_BOARD_ID &&
      (request.method === "GET" || new URL(request.url).pathname === "/api/v1/compile")) {
    return env.FORMULA_BOARD_DO.getByName(`sample:${id}`);
  }
  return null;
}

function sandboxSession(request: Request) {
  return extractSandboxSession(request);
}

function unauthorizedBoard() {
  return jsonResponse({ error: "A board-specific grant is required. Open Studio for an isolated demo." }, 401);
}

const router = {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const { pathname } = url;

    try {
      // Static client island assets (/assets/*)
      if ((request.method === "GET" || request.method === "HEAD") && pathname.startsWith("/assets/")) {
        const assetsBinding = Reflect.get(env, "ASSETS") as Fetcher | undefined;
        if (assetsBinding && typeof assetsBinding.fetch === "function") {
          const assetRes = await assetsBinding.fetch(request);
          if (assetRes.status !== 404) {
            return assetRes;
          }
        }
        return new Response("Not Found", { status: 404 });
      }

      // Authenticated, namespace-isolated Cloudflare Agent route: /agents/cast-advisor/:instance/*
      if (pathname.startsWith("/agents/")) {
        const agentMatch = /^\/agents\/([^/]+)\/([^/]+)(?:\/.*)?$/.exec(pathname);
        if (!agentMatch || agentMatch[1] !== "cast-advisor") {
          return jsonResponse({ error: "Agent route not found." }, 404);
        }
        const requestedInstance = decodeURIComponent(agentMatch[2]!);
        const boardId = sanitizeBoardId(url.searchParams.get("boardId"));
        const identity = await resolveWorkspaceIdentity(request, env, boardId, {
          allowAdvisorToken: true
        });
        if (!identity || !identity.advisorInstanceName) {
          return jsonResponse({ error: "Authentication required for Formula Advisor." }, 401);
        }
        if (!constantTimeEqual(requestedInstance, identity.advisorInstanceName)) {
          return jsonResponse({ error: "Advisor instance does not match active board session." }, 403);
        }

        const advisorTier = request.headers.has("Authorization")
          ? await receiptTier(request, env)
          : "free";
        const advisorTokenLimit = monthlyTokens[advisorTier ?? "free"];

        // Strip untrusted internal headers & credential-bearing ?token= before forwarding
        const cleanHeaders = new Headers(request.headers);
        cleanHeaders.delete(INTERNAL_BOARD_KEY_HEADER);
        cleanHeaders.delete(INTERNAL_BOARD_ID_HEADER);
        cleanHeaders.delete("X-ClearCast-Internal-Token-Limit");
        cleanHeaders.set(INTERNAL_BOARD_KEY_HEADER, identity.boardStorageKey);
        cleanHeaders.set(INTERNAL_BOARD_ID_HEADER, identity.boardId);
        cleanHeaders.set("X-ClearCast-Internal-Token-Limit", String(advisorTokenLimit));

        const cleanUrl = new URL(request.url);
        cleanUrl.searchParams.delete("token");
        const forwardedReq = new Request(cleanUrl.toString(), {
          method: request.method,
          headers: cleanHeaders,
          body: request.method === "GET" || request.method === "HEAD" ? undefined : request.body
        });
        // Restricted routing env: ONLY CAST_ADVISOR is reachable via /agents/*
        const agentRes = await routeAgentRequest(forwardedReq, {
          CAST_ADVISOR: env.CAST_ADVISOR
        });
        return agentRes ?? jsonResponse({ error: "Advisor route not found." }, 404);
      }

      if (pathname === "/favicon.ico" && request.method === "GET") {
        return new Response(null, { status: 204 });
      }
      if (pathname === "/api/price-feedback") return priceFeedback(request, env);

      const checkoutRoute = /^\/(?:api\/)?checkout\/(pro|enterprise|polar|19|79)\/?$/.exec(pathname);
      if (checkoutRoute) {
        if (!["GET", "HEAD"].includes(request.method)) return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
        const checkout = resolveCheckoutConfig(env).checkout;
        const plan = checkoutRoute[1];
        const target = plan === "enterprise" || plan === "79" ? checkout.enterprise : checkout.pro;
        if (!target || !target.startsWith("https://buy.polar.sh/polar_cl_")) {
          return jsonResponse({ error: "Checkout unavailable" }, 503);
        }
        const secret = Reflect.get(env, "OPS_EVAL_INGEST_TOKEN");
        if (typeof secret === "string") ctx.waitUntil(trackCheckout(request, secret).catch(() => {}));
        const location = new URL(target);
        location.searchParams.set("reference_id", crypto.randomUUID());
        return new Response(null, { status: 307, headers: { Location: location.href, "Cache-Control": "no-store" } });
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
      const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
      if (request.method === "GET" && (pathname === "/" || pathname === "/board-view")) {
        const boardId = sanitizeBoardId(url.searchParams.get("boardId"));
        const embedded = pathname === "/board-view";
        const existingSession = sandboxSession(request);
        const activeSession = existingSession ?? crypto.randomUUID();
        const snapshot = existingSession
          ? await env.FORMULA_BOARD_DO.getByName(`demo:${existingSession}:${boardId}`).getBoardSnapshot(boardId)
          : null;
        const schema = snapshot ? snapshot.schema : { ...DEFAULT_SANDBOX_SCHEMA, boardId };
        const advisorInstanceName = await deriveAdvisorInstanceName("demo_session", boardId, activeSession);
        const response = htmlResponse(
          renderStudioPage({
            local,
            mode: embedded ? "board_view" : "landing",
            boardId,
            schema,
            advisorInstanceName,
            ...(!embedded ? { checkoutConfig: resolveCheckoutConfig(env) } : {})
          }),
          embedded,
          request.url
        );
        response.headers.set("Cache-Control", "private, no-store");
        if (!existingSession) {
          response.headers.set(
            "Set-Cookie",
            `__Host-cc-demo=${activeSession}; Path=/; Secure; HttpOnly; SameSite=None; Partitioned`
          );
        }
        return response;
      }

      if (request.method === "GET" && (pathname === "/pricing" || pathname === "/monday-pricing")) {
        return htmlResponse(renderPricingPage(pathname === "/pricing", local), true);
      }

      if (request.method === "GET" && pathname === "/demo-video") {
        return htmlResponse(renderDemoVideoPage(local), true);
      }

      if (request.method === "GET" && pathname === "/how-to-use") {
        return htmlResponse(renderHowToUsePage(local), true);
      }

      if (request.method === "GET" && pathname === "/privacy") {
        return htmlResponse(renderPrivacyPage(local), true);
      }

      if (request.method === "GET" && pathname === "/terms") {
        return htmlResponse(renderTermsPage(local), true);
      }

      if (request.method === "GET" && pathname === "/support") {
        return htmlResponse(renderSupportPage(local), true);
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
        return handleIntentPost(request, env);
      }

      if (pathname === "/api/v1/lead") {
        return handleLeadPost(request, env, ctx);
      }

      // Board Snapshot API: GET /api/v1/boards/:boardId
      const boardMatch = /^\/api\/v1\/boards\/([a-zA-Z0-9_-]+)$/.exec(pathname);
      if (request.method === "GET" && boardMatch) {
        const boardId = sanitizeBoardId(boardMatch[1]);
        const stub = await boardAccess(request, env, boardId);
        if (!stub) return unauthorizedBoard();
        const snapshot = await stub.getBoardSnapshot(boardId, tokenLimit);
        return jsonResponse({ ...snapshot, tier });
      }

      // Delete / Reset Imported Board Data: DELETE /api/v1/boards/:boardId
      if (request.method === "DELETE" && boardMatch) {
        const boardId = sanitizeBoardId(boardMatch[1]);
        const identity = await resolveWorkspaceIdentity(request, env, boardId);
        if (!identity || !identity.canMutate) return unauthorizedBoard();
        const stub = env.FORMULA_BOARD_DO.getByName(identity.boardStorageKey);
        await stub.deleteBoardData(boardId);
        return jsonResponse({ ok: true, boardId });
      }

      // Advisor WS Token / Instance Info: POST /api/v1/boards/:boardId/advisor-token
      const advisorTokenMatch = /^\/api\/v1\/boards\/([a-zA-Z0-9_-]+)\/advisor-token$/.exec(pathname);
      if (request.method === "POST" && advisorTokenMatch) {
        const boardId = sanitizeBoardId(advisorTokenMatch[1]);
        const identity = await resolveWorkspaceIdentity(request, env, boardId);
        if (!identity || !identity.advisorInstanceName || !identity.canMutate) {
          return unauthorizedBoard();
        }
        const token =
          identity.mode === "verified_jwt"
            ? await mintAdvisorToken(env, boardId, 900, identity.grantExp)
            : null;
        return jsonResponse({
          ok: true,
          boardId,
          advisorInstanceName: identity.advisorInstanceName,
          ...(token ? { token } : {})
        });
      }

      // Import Messy monday.com Board (.xlsx / .csv / .json): POST /api/v1/boards/:boardId/import
      const importMatch = /^\/api\/v1\/boards\/([a-zA-Z0-9_-]+)\/import$/.exec(pathname);
      if (request.method === "POST" && importMatch) {
        const boardId = sanitizeBoardId(importMatch[1]);
        const identity = await resolveWorkspaceIdentity(request, env, boardId);
        if (!identity || !identity.canMutate) return unauthorizedBoard();
        const stub = env.FORMULA_BOARD_DO.getByName(identity.boardStorageKey);

        try {
          const contentType = request.headers.get("content-type") ?? "";
          let filename = "board.csv";
          let bytes: Uint8Array | null = null;
          let text: string | null = null;

          if (contentType.includes("multipart/form-data")) {
            const fd = await request.formData();
            const file = fd.get("file");
            if (!file || typeof file === "string") {
              return jsonResponse({ error: "Attach a .xlsx, .csv, or .json monday.com export in the 'file' field." }, 400);
            }
            filename = file.name || "board-export";
            const buf = await file.arrayBuffer();
            if (buf.byteLength > INTAKE_LIMITS.maxCompressedBytes) {
              return jsonResponse({ error: "Uploaded file exceeds 2 MB limit." }, 413);
            }
            bytes = new Uint8Array(buf);
          } else {
            const raw = await readBoundedBody(request, 3 * 1024 * 1024);
            if (raw === null) return jsonResponse({ error: "Upload exceeds size limit." }, 413);
            const body = JSON.parse(raw) as {
              filename?: string;
              contentBase64?: string;
              contentText?: string;
            };
            filename = (body.filename || "board.csv").trim();
            if (typeof body.contentBase64 === "string") {
              const binStr = atob(body.contentBase64);
              bytes = new Uint8Array(binStr.length);
              for (let i = 0; i < binStr.length; i++) bytes[i] = binStr.charCodeAt(i);
            } else if (typeof body.contentText === "string") {
              text = body.contentText;
            } else {
              return jsonResponse({ error: "Provide file upload or contentBase64/contentText." }, 400);
            }
          }

          const lowerName = filename.toLowerCase();
          const isZipMagic =
            bytes !== null && bytes.byteLength >= 4 && bytes[0] === 0x50 && bytes[1] === 0x4b;
          let parsed;
          if (lowerName.endsWith(".xlsx") || isZipMagic) {
            if (!bytes) {
              return jsonResponse({ error: "Binary .xlsx content required." }, 400);
            }
            parsed = parseMondayXlsxBoard(bytes, filename, boardId);
          } else if (lowerName.endsWith(".json")) {
            const jsonText = text ?? new TextDecoder("utf-8").decode(bytes!);
            parsed = parseMondayJsonBoard(jsonText, filename, boardId);
          } else {
            const csvText = text ?? new TextDecoder("utf-8").decode(bytes!);
            parsed = parseMondayCsvBoard(csvText, filename, boardId);
          }

          const imported = await stub.importParsedBoard(boardId, parsed, tokenLimit);
          emitOps(ctx, request, {
            app: OPS_APP,
            kind: "funnel",
            stage: "real_run",
            route: pathname,
            context: `own_data:${parsed.reconciliation.sourceFormat}`
          });
          return jsonResponse({
            ok: true,
            boardId,
            revision: imported.revision,
            identityProvenance: imported.identityProvenance,
            schema: imported.schema,
            reconciliation: imported.reconciliation,
            driftAlertsTriggered: imported.driftAlertsTriggered,
            sampleRows: parsed.items.slice(0, 10)
          });
        } catch (err) {
          if (err instanceof IntakeLimitError) {
            const status = err.code.includes("TOO_LARGE") ? 413 : 400;
            return jsonResponse({ ok: false, code: err.code, error: err.message }, status);
          }
          return jsonResponse(
            { ok: false, error: err instanceof Error ? err.message : "Could not parse uploaded board." },
            400
          );
        }
      }

      // Authoritative CAS Apply Proposal: POST /api/v1/boards/:boardId/apply-proposal
      const applyProposalMatch = /^\/api\/v1\/boards\/([a-zA-Z0-9_-]+)\/apply-proposal$/.exec(pathname);
      if (request.method === "POST" && applyProposalMatch) {
        const boardId = sanitizeBoardId(applyProposalMatch[1]);
        const identity = await resolveWorkspaceIdentity(request, env, boardId);
        if (!identity || !identity.canMutate) return unauthorizedBoard();
        const body = await request
          .json<{ proposalId?: string; expectedRevision?: number; activate?: boolean }>()
          .catch(() => null);
        if (!body || typeof body.proposalId !== "string" || typeof body.expectedRevision !== "number") {
          return jsonResponse({ error: "Provide proposalId (string) and expectedRevision (number)." }, 400);
        }
        const stub = env.FORMULA_BOARD_DO.getByName(identity.boardStorageKey);
        const applied = await stub.applyProposal({
          boardId,
          proposalId: body.proposalId,
          expectedRevision: body.expectedRevision,
          activate: Boolean(body.activate)
        });
        if (!applied.ok) {
          return jsonResponse(
            { ok: false, error: applied.error, currentRevision: applied.currentRevision },
            applied.status
          );
        }
        return jsonResponse({
          ok: true,
          idempotent: applied.idempotent,
          boardId,
          revision: applied.revision,
          resultId: applied.resultId,
          recipe: applied.recipe,
          dryRun: {
            boardId: applied.result.boardId,
            boardName: applied.result.boardName,
            itemsEvaluated: applied.result.itemsEvaluated,
            itemsChanged: applied.result.itemsChanged,
            totalCellMutations: applied.result.totalCellMutations,
            totalExecutionTimeMs: applied.result.totalExecutionTimeMs,
            columnsTouched: [],
            rows: applied.result.rows,
            edgeCaseWarnings: applied.result.edgeCaseWarnings,
            coverage: applied.result.coverage
          },
          compiledAst: applied.result.ast
        });
      }

      // Immutable Verified Result Exports: GET /api/v1/boards/:boardId/results/:resultId/export/:format
      const exportMatch =
        /^\/api\/v1\/boards\/([a-zA-Z0-9_-]+)\/results\/([a-zA-Z0-9_-]+)\/export\/(xlsx|csv|json|html)$/.exec(
          pathname
        );
      if (request.method === "GET" && exportMatch) {
        const boardId = sanitizeBoardId(exportMatch[1]);
        const resultId = exportMatch[2]!;
        const format = exportMatch[3] as "xlsx" | "csv" | "json" | "html";
        const stub = await boardAccess(request, env, boardId);
        if (!stub) return unauthorizedBoard();
        const verifiedResult = await stub.getVerifiedResult(boardId, resultId);
        if (!verifiedResult) {
          return jsonResponse({ error: "Verified dry-run result not found. Re-run preview to generate exports." }, 404);
        }
        const safeSlug = verifiedResult.boardName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "")
          .slice(0, 40) || "clearcast-board";

        if (format === "xlsx") {
          const workbook = buildXlsxAuditWorkbook(verifiedResult);
          return new Response(workbook, {
            status: 200,
            headers: {
              "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
              "Content-Disposition": `attachment; filename="${safeSlug}-audit-v${verifiedResult.revision}.xlsx"`,
              "X-Content-Type-Options": "nosniff",
              "Cache-Control": "no-store"
            }
          });
        }
        if (format === "csv") {
          const csv = buildComputedImportCsv(verifiedResult);
          return new Response(csv, {
            status: 200,
            headers: {
              "Content-Type": "text/csv; charset=utf-8",
              "Content-Disposition": `attachment; filename="${safeSlug}-computed-v${verifiedResult.revision}.csv"`,
              "X-Content-Type-Options": "nosniff",
              "Cache-Control": "no-store"
            }
          });
        }
        if (format === "json") {
          const json = buildRuleSpecJson(verifiedResult);
          return new Response(json, {
            status: 200,
            headers: {
              "Content-Type": "application/json; charset=utf-8",
              "Content-Disposition": `attachment; filename="${safeSlug}-rule-spec-v${verifiedResult.revision}.json"`,
              "X-Content-Type-Options": "nosniff",
              "Cache-Control": "no-store"
            }
          });
        }
        const reportHtml = buildSignoffReportHtml(verifiedResult);
        return new Response(reportHtml, {
          status: 200,
          headers: {
            "Content-Type": "text/html; charset=utf-8",
            "Content-Disposition": `attachment; filename="${safeSlug}-signoff-v${verifiedResult.revision}.html"`,
            "Content-Security-Policy": SIGNOFF_REPORT_CSP,
            "X-Content-Type-Options": "nosniff",
            "Cache-Control": "no-store"
          }
        });
      }

      // Custom Board Schema Upsert: POST /api/v1/boards/:boardId/schema
      const schemaUpdateMatch = /^\/api\/v1\/boards\/([a-zA-Z0-9_-]+)\/schema$/.exec(pathname);
      if (request.method === "POST" && schemaUpdateMatch) {
        const boardId = sanitizeBoardId(schemaUpdateMatch[1]);
        const stub = await boardAccess(request, env, boardId);
        if (!stub) return unauthorizedBoard();
        const body = await request.json<{ schema?: unknown; items?: unknown }>().catch(() => null);
        const schema = validateOptionalSchema(body?.schema);
        const items = Array.isArray(body?.items) && body.items.length === 0
          ? { ok: true as const, items: [] }
          : validateOptionalItems(body?.items);
        if (!body?.schema || !schema.ok || !items.ok) {
          return jsonResponse({ error: "Provide a BoardSchema with non-empty columns and optional valid board items." }, 400);
        }
        const updated = await stub.upsertBoardSchemaAndItems(
          boardId,
          schema.schema,
          body.items === undefined ? undefined : items.items,
          tokenLimit
        );
        return jsonResponse({ ok: true, ...updated });
      }

      // Simulate / Trigger Column Rename Schema Drift: POST /api/v1/boards/:boardId/schema-drift
      const driftSimMatch = /^\/api\/v1\/boards\/([a-zA-Z0-9_-]+)\/schema-drift$/.exec(pathname);
      if (request.method === "POST" && driftSimMatch) {
        const boardId = sanitizeBoardId(driftSimMatch[1]);
        const stub = await boardAccess(request, env, boardId);
        if (!stub) return unauthorizedBoard();
        const body = (await request.json()) as {
          renameColumnId?: string;
          newColumnId?: string;
          newColumnTitle?: string;
        };
        const fromId = (body.renameColumnId ?? "total_burn").trim();
        const toId = (body.newColumnId ?? "approved_spend_usd").trim();
        const toTitle = (body.newColumnTitle ?? "Approved Spend USD").trim();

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
        const stub = await boardAccess(request, env, boardId);
        if (!stub) return unauthorizedBoard();
        const applied = await stub.applyDriftAlertHeal(boardId, alertId);
        return jsonResponse({ ok: true, ...applied });
      }

      // Compile + Static Verifier + 10-Item Dry-Run Diff: POST /api/v1/compile
      if (request.method === "POST" && pathname === "/api/v1/compile") {
        const invalid = (rule: string, error: string, status = 400) => jsonResponse({
          error, message: error, code: -32602,
          repairHint: { rule, recommendedAction: error,
            minimalValidExample: { prompt: "Sum subitem costs into Total Burn" } },
          _meta: { tier, upgrade: buildUpgradeMetadata() }
        }, status);
        let body: Record<string, unknown> | null;
        try {
          const raw = await readBoundedBody(request, 256 * 1024);
          if (raw === null) return invalid("BODY_TOO_LARGE", "Reduce the request to 256 KiB or less.", 413);
          body = await parseJsonOrFormBody(new Request(request.url, {
            method: "POST", headers: request.headers, body: raw
          }));
        } catch {
          return invalid("INVALID_BODY", "Send valid JSON or form data with a top-level prompt.");
        }
        if (!body) return invalid("INVALID_BODY", "Send a JSON object with a top-level prompt field.");
        const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
        if (prompt.length < 4) return invalid("PROMPT_TOO_SHORT",
          "Provide a plain-English formula instruction (at least 4 characters) in the top-level prompt field.");
        if (prompt.length > MAX_PROMPT_LENGTH) return invalid("PROMPT_TOO_LONG",
          `Shorten the prompt to ${MAX_PROMPT_LENGTH} characters or less.`);
        const problem = promptProblem(prompt);
        if (problem) return invalid("UNSUPPORTED_FORMULA", problem);
        const schema = validateOptionalSchema(body.schema);
        if (!schema.ok) return invalid("INVALID_SCHEMA", schema.reason);
        const items = validateOptionalItems(body.items);
        if (!items.ok) return invalid("INVALID_ITEMS", items.reason);
        if (body.boardId !== undefined && (typeof body.boardId !== "string" ||
            !/^[a-zA-Z0-9_-]{1,64}$/.test(body.boardId))) {
          return invalid("INVALID_BOARD", "Use a board ID of 1–64 letters, digits, underscores or dashes.");
        }
        const boardId = sanitizeBoardId(
          typeof body.boardId === "string" ? body.boardId : DEFAULT_SANDBOX_BOARD_ID
        );
        const previousAst = body.previousAst as ClearCastRecipeAst | undefined;
        const schemaOverride = body.schema === undefined ? undefined : schema.schema;
        const itemsOverride = body.items === undefined ? undefined : items.items;

        const stub = await boardAccess(request, env, boardId);
        if (!stub) return unauthorizedBoard();
        if (previousAst != null) {
          const activeSchema = schemaOverride ?? (await stub.getBoardSnapshot(boardId)).schema;
          try {
            if (!verifyRecipeAst(previousAst, activeSchema).valid) throw new Error();
          } catch {
            return invalid("INVALID_AST", "Omit previousAst or supply a verified recipe for this board.");
          }
        }
        const telemetry = resolveCompileTelemetryStage({
          runMode: body.runMode,
          presetId: body.presetId,
          prompt
        });
        const compiled = await stub.compilePromptOnBoard({
          boardId,
          prompt,
          previousAst,
          schemaOverride,
          itemsOverride,
          tokenLimit
        });
        if ("inputProblem" in compiled) {
          return invalid(compiled.inputProblem.rule, `${compiled.inputProblem.reason} Correct the board and re-import it.`);
        }
        emitOps(ctx, request, {
          app: OPS_APP,
          kind: "funnel",
          stage: telemetry.stage,
          route: pathname,
          context: compiled.isImported ? `own_data:${telemetry.context}` : telemetry.context,
          isInternal: body.internal === true || request.headers.has("X-PiStack-Internal")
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
        const stub = await boardAccess(request, env, boardId);
        if (!stub) return unauthorizedBoard();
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
        if (!authCheck.authenticated || authCheck.claims?.aud === "clearcast-board") {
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

        const session = sandboxSession(request);
        if (authCheck.mode !== "verified_jwt" && !session) return unauthorizedBoard();
        const stub = env.FORMULA_BOARD_DO.getByName(authCheck.mode === "verified_jwt"
          ? boardId : `demo:${session}:${boardId}`);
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
    const pathname = new URL(request.url).pathname;
    if (pathname === "/api/webhooks/polar") {
      return handlePolar(request, env);
    }
    const isHead = request.method === "HEAD";
    const routedRequest = isHead && !/^\/(?:api\/)?checkout\//.test(pathname) ? new Request(request, { method: "GET" }) : request;
    const response = await router.fetch(routedRequest, env, ctx);

    if (
      routedRequest.method === "GET" &&
      response.ok &&
      response.status !== 101 &&
      !pathname.startsWith("/agents/") &&
      !pathname.startsWith("/assets/") &&
      !response.headers.has("Allow")
    ) {
      response.headers.set("Allow", "GET, HEAD");
    }
    return isHead ? new Response(null, response) : response;
  }
} satisfies ExportedHandler<Env>;
