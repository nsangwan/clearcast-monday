export function escapeHtml(raw: unknown): string {
  const str = raw === null || raw === undefined ? "" : String(raw);
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export const CLEARCAST_STYLES = `
@property --fade-start {
  syntax: "<length>";
  inherits: false;
  initial-value: 0px;
}

@property --fade-end {
  syntax: "<length>";
  inherits: false;
  initial-value: 0px;
}

:root {
  color-scheme: light;
  --bg: #f6f7fb;
  --surface: #ffffff;
  --surface-subtle: #f0f3ff;
  --surface-muted: #f8f9fc;
  --border: #d0d4e4;
  --border-strong: #767676;
  --text: #181b34;
  --text-muted: #4b5072;
  --accent: #0073ea;
  --accent-hover: #0060b9;
  --accent-soft: #e6f1fd;
  --success: #00854d;
  --success-bg: #e6f7ef;
  --warn: #9d5000;
  --warn-bg: #fff4e5;
  --danger: #d83a52;
  --danger-bg: #ffeef1;
  --code-bg: #131629;
  --code-text: #e8ecff;
  --radius: 0.75rem;
  --shadow: 0 2px 8px rgb(24 27 52 / 0.06);
}

*, *::before, *::after {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  line-height: 1.55;
  background: var(--bg);
  color: var(--text);
}

a {
  color: var(--accent);
  text-decoration-thickness: 1.5px;
  text-underline-offset: 3px;
}

a:focus-visible,
button:focus-visible,
input:focus-visible,
textarea:focus-visible,
select:focus-visible,
.table-wrapper:focus-visible {
  outline: 3px solid #0b57d0;
  outline-offset: 2px;
}

.site-header {
  background: var(--surface);
  border-block-end: 1px solid var(--border);
  position: sticky;
  inset-block-start: 0;
  z-index: 20;
}

.header-inner {
  max-inline-size: 1320px;
  margin-inline: auto;
  padding: 0.75rem 1.25rem;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.brand-link {
  display: inline-flex;
  align-items: center;
  gap: 0.65rem;
  text-decoration: none;
  color: var(--text);
  font-weight: 700;
  font-size: 1.05rem;
}

.brand-mark {
  display: inline-grid;
  place-items: center;
  inline-size: 2rem;
  block-size: 2rem;
  border-radius: 0.5rem;
  background: linear-gradient(135deg, #0073ea, #00ca72);
  color: #fff;
  font-weight: 800;
  font-size: 0.95rem;
}

.nav-links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  align-items: center;
}

.nav-links a {
  display: inline-flex;
  align-items: center;
  min-block-size: 44px;
  padding: 0.4rem 0.75rem;
  border-radius: 0.5rem;
  text-decoration: none;
  color: var(--text-muted);
  font-weight: 600;
  font-size: 0.92rem;
}

.nav-links a[aria-current="page"],
.nav-links a:hover {
  background: var(--surface-subtle);
  color: var(--accent);
}

.container {
  max-inline-size: 1320px;
  margin-inline: auto;
  padding: 1.5rem 1.25rem 3rem;
}

.hero {
  background: linear-gradient(135deg, #ffffff 0%, #eef4ff 100%);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 1.75rem;
  box-shadow: var(--shadow);
  margin-block-end: 1.5rem;
}

.badge-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-block-end: 0.85rem;
}

.pill {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.28rem 0.7rem;
  border-radius: 999px;
  font-size: 0.82rem;
  font-weight: 700;
  background: var(--accent-soft);
  color: var(--accent);
  border: 1px solid rgb(0 115 234 / 0.25);
}

.pill-success {
  background: var(--success-bg);
  color: var(--success);
  border-color: rgb(0 133 77 / 0.25);
}

.pill-warn {
  background: var(--warn-bg);
  color: var(--warn);
  border-color: rgb(157 80 0 / 0.25);
}

.pill-danger {
  background: var(--danger-bg);
  color: var(--danger);
  border-color: rgb(216 58 82 / 0.25);
}

.hero h1 {
  margin: 0 0 0.6rem;
  font-size: clamp(1.5rem, 2.5vw, 2.2rem);
  line-height: 1.2;
}

.hero p {
  margin: 0;
  max-inline-size: 82ch;
  color: var(--text-muted);
  font-size: 1.02rem;
}

.kpi-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1rem;
  margin-block-start: 1.25rem;
}

.kpi-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 0.65rem;
  padding: 0.95rem 1.1rem;
}

.kpi-label {
  font-size: 0.82rem;
  color: var(--text-muted);
  font-weight: 600;
}

.kpi-value {
  font-size: 1.35rem;
  font-weight: 800;
  margin-block: 0.2rem;
  font-variant-numeric: tabular-nums;
}

.kpi-sub {
  font-size: 0.8rem;
  color: var(--text-muted);
}

/* Modern Web Guidance: Single-row scrolling tablist with ::after border indicator */
.tabs-shell {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  margin-block-end: 1.5rem;
}

.tablist.scroller {
  display: flex;
  overflow-x: auto;
  border-block-end: 1px solid var(--border);
  padding-inline: 0.75rem;
  scroll-snap-type: inline proximity;
  --fade-size: 2.5rem;
  --fade-dir: right;
  --fade-start-pos: 0;
  --fade-end-pos: 100%;
}

.tablist button {
  flex: none;
  scroll-snap-align: start;
  position: relative;
  appearance: none;
  background: transparent;
  border: 0;
  min-block-size: 52px;
  padding: 0.75rem 1rem;
  font: inherit;
  font-weight: 600;
  font-size: 0.95rem;
  color: var(--text-muted);
  cursor: pointer;
}

.tablist button[aria-selected="true"] {
  color: var(--accent);
}

.tablist button[aria-selected="true"]::after {
  content: "";
  position: absolute;
  inset: auto 0 0;
  border-block-end: 3px solid var(--accent);
}

/* Put padding on inner child so hidden="until-found" panels render zero height */
.panel-inner {
  padding: 1.5rem;
}

.studio-grid {
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  gap: 1.5rem;
  align-items: start;
}

.studio-grid > * {
  min-width: 0;
  overflow-wrap: anywhere;
}

@media (max-width: 980px) {
  .studio-grid {
    grid-template-columns: 1fr;
  }
}

.card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 1.25rem;
  box-shadow: var(--shadow);
}

.card h2, .card h3 {
  margin-block: 0 0.5rem;
}

.muted {
  color: var(--text-muted);
  font-size: 0.92rem;
}

/* Modern Web Guidance: Forms & Gestalt Proximity */
.form-group {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 0.3rem;
  margin-block-end: 1.35rem;
}

.form-group label {
  font-weight: 700;
  font-size: 0.95rem;
  color: var(--text);
}

.price-feedback {
  margin-top: 1rem;
  font-size: .9rem;
  max-width: 32rem;
  color: var(--text-muted);
}
.price-feedback summary {
  cursor: pointer;
  text-decoration: underline;
  text-underline-offset: 3px;
  list-style: none;
}
.price-feedback summary::-webkit-details-marker { display: none; }
.price-feedback summary:hover { color: var(--accent-hover); }
.price-feedback form {
  display: grid;
  gap: 14px;
  margin-top: 14px;
}
.price-feedback label {
  display: grid;
  min-width: 0;
  gap: 6px;
  color: var(--text);
}
.price-feedback button { justify-self: start; }
.price-feedback [role=status]:empty { display: none; }

.field-hint {
  font-size: 0.85rem;
  color: var(--text-muted);
}

input[type="text"],
input[type="email"],
textarea,
select {
  font: inherit;
  font-size: max(1rem, 1em);
  padding: 0.75rem 0.85rem;
  min-block-size: 48px;
  border: 1.5px solid var(--border-strong);
  border-radius: 0.55rem;
  background: var(--surface);
  color: var(--text);
  inline-size: 100%;
}

textarea {
  min-block-size: 112px;
  resize: vertical;
}

input:user-invalid,
textarea:user-invalid {
  border-color: var(--danger);
  background: var(--danger-bg);
}

.field-error {
  color: var(--danger);
  font-size: 0.86rem;
  font-weight: 600;
}

.btn-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  align-items: center;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  min-block-size: 48px;
  padding: 0.7rem 1.15rem;
  border-radius: 0.55rem;
  font: inherit;
  font-weight: 700;
  font-size: 0.94rem;
  cursor: pointer;
  border: 1.5px solid transparent;
  text-decoration: none;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}

.btn-primary {
  background: var(--accent);
  color: #ffffff;
}

.btn-primary:hover {
  background: var(--accent-hover);
}

.btn-success {
  background: var(--success);
  color: #ffffff;
}

.btn-success:hover {
  background: #006c3e;
}

.btn-secondary {
  background: var(--surface);
  color: var(--text);
  border-color: var(--border-strong);
}

.btn-secondary:hover {
  background: var(--surface-subtle);
  border-color: var(--accent);
}

.btn-warn {
  background: var(--warn-bg);
  color: var(--warn);
  border-color: rgb(157 80 0 / 0.45);
}

.btn[disabled] {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Modern Web Guidance: Responsive sticky table + @container stacked fallback */
.table-wrapper {
  overflow: auto;
  max-inline-size: 100%;
  max-block-size: min(560px, 78vh);
  container-type: inline-size;
  border: 1px solid var(--border);
  border-radius: 0.65rem;
  background: var(--surface);
}

table {
  inline-size: 100%;
  border-collapse: separate;
  border-spacing: 0;
  font-size: 0.91rem;
  font-variant-numeric: tabular-nums;
}

caption {
  text-align: start;
  padding: 0.75rem 1rem;
  font-weight: 700;
  background: var(--surface-muted);
  border-block-end: 1px solid var(--border);
  color: var(--text);
}

thead {
  position: sticky;
  inset-block-start: 0;
  z-index: 2;
}

thead th {
  background: #eef1f8;
  color: var(--text);
  text-align: start;
  padding: 0.7rem 0.9rem;
  border-block-end: 1px solid var(--border);
  white-space: nowrap;
}

tbody th,
tbody td {
  padding: 0.7rem 0.9rem;
  border-block-end: 1px solid #e7e9f3;
  vertical-align: top;
}

tbody th {
  position: sticky;
  inset-inline-start: 0;
  z-index: 1;
  background: var(--surface);
  text-align: start;
  font-weight: 700;
}

@container (width < 620px) {
  table, thead, tbody, tr, th, td {
    display: block;
  }
  thead {
    display: none;
  }
  tbody tr {
    margin: 0.75rem;
    border: 1px solid var(--border);
    border-radius: 0.5rem;
  }
  tbody th {
    position: sticky;
    inset-block-start: 0;
    background: var(--surface-muted);
  }
  tbody td:nth-child(2)::before {
    content: var(--label-2, "Column") ": ";
    font-weight: 700;
  }
  tbody td:nth-child(3)::before {
    content: var(--label-3, "Before") ": ";
    font-weight: 700;
  }
  tbody td:nth-child(4)::before {
    content: var(--label-4, "After") ": ";
    font-weight: 700;
  }
  tbody td:nth-child(5)::before {
    content: var(--label-5, "Status") ": ";
    font-weight: 700;
  }
}

.diff-before {
  color: var(--text-muted);
  text-decoration: line-through;
}

.diff-after {
  color: var(--success);
  font-weight: 700;
}

.template-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(310px, 1fr));
  gap: 1rem;
}

.template-card {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 0.85rem;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 0.7rem;
  padding: 1.1rem;
}

.template-card h3 {
  margin: 0.25rem 0;
  font-size: 1.02rem;
}

.code-block {
  background: var(--code-bg);
  color: var(--code-text);
  padding: 0.95rem 1.1rem;
  border-radius: 0.6rem;
  overflow-x: auto;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 0.83rem;
  line-height: 1.5;
  max-block-size: 340px;
}

.banner {
  border-radius: 0.6rem;
  padding: 0.9rem 1.1rem;
  margin-block-end: 1rem;
  border: 1px solid var(--border);
  font-size: 0.93rem;
}

.banner-info {
  background: var(--surface-subtle);
  border-color: rgb(0 115 234 / 0.35);
}

.banner-success {
  background: var(--success-bg);
  border-color: rgb(0 133 77 / 0.35);
}

.banner-warn {
  background: var(--warn-bg);
  border-color: rgb(157 80 0 / 0.45);
}

.banner-danger {
  background: var(--danger-bg);
  border-color: rgb(216 58 82 / 0.45);
}

.schema-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-block-top: 0.45rem;
}

.schema-chip {
  font-size: 0.79rem;
  padding: 0.2rem 0.55rem;
  border-radius: 0.35rem;
  background: var(--surface-muted);
  border: 1px solid var(--border);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}

.site-footer {
  border-block-start: 1px solid var(--border);
  background: var(--surface);
  padding: 1.5rem 1.25rem;
  margin-block-start: 2.5rem;
  font-size: 0.88rem;
  color: var(--text-muted);
}

.footer-inner {
  max-inline-size: 1320px;
  margin-inline: auto;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 1rem;
}

.prose-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 2rem;
  box-shadow: var(--shadow);
  max-inline-size: 940px;
}

.prose-card h1 {
  margin-block-start: 0;
}

.prose-card h2 {
  margin-block-start: 1.75rem;
  border-block-end: 1px solid var(--border);
  padding-block-end: 0.35rem;
}

.preset-launcher {
  margin-block-end: 1.15rem;
  padding: 0.95rem 1rem;
  border-radius: 0.65rem;
  background: var(--surface-subtle);
  border: 1px solid rgb(0 115 234 / 0.25);
}

.preset-launcher-heading {
  font-weight: 700;
  font-size: 0.93rem;
  margin-block-end: 0.65rem;
  color: var(--text);
}

.preset-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 0.65rem;
}

.preset-btn {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  text-align: start;
  gap: 0.22rem;
  padding: 0.68rem 0.85rem;
  min-block-size: 48px;
  border-radius: 0.55rem;
  border: 1.5px solid var(--border);
  background: var(--surface);
  color: var(--text);
  font: inherit;
  cursor: pointer;
  transition: border-color 0.15s ease, background-color 0.15s ease, box-shadow 0.15s ease;
}

.preset-btn:hover,
.preset-btn[aria-pressed="true"] {
  border-color: var(--accent);
  background: #ffffff;
  box-shadow: 0 0 0 2px rgb(0 115 234 / 0.16);
}

.preset-btn-meta {
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--accent);
  text-transform: uppercase;
  letter-spacing: 0.03em;
}

.preset-btn-title {
  font-size: 0.9rem;
  font-weight: 700;
  line-height: 1.25;
}

.preset-btn-sub {
  font-size: 0.78rem;
  color: var(--text-muted);
  line-height: 1.3;
}

.field-guidance {
  font-size: 0.84rem;
  font-weight: 600;
  padding: 0.5rem 0.75rem;
  border-radius: 0.45rem;
  border: 1px solid var(--border);
  background: var(--surface-muted);
  color: var(--text-muted);
}

.field-guidance--warn {
  background: var(--warn-bg);
  border-color: rgb(157 80 0 / 0.35);
  color: var(--warn);
}

.field-guidance--ok {
  background: var(--success-bg);
  border-color: rgb(0 133 77 / 0.25);
  color: var(--success);
}

.pro-deliverable-card {
  background: linear-gradient(135deg, #ffffff 0%, #f0f6ff 100%);
  border: 1.5px solid rgb(0 115 234 / 0.35);
  border-inline-start: 5px solid var(--accent);
  border-radius: 0.7rem;
  padding: 1.15rem 1.25rem;
  margin-block-end: 1.15rem;
  box-shadow: var(--shadow);
}

.pro-card-header {
  margin-block-end: 0.45rem;
}

.pro-card-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
  margin-block-end: 0.45rem;
}

.pro-card-title {
  margin: 0;
  font-size: 1.06rem;
  color: var(--text);
}

.pro-card-summary {
  margin: 0 0 0.65rem;
  font-size: 0.92rem;
  color: var(--text-muted);
}

.pro-deliverables-list {
  margin: 0 0 0.95rem;
  padding-inline-start: 1.25rem;
  display: grid;
  gap: 0.35rem;
  font-size: 0.91rem;
  font-weight: 600;
  color: var(--text);
}

.pro-card-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.85rem;
}

.pro-native-note {
  font-size: 0.81rem;
  color: var(--text-muted);
}
`;

export const STANDALONE_CHECKOUT_STYLES = `
.checkout-success-banner {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.85rem 1.25rem;
  background: var(--success-bg);
  border: 1.5px solid rgb(0 133 77 / 0.4);
  border-inline-start: 5px solid var(--success);
  border-radius: var(--radius);
  padding: 1rem 1.2rem;
  margin-block-end: 1.25rem;
}

.checkout-success-banner[hidden] {
  display: none;
}

.checkout-success-banner h2 {
  margin: 0 0 0.3rem;
  font-size: 1.02rem;
  color: var(--success);
}

.checkout-success-banner p {
  margin: 0;
  font-size: 0.91rem;
  color: var(--text);
  max-inline-size: 74ch;
}

.btn-compact {
  min-block-size: 40px;
  padding: 0.45rem 0.85rem;
  font-size: 0.85rem;
}

.standalone-upgrade-card {
  margin-block-start: 1.5rem;
  border-inline-start: 4px solid var(--accent);
}

.standalone-upgrade-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  align-items: center;
  margin-block-start: 0.85rem;
}

.wise-dialog {
  width: min(560px, calc(100vw - 2rem));
  max-height: calc(100vh - 2rem);
  overflow: auto;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 1.4rem 1.5rem;
  background: var(--surface);
  color: var(--text);
  box-shadow: 0 20px 50px rgb(24 27 52 / 0.22);
}

.wise-dialog::backdrop {
  background: rgb(24 27 52 / 0.52);
}

.wise-dialog-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  margin-block-end: 0.65rem;
}

.wise-dialog-header h2 {
  margin: 0;
  font-size: 1.15rem;
}

.wise-form-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 0.85rem;
}

.wise-form-grid .form-group {
  margin-block-end: 0.85rem;
}

.hp-field {
  position: absolute;
  left: -9999px;
  width: 1px;
  height: 1px;
  overflow: hidden;
  opacity: 0;
  pointer-events: none;
}

.wise-invoice-status {
  margin-block-start: 0.85rem;
  font-size: 0.9rem;
  font-weight: 600;
}

.wise-invoice-status.is-error {
  color: var(--danger);
}

.wise-invoice-status.is-success {
  color: var(--success);
}
`;
