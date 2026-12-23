function base64UrlEncodeBytes(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]!);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlDecodeToString(input: string): string {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (padded.length % 4)) % 4;
  return atob(padded + "=".repeat(padLen));
}

async function computeHmacSha256Base64Url(
  message: string,
  secret: string
): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sigBuffer = await crypto.subtle.sign("HMAC", key, encoder.encode(message));
  return base64UrlEncodeBytes(new Uint8Array(sigBuffer));
}

async function timingSafeStringEqual(a: string, b: string): Promise<boolean> {
  const encoder = new TextEncoder();
  const [hashA, hashB] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(a)),
    crypto.subtle.digest("SHA-256", encoder.encode(b))
  ]);
  return crypto.subtle.timingSafeEqual(hashA, hashB);
}

export interface MondayJwtVerificationResult {
  authenticated: boolean;
  mode: "verified_jwt" | "unsigned_sandbox" | "rejected";
  reason?: string;
  claims?: Record<string, unknown>;
}

/**
 * Verifies Monday.com webhook Authorization JWT header (HS256 signed with MONDAY_SIGNING_SECRET)
 * using constant-time Web Crypto comparison.
 * When no signing secret is configured, runs in unsigned_sandbox mode unless a malformed Bearer token is forced.
 */
export async function verifyMondayWebhookAuth(
  authorizationHeader: string | null,
  signingSecret?: string
): Promise<MondayJwtVerificationResult> {
  if (!signingSecret || signingSecret.trim() === "") {
    return {
      authenticated: true,
      mode: "unsigned_sandbox"
    };
  }

  if (!authorizationHeader || authorizationHeader.trim() === "") {
    return {
      authenticated: false,
      mode: "rejected",
      reason: "Missing Authorization JWT header required by MONDAY_SIGNING_SECRET."
    };
  }

  const token = authorizationHeader.replace(/^Bearer\s+/i, "").trim();
  const parts = token.split(".");
  if (parts.length !== 3) {
    return {
      authenticated: false,
      mode: "rejected",
      reason: "Malformed JWT structure in Authorization header."
    };
  }

  const [headerB64, payloadB64, signatureB64] = parts as [string, string, string];

  let headerObj: { alg?: string };
  let claimsObj: Record<string, unknown>;
  try {
    headerObj = JSON.parse(base64UrlDecodeToString(headerB64)) as { alg?: string };
    claimsObj = JSON.parse(base64UrlDecodeToString(payloadB64)) as Record<string, unknown>;
  } catch {
    return {
      authenticated: false,
      mode: "rejected",
      reason: "Unable to decode JWT header or payload JSON."
    };
  }

  if (!headerObj || !claimsObj || headerObj.alg !== "HS256") {
    return {
      authenticated: false,
      mode: "rejected",
      reason: `Unsupported JWT algorithm "${String(headerObj?.alg)}" (expected HS256).`
    };
  }

  const expectedSig = await computeHmacSha256Base64Url(
    `${headerB64}.${payloadB64}`,
    signingSecret
  );
  const sigMatches = await timingSafeStringEqual(signatureB64, expectedSig);
  if (!sigMatches) {
    return {
      authenticated: false,
      mode: "rejected",
      reason: "JWT signature verification failed."
    };
  }

  if (typeof claimsObj.exp === "number") {
    const nowSec = Math.floor(Date.now() / 1000);
    if (claimsObj.exp < nowSec) {
      return {
        authenticated: false,
        mode: "rejected",
        reason: "Monday webhook JWT has expired."
      };
    }
  }

  return {
    authenticated: true,
    mode: "verified_jwt",
    claims: claimsObj
  };
}

/**
 * Helper to create valid HS256 Monday webhook JWTs for automated integration testing.
 */
export async function createMondayWebhookJwt(
  claims: Record<string, unknown>,
  signingSecret: string
): Promise<string> {
  const encoder = new TextEncoder();
  const headerB64 = base64UrlEncodeBytes(
    encoder.encode(JSON.stringify({ alg: "HS256", typ: "JWT" }))
  );
  const payloadB64 = base64UrlEncodeBytes(encoder.encode(JSON.stringify(claims)));
  const sigB64 = await computeHmacSha256Base64Url(
    `${headerB64}.${payloadB64}`,
    signingSecret
  );
  return `${headerB64}.${payloadB64}.${sigB64}`;
}
