# Polar access for the ClearCast API

Register https://clearcast.pistacks.com/api/webhooks/polar for order.created, order.paid, order.refunded, subscription.created, subscription.active, subscription.updated, subscription.canceled and subscription.revoked. Use the two product IDs in wrangler.jsonc. Set POLAR_WEBHOOK_SECRET with Wrangler secret put using the endpoint signing secret. Set POLAR_RECEIPT_SECRET separately on the Worker and in the private issuance environment using the same independent random secret of at least 32 bytes. Never reuse the webhook key.

Replay missing events from Polar. The billing Durable Object is authoritative. KV is a mirror. No custom field is needed. Optional metadata.workspace_id or metadata.monday_account_id is informational only.

## Issue access manually

Verify ownership through the purchaser's confirmed email and check the paid product and subscription in Polar. With POLAR_RECEIPT_SECRET injected privately, run the following in a secure terminal, replacing the placeholder with the subscription ID. Deliver stdout privately to the purchaser. Keep it out of logs, URLs and tickets.

```sh
node scripts/issue-receipt.mjs subscription SUBSCRIPTION_ID
```

Use `order ORDER_ID` only for a standalone order without a subscription. The bearer grants access to the current tier for that resource until revoked or expired. A new payment on that subscription can restore access. Rotating the signing key invalidates all receipts. A receipt is transferable and grants no proof of board ownership.

Send `Authorization: Bearer <receipt>` on GET /api/v1/entitlement, board requests, POST /api/v1/compile, POST /api/v1/recipes and POST /mcp. The lookup returns only tier and monthlyTokens. Anonymous API calls have a 50,000 token monthly AI ceiling per board. Polar Pro ($19) has 250,000 and Enterprise ($79) has 2,500,000. Usage is shared on each board. The request ceiling controls AI compilation and schema drift proposals. Deterministic fallback, webhook execution and MCP tools remain free. MCP reports the current tier under result._meta.
