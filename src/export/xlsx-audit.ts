import { strToU8, zipSync } from "fflate";
import { roundHalfAwayFromZero } from "../ast/normalize";
import { MAX_EXPORT_BYTES, type ImmutableVerifiedResult } from "./types";

function escapeXml(raw: unknown): string {
  const s = raw === null || raw === undefined ? "" : String(raw);
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")
    // Strip illegal XML 1.0 control chars
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "");
}

function colRef(colIdx: number): string {
  let n = colIdx + 1;
  let out = "";
  while (n > 0) {
    const rem = (n - 1) % 26;
    out = String.fromCharCode(65 + rem) + out;
    n = Math.floor((n - 1) / 26);
  }
  return out;
}

type CellSpec =
  | { kind: "str"; value: string; style?: number }
  | { kind: "num"; value: number; style?: number }
  | { kind: "formula"; formula: string; cached: number; style?: number };

function renderCellXml(rowIdx: number, colIdx: number, cell: CellSpec): string {
  const ref = `${colRef(colIdx)}${rowIdx}`;
  const sAttr = cell.style !== undefined ? ` s="${cell.style}"` : "";
  if (cell.kind === "num") {
    const val = Number.isFinite(cell.value) ? cell.value : 0;
    return `<c r="${ref}"${sAttr}><v>${val}</v></c>`;
  }
  if (cell.kind === "formula") {
    const cached = Number.isFinite(cell.cached) ? cell.cached : 0;
    // OOXML <f> omits leading '='
    const cleanFormula = cell.formula.startsWith("=") ? cell.formula.slice(1) : cell.formula;
    return `<c r="${ref}"${sAttr}><f>${escapeXml(cleanFormula)}</f><v>${cached}</v></c>`;
  }
  return `<c r="${ref}" t="inlineStr"${sAttr}><is><t xml:space="preserve">${escapeXml(cell.value)}</t></is></c>`;
}

function buildSheetXml(rows: CellSpec[][]): string {
  const rowXmls = rows
    .map((cells, rIdx) => {
      const rNum = rIdx + 1;
      const cXml = cells.map((c, cIdx) => renderCellXml(rNum, cIdx, c)).join("");
      return `<row r="${rNum}">${cXml}</row>`;
    })
    .join("");
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetData>${rowXmls}</sheetData>
</worksheet>`;
}

/**
 * Generates a formula-live 4-sheet Dry-Run Impact & Rollup Audit Workbook (.xlsx)
 * directly from an immutable VerifiedResultRecord, with <calcPr fullCalcOnLoad="1"/>
 * and both <f> formulas and cached <v> values.
 */
export function buildXlsxAuditWorkbook(result: ImmutableVerifiedResult): Uint8Array {
  // Sheet 2: Before vs After Diff
  const diffRows: CellSpec[][] = [
    [
      { kind: "str", value: "Item ID", style: 1 },
      { kind: "str", value: "Group", style: 1 },
      { kind: "str", value: "Item Name", style: 1 },
      { kind: "str", value: "Target Column", style: 1 },
      { kind: "str", value: "Before Value", style: 1 },
      { kind: "str", value: "After Preview Value", style: 1 },
      { kind: "str", value: "Numeric Delta", style: 1 },
      { kind: "str", value: "Status", style: 1 },
      { kind: "str", value: "Row Warnings", style: 1 }
    ]
  ];

  const perColumnDelta = new Map<string, number>();
  for (const row of result.rows) {
    for (const diff of row.diffs) {
      const excelRowNum = diffRows.length + 1;
      const beforeIsNum = typeof diff.before === "number" && Number.isFinite(diff.before);
      const afterIsNum = typeof diff.after === "number" && Number.isFinite(diff.after);

      const beforeCell: CellSpec = beforeIsNum
        ? { kind: "num", value: diff.before as number }
        : { kind: "str", value: diff.before === null ? "" : String(diff.before) };
      const afterCell: CellSpec = afterIsNum
        ? { kind: "num", value: diff.after as number }
        : { kind: "str", value: diff.after === null ? "" : String(diff.after) };

      const colLabel = `${diff.columnTitle} (${diff.columnId})`;
      let deltaCell: CellSpec;
      if (beforeIsNum && afterIsNum) {
        const cachedDelta = roundHalfAwayFromZero((diff.after as number) - (diff.before as number), 2);
        perColumnDelta.set(colLabel, roundHalfAwayFromZero((perColumnDelta.get(colLabel) ?? 0) + cachedDelta, 2));
        deltaCell = {
          kind: "formula",
          formula: `ROUND(F${excelRowNum}-E${excelRowNum},2)`,
          cached: cachedDelta
        };
      } else {
        deltaCell = { kind: "str", value: diff.changed ? "Changed" : "Unchanged" };
      }

      diffRows.push([
        { kind: "str", value: row.itemId },
        { kind: "str", value: row.group },
        { kind: "str", value: row.itemName },
        { kind: "str", value: colLabel },
        beforeCell,
        afterCell,
        deltaCell,
        { kind: "str", value: diff.changed ? "Updated" : "Unchanged" },
        { kind: "str", value: row.warnings.join("; ") }
      ]);
    }
  }
  const diffLastRow = Math.max(2, diffRows.length);

  // Sheet 3: Subitems & Rollups
  const subRows: CellSpec[][] = [
    [
      { kind: "str", value: "Parent Item", style: 1 },
      { kind: "str", value: "Group", style: 1 },
      { kind: "str", value: "Source", style: 1 },
      { kind: "str", value: "Child Name", style: 1 },
      { kind: "str", value: "Raw Value", style: 1 },
      { kind: "str", value: "Currency", style: 1 },
      { kind: "str", value: "Exchange Rate", style: 1 },
      { kind: "str", value: "Converted Value", style: 1 },
      { kind: "str", value: "Filter Match", style: 1 }
    ]
  ];

  for (const child of result.children) {
    const t = child.trace;
    const rNum = subRows.length + 1;
    const hasNum = t.numericValue !== null && Number.isFinite(t.numericValue);
    const rawCell: CellSpec = hasNum
      ? { kind: "num", value: t.numericValue! }
      : { kind: "str", value: t.rawValue === null ? "" : String(t.rawValue) };
    const convertedCell: CellSpec =
      hasNum && t.matched
        ? { kind: "formula", formula: `ROUND(E${rNum}*G${rNum},2)`, cached: t.convertedValue }
        : { kind: "num", value: 0 };

    subRows.push([
      { kind: "str", value: child.parentItemName },
      { kind: "str", value: child.parentGroup },
      { kind: "str", value: t.source },
      { kind: "str", value: t.childName },
      rawCell,
      { kind: "str", value: t.currency },
      { kind: "num", value: t.exchangeRate },
      convertedCell,
      { kind: "str", value: t.matched ? (hasNum ? "Included" : "Skipped (Non-Numeric)") : "Excluded" }
    ]);
  }
  const subLastRow = Math.max(2, subRows.length);
  const totalConverted =
    Math.round(
      (result.children.reduce((acc, c) => acc + c.trace.convertedValue, 0) + Number.EPSILON) * 100
    ) / 100;

  // Sheet 4: Data Hygiene & Exceptions
  const exceptionRows: CellSpec[][] = [
    [
      { kind: "str", value: "Category", style: 1 },
      { kind: "str", value: "Severity", style: 1 },
      { kind: "str", value: "Reference", style: 1 },
      { kind: "str", value: "Detail", style: 1 }
    ]
  ];
  if (result.intakeSummary) {
    for (const w of result.intakeSummary.warnings) {
      exceptionRows.push([
        { kind: "str", value: `Intake: ${w.code}` },
        { kind: "str", value: w.severity },
        { kind: "str", value: w.rowRef ?? w.columnTitle ?? "Board" },
        { kind: "str", value: w.message }
      ]);
    }
  }
  for (const w of result.edgeCaseWarnings) {
    exceptionRows.push([
      { kind: "str", value: "Dry-Run Guard" },
      { kind: "str", value: "warning" },
      { kind: "str", value: result.recipeName },
      { kind: "str", value: w }
    ]);
  }
  if (exceptionRows.length === 1) {
    exceptionRows.push([
      { kind: "str", value: "Status" },
      { kind: "str", value: "ok" },
      { kind: "str", value: result.boardName },
      { kind: "str", value: "Zero data-hygiene or dry-run exceptions detected." }
    ]);
  }

  // Sheet 1: Executive Summary (with live cross-sheet formulas + cached values)
  const summaryRows: CellSpec[][] = [
    [
      { kind: "str", value: "ClearCast Dry-Run Impact & Rollup Audit", style: 1 },
      { kind: "str", value: result.boardName, style: 1 }
    ],
    [{ kind: "str", value: "Result ID" }, { kind: "str", value: result.id }],
    [{ kind: "str", value: "Board Revision" }, { kind: "num", value: result.revision }],
    [{ kind: "str", value: "Reference Date" }, { kind: "str", value: result.referenceDate }],
    [{ kind: "str", value: "Rule Name" }, { kind: "str", value: result.recipeName }],
    [{ kind: "str", value: "Identity Provenance" }, { kind: "str", value: result.provenance }],
    [
      { kind: "str", value: "Coverage Mode" },
      { kind: "str", value: `${result.coverage.mode} (${result.coverage.itemsEvaluated}/${result.coverage.totalItems} items)` }
    ],
    [{ kind: "str", value: "Items Evaluated" }, { kind: "num", value: result.itemsEvaluated }],
    [{ kind: "str", value: "Items Changed" }, { kind: "num", value: result.itemsChanged }],
    [
      { kind: "str", value: "Updated Cell Count (Live Formula)" },
      {
        kind: "formula",
        formula: `COUNTIF('Before vs After Diff'!H2:H${diffLastRow},"Updated")`,
        cached: result.totalCellMutations
      }
    ],
    // Per-column numeric deltas (never mixes incompatible units like $ and %)
    ...Array.from(perColumnDelta.entries()).map(([colLabel, cachedSum]): CellSpec[] => [
      { kind: "str", value: `Net Delta — ${colLabel} (Live Formula)` },
      {
        kind: "formula",
        formula: `SUMIF('Before vs After Diff'!D2:D${diffLastRow},"${colLabel.replace(/"/g, '""')}",'Before vs After Diff'!G2:G${diffLastRow})`,
        cached: cachedSum
      }
    ]),
    [
      { kind: "str", value: "Converted Child Rollup Total (Live Formula)" },
      {
        kind: "formula",
        formula: `SUM('Subitems & Rollups'!H2:H${subLastRow})`,
        cached: totalConverted
      }
    ],
    [
      { kind: "str", value: "Exceptions Logged" },
      { kind: "num", value: (result.intakeSummary?.warnings.length ?? 0) + result.edgeCaseWarnings.length }
    ]
  ];

  const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet3.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet4.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
</Types>`;

  const rootRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;

  const workbookXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="Executive Summary" sheetId="1" r:id="rId1"/>
    <sheet name="Before vs After Diff" sheetId="2" r:id="rId2"/>
    <sheet name="Subitems &amp; Rollups" sheetId="3" r:id="rId3"/>
    <sheet name="Data Hygiene &amp; Exceptions" sheetId="4" r:id="rId4"/>
  </sheets>
  <calcPr calcId="191029" fullCalcOnLoad="1"/>
</workbook>`;

  const workbookRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet3.xml"/>
  <Relationship Id="rId4" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet4.xml"/>
  <Relationship Id="rId5" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

  const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="2">
    <font><sz val="11"/><name val="Calibri"/></font>
    <font><b/><sz val="11"/><name val="Calibri"/></font>
  </fonts>
  <fills count="2">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
  </fills>
  <borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="2">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>
  </cellXfs>
</styleSheet>`;

  const zipped = zipSync({
    "[Content_Types].xml": strToU8(contentTypesXml),
    "_rels/.rels": strToU8(rootRelsXml),
    "xl/workbook.xml": strToU8(workbookXml),
    "xl/_rels/workbook.xml.rels": strToU8(workbookRelsXml),
    "xl/styles.xml": strToU8(stylesXml),
    "xl/worksheets/sheet1.xml": strToU8(buildSheetXml(summaryRows)),
    "xl/worksheets/sheet2.xml": strToU8(buildSheetXml(diffRows)),
    "xl/worksheets/sheet3.xml": strToU8(buildSheetXml(subRows)),
    "xl/worksheets/sheet4.xml": strToU8(buildSheetXml(exceptionRows))
  });

  if (zipped.byteLength > MAX_EXPORT_BYTES) {
    throw new Error("Generated audit workbook exceeds the 8 MB export size budget.");
  }
  return zipped;
}
