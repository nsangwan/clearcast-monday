export const monthlyTokens = { free: 50_000, pro: 250_000, enterprise: 2_500_000 };
export type Tier = keyof typeof monthlyTokens;

// Verify before selecting any DO. A Polar resource ID alone is never a credential.
export async function receiptTier(request: Request, env: Env & { POLAR_RECEIPT_SECRET?: string }): Promise<Tier | null> {
  const secret = env.POLAR_RECEIPT_SECRET;
  const match = /^Bearer (cc1\.(subscription|order)\.([\w-]{1,128}))\.([a-f0-9]{64})$/i
    .exec(request.headers.get("Authorization") ?? "");
  if (!match || !secret || secret.trim().length < 32) return null;
  const [, message, kind, id, mac] = match;
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
  const signature = Uint8Array.from(mac!.match(/../g)!, byte => parseInt(byte, 16));
  if (!await crypto.subtle.verify("HMAC", key, signature, encoder.encode(message))) return null;
  return env.POLAR_BILLING.getByName(`entitlement:${kind}:${id}`).tier();
}
