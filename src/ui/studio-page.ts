import { feedbackForm, feedbackScript, retentionNotice } from "./feedback";
import { CLEARCAST_BASE_URL, SUPPORT_EMAIL } from "./marketplace";
import type { BoardSchema } from "../ast/types";
import type { CheckoutConfigResponse } from "../conversion";
import { VERIFIED_RECIPE_TEMPLATES } from "../templates/recipes";
import {
  buildPostCompileProCardModel,
  CLEARCAST_APP_SLUG,
  CLEARCAST_PRO_PRICING_PATH,
  FORMULA_PRESETS,
  MIN_PROMPT_LENGTH,
  OPS_BEACON_URL,
  PROMPT_GUIDANCE_TEMPLATES,
  renderPostCompileProCardHtml
} from "./conversion";
import { CLEARCAST_STYLES, escapeHtml, STANDALONE_CHECKOUT_STYLES } from "./styles";

export function renderNavHeader(activePath: string): string {
  const links = [
    { href: "/", label: "Formula Studio & Dry-Run Playground" },
    { href: "/board-view", label: "monday.com Embedded Board View" },
    { href: "/pricing", label: "monday Pricing" },
    { href: "/demo-video", label: "3-Step Demo Walkthrough" },
    { href: "/how-to-use", label: "Setup Guide" },
    { href: "/support", label: "Live Health & Support" },
    { href: "/privacy", label: "Privacy Policy" },
    { href: "/terms", label: "Terms of Service" }
  ];

  const navItems = links
    .map((l) => {
      const current = activePath === l.href ? ' aria-current="page"' : "";
      return `<a href="${escapeHtml(l.href)}"${current}>${escapeHtml(l.label)}</a>`;
    })
    .join("");

  return `<header class="site-header">
  <div class="header-inner">
    <a class="brand-link" href="/">
      <span class="brand-mark" aria-hidden="true">CC</span>
      <span>ClearCast for monday.com</span>
    </a>
    <nav class="nav-links" aria-label="ClearCast primary navigation">
      ${navItems}
    </nav>
  </div>
</header>`;
}

export function renderFooter(): string {
  return `<footer class="site-footer">
  <div class="footer-inner">
    <div>
      <strong>ClearCast for monday.com</strong> — Cross-board rollups &amp; real column formulas with 10-item previews.
    </div>
    <div>
      <a href="/pricing">Pricing</a> ·
      <a href="/demo-video">3-Step Demo</a> ·
      <a href="/how-to-use">Setup Guide</a> ·
      <a href="/privacy">Privacy</a> ·
      <a href="/terms">Terms</a> ·
      <a href="/support">Support</a> ·
      <a href="https://hub.pistacks.com" target="_blank" rel="noopener">by PiStack</a> ·
      <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a>
    </div>
  </div>
</footer>`;
}

export function renderStudioPage(opts: {
  mode: "landing" | "board_view";
  boardId: string;
  schema: BoardSchema;
  checkoutConfig?: CheckoutConfigResponse;
}): string {
  const isBoardView = opts.mode === "board_view";
  const isStandalone = !isBoardView;
  const polarProUrl = isStandalone ? (opts.checkoutConfig?.checkout.pro ?? null) : null;
  const pageTitle = isBoardView
    ? "ClearCast Embedded Board View — AI-Compiled Formula & 10-Item Dry-Run Studio"
    : "ClearCast for monday.com — Cross-Board Rollups & Real Column Formulas";

  const activePath = isBoardView ? "/board-view" : "/";
  const defaultPrompt = VERIFIED_RECIPE_TEMPLATES[0]!.plainEnglishPrompt;

  const parentChips = opts.schema.columns
    .map(
      (c) =>
        `<span class="schema-chip" title="Column ID: ${escapeHtml(c.id)}">${escapeHtml(c.title)} (<code>${escapeHtml(c.id)}</code> · ${escapeHtml(c.type)})</span>`
    )
    .join("");

  const subChips = opts.schema.subitemColumns
    .map(
      (c) =>
        `<span class="schema-chip" title="Subitem Column ID: ${escapeHtml(c.id)}">Subitem: ${escapeHtml(c.title)} (<code>${escapeHtml(c.id)}</code> · ${escapeHtml(c.type)})</span>`
    )
    .join("");

  const connChips = opts.schema.connectedBoardColumns
    .map(
      (c) =>
        `<span class="schema-chip" title="Connected Column ID: ${escapeHtml(c.id)}">Connected: ${escapeHtml(c.title)} (<code>${escapeHtml(c.id)}</code> · ${escapeHtml(c.type)})</span>`
    )
    .join("");

  const presetsHtml = FORMULA_PRESETS.map(
    (preset) => `<button
      type="button"
      class="preset-btn js-run-preset"
      data-preset-id="${escapeHtml(preset.id)}"
      data-prompt="${escapeHtml(preset.prompt)}"
      aria-pressed="false"
    >
      <span class="preset-btn-meta">${escapeHtml(preset.category)}</span>
      <span class="preset-btn-title">${escapeHtml(preset.label)}</span>
      <span class="preset-btn-sub">${escapeHtml(preset.summary)}</span>
    </button>`
  ).join("");

  const templatesHtml = VERIFIED_RECIPE_TEMPLATES.map(
    (tpl) => `<article class="template-card">
      <div>
        <span class="pill">${escapeHtml(tpl.category)}</span>
        <h3>${escapeHtml(tpl.title)}</h3>
        <p class="muted">${escapeHtml(tpl.whyItMatters)}</p>
        <p><strong>Plain-English Rule:</strong> “${escapeHtml(tpl.plainEnglishPrompt)}”</p>
        <div class="schema-chips">
          ${tpl.operatorsShowcased.map((op) => `<span class="schema-chip">${escapeHtml(op)}</span>`).join("")}
        </div>
      </div>
      <button
        type="button"
        class="btn btn-secondary js-load-template"
        data-template-id="${escapeHtml(tpl.id)}"
        data-prompt="${escapeHtml(tpl.plainEnglishPrompt)}"
      >
        Load “${escapeHtml(tpl.title)}” &amp; Preview 10-Item Diff (Populates compiler without altering live rows)
      </button>
    </article>`
  ).join("");

  const comparisonSection = isBoardView
    ? ""
    : `<details class="card" style="margin-block-end: 1.5rem;"><summary style="cursor:pointer;font-weight:700;font-size:1.02rem;">How ClearCast compares to monday.com’s built-in Formula column &amp; legacy casters</summary>
      <h2 id="why-clearcast-heading" style="margin-block-start:0.85rem;">Why Ops &amp; RevOps Teams Switch from Native Formula Columns</h2>
      <p class="muted">monday.com’s built-in Formula column calculates only inside your browser tab — meaning downstream automations, status triggers, connected-board rollups, and subitem currency filters cannot read its output.</p>
      <div tabindex="0" role="region" aria-labelledby="comparison-caption" class="table-wrapper" style="--label-2: 'Native Formula Column'; --label-3: 'Legacy General Caster'; --label-4: 'ClearCast'; --label-5: 'Operational Impact';">
        <table style="--label-2: 'Native Formula Column'; --label-3: 'Legacy General Caster'; --label-4: 'ClearCast';">
          <caption id="comparison-caption">Architectural capability comparison before you automate real monday.com board columns</caption>
          <thead>
            <tr>
              <th scope="col">Capability</th>
              <th scope="col">Native monday Formula Column</th>
              <th scope="col">Legacy General Caster</th>
              <th scope="col">ClearCast for monday.com</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Writes real monday columns &amp; triggers status automations</th>
              <td>No — browser-only display cell</td>
              <td>Yes — via hand-typed PHP/Excel syntax</td>
              <td><strong>Yes — writes typed Numbers, Status, Date &amp; Text columns</strong></td>
            </tr>
            <tr>
              <th scope="row">Filtered subitem &amp; connected-board multi-currency rollups</th>
              <td>No — sums every row blindly</td>
              <td>Manual multi-step mirror workarounds</td>
              <td><strong>Native <code>SUM_WHERE</code> / <code>AVG_WHERE</code> / <code>ALL_WHERE</code> + currency rate map</strong></td>
            </tr>
            <tr>
              <th scope="row">10-item Before → After dry-run diff before activation</th>
              <td>None</td>
              <td>None — bad syntax overwrites live items</td>
              <td><strong>10-item Before → After preview + divide-by-zero protection</strong></td>
            </tr>
            <tr>
              <th scope="row">Webhook runtime cost &amp; latency</th>
              <td>N/A</td>
              <td>External server round-trip</td>
              <td><strong>Instant live column updates · 0 monday AI credits used</strong></td>
            </tr>
            <tr>
              <th scope="row">Self-healing when a board admin renames or replaces a column</th>
              <td>Silent #ERROR! in UI</td>
              <td>Silent broken automation</td>
              <td><strong>Auto-pauses rule, proposes 1-click column remap &amp; alerts owner</strong></td>
            </tr>
          </tbody>
        </table>
      </div>
    </details>`;

  const checkoutSuccessBannerHtml = isStandalone
    ? `<section id="checkout-success-banner" class="checkout-success-banner" role="status" aria-live="polite" hidden aria-labelledby="checkout-success-heading">
      <div>
        <h2 id="checkout-success-heading">ClearCast Pro checkout complete</h2>
        <p>
          Your payment was received. Check your Polar confirmation email for your receipt and workspace activation details, then continue compiling and activating verified formulas on your monday.com boards. Need help linking a board? Email <a href="mailto:nitin@pistacks.com">nitin@pistacks.com</a>.
        </p>
      </div>
      <button type="button" id="btn-dismiss-checkout-banner" class="btn btn-secondary btn-compact">Dismiss notice</button>
    </section>`
    : "";

  const standaloneUpgradeSectionHtml = isStandalone
    ? `<section id="standalone-upgrade-card" class="card standalone-upgrade-card" aria-labelledby="standalone-upgrade-heading">
      <h2 id="standalone-upgrade-heading">Deploy Verified Formulas Across Your Team Boards</h2>
      <p class="muted">
        Move from sample previews to unlimited board formulas, automatic column-rename protection, and instant live column updates (0 monday AI credits consumed). Pay directly via Polar checkout, request a multi-currency Wise B2B bank invoice, or bill natively through monday.com Marketplace.
      </p>
      <div class="standalone-upgrade-actions">
        <a
          id="standalone-polar-cta"
          class="btn btn-primary"
          href="${polarProUrl ? escapeHtml(polarProUrl) : "#"}"
          target="_blank"
          rel="noopener noreferrer"
          data-intent-source="standalone-upgrade-card"
          data-intent-tier="pro"${polarProUrl ? "" : " hidden"}
        >Upgrade to ClearCast Pro ($19/mo via Polar)</a>
        <button
          type="button"
          id="btn-standalone-wise-invoice"
          class="btn btn-secondary"
          data-intent-source="standalone-wise-cta"
          data-intent-tier="pro"
          aria-haspopup="dialog"
          aria-controls="wise-invoice-dialog"
        >Request Wise B2B Invoice (USD / EUR / GBP / CAD)</button>
        <a
          class="btn btn-secondary"
          href="/pricing"
          data-intent-source="standalone-pricing-link"
          data-intent-tier="pro"
        >Compare Free, Team, Pro &amp; Enterprise Plans</a>
      </div>
      ${feedbackForm}
    </section>

    <dialog id="wise-invoice-dialog" class="wise-dialog" aria-labelledby="wise-dialog-title">
      <div class="wise-dialog-header">
        <div>
          <h2 id="wise-dialog-title">Request a Multi-Currency Wise B2B Invoice</h2>
          <p class="muted" style="margin: 0.25rem 0 0;">
            Enter your work billing details and preferred currency. We email a Wise invoice with local bank transfer details (USD, EUR, GBP, or CAD) within 1 business day.
          </p>
        </div>
        <button type="button" id="btn-close-wise-dialog" class="btn btn-secondary btn-compact" aria-label="Close Wise B2B invoice form">Close</button>
      </div>
      <form id="wise-invoice-form" novalidate>
        <div class="hp-field" aria-hidden="true">
          <label for="wise-website">Website</label>
          <input type="text" id="wise-website" name="website" tabindex="-1" autocomplete="off">
        </div>
        <div class="wise-form-grid">
          <div class="form-group">
            <label for="wise-email">Work email for invoice delivery <span aria-hidden="true">*</span></label>
            <input type="email" id="wise-email" name="email" required maxlength="254" autocomplete="email" placeholder="finance@company.com">
          </div>
          <div class="form-group">
            <label for="wise-company">Company or workspace name <span aria-hidden="true">*</span></label>
            <input type="text" id="wise-company" name="company" required maxlength="120" autocomplete="organization" placeholder="Acme Operations Ltd">
          </div>
          <div class="form-group">
            <label for="wise-plan">Plan to invoice</label>
            <select id="wise-plan" name="plan">
              <option value="pro">ClearCast Pro — $19/mo</option>
              <option value="enterprise">ClearCast Enterprise — $79/mo (unlimited users)</option>
              <option value="team">ClearCast Team — $19/mo (up to 15 users)</option>
            </select>
          </div>
          <div class="form-group">
            <label for="wise-currency">Invoice currency (Wise B2B)</label>
            <select id="wise-currency" name="currency">
              <option value="USD">USD — US Dollar</option>
              <option value="EUR">EUR — Euro</option>
              <option value="GBP">GBP — British Pound</option>
              <option value="CAD">CAD — Canadian Dollar</option>
            </select>
          </div>
        </div>
        <div class="form-group">
          <label for="wise-notes">PO number, VAT/tax ID, or billing notes (optional)</label>
          <textarea id="wise-notes" name="notes" rows="2" maxlength="1000" placeholder="Include annual/monthly preference, PO number, or VAT ID if needed on the invoice."></textarea>
        </div>
        <div class="btn-row">
          <button type="submit" id="btn-submit-wise-invoice" class="btn btn-primary">Send Wise B2B Invoice Request</button>
          <button type="button" id="btn-cancel-wise-dialog" class="btn btn-secondary">Cancel</button>
        </div>
        <div id="wise-invoice-status" class="wise-invoice-status" role="status" aria-live="polite"></div>
      </form>
      ${feedbackForm}
    </dialog>`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="canonical" href="${CLEARCAST_BASE_URL}${activePath}">
  <title>${escapeHtml(pageTitle)}</title>
  <meta name="description" content="Turn plain-English rules into monday.com subitem rollups, currency conversions, and business-day SLA column formulas. Preview 10 items safely before activating.">
  <style>${CLEARCAST_STYLES}${isStandalone ? STANDALONE_CHECKOUT_STYLES : ""}</style>
</head>
<body>
  ${renderNavHeader(activePath)}
  <main class="container">
    ${checkoutSuccessBannerHtml}
    <section class="hero" aria-labelledby="hero-heading">
      <div class="badge-row">
        <span class="pill">${isBoardView ? "Embedded monday.com Board View Context Active" : "Cross-Board Rollups & Column Formulas for monday.com"}</span>
        <span class="pill pill-success">0 monday AI Credits Consumed</span>
        <span class="pill pill-success">Writes Real monday.com Columns</span>
        <span id="monday-sdk-status" class="pill pill-warn">Sandbox Board Connected (${escapeHtml(opts.boardId)}) — Click any 1-click preset below to preview a live 10-item board diff</span>
      </div>
      <h1 id="hero-heading">${
        isBoardView
          ? "Compile, Dry-Run Verify & Activate Real Column Automations for This Board"
          : "Turn Plain English into Verified Cross-Board Rollups & Real monday.com Column Formulas"
      }</h1>
      <p>Compile natural-language RevOps and Finance business rules — weighted pipeline stages, multi-currency subitem rollups, tiered commissions, or business-day SLAs — into <strong>schema-verified monday.com formulas &amp; live 10-item board previews</strong> with <strong>zero monday AI credits consumed</strong>. Inspect every Before → After cell update safely before activating &lt;5ms webhooks.</p>
      <div class="kpi-grid" aria-label="Live board runtime telemetry">
        <div class="kpi-card">
          <div class="kpi-label">Connected Board Schema</div>
          <div class="kpi-value" id="kpi-board-name">${escapeHtml(opts.schema.boardName)}</div>
          <div class="kpi-sub">${opts.schema.columns.length} parent · ${opts.schema.subitemColumns.length} subitem · ${opts.schema.connectedBoardColumns.length} connected columns</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Active Board Formulas</div>
          <div class="kpi-value" id="kpi-active-recipes">0 active</div>
          <div class="kpi-sub">Isolated per monday.com board</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Live Column Updates</div>
          <div class="kpi-value" id="kpi-zero-token-runs">0 runs</div>
          <div class="kpi-sub">Updates real Number, Status &amp; Date columns</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">monday AI Credits Used</div>
          <div class="kpi-value" id="kpi-token-quota">0 credits</div>
          <div class="kpi-sub">Live item updates never consume AI credits</div>
        </div>
      </div>
    </section>

    ${comparisonSection}

    <div id="live-status-region" role="status" aria-live="polite"></div>

    <div class="tabs-shell">
      <div class="tablist scroller" focusgroup="tablist nomemory" aria-label="ClearCast Formula Studio Workspaces">
        <button type="button" id="tab-compiler" role="tab" aria-selected="true" focusgroupstart>
          1. AI Compiler &amp; 10-Item Dry-Run Verifier
        </button>
        <button type="button" id="tab-templates" role="tab" aria-selected="false">
          2. 12 Verified 1-Click Recipes
        </button>
        <button type="button" id="tab-runtime" role="tab" aria-selected="false">
          3. Active Webhooks &amp; Self-Healing Schema Drift
        </button>
      </div>

      <div id="panel-compiler" role="tabpanel" aria-labelledby="tab-compiler">
        <div class="panel-inner">
          <div class="studio-grid">
            <div class="card">
              <h2 id="compile-form-heading">Step 1: Compile &amp; Dry-Run Verify Your Plain-English Formula</h2>
              <div class="preset-launcher" aria-labelledby="preset-launcher-label">
                <div id="preset-launcher-label" class="preset-launcher-heading">
                  1-Click Live Formula Presets <span class="muted">(populates input &amp; verifies 10-item board preview immediately — 0 monday AI credits)</span>
                </div>
                <div class="preset-grid">
                  ${presetsHtml}
                </div>
              </div>
              <form id="compile-form" method="POST" action="/api/v1/compile" aria-labelledby="compile-form-heading" novalidate>
                <input type="hidden" id="board-id-input" name="boardId" value="${escapeHtml(opts.boardId)}">
                <div class="form-group">
                  <label for="formula-prompt">Plain-English Formula &amp; Rollup Instruction <span aria-hidden="true">*</span></label>
                  <span id="formula-prompt-hint" class="field-hint">State which subitems, connected rows, or parent columns to calculate and which monday.com target columns to update. Submitting runs static type checking and a safe 10-item preview without modifying live items.</span>
                  <textarea
                    id="formula-prompt"
                    name="prompt"
                    required
                    minlength="4"
                    placeholder="Describe which monday.com columns to compute and update — or click any 1-click preset above to populate and verify immediately..."
                    aria-describedby="formula-prompt-hint formula-prompt-guidance formula-prompt-error"
                  >${escapeHtml(defaultPrompt)}</textarea>
                  <div id="formula-prompt-guidance" class="field-guidance field-guidance--ok" aria-live="polite"></div>
                  <span id="formula-prompt-error" class="field-error" hidden>Enter at least 4 characters describing which monday.com columns to calculate, or click one of the 3 presets above to populate &amp; verify immediately.</span>
                </div>
                <div class="btn-row">
                  <button type="submit" id="compile-submit-btn" class="btn btn-primary">
                    Compile Formula &amp; Run 10-Item Dry-Run Diff (Previews exact cell changes safely)
                  </button>
                </div>
              </form>
              <p class="field-hint">${retentionNotice}</p>

              <hr style="border: 0; border-block-start: 1px solid var(--border); margin-block: 1.35rem;">

              <details style="margin-block-start:0.5rem;"><summary style="cursor:pointer;font-weight:600;">Optional: Adjust thresholds, currency rates, or status labels</summary>
              <h3 id="steering-form-heading" style="margin-block-start:0.75rem;">Refine Current Formula Rule</h3>
              <form id="steering-form" method="POST" action="/api/v1/compile" aria-labelledby="steering-form-heading" novalidate>
                <div class="form-group">
                  <label for="steering-prompt">Follow-Up Threshold, Currency, or Label Adjustment</label>
                  <span id="steering-prompt-hint" class="field-hint">Refine your compiled draft recipe (for example: “Lower the At Risk threshold to 75% and convert EUR at 1.12”) and immediately re-verify the 10-item Before → After table.</span>
                  <input
                    type="text"
                    id="steering-prompt"
                    name="steeringPrompt"
                    minlength="4"
                    value="Lower the At Risk threshold to 75% and convert EUR at 1.12"
                    aria-describedby="steering-prompt-hint steering-prompt-error"
                  >
                  <span id="steering-prompt-error" class="field-error" hidden>Enter at least 4 characters (for example: “Use 75% threshold”), or click a preset above.</span>
                </div>
                <div class="btn-row">
                  <button type="submit" id="steering-submit-btn" class="btn btn-secondary">
                    Apply Refinement &amp; Refresh 10-Item Preview
                  </button>
                </div>
              </form>
              </details>
              <div class="btn-row" style="margin-block-start:0.85rem;">
                <button type="button" id="activate-recipe-btn" class="btn btn-success" disabled>
                  Activate Formula on Board (Preview 10 items first)
                </button>
              </div>
            </div>

            <div class="card">
              <h2>Connected Board Columns</h2>
              <p class="muted">Every referenced column and status label is checked against your board before activation.</p>
              <details><summary style="cursor:pointer;font-weight:600;">Inspect board columns &amp; rule trace (${opts.schema.columns.length + opts.schema.subitemColumns.length + opts.schema.connectedBoardColumns.length} columns)</summary>
              <div>
                <strong>Parent Board Columns:</strong>
                <div class="schema-chips">${parentChips}</div>
              </div>
              <div style="margin-block-start: 0.9rem;">
                <strong>Subitem Columns (<code>source: "subitems"</code>):</strong>
                <div class="schema-chips">${subChips}</div>
              </div>
              <div style="margin-block-start: 0.9rem;">
                <strong>Connected Board Columns (<code>source: "connected_items"</code>):</strong>
                <div class="schema-chips">${connChips}</div>
              </div>
              <div style="margin-block-start: 1rem;">
                <strong>Rule Validation Trace:</strong>
                <pre id="ast-json-preview" class="code-block" tabindex="0">Preview a formula or choose a 1-click preset to inspect the column mapping trace here.</pre>
              </div>
              </details>
            </div>
          </div>

          <section class="card" style="margin-block-start: 1.5rem;" aria-labelledby="dryrun-heading">
            <h2 id="dryrun-heading">Step 2: 10-Item Before → After Column Diff &amp; Edge-Case Warnings</h2>
            <div id="dryrun-warnings"></div>
            <div id="post-compile-pro-container" hidden>
              ${renderPostCompileProCardHtml(buildPostCompileProCardModel(), isStandalone ? { standalone: true, polarCheckoutUrl: polarProUrl } : undefined)}
              ${feedbackForm}
            </div>
            <div id="dryrun-empty" class="banner banner-info">
              <strong>No Dry-Run Diff Generated Yet:</strong> Click <em>Compile Formula &amp; Run 10-Item Dry-Run Diff</em> above (or choose one of the 12 verified monday.com recipes in Tab 2) to inspect exact Before → After cell values, zero-division guards, and multi-currency conversions across 10 items before activating your rule.
            </div>
            <div id="dryrun-table-container" hidden>
              <div tabindex="0" role="region" aria-labelledby="dryrun-table-caption" class="table-wrapper">
                <table style="--label-2: 'Target Column'; --label-3: 'Before Value'; --label-4: 'After Dry-Run Value'; --label-5: 'Mutation Status';">
                  <caption id="dryrun-table-caption">10-Item Before → After Column Mutation Preview</caption>
                  <thead>
                    <tr>
                      <th scope="col">monday.com Item</th>
                      <th scope="col">Target Column</th>
                      <th scope="col">Before Value</th>
                      <th scope="col">After Dry-Run Value</th>
                      <th scope="col">Mutation Status &amp; Timing</th>
                    </tr>
                  </thead>
                  <tbody id="dryrun-tbody"></tbody>
                </table>
              </div>
            </div>
          </section>
        </div>
      </div>

      <div id="panel-templates" role="tabpanel" aria-labelledby="tab-templates" hidden="until-found">
        <div class="panel-inner">
          <h2>12 Verified 1-Click monday.com Formula &amp; Rollup Recipes</h2>
          <p class="muted">Selecting any recipe loads its plain-English specification into the compiler, verifies every column ID against your board schema, and opens the 10-item Before → After diff immediately without writing to live items.</p>
          <div class="template-grid">
            ${templatesHtml}
          </div>
        </div>
      </div>

      <div id="panel-runtime" role="tabpanel" aria-labelledby="tab-runtime" hidden="until-found">
        <div class="panel-inner">
          <div class="studio-grid">
            <div class="card">
              <h2>Active Board Formulas &amp; Test Runner</h2>
              <p class="muted">Once activated, incoming <code>POST /api/webhooks/monday</code> events execute these compiled ASTs in &lt;5ms automatically on every item update with <strong>0 monday AI credits used</strong>.</p>
              <div class="btn-row" style="margin-block-end: 1rem;">
                <button type="button" id="simulate-webhook-btn" class="btn btn-primary">
                  Simulate Incoming monday.com Subitem Webhook (Runs active ASTs in &lt;5ms with 0 tokens)
                </button>
                <button type="button" id="simulate-drift-btn" class="btn btn-warn">
                  Simulate Admin Column Rename (“Total Burn” → “Approved Spend USD”) (Triggers self-healing drift alert)
                </button>
              </div>
              <div id="active-recipes-list">
                <div class="banner banner-info">
                  <strong>No Active Webhook Recipes on This Board Yet:</strong> Compile and verify a draft formula in Tab 1 first, then click <em>Activate Verified Recipe for Zero-Token Webhooks</em> so incoming monday.com item and subitem events update real columns automatically.
                </div>
              </div>
            </div>

            <div class="card">
              <h2>Self-Healing Schema Drift Alerts</h2>
              <p class="muted">If a board admin renames or replaces a column used by an active recipe, ClearCast pauses mutations immediately to prevent corrupt writes and proposes a verified 1-click column remap.</p>
              <div id="drift-alerts-list">
                <div class="banner banner-success">
                  <strong>All Active Column Bindings Match Your Board Schema:</strong> No broken column references detected. If a referenced column is renamed or replaced, a 1-click column remap preview will appear here.
                </div>
              </div>

              <h3 style="margin-block-start: 1.35rem;">Zero-Token Webhook Execution Ledger</h3>
              <div id="execution-ledger-list">
                <div class="banner banner-info">
                  <strong>No Webhook Runs Recorded Yet:</strong> Activate a verified recipe and trigger a monday.com item/subitem webhook to inspect sub-5ms execution latency, 0-token verification, and generated GraphQL <code>change_multiple_column_values</code> payloads here.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    ${standaloneUpgradeSectionHtml}
  </main>
  ${renderFooter()}

  <script type="module">
    const CLEARCAST_UI_CONFIG = ${JSON.stringify(
      isStandalone
        ? {
            minPromptLength: MIN_PROMPT_LENGTH,
            appSlug: CLEARCAST_APP_SLUG,
            pricingPath: CLEARCAST_PRO_PRICING_PATH,
            guidanceTemplates: PROMPT_GUIDANCE_TEMPLATES,
            presets: FORMULA_PRESETS.map((p) => ({ id: p.id, label: p.label, prompt: p.prompt }))
          }
        : {
            minPromptLength: MIN_PROMPT_LENGTH,
            beaconUrl: OPS_BEACON_URL,
            appSlug: CLEARCAST_APP_SLUG,
            pricingPath: CLEARCAST_PRO_PRICING_PATH,
            guidanceTemplates: PROMPT_GUIDANCE_TEMPLATES,
            presets: FORMULA_PRESETS.map((p) => ({ id: p.id, label: p.label, prompt: p.prompt }))
          }
    ).replace(/</g, "\\u003c")};

    const boardIdInput = document.getElementById("board-id-input");
    const statusRegion = document.getElementById("live-status-region");
    const promptField = document.getElementById("formula-prompt");
    const promptGuidance = document.getElementById("formula-prompt-guidance");
    const promptError = document.getElementById("formula-prompt-error");
    const compileForm = document.getElementById("compile-form");
    const compileBtn = document.getElementById("compile-submit-btn");
    const steeringForm = document.getElementById("steering-form");
    const steeringField = document.getElementById("steering-prompt");
    const steeringError = document.getElementById("steering-prompt-error");
    const steeringBtn = document.getElementById("steering-submit-btn");
    const activateBtn = document.getElementById("activate-recipe-btn");
    const astPreview = document.getElementById("ast-json-preview");
    const dryrunEmpty = document.getElementById("dryrun-empty");
    const dryrunWarnings = document.getElementById("dryrun-warnings");
    const postCompileProContainer = document.getElementById("post-compile-pro-container");
    const proCardSummaryEl = document.getElementById("pro-card-summary");
    const dryrunTableContainer = document.getElementById("dryrun-table-container");
    const dryrunTbody = document.getElementById("dryrun-tbody");
    const simulateWebhookBtn = document.getElementById("simulate-webhook-btn");
    const simulateDriftBtn = document.getElementById("simulate-drift-btn");
    const presetButtons = Array.from(document.querySelectorAll(".js-run-preset"));

    let currentCompiledAst = null;
    let currentPromptText = promptField.value;
    let promptTouched = false;
    const sentUpgradeContexts = new Set();

    function showStatusBanner(kind, title, detail) {
      statusRegion.replaceChildren();
      const box = document.createElement("div");
      box.className = "banner banner-" + kind;
      const strong = document.createElement("strong");
      strong.textContent = title + ": ";
      const span = document.createElement("span");
      span.textContent = detail;
      box.append(strong, span);
      if (kind === "danger" || kind === "warn") {
        const flagBtn = document.createElement("button");
        flagBtn.type = "button";
        flagBtn.className = "btn btn-secondary";
        flagBtn.style.marginLeft = "0.75rem";
        flagBtn.style.padding = "0.28rem 0.6rem";
        flagBtn.style.fontSize = "0.78rem";
        flagBtn.setAttribute("data-ops-report", "");
        flagBtn.setAttribute("data-ops-rule", kind === "danger" ? "AST_COMPILE_BLOCKED" : "SCHEMA_DRIFT_EDGE_CASE");
        flagBtn.setAttribute("data-ops-detail", (title + ": " + detail).slice(0, 220));
        flagBtn.textContent = "Flag formula edge case for auto-fix — sends rule diagnostics to PiStack engineering";
        box.append(flagBtn);
      }
      statusRegion.append(box);
    }

    // Modern Web Guidance: Accessible tab selection + hidden="until-found" beforematch sync
    const tabs = Array.from(document.querySelectorAll('.tablist [role="tab"]'));
    const panels = [
      document.getElementById("panel-compiler"),
      document.getElementById("panel-templates"),
      document.getElementById("panel-runtime")
    ];

    function selectTab(targetTab, moveFocus = false) {
      tabs.forEach((tab, idx) => {
        const isSelected = tab === targetTab;
        tab.setAttribute("aria-selected", isSelected ? "true" : "false");
        tab.toggleAttribute("focusgroupstart", isSelected);
        const panel = panels[idx];
        if (isSelected) {
          panel.removeAttribute("hidden");
        } else {
          panel.setAttribute("hidden", "until-found");
        }
      });
      if (moveFocus) {
        targetTab.focus();
      }
      targetTab.scrollIntoView({ block: "nearest", inline: "nearest" });
    }

    tabs.forEach((tab, idx) => {
      tab.addEventListener("click", () => selectTab(tab, false));
      tab.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          const dir = e.key === "ArrowRight" ? 1 : -1;
          const nextIdx = (idx + dir + tabs.length) % tabs.length;
          selectTab(tabs[nextIdx], true);
        }
      });
      panels[idx].addEventListener("beforematch", () => selectTab(tab, false));
    });

    // Modern Web Guidance: Validate at <4 chars, show live guidance, IME-safe Cmd/Ctrl+Enter
    function updatePromptGuidance(forceError = false) {
      const len = promptField.value.trim().length;
      const minLen = CLEARCAST_UI_CONFIG.minPromptLength;
      const tpl = CLEARCAST_UI_CONFIG.guidanceTemplates;
      const isTooShort = len < minLen;
      if (isTooShort) {
        const remaining = minLen - len;
        promptGuidance.className = "field-guidance field-guidance--warn";
        promptGuidance.textContent =
          len === 0
            ? tpl.empty.replace("{min}", String(minLen))
            : tpl.short
                .replace("{len}", String(len))
                .replace("{min}", String(minLen))
                .replace("{rem}", String(remaining));
        if (forceError || promptTouched) {
          promptField.setAttribute("aria-invalid", "true");
          promptError.hidden = false;
        }
      } else {
        promptGuidance.className = "field-guidance field-guidance--ok";
        promptGuidance.textContent = tpl.ready.replace("{len}", String(len));
        promptField.setAttribute("aria-invalid", "false");
        promptError.hidden = true;
      }
      return !isTooShort;
    }

    function validatePromptField() {
      return updatePromptGuidance(true);
    }

    function validateSteeringField(forceError = false) {
      const len = steeringField.value.trim().length;
      const valid = len >= CLEARCAST_UI_CONFIG.minPromptLength;
      if (!valid && forceError) {
        steeringField.setAttribute("aria-invalid", "true");
        if (steeringError) steeringError.hidden = false;
      } else if (valid) {
        steeringField.setAttribute("aria-invalid", "false");
        if (steeringError) steeringError.hidden = true;
      }
      return valid;
    }

    function syncActivePresetState(activeId) {
      presetButtons.forEach((btn) => {
        const isMatch = activeId && btn.getAttribute("data-preset-id") === activeId;
        btn.setAttribute("aria-pressed", isMatch ? "true" : "false");
      });
    }

    promptField.addEventListener("blur", () => {
      promptTouched = true;
      validatePromptField();
    });

    promptField.addEventListener("input", () => {
      const trimmed = promptField.value.trim();
      const matched = CLEARCAST_UI_CONFIG.presets.find((p) => p.prompt === trimmed);
      syncActivePresetState(matched ? matched.id : null);
      updatePromptGuidance(false);
    });

    steeringField.addEventListener("input", () => {
      validateSteeringField(false);
    });

    updatePromptGuidance(false);

    promptField.addEventListener("keydown", (e) => {
      if (e.isComposing) return;
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        compileForm.requestSubmit();
      }
    });

    function formatCellScalar(val) {
      if (val === null || val === undefined || val === "") return "— (empty)";
      if (typeof val === "number") return val.toLocaleString("en-US", { maximumFractionDigits: 2 });
      return String(val);
    }

    function renderDryRunReport(data) {
      astPreview.textContent = JSON.stringify(
        {
          compilerEngine: data.compilerEngine,
          verifierTurns: data.verifierTurns,
          compiledAst: data.compiledAst
        },
        null,
        2
      );

      dryrunWarnings.replaceChildren();
      if (Array.isArray(data.dryRun.edgeCaseWarnings) && data.dryRun.edgeCaseWarnings.length > 0) {
        const warnBox = document.createElement("div");
        warnBox.className = "banner banner-warn";
        const heading = document.createElement("strong");
        heading.textContent =
          "Deterministic Edge-Case & Currency Guard Warnings (" +
          data.dryRun.edgeCaseWarnings.length +
          " caught during 10-item dry run): ";
        const list = document.createElement("ul");
        list.style.margin = "0.45rem 0 0";
        data.dryRun.edgeCaseWarnings.slice(0, 6).forEach((w) => {
          const li = document.createElement("li");
          li.textContent = w;
          list.append(li);
        });
        warnBox.append(heading, list);
        dryrunWarnings.append(warnBox);
      }

      dryrunTbody.replaceChildren();
      let renderedRows = 0;
      for (const row of data.dryRun.rows) {
        for (const diff of row.diffs) {
          renderedRows++;
          const tr = document.createElement("tr");
          const th = document.createElement("th");
          th.scope = "row";
          th.textContent = row.itemName + " (" + row.itemId + ")";

          const tdCol = document.createElement("td");
          tdCol.textContent = diff.columnTitle + " [" + diff.columnType + "]";

          const tdBefore = document.createElement("td");
          tdBefore.className = diff.changed ? "diff-before" : "";
          tdBefore.textContent = formatCellScalar(diff.before);

          const tdAfter = document.createElement("td");
          tdAfter.className = diff.changed ? "diff-after" : "";
          tdAfter.textContent = formatCellScalar(diff.after);

          const tdStatus = document.createElement("td");
          const badge = document.createElement("span");
          badge.className = diff.changed ? "pill pill-success" : "pill";
          badge.textContent = diff.changed
            ? "Will mutate (" + row.executionTimeMs + "ms)"
            : "Unchanged (" + row.executionTimeMs + "ms)";
          tdStatus.append(badge);

          tr.append(th, tdCol, tdBefore, tdAfter, tdStatus);
          dryrunTbody.append(tr);
        }
      }

      dryrunEmpty.hidden = renderedRows > 0;
      dryrunTableContainer.hidden = renderedRows === 0;

      if (postCompileProContainer) {
        if (proCardSummaryEl && data.proUpgrade && data.proUpgrade.summary) {
          proCardSummaryEl.textContent = data.proUpgrade.summary;
        }
        sentUpgradeContexts.clear();
        postCompileProContainer.hidden = false;
      }
    }

${
      isStandalone
        ? `    function emitUpgradeIntent(sourceName, tierName, currencyCode) {
      const bodyObj = {
        action: "upgrade_click",
        source: sourceName || "post-compile-result",
        tier: tierName || "pro"
      };
      if (currencyCode) bodyObj.currency = currencyCode;
      try {
        fetch("/api/v1/intent", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(bodyObj),
          keepalive: true
        }).catch(() => {});
      } catch {
        // Ignore telemetry error
      }
    }

    function handleUpgradeCtaInteraction(event, ctaEl) {
      event.stopPropagation();
      if (typeof event.stopImmediatePropagation === "function") {
        event.stopImmediatePropagation();
      }
      const sourceName =
        ctaEl.getAttribute("data-intent-source") ||
        ctaEl.getAttribute("data-upgrade-cta") ||
        "post-compile-result";
      const tierName = ctaEl.getAttribute("data-intent-tier") || "pro";
      if (sentUpgradeContexts.has(sourceName)) return;
      sentUpgradeContexts.add(sourceName);
      emitUpgradeIntent(sourceName, tierName);
    }

    document.querySelectorAll("[data-upgrade-cta], [data-intent-source]").forEach((ctaEl) => {
      if (ctaEl.id === "btn-open-wise-invoice" || ctaEl.id === "btn-standalone-wise-invoice") {
        return;
      }
      ctaEl.addEventListener("click", (event) => handleUpgradeCtaInteraction(event, ctaEl));
      ctaEl.addEventListener("auxclick", (event) => {
        if (event.button === 1) {
          handleUpgradeCtaInteraction(event, ctaEl);
        }
      });
    });

    // Standalone ?checkout=success confirmation banner
    (() => {
      try {
        const params = new URLSearchParams(window.location.search || "");
        if (params.get("checkout") === "success") {
          const banner = document.getElementById("checkout-success-banner");
          if (banner) banner.hidden = false;
        }
      } catch {
        // Ignore malformed query string
      }
      const dismissCheckoutBtn = document.getElementById("btn-dismiss-checkout-banner");
      if (dismissCheckoutBtn) {
        dismissCheckoutBtn.addEventListener("click", () => {
          const banner = document.getElementById("checkout-success-banner");
          if (banner) banner.hidden = true;
        });
      }
    })();

    // Hydrate Polar checkout URL from /api/v1/config on standalone workbench
    function isSafePolarCheckoutUrl(raw) {
      if (typeof raw !== "string" || !raw.trim()) return false;
      try {
        const parsed = new URL(raw.trim());
        return (
          parsed.protocol === "https:" &&
          (parsed.hostname === "buy.polar.sh" || parsed.hostname === "sandbox.polar.sh") &&
          !parsed.username &&
          !parsed.password &&
          !parsed.port &&
          parsed.pathname.length > 1
        );
      } catch {
        return false;
      }
    }

    async function hydrateCheckoutConfig() {
      try {
        const res = await fetch("/api/v1/config");
        if (!res.ok) return;
        const cfg = await res.json();
        const proUrl = cfg && cfg.checkout && cfg.checkout.pro;
        if (isSafePolarCheckoutUrl(proUrl)) {
          ["post-compile-polar-cta", "standalone-polar-cta"].forEach((id) => {
            const el = document.getElementById(id);
            if (el) {
              el.setAttribute("href", proUrl);
              el.hidden = false;
            }
          });
        }
      } catch {
        // Non-blocking config fetch
      }
    }
    hydrateCheckoutConfig();

    // Standalone Wise B2B invoice modal
    const wiseDialog = document.getElementById("wise-invoice-dialog");
    const wiseForm = document.getElementById("wise-invoice-form");
    const wiseStatus = document.getElementById("wise-invoice-status");
    const wiseEmailInput = document.getElementById("wise-email");
    const wiseCompanyInput = document.getElementById("wise-company");
    const wisePlanSelect = document.getElementById("wise-plan");
    const wiseCurrencySelect = document.getElementById("wise-currency");
    const wiseNotesInput = document.getElementById("wise-notes");
    const wiseWebsiteInput = document.getElementById("wise-website");
    const wiseSubmitBtn = document.getElementById("btn-submit-wise-invoice");

    function openWiseDialog(triggerBtn) {
      if (!wiseDialog) return;
      const sourceName =
        (triggerBtn && triggerBtn.getAttribute("data-intent-source")) || "wise-invoice-cta";
      const tierName = (wisePlanSelect && wisePlanSelect.value) || "pro";
      const currencyCode = (wiseCurrencySelect && wiseCurrencySelect.value) || "USD";
      if (!sentUpgradeContexts.has(sourceName)) {
        sentUpgradeContexts.add(sourceName);
        emitUpgradeIntent(sourceName, tierName, currencyCode);
      }
      if (typeof wiseDialog.showModal === "function") {
        if (!wiseDialog.open) wiseDialog.showModal();
      } else {
        wiseDialog.setAttribute("open", "");
      }
      if (wiseEmailInput && typeof wiseEmailInput.focus === "function") {
        wiseEmailInput.focus();
      }
    }

    function closeWiseDialog() {
      if (!wiseDialog) return;
      if (typeof wiseDialog.close === "function") {
        if (wiseDialog.open) wiseDialog.close();
      } else {
        wiseDialog.removeAttribute("open");
      }
    }

    ["btn-open-wise-invoice", "btn-standalone-wise-invoice"].forEach((id) => {
      const btn = document.getElementById(id);
      if (btn) {
        btn.addEventListener("click", (event) => {
          event.stopPropagation();
          openWiseDialog(btn);
        });
      }
    });

    ["btn-close-wise-dialog", "btn-cancel-wise-dialog"].forEach((id) => {
      const btn = document.getElementById(id);
      if (btn) {
        btn.addEventListener("click", () => closeWiseDialog());
      }
    });

    if (wiseForm && wiseStatus) {
      wiseForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        const emailVal = (wiseEmailInput ? wiseEmailInput.value : "").trim();
        const companyVal = (wiseCompanyInput ? wiseCompanyInput.value : "").trim();
        const planVal = (wisePlanSelect ? wisePlanSelect.value : "pro").trim();
        const currencyVal = (wiseCurrencySelect ? wiseCurrencySelect.value : "USD").trim();
        const notesVal = (wiseNotesInput ? wiseNotesInput.value : "").trim();
        const websiteVal = (wiseWebsiteInput ? wiseWebsiteInput.value : "").trim();

        wiseStatus.classList.remove("is-error", "is-success");
        wiseStatus.replaceChildren();

        if (!emailVal || !companyVal) {
          wiseStatus.classList.add("is-error");
          wiseStatus.textContent = "Enter both your work email and company name to request an invoice.";
          return;
        }

        if (wiseSubmitBtn) wiseSubmitBtn.disabled = true;
        wiseStatus.textContent = "Sending Wise B2B invoice request...";
        try {
          const res = await fetch("/api/v1/lead", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              email: emailVal,
              company: companyVal,
              plan: planVal,
              currency: currencyVal,
              notes: notesVal || undefined,
              website: websiteVal,
              source: "workbench-wise-modal"
            })
          });
          const data = await res.json();
          if (!res.ok) {
            wiseStatus.classList.add("is-error");
            const msg = document.createElement("span");
            msg.textContent =
              (data && data.error) ||
              "Could not send your invoice request. Check your details and try again.";
            wiseStatus.append(msg);
            if (data && typeof data.mailtoHref === "string" && data.mailtoHref.startsWith("mailto:")) {
              wiseStatus.append(document.createTextNode(" "));
              const link = document.createElement("a");
              link.href = data.mailtoHref;
              link.textContent = "Open pre-filled email to nitin@pistacks.com";
              wiseStatus.append(link);
            }
            return;
          }
          wiseStatus.classList.add("is-success");
          wiseStatus.textContent =
            (data && data.nextSteps) ||
            "Invoice request sent. Watch your inbox for a Wise invoice from nitin@pistacks.com within 1 business day.";
          wiseForm.reset();
        } catch {
          wiseStatus.classList.add("is-error");
          wiseStatus.textContent =
            "Network error sending invoice request. Email nitin@pistacks.com directly.";
        } finally {
          if (wiseSubmitBtn) wiseSubmitBtn.disabled = false;
        }
      });
    }`
        : `    function emitUpgradeClickBeacon(contextName) {
      const payload = JSON.stringify({
        app: CLEARCAST_UI_CONFIG.appSlug,
        kind: "funnel",
        stage: "upgrade_click",
        route: window.location.pathname || "/",
        context: contextName || "post-compile-result",
        referrer: document.referrer || ""
      });
      try {
        if (navigator.sendBeacon) {
          const sent = navigator.sendBeacon(
            CLEARCAST_UI_CONFIG.beaconUrl,
            new Blob([payload], { type: "application/json" })
          );
          if (sent) return;
        }
      } catch {
        // Fall through to keepalive fetch
      }
      try {
        fetch(CLEARCAST_UI_CONFIG.beaconUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
          keepalive: true
        }).catch(() => {});
      } catch {
        // Ignore telemetry error
      }
    }

    function handleUpgradeCtaInteraction(event, ctaEl) {
      event.stopPropagation();
      if (typeof event.stopImmediatePropagation === "function") {
        event.stopImmediatePropagation();
      }
      const contextName = ctaEl.getAttribute("data-upgrade-cta") || "post-compile-result";
      if (sentUpgradeContexts.has(contextName)) return;
      sentUpgradeContexts.add(contextName);
      emitUpgradeClickBeacon(contextName);
    }

    document.querySelectorAll("[data-upgrade-cta]").forEach((ctaEl) => {
      ctaEl.addEventListener("click", (event) => handleUpgradeCtaInteraction(event, ctaEl));
      ctaEl.addEventListener("auxclick", (event) => {
        if (event.button === 1) {
          handleUpgradeCtaInteraction(event, ctaEl);
        }
      });
    });`
    }

    async function runCompile(promptText, previousAst, options = {}) {
      if (promptText.trim().length < CLEARCAST_UI_CONFIG.minPromptLength) {
        promptTouched = true;
        validatePromptField();
        return;
      }
      compileBtn.disabled = true;
      steeringBtn.disabled = true;
      try {
        const res = await fetch("/api/v1/compile", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            boardId: boardIdInput.value,
            prompt: promptText,
            previousAst: previousAst || undefined,
            internal: navigator.webdriver || /[?&](qa|internal|preview|demo|sample|example|test)=/i.test(location.search),
            runMode: options.runMode || "real",
            presetId: options.presetId || undefined
          })
        });
        const data = await res.json();
        if (!res.ok) {
          showStatusBanner(
            "danger",
            "Formula Compilation Blocked Before Board Write",
            (data && data.error) || "Static schema verification rejected the draft rule; your live monday.com columns remain untouched."
          );
          return;
        }
        currentCompiledAst = data.compiledAst;
        currentPromptText = promptText;
        renderDryRunReport(data);
        activateBtn.disabled = false;
        activateBtn.textContent =
          'Activate "' +
          data.compiledAst.name +
          '" for Zero-Token Webhooks (Writes verified AST to Durable Object SQLite)';
        if (data.quota) {
          document.getElementById("kpi-token-quota").textContent =
            data.quota.remainingTokens.toLocaleString("en-US") + " tokens";
        }
        showStatusBanner(
          "success",
          "Verified AST & 10-Item Dry-Run Ready",
          'Evaluated ' +
            data.dryRun.itemsEvaluated +
            " items in " +
            data.dryRun.totalExecutionTimeMs +
            "ms (" +
            data.dryRun.totalCellMutations +
            " cell updates previewed). Review the Before → After diff below, then activate when ready."
        );
      } catch (err) {
        showStatusBanner(
          "danger",
          "Network Error During Dry-Run Verification",
          "Could not reach the ClearCast compiler endpoint; no monday.com columns were changed. Retry compilation in a moment."
        );
      } finally {
        compileBtn.disabled = false;
        steeringBtn.disabled = false;
      }
    }

    compileForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      promptTouched = true;
      if (!validatePromptField()) {
        promptField.focus();
        return;
      }
      await runCompile(promptField.value.trim(), null, { runMode: "real" });
    });

    steeringForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const steerText = steeringField.value.trim();
      if (!validateSteeringField(true)) {
        steeringField.focus();
        return;
      }
      await runCompile(steerText, currentCompiledAst, { runMode: "real" });
    });

    presetButtons.forEach((btn) => {
      btn.addEventListener("click", async () => {
        const presetId = btn.getAttribute("data-preset-id") || "";
        const presetPrompt = btn.getAttribute("data-prompt") || "";
        promptField.value = presetPrompt;
        promptTouched = false;
        syncActivePresetState(presetId);
        updatePromptGuidance(false);
        await runCompile(presetPrompt, null, {
          runMode: "sample",
          presetId
        });
      });
    });

    document.querySelectorAll(".js-load-template").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const tplId = btn.getAttribute("data-template-id") || "template";
        const tplPrompt = btn.getAttribute("data-prompt") || "";
        promptField.value = tplPrompt;
        promptTouched = false;
        syncActivePresetState(null);
        updatePromptGuidance(false);
        selectTab(document.getElementById("tab-compiler"), false);
        await runCompile(tplPrompt, null, {
          runMode: "sample",
          presetId: tplId
        });
      });
    });

    async function refreshBoardRuntime() {
      try {
        const res = await fetch("/api/v1/boards/" + encodeURIComponent(boardIdInput.value));
        if (!res.ok) return;
        const snap = await res.json();

        document.getElementById("kpi-board-name").textContent = snap.schema.boardName;
        const activeCount = snap.recipes.filter((r) => r.status === "active").length;
        document.getElementById("kpi-active-recipes").textContent =
          activeCount + " active / " + snap.recipes.length + " total";
        document.getElementById("kpi-zero-token-runs").textContent =
          snap.quota.webhookExecutionsZeroToken + " runs (0 tokens)";
        document.getElementById("kpi-token-quota").textContent =
          snap.quota.remainingTokens.toLocaleString("en-US") + " tokens";

        // Active recipes list
        const recipesEl = document.getElementById("active-recipes-list");
        if (snap.recipes.length > 0) {
          recipesEl.replaceChildren();
          snap.recipes.forEach((rcp) => {
            const box = document.createElement("div");
            box.className =
              "banner " + (rcp.status === "active" ? "banner-success" : "banner-warn");
            const title = document.createElement("strong");
            title.textContent =
              rcp.name +
              " [v" +
              rcp.version +
              " · " +
              (rcp.status === "active"
                ? "ACTIVE ZERO-TOKEN WEBHOOK"
                : "PAUSED BY SCHEMA DRIFT GUARD") +
              "] — ";
            const desc = document.createElement("span");
            desc.textContent = rcp.ast.description;
            box.append(title, desc);
            recipesEl.append(box);
          });
        }

        // Drift alerts list
        const driftEl = document.getElementById("drift-alerts-list");
        const openAlerts = snap.driftAlerts.filter((a) => a.status === "open");
        if (openAlerts.length > 0) {
          driftEl.replaceChildren();
          openAlerts.forEach((al) => {
            const box = document.createElement("div");
            box.className = "banner banner-danger";
            const p = document.createElement("p");
            p.style.margin = "0 0 0.65rem";
            p.textContent = al.alertMessage;
            const healBtn = document.createElement("button");
            healBtn.type = "button";
            healBtn.className = "btn btn-success";
            healBtn.textContent =
              "Accept Verified Column Remap & Resume Webhook Automation (" +
              al.remapDiff
                .map((d) => d.brokenColumnId + " → " + d.proposedColumnId)
                .join(", ") +
              ")";
            healBtn.addEventListener("click", async () => {
              healBtn.disabled = true;
              const applyRes = await fetch(
                "/api/v1/boards/" +
                  encodeURIComponent(boardIdInput.value) +
                  "/drift-alerts/" +
                  encodeURIComponent(al.id) +
                  "/apply",
                { method: "POST" }
              );
              if (applyRes.ok) {
                showStatusBanner(
                  "success",
                  "Self-Healed AST Remap Applied",
                  'Updated recipe "' +
                    al.recipeName +
                    '" to the new board column IDs and resumed zero-token webhook execution.'
                );
                await refreshBoardRuntime();
              }
            });
            box.append(p, healBtn);
            driftEl.append(box);
          });
        } else {
          driftEl.replaceChildren();
          const okBox = document.createElement("div");
          okBox.className = "banner banner-success";
          const strong = document.createElement("strong");
          strong.textContent = "All Active Column Bindings Match Your Board Schema: ";
          const span = document.createElement("span");
          span.textContent =
            "If a board admin renames or deletes a referenced column, ClearCast pauses writes here and proposes a 1-click verified remap.";
          okBox.append(strong, span);
          driftEl.append(okBox);
        }

        // Execution ledger
        const ledgerEl = document.getElementById("execution-ledger-list");
        if (snap.ledger.length > 0) {
          ledgerEl.replaceChildren();
          snap.ledger.slice(0, 6).forEach((entry) => {
            const box = document.createElement("div");
            box.className = "banner banner-info";
            const strong = document.createElement("strong");
            strong.textContent =
              entry.itemName +
              " · " +
              entry.durationMs +
              "ms · " +
              entry.llmTokensUsed +
              " LLM tokens — ";
            const span = document.createElement("span");
            span.textContent =
              entry.status === "executed"
                ? "Wrote " +
                  entry.changedColumnsCount +
                  " monday.com column(s): " +
                  JSON.stringify(entry.mutationsPayload)
                : entry.status === "drift_detected"
                  ? "Paused safely on schema drift before mutating board"
                  : "Evaluated deterministically; values already up to date";
            box.append(strong, span);
            ledgerEl.append(box);
          });
        }
      } catch {
        // Ignore background refresh error
      }
    }

    activateBtn.addEventListener("click", async () => {
      if (!currentCompiledAst) return;
      activateBtn.disabled = true;
      try {
        const res = await fetch("/api/v1/recipes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            boardId: boardIdInput.value,
            name: currentCompiledAst.name,
            prompt: currentPromptText,
            ast: currentCompiledAst
          })
        });
        if (res.ok) {
          showStatusBanner(
            "success",
            "Recipe Activated in Durable Object SQLite",
            'Incoming monday.com item and subitem webhooks will now execute "' +
              currentCompiledAst.name +
              '" deterministically in <5ms with 0 LLM tokens.'
          );
          await refreshBoardRuntime();
          selectTab(document.getElementById("tab-runtime"), false);
        }
      } finally {
        activateBtn.disabled = false;
      }
    });

    simulateWebhookBtn.addEventListener("click", async () => {
      simulateWebhookBtn.disabled = true;
      try {
        const res = await fetch("/api/webhooks/monday", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            event: {
              type: "update_subitem",
              boardId: boardIdInput.value,
              pulseId: "item-101",
              pulseName: "Atlas Core SSO Migration",
              subitemValues: {
                subitemId: "sub-101-live",
                subitemName: "Emergency Security Audit",
                values: {
                  sub_cost: 9500,
                  sub_currency: "EUR",
                  sub_status: "Approved"
                }
              }
            }
          })
        });
        const data = await res.json();
        if (res.ok) {
          showStatusBanner(
            "success",
            "Deterministic Webhook Executed in " + data.runtime.totalRuntimeMs + "ms (0 LLM Tokens)",
            "Evaluated " +
              data.runtime.evaluatedRecipes +
              " active recipe(s) and generated " +
              data.runtime.executedMutations.length +
              " monday.com GraphQL column mutation payload(s)."
          );
          await refreshBoardRuntime();
        }
      } finally {
        simulateWebhookBtn.disabled = false;
      }
    });

    simulateDriftBtn.addEventListener("click", async () => {
      simulateDriftBtn.disabled = true;
      try {
        const res = await fetch(
          "/api/v1/boards/" + encodeURIComponent(boardIdInput.value) + "/schema-drift",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              renameColumnId: "total_burn",
              newColumnId: "approved_spend_usd",
              newColumnTitle: "Approved Spend USD"
            })
          }
        );
        const data = await res.json();
        if (res.ok) {
          showStatusBanner(
            "warn",
            "Schema Drift Caught & Self-Healing Remap Proposed",
            data.driftAlertsTriggered.length > 0
              ? data.driftAlertsTriggered[0].alertMessage
              : "Column renamed in board schema. Activate a recipe referencing Total Burn to see drift pausing and 1-click healing."
          );
          await refreshBoardRuntime();
        }
      } finally {
        simulateDriftBtn.disabled = false;
      }
    });

    // monday.com Embedded Iframe Context Listener (postMessage handshake)
    if (window.parent && window.parent !== window) {
      window.addEventListener("message", (evt) => {
        if (evt.data && evt.data.method === "events" && evt.data.data && evt.data.data.boardId) {
          const liveBoardId = String(evt.data.data.boardId);
          boardIdInput.value = liveBoardId;
          const badge = document.getElementById("monday-sdk-status");
          badge.className = "pill pill-success";
          badge.textContent = "Live monday.com Iframe Context Connected (Board " + liveBoardId + ")";
          refreshBoardRuntime();
        }
      });
      window.parent.postMessage({ method: "listen", type: "context" }, "*");
    }

    refreshBoardRuntime();
  </script>
  <script defer src="https://ops.pistacks.com/beacon.js" data-app="clearcast-monday"></script>
  ${feedbackScript}
</body>
</html>`;
}
