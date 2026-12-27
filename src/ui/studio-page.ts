import { feedbackForm, feedbackScript, retentionNotice } from "./feedback";
import { CLEARCAST_BASE_URL, SUPPORT_EMAIL } from "./marketplace";
import type { BoardSchema } from "../ast/types";
import type { CheckoutConfigResponse } from "../conversion";
import { VERIFIED_RECIPE_TEMPLATES } from "../templates/recipes";
import {
  buildPostCompileProCardModel,
  FORMULA_PRESETS,
  MIN_PROMPT_LENGTH,
  PROMPT_GUIDANCE_TEMPLATES,
  renderPostCompileProCardHtml
} from "./conversion";
import { CLEARCAST_STYLES, escapeHtml, STANDALONE_CHECKOUT_STYLES } from "./styles";

export function renderNavHeader(activePath: string): string {
  const links = [
    { href: "/", label: "Formula Studio" },
    { href: "/board-view", label: "Board View" },
    { href: "/pricing", label: "Pricing" },
    { href: "/demo-video", label: "3-Step Demo" },
    { href: "/how-to-use", label: "Setup Guide" },
    { href: "/support", label: "Support" }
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
  advisorInstanceName?: string;
  local?: boolean;
  checkoutConfig?: CheckoutConfigResponse;
}): string {
  const isBoardView = opts.mode === "board_view";
  const isStandalone = !isBoardView;
  const polarProUrl = isStandalone && opts.checkoutConfig?.checkout.pro ? "/checkout/pro" : null;
  const pageTitle = isBoardView
    ? "ClearCast Embedded Board View — Formula Builder & 10-Item Preview Studio"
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
        Load “${escapeHtml(tpl.title)}” &amp; Preview 10-Item Diff
      </button>
    </article>`
  ).join("");

  const comparisonSection = isBoardView
    ? ""
    : `<details class="card" style="margin-block-end: 1.2rem;"><summary style="cursor:pointer;font-weight:700;font-size:0.95rem;">Why native monday.com Formula columns break downstream automations (comparison table)</summary>
      <p class="muted" style="margin-block-start:0.75rem;">monday.com’s built-in Formula column calculates only inside your browser tab — downstream status triggers, filtered subitem rollups, and multi-currency conversions cannot read its output.</p>
      <div tabindex="0" role="region" aria-labelledby="comparison-caption" class="table-wrapper" style="--label-2: 'Native Formula Column'; --label-3: 'Legacy General Caster'; --label-4: 'ClearCast';">
        <table style="--label-2: 'Native Formula Column'; --label-3: 'Legacy General Caster'; --label-4: 'ClearCast';">
          <caption id="comparison-caption">Capability comparison for real monday.com column automation</caption>
          <thead>
            <tr>
              <th scope="col">Capability</th>
              <th scope="col">Native Formula Column</th>
              <th scope="col">Legacy Casters</th>
              <th scope="col">ClearCast for monday.com</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Writes real monday columns &amp; triggers automations</th>
              <td>No — browser-only cell</td>
              <td>Manual PHP/Excel syntax</td>
              <td><strong>Writes real Number, Status, Date &amp; Text columns</strong></td>
            </tr>
            <tr>
              <th scope="row">Filtered subitem &amp; multi-currency rollups</th>
              <td>No — sums rejected rows too</td>
              <td>Multi-step mirror workarounds</td>
              <td><strong>Filtered rollups + EUR/GBP/CAD conversion map</strong></td>
            </tr>
            <tr>
              <th scope="row">10-item Before → After preview &amp; rename guard</th>
              <td>Silent #ERROR! on rename</td>
              <td>Overwrites live items blindly</td>
              <td><strong>10-item preview + auto-pause &amp; 1-click column remap</strong></td>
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
          Your payment was received. Check your Polar confirmation email for your receipt and activation details, then continue building and activating formulas on your monday.com boards. Questions? Email <a href="mailto:nitin@pistacks.com">nitin@pistacks.com</a>.
        </p>
      </div>
      <button type="button" id="btn-dismiss-checkout-banner" class="btn btn-secondary btn-compact">Dismiss notice</button>
    </section>`
    : "";

  const standaloneUpgradeSectionHtml = isStandalone
    ? `<details class="card" style="margin-block-start:1rem;"><summary style="cursor:pointer;font-weight:600;font-size:0.9rem;">Team plans &amp; multi-currency invoicing ($0 Free · $19/mo Pro)</summary><section id="standalone-upgrade-card" class="standalone-upgrade-card" style="margin-block-start:0.85rem;" aria-labelledby="standalone-upgrade-heading">
      <h2 id="standalone-upgrade-heading">Roll Out Verified Column Formulas Across Every Team Board</h2>
      <p class="muted">
        Unlock unlimited active formulas, automatic column-rename protection, and instant live updates (0 monday AI credits consumed). Pay via Polar, request a Wise B2B bank invoice, or subscribe inside monday.com Marketplace.
      </p>
      <div class="standalone-upgrade-actions">
        <div><a
          id="standalone-polar-cta"
          class="btn btn-primary"
          href="${polarProUrl ? escapeHtml(polarProUrl) : "#"}"
          target="_blank"
          rel="noopener noreferrer"
          data-intent-source="standalone-upgrade-card"
          data-intent-tier="pro"${polarProUrl ? "" : " hidden"}
        >Upgrade to ClearCast Pro ($19/mo via Polar)</a>
        ${polarProUrl ? feedbackForm : ""}</div>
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
        >View Plans ($0 – $79/mo)</a>
      </div>
    </section></details>

    <dialog id="wise-invoice-dialog" class="wise-dialog" aria-labelledby="wise-dialog-title">
      <div class="wise-dialog-header">
        <div>
          <h2 id="wise-dialog-title">Request a Multi-Currency Wise B2B Invoice</h2>
          <p class="muted" style="margin: 0.25rem 0 0;">
            Enter your billing details and preferred currency. We email a Wise invoice with local bank transfer details (USD, EUR, GBP, or CAD) within 1 business day.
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
          <textarea id="wise-notes" name="notes" rows="2" maxlength="1000" placeholder="Include annual/monthly preference, PO number, or VAT ID."></textarea>
        </div>
        <div class="btn-row">
          <button type="submit" id="btn-submit-wise-invoice" class="btn btn-primary">Send Wise B2B Invoice Request</button>
          <button type="button" id="btn-cancel-wise-dialog" class="btn btn-secondary">Cancel</button>
        </div>
        <div id="wise-invoice-status" class="wise-invoice-status" role="status" aria-live="polite"></div>
      </form>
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
      <div class="hero-split" style="grid-template-columns:minmax(0,1fr);max-inline-size:880px;">
        <div>
          <div class="badge-row">
            <span class="pill">${isBoardView ? "Embedded Board View Active" : "Real Column Formulas & Rollups"}</span>
            <span class="pill pill-success">0 monday AI Credits Consumed</span>
            <span id="monday-sdk-status" class="pill pill-warn">Board ${escapeHtml(opts.boardId)} Ready</span>
          </div>
          <h1 id="hero-heading">${
            isBoardView
              ? "Preview & Activate Real Column Rollups for This Board"
              : "Turn plain-English rules into real monday.com column rollups"
          }</h1>
          <p>Preview schema-verified monday.com formulas on 10 sample items before updating your board — writes real Number, Status, and Date columns that trigger automations.</p>
          <div class="btn-row" style="align-items:center">
            <button type="button" class="btn btn-primary js-run-preset" id="hero-sample"
              data-preset-id="${FORMULA_PRESETS[0]!.id}" data-prompt="${escapeHtml(FORMULA_PRESETS[0]!.prompt)}">Try a sample formula</button>
          </div>
          <details style="margin-block-start:0.85rem;">
            <summary style="cursor:pointer;font-weight:600;font-size:0.86rem;">See example 10-item Before → After preview &amp; live board status</summary>
            <div style="margin-block-start:0.75rem;display:grid;gap:0.85rem;">
              <aside class="diff-specimen" aria-label="10-item Before to After column diff specimen">
                <div class="diff-specimen__hdr">
                  <span>10-Item Preview · <code>item-101</code> Atlas SSO</span>
                  <span class="pill pill-success">0 Credits</span>
                </div>
                <table class="diff-specimen__table">
                  <thead>
                    <tr>
                      <th>Target Column</th>
                      <th>Before</th>
                      <th>After Preview</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><strong>Total Burn</strong> (Approved USD + €×1.08)</td>
                      <td class="diff-before">— (empty)</td>
                      <td class="diff-after">$45,680</td>
                    </tr>
                    <tr>
                      <td><strong>Utilization %</strong> ($50k Budget)</td>
                      <td class="diff-before">0%</td>
                      <td class="diff-after">91.4%</td>
                    </tr>
                    <tr>
                      <td><strong>Budget Health</strong> (Real Status Col)</td>
                      <td class="diff-before">On Track</td>
                      <td class="diff-after">At Risk (&gt;85%)</td>
                    </tr>
                  </tbody>
                </table>
                <div class="diff-specimen__foot">
                  Rename Guard: If a column is renamed, ClearCast pauses writes automatically and offers a 1-click remap.
                </div>
              </aside>
              <div class="kpi-grid" aria-label="Live board runtime telemetry">
                <div class="kpi-card">
                  <div class="kpi-label">Connected Board</div>
                  <div class="kpi-value" id="kpi-board-name">${escapeHtml(opts.schema.boardName)}</div>
                  <div class="kpi-sub">${opts.schema.columns.length} parent · ${opts.schema.subitemColumns.length} subitem cols</div>
                </div>
                <div class="kpi-card">
                  <div class="kpi-label">Active Rules</div>
                  <div class="kpi-value" id="kpi-active-recipes">0 active</div>
                  <div class="kpi-sub">Column-rename guard ready</div>
                </div>
                <div class="kpi-card">
                  <div class="kpi-label">Live Column Writes</div>
                  <div class="kpi-value" id="kpi-zero-token-runs">0 runs</div>
                  <div class="kpi-sub">Instant item updates</div>
                </div>
                <div class="kpi-card">
                  <div class="kpi-label">monday AI Credits</div>
                  <div class="kpi-value" id="kpi-token-quota">0 credits</div>
                  <div class="kpi-sub">Never used on item updates</div>
                </div>
              </div>
              ${polarProUrl ? `<div><a class="btn btn-secondary" href="/checkout/pro" target="_blank" rel="noopener">Upgrade to ClearCast Pro · $19/mo</a></div>` : ""}
            </div>
          </details>
        </div>
      </div>
    </section>

    ${comparisonSection}

    <div id="live-status-region" role="status" aria-live="polite"></div>

    <div class="tabs-shell">
      <div class="tablist scroller" focusgroup="tablist nomemory" aria-label="ClearCast Formula Studio Sections">
        <button type="button" id="tab-compiler" role="tab" aria-selected="true" focusgroupstart>
          1. Formula Builder &amp; 10-Item Preview
        </button>
        <button type="button" id="tab-templates" role="tab" aria-selected="false">
          2. 12 Ready-to-Use Recipes
        </button>
        <button type="button" id="tab-runtime" role="tab" aria-selected="false">
          3. Live Column Sync &amp; Rename Guard
        </button>
      </div>

      <div id="panel-compiler" role="tabpanel" aria-labelledby="tab-compiler">
        <div class="panel-inner">
          <div class="studio-grid">
            <div class="card">
              <h2 id="compile-form-heading">Step 1: Upload Your Board or Preview a Formula</h2>
              <div id="board-upload-dropzone" class="upload-dropzone" role="region" aria-label="Upload monday.com board export">
                <div>
                  <strong>Use your own monday.com board</strong>
                  <div class="field-hint">Drop an exported <code>.xlsx</code>, <code>.csv</code>, or <code>.json</code> file (multi-group &amp; subitems supported).</div>
                </div>
                <div class="btn-row">
                  <input type="file" id="board-file-input" accept=".xlsx,.csv,.json" hidden>
                  <button type="button" id="btn-choose-board-file" class="btn btn-secondary">Upload Board File</button>
                  <button type="button" id="btn-reset-board" class="btn btn-secondary" hidden>Reset Board</button>
                </div>
              </div>
              <details style="margin-block:0.55rem 0.85rem;">
                <summary style="cursor:pointer;font-weight:600;font-size:0.86rem;">Or paste rows directly from Excel, Google Sheets, or CSV</summary>
                <div style="margin-block-start:0.55rem;">
                  <label for="board-paste-input" class="field-hint" style="display:block;margin-block-end:0.35rem;">Paste copied rows (with or without headers):</label>
                  <textarea id="board-paste-input" rows="3" placeholder="Name, Budget, Total Burn, Budget Health&#10;Atlas Launch, 50000, 44500, On Track"></textarea>
                  <div class="btn-row" style="margin-block-start:0.45rem;">
                    <button type="button" id="btn-import-pasted-board" class="btn btn-secondary">Load Pasted Rows</button>
                  </div>
                </div>
              </details>
              <div id="intake-reconciliation-banner" hidden></div>

              <div class="preset-launcher" aria-labelledby="preset-launcher-label">
                <div id="preset-launcher-label" class="preset-launcher-heading">
                  1-Click Live Formula Presets <span class="muted">(0 monday AI credits)</span>
                </div>
                <div class="preset-grid">
                  ${presetsHtml}
                </div>
              </div>
              <form id="compile-form" method="POST" action="/api/v1/compile" aria-labelledby="compile-form-heading" novalidate>
                <input type="hidden" id="board-id-input" name="boardId" value="${escapeHtml(opts.boardId)}">
                <div class="form-group">
                  <label for="formula-prompt">Plain-English Formula &amp; Rollup Rule <span aria-hidden="true">*</span></label>
                  <span id="formula-prompt-hint" class="field-hint">Describe which subitems, connected rows, or columns to calculate and which target columns to write.</span>
                  <textarea
                    id="formula-prompt"
                    name="prompt"
                    required
                    minlength="4"
                    placeholder="Describe which monday.com columns to compute and update — or click a preset above..."
                    aria-describedby="formula-prompt-hint formula-prompt-guidance formula-prompt-error"
                  >${escapeHtml(defaultPrompt)}</textarea>
                  <div id="formula-prompt-guidance" class="field-guidance field-guidance--ok" aria-live="polite"></div>
                  <span id="formula-prompt-error" class="field-error" hidden>Enter at least 4 characters describing which monday.com columns to calculate, or click a preset above.</span>
                </div>
                <div class="btn-row">
                  <button type="submit" id="compile-submit-btn" class="btn btn-primary">
                    Preview Before → After Diff
                  </button>
                  <button type="button" id="btn-open-advisor" class="btn btn-secondary">
                    Open Formula Advisor Chat
                  </button>
                  <button type="button" id="activate-recipe-btn" class="btn btn-success" disabled>
                    Activate Formula on Board
                  </button>
                </div>
              </form>
              <div id="advisor-shell" class="advisor-shell" hidden>
                <div id="cast-advisor-root"></div>
              </div>
              <p class="field-hint" style="margin-block-end:0.65rem;">${retentionNotice}</p>

              <details><summary style="cursor:pointer;font-weight:600;font-size:0.88rem;">Optional: Adjust thresholds, currency rates, or status labels</summary>
              <h3 id="steering-form-heading" style="margin-block-start:0.75rem;">Refine Current Formula Rule</h3>
              <form id="steering-form" method="POST" action="/api/v1/compile" aria-labelledby="steering-form-heading" novalidate>
                <div class="form-group">
                  <label for="steering-prompt">Threshold, Currency, or Status Adjustment</label>
                  <span id="steering-prompt-hint" class="field-hint">Example: “Lower the At Risk threshold to 75% and convert EUR at 1.12”.</span>
                  <input
                    type="text"
                    id="steering-prompt"
                    name="steeringPrompt"
                    minlength="4"
                    value="Lower the At Risk threshold to 75% and convert EUR at 1.12"
                    aria-describedby="steering-prompt-hint steering-prompt-error"
                  >
                  <span id="steering-prompt-error" class="field-error" hidden>Enter at least 4 characters (for example: “Use 75% threshold”).</span>
                </div>
                <div class="btn-row">
                  <button type="submit" id="steering-submit-btn" class="btn btn-secondary">
                    Apply Refinement &amp; Refresh 10-Item Preview
                  </button>
                </div>
              </form>
              </details>
            </div>

            <div class="card">
              <h2>Connected Board Schema</h2>
              <p class="muted">Every referenced column ID and status label is verified against your board before activation.</p>
              <details><summary style="cursor:pointer;font-weight:600;font-size:0.88rem;">Inspect ${opts.schema.columns.length + opts.schema.subitemColumns.length + opts.schema.connectedBoardColumns.length} mapped columns &amp; validation JSON</summary>
              <div style="margin-block-start:0.75rem;">
                <strong>Parent Board Columns:</strong>
                <div class="schema-chips">${parentChips}</div>
              </div>
              <div style="margin-block-start: 0.85rem;">
                <strong>Subitem Columns:</strong>
                <div class="schema-chips">${subChips}</div>
              </div>
              <div style="margin-block-start: 0.85rem;">
                <strong>Connected Board Columns:</strong>
                <div class="schema-chips">${connChips}</div>
              </div>
              <div style="margin-block-start: 0.9rem;">
                <strong>Validated Formula JSON:</strong>
                <pre id="ast-json-preview" class="code-block" tabindex="0">Run a preview or click a preset to inspect the column mapping trace.</pre>
              </div>
              </details>
            </div>
          </div>

          <section class="card" style="margin-block-start: 1.25rem;" aria-labelledby="dryrun-heading">
            <h2 id="dryrun-heading">Step 2: Before → After Column Diff &amp; Audit Exports</h2>
            <div id="dryrun-warnings"></div>
            <div id="export-deliverables-bar" class="export-bar" hidden>
              <span class="export-bar__label">Ready to download:</span>
              <a id="export-xlsx-link" class="btn btn-primary" href="#" download>Download Excel Audit Workbook</a>
              <a id="export-csv-link" class="btn btn-secondary" href="#" download>Download monday.com Import CSV</a>
              <details style="display:inline-block;">
                <summary style="cursor:pointer;font-size:0.82rem;font-weight:600;">More formats</summary>
                <span style="display:inline-flex;flex-wrap:wrap;gap:0.45rem;margin-block-start:0.4rem;">
                  <a id="export-json-link" class="btn btn-secondary" href="#" download>Formula Rule File</a>
                  <a id="export-html-link" class="btn btn-secondary" href="#" download>Printable Sign-Off Summary</a>
                </span>
              </details>
            </div>
            <div id="post-compile-pro-container" hidden>
              ${renderPostCompileProCardHtml(buildPostCompileProCardModel(), isStandalone ? { standalone: true, polarCheckoutUrl: polarProUrl } : undefined)}
            </div>
            <div id="dryrun-empty" class="banner banner-info">
              <strong>Ready to Preview:</strong> Upload a board file, click a preset, or run a preview above to inspect exact cell updates and unlock downloadable audit deliverables.
            </div>
            <div id="dryrun-table-container" hidden>
              <div tabindex="0" role="region" aria-labelledby="dryrun-table-caption" class="table-wrapper">
                <table style="--label-2: 'Target Column'; --label-3: 'Before Value'; --label-4: 'After Preview Value'; --label-5: 'Update Status';">
                  <caption id="dryrun-table-caption">Before → After Column Update Preview</caption>
                  <thead>
                    <tr>
                      <th scope="col">monday.com Item</th>
                      <th scope="col">Target Column</th>
                      <th scope="col">Before Value</th>
                      <th scope="col">After Preview Value</th>
                      <th scope="col">Update Status &amp; Timing</th>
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
          <h2>12 Ready-to-Use monday.com Formula &amp; Rollup Recipes</h2>
          <p class="muted">Click any recipe to verify its column bindings and open the 10-item Before → After diff without modifying live items.</p>
          <div class="template-grid">
            ${templatesHtml}
          </div>
        </div>
      </div>

      <div id="panel-runtime" role="tabpanel" aria-labelledby="tab-runtime" hidden="until-found">
        <div class="panel-inner">
          <div class="studio-grid">
            <div class="card">
              <h2>Active Board Rules &amp; Webhook Test Runner</h2>
              <p class="muted">Once activated, incoming monday.com item and subitem updates run in &lt;5ms with <strong>0 monday AI credits used</strong>.</p>
              <div class="btn-row" style="margin-block-end: 1rem;">
                <button type="button" id="simulate-webhook-btn" class="btn btn-primary">
                  Test Incoming Subitem Update (&lt;5ms · 0 AI credits)
                </button>
                <button type="button" id="simulate-drift-btn" class="btn btn-warn">
                  Test Admin Column Rename (“Total Burn” → “Approved Spend USD”)
                </button>
              </div>
              <div id="active-recipes-list">
                <div class="banner banner-info">
                  <strong>No Active Rules Yet:</strong> Preview a formula in Tab 1 first, then click <em>Activate Formula on Board</em> so incoming monday.com updates write real columns automatically.
                </div>
              </div>
            </div>

            <div class="card">
              <h2>Column-Rename Drift Guard</h2>
              <p class="muted">If a board admin renames or replaces a referenced column, ClearCast pauses writes immediately and proposes a 1-click column remap.</p>
              <div id="drift-alerts-list">
                <div class="banner banner-success">
                  <strong>All Column Bindings Verified:</strong> No renamed or missing column references detected.
                </div>
              </div>

              <h3 style="margin-block-start: 1.25rem;">Recent Live Column Update Log</h3>
              <div id="execution-ledger-list">
                <div class="banner banner-info">
                  <strong>No Live Updates Recorded Yet:</strong> Activate a rule and run a test subitem update to inspect execution timing and synced monday.com column payloads.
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
      {
        minPromptLength: MIN_PROMPT_LENGTH,
        guidanceTemplates: PROMPT_GUIDANCE_TEMPLATES,
        presets: FORMULA_PRESETS.map((p) => ({ id: p.id, label: p.label, prompt: p.prompt })),
        advisorInstanceName: opts.advisorInstanceName ?? "",
        boardName: opts.schema.boardName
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
        flagBtn.setAttribute("data-ops-rule", kind === "danger" ? "RULE_VALIDATION_BLOCKED" : "SCHEMA_DRIFT_EDGE_CASE");
        flagBtn.setAttribute("data-ops-detail", (title + ": " + detail).slice(0, 220));
        flagBtn.textContent = "Flag formula edge case for review";
        box.append(flagBtn);
      }
      statusRegion.append(box);
      if (kind === "danger") {
        statusRegion.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    }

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
          engine: data.compilerEngine,
          verifierTurns: data.verifierTurns,
          rule: data.compiledAst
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
          "Edge-Case & Currency Guard Warnings (" +
          data.dryRun.edgeCaseWarnings.length +
          " caught during 10-item preview): ";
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
            ? "Will update (" + row.executionTimeMs + "ms)"
            : "Unchanged (" + row.executionTimeMs + "ms)";
          tdStatus.append(badge);

          tr.append(th, tdCol, tdBefore, tdAfter, tdStatus);
          dryrunTbody.append(tr);
        }
      }

      dryrunEmpty.hidden = renderedRows > 0;
      dryrunTableContainer.hidden = renderedRows === 0;

      const exportBar = document.getElementById("export-deliverables-bar");
      if (exportBar) {
        if (data.resultId) {
          const base =
            "/api/v1/boards/" +
            encodeURIComponent(boardIdInput.value) +
            "/results/" +
            encodeURIComponent(data.resultId) +
            "/export/";
          document.getElementById("export-xlsx-link").href = base + "xlsx";
          document.getElementById("export-csv-link").href = base + "csv";
          document.getElementById("export-json-link").href = base + "json";
          document.getElementById("export-html-link").href = base + "html";
          exportBar.hidden = false;
        } else {
          exportBar.hidden = true;
        }
      }

      if (postCompileProContainer) {
        if (proCardSummaryEl && data.proUpgrade && data.proUpgrade.summary) {
          proCardSummaryEl.textContent = data.proUpgrade.summary;
        }
        postCompileProContainer.hidden = false;
      }
    }

    // Board file upload (synchronous FileList snapshotting)
    const uploadDropzone = document.getElementById("board-upload-dropzone");
    const fileInput = document.getElementById("board-file-input");
    const chooseFileBtn = document.getElementById("btn-choose-board-file");
    const resetBoardBtn = document.getElementById("btn-reset-board");
    const intakeBanner = document.getElementById("intake-reconciliation-banner");

    async function uploadBoardFile(file) {
      if (!file) return;
      chooseFileBtn.disabled = true;
      chooseFileBtn.textContent = "Importing…";
      try {
        const fd = new FormData();
        fd.append("file", file, file.name);
        const res = await fetch(
          "/api/v1/boards/" + encodeURIComponent(boardIdInput.value) + "/import",
          { method: "POST", body: fd }
        );
        const data = await res.json();
        if (!res.ok || !data.ok) {
          showStatusBanner("danger", "Board Import Failed", (data && data.error) || "Could not parse uploaded board.");
          return;
        }
        const rec = data.reconciliation;
        if (intakeBanner && rec) {
          intakeBanner.hidden = false;
          intakeBanner.className = "banner " + (rec.warnings && rec.warnings.length > 0 ? "banner-warn" : "banner-success");
          intakeBanner.replaceChildren();
          const st = document.createElement("strong");
          st.textContent =
            "Imported " +
            rec.importedParents +
            " items" +
            (rec.importedSubitems > 0 ? " & " + rec.importedSubitems + " subitems" : "") +
            " across " +
            Math.max(1, (rec.groupsDetected || []).length) +
            " group(s): ";
          const sp = document.createElement("span");
          sp.textContent =
            rec.filename +
            " (rev v" +
            data.revision +
            (rec.warnings && rec.warnings.length > 0 ? " · " + rec.warnings.length + " hygiene warning(s)" : "") +
            ")";
          intakeBanner.append(st, sp);
        }
        if (resetBoardBtn) resetBoardBtn.hidden = false;
        currentCompiledAst = null;
        activateBtn.disabled = true;
        const expBar = document.getElementById("export-deliverables-bar");
        if (expBar) expBar.hidden = true;
        dryrunTableContainer.hidden = true;
        dryrunEmpty.hidden = false;
        window.dispatchEvent(new CustomEvent("clearcast:board-changed", { detail: { boardName: data.schema.boardName } }));
        showStatusBanner(
          "success",
          "Board Imported",
          "Loaded " + data.schema.boardName + " (" + data.schema.columns.length + " columns). Run a preview or open Formula Advisor."
        );
        await refreshBoardRuntime();
      } catch {
        showStatusBanner("danger", "Upload Error", "Network error while uploading your board file.");
      } finally {
        chooseFileBtn.disabled = false;
        chooseFileBtn.textContent = "Upload Board File";
      }
    }

    const pasteBoardBtn = document.getElementById("btn-import-pasted-board");
    const pasteBoardInput = document.getElementById("board-paste-input");
    if (pasteBoardBtn && pasteBoardInput) {
      pasteBoardBtn.addEventListener("click", () => {
        const raw = (pasteBoardInput.value || "").trim();
        if (!raw) {
          pasteBoardInput.focus();
          return;
        }
        const lines = raw.split(/\\r?\\n/).filter((l) => l.trim().length > 0);
        const delim = lines[0].includes("\\t") ? "\\t" : lines[0].includes(";") && !lines[0].includes(",") ? ";" : ",";
        const cellsList = lines.map((l) => l.split(delim).map((c) => c.trim()));
        const firstRowHasNumber = cellsList[0].some((c, idx) => idx > 0 && /^[$€£]?-?\\d+(?:[.,]\\d+)?%?$/.test(c));
        if (firstRowHasNumber) {
          const defaultCols = ["Name", "Budget", "Total Burn", "Budget Health", "Group"];
          const hdr = cellsList[0].map((_, i) => defaultCols[i] || ("Column " + (i + 1)));
          cellsList.unshift(hdr);
        }
        const csvOut = cellsList
          .map((row) => row.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(","))
          .join("\\n");
        void uploadBoardFile(new File([csvOut], "pasted-board.csv", { type: "text/csv" }));
      });
    }

    if (chooseFileBtn && fileInput) {
      chooseFileBtn.addEventListener("click", () => fileInput.click());
      fileInput.addEventListener("change", () => {
        const files = Array.from(fileInput.files || []);
        fileInput.value = "";
        if (files[0]) void uploadBoardFile(files[0]);
      });
    }
    if (uploadDropzone) {
      uploadDropzone.addEventListener("dragover", (e) => {
        e.preventDefault();
        uploadDropzone.classList.add("is-dragover");
      });
      uploadDropzone.addEventListener("dragleave", () => {
        uploadDropzone.classList.remove("is-dragover");
      });
      uploadDropzone.addEventListener("drop", (e) => {
        e.preventDefault();
        uploadDropzone.classList.remove("is-dragover");
        const files = Array.from((e.dataTransfer && e.dataTransfer.files) || []);
        if (files[0]) void uploadBoardFile(files[0]);
      });
    }
    if (resetBoardBtn) {
      resetBoardBtn.addEventListener("click", async () => {
        resetBoardBtn.disabled = true;
        try {
          const res = await fetch("/api/v1/boards/" + encodeURIComponent(boardIdInput.value), {
            method: "DELETE"
          });
          if (res.ok) {
            if (intakeBanner) intakeBanner.hidden = true;
            resetBoardBtn.hidden = true;
            currentCompiledAst = null;
            activateBtn.disabled = true;
            const expBar = document.getElementById("export-deliverables-bar");
            if (expBar) expBar.hidden = true;
            dryrunTableContainer.hidden = true;
            dryrunEmpty.hidden = false;
            showStatusBanner("info", "Board Reset", "Cleared imported board data and restored the sample board.");
            await refreshBoardRuntime();
            window.dispatchEvent(
              new CustomEvent("clearcast:board-changed", {
                detail: { boardName: document.getElementById("kpi-board-name").textContent || CLEARCAST_UI_CONFIG.boardName }
              })
            );
          }
        } finally {
          resetBoardBtn.disabled = false;
        }
      });
    }

    // Lazy-loaded Formula & Rollup Advisor React island
    const openAdvisorBtn = document.getElementById("btn-open-advisor");
    const advisorShell = document.getElementById("advisor-shell");
    const advisorRoot = document.getElementById("cast-advisor-root");
    let advisorLoaded = false;

    async function ensureAdvisorMounted() {
      if (!advisorShell || !advisorRoot) return;
      advisorShell.hidden = false;
      if (!document.getElementById("cc-advisor-css")) {
        const link = document.createElement("link");
        link.id = "cc-advisor-css";
        link.rel = "stylesheet";
        link.href = "/assets/cast-advisor.css";
        document.head.append(link);
      }
      if (!advisorLoaded) {
        advisorLoaded = true;
        try {
          let instanceName = CLEARCAST_UI_CONFIG.advisorInstanceName;
          let token = undefined;
          if (!instanceName) {
            const tokRes = await fetch(
              "/api/v1/boards/" + encodeURIComponent(boardIdInput.value) + "/advisor-token",
              { method: "POST" }
            );
            if (tokRes.ok) {
              const tokData = await tokRes.json();
              instanceName = tokData.advisorInstanceName || "";
              token = tokData.token;
            }
          }
          const mod = await import("/assets/cast-advisor.js");
          if (mod && typeof mod.mountCastAdvisor === "function" && instanceName) {
            mod.mountCastAdvisor(advisorRoot, {
              boardId: boardIdInput.value,
              boardName: document.getElementById("kpi-board-name").textContent || CLEARCAST_UI_CONFIG.boardName,
              advisorInstanceName: instanceName,
              advisorToken: token
            });
          }
        } catch {
          advisorLoaded = false;
          showStatusBanner("warn", "Advisor Unavailable", "Could not load the interactive advisor bundle; use the formula box above.");
        }
      }
    }

    if (openAdvisorBtn) {
      openAdvisorBtn.addEventListener("click", () => {
        if (!advisorShell.hidden && advisorLoaded) {
          advisorShell.hidden = true;
          openAdvisorBtn.textContent = "Open Formula Advisor Chat";
        } else {
          openAdvisorBtn.textContent = "Hide Formula Advisor Chat";
          void ensureAdvisorMounted();
        }
      });
    }

    window.addEventListener("clearcast:proposal-applied", (evt) => {
      const detail = evt.detail;
      if (detail && detail.dryRun) {
        currentCompiledAst = detail.compiledAst || currentCompiledAst;
        renderDryRunReport(detail);
        activateBtn.disabled = false;
        showStatusBanner(
          "success",
          "Advisor Proposal Applied",
          "Updated preview across " +
            detail.dryRun.itemsEvaluated +
            " items (" +
            detail.dryRun.totalCellMutations +
            " cell updates). Download your audit deliverables below."
        );
        void refreshBoardRuntime();
      }
    });

${
      isStandalone
        ? `    (() => {
      try {
        const params = new URLSearchParams(window.location.search || "");
        if (params.get("checkout") === "success") {
          const banner = document.getElementById("checkout-success-banner");
          if (banner) banner.hidden = false;
        }
      } catch {}
      const dismissCheckoutBtn = document.getElementById("btn-dismiss-checkout-banner");
      if (dismissCheckoutBtn) {
        dismissCheckoutBtn.addEventListener("click", () => {
          const banner = document.getElementById("checkout-success-banner");
          if (banner) banner.hidden = true;
        });
      }
    })();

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

    function openWiseDialog() {
      if (!wiseDialog) return;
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
          openWiseDialog();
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
              source: "studio-wise-modal"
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
        : ""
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
        if (!res.ok || !data.ok) {
          currentCompiledAst = null;
          activateBtn.disabled = true;
          const diagMsg =
            data && data.verification && Array.isArray(data.verification.diagnostics) && data.verification.diagnostics[0]
              ? data.verification.diagnostics[0].message
              : null;
          showStatusBanner(
            "danger",
            "Formula Validation Blocked Before Board Write",
            (data && data.error) || diagMsg || "Schema verification rejected the draft rule; your live monday.com columns remain untouched."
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
          '" on This Board (0 monday AI credits on live updates)';
        showStatusBanner(
          "success",
          "10-Item Column Diff Ready",
          'Evaluated ' +
            data.dryRun.itemsEvaluated +
            " items in " +
            data.dryRun.totalExecutionTimeMs +
            "ms (" +
            data.dryRun.totalCellMutations +
            " cell updates previewed). Review the Before → After diff below, then activate when ready."
        );
      } catch {
        showStatusBanner(
          "danger",
          "Network Error During Preview",
          "Could not reach the ClearCast preview endpoint; no monday.com columns were changed."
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
        if (compileBtn.disabled) return;
        const presetId = btn.getAttribute("data-preset-id") || "";
        const presetPrompt = btn.getAttribute("data-prompt") || "";
        promptField.value = presetPrompt;
        promptTouched = false;
        syncActivePresetState(presetId);
        updatePromptGuidance(false);
        selectTab(document.getElementById("tab-compiler"), false);
        btn.disabled = true;
        const label = btn.textContent;
        if (btn.id === "hero-sample") btn.textContent = "Compiling sample…";
        await runCompile(presetPrompt, null, {
          runMode: "sample",
          presetId
        });
        btn.disabled = false;
        if (btn.id === "hero-sample") {
          btn.textContent = label;
          (dryrunTableContainer.hidden ? statusRegion : dryrunTableContainer).scrollIntoView({block: "center"});
        }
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
          snap.quota.webhookExecutionsZeroToken + " runs";
        document.getElementById("kpi-token-quota").textContent = "0 credits";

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
                ? "ACTIVE LIVE SYNC"
                : "PAUSED BY RENAME GUARD") +
              "] — ";
            const desc = document.createElement("span");
            desc.textContent = rcp.ast.description;
            box.append(title, desc);
            recipesEl.append(box);
          });
        }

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
              "Apply Verified Column Remap & Resume Updates (" +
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
                  "Column Remap Applied",
                  'Updated rule "' +
                    al.recipeName +
                    '" to the renamed board column IDs and resumed live column updates.'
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
          strong.textContent = "All Column Bindings Verified: ";
          const span = document.createElement("span");
          span.textContent =
            "If an admin renames or deletes a referenced column, ClearCast pauses writes here and offers a 1-click remap.";
          okBox.append(strong, span);
          driftEl.append(okBox);
        }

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
              "ms · 0 monday AI credits — ";
            const span = document.createElement("span");
            span.textContent =
              entry.status === "executed"
                ? "Updated " +
                  entry.changedColumnsCount +
                  " monday.com column(s): " +
                  JSON.stringify(entry.mutationsPayload)
                : entry.status === "drift_detected"
                  ? "Paused safely on column rename before writing"
                  : "Evaluated cleanly; values already up to date";
            box.append(strong, span);
            ledgerEl.append(box);
          });
        }
      } catch {}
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
            "Formula Activated on Board",
            'Incoming monday.com item and subitem updates will now run "' +
              currentCompiledAst.name +
              '" in <5ms with 0 monday AI credits.'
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
            "Live Column Update Executed in " + data.runtime.totalRuntimeMs + "ms (0 monday AI credits)",
            "Evaluated " +
              data.runtime.evaluatedRecipes +
              " active rule(s) and prepared " +
              data.runtime.executedMutations.length +
              " monday.com column update payload(s)."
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
            "Column Rename Caught & 1-Click Remap Ready",
            data.driftAlertsTriggered.length > 0
              ? data.driftAlertsTriggered[0].alertMessage
              : "Column renamed in board schema. Activate a rule referencing Total Burn to test 1-click column remapping."
          );
          await refreshBoardRuntime();
        }
      } finally {
        simulateDriftBtn.disabled = false;
      }
    });

    if (window.parent && window.parent !== window) {
      window.addEventListener("message", (evt) => {
        if (evt.data && evt.data.method === "events" && evt.data.data && evt.data.data.boardId) {
          const liveBoardId = String(evt.data.data.boardId);
          boardIdInput.value = liveBoardId;
          const badge = document.getElementById("monday-sdk-status");
          badge.className = "pill pill-success";
          badge.textContent = "Live monday.com Board Connected (" + liveBoardId + ")";
          refreshBoardRuntime();
        }
      });
      window.parent.postMessage({ method: "listen", type: "context" }, "*");
    }

    refreshBoardRuntime();
  </script>
  ${opts.local ? "" : '<script defer src="https://ops.pistacks.com/beacon.js" data-app="clearcast-monday"></script>'}
  ${feedbackScript}
</body>
</html>`;
}
