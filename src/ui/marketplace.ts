import { feedbackForm } from "./feedback";
/**
 * monday.com Marketplace Native Pricing, Self-Playing HTML5/CSS Demo Walkthrough,
 * and Crawler/LLM Discovery Routes for ClearCast (App ID 13051718).
 */

export const CLEARCAST_BASE_URL = "https://clearcast.pistacks.com";
export const CLEARCAST_APP_ID = "13051718";
export const SUPPORT_EMAIL = "hello@pistacks.com";

export function renderPricingBodyHtml(): string {
  return `
    <span class="pill pill-success">100% Native monday.com Marketplace Monetization • App ID ${CLEARCAST_APP_ID}</span>
    <h1>ClearCast Pricing for monday.com Workspaces</h1>
    <p>
      ClearCast is billed exclusively through <strong>native monday.com Marketplace monetization</strong>.
      Seat tiers, upgrades, trials, and consolidated invoices are processed natively inside monday.com
      (<strong>Admin &rarr; Billing &rarr; Apps</strong>) — with zero external payment links and <strong>0 monday.com AI credits consumed</strong>.
    </p>

    <div class="banner banner-success">
      <strong>Zero-Token Live Webhook Guarantee:</strong> Every plan includes Cloudflare Workers AI formula compilation and 100% deterministic <code>&lt;5ms</code> live item/subitem webhook executions that burn <strong>0 LLM tokens</strong> at runtime.
    </div>

    <div tabindex="0" role="region" aria-labelledby="clearcast-pricing-caption" class="table-wrapper" style="margin-block:1.25rem;--label-2:'Seat Tier';--label-3:'Monthly Price';--label-4:'AI Compile Quota';--label-5:'Included Capabilities';">
      <table style="--label-2:'Seat Tier';--label-3:'Monthly Price';--label-4:'AI Compile Quota';--label-5:'Included Capabilities';">
        <caption id="clearcast-pricing-caption">Native monday.com Marketplace seat-tier pricing plans for ClearCast</caption>
        <thead>
          <tr>
            <th scope="col">monday.com Plan Tier</th>
            <th scope="col">Seat Allowance</th>
            <th scope="col">Monthly Price (USD)</th>
            <th scope="col">Included AI Compile Budget</th>
            <th scope="col">What Happens on Use &amp; Why It Matters</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Free</th>
            <td>Up to 3 users</td>
            <td><strong>$0/mo</strong></td>
            <td>50,000 compile tokens/mo (0 monday credits)</td>
            <td>Compile plain-English formulas, inspect 10-item deterministic Before &rarr; After dry-run diffs, and run real-column zero-token webhooks with mandatory divide-by-zero protection.</td>
          </tr>
          <tr>
            <th scope="row">Team</th>
            <td>Up to 15 users</td>
            <td><strong>$19/mo</strong></td>
            <td>250,000 compile tokens/mo (0 monday credits)</td>
            <td>Filtered multi-currency subitem rollups (<code>SUM_WHERE</code>, <code>AVG_WHERE</code>), business-day SLA date math skipping weekends/holidays, and loop-safe idempotent column writes.</td>
          </tr>
          <tr>
            <th scope="row">Pro</th>
            <td>Up to 50 users</td>
            <td><strong>$39/mo</strong></td>
            <td>750,000 compile tokens/mo (0 monday credits)</td>
            <td>Connected-board rollups, self-healing column-rename drift protection with 1-click verified AST remapping, and priority 8-business-hour engineering support.</td>
          </tr>
          <tr>
            <th scope="row">Enterprise</th>
            <td>Unlimited users</td>
            <td><strong>$79/mo</strong></td>
            <td>2,500,000 compile tokens/mo (0 monday credits)</td>
            <td>Unlimited users across all monday.com boards, isolated per-board SQLite Durable Object execution ledgers, and 4-business-hour priority SLA.</td>
          </tr>
        </tbody>
      </table>
    </div>

    ${feedbackForm}
    <h2>Why Teams Choose Native monday.com Billing on ClearCast</h2>
    <ul>
      <li><strong>No External Checkout Redirects:</strong> Manage seats and billing directly through your existing monday.com account administrator settings.</li>
      <li><strong>Uninterrupted Live Automations:</strong> Even if a board exhausts its monthly AI authoring quota, active webhook recipes and deterministic pattern compilation continue operating with zero interruption and zero overage charges.</li>
      <li><strong>Support &amp; Enterprise Inquiries:</strong> Email PiStack engineering at <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a>.</li>
    </ul>

    <div class="btn-row" style="margin-block-start:1.4rem;">
      <a class="btn btn-primary" href="/demo-video">Watch 3-Step Animated Product Walkthrough (Zero Login)</a>
      <a class="btn btn-secondary" href="/how-to-use">Read Reviewer Setup &amp; Verification Guide</a>
    </div>
  `;
}

export function renderDemoVideoBodyHtml(): string {
  return `
    <style>
      .cc-demo-radio { position: absolute; opacity: 0; pointer-events: none; }
      .cc-demo-controls { display: flex; flex-wrap: wrap; gap: 0.55rem; margin-block: 1rem 1.25rem; }
      .cc-demo-label {
        display: inline-flex; align-items: center; padding: 0.55rem 0.95rem;
        border-radius: 999px; border: 1.5px solid var(--border-strong);
        background: var(--surface); color: var(--text); font-size: 0.86rem; font-weight: 700; cursor: pointer;
      }
      #cc-auto:checked ~ .cc-demo-controls label[for="cc-auto"],
      #cc-s1:checked ~ .cc-demo-controls label[for="cc-s1"],
      #cc-s2:checked ~ .cc-demo-controls label[for="cc-s2"],
      #cc-s3:checked ~ .cc-demo-controls label[for="cc-s3"] {
        background: var(--accent); border-color: var(--accent); color: #fff;
      }
      .cc-viewport {
        position: relative; background: #0f172a; color: #f8fafc;
        border-radius: 14px; border: 1px solid #334155; overflow: hidden; min-block-size: 470px;
      }
      .cc-topbar {
        display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0.75rem;
        padding: 0.85rem 1.25rem; background: #020617; border-block-end: 1px solid #1e293b; font-size: 0.83rem;
      }
      .cc-track { block-size: 4px; background: #1e293b; overflow: hidden; }
      .cc-bar {
        block-size: 100%; background: linear-gradient(90deg, #0073ea, #00ca72);
        transform-origin: left center; animation: ccProg 18s linear infinite;
      }
      .cc-slide { padding: 1.45rem; display: none; }
      #cc-s1:checked ~ .cc-viewport .cc-slide--1,
      #cc-s2:checked ~ .cc-viewport .cc-slide--2,
      #cc-s3:checked ~ .cc-viewport .cc-slide--3 { display: block; }
      #cc-s1:checked ~ .cc-viewport .cc-bar,
      #cc-s2:checked ~ .cc-viewport .cc-bar,
      #cc-s3:checked ~ .cc-viewport .cc-bar { animation: none; }
      #cc-auto:checked ~ .cc-viewport .cc-slide {
        display: block; position: absolute; inset: 54px 0 0 0; opacity: 0; pointer-events: none;
      }
      #cc-auto:checked ~ .cc-viewport .cc-slide--1 { animation: ccS1 18s ease-in-out infinite; }
      #cc-auto:checked ~ .cc-viewport .cc-slide--2 { animation: ccS2 18s ease-in-out infinite; }
      #cc-auto:checked ~ .cc-viewport .cc-slide--3 { animation: ccS3 18s ease-in-out infinite; }
      @keyframes ccProg { 0% { transform: scaleX(0); } 100% { transform: scaleX(1); } }
      @keyframes ccS1 { 0%, 30% { opacity: 1; pointer-events: auto; } 33%, 100% { opacity: 0; } }
      @keyframes ccS2 { 0%, 31% { opacity: 0; } 34%, 63% { opacity: 1; pointer-events: auto; } 66%, 100% { opacity: 0; } }
      @keyframes ccS3 { 0%, 64% { opacity: 0; } 67%, 97% { opacity: 1; pointer-events: auto; } 100% { opacity: 0; } }
      @media (prefers-reduced-motion: reduce) {
        #cc-auto:checked ~ .cc-viewport .cc-slide { position: static; opacity: 1; pointer-events: auto; animation: none !important; }
        .cc-bar { animation: none !important; }
      }
      .cc-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(290px, 1fr)); gap: 1.1rem; margin-block-start: 0.85rem; }
      .cc-box { background: #1e293b; border: 1px solid #334155; border-radius: 10px; padding: 1rem; }
      .cc-box h3 { margin: 0 0 0.45rem; font-size: 0.96rem; color: #38bdf8; }
      .cc-pre { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.8rem; background: #020617; color: #a7f3d0; padding: 0.8rem; border-radius: 8px; overflow-x: auto; line-height: 1.45; }
    </style>

    <span class="pill pill-success">Zero-Login Shareable Reviewer Walkthrough • Self-Playing HTML5 / CSS Keyframe Playback</span>
    <h1>ClearCast for monday.com — 3-Step Animated Product Walkthrough</h1>
    <p>
      Watch the self-playing 18-second loop below—or click any step control to inspect how ClearCast compiles plain-English cross-board &amp; subitem formulas into verified typed ASTs, previews a 10-item Before &rarr; After diff, and executes real-column webhooks in under 5ms with zero LLM tokens burned.
    </p>

    <input class="cc-demo-radio" type="radio" name="cc-demo" id="cc-auto" checked />
    <input class="cc-demo-radio" type="radio" name="cc-demo" id="cc-s1" />
    <input class="cc-demo-radio" type="radio" name="cc-demo" id="cc-s2" />
    <input class="cc-demo-radio" type="radio" name="cc-demo" id="cc-s3" />

    <div class="cc-demo-controls" role="group" aria-label="ClearCast walkthrough step selector">
      <label class="cc-demo-label" for="cc-auto">Auto-Play 3-Step Loop (18s)</label>
      <label class="cc-demo-label" for="cc-s1">Step 1: Plain-English Formula Input</label>
      <label class="cc-demo-label" for="cc-s2">Step 2: Static Verifier &amp; 10-Item Diff</label>
      <label class="cc-demo-label" for="cc-s3">Step 3: &lt;5ms Zero-Token Webhooks &amp; Drift Heal</label>
    </div>

    <div class="cc-viewport" role="region" aria-label="Animated 3-step ClearCast product walkthrough">
      <div class="cc-topbar">
        <span><strong>ClearCast Formula Studio</strong> &bull; monday.com App ID ${CLEARCAST_APP_ID} &bull; <code>clearcast.pistacks.com</code></span>
        <span style="color:#34d399;font-weight:700;">0 monday AI Credits &bull; Zero eval() &bull; &lt;5ms Webhooks</span>
      </div>
      <div class="cc-track"><div class="cc-bar"></div></div>

      <div class="cc-slide cc-slide--1">
        <span class="pill">STEP 1 OF 3 • PLAIN-ENGLISH FORMULA &amp; ROLLUP INPUT</span>
        <h2 style="color:#fff;border:0;margin:0.55rem 0 0.2rem;padding:0;">Write Subitem, Multi-Currency &amp; SLA Rules in Plain English</h2>
        <div class="cc-grid">
          <div class="cc-box">
            <h3>Natural-Language Rule Inside monday.com Board View</h3>
            <div class="cc-pre">"Sum Subitem Cost where Status is Approved, convert EUR rows at 1.08 and GBP rows at 1.27, write to parent Total Burn, and flip Budget Health to At Risk when Total Burn exceeds 85% of Budget."</div>
          </div>
          <div class="cc-box">
            <h3>Bound monday.com Schema Metadata</h3>
            <div class="cc-pre">Parent : budget (numbers), total_burn (numbers),
         utilization_pct (numbers), budget_health (status)
Subitem: sub_cost (numbers), sub_currency (text),
         sub_status (status: Approved | Pending)</div>
          </div>
        </div>
      </div>

      <div class="cc-slide cc-slide--2">
        <span class="pill pill-warn">STEP 2 OF 3 • WORKERS AI COMPILER, STATIC VERIFIER &amp; 10-ITEM DRY-RUN DIFF</span>
        <h2 style="color:#fff;border:0;margin:0.55rem 0 0.2rem;padding:0;">Every Column ID, Status Label &amp; Divide-by-Zero Guard Verified Before Activation</h2>
        <div class="cc-grid">
          <div class="cc-box">
            <h3>Verified ClearCastRecipeAst (Zero eval())</h3>
            <div class="cc-pre">{ "op": "SUM_WHERE", "source": "subitems",
  "field": "sub_cost", "fxRates": {"EUR":1.08,"GBP":1.27},
  "where": {"field":"sub_status","cmp":"==","val":"Approved"} }
{ "op": "PCT", "num": "$total_burn", "den": "$budget",
  "onDivideByZero": 0 }</div>
          </div>
          <div class="cc-box">
            <h3>10-Item Deterministic Before &rarr; After Proof Table</h3>
            <div class="cc-pre">Atlas SSO ($50k)   : $0 (On Track)  -&gt; $44,680 (89.4% · At Risk)
EMEA Pay ($30k)    : $18k (On Track)-&gt; $25,780 (85.9% · At Risk)
SOC2 Prep ($25k)   : $12k (Healthy) -&gt; Unchanged (Loop-Safe Skip)
Zero-Budget Spike  : $0 Budget      -&gt; 0.0% Healthy (No #DIV/0!)</div>
          </div>
        </div>
      </div>

      <div class="cc-slide cc-slide--3">
        <span class="pill pill-success">STEP 3 OF 3 • &lt;5MS ZERO-TOKEN WEBHOOK RUNTIME &amp; SELF-HEALING DRIFT</span>
        <h2 style="color:#fff;border:0;margin:0.55rem 0 0.2rem;padding:0;">Writes Real monday.com Columns in &lt;5ms &amp; Auto-Heals Renamed Columns</h2>
        <div class="cc-grid">
          <div class="cc-box">
            <h3>Live Zero-Token Webhook Mutation</h3>
            <div class="cc-pre">Event  : update_subitem (item-101) • 3.1ms • 0 LLM Tokens
GraphQL: change_multiple_column_values
Payload: { "total_burn": "45680", "utilization_pct": "91.4",
           "budget_health": { "label": "At Risk" } }</div>
          </div>
          <div class="cc-box">
            <h3>Self-Healing Schema Drift Safety Lock</h3>
            <div class="cc-pre">Column Renamed: total_burn -&gt; approved_spend_usd
Safety Action : Recipe auto-set to drift_paused
Verified Heal : 1-click AST remap verified against 10 items!</div>
          </div>
        </div>
      </div>
    </div>

    <div class="btn-row" style="margin-block-start:1.35rem;">
      <a class="btn btn-primary" href="/board-view">Open Embedded Formula Studio &amp; Run 10-Item Diff</a>
      <a class="btn btn-secondary" href="/pricing">View Native monday.com Pricing</a>
    </div>
  `;
}

export function buildRobotsTxt(): string {
  return [
    "User-agent: *",
    "Allow: /",
    `Sitemap: ${CLEARCAST_BASE_URL}/sitemap.xml`,
    "",
  ].join("\n");
}

export function buildSitemapXml(): string {
  const paths = [
    "/",
    "/board-view",
    "/pricing",
    "/how-to-use",
    "/demo-video",
    "/privacy",
    "/terms",
    "/support",
    "/llms.txt",
  ];
  const urls = paths
    .map(
      (p) =>
        `  <url>\n    <loc>${CLEARCAST_BASE_URL}${p}</loc>\n    <changefreq>weekly</changefreq>\n  </url>`
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function buildLlmsTxt(): string {
  return `# ClearCast for monday.com (PiStack)

> AI-compiled, dry-run-verified cross-board formula, multi-currency subitem rollup, and business-day SLA automation engine for monday.com. Compiles plain-English calculation rules into typed zero-eval JSON ASTs that write real monday.com columns in <5ms with zero LLM tokens burned at webhook runtime.

- **monday.com App ID:** ${CLEARCAST_APP_ID}
- **Formula Studio & Sandbox:** ${CLEARCAST_BASE_URL}/
- **Embedded Board View:** ${CLEARCAST_BASE_URL}/board-view
- **Native monday.com Pricing:** ${CLEARCAST_BASE_URL}/pricing (Free $0/mo <=3 users, Team $19/mo <=15 users, Pro $39/mo <=50 users, Enterprise $79/mo unlimited users)
- **Animated 3-Step Demo Walkthrough:** ${CLEARCAST_BASE_URL}/demo-video
- **Setup & Operator Reference:** ${CLEARCAST_BASE_URL}/how-to-use
- **Privacy Policy:** ${CLEARCAST_BASE_URL}/privacy
- **Terms of Service:** ${CLEARCAST_BASE_URL}/terms
- **Support Contact:** ${SUPPORT_EMAIL}

## MCP Discovery & Stateless Streamable HTTP Endpoint
- **MCP Server Card:** ${CLEARCAST_BASE_URL}/.well-known/mcp/server-card.json (GET/HEAD, HTTP 200, JSON)
- **MCP Streamable HTTP Endpoint:** ${CLEARCAST_BASE_URL}/mcp (POST JSON-RPC 2.0: \`initialize\`, \`notifications/initialized\`, \`ping\`, \`tools/list\`, \`tools/call\`)
- **MCP Tools (Deterministic, Zero Auth):**
  - \`compile_monday_formula\`: Compiles a plain-English monday.com formula/rollup rule into a statically verified zero-eval \`ClearCastRecipeAst\` and runs a 10-item deterministic Before -> After dry-run diff with monday.com GraphQL \`change_multiple_column_values\` previews.
  - \`list_formula_templates\`: Lists verified monday.com formula & rollup templates (filterable by category or keyword) plus the default sandbox board schema.

## Standalone Direct Checkout & Wise B2B Invoicing
- **ClearCast Pro ($19/mo) Instant Card Checkout (Polar):** https://buy.polar.sh/polar_cl_5mDPNkywMomK3lsPUqN21RVQ5ebULhx8WhkTk19vQOD
- **ClearCast Enterprise ($79/mo) Instant Card Checkout (Polar):** https://buy.polar.sh/polar_cl_PzYfmLRFPnxEtzZ1aFanGx9mJZ1qOENHiWMqr4LwNaU
- **Wise B2B Invoice (USD, EUR, GBP, CAD):** ${CLEARCAST_BASE_URL}/?upgrade=wise (API intake: \`POST ${CLEARCAST_BASE_URL}/api/v1/lead\`)

## Architecture & Security Highlights
- **Cloudflare Workers AI Compiler + 3-Turn Static Verifier:** Uses \`@cf/meta/llama-3.3-70b-instruct-fp8-fast\` strictly at authoring/drift-remap time (0 monday.com AI credits consumed) and verifies every column ID, output type, status label, and mandatory \`onDivideByZero\` fallback across a 10-item Before -> After diff table.
- **Zero-Token Live Webhooks & Self-Healing Drift:** Active recipes execute pure TypeScript inside isolated per-board SQLite Durable Objects (\`FormulaBoardDO\`) in <5ms with 0 LLM calls and automatic \`drift_paused\` safety locking if columns are renamed.
`;
}
