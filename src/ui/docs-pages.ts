import { feedbackScript, retentionNotice } from "./feedback";
import { CLEARCAST_BASE_URL, renderDemoVideoBodyHtml, renderPricingBodyHtml, SUPPORT_EMAIL } from "./marketplace";
import { CLEARCAST_STYLES, escapeHtml } from "./styles";
import { renderFooter, renderNavHeader } from "./studio-page";

function wrapProseDocument(args: {
  title: string;
  activePath: string;
  description: string;
  bodyHtml: string;
}): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="canonical" href="${CLEARCAST_BASE_URL}${args.activePath}">
  <title>${escapeHtml(args.title)} — ClearCast for monday.com</title>
  <meta name="description" content="${escapeHtml(args.description)}">
  <style>${CLEARCAST_STYLES}</style>
</head>
<body>
  ${renderNavHeader(args.activePath)}
  <main class="container">
    <article class="prose-card">
      ${args.bodyHtml}
    </article>
  </main>
  ${renderFooter()}
  <script defer src="https://ops.pistacks.com/beacon.js" data-app="clearcast-monday"></script>
</body>
</html>`;
}

export function renderHowToUsePage(): string {
  return wrapProseDocument({
    title: "Setup Guide & Deterministic AST Reference",
    activePath: "/how-to-use",
    description:
      "How to install ClearCast on monday.com, compile plain-English subitem and cross-board formulas, verify 10-item diffs, and run zero-token webhooks.",
    bodyHtml: `
      <span class="pill">Setup &amp; Operator Architecture Guide</span>
      <h1>How to Use ClearCast for monday.com</h1>
      <p>ClearCast solves monday.com’s hardest automation limitation: native Formula columns calculate only inside your browser tab, so they cannot write real column values, trigger downstream automations, or conditionally roll up multi-currency subitems and connected boards.</p>

      <h2>1. Connect the Embedded Board View &amp; Webhook Recipe</h2>
      <ol>
        <li>Install <strong>ClearCast</strong> from your monday.com workspace apps menu (manifest available at <a href="/monday-app-manifest.json"><code>/monday-app-manifest.json</code></a>).</li>
        <li>Add the <strong>ClearCast Formula Compiler &amp; 10-Item Dry-Run Studio</strong> Board View (<a href="/board-view"><code>/board-view</code></a>) to any project, finance, RevOps, or SLA board.</li>
        <li>Enable the integration webhook recipe pointing to <code>POST /api/webhooks/monday</code>. ClearCast automatically completes monday.com’s JSON <code>{ "challenge": "..." }</code> handshake and verifies HS256 <code>Authorization</code> JWT signatures using Web Crypto constant-time checks.</li>
      </ol>

      <h2>2. Compile Plain English &amp; Inspect the 10-Item Dry-Run Diff</h2>
      <p>Write your business rule in plain English — or load any of our 12 verified recipes:</p>
      <pre class="code-block">Sum Subitem Cost where Status is Approved, convert EUR rows at 1.08 and GBP rows at 1.27, write to parent Total Burn, and flip Budget Health to At Risk when Total Burn exceeds 85% of Budget.</pre>
      <ul>
        <li><strong>Static Schema &amp; Type Verification:</strong> Every parent column ID, subitem column ID, connected-board column ID, output type (<code>numbers</code>, <code>status</code>, <code>date</code>, <code>text</code>), and allowed status label is verified statically before you can activate a rule.</li>
        <li><strong>Up to 3 Hidden Verifier Self-Repair Turns:</strong> If an AI draft references a column title instead of ID or misses a zero-division guard, the verifier repairs it automatically before rendering your preview.</li>
        <li><strong>10-Item Deterministic Diff Table:</strong> Inspect exact <em>Before → After</em> cell mutations and edge-case warnings (zero-budget items, 0 matching subitems, currency rate conversions) before touching live monday.com rows.</li>
      </ul>

      <h2>3. Safe Deterministic AST Operators (Zero <code>eval()</code>)</h2>
      <ul>
        <li><strong>Arithmetic &amp; Guards:</strong> <code>ADD</code>, <code>SUB</code>, <code>MUL</code>, <code>DIV</code> (mandatory <code>onDivideByZero</code> fallback), <code>PCT</code>, <code>ROUND</code>, <code>MIN</code>, <code>MAX</code>, <code>CLAMP</code>.</li>
        <li><strong>Filtered Subitem &amp; Connected-Board Aggregations:</strong> <code>SUM_WHERE</code>, <code>AVG_WHERE</code>, <code>COUNT_WHERE</code>, <code>ANY_WHERE</code>, <code>ALL_WHERE</code> with multi-currency conversion maps.</li>
        <li><strong>Business-Day SLA Math:</strong> <code>BUSINESS_DAYS_BETWEEN</code>, <code>ADD_BUSINESS_DAYS</code>, <code>DAYS_UNTIL</code>, <code>FORMAT_ISO_DATE</code> (skipping weekends and configured board holidays).</li>
        <li><strong>String &amp; ID Hygiene:</strong> <code>CONCAT</code>, <code>TRIM</code>, <code>UPPER</code>, <code>LOWER</code>, <code>REGEX_EXTRACT</code> (ReDoS-checked bounded regexes), <code>COALESCE</code>.</li>
        <li><strong>Multi-Column Conditional Mutations:</strong> <code>SET_COLUMN</code> and <code>IF_ELSE</code> blocks updating numeric columns and flipping status labels atomically via Monday’s <code>change_multiple_column_values</code> GraphQL mutation.</li>
      </ul>

      <h2>4. Zero-Token &lt;5ms Webhook Runtime &amp; Self-Healing Schema Drift</h2>
      <p>Once activated, your compiled JSON AST lives in an isolated per-board SQLite Durable Object (<code>FormulaBoardDO</code>). Incoming webhooks execute pure deterministic TypeScript in under 5 milliseconds with <strong>zero LLM tokens burned</strong>. If a board admin later renames or replaces a referenced column, ClearCast immediately pauses writes to protect your data, proposes a verified 1-click AST column remap, and alerts the board owner.</p>

      <h2>5. Reviewer Verification Checklist &amp; Support Contact</h2>
      <ul>
        <li><strong>What Each Feature Is, What Happens on Use &amp; Why It Matters:</strong> The <em>Plain-English Compiler</em> drafts a zero-<code>eval()</code> typed AST using included Cloudflare Workers AI (0 monday AI credits); the <em>Static Verifier &amp; 10-Item Dry-Run Diff</em> verifies column IDs, status labels, and mandatory <code>onDivideByZero</code> guards across 10 rows so broken formulas can never corrupt live boards; the <em>Zero-Token Webhook Engine</em> writes real monday.com columns in &lt;5ms so downstream native automations fire reliably.</li>
        <li><strong>Zero-Login Animated Walkthrough:</strong> Open <a href="/demo-video"><code>/demo-video</code></a> for an instant self-playing 3-step visual demo.</li>
        <li><strong>Reviewer &amp; Customer Support Email:</strong> <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a> (PiStack Engineering).</li>
      </ul>
    `
  });
}

export function renderPrivacyPage(): string {
  return wrapProseDocument({
    title: "Privacy Policy",
    activePath: "/privacy",
    description:
      "ClearCast for monday.com GDPR & CCPA Privacy Policy covering zero-token deterministic webhook execution, data minimization, and per-board Durable Object isolation.",
    bodyHtml: `
      <span class="pill pill-success">Effective Date: December 12, 2026</span>
      <h1>Privacy Policy — ClearCast for monday.com</h1>
      <p>${retentionNotice}</p>
      <p>ClearCast Systems (“ClearCast”, “we”, “our”) builds deterministic formula and cross-board rollup automation infrastructure for monday.com workspaces. This Privacy Policy explains exactly what data ClearCast accesses, how it is isolated, and why live webhook executions never send your item rows to third-party AI providers.</p>

      <h2>1. Data Accessed via monday.com Scopes</h2>
      <ul>
        <li><strong>Board Schema Metadata (<code>boards:read</code>):</strong> Column IDs, column titles, column types, and configured status labels required to verify formula ASTs statically.</li>
        <li><strong>Dry-Run &amp; Webhook Item Values (<code>boards:read</code>, <code>boards:write</code>):</strong> Up to 10 sample items during interactive dry-run verification, and the specific item/subitem payload delivered during live webhook execution to compute target column mutations.</li>
        <li><strong>Webhook Subscriptions &amp; Drift Alerts (<code>webhooks:write</code>, <code>notifications:write</code>):</strong> Registering item/subitem change listeners and notifying board owners if a renamed column triggers self-healing drift protection.</li>
      </ul>

      <h2>2. Zero-LLM-Token Live Webhook Architecture</h2>
      <p>AI compilation (via Cloudflare Workers AI on Cloudflare’s edge network) runs <strong>only</strong> when an authorized user compiles a new plain-English formula or requests a self-healing schema drift remap — and receives column schema metadata, not bulk board exports. Once activated, 100% of live monday.com item and subitem webhooks execute our deterministic typed JSON AST interpreter with <strong>zero LLM calls and zero external data sharing</strong>.</p>

      <h2>3. Per-Board Storage Isolation &amp; Retention</h2>
      <p>Compiled recipe ASTs, recent execution ledger metrics, and schema drift alerts are isolated per monday.com board inside dedicated Cloudflare SQLite Durable Objects encrypted at rest and in transit (TLS 1.3). Uninstalling ClearCast or deleting recipes permanently purges the associated board recipes and execution ledger within 24 hours.</p>

      <h2>4. GDPR, CCPA &amp; Security Contact</h2>
      <p>Workspace administrators may request data export or immediate Durable Object state deletion at any time via <a href="/support">ClearCast Support</a> or directly by emailing <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a>.</p>
    `
  });
}

export function renderTermsPage(): string {
  return wrapProseDocument({
    title: "Terms of Service",
    activePath: "/terms",
    description:
      "Terms of Service governing use of ClearCast for monday.com deterministic formula compilation and webhook automation.",
    bodyHtml: `
      <span class="pill">Last Updated: December 12, 2026</span>
      <h1>Terms of Service — ClearCast for monday.com</h1>
      <p>These Terms of Service (“Terms”) govern access to and use of <strong>ClearCast for monday.com</strong> (“Service”) by monday.com workspace administrators and authorized board members (“Customer”).</p>

      <h2>1. Deterministic Verification &amp; Customer Confirmation</h2>
      <p>ClearCast provides a 10-item deterministic <em>Before → After</em> dry-run diff table and edge-case warnings prior to activating any recipe. Customer is responsible for reviewing the dry-run preview before activating automated column writes on production monday.com boards.</p>

      <h2>2. Execution Safety, Loop Prevention &amp; Rate Quotas</h2>
      <ul>
        <li>ClearCast executes only typed JSON AST nodes (no arbitrary JavaScript, <code>eval()</code>, or shell code).</li>
        <li>Monthly AI compilation quotas apply solely to natural-language compilation and schema-drift remapping; deterministic webhook executions consume zero AI tokens and remain active regardless of AI compile quota usage.</li>
        <li>If a board schema change invalidates a column ID referenced by an active recipe, ClearCast automatically transitions that recipe to <code>drift_paused</code> until an authorized user approves the verified remap.</li>
      </ul>

      <h2>3. Availability, Liability, Native Billing &amp; Termination</h2>
      <p>ClearCast is billed natively through monday.com Marketplace monetization (Free $0/mo &le;3 users, Team $19/mo &le;15 users, Pro $39/mo &le;50 users, Enterprise $79/mo unlimited users) and runs globally on Cloudflare Workers and SQLite Durable Objects targeting 99.95% webhook availability. Either party may terminate service at any time by uninstalling the app from the monday.com workspace. Contact: <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a>.</p>
    `
  });
}

export function renderSupportPage(): string {
  return wrapProseDocument({
    title: "Support, SLA & Webhook Diagnostics",
    activePath: "/support",
    description:
      "Support portal, troubleshooting checklist, and live health endpoint verification for ClearCast for monday.com.",
    bodyHtml: `
      <span class="pill pill-success">Operational Status: All Cloudflare Edge Regions Healthy</span>
      <h1>Support &amp; Troubleshooting — ClearCast for monday.com</h1>
      <p>Need assistance verifying a multi-currency rollup, configuring monday.com webhook signing secrets, or resolving a schema drift alert? Use the live diagnostic endpoints and checklist below.</p>

      <h2>1. Live Diagnostic &amp; Manifest Endpoints</h2>
      <ul>
        <li><a href="/api/health"><code>GET /api/health</code> — Check Worker, Workers AI binding, and SQLite Durable Object readiness JSON</a></li>
        <li><a href="/api/v1/templates"><code>GET /api/v1/templates</code> — Inspect all 12 verified monday.com AST recipe JSON definitions</a></li>
        <li><a href="/monday-app-manifest.json"><code>GET /monday-app-manifest.json</code> — Download monday.com Marketplace App Manifest</a></li>
      </ul>

      <h2>2. Common Troubleshooting Solutions</h2>
      <ul>
        <li><strong>Webhook registration challenge failed:</strong> Verify your monday.com integration points to <code>POST /api/webhooks/monday</code> over HTTPS. ClearCast echoes <code>{"challenge":"..."}</code> with HTTP 200 JSON in under 2ms.</li>
        <li><strong>Recipe marked <code>drift_paused</code>:</strong> A board admin renamed, replaced, or removed a referenced column or status label. Open <a href="/board-view">ClearCast Board View</a> → Tab 3 (<em>Active Webhooks &amp; Self-Healing Schema Drift</em>) and click <em>Accept Verified Column Remap &amp; Resume Webhook Automation</em>.</li>
        <li><strong>Zero-budget items showing 0% instead of #DIV/0!:</strong> Every ClearCast <code>DIV</code> and <code>PCT</code> AST node carries an explicit <code>onDivideByZero</code> numeric fallback so empty or $0 rows never break downstream monday automations.</li>
      </ul>

      <h2>3. Priority Support SLA</h2>
      <p>Enterprise and Pro monday.com workspaces receive &lt;4 business-hour engineering response for schema verification or webhook signing inquiries via <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a>.</p>
    `
  });
}

export function renderPricingPage(): string {
  return wrapProseDocument({
    title: "Native monday.com Pricing",
    activePath: "/pricing",
    description:
      "ClearCast native monday.com Marketplace seat-tier pricing ($0 Free, $19 Team, $39 Pro, $79 Enterprise) with zero external checkout links and zero-token live webhooks.",
    bodyHtml: renderPricingBodyHtml() + feedbackScript
  });
}

export function renderDemoVideoPage(): string {
  return wrapProseDocument({
    title: "3-Step Animated Product Walkthrough",
    activePath: "/demo-video",
    description:
      "Zero-login self-playing 3-step visual walkthrough of ClearCast's plain-English formula compiler, 10-item deterministic Before -> After diff table, and <5ms zero-token monday.com webhooks.",
    bodyHtml: renderDemoVideoBodyHtml()
  });
}
