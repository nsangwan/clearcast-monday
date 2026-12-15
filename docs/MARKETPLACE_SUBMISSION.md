# monday.com Marketplace WorkForm Submission Pack

Ready-to-paste Developer Center & Marketplace WorkForm submission answers for **ClearCast — AI-Verified Cross-Board Formula & Rollup Automations** (PiStack).

---

## 1. Core App Identity

- **App Name:** `ClearCast — AI-Verified Cross-Board Formula & Rollup Automations`
- **monday.com App ID:** `13051718`
- **Vendor / Publisher:** PiStack (`hello@pistacks.com`)
- **Production Base URL:** `https://clearcast.pistacks.com`
- **Monetization Model:** Native `monday.com` Marketplace Monetization (`Free: $0/mo ≤3 users`, `Team: $19/mo ≤15 users`, `Pro: $39/mo ≤50 users`, `Enterprise: $79/mo unlimited users`)

---

## 2. Short Description (`55 / 60` characters — strictly `<= 60`)

```text
AI-compiled subitem rollups & <5ms zero-token formulas.
```

- **Exact Character Count:** `55` characters (verified `<= 60` WorkForm limit).

---

## 3. Long Description (`1212` characters — within `600–1,600` range)

```text
monday.com's native Formula column calculates only inside the browser—meaning its output cannot write real column values, trigger downstream automations, filter multi-currency subitems, or compute business-day SLAs across boards. ClearCast turns plain-English calculation rules into verified, real-column monday.com automations.

• AI Formula Compiler + Static Verifier & 10-Item Dry-Run Diff: Write rules in plain English (e.g., "Sum Subitem Cost where Status is Approved, convert EUR at 1.08, write to Total Burn, and flip Budget Health to At Risk above 85% of Budget"). Included Cloudflare Workers AI compiles a typed JSON AST (zero eval(), zero monday.com AI credits consumed). A static verifier checks every column ID, type, status label, and mandatory onDivideByZero guard, then renders a 10-item Before -> After diff table before activation.
• <5ms Zero-Token Webhook Runtime: Activated ASTs run inside isolated per-board SQLite Durable Objects in under 5ms with zero LLM tokens burned on live webhooks and automatic idempotent loop prevention.
• Self-Healing Schema Drift Protection: If a referenced column is renamed, ClearCast pauses writes immediately and proposes a verified 1-click AST column remap.
```

- **Exact Character Count:** `1212` characters (verified within `600–1,600` range).

---

## 4. Mandatory 2026 AI Capability Disclosure

- **Includes AI capabilities?** `Yes`
- **Consumes monday.com AI credits?** `No (0 monday AI credits required — Cloudflare Workers AI compilation is included)`
- **Reviewer Architecture & Safety Explanation (paste into AI Disclosure notes):**

```text
Includes AI capabilities: YES (0 monday.com AI credits consumed).
ClearCast uses Cloudflare Workers AI (@cf/meta/llama-3.3-70b-instruct-fp8-fast) strictly at authoring or schema-drift remapping time—receiving board column schema metadata (never bulk board exports) to draft a typed ClearCastRecipeAst JSON tree. Every AI draft must pass up to 3 static schema/type/divide-by-zero verifier turns plus a 10-item deterministic Before -> After dry-run diff table approved by the user before activation. Once active, 100% of live monday.com item and subitem webhooks execute our deterministic TypeScript AST interpreter in <5ms with zero LLM calls, zero eval(), and zero external AI data transmission.
```

---

## 5. OAuth Scopes Requested & Per-Scope Justification

| OAuth Scope | Exact Least-Privilege Justification for monday.com Reviewers |
| :--- | :--- |
| `boards:read` | Read board, subitem, and connected-board column schemas plus up to 10 sample items for static AST verification and dry-run Before -> After diffing. |
| `boards:write` | Write deterministically computed numbers, dates, text, and status labels to real monday.com columns via change_multiple_column_values. |
| `webhooks:write` | Register item and subitem column-change webhooks pointing to ClearCast's HS256 JWT-verified zero-token runtime endpoint. |
| `notifications:write` | Alert board owners in monday.com if a column rename triggers ClearCast's drift_paused safety lock and 1-click remap proposal. |
| `me:read` | Verify the active monday.com user authoring, dry-running, or healing recipes inside the Embedded Board View. |

---

## 6. Required Marketplace & Compliance URLs

- **Pricing URL (Native monday.com Monetization):** `https://clearcast.pistacks.com/pricing`
- **How to Use / Setup & Reviewer Verification Guide:** `https://clearcast.pistacks.com/how-to-use`
- **Shareable Zero-Login Reviewer Demo Video / Animated Walkthrough URL:** `https://clearcast.pistacks.com/demo-video`
- **Privacy Policy URL:** `https://clearcast.pistacks.com/privacy`
- **Terms of Service URL:** `https://clearcast.pistacks.com/terms`
- **Support URL:** `https://clearcast.pistacks.com/support`
- **Support Email:** `hello@pistacks.com`
- **LLM & Crawler Discovery Endpoints:** `https://clearcast.pistacks.com/llms.txt`, `https://clearcast.pistacks.com/sitemap.xml`, `https://clearcast.pistacks.com/robots.txt`

### Feature Deployment URLs (`Feature Details > 2. Deployment > External hosting` -> Promote to `Live`)

- **Board View:** `https://clearcast.pistacks.com/board-view` — Configure under Feature Details > 2. Deployment > External hosting and promote to Live.
- **Integration Webhook:** `https://clearcast.pistacks.com/api/webhooks/monday` — Echoes monday challenge JSON immediately and verifies HS256 Authorization JWT.

---

## 7. Exact-Dimension Marketplace Graphic Assets (`docs/marketplace-assets/`)

All assets incorporate the official PiStack mark and have been verified with `PIL` and macOS `sips`:

| WorkForm Slot | Required Dimensions | Verified File Path in Repository |
| :--- | :--- | :--- |
| **App Icon** | `192 x 192` PNG | `docs/marketplace-assets/app-icon-192x192.png` |
| **App Card** | `592 x 348` PNG | `docs/marketplace-assets/app-card-592x348.png` |
| **Gallery Image 1 (Step 1: AI Compiler)** | `1920 x 960` PNG | `docs/marketplace-assets/gallery-1-compiler-1920x960.png` |
| **Gallery Image 2 (Step 2: Deterministic Verifier)** | `1920 x 960` PNG | `docs/marketplace-assets/gallery-2-verifier-1920x960.png` |
| **Gallery Image 3 (Step 3: Zero-Token Live Run)** | `1920 x 960` PNG | `docs/marketplace-assets/gallery-3-live-1920x960.png` |
