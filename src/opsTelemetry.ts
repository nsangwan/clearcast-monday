export const OPS_INGEST_URL = "https://ops.pistacks.com/v1/ingest";
export const OPS_APP = "clearcast-monday";
export const SENTRY_DSN =
  "https://b3fd1dcd26cddf9f902c90889f5a3044@o4511750465650688.ingest.de.sentry.io/4512593907089488";

export type OpsEventPayload =
  | {
      app: string;
      kind: "error";
      route: string;
      errorName: string;
      message: string;
      stack?: string;
    }
  | {
      app: string;
      kind: "funnel";
      stage: "pageview" | "sample_run" | "real_run" | "mcp_call" | "upgrade_click" | "lead_intent";
      route: string;
      toolName?: string;
      clientInfo?: { name: string };
      ipHash?: string;
      isInternal?: boolean;
      context?: string;
    }
  | {
      app: string;
      kind: "friction";
      route: string;
      category: "verifier_fail" | "user_report" | "client_friction";
      rule: string;
      message: string;
      context?: string;
    };

export interface SentryStackFrame {
  filename: string;
  function?: string;
  lineno?: number;
  colno?: number;
  in_app?: boolean;
}

export function sanitizeOpsMessage(raw: string, maxLen = 240): string {
  return String(raw || "")
    .replace(/\b(?:Bearer\s+)[A-Za-z0-9._-]+/gi, "[redacted_key]")
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[email]")
    .replace(/\b[A-Z]{2}\d{2}[A-Z0-9]{11,30}\b/g, "[iban]")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

export function parseSentryDsn(dsn: string): { dsn: string; endpoint: string } | null {
  if (!dsn) return null;
  try {
    const u = new URL(dsn);
    const publicKey = u.username;
    const projectId = u.pathname.replace(/^\/+/, "").trim();
    if (!publicKey || !u.host || !projectId) return null;
    return {
      dsn,
      endpoint: `${u.protocol}//${u.host}/api/${projectId}/envelope/?sentry_key=${encodeURIComponent(publicKey)}&sentry_version=7`,
    };
  } catch {
    return null;
  }
}

export function parseStackFrames(stack?: string): SentryStackFrame[] {
  if (!stack) return [];
  const frames: SentryStackFrame[] = [];
  for (const rawLine of stack.split("\n")) {
    const line = rawLine.trim();
    const m1 = /^at\s+(.+?)\s+\((.+):(\d+):(\d+)\)$/.exec(line);
    if (m1 && m1[1] && m1[2]) {
      frames.push({
        function: m1[1],
        filename: m1[2],
        lineno: Number(m1[3]),
        colno: Number(m1[4]),
        in_app: !m1[2].includes("node_modules"),
      });
      continue;
    }
    const m2 = /^at\s+(.+):(\d+):(\d+)$/.exec(line);
    if (m2 && m2[1]) {
      frames.push({
        function: "<anonymous>",
        filename: m2[1],
        lineno: Number(m2[2]),
        colno: Number(m2[3]),
        in_app: !m2[1].includes("node_modules"),
      });
    }
  }
  return frames.reverse();
}

function sanitizeRequestUrl(rawUrl: string): string {
  try {
    const u = new URL(rawUrl);
    return `${u.origin}${u.pathname}`;
  } catch {
    return rawUrl.slice(0, 200);
  }
}

async function reportSentryEvent(
  event: OpsEventPayload,
  request?: Request,
  dsnOverride?: string
): Promise<void> {
  if (event.kind !== "error" && event.kind !== "friction") return;
  const parsed = parseSentryDsn(dsnOverride ?? SENTRY_DSN);
  if (!parsed) return;

  const eventId = crypto.randomUUID().replace(/-/g, "");
  const nowIso = new Date().toISOString();
  const ua = request?.headers.get("user-agent");

  const basePayload: Record<string, unknown> = {
    event_id: eventId,
    timestamp: nowIso,
    platform: "javascript",
    environment: "production",
    server_name: "clearcast.pistacks.com",
    transaction: event.route,
    sdk: { name: "pistack.workers.envelope", version: "1.0.0" },
    ...(request
      ? {
          request: {
            url: sanitizeRequestUrl(request.url),
            method: request.method,
            ...(ua ? { headers: { "User-Agent": ua } } : {}),
          },
        }
      : {}),
  };

  let sentryEvent: Record<string, unknown>;
  if (event.kind === "error") {
    const frames = parseStackFrames(event.stack);
    sentryEvent = {
      ...basePayload,
      level: "error",
      tags: {
        app: event.app,
        route: event.route,
        kind: "error",
      },
      exception: {
        values: [
          {
            type: event.errorName || "Error",
            value: event.message,
            ...(frames.length > 0 ? { stacktrace: { frames } } : {}),
          },
        ],
      },
    };
  } else {
    sentryEvent = {
      ...basePayload,
      level: "warning",
      message: {
        formatted: `[${event.app}] ${event.rule}: ${event.message}`,
      },
      fingerprint: [event.app, event.category, event.rule],
      tags: {
        app: event.app,
        rule: event.rule,
        category: event.category,
        route: event.route,
      },
      ...(event.context ? { extra: { context: event.context } } : {}),
    };
  }

  const envelopeHeader = JSON.stringify({
    event_id: eventId,
    sent_at: nowIso,
    dsn: parsed.dsn,
    sdk: { name: "pistack.workers.envelope", version: "1.0.0" },
  });
  const itemHeader = JSON.stringify({ type: "event" });
  const envelopeBody = `${envelopeHeader}\n${itemHeader}\n${JSON.stringify(sentryEvent)}`;

  await fetch(parsed.endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/x-sentry-envelope" },
    body: envelopeBody,
  }).catch(() => {});
}

export function shouldSkipOpsFetch(request?: Request): boolean {
  if (request?.headers.get("x-ops-telemetry-test") === "1") {
    return false;
  }
  if (request?.headers.get("x-vitest")) {
    return true;
  }
  const metaEnv = (import.meta as unknown as { env?: { VITEST?: unknown; MODE?: string } }).env;
  if (metaEnv?.VITEST || metaEnv?.MODE === "test") {
    return true;
  }
  const g = globalThis as Record<string, unknown>;
  if (g.__vitest_worker__ || g.__vitest_environment__) {
    return true;
  }
  const proc = (globalThis as unknown as { process?: { env?: Record<string, string | undefined> } }).process;
  if (proc?.env?.VITEST || proc?.env?.NODE_ENV === "test") {
    return true;
  }
  if (request) {
    try {
      const host = new URL(request.url).hostname.toLowerCase();
      if (
        host === "localhost" ||
        host === "127.0.0.1" ||
        host === "example.com" ||
        host.endsWith(".example") ||
        host.endsWith(".example.com") ||
        host.endsWith(".test") ||
        host.endsWith(".local")
      ) {
        return true;
      }
    } catch {
      // Ignore malformed URLs
    }
  }
  return false;
}

export async function reportOps(event: OpsEventPayload, request?: Request): Promise<void> {
  if (shouldSkipOpsFetch(request)) return;
  try {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    const privateEvent = event.kind === "funnel" && ["mcp_call", "upgrade_click"].includes(event.stage);
    const ua = privateEvent ? "ClearCast-Worker/1.0" : request?.headers.get("user-agent");
    if (ua) headers["User-Agent"] = ua;
    const ref = privateEvent ? undefined : request?.headers.get("referer");
    if (ref) headers["Referer"] = ref;

    const opsTask = fetch(OPS_INGEST_URL, {
      method: "POST",
      headers,
      body: JSON.stringify(ref ? { ...event, referrer: ref } : event),
    }).then(response => {
      if (event.kind === "funnel" && event.stage !== "lead_intent") {
        console.info("ops_ingest", event.stage, event.toolName ?? event.route, event.clientInfo?.name ?? "", response.status);
      }
    }).catch(() => {});

    const sentryTask = reportSentryEvent(event, request).catch(() => {});
    await Promise.allSettled([opsTask, sentryTask]);
  } catch {
    // Telemetry must never disrupt request handling
  }
}

export function emitOps(
  ctx: Pick<ExecutionContext, "waitUntil"> | undefined,
  request: Request | undefined,
  event: OpsEventPayload
): void {
  const promise = reportOps(event, request).catch(() => {});
  if (ctx && typeof ctx.waitUntil === "function") {
    try {
      ctx.waitUntil(promise);
    } catch {
      // Ignore synthetic test execution contexts
    }
  }
}

// Payment delivery is retried by PolarBilling. Never forward request attribution.
export async function sendCheckoutPaid(orderId: string, tier: "pro" | "enterprise", totalAmountCents: number): Promise<boolean> {
  try {
    const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(orderId));
    const digest = Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, "0")).join("");
    const response = await fetch(OPS_INGEST_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Idempotency-Key": `${OPS_APP}:checkout_paid:${digest}`
      },
      redirect: "manual",
      signal: AbortSignal.timeout(10000),
      body: JSON.stringify({
        app: OPS_APP, kind: "funnel", stage: "checkout_paid", isBot: false,
        route: "/api/webhooks/polar", context: tier, order_id: digest, paid: true, totalAmountCents
      })
    });
    return response.ok;
  } catch {
    return false;
  }
}

// Keep in sync with pistack-ops/src/hygiene.ts. This transport has no cross-request session.
const clients = new Set([
  "claude", "claude-ai", "claude-desktop", "claude-code", "claude-vscode",
  "chatgpt", "codex", "codex-mcp-client", "cursor", "vscode", "cline", "windsurf",
  "gemini-cli", "mcp-inspector", "inspector", "mcp-remote"
]);

export function mcpClient(value: unknown, request: Request): string {
  const candidate = value === undefined ? request.headers.get("user-agent")?.split("/", 1)[0] : value;
  if (typeof candidate !== "string" || candidate.length > 64) return "unknown";
  const label = candidate.trim().toLowerCase();
  return clients.has(label) ? label : "unknown";
}

const automated = /bot|spider|crawl|preview|headless|mcpclient|python|wget|curl|playwright|puppeteer|selenium|webdriver|phantomjs|lighthouse|pagespeed|monitor|scanner|axios|node-fetch|undici|httpclient|httpx|go-http|postman|scrapy|automation|prerender|prefetch|facebookexternalhit|slurp|unfurl|linkcheck/i;

export async function trackCheckout(request: Request, secret: string) {
  const h = request.headers;
  const ip = h.get("CF-Connecting-IP");
  const agent = h.get("user-agent")?.trim();
  if (h.get("sec-fetch-site") !== "same-origin") {
    console.info("checkout_skipped", "not_same_origin");
    return;
  }
  if (!secret || !ip || ip === "2a06:98c0:3600::103" || request.method !== "GET" ||
      h.get("sec-fetch-user") !== "?1" ||
      h.get("sec-fetch-mode") !== "navigate" || h.get("sec-fetch-dest") !== "document" ||
      h.has("x-pistack-internal") || h.has("x-pistack-qa") || !agent || !/^Mozilla\/5\.0\b/i.test(agent) || automated.test(agent) ||
      ["purpose", "sec-purpose", "x-purpose", "x-moz"].some(k => /prefetch|prerender|preview/i.test(h.get(k) ?? ""))) return;

  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), {name: "HMAC", hash: "SHA-256"}, false, ["sign"]);
  const digest = await crypto.subtle.sign("HMAC", key, encoder.encode(OPS_APP + ":checkout:" + ip));
  const ipHash = Array.from(new Uint8Array(digest, 0, 8), b => b.toString(16).padStart(2, "0")).join("");
  const route = new URL(request.url).pathname;
  await reportOps({ app: OPS_APP, kind: "funnel", stage: "upgrade_click", route, ipHash }, request);
}
