import { env } from "cloudflare:workers";
import { createExecutionContext, waitOnExecutionContext } from "cloudflare:test";
import { afterEach, expect, it, vi } from "vitest";
import worker from "../src/index";
import { captureRun } from "../src/evals";
import { VERIFIED_RECIPE_TEMPLATES } from "../src/templates/recipes";

const origin = "https://clearcast.pistacks.com";
const bindings = { ...env, OPS_EVAL_INGEST_TOKEN: "fixture" };
const feedback = (body?: string, method = "POST") => worker.fetch(
  new Request(origin + "/api/price-feedback", { method, body }), bindings, createExecutionContext()
);
afterEach(() => { vi.restoreAllMocks(); });

it("rejects unsupported methods, malformed feedback and oversized UTF-8 before forwarding", async () => {
  const post = vi.spyOn(globalThis, "fetch");
  for (const method of ["GET", "HEAD", "PUT"]) expect((await feedback(undefined, method)).status).toBe(405);
  for (const body of ["", "{", "null", "[]", "{}", '{"email":"a@b"}', '{"email":"a..b@b.com"}']) {
    expect((await feedback(body)).status).toBe(400);
  }
  expect((await feedback("é".repeat(8193))).status).toBe(413);
  expect(post).not.toHaveBeenCalled();
});

it("only confirms accepted feedback and forwards the two fields with server credentials", async () => {
  const post = vi.spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(Response.json({ ok: true }, { status: 202 }))
    .mockResolvedValueOnce(Response.json({ ok: false }))
    .mockResolvedValueOnce(new Response(null, { status: 503 }))
    .mockRejectedValueOnce(new Error());
  const fields = { email: "a@example.com", note: "less" };
  for (const status of [202, 502, 502, 502]) {
    expect((await feedback(JSON.stringify({ ...fields, app: "other", board: "private" }))).status).toBe(status);
  }
  expect(post).toHaveBeenCalledWith("https://ops.pistacks.com/v1/evals/price-feedback", expect.objectContaining({
    headers: expect.objectContaining({ Authorization: "Bearer fixture" }),
    body: JSON.stringify({ app: "clearcast-monday", ...fields })
  }));
});

const result = { verification: { valid: true }, dryRun: { itemsEvaluated: 3, itemsChanged: 2, totalCellMutations: 4 } };
const input = { prompt: "Private formula a@example.com", boardId: "secret", schema: { boardName: "hidden" } };
const request = (path = "", agent = "Mozilla/5.0", referer = origin) =>
  new Request(origin + "/api/v1/compile" + path, { headers: { "User-Agent": agent, Referer: referer } });

it("drops published prompts even with real mode, presets, automation and preview traffic", () => {
  const ctx = createExecutionContext();
  const post = vi.spyOn(globalThis, "fetch");
  for (const req of [request("?qa=1"), request("?internal=1"), request("?preview=1"), request("", "Googlebot"),
    request("", undefined, origin + "/?qa=1"), new Request("https://preview.workers.dev", { headers: { "User-Agent": "Mozilla" } })]) {
    captureRun(ctx, req, bindings, "/api/v1/compile", input, result);
  }
  for (const marker of [{ runMode: "demo" }, { presetId: "x" }, { sample: true }, { runMode: "sample" },
    ...VERIFIED_RECIPE_TEMPLATES.map(t => ({ prompt: t.plainEnglishPrompt, runMode: "real" }))]) {
    captureRun(ctx, request(), bindings, "/api/v1/compile", { ...input, ...marker }, result);
  }
  expect(post).not.toHaveBeenCalled();
});

it("queues only bounded structural metrics and absorbs ingest failures", async () => {
  const ctx = createExecutionContext();
  const post = vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error());
  captureRun(ctx, request(), bindings, "/api/v1/compile", input, result);
  await waitOnExecutionContext(ctx);
  expect(post).toHaveBeenCalledWith("https://ops.pistacks.com/v1/evals/real-runs", expect.objectContaining({
    headers: expect.objectContaining({ Authorization: "Bearer fixture" })
  }));
  const body = String(post.mock.calls[0]![1]?.body);
  expect(body.length).toBeLessThan(65536);
  expect(JSON.parse(body)).toEqual({
    app: "clearcast-monday", route: "/api/v1/compile", runId: expect.any(String),
    inputPayload: { customSchema: true, customItems: false, refinement: false },
    outputPayload: { verified: true, ...result.dryRun }
  });
});
