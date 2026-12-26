import { MAX_EXPORT_BYTES, type ImmutableVerifiedResult } from "./types";

const FORMULA_INJECTION_RE = /^[\s\u0000-\u001F]*[=+\-@\t\r\n]/;

/**
 * RFC-4180 CSV escaping with hardened OWASP spreadsheet formula-injection neutralization
 * (covering leading whitespace/control chars before =,+,-,@) while preserving genuine
 * numeric negatives as plain numbers.
 */
export function formatCsvCell(val: string | number | boolean | null | undefined, isNumeric: boolean = false): string {
  if (val === null || val === undefined) return "";
  if (isNumeric && typeof val === "number" && Number.isFinite(val)) {
    return String(val);
  }
  let text = String(val);
  if (FORMULA_INJECTION_RE.test(text)) {
    text = `'${text}`;
  }
  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

/**
 * Generates a UTF-8 BOM mapping-assisted CSV ready for monday.com Excel/CSV import.
 * Clearly names the matching key column based on identityProvenance.
 */
export function buildComputedImportCsv(result: ImmutableVerifiedResult): string {
  const touchedCols = new Map<string, string>();
  for (const row of result.rows) {
    for (const d of row.diffs) {
      if (!touchedCols.has(d.columnId)) {
        touchedCols.set(d.columnId, d.columnTitle);
      }
    }
  }
  const colEntries = Array.from(touchedCols.entries());
  const matchKeyHeader =
    result.provenance === "native_monday_ids" ? "monday Item ID (Match Key)" : "Item Name (Match Key)";

  const headerCells = [
    formatCsvCell(matchKeyHeader),
    formatCsvCell("Group"),
    ...(result.provenance === "native_monday_ids" ? [formatCsvCell("Item Name")] : []),
    ...colEntries.map(([, title]) => formatCsvCell(title)),
    formatCsvCell("ClearCast Preview Status"),
    formatCsvCell("ClearCast Exceptions & Warnings")
  ];

  const lines: string[] = [headerCells.join(",")];

  for (const row of result.rows) {
    const diffByCol = new Map(row.diffs.map((d) => [d.columnId, d]));
    const cells: string[] = [
      formatCsvCell(result.provenance === "native_monday_ids" ? row.itemId : row.itemName),
      formatCsvCell(row.group),
      ...(result.provenance === "native_monday_ids" ? [formatCsvCell(row.itemName)] : [])
    ];
    for (const [colId] of colEntries) {
      const diff = diffByCol.get(colId);
      // Preserve the row's original value when a conditional recipe did not touch this column
      const val = diff !== undefined ? diff.after : (row.originalValues?.[colId] ?? null);
      const isNum = typeof val === "number" && Number.isFinite(val);
      cells.push(formatCsvCell(val, isNum));
    }
    cells.push(formatCsvCell(row.changed ? "Preview Updated" : "Unchanged"));
    cells.push(formatCsvCell(row.warnings.join("; ")));
    lines.push(cells.join(","));
  }

  const csv = `\uFEFF${lines.join("\r\n")}\r\n`;
  if (new TextEncoder().encode(csv).byteLength > MAX_EXPORT_BYTES) {
    throw new Error("Generated CSV exceeds the 8 MB export size budget.");
  }
  return csv;
}
