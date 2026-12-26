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
  --studio-navy: #181c32;
  --studio-navy-2: #232946;
  --studio-line: #323a5e;
  --bg: #f3f5fa;
  --surface: #ffffff;
  --surface-subtle: #eef2ff;
  --surface-muted: #f7f8fc;
  --border: #d5dceb;
  --border-strong: #64748b;
  --text: #141829;
  --text-muted: #4a536b;
  --accent: #4338ca;
  --accent-hover: #3730a3;
  --accent-soft: #eef2ff;
  --success: #0d7a4e;
  --success-bg: #e6f6ef;
  --warn: #9a5b00;
  --warn-bg: #fef3c7;
  --danger: #b42318;
  --danger-bg: #fee4e2;
  --code-bg: #141829;
  --code-text: #e8ecff;
  --radius: 0.75rem;
  --shadow: 0 2px 10px rgb(20 24 41 / 0.06);
}

*, *::before, *::after {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: "Figtree", "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  line-height: 1.54;
  background: var(--bg);
  color: var(--text);
  font-variant-numeric: tabular-nums;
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
  outline: 3px solid #6366f1;
  outline-offset: 2px;
}

.site-header {
  background: var(--studio-navy);
  border-block-end: 1px solid var(--studio-line);
  position: sticky;
  inset-block-start: 0;
  z-index: 20;
  color: #f8fafc;
}

.header-inner {
  max-inline-size: 1280px;
  margin-inline: auto;
  padding: 0.7rem 1.25rem;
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
  color: #ffffff;
  font-weight: 800;
  font-size: 1.02rem;
}

.brand-mark {
  display: inline-grid;
  place-items: center;
  inline-size: 2rem;
  block-size: 2rem;
  border-radius: 0.5rem;
  background: linear-gradient(135deg, #4f46e5, #6366f1);
  border: 1px solid rgb(255 255 255 / 0.22);
  color: #fff;
  font-weight: 800;
  font-size: 0.88rem;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}

.nav-links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  align-items: center;
}

.nav-links a {
  display: inline-flex;
  align-items: center;
  min-block-size: 38px;
  padding: 0.35rem 0.72rem;
  border-radius: 0.5rem;
  text-decoration: none;
  color: #cbd5e1;
  font-weight: 600;
  font-size: 0.86rem;
}

.nav-links a:hover {
  background: var(--studio-navy-2);
  color: #ffffff;
}

.nav-links a[aria-current="page"] {
  background: #4f46e5;
  color: #ffffff;
}

.container {
  max-inline-size: 1280px;
  margin-inline: auto;
  padding: 1.35rem 1.25rem 3rem;
}

.hero {
  background: linear-gradient(150deg, var(--studio-navy) 0%, var(--studio-navy-2) 100%);
  border: 1px solid var(--studio-line);
  border-radius: 1rem;
  padding: 1.5rem;
  color: #f8fafc;
  box-shadow: 0 14px 32px rgb(20 24 41 / 0.16);
  margin-block-end: 1.25rem;
}

.hero-split {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.95fr);
  gap: 1.35rem;
  align-items: start;
}

@media (max-width: 960px) {
  .hero-split {
    grid-template-columns: 1fr;
  }
}

.badge-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
  margin-block-end: 0.75rem;
}

.pill {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.24rem 0.62rem;
  border-radius: 999px;
  font-size: 0.76rem;
  font-weight: 700;
  background: var(--accent-soft);
  color: var(--accent);
  border: 1px solid rgb(67 56 202 / 0.25);
}

.hero .pill {
  background: rgb(99 102 241 / 0.18);
  color: #c7d2fe;
  border-color: rgb(165 180 252 / 0.32);
}

.pill-success {
  background: var(--success-bg);
  color: var(--success);
  border-color: rgb(13 122 78 / 0.25);
}

.hero .pill-success {
  background: rgb(16 185 129 / 0.16);
  color: #6ee7b7;
  border-color: rgb(52 211 153 / 0.35);
}

.pill-warn {
  background: var(--warn-bg);
  color: var(--warn);
  border-color: rgb(154 91 0 / 0.25);
}

.hero .pill-warn {
  background: rgb(245 158 11 / 0.16);
  color: #fde68a;
  border-color: rgb(251 191 36 / 0.35);
}

.pill-danger {
  background: var(--danger-bg);
  color: var(--danger);
  border-color: rgb(180 35 24 / 0.25);
}

.hero h1 {
  margin: 0 0 0.55rem;
  font-size: clamp(1.45rem, 2.5vw, 2.08rem);
  line-height: 1.16;
  letter-spacing: -0.022em;
  color: #ffffff;
}

.hero p {
  margin: 0;
  max-inline-size: 64ch;
  color: #cbd5e1;
  font-size: 0.96rem;
}

.hero p + .btn-row { margin-block-start: 1rem; }

.hero p strong {
  color: #ffffff;
}

/* Before -> After monday.com Board Diff Specimen */
.diff-specimen {
  background: #ffffff;
  color: var(--text);
  border-radius: 0.75rem;
  border: 1px solid #cbd5e1;
  overflow: hidden;
  box-shadow: 0 12px 26px rgb(0 0 0 / 0.24);
}

.diff-specimen__hdr {
  background: #f1f4fb;
  border-block-end: 1px solid var(--border);
  padding: 0.58rem 0.9rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.75rem;
  font-weight: 700;
}

.diff-specimen__hdr code {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  color: var(--accent);
}

.diff-specimen__table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.79rem;
}

.diff-specimen__table th,
.diff-specimen__table td {
  padding: 0.5rem 0.75rem;
  border-block-end: 1px solid #e7eaf3;
  text-align: start;
}

.diff-specimen__table th {
  background: #f8fafc;
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--text-muted);
}

.diff-specimen__foot {
  padding: 0.55rem 0.85rem;
  background: #eef2ff;
  color: #312e81;
  font-size: 0.76rem;
  font-weight: 600;
}

.kpi-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 0.65rem;
  margin-block-start: 1rem;
}

.kpi-card {
  background: rgb(255 255 255 / 0.06);
  border: 1px solid rgb(165 180 252 / 0.22);
  border-radius: 0.6rem;
  padding: 0.65rem 0.85rem;
}

.kpi-label {
  font-size: 0.73rem;
  color: #a5b0ce;
  font-weight: 600;
}

.kpi-value {
  font-size: 1.05rem;
  font-weight: 800;
  color: #ffffff;
  margin-block: 0.12rem;
  font-variant-numeric: tabular-nums;
}

.kpi-sub {
  font-size: 0.72rem;
  color: #94a3b8;
}

.tabs-shell {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  margin-block-end: 1.35rem;
}

.tablist.scroller {
  display: flex;
  overflow-x: auto;
  border-block-end: 1px solid var(--border);
  padding-inline: 0.75rem;
  scroll-snap-type: inline proximity;
}

.tablist button {
  flex: none;
  scroll-snap-align: start;
  position: relative;
  appearance: none;
  background: transparent;
  border: 0;
  min-block-size: 48px;
  padding: 0.68rem 0.95rem;
  font: inherit;
  font-weight: 700;
  font-size: 0.9rem;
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

.panel-inner {
  padding: 1.25rem;
}

.studio-grid {
  display: grid;
  grid-template-columns: 1.2fr 0.8fr;
  gap: 1.25rem;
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
  padding: 1.15rem;
  box-shadow: var(--shadow);
}

.card h2, .card h3 {
  margin-block: 0 0.45rem;
  font-size: 1.08rem;
}

.muted {
  color: var(--text-muted);
  font-size: 0.88rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 0.3rem;
  margin-block-end: 1.1rem;
}

.form-group label {
  font-weight: 700;
  font-size: 0.92rem;
  color: var(--text);
}

.price-feedback {
  margin-top: 0.9rem;
  font-size: .88rem;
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
  gap: 12px;
  margin-top: 12px;
}
.price-feedback label {
  display: grid;
  min-width: 0;
  gap: 5px;
  color: var(--text);
}
.price-feedback button { justify-self: start; }
.price-feedback [role=status]:empty { display: none; }

.field-hint {
  font-size: 0.82rem;
  color: var(--text-muted);
}

input[type="text"],
input[type="email"],
textarea,
select {
  font: inherit;
  font-size: max(0.95rem, 1em);
  padding: 0.65rem 0.8rem;
  min-block-size: 44px;
  border: 1.5px solid var(--border-strong);
  border-radius: 0.5rem;
  background: var(--surface);
  color: var(--text);
  inline-size: 100%;
}

textarea {
  min-block-size: 96px;
  resize: vertical;
}

input:user-invalid,
textarea:user-invalid {
  border-color: var(--danger);
  background: var(--danger-bg);
}

.field-error {
  color: var(--danger);
  font-size: 0.84rem;
  font-weight: 600;
}

.btn-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
  align-items: center;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  min-block-size: 44px;
  padding: 0.6rem 1.05rem;
  border-radius: 0.5rem;
  font: inherit;
  font-weight: 700;
  font-size: 0.9rem;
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
  background: #0a633f;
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
  border-color: rgb(154 91 0 / 0.45);
}

.btn[disabled] {
  opacity: 0.6;
  cursor: not-allowed;
}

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
  font-size: 0.88rem;
  font-variant-numeric: tabular-nums;
}

caption {
  text-align: start;
  padding: 0.7rem 1rem;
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
  padding: 0.65rem 0.85rem;
  border-block-end: 1px solid var(--border);
  white-space: nowrap;
}

tbody th,
tbody td {
  padding: 0.65rem 0.85rem;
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

@media (max-width: 640px) {
  .hero-split {
    grid-template-columns: minmax(0, 1fr);
  }

  .diff-specimen {
    container-type: inline-size;
    --label-2: "Before";
    --label-3: "After Preview";
    overflow-wrap: anywhere;
  }

  .diff-specimen__hdr .pill {
    color: var(--success);
    flex: none;
    white-space: nowrap;
  }

  .diff-specimen__table .diff-before {
    text-decoration: none;
  }

  .tablist.scroller {
    flex-direction: column;
  }

  .tablist button {
    text-align: start;
  }
}

.template-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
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
  padding: 1.05rem;
}

.template-card h3 {
  margin: 0.25rem 0;
  font-size: 1rem;
}

.code-block {
  background: var(--code-bg);
  color: var(--code-text);
  padding: 0.9rem 1rem;
  border-radius: 0.6rem;
  overflow-x: auto;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 0.81rem;
  line-height: 1.5;
  max-block-size: 320px;
}

.banner {
  border-radius: 0.6rem;
  padding: 0.85rem 1rem;
  margin-block-end: 0.9rem;
  border: 1px solid var(--border);
  font-size: 0.9rem;
}

.banner-info {
  background: var(--surface-subtle);
  border-color: rgb(67 56 202 / 0.3);
}

.banner-success {
  background: var(--success-bg);
  border-color: rgb(13 122 78 / 0.35);
}

.banner-warn {
  background: var(--warn-bg);
  border-color: rgb(154 91 0 / 0.45);
}

.banner-danger {
  background: var(--danger-bg);
  border-color: rgb(180 35 24 / 0.45);
}

.schema-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.38rem;
  margin-block-top: 0.45rem;
}

.schema-chip {
  font-size: 0.76rem;
  padding: 0.18rem 0.5rem;
  border-radius: 0.35rem;
  background: var(--surface-muted);
  border: 1px solid var(--border);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}

.upload-dropzone {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.85rem 1rem;
  margin-block-end: 1rem;
  border: 1.5px dashed #818cf8;
  border-radius: 0.65rem;
  background: #f5f7ff;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}

.upload-dropzone.is-dragover {
  background: #e0e7ff;
  border-color: var(--accent);
}

.export-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.55rem;
  padding: 0.8rem 1rem;
  margin-block: 0.85rem;
  border: 1px solid #c7d2fe;
  border-radius: 0.65rem;
  background: #f8faff;
}

.export-bar__label {
  font-weight: 700;
  font-size: 0.86rem;
  color: var(--text);
  margin-inline-end: 0.35rem;
}

.advisor-shell {
  margin-block-start: 1rem;
}

.site-footer {
  border-block-start: 1px solid var(--border);
  background: var(--surface);
  padding: 1.35rem 1.25rem;
  margin-block-start: 2.25rem;
  font-size: 0.85rem;
  color: var(--text-muted);
}

.footer-inner {
  max-inline-size: 1280px;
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
  margin-block-end: 1rem;
  padding: 0.85rem 0.95rem;
  border-radius: 0.65rem;
  background: var(--surface-subtle);
  border: 1px solid rgb(67 56 202 / 0.22);
}

.preset-launcher-heading {
  font-weight: 700;
  font-size: 0.9rem;
  margin-block-end: 0.6rem;
  color: var(--text);
}

.preset-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(195px, 1fr));
  gap: 0.6rem;
}

.preset-btn {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  text-align: start;
  gap: 0.2rem;
  padding: 0.62rem 0.8rem;
  min-block-size: 48px;
  border-radius: 0.5rem;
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
  box-shadow: 0 0 0 2px rgb(67 56 202 / 0.16);
}

.preset-btn-meta {
  font-size: 0.7rem;
  font-weight: 700;
  color: var(--accent);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.preset-btn-title {
  font-size: 0.88rem;
  font-weight: 700;
  line-height: 1.25;
}

.preset-btn-sub {
  font-size: 0.76rem;
  color: var(--text-muted);
  line-height: 1.3;
}

.field-guidance {
  font-size: 0.82rem;
  font-weight: 600;
  padding: 0.45rem 0.7rem;
  border-radius: 0.45rem;
  border: 1px solid var(--border);
  background: var(--surface-muted);
  color: var(--text-muted);
}

.field-guidance--warn {
  background: var(--warn-bg);
  border-color: rgb(154 91 0 / 0.35);
  color: var(--warn);
}

.field-guidance--ok {
  background: var(--success-bg);
  border-color: rgb(13 122 78 / 0.25);
  color: var(--success);
}

.pro-deliverable-card {
  background: linear-gradient(135deg, #ffffff 0%, #eef2ff 100%);
  border: 1.5px solid rgb(67 56 202 / 0.32);
  border-inline-start: 5px solid var(--accent);
  border-radius: 0.7rem;
  padding: 1.1rem 1.2rem;
  margin-block-end: 1.1rem;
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
  font-size: 1.04rem;
  color: var(--text);
}

.pro-card-summary {
  margin: 0 0 0.65rem;
  font-size: 0.9rem;
  color: var(--text-muted);
}

.pro-deliverables-list {
  margin: 0 0 0.9rem;
  padding-inline-start: 1.25rem;
  display: grid;
  gap: 0.32rem;
  font-size: 0.89rem;
  font-weight: 600;
  color: var(--text);
}

.pro-card-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.8rem;
}

.pro-native-note {
  font-size: 0.8rem;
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
  border: 1.5px solid rgb(13 122 78 / 0.4);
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
  font-size: 0.9rem;
  color: var(--text);
  max-inline-size: 74ch;
}

.btn-compact {
  min-block-size: 38px;
  padding: 0.42rem 0.82rem;
  font-size: 0.84rem;
}

.standalone-upgrade-card {
  margin-block-start: 1.35rem;
  border-inline-start: 4px solid var(--accent);
}

.standalone-upgrade-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.7rem;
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
  box-shadow: 0 20px 50px rgb(20 24 41 / 0.24);
}

.wise-dialog::backdrop {
  background: rgb(20 24 41 / 0.55);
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
  font-size: 1.12rem;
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
  font-size: 0.88rem;
  font-weight: 600;
}

.wise-invoice-status.is-error {
  color: var(--danger);
}

.wise-invoice-status.is-success {
  color: var(--success);
}
`;
