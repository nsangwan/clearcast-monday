import { bannedPublicCopy } from "./public-copy";
import { env } from "cloudflare:workers";
import { createExecutionContext, waitOnExecutionContext } from "cloudflare:test";
import { describe, expect, it, vi } from "vitest";
import worker from "../src/index";
import {
  MCP_PROTOCOL_VERSION,
  WISE_B2B_UPGRADE_URL
} from "../src/mcp";

const proUrl = "https://clearcast.pistacks.com/checkout/pro";
const enterpriseUrl = "https://clearcast.pistacks.com/checkout/enterprise";

function expectUpgrade(value: unknown) {
  const text = JSON.stringify(value);
  for (const term of ["Pro", "$19/mo", proUrl, "Enterprise", "$79/mo", enterpriseUrl, "Wise B2B", WISE_B2B_UPGRADE_URL]) {
    expect(text).toContain(term);
  }
}

async function dispatch(request: Request, customEnv: Env = env): Promise<Response> {
  const ctx = createExecutionContext();
  const res = await worker.fetch(request, customEnv, ctx);
  await waitOnExecutionContext(ctx);
  return res;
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

describe("MCP Discovery: /.well-known/mcp/server-card.json & /llms.txt", () => {
  it("serves GET and HEAD /.well-known/mcp/server-card.json with required headers, zero Set-Cookie, and live Polar/Wise URLs", async () => {
    const getRes = await dispatch(
      new Request("https://clearcast.pistacks.com/.well-known/mcp/server-card.json", {
        method: "GET"
      })
    );
    const headRes = await dispatch(
      new Request("https://clearcast.pistacks.com/.well-known/mcp/server-card.json", {
        method: "HEAD"
      })
    );

    expect(getRes.status).toBe(200);
    expect(getRes.headers.get("Content-Type")).toBe("application/json; charset=utf-8");
    expect(getRes.headers.get("Cache-Control")).toBe("public, max-age=300");
    expect(getRes.headers.get("Access-Control-Allow-Origin")).toBe("*");
    expect(getRes.headers.get("Set-Cookie")).toBeNull();

    expect(headRes.status).toBe(200);
    expect(headRes.headers.get("Content-Type")).toBe("application/json; charset=utf-8");
    expect(headRes.headers.get("Cache-Control")).toBe("public, max-age=300");
    expect(headRes.headers.get("Access-Control-Allow-Origin")).toBe("*");
    expect(headRes.headers.get("Set-Cookie")).toBeNull();
    expect(headRes.body).toBeNull();

    const card = (await getRes.json()) as {
      serverInfo: { name: string; version: string };
      mcpEndpoint: string;
      transport: { type: string; endpoint: string };
      pricing: {
        proCheckoutUrl: string;
        enterpriseCheckoutUrl: string;
        wiseB2bInvoiceUrl: string;
      };
      tools: Array<{ name: string }>;
    };

    expect(card.serverInfo.name).toBe("clearcast-monday");
    expect(card.mcpEndpoint).toBe("https://clearcast.pistacks.com/mcp");
    expect(card.transport.type).toBe("streamable-http");
    expect(card.pricing.proCheckoutUrl).toBe(proUrl);
    expect(card.pricing.enterpriseCheckoutUrl).toBe(enterpriseUrl);
    expect(card.pricing.wiseB2bInvoiceUrl).toBe(WISE_B2B_UPGRADE_URL);
    expect(card.tools.map((t) => t.name)).toEqual([
      "compile_monday_formula",
      "list_formula_templates"
    ]);
  });

  it("serves GET and HEAD /llms.txt documenting MCP endpoints and live Polar/Wise checkout", async () => {
    const getRes = await dispatch(
      new Request("https://clearcast.pistacks.com/llms.txt", { method: "GET" })
    );
    const headRes = await dispatch(
      new Request("https://clearcast.pistacks.com/llms.txt", { method: "HEAD" })
    );

    expect(getRes.status).toBe(200);
    expect(getRes.headers.get("Content-Type")).toBe("text/plain; charset=utf-8");
    expect(getRes.headers.get("Set-Cookie")).toBeNull();
    expect(headRes.status).toBe(200);
    expect(headRes.body).toBeNull();

    const text = await getRes.text();
    expect(text).toContain("https://clearcast.pistacks.com/.well-known/mcp/server-card.json");
    expect(text).toContain("https://clearcast.pistacks.com/mcp");
    expect(text).toContain("compile_monday_formula");
    expect(text).toContain("list_formula_templates");
    expect(text).toContain(proUrl);
    expect(text).toContain(enterpriseUrl);
    expect(text).not.toContain("buy.polar.sh");
    expect(text).toContain(WISE_B2B_UPGRADE_URL);
  });

  it("handles OPTIONS CORS preflight on /mcp and /.well-known/mcp/server-card.json", async () => {
    for (const path of ["/mcp", "/.well-known/mcp/server-card.json"]) {
      const res = await dispatch(
        new Request(`https://clearcast.pistacks.com${path}`, { method: "OPTIONS" })
      );
      expect(res.status).toBe(204);
      expect(res.headers.get("Access-Control-Allow-Origin")).toBe("*");
      expect(res.headers.get("Set-Cookie")).toBeNull();
    }
  });
});

describe("Stateless Streamable HTTP JSON-RPC 2.0 POST /mcp", () => {
  it("handles initialize, notifications/initialized, ping, and tools/list", async () => {
    // initialize
    const initRes = await dispatch(
      new Request("https://clearcast.pistacks.com/mcp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "initialize",
          params: { protocolVersion: MCP_PROTOCOL_VERSION }
        })
      })
    );
    expect(initRes.status).toBe(200);
    expect(initRes.headers.get("Access-Control-Allow-Origin")).toBe("*");
    expect(initRes.headers.get("Set-Cookie")).toBeNull();
    const initJson = (await initRes.json()) as {
      jsonrpc: string;
      id: number;
      result: { protocolVersion: string; serverInfo: { name: string } };
    };
    expect(initJson.jsonrpc).toBe("2.0");
    expect(initJson.id).toBe(1);
    expect(initJson.result.protocolVersion).toBe(MCP_PROTOCOL_VERSION);
    expect(initJson.result.serverInfo.name).toBe("clearcast-monday");

    // notifications/initialized (notification without id -> 202)
    const notifRes = await dispatch(
      new Request("https://clearcast.pistacks.com/mcp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          method: "notifications/initialized"
        })
      })
    );
    expect(notifRes.status).toBe(202);

    // ping
    const pingRes = await dispatch(
      new Request("https://clearcast.pistacks.com/mcp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id: "p1", method: "ping" })
      })
    );
    expect(pingRes.status).toBe(200);
    expect(await pingRes.json()).toMatchObject({ jsonrpc: "2.0", id: "p1", result: { _meta: { tier: "free" } } });

    // tools/list
    const listRes = await dispatch(
      new Request("https://clearcast.pistacks.com/mcp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/list", params: {} })
      })
    );
    expect(listRes.status).toBe(200);
    const listJson = (await listRes.json()) as {
      result: { tools: Array<{ name: string; inputSchema: Record<string, unknown> }> };
    };
    expect(listJson.result.tools).toHaveLength(2);
    expect(listJson.result.tools.map((t) => t.name)).toEqual([
      "compile_monday_formula",
      "list_formula_templates"
    ]);
  });

  it("executes compile_monday_formula with the real ClearCast engine, upgrade URLs, and zero-PII mcp_call telemetry", async () => {
    const { events, spy } = mockOpsFetch();
    try {
      const res = await dispatch(
        new Request("https://clearcast.pistacks.com/mcp", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-ops-telemetry-test": "1"
          },
          body: JSON.stringify({
            jsonrpc: "2.0",
            id: 10,
            method: "tools/call",
            params: {
              clientInfo: { name: " Claude-Desktop ", version: "private@example.org" },
              name: "compile_monday_formula",
              arguments: {
                prompt:
                  "Sum Subitem Cost where Status is Approved, convert EUR at 1.08 and GBP at 1.27, write to parent Total Burn, and flip Budget Health to At Risk when Total Burn exceeds 85% of Budget.",
                maxItems: 5
              }
            }
          })
        })
      );

      expect(res.status).toBe(200);
      const rpc = (await res.json()) as {
        jsonrpc: string;
        id: number;
        result: {
          isError: boolean;
          content: Array<{ type: string; text: string }>;
          structuredContent: {
            ok: boolean;
            compilerEngine: string;
            compiledAst: { actions: unknown[] };
            verification: { valid: boolean };
            dryRun: { itemsEvaluated: number; itemsChanged: number; rows: unknown[] };
            upgrade: {
              pro: { priceUsdMonthly: number; checkoutUrl: string };
              enterprise: { priceUsdMonthly: number; checkoutUrl: string };
              wiseB2b: { upgradeUrl: string };
            };
          };
        };
      };

      expect(rpc.id).toBe(10);
      expect(rpc.result.isError).toBe(false);
      expect(rpc.result.structuredContent.ok).toBe(true);
      expect(rpc.result.structuredContent.compilerEngine).toBe("pattern_compiler_verified");
      expect(rpc.result.structuredContent.verification.valid).toBe(true);
      expect(rpc.result.structuredContent.compiledAst.actions.length).toBeGreaterThan(0);
      expect(rpc.result.structuredContent.dryRun.itemsEvaluated).toBe(5);
      expect(rpc.result.structuredContent.dryRun.itemsChanged).toBeGreaterThan(0);
      expect(rpc.result.structuredContent.upgrade.pro.priceUsdMonthly).toBe(19);
      expect(rpc.result.structuredContent.upgrade.pro.checkoutUrl).toBe(
        proUrl
      );
      expect(rpc.result.structuredContent.upgrade.enterprise.priceUsdMonthly).toBe(79);
      expect(rpc.result.structuredContent.upgrade.enterprise.checkoutUrl).toBe(
        enterpriseUrl
      );
      expect(rpc.result.structuredContent.upgrade.wiseB2b.upgradeUrl).toBe(WISE_B2B_UPGRADE_URL);

      // Verify zero-PII mcp_call telemetry emitted
      expect(events).toHaveLength(1);
      expect(events[0]).toMatchObject({
        app: "clearcast-monday",
        kind: "funnel",
        stage: "mcp_call",
        route: "/mcp",
        toolName: "compile_monday_formula", clientInfo: { name: "claude-desktop" }
      });
    } finally {
      spy.mockRestore();
    }
  });

  it("accepts only an allowlisted client product and strips private headers from MCP telemetry", async () => {
    const { events, spy } = mockOpsFetch();
    try {
      await dispatch(new Request("https://clearcast.pistacks.com/mcp", {
        method: "POST",
        headers: {
          "x-ops-telemetry-test": "1", "User-Agent": "codex-mcp-client/1 private@example.org",
          Referer: "https://example.org/private"
        },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "list_formula_templates" } })
      }));
      expect(events).toMatchObject([{ toolName: "list_formula_templates", clientInfo: { name: "codex-mcp-client" } }]);
      expect(JSON.stringify(spy.mock.calls)).not.toContain("private");
    } finally { spy.mockRestore(); }
  });

  it("executes list_formula_templates with category/search filtering and optional AST inclusion", async () => {
    const res = await dispatch(
      new Request("https://clearcast.pistacks.com/mcp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 11,
          method: "tools/call",
          params: {
            name: "list_formula_templates",
            arguments: {
              category: "Finance & Rollups",
              includeAst: true
            }
          }
        })
      })
    );

    expect(res.status).toBe(200);
    const rpc = (await res.json()) as {
      result: {
        isError: boolean;
        structuredContent: {
          count: number;
          templates: Array<{ id: string; category: string; ast?: { actions: unknown[] } }>;
          sandboxBoardSchemaSummary: { parentColumns: unknown[]; subitemColumns: unknown[] };
          upgrade: {
            pro: { checkoutUrl: string };
            enterprise: { checkoutUrl: string };
            wiseB2b: { upgradeUrl: string };
          };
        };
      };
    };

    expect(rpc.result.isError).toBe(false);
    expect(rpc.result.structuredContent.count).toBeGreaterThan(0);
    for (const tmpl of rpc.result.structuredContent.templates) {
      expect(tmpl.category).toBe("Finance & Rollups");
      expect(tmpl.ast?.actions.length).toBeGreaterThan(0);
    }
    expect(rpc.result.structuredContent.sandboxBoardSchemaSummary.parentColumns.length).toBeGreaterThan(
      0
    );
    expect(rpc.result.structuredContent.upgrade.pro.checkoutUrl).toBe(
      proUrl
    );
    expect(rpc.result.structuredContent.upgrade.enterprise.checkoutUrl).toBe(
      enterpriseUrl
    );
    expect(rpc.result.structuredContent.upgrade.wiseB2b.upgradeUrl).toBe(WISE_B2B_UPGRADE_URL);
  });

  it("returns -32700 with structured repairHint and live upgrade URLs on malformed JSON", async () => {
    const res = await dispatch(
      new Request("https://clearcast.pistacks.com/mcp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{not valid json"
      })
    );

    expect(res.status).toBe(400);
    const rpc = (await res.json()) as {
      jsonrpc: string;
      id: null;
      error: {
        code: number;
        message: string;
        data: {
          isError: boolean;
          repairHint: { rule: string; minimalValidExample: Record<string, unknown> };
          upgrade: {
            pro: { checkoutUrl: string };
            enterprise: { checkoutUrl: string };
            wiseB2b: { upgradeUrl: string };
          };
        };
      };
    };

    expect(rpc.error.code).toBe(-32700);
    expect(rpc.error.data.isError).toBe(true);
    expect(rpc.error.data.repairHint.rule).toBe("MCP_PARSE_ERROR");
    expect(rpc.error.data.repairHint.minimalValidExample).toBeDefined();
    expect(rpc.error.data.upgrade.pro.checkoutUrl).toBe(proUrl);
    expect(rpc.error.data.upgrade.enterprise.checkoutUrl).toBe(
      enterpriseUrl
    );
    expect(rpc.error.data.upgrade.wiseB2b.upgradeUrl).toBe(WISE_B2B_UPGRADE_URL);
  });

  it("returns -32602 with structured repairHint and live upgrade URLs on missing or invalid tool arguments", async () => {
    // Missing prompt on compile_monday_formula
    const resPrompt = await dispatch(
      new Request("https://clearcast.pistacks.com/mcp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 20,
          method: "tools/call",
          params: {
            name: "compile_monday_formula",
            arguments: { prompt: "hi" }
          }
        })
      })
    );
    expect(resPrompt.status).toBe(200);
    const rpcPrompt = (await resPrompt.json()) as {
      error: {
        code: number;
        data: {
          isError: boolean;
          repairHint: { rule: string; minimalValidExample: { prompt: string } };
          upgrade: {
            pro: { checkoutUrl: string };
            enterprise: { checkoutUrl: string };
            wiseB2b: { upgradeUrl: string };
          };
        };
      };
    };
    expect(rpcPrompt.error.data).toMatchObject({
      _meta: { upgrade: rpcPrompt.error.data.upgrade }
    });
    expect(rpcPrompt.error.code).toBe(-32602);
    expect(rpcPrompt.error.data.isError).toBe(true);
    expect(rpcPrompt.error.data.repairHint.rule).toBe("MCP_INVALID_PROMPT");
    expect(rpcPrompt.error.data.repairHint.minimalValidExample.prompt.length).toBeGreaterThan(10);
    expect(rpcPrompt.error.data.upgrade.pro.checkoutUrl).toBe(proUrl);
    expect(rpcPrompt.error.data.upgrade.enterprise.checkoutUrl).toBe(
      enterpriseUrl
    );
    expect(rpcPrompt.error.data.upgrade.wiseB2b.upgradeUrl).toBe(WISE_B2B_UPGRADE_URL);

    // Invalid category on list_formula_templates
    const resCat = await dispatch(
      new Request("https://clearcast.pistacks.com/mcp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 21,
          method: "tools/call",
          params: {
            name: "list_formula_templates",
            arguments: { category: "NonExistentCategory" }
          }
        })
      })
    );
    expect(resCat.status).toBe(200);
    const rpcCat = (await resCat.json()) as {
      error: {
        code: number;
        data: {
          repairHint: { rule: string };
          upgrade: { pro: { checkoutUrl: string } };
        };
      };
    };
    expect(rpcCat.error.code).toBe(-32602);
    expect(rpcCat.error.data.repairHint.rule).toBe("MCP_INVALID_CATEGORY");
    expect(rpcCat.error.data.upgrade.pro.checkoutUrl).toBe(proUrl);
  });

  it("compiles and dry-runs against valid custom schema and items including subitems", async () => {
    const res = await dispatch(
      new Request("https://clearcast.pistacks.com/mcp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 30,
          method: "tools/call",
          params: {
            name: "compile_monday_formula",
            arguments: {
              prompt:
                "Multiply Deal Value by Win Probability to compute Weighted Forecast and set Forecast Tier to Commit above $50,000.",
              schema: {
                boardId: "custom-sales-1",
                boardName: "Custom Sales Board",
                columns: [
                  { id: "deal_value", title: "Deal Value", type: "numbers" },
                  { id: "win_probability", title: "Win Probability", type: "numbers" },
                  { id: "weighted_forecast", title: "Weighted Forecast", type: "numbers" },
                  {
                    id: "forecast_tier",
                    title: "Forecast Tier",
                    type: "status",
                    labels: ["Commit", "Upside", "Pipeline"]
                  }
                ],
                subitemColumns: [
                  { id: "sub_cost", title: "Sub Cost", type: "numbers" }
                ],
                connectedBoardColumns: []
              },
              items: [
                {
                  id: "deal-1",
                  name: "Enterprise Expansion",
                  values: {
                    deal_value: 100000,
                    win_probability: 80,
                    weighted_forecast: 0,
                    forecast_tier: "Pipeline"
                  },
                  subitems: [{ id: "sub-1", values: { sub_cost: 1200 } }]
                }
              ],
              maxItems: 1
            }
          }
        })
      })
    );

    expect(res.status).toBe(200);
    const rpc = (await res.json()) as {
      result: {
        isError: boolean;
        structuredContent: {
          ok: boolean;
          boardId: string;
          dryRun: { itemsEvaluated: number; itemsChanged: number };
        };
      };
    };
    expect(rpc.result.isError).toBe(false);
    expect(rpc.result.structuredContent.ok).toBe(true);
    expect(rpc.result.structuredContent.boardId).toBe("custom-sales-1");
    expect(rpc.result.structuredContent.dryRun.itemsEvaluated).toBe(1);
    expect(rpc.result.structuredContent.dryRun.itemsChanged).toBe(1);
  });

  it("rejects malformed schema column elements and malformed item subitems/connectedItems with -32602 and repairHint", async () => {
    // Malformed column type
    const badColType = await dispatch(
      new Request("https://clearcast.pistacks.com/mcp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 31,
          method: "tools/call",
          params: {
            name: "compile_monday_formula",
            arguments: {
              prompt: "Multiply Deal Value by Win Probability into Weighted Forecast.",
              schema: {
                columns: [{ id: "deal_value", title: "Deal Value", type: "not_a_real_type" }]
              }
            }
          }
        })
      })
    );
    const badColJson = (await badColType.json()) as {
      error: { code: number; data: { repairHint: { rule: string } } };
    };
    expect(badColJson.error.code).toBe(-32602);
    expect(badColJson.error.data.repairHint.rule).toBe("MCP_INVALID_SCHEMA");

    // Malformed labels (non-string entry)
    const badLabels = await dispatch(
      new Request("https://clearcast.pistacks.com/mcp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 32,
          method: "tools/call",
          params: {
            name: "compile_monday_formula",
            arguments: {
              prompt: "Multiply Deal Value by Win Probability into Weighted Forecast.",
              schema: {
                columns: [{ id: "status", title: "Status", type: "status", labels: [123] }]
              }
            }
          }
        })
      })
    );
    const badLabelsJson = (await badLabels.json()) as {
      error: { code: number; data: { repairHint: { rule: string } } };
    };
    expect(badLabelsJson.error.code).toBe(-32602);
    expect(badLabelsJson.error.data.repairHint.rule).toBe("MCP_INVALID_SCHEMA");

    // Malformed item.subitems (missing values object)
    const badSubitems = await dispatch(
      new Request("https://clearcast.pistacks.com/mcp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 33,
          method: "tools/call",
          params: {
            name: "compile_monday_formula",
            arguments: {
              prompt: "Multiply Deal Value by Win Probability into Weighted Forecast.",
              items: [
                {
                  id: "item-1",
                  name: "Row 1",
                  values: { deal_value: 100 },
                  subitems: [{ id: "sub-1", values: "not-an-object" }]
                }
              ]
            }
          }
        })
      })
    );
    const badSubJson = (await badSubitems.json()) as {
      error: { code: number; data: { repairHint: { rule: string } } };
    };
    expect(badSubJson.error.code).toBe(-32602);
    expect(badSubJson.error.data.repairHint.rule).toBe("MCP_INVALID_ITEMS");

    // Malformed item.connectedItems (not an array)
    const badConn = await dispatch(
      new Request("https://clearcast.pistacks.com/mcp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 34,
          method: "tools/call",
          params: {
            name: "compile_monday_formula",
            arguments: {
              prompt: "Multiply Deal Value by Win Probability into Weighted Forecast.",
              items: [
                {
                  id: "item-1",
                  name: "Row 1",
                  values: { deal_value: 100 },
                  connectedItems: "bad-shape"
                }
              ]
            }
          }
        })
      })
    );
    const badConnJson = (await badConn.json()) as {
      error: { code: number; data: { repairHint: { rule: string } } };
    };
    expect(badConnJson.error.code).toBe(-32602);
    expect(badConnJson.error.data.repairHint.rule).toBe("MCP_INVALID_ITEMS");
  });

  it("rejects out-of-range maxItems, oversized body (>128 KiB), oversized schema/items/search, and unknown tool/method (-32601)", async () => {
    // Out-of-range maxItems
    for (const badMax of [0, 11, 2.5]) {
      const res = await dispatch(
        new Request("https://clearcast.pistacks.com/mcp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            jsonrpc: "2.0",
            id: 40,
            method: "tools/call",
            params: {
              name: "compile_monday_formula",
              arguments: {
                prompt: "Multiply Deal Value by Win Probability into Weighted Forecast.",
                maxItems: badMax
              }
            }
          })
        })
      );
      const rpc = (await res.json()) as {
        error: { code: number; data: { repairHint: { rule: string } } };
      };
      expect(rpc.error.code).toBe(-32602);
      expect(rpc.error.data.repairHint.rule).toBe("MCP_INVALID_MAX_ITEMS");
    }

    // Oversized body (>128 KiB) -> HTTP 413 JSON-RPC -32600 with CORS
    const oversizedBody = JSON.stringify({
      jsonrpc: "2.0",
      id: 41,
      method: "tools/call",
      params: {
        name: "compile_monday_formula",
        arguments: { prompt: "a".repeat(140 * 1024) }
      }
    });
    const res413 = await dispatch(
      new Request("https://clearcast.pistacks.com/mcp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: oversizedBody
      })
    );
    expect(res413.status).toBe(413);
    expect(res413.headers.get("Access-Control-Allow-Origin")).toBe("*");
    const rpc413 = (await res413.json()) as {
      error: { code: number; data: { repairHint: { rule: string } } };
    };
    expect(rpc413.error.code).toBe(-32600);
    expect(rpc413.error.data.repairHint.rule).toBe("MCP_BODY_TOO_LARGE");

    // Oversized schema.columns (>100)
    const tooManyCols = Array.from({ length: 101 }, (_, i) => ({
      id: `col_${i}`,
      title: `Col ${i}`,
      type: "numbers"
    }));
    const resCols = await dispatch(
      new Request("https://clearcast.pistacks.com/mcp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 42,
          method: "tools/call",
          params: {
            name: "compile_monday_formula",
            arguments: {
              prompt: "Multiply col_0 by col_1.",
              schema: { columns: tooManyCols }
            }
          }
        })
      })
    );
    const rpcCols = (await resCols.json()) as {
      error: { code: number; data: { repairHint: { rule: string } } };
    };
    expect(rpcCols.error.code).toBe(-32602);
    expect(rpcCols.error.data.repairHint.rule).toBe("MCP_INVALID_SCHEMA");

    // Oversized items (>50)
    const tooManyItems = Array.from({ length: 51 }, (_, i) => ({
      id: `item-${i}`,
      name: `Item ${i}`,
      values: { deal_value: 100 }
    }));
    const resItems = await dispatch(
      new Request("https://clearcast.pistacks.com/mcp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 43,
          method: "tools/call",
          params: {
            name: "compile_monday_formula",
            arguments: {
              prompt: "Multiply Deal Value by Win Probability into Weighted Forecast.",
              items: tooManyItems
            }
          }
        })
      })
    );
    const rpcItems = (await resItems.json()) as {
      error: { code: number; data: { repairHint: { rule: string } } };
    };
    expect(rpcItems.error.code).toBe(-32602);
    expect(rpcItems.error.data.repairHint.rule).toBe("MCP_INVALID_ITEMS");

    // Oversized search (>200 chars)
    const resSearch = await dispatch(
      new Request("https://clearcast.pistacks.com/mcp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 44,
          method: "tools/call",
          params: {
            name: "list_formula_templates",
            arguments: { search: "x".repeat(201) }
          }
        })
      })
    );
    const rpcSearch = (await resSearch.json()) as {
      error: { code: number; data: { repairHint: { rule: string } } };
    };
    expect(rpcSearch.error.code).toBe(-32602);
    expect(rpcSearch.error.data.repairHint.rule).toBe("MCP_INVALID_SEARCH");

    // Unknown tool -> -32601
    const resUnknownTool = await dispatch(
      new Request("https://clearcast.pistacks.com/mcp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 45,
          method: "tools/call",
          params: { name: "nonexistent_tool", arguments: {} }
        })
      })
    );
    const rpcUnknownTool = (await resUnknownTool.json()) as {
      error: { code: number; data: { repairHint: { rule: string } } };
    };
    expect(rpcUnknownTool.error.code).toBe(-32601);
    expect(rpcUnknownTool.error.data.repairHint.rule).toBe("MCP_UNKNOWN_TOOL");

    // Unknown method -> -32601
    const resUnknownMethod = await dispatch(
      new Request("https://clearcast.pistacks.com/mcp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 46,
          method: "unsupported/list",
          params: {}
        })
      })
    );
    const rpcUnknownMethod = (await resUnknownMethod.json()) as {
      error: { code: number; data: { repairHint: { rule: string } } };
    };
    expect(rpcUnknownMethod.error.code).toBe(-32601);
    expect(rpcUnknownMethod.error.data.repairHint.rule).toBe("MCP_UNKNOWN_METHOD");
  });
});

describe("MCP conversion", () => {
  function rpc(method: string, params: object = {}) {
    return dispatch(new Request("https://clearcast.pistacks.com/mcp", {
      method: "POST", headers: { "x-ops-telemetry-test": "1" }, body: JSON.stringify({ jsonrpc: "2.0", id: 42, method, params })
    }));
  }

  it("attributes each discovery method and tool once, without private client data", async () => {
    const { events, spy } = mockOpsFetch();
    try {
      const operations = ["initialize", "tools/list", "resources/list", "prompts/list", "ping",
        "compile_monday_formula", "list_formula_templates"];
      for (const name of operations) {
        const clientInfo = { name: "codex-mcp-client", version: "private@example.org" };
        const isTool = name.includes("_");
        const res = await rpc(isTool ? "tools/call" : name, isTool ? {
          name, clientInfo, arguments: name === "compile_monday_formula" ? { prompt: "Sum subitem costs" } : {}
        } : { clientInfo });
        const { result } = await res.json<{ result: { _meta: { upgrade: unknown }; tools?: { description: string }[] } }>();
        expect(JSON.stringify(result), name).not.toMatch(bannedPublicCopy);
        expectUpgrade(result._meta.upgrade);
        if (name === "resources/list") expect(result).toMatchObject({ resources: [] });
        if (name === "prompts/list") expect(result).toMatchObject({ prompts: [] });
        if (name === "tools/list") {
          expect(result.tools).toHaveLength(2);
          result.tools?.forEach(tool => expectUpgrade(tool.description));
        }
      }
      expect(events).toEqual(operations.map(toolName => ({
        app: "clearcast-monday", kind: "funnel", stage: "mcp_call", route: "/mcp",
        toolName, clientInfo: { name: "codex-mcp-client" }, isInternal: false
      })));
    } finally { spy.mockRestore(); }
  });

  it("does not replace an untrusted client name with a known User-Agent", async () => {
    const { events, spy } = mockOpsFetch();
    try {
      await dispatch(new Request("https://clearcast.pistacks.com/mcp", {
        method: "POST", headers: { "x-ops-telemetry-test": "1", "User-Agent": "codex/1" },
        body: JSON.stringify({ jsonrpc: "2.0", id: 0, method: "ping", params: { clientInfo: { name: "private@example.org" } } })
      }));
      expect(events).toMatchObject([{ toolName: "ping", clientInfo: { name: "unknown" } }]);
      expect(JSON.stringify(spy.mock.calls)).not.toContain("private");
    } finally { spy.mockRestore(); }
  });

  it("ignores notifications, malformed envelopes, invalid params and unknown operations", async () => {
    const { events, spy } = mockOpsFetch();
    try {
      for (const body of ["{", '{"jsonrpc":"2.0","method":"notifications/initialized"}',
        '{"jsonrpc":"2.0","method":"ping"}', '{"jsonrpc":"2.0","id":null,"method":"tools/list"}',
        '{"jsonrpc":"2.0","id":1,"method":"resources/list","params":[]}']) {
        await dispatch(new Request("https://clearcast.pistacks.com/mcp", {
          method: "POST", headers: { "x-ops-telemetry-test": "1" }, body
        }));
      }
      await rpc("initialize", { capabilities: [] });
      await rpc("prompts/list", { cursor: 42 });
      await rpc("private@example.org");
      await rpc("tools/call", { name: "private@example.org" });
      await rpc("tools/call", {});
      expect(events).toEqual([]);
    } finally { spy.mockRestore(); }
  });

  it("returns upgrade metadata and counts only successful requests", async () => {
    const { events, spy } = mockOpsFetch();
    try {
      for (const [method, params] of [
        ["tools/call", { name: "compile_monday_formula", arguments: { prompt: "Sum subitem costs" } }],
        ["tools/call", { name: "list_formula_templates", clientInfo: { name: "alice@example.org" } }]
      ] as const) {
        expect(await (await rpc(method, params)).json()).toMatchObject({
          result: { _meta: { tier: "free", upgrade: {
            free: { maxDryRunItems: 10, monthlyTokens: 50000 },
            pro: { priceUsdMonthly: 19, checkoutUrl: proUrl },
            enterprise: { priceUsdMonthly: 79, checkoutUrl: enterpriseUrl },
            wiseB2b: { intakeEndpoint: "https://clearcast.pistacks.com/api/v1/lead" }
          } } }
        });
      }
      for (const args of [{}, { prompt: "hello", schema: { columns: [] } },
        { prompt: "hello", items: [{ id: "1", name: "item", values: { bad: {} } }] },
        { prompt: "hello", schema: { columns: [{ id: "x", title: "X", type: "text", unit: 1 }] } },
        { prompt: "hello", extra: true }, null]) {
        const res = await rpc("tools/call", { name: "compile_monday_formula", arguments: args });
        const { error } = await res.json<{ error: { data: { repairHint: unknown } } }>();
        expect(error).toMatchObject({ code: -32602, data: { repairHint: { recommendedAction: expect.any(String) } } });
        expect(JSON.stringify(error)).not.toMatch(bannedPublicCopy);
        expectUpgrade(error.data.repairHint);
      }
      for (const args of [{ category: "bad" }, { includeAst: 1 }, { unexpected: false }]) {
        const res = await rpc("tools/call", { name: "list_formula_templates", arguments: args });
        const { error } = await res.json<{ error: { data: { repairHint: unknown } } }>();
        expect(error).toMatchObject({ code: -32602, data: { repairHint: { recommendedAction: expect.any(String) } } });
        expect(JSON.stringify(error)).not.toMatch(bannedPublicCopy);
        expectUpgrade(error.data.repairHint);
      }
      expect(events.filter(e => e.stage === "mcp_call")).toMatchObject([
        { toolName: "compile_monday_formula", clientInfo: { name: "unknown" } },
        { toolName: "list_formula_templates", clientInfo: { name: "unknown" } }
      ]);
      expect(JSON.stringify(events)).not.toContain("alice");
    } finally {
      spy.mockRestore();
    }
  });

  it.each(["pro", "enterprise", "polar", "19", "79"])("redirects %s with fresh checkout references", async plan => {
    const target = ["enterprise", "79"].includes(plan) ? env.POLAR_CHECKOUT_ENTERPRISE_URL : env.POLAR_CHECKOUT_PRO_URL;
    const refs = new Set<string>();
    for (const prefix of ["", "/api"]) for (const slash of ["", "/"]) {
      const url = `https://clearcast.pistacks.com${prefix}/checkout/${plan}${slash}?reference_id=spoof&next=https://example.com`;
      for (const method of ["GET", "HEAD", "GET"]) {
        const res = await dispatch(new Request(url, { method }));
        expect(res.status).toBe(307);
        expect(res.headers.get("cache-control")).toBe("no-store");
        const location = new URL(res.headers.get("location")!);
        const ref = location.searchParams.get("reference_id")!;
        expect(ref).toMatch(/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/);
        expect(location.href).toBe(target + "?reference_id=" + ref);
        refs.add(ref);
      }
      expect((await dispatch(new Request(url, { method: "POST" }))).status).toBe(405);
    }
    expect(refs.size).toBe(12);
  });
});
