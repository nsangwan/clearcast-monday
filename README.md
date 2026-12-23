# ClearCast for monday.com

**AI-Compiled, Dry-Run-Verified Cross-Board Formula & Rollup Automation Plumber on Cloudflare Workers + SQLite Durable Objects**

Live Production Endpoint: `https://clearcast.pistacks.com`

## Why ClearCast Exists

monday.com's native Formula column runs only inside the user's browser tab — it **cannot write real column values, trigger downstream automations, or conditionally aggregate multi-currency subitems and connected boards**. Legacy formula casters force operations teams to hand-author brittle PHP/Excel formula strings with zero dry-run preview and silent breakage whenever a board admin renames a column.

ClearCast replaces string-eval formulas with a **2027 Verified Deterministic AST Pipeline**:

1. **Safe Deterministic Formula & Rollup AST Engine (`src/ast/` — Zero `eval()` / Zero `new Function()`):**
   - **Arithmetic & Guards:** `ADD`, `SUB`, `MUL`, `DIV` (mandatory `onDivideByZero` guard), `PCT`, `ROUND`, `MIN`, `MAX`, `CLAMP`.
   - **Filtered Subitem & Connected-Board Rollups:** `SUM_WHERE`, `AVG_WHERE`, `COUNT_WHERE`, `ANY_WHERE`, `ALL_WHERE` with built-in multi-currency rate maps (`EUR`, `GBP`, `USD`, etc.).
   - **Business-Day SLA Math:** `BUSINESS_DAYS_BETWEEN`, `ADD_BUSINESS_DAYS`, `DAYS_UNTIL`, `FORMAT_ISO_DATE` (skipping weekends and configured board holidays).
   - **String & ID Hygiene:** `CONCAT`, `TRIM`, `UPPER`, `LOWER`, `REGEX_EXTRACT` (bounded ReDoS-safe pattern validator), `COALESCE`.
   - **Multi-Column Conditional Mutations:** `SET_COLUMN` and `IF_ELSE` branches writing real numeric, status, date, and text columns via Monday's `change_multiple_column_values` GraphQL mutation.
2. **AI Compiler + 3-Turn Verifier Self-Repair + 10-Item Dry-Run Diff (`src/compiler/`):**
   - Compiles plain English (via Cloudflare Workers AI `@cf/meta/llama-3.3-70b-instruct-fp8-fast` with a schema-adaptive deterministic natural-language compiler fallback).
   - Statically verifies every parent, subitem, and connected-board column ID, output column type, allowed status label, zero-division guard, and regex pattern — self-repairing invalid drafts in up to **3 hidden verifier turns**.
   - Renders an exact **10-Item Before → After Column Diff Table** and edge-case warnings before activation.
3. **Zero-Token `<5ms` Webhook Runtime & Self-Healing Schema Drift (`src/runtime/`):**
   - Per-board SQLite Durable Object (`FormulaBoardDO`) executes activated AST recipes on incoming `POST /api/webhooks/monday` webhooks in **`<5ms` with 0 LLM tokens burned**.
   - Supports Monday webhook `challenge` handshakes and constant-time Web Crypto HS256 `Authorization` JWT verification.
   - **Self-Healing Schema Drift Detector:** Automatically pauses affected recipes when a board admin renames or replaces a column, proposes a verified 1-click column remap diff, and alerts the board owner.

## Routes

| Route | Purpose |
| --- | --- |
| `GET /` | Interactive Formula Studio, 10-Item Dry-Run Verifier & Architecture Comparison |
| `GET /board-view` | Embedded monday.com Board View (`monday-sdk-js` iframe context + standalone sandbox) |
| `GET /how-to-use` | Setup Guide & Safe AST Operator Reference |
| `GET /privacy` | GDPR & CCPA Privacy Policy |
| `GET /terms` | Terms of Service |
| `GET /support` | Live Health Diagnostics & Troubleshooting |
| `GET /monday-app-manifest.json` | monday.com Marketplace App Manifest |
| `POST /api/v1/compile` | Compile plain English / steering prompt + 3-turn verifier + 10-item dry-run diff |
| `POST /api/v1/recipes` | Activate verified AST recipe in `FormulaBoardDO` SQLite |
| `POST /api/webhooks/monday` | Monday webhook `challenge` handshake + JWT check + `<5ms` zero-token AST execution |

## Local Development & Verification

```bash
npm install
npx wrangler types src/worker-configuration.d.ts
npm test
npm run build
```


### Board access

Anonymous clients can read and compile against `monday-portfolio-2027`. Studio
uses a partitioned, HttpOnly session cookie for isolated demo boards, including
schema changes and recipe activation. A board ID in a URL never selects tenant
storage on its own. Existing stored boards remain in place.

For tenant board APIs, a trusted integration must first verify board membership
and issue a short-lived HS256 grant using MONDAY_SIGNING_SECRET with
`aud=clearcast-board`, an exact string `boardId`, and Unix expiry `exp`.
Send this JWT as `X-ClearCast-Board-JWT`. There is no public grant issuer.
The separate Authorization bearer receipt only selects the quota tier.
Signed monday events continue to use the original board storage.

Compile returns a ClearCast recipe AST for the runtime. It does not generate
pasteable Formula Column text. Use a top-level prompt of 4–4000 characters.
Normalize currency text into numbers and currency codes first.
