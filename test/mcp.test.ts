import { env } from "cloudflare:workers";
import { createExecutionContext, waitOnExecutionContext } from "cloudflare:test";
import { describe, expect, it, vi } from "vitest";
import worker from "../src/index";
import {
  DEFAULT_POLAR_ENTERPRISE_CHECKOUT_URL,
  DEFAULT_POLAR_PRO_CHECKOUT_URL,
  MCP_PROTOCOL_VERSION,
  WISE_B2B_UPGRADE_URL
} from "../src/mcp";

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
    expect(card.pricing.proCheckoutUrl).toBe(DEFAULT_POLAR_PRO_CHECKOUT_URL);
    expect(card.pricing.enterpriseCheckoutUrl).toBe(DEFAULT_POLAR_ENTERPRISE_CHECKOUT_URL);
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
    expect(text).toContain(DEFAULT_POLAR_PRO_CHECKOUT_URL);
    expect(text).toContain(DEFAULT_POLAR_ENTERPRISE_CHECKOUT_URL);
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
    expect(await pingRes.json()).toEqual({ jsonrpc: "2.0", id: "p1", result: {} });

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
        DEFAULT_POLAR_PRO_CHECKOUT_URL
      );
      expect(rpc.result.structuredContent.upgrade.enterprise.priceUsdMonthly).toBe(79);
      expect(rpc.result.structuredContent.upgrade.enterprise.checkoutUrl).toBe(
        DEFAULT_POLAR_ENTERPRISE_CHECKOUT_URL
      );
      expect(rpc.result.structuredContent.upgrade.wiseB2b.upgradeUrl).toBe(WISE_B2B_UPGRADE_URL);

      // Verify zero-PII mcp_call telemetry emitted
      expect(events).toHaveLength(1);
      expect(events[0]).toMatchObject({
        app: "clearcast-monday",
        kind: "funnel",
        stage: "mcp_call",
        route: "/mcp",
        context: "tool:compile_monday_formula"
      });
    } finally {
      spy.mockRestore();
    }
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
      DEFAULT_POLAR_PRO_CHECKOUT_URL
    );
    expect(rpc.result.structuredContent.upgrade.enterprise.checkoutUrl).toBe(
      DEFAULT_POLAR_ENTERPRISE_CHECKOUT_URL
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
    expect(rpc.error.data.upgrade.pro.checkoutUrl).toBe(DEFAULT_POLAR_PRO_CHECKOUT_URL);
    expect(rpc.error.data.upgrade.enterprise.checkoutUrl).toBe(
      DEFAULT_POLAR_ENTERPRISE_CHECKOUT_URL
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
    expect(rpcPrompt.error.code).toBe(-32602);
    expect(rpcPrompt.error.data.isError).toBe(true);
    expect(rpcPrompt.error.data.repairHint.rule).toBe("MCP_INVALID_PROMPT");
    expect(rpcPrompt.error.data.repairHint.minimalValidExample.prompt.length).toBeGreaterThan(10);
    expect(rpcPrompt.error.data.upgrade.pro.checkoutUrl).toBe(DEFAULT_POLAR_PRO_CHECKOUT_URL);
    expect(rpcPrompt.error.data.upgrade.enterprise.checkoutUrl).toBe(
      DEFAULT_POLAR_ENTERPRISE_CHECKOUT_URL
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
    expect(rpcCat.error.data.upgrade.pro.checkoutUrl).toBe(DEFAULT_POLAR_PRO_CHECKOUT_URL);
  });
});
