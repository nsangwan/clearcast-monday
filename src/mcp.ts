import type { BoardSchema, MondayBoardItem } from "./ast/types";
import { runTenItemDryRun } from "./compiler/dry-run";
import { compileNaturalLanguagePattern } from "./compiler/pattern-compiler";
import { verifyRecipeAst } from "./compiler/verifier";
import {
  BILLING_CURRENCIES,
  resolveCheckoutConfig,
  type ConversionBindings
} from "./conversion";
import { DEFAULT_SANDBOX_ITEMS, DEFAULT_SANDBOX_SCHEMA } from "./data/sandbox-board";
import { OPS_APP, emitOps } from "./opsTelemetry";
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

const VALID_TEMPLATE_CATEGORIES = [
  "Finance & Rollups",
  "Sales & RevOps",
  "SLA & Operations",
  "Data Hygiene"
] as const;

const MIN_PROMPT_LENGTH = 4;
const MAX_PROMPT_LENGTH = 4000;

export const MCP_CORS_HEADERS: Readonly<Record<string, string>> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, HEAD, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, Mcp-Session-Id",
  "X-Content-Type-Options": "nosniff"
};

export interface UpgradeMetadata {
  pro: {
    plan: string;
    priceUsdMonthly: number;
    checkoutUrl: string;
  };
  enterprise: {
    plan: string;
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

export function buildUpgradeMetadata(env?: ConversionBindings): UpgradeMetadata {
  const resolved = env ? resolveCheckoutConfig(env) : null;
  const proUrl = resolved?.checkout.pro ?? DEFAULT_POLAR_PRO_CHECKOUT_URL;
  const enterpriseUrl = resolved?.checkout.enterprise ?? DEFAULT_POLAR_ENTERPRISE_CHECKOUT_URL;

  return {
    pro: {
      plan: "ClearCast Pro",
      priceUsdMonthly: 19,
      checkoutUrl: proUrl
    },
    enterprise: {
      plan: "ClearCast Enterprise",
      priceUsdMonthly: 79,
      checkoutUrl: enterpriseUrl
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

export const MCP_TOOLS_CATALOG = [
  {
    name: "compile_monday_formula",
    title: "Compile & dry-run a monday.com formula or subitem rollup rule",
    description:
      "Compiles a plain-English monday.com formula, multi-currency subitem rollup, or business-day SLA rule into a typed zero-eval ClearCastRecipeAst, runs static schema & divide-by-zero verification, and executes a deterministic dry-run diff returning real Before -> After cell mutations and monday.com GraphQL change_multiple_column_values previews.",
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
      "Returns ClearCast's library of pre-verified monday.com formula, subitem rollup, connected-board invoice, business-day SLA, and SKU hygiene templates along with the default sandbox board column schema.",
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
  const upgrade = buildUpgradeMetadata(env);

  return {
    serverInfo: {
      name: MCP_SERVER_NAME,
      title: MCP_SERVER_TITLE,
      version: env?.APP_VERSION || MCP_SERVER_VERSION,
      description:
        "Deterministic monday.com formula compiler, static AST verifier, and 10-item dry-run diff MCP server. Compiles plain-English subitem rollups, multi-currency FX rules, and business-day SLA calculations into zero-eval ASTs with monday.com GraphQL mutation previews.",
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
    capabilities: {
      tools: {
        listChanged: false
      }
    },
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
        "Free ($0/mo) with unlimited deterministic MCP formula compilation, static AST verification, and 10-item dry-run diffs",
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
    "Cache-Control": "public, max-age=300"
  });
}

export function handleMcpGetDiscovery(
  env?: ConversionBindings,
  origin = CLEARCAST_BASE_URL
): Response {
  const upgrade = buildUpgradeMetadata(env);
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
    200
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

function validateOptionalSchema(raw: unknown): { ok: true; schema: BoardSchema } | { ok: false; reason: string } {
  if (raw === undefined) {
    return { ok: true, schema: DEFAULT_SANDBOX_SCHEMA };
  }
  if (!isPlainObject(raw)) {
    return { ok: false, reason: "'schema' must be a BoardSchema object with a non-empty 'columns' array." };
  }
  if (!Array.isArray(raw.columns) || raw.columns.length === 0) {
    return { ok: false, reason: "'schema.columns' must be a non-empty array of monday.com column definitions." };
  }
  const boardId = typeof raw.boardId === "string" && raw.boardId.trim() ? raw.boardId.trim() : DEFAULT_SANDBOX_SCHEMA.boardId;
  const boardName = typeof raw.boardName === "string" && raw.boardName.trim() ? raw.boardName.trim() : "Custom monday.com Board";
  const subitemColumns = Array.isArray(raw.subitemColumns) ? raw.subitemColumns : [];
  const connectedBoardColumns = Array.isArray(raw.connectedBoardColumns) ? raw.connectedBoardColumns : [];

  return {
    ok: true,
    schema: {
      ...(raw as unknown as BoardSchema),
      boardId,
      boardName,
      columns: raw.columns as BoardSchema["columns"],
      subitemColumns: subitemColumns as BoardSchema["subitemColumns"],
      connectedBoardColumns: connectedBoardColumns as BoardSchema["connectedBoardColumns"]
    }
  };
}

function validateOptionalItems(raw: unknown): { ok: true; items: MondayBoardItem[] } | { ok: false; reason: string } {
  if (raw === undefined) {
    return { ok: true, items: DEFAULT_SANDBOX_ITEMS };
  }
  if (!Array.isArray(raw) || raw.length === 0) {
    return { ok: false, reason: "'items' must be a non-empty array of MondayBoardItem objects ({ id, name, values })." };
  }
  for (let i = 0; i < raw.length; i++) {
    const item = raw[i];
    if (
      !isPlainObject(item) ||
      typeof item.id !== "string" ||
      typeof item.name !== "string" ||
      !isPlainObject(item.values)
    ) {
      return {
        ok: false,
        reason: `items[${i}] must be an object with string 'id', string 'name', and object 'values'.`
      };
    }
  }
  return { ok: true, items: raw as MondayBoardItem[] };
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
  ctx?: ExecutionContext
): Promise<Response> {
  const upgrade = buildUpgradeMetadata(env);

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await request.json();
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
  const rpcId = hasId ? (body.id as string | number | null) : null;
  const method = typeof body.method === "string" ? body.method : "";

  if (body.jsonrpc !== "2.0" || !method) {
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
              rule: "MCP_INVALID_ENVELOPE",
              recommendedAction:
                "Include 'jsonrpc': '2.0', a request 'id', and a supported MCP 'method' ('initialize', 'ping', 'tools/list', or 'tools/call').",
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

  if (method === "ping") {
    return mcpJsonResponse({
      jsonrpc: "2.0",
      id: rpcId,
      result: {}
    });
  }

  if (method === "initialize") {
    return mcpJsonResponse({
      jsonrpc: "2.0",
      id: rpcId,
      result: {
        protocolVersion: MCP_PROTOCOL_VERSION,
        capabilities: {
          tools: { listChanged: false }
        },
        serverInfo: {
          name: MCP_SERVER_NAME,
          title: MCP_SERVER_TITLE,
          version: env?.APP_VERSION || MCP_SERVER_VERSION
        },
        instructions:
          "Use list_formula_templates to inspect verified monday.com formula recipes and sandbox board columns, or call compile_monday_formula with a plain-English rule to receive a verified zero-eval ClearCastRecipeAst, 10-item Before -> After diff, and monday.com GraphQL mutation preview."
      }
    });
  }

  if (method === "tools/list") {
    return mcpJsonResponse({
      jsonrpc: "2.0",
      id: rpcId,
      result: {
        tools: MCP_TOOLS_CATALOG
      }
    });
  }

  if (method === "tools/call") {
    const params = isPlainObject(body.params) ? body.params : null;
    const toolName = params && typeof params.name === "string" ? params.name.trim() : "";
    const rawArgs = params && params.arguments !== undefined ? params.arguments : {};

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
              rule: "MCP_INVALID_ARGUMENTS_OBJECT",
              recommendedAction: "Pass a JSON object for params.arguments.",
              minimalValidExample: {
                name: toolName,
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

    if (toolName === "compile_monday_formula") {
      emitOps(ctx, request, {
        app: OPS_APP,
        kind: "funnel",
        stage: "mcp_call",
        route: "/mcp",
        context: "tool:compile_monday_formula"
      });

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
              repairHint: {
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

      return mcpJsonResponse({
        jsonrpc: "2.0",
        id: rpcId,
        result: {
          content: [{ type: "text", text: JSON.stringify(structured, null, 2) }],
          structuredContent: structured,
          isError: false
        }
      });
    }

    if (toolName === "list_formula_templates") {
      emitOps(ctx, request, {
        app: OPS_APP,
        kind: "funnel",
        stage: "mcp_call",
        route: "/mcp",
        context: "tool:list_formula_templates"
      });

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
        if (typeof rawArgs.search !== "string") {
          return mcpJsonResponse({
            jsonrpc: "2.0",
            id: rpcId,
            error: {
              code: -32602,
              message: "Invalid params: 'search' must be a string.",
              data: {
                isError: true,
                repairHint: {
                  rule: "MCP_INVALID_SEARCH",
                  recommendedAction: "Pass a keyword string for 'search' (e.g. 'subitem' or 'SLA') or omit it.",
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

      return mcpJsonResponse({
        jsonrpc: "2.0",
        id: rpcId,
        result: {
          content: [{ type: "text", text: JSON.stringify(structured, null, 2) }],
          structuredContent: structured,
          isError: false
        }
      });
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
          rule: "MCP_UNKNOWN_METHOD",
          recommendedAction:
            "Use one of the supported MCP JSON-RPC methods: 'initialize', 'notifications/initialized', 'ping', 'tools/list', or 'tools/call'.",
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
