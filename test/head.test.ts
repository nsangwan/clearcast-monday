import { env } from "cloudflare:workers";
import { createExecutionContext, waitOnExecutionContext } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import worker from "../src/index";

async function fetchRoute(path: string, method: string) {
  const ctx = createExecutionContext();
  const request = new Request(`https://clearcast-monday.example.com${path}`, { method });
  const response = await worker.fetch(request, env, ctx);
  await waitOnExecutionContext(ctx);
  return response;
}

describe("HEAD requests", () => {
  it("serves the exact IndexNow key on GET and matching headers on HEAD", async () => {
    expect(env.INDEXNOW_KEY).toMatch(/^[a-f0-9]{32}$/);
    const path = `/${env.INDEXNOW_KEY}.txt`;
    const get = await fetchRoute(path, "GET");
    const head = await fetchRoute(path, "HEAD");

    expect(get.status).toBe(200);
    expect(get.headers.get("Content-Type")).toBe("text/plain; charset=utf-8");
    expect(await get.text()).toBe(env.INDEXNOW_KEY);
    expect(head.status).toBe(200);
    expect(Object.fromEntries(head.headers)).toEqual(Object.fromEntries(get.headers));
    expect(head.body).toBeNull();
  });

  it.each([
    "/", "/board-view", "/pricing", "/monday-pricing", "/demo-video", "/how-to-use",
    "/privacy", "/terms", "/support", "/robots.txt", "/sitemap.xml", "/llms.txt",
    "/monday-app-manifest.json", "/api/health", "/api/v1/templates", "/api/v1/boards/monday-portfolio-2027"
  ])("matches GET headers and omits the body for %s", async (path) => {
    const get = await fetchRoute(path, "GET");
    const head = await fetchRoute(path, "HEAD");

    expect(get.status).toBe(200);
    expect(head.status).toBe(200);
    expect(head.headers.get("Allow")).toBe("GET, HEAD");
    if (path === "/" || path === "/board-view") {
      for (const response of [get, head]) {
        expect(response.headers.get("Set-Cookie")).toContain("__Host-cc-demo=");
        response.headers.delete("Set-Cookie");
      }
    }
    expect(Object.fromEntries(head.headers)).toEqual(Object.fromEntries(get.headers));
    expect(head.body).toBeNull();
    expect(await head.text()).toBe("");
  });

  it.each([
    ["/.well-known/mcp/server-card.json", "GET, HEAD, OPTIONS"],
    ["/mcp", "GET, HEAD, POST, OPTIONS"]
  ])("preserves route-specific Allow header on GET and HEAD for %s", async (path, expectedAllow) => {
    const get = await fetchRoute(path, "GET");
    const head = await fetchRoute(path, "HEAD");

    expect(get.status).toBe(200);
    expect(head.status).toBe(200);
    expect(head.headers.get("Allow")).toBe(expectedAllow);
    expect(Object.fromEntries(head.headers)).toEqual(Object.fromEntries(get.headers));
    expect(head.body).toBeNull();
    expect(await head.text()).toBe("");
  });

  it.each(["/missing", "/api/v1/compile"])("keeps the 404 status without a body for %s", async (path) => {
    const head = await fetchRoute(path, "HEAD");
    expect(head.status).toBe(404);
    expect(head.body).toBeNull();
  });
});
