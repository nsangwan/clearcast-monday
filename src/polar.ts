import { DurableObject } from "cloudflare:workers";
import { sendCheckoutPaid } from "./opsTelemetry";

const limit = 256 * 1024;
const utf8 = new TextEncoder();

async function readBody(request: Request) {
  if (Number(request.headers.get("content-length")) > limit) return null;
  const reader = request.body?.getReader();
  if (!reader) return new Uint8Array();
  const bytes = new Uint8Array(limit);
  let offset = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) return bytes.subarray(0, offset);
    if (offset + value.byteLength > limit) {
      void reader.cancel().catch(() => {});
      return null;
    }
    bytes.set(value, offset);
    offset += value.byteLength;
  }
}

function decode(value: string) {
  return Uint8Array.from(atob(value), c => c.charCodeAt(0));
}

async function authenticate(headers: Headers, body: Uint8Array, secret?: string) {
  const id = headers.get("webhook-id");
  const time = headers.get("webhook-timestamp");
  const signatures = headers.get("webhook-signature");
  if (!secret?.trim() || !id || !/^[\w-]{1,200}$/.test(id) || !signatures ||
      !time || !/^\d{10}$/.test(time) || Math.abs(Math.floor(Date.now() / 1000) - Number(time)) > 300) {
    return null;
  }
  const prefix = utf8.encode(`${id}.${time}.`);
  const signed = new Uint8Array(prefix.length + body.length);
  signed.set(prefix);
  signed.set(body, prefix.length);
  try {
    const raw = secret.startsWith("whsec_") ? decode(secret.slice(6)) : utf8.encode(secret);
    const key = await crypto.subtle.importKey("raw", raw, { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
    for (const token of signatures.split(/\s+/)) {
      if (!/^v1,[A-Za-z0-9+/]{43}=$/.test(token)) continue;
      const signature = token.slice(3);
      if (btoa(atob(signature)) !== signature) continue;
      if (await crypto.subtle.verify("HMAC", key, decode(signature), signed)) return { id };
    }
  } catch {
    // Malformed key material is an authentication failure.
  }
  return null;
}

type Change = {
  key: string;
  delivery: string;
  timestamp: number;
  tier: "pro" | "enterprise" | "free";
  customerId?: string;
  workspaceId?: string;
  expiresAt?: number;
  orderId?: string;
  orderCreatedAt?: number;
  reason: string;
};

type Payment = { orderId: string; tier: "pro" | "enterprise"; attempts: number };

export class PolarBilling extends DurableObject<Env> {
  async tier() {
    const current = await this.ctx.storage.get<Change>("current");
    if (!current || (current.expiresAt && current.expiresAt <= Date.now())) return "free";
    return current.tier;
  }

  async apply(change: Change) {
    // KV is eventually consistent. Keep ordering and deduplication in the same
    // object for a subscription and all its orders, including refunds.
    return this.ctx.blockConcurrencyWhile(async () => {
      const storage = this.ctx.storage;
      const receipt = "seen:" + change.delivery;
      const prior = await storage.get<Change>("current");
      if (await storage.get(receipt)) {
        if (prior && await storage.get("unpublished")) {
          await this.env.POLAR_ENTITLEMENTS.put(change.key, JSON.stringify(prior));
          await storage.delete("unpublished");
        }
        return "duplicate";
      }
      const refund = change.reason === "order.refunded";
      const revoked = change.reason === "subscription.revoked";
      const stale = prior && prior.timestamp > change.timestamp;
      const differentOrder = prior?.orderId && prior.orderId !== change.orderId;
      if (prior?.reason === "subscription.revoked" ||
          (change.orderId && await storage.get("refunded:" + change.orderId))) return "ignored";

      // A later refund for an older billing period must not cancel a renewal.
      // Remember the order even when its refund doesn't change the current tier.
      const olderOrder = differentOrder && prior.orderCreatedAt && change.orderCreatedAt &&
        change.orderCreatedAt < prior.orderCreatedAt;
      if (change.orderId && (olderOrder || (refund && differentOrder && stale))) {
        if (refund) await storage.put("refunded:" + change.orderId, true);
        return "ignored";
      }

      // Terminal revocation and a refund of the current payment take precedence
      // over intervening subscription updates, regardless of delivery order.
      if (!revoked && !refund) {
        if (stale || (prior?.timestamp === change.timestamp && prior.tier === "free")) return "ignored";
        if (prior?.reason === "order.refunded" &&
            (change.reason !== "order.paid" || !differentOrder)) return "ignored";
        if (prior?.tier === "free" && change.orderId &&
            (change.reason === "order.created" || !differentOrder)) return "ignored";
      }
      // An order event carries payment state, not the cancellation schedule.
      const next = {
        ...change,
        timestamp: Math.max(change.timestamp, prior?.timestamp ?? 0),
        orderId: change.orderId ?? prior?.orderId,
        orderCreatedAt: change.orderCreatedAt ?? (differentOrder && change.orderId ? undefined : prior?.orderCreatedAt),
        expiresAt: change.orderId && change.tier !== "free" && prior?.tier !== "free"
          ? prior?.expiresAt : change.expiresAt,
        customerId: change.customerId ?? prior?.customerId,
        workspaceId: change.workspaceId ?? prior?.workspaceId
      };
      if (next.expiresAt) await storage.setAlarm(next.expiresAt);
      await storage.put({
        current: next, unpublished: true, [receipt]: true,
        ...(refund ? { ["refunded:" + change.orderId]: true } : {})
      });
      await this.env.POLAR_ENTITLEMENTS.put(change.key, JSON.stringify(next));
      await storage.delete("unpublished");
      return next.tier !== "free" && (!prior || prior.tier === "free") ? "activated" : "updated";
    });
  }

  // Dedicated per-order objects keep retries separate from subscription expiry.
  async enqueuePayment(orderId: string, tier: Payment["tier"]) {
    await this.ctx.storage.transaction(async tx => {
      if (await tx.get("payment")) return;
      await tx.put<Payment>("payment", { orderId, tier, attempts: 0 });
      await tx.setAlarm(Date.now() + 5000);
    });
  }

  async alarm() {
    const storage = this.ctx.storage;
    const payment = await storage.get<Payment | "sent">("payment");
    if (payment === "sent") return;
    if (payment) {
      // Arm the next attempt before network I/O, including for interrupted sends.
      await storage.transaction(async tx => {
        const delay = Math.min(3600, 30 * 2 ** Math.min(payment.attempts, 7));
        await tx.setAlarm(Date.now() + delay * 1000);
        await tx.put("payment", { ...payment, attempts: payment.attempts + 1 });
      });
      if (await sendCheckoutPaid(payment.orderId, payment.tier)) {
        await storage.transaction(async tx => {
          await tx.put("payment", "sent");
          await tx.deleteAlarm();
        });
      }
      return;
    }

    await this.ctx.blockConcurrencyWhile(async () => {
      const current = await this.ctx.storage.get<Change>("current");
      if (!current?.expiresAt || current.expiresAt > Date.now()) return;
      const expired: Change = {
        ...current, timestamp: Math.max(current.timestamp, current.expiresAt), tier: "free", reason: "expired"
      };
      await this.env.POLAR_ENTITLEMENTS.put(current.key, JSON.stringify(expired));
      await this.ctx.storage.put("current", expired);
    });
  }
}

function fields(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" ? value as Record<string, unknown> : {};
}

function identifier(value: unknown) {
  return typeof value === "string" && /^[\w-]{1,128}$/.test(value) ? value : undefined;
}

function date(value: unknown) {
  return typeof value === "string" ? Date.parse(value) : NaN;
}

export async function handlePolar(request: Request, env: Env & { POLAR_WEBHOOK_SECRET?: string }) {
  if (request.method !== "POST") return new Response(null, { status: 405, headers: { Allow: "POST" } });
  const body = await readBody(request);
  if (!body) return new Response(null, { status: 413 });
  const auth = await authenticate(request.headers, body, env.POLAR_WEBHOOK_SECRET);
  if (!auth) return new Response(null, { status: 401 });

  let event;
  try {
    event = fields(JSON.parse(new TextDecoder("utf-8", { fatal: true, ignoreBOM: false }).decode(body)));
  } catch {
    return new Response(null, { status: 400 });
  }
  const type = event.type;
  const data = fields(event.data);
  const nestedProduct = fields(data.product).id;
  const product = identifier(data.product_id ?? nestedProduct);
  if (nestedProduct !== undefined && nestedProduct !== product) {
    return Response.json({ result: "ignored" });
  }
  const tier = product && product === env.POLAR_PRODUCT_PRO_ID ? "pro"
    : product && product === env.POLAR_PRODUCT_ENTERPRISE_ID ? "enterprise" : null;
  const ignored = () => Response.json({ result: "ignored" });
  if (!tier) return ignored();

  let active = false;
  let expiresAt: number | undefined;
  switch (type) {
    case "order.created":
      if (data.paid !== true && data.status !== "paid") return ignored();
      // Fall through to reject contradictory payment state.
    case "order.paid":
      if (data.paid === false || (data.status && data.status !== "paid")) return ignored();
      active = true;
      break;
    case "subscription.active":
    case "subscription.created":
    case "subscription.updated":
    case "subscription.canceled": {
      if (type === "subscription.created" && data.status !== "active" && data.status !== "trialing") {
        return ignored();
      }
      if (data.ended_at) break;
      const end = date(data.ends_at ?? data.current_period_end);
      if (data.cancel_at_period_end === true) {
        active = end > Date.now() && !data.ended_at &&
          (data.status === "active" || data.status === "trialing" || !data.status);
        if (active) expiresAt = end;
        break;
      }
      active = type !== "subscription.canceled" &&
        (data.status === "active" || data.status === "trialing" ||
          (type === "subscription.active" && !data.status));
      break;
    }
    case "subscription.revoked":
    case "order.refunded":
      break;
    default:
      return ignored();
  }

  const resourceId = identifier(data.id);
  if (!resourceId) return new Response(null, { status: 400 });
  const subscription = type.startsWith("subscription.") ? resourceId : data.subscription_id ?? fields(data.subscription).id;
  if (type.startsWith("order.") && fields(data.subscription).id !== undefined &&
      fields(data.subscription).id !== subscription) return new Response(null, { status: 400 });
  const id = identifier(subscription ?? resourceId);
  if (!id) return new Response(null, { status: 400 });
  const key = `entitlement:${subscription ? "subscription" : "order"}:${id}`;
  const meta = fields(data.metadata);
  const created = date(data.created_at);
  const modified = date(data.modified_at);
  const timestamp = Number.isFinite(modified) ? modified : date(event.timestamp);
  if (!Number.isFinite(timestamp)) return new Response(null, { status: 400 });
  try {
    const grant = env.POLAR_BILLING.getByName(key).apply({
      key, delivery: auth.id, reason: type, tier: active ? tier : "free", expiresAt,
      timestamp,
      orderId: type.startsWith("order.") ? resourceId : undefined,
      orderCreatedAt: type.startsWith("order.") && Number.isFinite(created) ? created : undefined,
      customerId: identifier(data.customer_id ?? fields(data.customer).id),
      workspaceId: identifier(meta.workspace_id ?? meta.monday_account_id)
    });
    const payment = active && type.startsWith("order.")
      ? env.POLAR_BILLING.getByName(`checkout_paid:${resourceId}`).enqueuePayment(resourceId, tier)
      : undefined;
    // Both writes must finish, even if one fails. Redelivery can safely repair either.
    const [entitlement, queued] = await Promise.allSettled([grant, payment]);
    if (entitlement.status === "rejected" || queued.status === "rejected") {
      return new Response(null, { status: 503 });
    }
    return Response.json({ result: entitlement.value });
  } catch {
    return new Response(null, { status: 503 });
  }
}
