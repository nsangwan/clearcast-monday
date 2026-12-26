import { env } from "cloudflare:workers";
import { createExecutionContext, waitOnExecutionContext } from "cloudflare:test";
import { describe, expect, it, vi } from "vitest";
import { promptProblem } from "../src/mcp";
import { compileNaturalLanguagePattern } from "../src/compiler/pattern-compiler";
import worker from "../src/index";
import { DEFAULT_SANDBOX_SCHEMA } from "../src/data/sandbox-board";
import { createMondayWebhookJwt } from "../src/runtime/monday-auth";

const secret = crypto.randomUUID();
const bindings = { ...env, MONDAY_SIGNING_SECRET: secret };
const path = "/api/v1/boards/123";
async function call(route: string, headers = {}, body?: string) {
  const ctx = createExecutionContext();
  const response = await worker.fetch(new Request("https://clearcast.example" + route, {
    method: body === undefined ? "GET" : "POST", body,
    headers: { "content-type": "application/json", ...headers }
  }), bindings, ctx);
  await waitOnExecutionContext(ctx);
  return response;
}

describe("Board storage boundaries", () => {
  it("isolates Studio sessions, direct reads, writes and compile from webhook state", async () => {
    const stub = env.FORMULA_BOARD_DO.getByName("123");
    await stub.upsertBoardSchemaAndItems("123", { ...DEFAULT_SANDBOX_SCHEMA, boardName: "Private fixture" });
    expect((await call(path)).status).toBe(401);
    expect((await call(path + "/schema", {}, "{}")).status).toBe(401);
    expect((await call(path + "/schema-drift", {}, "{}")).status).toBe(401);
    expect((await call("/api/v1/compile", {}, JSON.stringify({ boardId: "123", prompt: "Sum subitem costs" }))).status).toBe(401);
    const page = await call("/board-view?boardId=123");
    expect(await page.text()).not.toContain("Private fixture");
    const cookie = page.headers.get("Set-Cookie")!.split(";")[0]!;
    expect((await call(path + "/schema", { cookie }, JSON.stringify({
      schema: { ...DEFAULT_SANDBOX_SCHEMA, boardName: "Session fixture" }
    }))).status).toBe(200);
    expect(await (await call(path, { cookie })).text()).toContain("Session fixture");
    expect((await call(path + "/schema", { cookie }, JSON.stringify({
      schema: DEFAULT_SANDBOX_SCHEMA, items: []
    }))).status).toBe(200);
    expect(await (await call(path, { cookie })).json()).toMatchObject({ items: [] });
    const other = await call(path, { cookie: `__Host-cc-demo=${crypto.randomUUID()}` });
    expect(await other.text()).not.toMatch(/Session fixture|Private fixture/);
    expect((await stub.getBoardSnapshot("123")).schema.boardName).toBe("Private fixture");
  });

  it("accepts only an unexpired grant for this board and purpose", async () => {
    const claims = { aud: "clearcast-board", boardId: "123", exp: Math.floor(Date.now()/1000) + 60 };
    for (const change of [{ boardId: "124" }, { aud: "webhook" }, { exp: 0 }, { exp: undefined }]) {
      const jwt = await createMondayWebhookJwt({ ...claims, ...change }, secret);
      expect((await call(path, { "X-ClearCast-Board-JWT": jwt })).status).toBe(401);
    }
    const jwt = await createMondayWebhookJwt(claims, secret);
    expect((await call(path, { "X-ClearCast-Board-JWT": jwt })).status).toBe(200);
    expect((await call("/api/webhooks/monday", { Authorization: jwt }, '{"event":{"boardId":123}}')).status).toBe(401);
  });
});

describe("Messy compile inputs", () => {
  it("accepts switch as a verb and writes SLA status only when requested with a count", () => {
    expect(promptProblem("Sum approved costs and switch Budget Health to At Risk")).toBeUndefined();
    const count = "Count business days between Start Date and Target Date";
    expect(compileNaturalLanguagePattern(count, DEFAULT_SANDBOX_SCHEMA).actions).toHaveLength(1);
    expect(compileNaturalLanguagePattern(count + " and flag SLA breaches", DEFAULT_SANDBOX_SCHEMA)
      .actions).toHaveLength(2);
  });
  const prompt = "Sum subitem costs into Total Burn";
  const row = { id: "1", name: "Row", values: { cost: null } };
  it.each([
    [{ schema: { ...DEFAULT_SANDBOX_SCHEMA, subitemColumns: [null] } }, "schema.subitemColumns[0]", "INVALID_SCHEMA"],
    [{ schema: { ...DEFAULT_SANDBOX_SCHEMA, connectedBoardColumns: [null] } }, "schema.connectedBoardColumns[0]", "INVALID_SCHEMA"],
    [{ items: [{ ...row, subitems: [null] }] }, "items[0].subitems[0]", "INVALID_ITEMS"],
    [{ items: [{ ...row, connectedItems: [null] }] }, "items[0].connectedItems[0]", "INVALID_ITEMS"]
  ] as const)("rejects malformed nested entries on import and compile #%#", async (fields, field, rule) => {
    const cookie = `__Host-cc-demo=${crypto.randomUUID()}`;
    const board = { schema: DEFAULT_SANDBOX_SCHEMA, items: [row], ...fields };
    const imported = await call(path + "/import", { cookie }, JSON.stringify({
      filename: "board.json", contentText: JSON.stringify(board)
    }));
    expect(imported.status).toBe(400);
    expect(await imported.json()).toMatchObject({ code: rule, error: expect.stringContaining(field) });
    const compiled = await call("/api/v1/compile", { cookie }, JSON.stringify({ prompt, ...board }));
    expect(compiled.status).toBe(400);
    expect(await compiled.json()).toMatchObject({ repairHint: { rule }, error: expect.stringContaining(field) });
  });

  it("rejects invalid columns saved before import validation", async () => {
    const session = crypto.randomUUID();
    const stub = env.FORMULA_BOARD_DO.getByName(`demo:${session}:123`);
    await stub.upsertBoardSchemaAndItems("123", {
      ...DEFAULT_SANDBOX_SCHEMA, subitemColumns: [null!]
    });
    const response = await call("/api/v1/compile", { cookie: `__Host-cc-demo=${session}` },
      JSON.stringify({ boardId: "123", prompt }));
    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({
      error: expect.stringContaining("schema.subitemColumns[0]"), repairHint: { rule: "INVALID_SCHEMA" }
    });
  });

  it.each([
    ["{bad", "INVALID_BODY"],
    ["null", "INVALID_BODY"],
    ["[]", "INVALID_BODY"],
    ["{}", "PROMPT_TOO_SHORT"],
    [JSON.stringify({ prompt, schema: { columns: [null] } }), "INVALID_SCHEMA"],
    [JSON.stringify({ prompt, schema: {} }), "INVALID_SCHEMA"],
    [JSON.stringify({ prompt, items: [null] }), "INVALID_ITEMS"],
    [JSON.stringify({ prompt, items: [{ id: "1", name: "Row", values: null }] }), "INVALID_ITEMS"],
    [JSON.stringify({ prompt: "Change threshold to 75%", previousAst: {} }), "INVALID_AST"]
  ] as const)("rejects %s as %s without reporting a run or crash", async (body, rule) => {
    // Force telemetry on despite Vitest, intercepting both Ops and Sentry locally.
    const outbound = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response());
    try {
      const response = await call("/api/v1/compile", { "x-ops-telemetry-test": "1" }, body);
      expect(response.status).toBe(400);
      expect(response.headers.get("Content-Type")).toContain("application/json");
      expect(outbound).not.toHaveBeenCalled();
      expect(await response.json()).toMatchObject({
        code: -32602, error: expect.any(String), message: expect.stringMatching(/\S/),
        repairHint: { rule, recommendedAction: expect.stringMatching(/\S/), minimalValidExample: { prompt } }
      });
    } finally {
      outbound.mockRestore();
    }
  });

  it.each([
    { prompt: "x".repeat(4001) }, { prompt: "XLOOKUP({SKU},A,B)" },
    { prompt: "Multiply {Deal Value by {Win Probability}" },
    { prompt: "Parse currency strings €1.234,56" }, { prompt: "SWITCH({Stage},1,2)" },
  ].map(value => JSON.stringify(value)))("rejects invalid input #%#", async body => {
    const response = await call("/api/v1/compile", {}, body);
    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({ code: -32602, repairHint: { recommendedAction: expect.any(String) } });
  });
  it("bounds the request before parsing", async () => {
    expect((await call("/api/v1/compile", {}, "a".repeat(262145))).status).toBe(413);
  });
});
