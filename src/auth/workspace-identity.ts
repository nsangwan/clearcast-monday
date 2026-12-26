import { verifyMondayWebhookAuth } from "../runtime/monday-auth";
import { DEFAULT_SANDBOX_BOARD_ID } from "../data/sandbox-board";

export type WorkspaceAuthMode = "verified_jwt" | "demo_session" | "public_sample";

export interface WorkspaceIdentity {
  mode: WorkspaceAuthMode;
  boardId: string;
  boardStorageKey: string;
  advisorInstanceName: string | null;
  canMutate: boolean;
  grantExp?: number;
}

function readOptionalSigningSecret(env: Env): string | undefined {
  const val: unknown = Reflect.get(env, "MONDAY_SIGNING_SECRET");
  return typeof val === "string" && val.trim().length > 0 ? val.trim() : undefined;
}

export function extractSandboxSession(request: Request): string | undefined {
  return /(?:^|;\s*)__Host-cc-demo=([a-f0-9-]{36})(?:;|$)/.exec(
    request.headers.get("Cookie") ?? ""
  )?.[1];
}

async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function deriveAdvisorInstanceName(
  mode: "verified_jwt" | "demo_session",
  boardId: string,
  sessionId?: string
): Promise<string> {
  if (mode === "verified_jwt") {
    // Always board-scoped regardless of whether claims.sub is present
    const hash = await sha256Hex(`grant:${boardId}`);
    return `grant-${hash.slice(0, 24)}`;
  }
  const hash = await sha256Hex(`demo:${sessionId ?? ""}:${boardId}`);
  return `demo-${hash.slice(0, 24)}`;
}

async function hmacSign(secret: string, payload: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * Mints a short-lived (15 min) HMAC-signed advisor token for verified board grants
 * so browser WebSockets (which cannot send custom Authorization headers) authenticate cleanly.
 */
export async function mintAdvisorToken(
  env: Env,
  boardId: string,
  ttlSeconds: number = 900,
  maxExp?: number
): Promise<string | null> {
  const secret = readOptionalSigningSecret(env);
  if (!secret) return null;
  const nowSec = Math.floor(Date.now() / 1000);
  const rawExp = nowSec + ttlSeconds;
  const exp = typeof maxExp === "number" ? Math.min(rawExp, Math.floor(maxExp)) : rawExp;
  if (exp <= nowSec) return null;
  const payload = `adv.${boardId}.${exp}`;
  const sig = await hmacSign(secret, payload);
  return `${payload}.${sig}`;
}

export async function verifyAdvisorToken(
  env: Env,
  token: string,
  expectedBoardId: string
): Promise<boolean> {
  const secret = readOptionalSigningSecret(env);
  if (!secret) return false;
  const parts = token.split(".");
  if (parts.length !== 4) return false;
  const [purpose, boardId, expStr, sig] = parts;
  if (purpose !== "adv" || !boardId || !expStr || !sig || boardId !== expectedBoardId) return false;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp <= Date.now() / 1000) return false;
  const expectedSig = await hmacSign(secret, `adv.${boardId}.${expStr}`);
  return constantTimeEqual(sig, expectedSig);
}

/**
 * Authoritative workspace & conversation identity resolver.
 * Advisor query tokens (?token=) are ONLY accepted when opts.allowAdvisorToken === true
 * (exclusively on /agents/cast-advisor/:instance/* transport routes), NEVER on board APIs.
 */
export async function resolveWorkspaceIdentity(
  request: Request,
  env: Env,
  boardId: string,
  opts?: { allowAdvisorToken?: boolean }
): Promise<WorkspaceIdentity | null> {
  // 1. Explicit board-scoped JWT grant header
  const grant = request.headers.get("X-ClearCast-Board-JWT");
  if (grant !== null) {
    const auth = await verifyMondayWebhookAuth(grant, readOptionalSigningSecret(env));
    const claims = auth.claims;
    if (
      auth.mode === "verified_jwt" &&
      claims?.aud === "clearcast-board" &&
      claims.boardId === boardId &&
      typeof claims.exp === "number" &&
      claims.exp > Date.now() / 1000
    ) {
      return {
        mode: "verified_jwt",
        boardId,
        boardStorageKey: boardId,
        advisorInstanceName: await deriveAdvisorInstanceName("verified_jwt", boardId),
        canMutate: true,
        grantExp: claims.exp
      };
    }
    return null;
  }

  // 2. Short-lived HMAC-signed query token (EXCLUSIVELY for /agents/cast-advisor/* transport)
  const url = new URL(request.url);
  if (opts?.allowAdvisorToken) {
    const wsToken = url.searchParams.get("token");
    if (wsToken) {
      const valid = await verifyAdvisorToken(env, wsToken, boardId);
      if (!valid) return null;
      return {
        mode: "verified_jwt",
        boardId,
        boardStorageKey: boardId,
        advisorInstanceName: await deriveAdvisorInstanceName("verified_jwt", boardId),
        canMutate: false // Transport-only; cannot authorize destructive board APIs
      };
    }
  }

  // 3. Isolated HttpOnly demo session cookie
  const session = extractSandboxSession(request);
  if (session) {
    return {
      mode: "demo_session",
      boardId,
      boardStorageKey: `demo:${session}:${boardId}`,
      advisorInstanceName: await deriveAdvisorInstanceName("demo_session", boardId, session),
      canMutate: true
    };
  }

  // 4. Public read-only sample fallback (DEFAULT_SANDBOX_BOARD_ID only)
  if (
    boardId === DEFAULT_SANDBOX_BOARD_ID &&
    (request.method === "GET" || url.pathname === "/api/v1/compile")
  ) {
    return {
      mode: "public_sample",
      boardId,
      boardStorageKey: `sample:${boardId}`,
      advisorInstanceName: null,
      canMutate: false
    };
  }

  return null;
}
