import { escapeHtml } from "../ui/styles";
import { MAX_EXPORT_BYTES, type ImmutableVerifiedResult } from "./types";

export const SIGNOFF_REPORT_CSP = "default-src 'none'; style-src 'unsafe-inline'";

function formatVal(v: unknown): string {
  if (v === null || v === undefined || v === "") return "—";
  if (typeof v === "number") return v.toLocaleString("en-US", { maximumFractionDigits: 2 });
  return String(v);
}

/**
 * Generates a self-contained, printable Change-Management Dry-Run Sign-Off Report (.html)
 * with strict CSP (default-src 'none'; style-src 'unsafe-inline') and zero scripts/external assets.
 */
export function buildSignoffReportHtml(result: ImmutableVerifiedResult): string {
  const diffRowsHtml = result.rows
    .flatMap((row) =>
      row.diffs.map(
        (d) => `<tr>
          <td>${escapeHtml(row.group)}</td>
          <td><strong>${escapeHtml(row.itemName)}</strong></td>
          <td>${escapeHtml(d.columnTitle)}</td>
          <td class="num">${escapeHtml(formatVal(d.before))}</td>
          <td class="num after">${escapeHtml(formatVal(d.after))}</td>
          <td><span class="tag ${d.changed ? "tag-chg" : "tag-same"}">${d.changed ? "Updated" : "Unchanged"}</span></td>
        </tr>`
      )
    )
    .join("\n");

  const warningsList = [
    ...(result.intakeSummary?.warnings.map((w) => `[${w.code}] ${w.message}`) ?? []),
    ...result.edgeCaseWarnings
  ];

  const warningsHtml =
    warningsList.length > 0
      ? `<ul>${warningsList.slice(0, 40).map((w) => `<li>${escapeHtml(w)}</li>`).join("")}</ul>`
      : `<p class="muted">Zero edge-case or data-hygiene warnings detected.</p>`;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta http-equiv="Content-Security-Policy" content="${SIGNOFF_REPORT_CSP}">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Change-Management Dry-Run Sign-Off — ${escapeHtml(result.boardName)}</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; padding: 2rem; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #141829; background: #ffffff; line-height: 1.5; font-variant-numeric: tabular-nums; }
    .wrap { max-width: 980px; margin: 0 auto; }
    header { border-bottom: 2px solid #181c32; padding-bottom: 1rem; margin-bottom: 1.25rem; }
    h1 { margin: 0 0 0.25rem; font-size: 1.45rem; color: #181c32; }
    h2 { margin: 1.5rem 0 0.5rem; font-size: 1.05rem; color: #181c32; border-bottom: 1px solid #d5dceb; padding-bottom: 0.25rem; }
    .meta { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 0.75rem; background: #f7f8fc; border: 1px solid #d5dceb; border-radius: 6px; padding: 0.85rem; margin-bottom: 1.25rem; font-size: 0.85rem; }
    .meta strong { display: block; font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.04em; color: #4a536b; }
    table { width: 100%; border-collapse: collapse; font-size: 0.84rem; margin-top: 0.5rem; }
    th, td { padding: 0.45rem 0.6rem; border-bottom: 1px solid #e2e8f0; text-align: left; }
    th { background: #f1f4fb; font-weight: 700; }
    td.num { text-align: right; }
    td.after { color: #0d7a4e; font-weight: 700; }
    .tag { display: inline-block; padding: 0.12rem 0.45rem; border-radius: 999px; font-size: 0.74rem; font-weight: 700; }
    .tag-chg { background: #e6f6ef; color: #0d7a4e; }
    .tag-same { background: #f1f5f9; color: #475569; }
    .muted { color: #4a536b; font-size: 0.88rem; }
    .signoff { margin-top: 2rem; border: 1px solid #cbd5e1; border-radius: 6px; padding: 1rem; display: grid; grid-template-columns: 1fr 1fr; gap: 1.25rem; page-break-inside: avoid; }
    .sig-line { border-bottom: 1px solid #64748b; height: 2rem; margin-top: 0.5rem; }
    @media print {
      body { padding: 0.5in; }
      tr { page-break-inside: avoid; }
    }
  </style>
</head>
<body>
  <div class="wrap">
    <header>
      <h1>Change-Management Dry-Run Sign-Off Report</h1>
      <p class="muted">Board: <strong>${escapeHtml(result.boardName)}</strong> · Rule: <strong>${escapeHtml(result.recipeName)}</strong></p>
    </header>

    <section class="meta">
      <div><strong>Result ID</strong>${escapeHtml(result.id)}</div>
      <div><strong>Board Revision</strong>v${escapeHtml(result.revision)}</div>
      <div><strong>Reference Date</strong>${escapeHtml(result.referenceDate)}</div>
      <div><strong>Coverage</strong>${escapeHtml(result.coverage.itemsEvaluated)} / ${escapeHtml(result.coverage.totalItems)} items (${escapeHtml(result.coverage.mode)})</div>
      <div><strong>Impact</strong>${escapeHtml(result.itemsChanged)} items · ${escapeHtml(result.totalCellMutations)} cell updates</div>
      <div><strong>Identity Provenance</strong>${escapeHtml(result.provenance)}</div>
    </section>

    <h2>Plain-English Rule Specification</h2>
    <p>${escapeHtml(result.prompt)}</p>

    <h2>Before &rarr; After Column Impact (${result.rows.length} items)</h2>
    <table>
      <thead>
        <tr>
          <th>Group</th>
          <th>Item</th>
          <th>Column</th>
          <th style="text-align:right">Before</th>
          <th style="text-align:right">After Preview</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        ${diffRowsHtml}
      </tbody>
    </table>

    <h2>Data Hygiene &amp; Edge-Case Exceptions (${warningsList.length})</h2>
    ${warningsHtml}

    <section class="signoff">
      <div>
        <strong>Prepared By (RevOps / PMO)</strong>
        <div class="sig-line"></div>
        <span class="muted">Name &amp; Date</span>
      </div>
      <div>
        <strong>Approved For Board Rollout By</strong>
        <div class="sig-line"></div>
        <span class="muted">Name &amp; Date</span>
      </div>
    </section>
  </div>
</body>
</html>`;

  if (new TextEncoder().encode(html).byteLength > MAX_EXPORT_BYTES) {
    throw new Error("Generated sign-off report exceeds the 8 MB export size budget.");
  }
  return html;
}
