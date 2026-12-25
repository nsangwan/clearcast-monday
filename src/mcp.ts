import { readBoundedBody } from "./body";
import { captureRun } from "./evals";
import { monthlyTokens, type Tier } from "./receipt";
import type { BoardSchema, MondayBoardItem, MondayChildRow, MondayColumnSchema, MondayColumnType } from "./ast/types";
import { runTenItemDryRun } from "./compiler/dry-run";
import { compileNaturalLanguagePattern } from "./compiler/pattern-compiler";
import { verifyRecipeAst } from "./compiler/verifier";
import {
  BILLING_CURRENCIES,
  resolveCheckoutConfig,
  type ConversionBindings
} from "./conversion";
import { DEFAULT_SANDBOX_ITEMS, DEFAULT_SANDBOX_SCHEMA } from "./data/sandbox-board";
import { OPS_APP, emitOps, mcpClient } from "./opsTelemetry";
import { VERIFIED_RECIPE_TEMPLATES, type VerifiedRecipeTemplate } from "./templates/recipes";
import { CLEARCAST_APP_ID, CLEARCAST_BASE_URL, SUPPORT_EMAIL } from "./ui/marketplace";

export const MCP_PROTOCOL_VERSION = "2025-03-26";
export const MCP_SERVER_NAME = "clearcast-monday";
export const MCP_SERVER_TITLE = "ClearCast for monday.com — Formula Compiler & Dry-Run Verifier";
export const MCP_SERVER_VERSION = "1.0.0";
export const MCP_HTTP_METHODS = ["GET", "HEAD", "POST", "OPTIONS"] as const;

export const DEFAULT_POLAR_PRO_CHECKOUT_URL =
  "https://buy.polar.sh/polar_cl_5mDPNkywMomK3lsPUqN21RVQ5ebULhx8WhkTk19vQOD";
export const DEFAULT_POLAR_ENTERPRISE_CHECKOUT_URL =
  "https://buy.polar.sh/polar_cl_PzYfmLRFPnxEtzZ1aFanGx9mJZ1qOENHiWMqr4LwNaU";
export const WISE_B2B_UPGRADE_URL = `${CLEARCAST_BASE_URL}/?upgrade=wise`;

const PRO_URL = `${CLEARCAST_BASE_URL}/checkout/pro`;
const ENTERPRISE_URL = `${CLEARCAST_BASE_URL}/checkout/enterprise`;
const upgradeOptions = `Pro ($19/mo): ${PRO_URL}. Enterprise ($79/mo): ${ENTERPRISE_URL}. Wise B2B: ${WISE_B2B_UPGRADE_URL}`;
const capabilities = {
  tools: { listChanged: false },
  resources: { listChanged: false, subscribe: false },
  prompts: { listChanged: false }
};

const VALID_TEMPLATE_CATEGORIES = [
  "Finance & Rollups",
  "Sales & RevOps",
  "SLA & Operations",
  "Data Hygiene"
] as const;

const VALID_COLUMN_TYPES = new Set<MondayColumnType>([
  "numbers",
  "status",
  "date",
  "text",
  "subtasks",
  "board_relation"
]);

const MIN_PROMPT_LENGTH = 4;
export const MAX_PROMPT_LENGTH = 4000;
const MAX_MCP_BODY_BYTES = 128 * 1024;
const MAX_SCHEMA_COLUMNS = 100;
const MAX_ITEMS_COUNT = 50;
const MAX_CHILD_ROWS_PER_ITEM = 100;
const MAX_SEARCH_LENGTH = 200;

export const MCP_CORS_HEADERS: Readonly<Record<string, string>> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, HEAD, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, Mcp-Session-Id",
  "X-Content-Type-Options": "nosniff"
};

export interface UpgradeMetadata {
  free: { priceUsdMonthly: number; monthlyTokens: number; maxDryRunItems: number; formulaCalls: string };
  activation: string;
  pro: {
    plan: string;
    monthlyTokens: number;
    priceUsdMonthly: number;
    checkoutUrl: string;
  };
  enterprise: {
    plan: string;
    monthlyTokens: number;
    priceUsdMonthly: number;
    checkoutUrl: string;
  };
  wiseB2b: {
    plan: string;
    upgradeUrl: string;
    intakeEndpoint: string;
    currencies: readonly string[];
  };
  pricingUrl: string;
}

// The REST compiler passes its configured Polar checkout. MCP publishes stable first-party links.
export function buildUpgradeMetadata(env?: ConversionBindings): UpgradeMetadata {
  const checkout = env ? resolveCheckoutConfig(env).checkout : undefined;
  return {
    free: { priceUsdMonthly: 0, monthlyTokens: monthlyTokens.free, maxDryRunItems: 10, formulaCalls: "unlimited" },
    activation: `Contact ${SUPPORT_EMAIL} for a receipt after payment. Use Authorization: Bearer <receipt> on /api/v1/entitlement, board APIs and /mcp.`,
    pro: {
      monthlyTokens: monthlyTokens.pro,
      plan: "ClearCast Pro",
      priceUsdMonthly: 19,
      checkoutUrl: checkout?.pro ?? PRO_URL
    },
    enterprise: {
      monthlyTokens: monthlyTokens.enterprise,
      plan: "ClearCast Enterprise",
      priceUsdMonthly: 79,
      checkoutUrl: checkout?.enterprise ?? ENTERPRISE_URL
    },
    wiseB2b: {
      plan: "ClearCast Wise B2B Invoice",
      upgradeUrl: WISE_B2B_UPGRADE_URL,
      intakeEndpoint: `${CLEARCAST_BASE_URL}/api/v1/lead`,
      currencies: [...BILLING_CURRENCIES]
    },
    pricingUrl: `${CLEARCAST_BASE_URL}/pricing`
  };
}

function buildMcpUpgradeMetadata() {
  return { ...buildUpgradeMetadata(), options: upgradeOptions };
}

export const MCP_TOOLS_CATALOG = [
  {
    name: "compile_monday_formula",
    title: "Compile & dry-run a monday.com formula or subitem rollup rule",
    description:
      "Compiles a plain-English monday.com formula, multi-currency subitem rollup, or business-day SLA rule into a typed zero-eval ClearCastRecipeAst, runs static schema & divide-by-zero verification, and executes a dry-run diff returning real Before -> After cell mutations and monday.com GraphQL change_multiple_column_values previews. " + upgradeOptions,
    inputSchema: {
      type: "object",
      properties: {
        prompt: {
          type: "string",
          minLength: MIN_PROMPT_LENGTH,
          maxLength: MAX_PROMPT_LENGTH,
          description:
            "Plain-English monday.com formula or rollup instruction (at least 4 characters), e.g. 'Sum Subitem Cost where Status is Approved, convert EUR at 1.08 and GBP at 1.27, write to Total Burn, and flip Budget Health to At Risk above 85% of Budget.'",
          examples: [
            "Sum Subitem Cost where Status is Approved, convert EUR at 1.08 and GBP at 1.27, write to parent Total Burn, and flip Budget Health to At Risk when Total Burn exceeds 85% of Budget.",
            "Multiply Deal Value by Win Probability to compute Weighted Forecast and set Forecast Tier to Commit above $50,000."
          ]
        },
        schema: {
          type: "object",
          description:
            "Optional custom monday.com BoardSchema ({ boardId, boardName, columns, subitemColumns, connectedBoardColumns }). Defaults to ClearCast's realistic portfolio sandbox schema."
        },
        items: {
          type: "array",
          description:
            "Optional array of MondayBoardItem records ({ id, name, values, subitems?, connectedItems? }) to dry-run against. Defaults to ClearCast's 10-item sandbox board."
        },
        maxItems: {
          type: "integer",
          minimum: 1,
          maximum: 10,
          default: 10,
          description: "Maximum number of items to evaluate in the dry-run diff (1 to 10, default 10)."
        }
      },
      required: ["prompt"],
      additionalProperties: false
    },
    annotations: {
      title: "Compile & dry-run a monday.com formula or subitem rollup rule",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false
    }
  },
  {
    name: "list_formula_templates",
    title: "List verified monday.com formula & rollup recipe templates",
    description:
      "Returns ClearCast's library of pre-verified monday.com formula, subitem rollup, connected-board invoice, business-day SLA, and SKU hygiene templates along with the default sandbox board column schema. " + upgradeOptions,
    inputSchema: {
      type: "object",
      properties: {
        category: {
          type: "string",
          enum: [...VALID_TEMPLATE_CATEGORIES],
          description:
            "Optional category filter: 'Finance & Rollups', 'Sales & RevOps', 'SLA & Operations', or 'Data Hygiene'."
        },
        search: {
          type: "string",
          description:
            "Optional case-insensitive keyword filter matched against template id, title, plainEnglishPrompt, and operatorsShowcased."
        },
        includeAst: {
          type: "boolean",
          default: false,
          description:
            "When true, includes the full verified ClearCastRecipeAst JSON for each returned template."
        }
      },
      additionalProperties: false
    },
    annotations: {
      title: "List verified monday.com formula & rollup recipe templates",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false
    }
  }
] as const;

function mcpJsonResponse(
  payload: unknown,
  status = 200,
  extraHeaders: Record<string, string> = {}
): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...MCP_CORS_HEADERS,
      ...extraHeaders
    }
  });
}

export function buildMcpServerCard(env?: ConversionBindings, origin = CLEARCAST_BASE_URL) {
  const upgrade = buildMcpUpgradeMetadata();

  return {
    serverInfo: {
      name: MCP_SERVER_NAME,
      title: MCP_SERVER_TITLE,
      version: env?.APP_VERSION || MCP_SERVER_VERSION,
      description:
        "A monday.com formula compiler, static AST verifier, and 10-item dry-run diff MCP server. Compiles plain-English subitem rollups, multi-currency FX rules, and business-day SLA calculations into zero-eval ASTs with monday.com GraphQL mutation previews. " + upgradeOptions,
      websiteUrl: origin,
      mondayAppId: CLEARCAST_APP_ID
    },
    protocolVersion: MCP_PROTOCOL_VERSION,
    mcpEndpoint: `${origin}/mcp`,
    transport: {
      type: "streamable-http",
      endpoint: `${origin}/mcp`,
      methods: MCP_HTTP_METHODS,
      cors: "*"
    },
    capabilities,
    authentication: {
      type: "none",
      documentation: `${origin}/llms.txt`
    },
    publisher: {
      name: "PiStack",
      url: "https://pistacks.com",
      supportEmail: SUPPORT_EMAIL
    },
    discovery: {
      serverCard: `${origin}/.well-known/mcp/server-card.json`,
      llmsTxt: `${origin}/llms.txt`
    },
    pricing: {
      freeTier:
        "Free ($0/mo) with unlimited MCP formula compilation, static AST verification, and 10-item dry-run diffs",
      proPlan: "ClearCast Pro ($19/mo)",
      proCheckoutUrl: upgrade.pro.checkoutUrl,
      enterprisePlan: "ClearCast Enterprise ($79/mo)",
      enterpriseCheckoutUrl: upgrade.enterprise.checkoutUrl,
      wiseB2bInvoiceUrl: upgrade.wiseB2b.upgradeUrl,
      wiseB2bInvoiceEndpoint: upgrade.wiseB2b.intakeEndpoint,
      supportedCurrencies: [...BILLING_CURRENCIES],
      pricingUrl: upgrade.pricingUrl
    },
    tools: MCP_TOOLS_CATALOG
  };
}

export function handleMcpServerCardGet(
  env?: ConversionBindings,
  origin = CLEARCAST_BASE_URL
): Response {
  return mcpJsonResponse(buildMcpServerCard(env, origin), 200, {
    "Cache-Control": "public, max-age=300",
    Allow: "GET, HEAD, OPTIONS"
  });
}

export function handleMcpGetDiscovery(
  env?: ConversionBindings,
  origin = CLEARCAST_BASE_URL
): Response {
  const upgrade = buildMcpUpgradeMetadata();
  return mcpJsonResponse(
    {
      name: MCP_SERVER_NAME,
      title: MCP_SERVER_TITLE,
      version: env?.APP_VERSION || MCP_SERVER_VERSION,
      protocolVersion: MCP_PROTOCOL_VERSION,
      transport: "streamable-http",
      endpoint: `${origin}/mcp`,
      serverCardUrl: `${origin}/.well-known/mcp/server-card.json`,
      llmsTxtUrl: `${origin}/llms.txt`,
      upgrade,
      tools: MCP_TOOLS_CATALOG
    },
    200,
    {
      Allow: "GET, HEAD, POST, OPTIONS"
    }
  );
}

export function handleMcpOptions(): Response {
  return new Response(null, {
    status: 204,
    headers: {
      ...MCP_CORS_HEADERS,
      "Cache-Control": "public, max-age=86400"
    }
  });
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function validateColumnArray(
  raw: unknown,
  fieldName: string,
  requireNonEmpty: boolean
): { ok: true; columns: MondayColumnSchema[] } | { ok: false; reason: string } {
  if (!Array.isArray(raw)) {
    return { ok: false, reason: `'${fieldName}' must be an array of column definitions.` };
  }
  if (requireNonEmpty && raw.length === 0) {
    return {
      ok: false,
      reason: `'${fieldName}' must be a non-empty array of monday.com column definitions.`
    };
  }
  if (raw.length > MAX_SCHEMA_COLUMNS) {
    return {
      ok: false,
      reason: `'${fieldName}' exceeds maximum allowed length of ${MAX_SCHEMA_COLUMNS} columns.`
    };
  }

  const columns: MondayColumnSchema[] = [];
  for (let i = 0; i < raw.length; i++) {
    const col = raw[i];
    if (!isPlainObject(col)) {
      return { ok: false, reason: `${fieldName}[${i}] must be a column definition object.` };
    }
    if (typeof col.id !== "string" || col.id.trim().length === 0) {
      return { ok: false, reason: `${fieldName}[${i}].id must be a non-empty string.` };
    }
    if (typeof col.title !== "string" || col.title.trim().length === 0) {
      return { ok: false, reason: `${fieldName}[${i}].title must be a non-empty string.` };
    }
    if (typeof col.type !== "string" || !VALID_COLUMN_TYPES.has(col.type as MondayColumnType)) {
      return {
        ok: false,
        reason: `${fieldName}[${i}].type must be one of: ${Array.from(VALID_COLUMN_TYPES).join(", ")}.`
      };
    }
    if ((col.unit !== undefined && typeof col.unit !== "string") ||
        (col.description !== undefined && typeof col.description !== "string") ||
        columns.some(column => column.id === (col.id as string).trim())) {
      return { ok: false, reason: `${fieldName} needs unique IDs and string units and descriptions.` };
    }
    let labels: string[] | undefined;
    if (col.labels !== undefined) {
      if (
        !Array.isArray(col.labels) ||
        col.labels.length > MAX_SCHEMA_COLUMNS ||
        !col.labels.every((l) => typeof l === "string" && l.trim().length > 0)
      ) {
        return {
          ok: false,
          reason: `${fieldName}[${i}].labels must be an array of non-empty strings (max ${MAX_SCHEMA_COLUMNS}).`
        };
      }
      labels = col.labels as string[];
    }
    columns.push({
      id: col.id.trim(),
      title: col.title.trim(),
      type: col.type as MondayColumnType,
      ...(labels ? { labels } : {}),
      ...(typeof col.unit === "string" ? { unit: col.unit } : {}),
      ...(typeof col.description === "string" ? { description: col.description } : {})
    });
  }
  return { ok: true, columns };
}

// The pattern engine produces recipe ASTs, not arbitrary spreadsheet formulas.
export function promptProblem(prompt: string): string | undefined {
  if (/\{\s*\}/.test(prompt) || /[{}]/.test(prompt.replace(/\{[^{}\n]+\}/g, ""))) {
    return "Use one matching pair of braces per column, e.g. {Deal Value}.";
  }
  if (/\b(?:XLOOKUP|VLOOKUP|HLOOKUP|SWITCH)\s*\(/i.test(prompt)) {
    return "This compiler cannot translate lookup or SWITCH calls. Use list_formula_templates for supported recipes.";
  }
  if (/\b(?:parse|extract|clean)\b.*\bcurrency\b|\bcurrency strings?\b/i.test(prompt)) {
    return "Normalize currency strings to numeric amounts and separate currency codes before compiling a rollup.";
  }
}

export function validateOptionalSchema(
  raw: unknown
): { ok: true; schema: BoardSchema } | { ok: false; reason: string } {
  if (raw === undefined) {
    return { ok: true, schema: DEFAULT_SANDBOX_SCHEMA };
  }
  if (!isPlainObject(raw)) {
    return {
      ok: false,
      reason: "'schema' must be a BoardSchema object with a non-empty 'columns' array."
    };
  }

  if ([raw.boardId, raw.boardName, raw.referenceDate].some(value =>
      value !== undefined && (typeof value !== "string" || !value.trim())) ||
      (raw.holidays !== undefined && (!Array.isArray(raw.holidays) ||
        !raw.holidays.every(day => typeof day === "string")))) {
    return { ok: false, reason: "Use non-empty strings for boardId, boardName and referenceDate and a string array for holidays." };
  }
  const colsCheck = validateColumnArray(raw.columns, "schema.columns", true);
  if (!colsCheck.ok) {
    return colsCheck;
  }

  const subColsRaw = raw.subitemColumns === undefined ? [] : raw.subitemColumns;
  const subColsCheck = validateColumnArray(subColsRaw, "schema.subitemColumns", false);
  if (!subColsCheck.ok) {
    return subColsCheck;
  }

  const connColsRaw = raw.connectedBoardColumns === undefined ? [] : raw.connectedBoardColumns;
  const connColsCheck = validateColumnArray(connColsRaw, "schema.connectedBoardColumns", false);
  if (!connColsCheck.ok) {
    return connColsCheck;
  }

  const boardId =
    typeof raw.boardId === "string" && raw.boardId.trim()
      ? raw.boardId.trim()
      : DEFAULT_SANDBOX_SCHEMA.boardId;
  const boardName =
    typeof raw.boardName === "string" && raw.boardName.trim()
      ? raw.boardName.trim()
      : "Custom monday.com Board";

  return {
    ok: true,
    schema: {
      boardId,
      boardName,
      columns: colsCheck.columns,
      subitemColumns: subColsCheck.columns,
      connectedBoardColumns: connColsCheck.columns,
      ...(Array.isArray(raw.holidays) && raw.holidays.every((h) => typeof h === "string")
        ? { holidays: raw.holidays as string[] }
        : {}),
      ...(typeof raw.referenceDate === "string" ? { referenceDate: raw.referenceDate } : {})
    }
  };
}

function validValues(value: unknown) {
  return isPlainObject(value) && Object.values(value).every(cell =>
    cell === null || typeof cell === "string" || typeof cell === "boolean" || Number.isFinite(cell));
}

function validateChildRows(
  raw: unknown,
  fieldPath: string
): { ok: true; rows: MondayChildRow[] } | { ok: false; reason: string } {
  if (!Array.isArray(raw)) {
    return { ok: false, reason: `${fieldPath} must be an array of child row objects ({ id, values }).` };
  }
  if (raw.length > MAX_CHILD_ROWS_PER_ITEM) {
    return {
      ok: false,
      reason: `${fieldPath} exceeds maximum allowed length of ${MAX_CHILD_ROWS_PER_ITEM} rows.`
    };
  }
  const rows: MondayChildRow[] = [];
  for (let j = 0; j < raw.length; j++) {
    const child = raw[j];
    if (
      !isPlainObject(child) ||
      typeof child.id !== "string" ||
      child.id.trim().length === 0 ||
      !validValues(child.values) ||
      (child.boardId !== undefined && typeof child.boardId !== "string")
    ) {
      return {
        ok: false,
        reason: `${fieldPath}[${j}] must be an object with non-empty string 'id' and object 'values' containing only scalar cells.`
      };
    }
    if (child.name !== undefined && typeof child.name !== "string") {
      return {
        ok: false,
        reason: `${fieldPath}[${j}].name must be a string when provided.`
      };
    }
    rows.push({
      id: child.id.trim(),
      name: typeof child.name === "string" && child.name.trim() ? child.name.trim() : child.id.trim(),
      ...(typeof child.boardId === "string" ? { boardId: child.boardId } : {}),
      values: child.values as MondayChildRow["values"]
    });
  }
  return { ok: true, rows };
}

export function validateOptionalItems(
  raw: unknown
): { ok: true; items: MondayBoardItem[] } | { ok: false; reason: string } {
  if (raw === undefined) {
    return { ok: true, items: DEFAULT_SANDBOX_ITEMS };
  }
  if (!Array.isArray(raw) || raw.length === 0) {
    return {
      ok: false,
      reason: "'items' must be a non-empty array of MondayBoardItem objects ({ id, name, values })."
    };
  }
  if (raw.length > MAX_ITEMS_COUNT) {
    return {
      ok: false,
      reason: `'items' exceeds maximum allowed length of ${MAX_ITEMS_COUNT} items.`
    };
  }

  const items: MondayBoardItem[] = [];
  for (let i = 0; i < raw.length; i++) {
    const item = raw[i];
    if (
      !isPlainObject(item) ||
      typeof item.id !== "string" ||
      item.id.trim().length === 0 ||
      typeof item.name !== "string" ||
      !validValues(item.values)
    ) {
      return {
        ok: false,
        reason: `items[${i}] must be an object with non-empty string 'id', string 'name', and object 'values' containing only scalar cells.`
      };
    }

    let subitems: MondayChildRow[] | undefined;
    if (item.subitems !== undefined) {
      const subCheck = validateChildRows(item.subitems, `items[${i}].subitems`);
      if (!subCheck.ok) return subCheck;
      subitems = subCheck.rows;
    }

    let connectedItems: MondayChildRow[] | undefined;
    if (item.connectedItems !== undefined) {
      const connCheck = validateChildRows(item.connectedItems, `items[${i}].connectedItems`);
      if (!connCheck.ok) return connCheck;
      connectedItems = connCheck.rows;
    }

    items.push({
      id: item.id.trim(),
      name: item.name,
      values: item.values as MondayBoardItem["values"],
      ...(subitems ? { subitems } : {}),
      ...(connectedItems ? { connectedItems } : {})
    });
  }
  return { ok: true, items };
}

function formatTemplateSummary(t: VerifiedRecipeTemplate, includeAst: boolean) {
  return {
    id: t.id,
    category: t.category,
    title: t.title,
    plainEnglishPrompt: t.plainEnglishPrompt,
    whyItMatters: t.whyItMatters,
    operatorsShowcased: t.operatorsShowcased,
    ...(includeAst ? { ast: t.ast } : {})
  };
}

export async function handleMcpPostJsonRpc(
  request: Request,
  env?: ConversionBindings,
  ctx?: ExecutionContext,
  tier: Tier = "free"
): Promise<Response> {
  const upgrade = buildMcpUpgradeMetadata();
  const _meta = { upgrade, tier };

  let body: Record<string, unknown>;
  try {
    const rawBody = await readBoundedBody(request, MAX_MCP_BODY_BYTES);
    if (rawBody === null) {
      return mcpJsonResponse(
        {
          jsonrpc: "2.0",
          id: null,
          error: {
            code: -32600,
            message: "Invalid Request: request body exceeds 128 KiB limit.",
            data: {
              isError: true,
              repairHint: {
                upgradeOptions,
                rule: "MCP_BODY_TOO_LARGE",
                recommendedAction:
                  "Reduce payload size to 128 KiB or less (keep custom schema columns <= 100 and items <= 50).",
                minimalValidExample: {
                  jsonrpc: "2.0",
                  id: 1,
                  method: "tools/call",
                  params: {
                    name: "compile_monday_formula",
                    arguments: {
                      prompt:
                        "Multiply Deal Value by Win Probability to compute Weighted Forecast."
                    }
                  }
                }
              },
              upgrade
            }
          }
        },
        413
      );
    }
    const parsed: unknown = JSON.parse(rawBody);
    if (!isPlainObject(parsed)) {
      throw new Error("Expected JSON-RPC 2.0 object.");
    }
    body = parsed;
  } catch {
    return mcpJsonResponse(
      {
        jsonrpc: "2.0",
        id: null,
        error: {
          code: -32700,
          message: "Parse error: request body must be valid JSON matching JSON-RPC 2.0.",
          data: {
            isError: true,
            repairHint: {
              upgradeOptions,
              rule: "MCP_PARSE_ERROR",
              recommendedAction:
                "Send a valid application/json POST body containing a JSON-RPC 2.0 object with 'jsonrpc': '2.0', 'id', 'method', and 'params'.",
              minimalValidExample: {
                jsonrpc: "2.0",
                id: 1,
                method: "tools/call",
                params: {
                  name: "compile_monday_formula",
                  arguments: {
                    prompt:
                      "Sum Subitem Cost where Status is Approved, convert EUR at 1.08 and GBP at 1.27, write to Total Burn, and flip Budget Health to At Risk above 85% of Budget."
                  }
                }
              }
            },
            upgrade
          }
        }
      },
      400
    );
  }

  const hasId = Object.prototype.hasOwnProperty.call(body, "id");
  const invalidId = hasId && body.id !== null && typeof body.id !== "string" && !Number.isFinite(body.id);
  const rpcId = hasId && !invalidId ? (body.id as string | number | null) : null;
  const method = typeof body.method === "string" ? body.method : "";

  if (body.jsonrpc !== "2.0" || !method || invalidId ||
      (method !== "notifications/initialized" && rpcId === null)) {
    return mcpJsonResponse(
      {
        jsonrpc: "2.0",
        id: rpcId,
        error: {
          code: -32600,
          message: "Invalid Request: expected JSON-RPC 2.0 envelope with 'jsonrpc': '2.0' and string 'method'.",
          data: {
            isError: true,
            repairHint: {
              upgradeOptions,
              rule: "MCP_INVALID_ENVELOPE",
              recommendedAction:
                "Include 'jsonrpc': '2.0', a request 'id', and a supported MCP 'method' ('initialize', 'ping', 'tools/list', 'resources/list', 'prompts/list', or 'tools/call').",
              minimalValidExample: {
                jsonrpc: "2.0",
                id: 1,
                method: "tools/list",
                params: {}
              }
            },
            upgrade
          }
        }
      },
      400
    );
  }

  if (method === "notifications/initialized") {
    if (!hasId) {
      return new Response(null, {
        status: 202,
        headers: {
          ...MCP_CORS_HEADERS,
          "Cache-Control": "no-store"
        }
      });
    }
    return mcpJsonResponse({
      jsonrpc: "2.0",
      id: rpcId,
      result: {}
    });
  }

  const params = body.params === undefined ? {} : body.params;
  const isList = method === "tools/list" || method === "resources/list" || method === "prompts/list";
  if (!isPlainObject(params) ||
      (isList && params.cursor !== undefined && typeof params.cursor !== "string") ||
      (method === "initialize" && (
        (params.protocolVersion !== undefined && typeof params.protocolVersion !== "string") ||
        (params.capabilities !== undefined && !isPlainObject(params.capabilities))
      ))) {
    return mcpJsonResponse({
      jsonrpc: "2.0", id: rpcId,
      error: {
        code: -32602, message: "Invalid MCP request parameters.",
        data: {
          isError: true, upgrade,
          repairHint: {
            upgradeOptions,
            rule: "MCP_INVALID_PARAMS",
            recommendedAction: "Use a params object with string cursor or protocolVersion and object capabilities when supplied.",
            minimalValidExample: { jsonrpc: "2.0", id: 1, method: "tools/list", params: {} }
          }
        }
      }
    });
  }
  const clientInfo = params.clientInfo === undefined ? body.clientInfo : params.clientInfo;
  const clientName = clientInfo === undefined || isPlainObject(clientInfo)
    ? mcpClient(clientInfo?.name, request)
    : "unknown";

  type Operation = "initialize" | "ping" | "tools/list" | "resources/list" | "prompts/list"
    | typeof MCP_TOOLS_CATALOG[number]["name"];

  function success(toolName: Operation, result: object) {
    const response = mcpJsonResponse({ jsonrpc: "2.0", id: rpcId, result: { _meta, ...result } });
    emitOps(ctx, request, {
      app: OPS_APP, kind: "funnel", stage: "mcp_call", route: "/mcp",
      toolName, clientInfo: { name: clientName },
      isInternal: request.headers.has("X-PiStack-Internal")
    });
    return response;
  }

  if (method === "ping") return success(method, {});
  if (method === "resources/list") return success(method, { resources: [] });
  if (method === "prompts/list") return success(method, { prompts: [] });
  if (method === "tools/list") return success(method, { tools: MCP_TOOLS_CATALOG });
  if (method === "initialize") {
    return success(method, {
      protocolVersion: MCP_PROTOCOL_VERSION,
      capabilities,
      serverInfo: {
        name: MCP_SERVER_NAME,
        title: MCP_SERVER_TITLE,
        version: env?.APP_VERSION || MCP_SERVER_VERSION
      },
      instructions:
        "Use list_formula_templates to inspect verified monday.com formula recipes and sandbox board columns, or call compile_monday_formula with a plain-English rule to receive a verified zero-eval ClearCastRecipeAst, 10-item Before -> After diff, and monday.com GraphQL mutation preview."
    });
  }

  if (method === "tools/call") {
    const toolName = typeof params.name === "string" ? params.name : "";
    const rawArgs = params.arguments !== undefined ? params.arguments : {};

    if (!toolName) {
      return mcpJsonResponse({
        jsonrpc: "2.0",
        id: rpcId,
        error: {
          code: -32602,
          message: "Invalid params: 'params.name' must specify an MCP tool name.",
          data: {
            isError: true,
            repairHint: {
              upgradeOptions,
              rule: "MCP_MISSING_TOOL_NAME",
              recommendedAction:
                "Set params.name to 'compile_monday_formula' or 'list_formula_templates' and pass tool inputs in params.arguments.",
              minimalValidExample: {
                name: "compile_monday_formula",
                arguments: {
                  prompt:
                    "Multiply Deal Value by Win Probability to compute Weighted Forecast and set Forecast Tier to Commit above $50,000."
                }
              }
            },
            upgrade
          }
        }
      });
    }

    if (!isPlainObject(rawArgs)) {
      return mcpJsonResponse({
        jsonrpc: "2.0",
        id: rpcId,
        error: {
          code: -32602,
          message: "Invalid params: 'params.arguments' must be a JSON object.",
          data: {
            isError: true,
            repairHint: {
              upgradeOptions,
              rule: "MCP_INVALID_ARGUMENTS_OBJECT",
              recommendedAction: "Use a params object with string cursor or protocolVersion and object capabilities when supplied.arguments.",
              minimalValidExample: {
                name: toolName === "list_formula_templates" ? toolName : "compile_monday_formula",
                arguments:
                  toolName === "list_formula_templates"
                    ? { category: "Finance & Rollups", includeAst: false }
                    : {
                        prompt:
                          "Sum Subitem Cost where Status is Approved, convert EUR at 1.08 and GBP at 1.27, write to Total Burn."
                      }
              }
            },
            upgrade
          }
        }
      });
    }

    const tool = MCP_TOOLS_CATALOG.find(entry => entry.name === toolName);
    if (tool && Object.keys(rawArgs).some(key => !Object.hasOwn(tool.inputSchema.properties, key))) {
      return mcpJsonResponse({
        jsonrpc: "2.0", id: rpcId,
        error: {
          code: -32602, message: "Invalid params: unexpected tool arguments.",
          data: {
            isError: true, upgrade,
            repairHint: {
              upgradeOptions,
              rule: "MCP_UNKNOWN_ARGUMENT",
              recommendedAction: "Use only these arguments: " + Object.keys(tool.inputSchema.properties).join(", "),
              minimalValidExample: toolName === "compile_monday_formula" ? { prompt: "Sum subitem costs" } : {}
            }
          }
        }
      });
    }

    function toolResult(structured: object) {
      return {
        content: [{ type: "text", text: JSON.stringify(structured, null, 2) }],
        structuredContent: structured,
        isError: false
      };
    }

    if (toolName === "compile_monday_formula") {
      const prompt = typeof rawArgs.prompt === "string" ? rawArgs.prompt.trim() : "";
      if (prompt.length < MIN_PROMPT_LENGTH || prompt.length > MAX_PROMPT_LENGTH) {
        return mcpJsonResponse({
          jsonrpc: "2.0",
          id: rpcId,
          error: {
            code: -32602,
            message: `Invalid params: 'prompt' must be a non-empty string between ${MIN_PROMPT_LENGTH} and ${MAX_PROMPT_LENGTH} characters.`,
            data: {
              isError: true,
              _meta,
              repairHint: {
                upgradeOptions,
                rule: "MCP_INVALID_PROMPT",
                recommendedAction:
                  "Provide a plain-English monday.com formula or rollup instruction in 'prompt' (at least 4 characters).",
                minimalValidExample: {
                  prompt:
                    "Sum Subitem Cost where Status is Approved, convert EUR at 1.08 and GBP at 1.27, write to parent Total Burn, and flip Budget Health to At Risk when Total Burn exceeds 85% of Budget."
                }
              },
              upgrade
            }
          }
        });
      }

      const problem = promptProblem(prompt);
      if (problem) return mcpJsonResponse({
        jsonrpc: "2.0", id: rpcId,
        error: { code: -32602, message: problem, data: {
          isError: true, _meta, upgrade, repairHint: { upgradeOptions, rule: "UNSUPPORTED_FORMULA",
            recommendedAction: problem, minimalValidExample: { prompt: "Sum subitem costs" } }
        } }
      });
      const schemaCheck = validateOptionalSchema(rawArgs.schema);
      if (!schemaCheck.ok) {
        return mcpJsonResponse({
          jsonrpc: "2.0",
          id: rpcId,
          error: {
            code: -32602,
            message: `Invalid params: ${schemaCheck.reason}`,
            data: {
              isError: true,
              repairHint: {
                upgradeOptions,
                rule: "MCP_INVALID_SCHEMA",
                recommendedAction:
                  "Omit 'schema' to use ClearCast's built-in portfolio sandbox board, or provide a BoardSchema object with a non-empty 'columns' array.",
                minimalValidExample: {
                  prompt:
                    "Multiply Deal Value by Win Probability to compute Weighted Forecast.",
                  schema: {
                    boardId: "custom-board-1",
                    boardName: "Sales Pipeline",
                    columns: [
                      { id: "deal_value", title: "Deal Value", type: "numbers" },
                      { id: "win_probability", title: "Win Probability", type: "numbers" },
                      { id: "weighted_forecast", title: "Weighted Forecast", type: "numbers" }
                    ],
                    subitemColumns: [],
                    connectedBoardColumns: []
                  }
                }
              },
              upgrade
            }
          }
        });
      }

      const itemsCheck = validateOptionalItems(rawArgs.items);
      if (!itemsCheck.ok) {
        return mcpJsonResponse({
          jsonrpc: "2.0",
          id: rpcId,
          error: {
            code: -32602,
            message: `Invalid params: ${itemsCheck.reason}`,
            data: {
              isError: true,
              repairHint: {
                upgradeOptions,
                rule: "MCP_INVALID_ITEMS",
                recommendedAction:
                  "Omit 'items' to dry-run against ClearCast's 10 realistic sandbox items, or provide an array of { id, name, values } objects.",
                minimalValidExample: {
                  prompt: "Multiply Deal Value by Win Probability into Weighted Forecast.",
                  items: [
                    {
                      id: "item-1",
                      name: "Acme Expansion",
                      values: { deal_value: 80000, win_probability: 75, weighted_forecast: 0 }
                    }
                  ]
                }
              },
              upgrade
            }
          }
        });
      }

      let maxItems = 10;
      if (rawArgs.maxItems !== undefined) {
        if (
          typeof rawArgs.maxItems !== "number" ||
          !Number.isInteger(rawArgs.maxItems) ||
          rawArgs.maxItems < 1 ||
          rawArgs.maxItems > 10
        ) {
          return mcpJsonResponse({
            jsonrpc: "2.0",
            id: rpcId,
            error: {
              code: -32602,
              message: "Invalid params: 'maxItems' must be an integer between 1 and 10.",
              data: {
                isError: true,
                repairHint: {
                  upgradeOptions,
                  rule: "MCP_INVALID_MAX_ITEMS",
                  recommendedAction: "Pass an integer 'maxItems' between 1 and 10 (or omit for 10).",
                  minimalValidExample: {
                    prompt: "Multiply Deal Value by Win Probability into Weighted Forecast.",
                    maxItems: 5
                  }
                },
                upgrade
              }
            }
          });
        }
        maxItems = rawArgs.maxItems;
      }

      try {
        const compiledAst = compileNaturalLanguagePattern(prompt, schemaCheck.schema);
        const verification = verifyRecipeAst(compiledAst, schemaCheck.schema);
        const dryRun = runTenItemDryRun(compiledAst, schemaCheck.schema, itemsCheck.items, maxItems);

        const structured = {
          ok: verification.valid,
          compilerEngine: "pattern_compiler_verified" as const,
          boardId: schemaCheck.schema.boardId,
          compiledAst,
          verification,
          dryRun,
          upgrade
        };

        if (ctx && env) captureRun(ctx, request, env, "/mcp", rawArgs, structured);
        return success(toolName, toolResult(structured));
      } catch (err) {
        const reason = err instanceof Error ? err.message : String(err);
        return mcpJsonResponse({
          jsonrpc: "2.0",
          id: rpcId,
          error: {
            code: -32603,
            message: `Internal error during formula compilation or dry-run evaluation: ${reason}`,
            data: {
              isError: true,
              repairHint: {
                upgradeOptions,
                rule: "MCP_COMPILER_INTERNAL_ERROR",
                recommendedAction:
                  "Verify that your custom schema column IDs and item values match expected scalar types, or retry against the default sandbox board.",
                minimalValidExample: {
                  prompt:
                    "Multiply Deal Value by Win Probability to compute Weighted Forecast."
                }
              },
              upgrade
            }
          }
        });
      }
    }

    if (toolName === "list_formula_templates") {
      let categoryFilter: string | undefined;
      if (rawArgs.category !== undefined) {
        if (
          typeof rawArgs.category !== "string" ||
          !(VALID_TEMPLATE_CATEGORIES as readonly string[]).includes(rawArgs.category.trim())
        ) {
          return mcpJsonResponse({
            jsonrpc: "2.0",
            id: rpcId,
            error: {
              code: -32602,
              message: `Invalid params: 'category' must be one of ${VALID_TEMPLATE_CATEGORIES.join(", ")}.`,
              data: {
                isError: true,
                repairHint: {
                  upgradeOptions,
                  rule: "MCP_INVALID_CATEGORY",
                  recommendedAction: `Pass one of the supported categories (${VALID_TEMPLATE_CATEGORIES.join(", ")}) or omit 'category' to list all templates.`,
                  minimalValidExample: {
                    category: "Finance & Rollups",
                    includeAst: false
                  }
                },
                upgrade
              }
            }
          });
        }
        categoryFilter = rawArgs.category.trim();
      }

      let searchFilter = "";
      if (rawArgs.search !== undefined) {
        if (typeof rawArgs.search !== "string" || rawArgs.search.trim().length > MAX_SEARCH_LENGTH) {
          return mcpJsonResponse({
            jsonrpc: "2.0",
            id: rpcId,
            error: {
              code: -32602,
              message: `Invalid params: 'search' must be a string up to ${MAX_SEARCH_LENGTH} characters.`,
              data: {
                isError: true,
                repairHint: {
                  upgradeOptions,
                  rule: "MCP_INVALID_SEARCH",
                  recommendedAction: `Pass a keyword string up to ${MAX_SEARCH_LENGTH} characters for 'search' (e.g. 'subitem' or 'SLA') or omit it.`,
                  minimalValidExample: {
                    search: "subitem"
                  }
                },
                upgrade
              }
            }
          });
        }
        searchFilter = rawArgs.search.trim().toLowerCase();
      }

      if (rawArgs.includeAst !== undefined && typeof rawArgs.includeAst !== "boolean") {
        return mcpJsonResponse({
          jsonrpc: "2.0",
          id: rpcId,
          error: {
            code: -32602,
            message: "Invalid params: 'includeAst' must be a boolean.",
            data: {
              isError: true,
              repairHint: {
                upgradeOptions,
                rule: "MCP_INVALID_INCLUDE_AST",
                recommendedAction: "Pass true or false for 'includeAst'.",
                minimalValidExample: {
                  includeAst: true
                }
              },
              upgrade
            }
          }
        });
      }
      const includeAst = rawArgs.includeAst === true;

      const filtered = VERIFIED_RECIPE_TEMPLATES.filter((t) => {
        if (categoryFilter && t.category !== categoryFilter) {
          return false;
        }
        if (searchFilter) {
          const haystack = [
            t.id,
            t.category,
            t.title,
            t.plainEnglishPrompt,
            t.whyItMatters,
            ...t.operatorsShowcased
          ]
            .join(" ")
            .toLowerCase();
          return haystack.includes(searchFilter);
        }
        return true;
      });

      const structured = {
        count: filtered.length,
        totalTemplates: VERIFIED_RECIPE_TEMPLATES.length,
        availableCategories: [...VALID_TEMPLATE_CATEGORIES],
        templates: filtered.map((t) => formatTemplateSummary(t, includeAst)),
        sandboxBoardSchemaSummary: {
          boardId: DEFAULT_SANDBOX_SCHEMA.boardId,
          boardName: DEFAULT_SANDBOX_SCHEMA.boardName,
          parentColumns: DEFAULT_SANDBOX_SCHEMA.columns.map((c) => ({
            id: c.id,
            title: c.title,
            type: c.type,
            ...(c.labels ? { labels: c.labels } : {})
          })),
          subitemColumns: DEFAULT_SANDBOX_SCHEMA.subitemColumns.map((c) => ({
            id: c.id,
            title: c.title,
            type: c.type,
            ...(c.labels ? { labels: c.labels } : {})
          })),
          connectedBoardColumns: DEFAULT_SANDBOX_SCHEMA.connectedBoardColumns.map((c) => ({
            id: c.id,
            title: c.title,
            type: c.type,
            ...(c.labels ? { labels: c.labels } : {})
          }))
        },
        upgrade
      };

      return success(toolName, toolResult(structured));
    }

    return mcpJsonResponse({
      jsonrpc: "2.0",
      id: rpcId,
      error: {
        code: -32601,
        message: `Unknown MCP tool '${toolName}'.`,
        data: {
          isError: true,
          repairHint: {
            upgradeOptions,
            rule: "MCP_UNKNOWN_TOOL",
            recommendedAction:
              "Call tools/list or invoke one of the supported tools: 'compile_monday_formula' or 'list_formula_templates'.",
            minimalValidExample: {
              name: "list_formula_templates",
              arguments: {}
            }
          },
          upgrade
        }
      }
    });
  }

  return mcpJsonResponse({
    jsonrpc: "2.0",
    id: rpcId,
    error: {
      code: -32601,
      message: `Method '${method}' not found.`,
      data: {
        isError: true,
        repairHint: {
          upgradeOptions,
          rule: "MCP_UNKNOWN_METHOD",
          recommendedAction:
            "Use one of the supported MCP JSON-RPC methods: 'initialize', 'notifications/initialized', 'ping', 'tools/list', 'resources/list', 'prompts/list', or 'tools/call'.",
          minimalValidExample: {
            jsonrpc: "2.0",
            id: 1,
            method: "tools/list",
            params: {}
          }
        },
        upgrade
      }
    }
  });
}
