import { strToU8, zipSync } from "fflate";
import { describe, expect, it } from "vitest";
import { parseTimelineRange, excelSerialToUtcDate, formatUtcIsoDate } from "../src/ast/date-math";
import { evaluateRecipeOnItem } from "../src/ast/evaluator";
import { normalizeNumericCell, roundHalfAwayFromZero } from "../src/ast/normalize";
import type { BoardSchema, ClearCastRecipeAst, MondayBoardItem } from "../src/ast/types";
import { compileAndVerifyRecipe } from "../src/compiler/compiler";
import { extractCurrencyRatesFromPrompt } from "../src/compiler/pattern-compiler";
import { runBoardDryRun } from "../src/compiler/dry-run";
import { verifyRecipeAst } from "../src/compiler/verifier";
import {
  IntakeLimitError,
  parseMondayCsvBoard,
  parseMondayJsonBoard,
  parseMondayXlsxBoard
} from "../src/intake/board-parser";

function buildMinimalXlsx(sheetRowsXml: string, opts?: { use1904?: boolean }): Uint8Array {
  const workbookXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  ${opts?.use1904 ? '<workbookPr date1904="1"/>' : ""}
  <sheets>
    <sheet name="Q4 Projects" sheetId="1" r:id="rId1"/>
    <sheet name="Updates" sheetId="2" r:id="rId2"/>
  </sheets>
</workbook>`;
  const relsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>
</Relationships>`;
  const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <cellXfs count="2">
    <xf numFmtId="0"/>
    <xf numFmtId="14"/>
  </cellXfs>
</styleSheet>`;
  const sheet1Xml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetData>${sheetRowsXml}</sheetData>
</worksheet>`;
  return zipSync({
    "xl/workbook.xml": strToU8(workbookXml),
    "xl/_rels/workbook.xml.rels": strToU8(relsXml),
    "xl/styles.xml": strToU8(stylesXml),
    "xl/worksheets/sheet1.xml": strToU8(sheet1Xml),
    "xl/worksheets/sheet2.xml": strToU8(`<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData/></worksheet>`)
  });
}

describe("Pillar 1 — Messy Real-World monday.com Data Intake & Hardened Engine", () => {
  it("normalizes mixed currencies, European decimals, accounting negatives, and flags N/A placeholders", () => {
    expect(normalizeNumericCell("$12,500.50")).toEqual({ kind: "valid", value: 12500.5, currency: "USD" });
    expect(normalizeNumericCell("€8.400,50")).toEqual({ kind: "valid", value: 8400.5, currency: "EUR" });
    expect(normalizeNumericCell("£4,200")).toEqual({ kind: "valid", value: 4200, currency: "GBP" });
    expect(normalizeNumericCell("($1,200.25)")).toEqual({ kind: "valid", value: -1200.25, currency: "USD" });
    expect(normalizeNumericCell("85%")).toEqual({ kind: "valid", value: 85, isPercent: true });
    expect(normalizeNumericCell("N/A").kind).toBe("invalid");
    expect(normalizeNumericCell("TBD").kind).toBe("invalid");
    expect(normalizeNumericCell("   ").kind).toBe("missing");
    // Decimal-safe Excel ROUND parity for both signs
    expect(roundHalfAwayFromZero(-1.125, 2)).toBe(-1.13);
    expect(roundHalfAwayFromZero(-10.075, 2)).toBe(-10.08);
    expect(roundHalfAwayFromZero(10.075, 2)).toBe(10.08);
    expect(roundHalfAwayFromZero(1.005, 2)).toBe(1.01);
    expect(roundHalfAwayFromZero(1e-7, 2)).toBe(0);
    expect(roundHalfAwayFromZero(1e19, 2)).toBe(1e19);
  });

  it("parses Timeline ranges without discarding end dates and converts 1900/1904 Excel serial dates", () => {
    expect(parseTimelineRange("2026-12-01 - 2026-12-15")).toEqual({
      startDate: "2026-12-01",
      endDate: "2026-12-15"
    });
    const d1900 = excelSerialToUtcDate(46357, false);
    expect(d1900 ? formatUtcIsoDate(d1900) : null).toBe("2026-12-01");
    const d1904 = excelSerialToUtcDate(1, true);
    expect(d1904 ? formatUtcIsoDate(d1904) : null).toBe("1904-01-02");
  });

  it("parses multi-group .xlsx export with nested Subitems, Excel serial dates, Timeline split, and status drift", () => {
    const rowsXml = `
      <row r="1"><c r="A1" t="inlineStr"><is><t>Agency Q4 Delivery Board</t></is></c></row>
      <row r="2"><c r="A2" t="inlineStr"><is><t>Active Retainers</t></is></c></row>
      <row r="3">
        <c r="A3" t="inlineStr"><is><t>Name</t></is></c>
        <c r="B3" t="inlineStr"><is><t>Budget</t></is></c>
        <c r="C3" t="inlineStr"><is><t>Total Burn</t></is></c>
        <c r="D3" t="inlineStr"><is><t>Status</t></is></c>
        <c r="E3" t="inlineStr"><is><t>Timeline</t></is></c>
        <c r="F3" t="inlineStr"><is><t>Due Date</t></is></c>
      </row>
      <row r="4">
        <c r="A4" t="inlineStr"><is><t>Acme Redesign</t></is></c>
        <c r="B4" t="inlineStr"><is><t>$50,000</t></is></c>
        <c r="C4"><v>0</v></c>
        <c r="D4" t="inlineStr"><is><t> On Track </t></is></c>
        <c r="E4" t="inlineStr"><is><t>2026-12-01 - 2026-12-15</t></is></c>
        <c r="F4" s="1"><v>46371</v></c>
      </row>
      <row r="5">
        <c r="A5" t="inlineStr"><is><t>Subitems</t></is></c>
        <c r="B5" t="inlineStr"><is><t>Name</t></is></c>
        <c r="C5" t="inlineStr"><is><t>Cost</t></is></c>
        <c r="D5" t="inlineStr"><is><t>Status</t></is></c>
      </row>
      <row r="6">
        <c r="B6" t="inlineStr"><is><t>Design Sprint</t></is></c>
        <c r="C6" t="inlineStr"><is><t>€10.000,00</t></is></c>
        <c r="D6" t="inlineStr"><is><t>Approved</t></is></c>
      </row>
      <row r="7">
        <c r="B7" t="inlineStr"><is><t>QA Pass</t></is></c>
        <c r="C7" t="inlineStr"><is><t>N/A</t></is></c>
        <c r="D7" t="inlineStr"><is><t>Approved</t></is></c>
      </row>
      <row r="8"><c r="A8" t="inlineStr"><is><t>Completed Projects</t></is></c></row>
      <row r="9">
        <c r="A9" t="inlineStr"><is><t>Name</t></is></c>
        <c r="B9" t="inlineStr"><is><t>Budget</t></is></c>
        <c r="C9" t="inlineStr"><is><t>Total Burn</t></is></c>
        <c r="D9" t="inlineStr"><is><t>Status</t></is></c>
        <c r="E9" t="inlineStr"><is><t>Timeline</t></is></c>
        <c r="F9" t="inlineStr"><is><t>Due Date</t></is></c>
      </row>
      <row r="10">
        <c r="A10" t="inlineStr"><is><t>Sum</t></is></c>
        <c r="B10" t="inlineStr"><is><t>$12,000</t></is></c>
        <c r="C10"><v>4000</v></c>
        <c r="D10" t="inlineStr"><is><t>on track</t></is></c>
        <c r="E10" t="inlineStr"><is><t>2026-12-05 - 2026-12-20</t></is></c>
        <c r="F10" s="1"><v>46376</v></c>
      </row>
    `;
    const xlsx = buildMinimalXlsx(rowsXml);
    const parsed = parseMondayXlsxBoard(xlsx, "agency-q4.xlsx", "board-xlsx-1");

    expect(parsed.schema.boardName).toBe("Agency Q4 Delivery Board");
    expect(parsed.reconciliation.importedParents).toBe(2); // Real item named "Sum" preserved!
    expect(parsed.reconciliation.importedSubitems).toBe(2);
    expect(parsed.reconciliation.groupsDetected).toEqual(["Active Retainers", "Completed Projects"]);
    expect(parsed.items[0]!.subitems?.length).toBe(2);
    expect(parsed.items[0]!.values.due_date).toBe("2026-12-15");
    expect(parsed.items[0]!.values.timeline_start).toBe("2026-12-01");
    expect(parsed.items[0]!.values.timeline_end).toBe("2026-12-15");
    expect(parsed.reconciliation.warnings.some((w) => w.code === "TIMELINE_SPLIT")).toBe(true);
    expect(parsed.reconciliation.warnings.some((w) => w.code === "STATUS_CASE_DRIFT")).toBe(true);
    expect(parsed.reconciliation.warnings.some((w) => w.code === "NON_NUMERIC_PLACEHOLDER")).toBe(true);
  });

  it("parses hierarchical CSV with BOM, semicolon delimiter, and Mirror display-only warning", () => {
    const csv = [
      "\uFEFFName;Group;Item Type;Parent Item;Budget;Mirror Cost",
      "Alpha Launch;Q4;Item;;$40,000;$12,000, $8,000",
      "Vendor A;Q4;Subitem;Alpha Launch;$12,000;"
    ].join("\r\n");
    const parsed = parseMondayCsvBoard(csv, "alpha.csv", "board-csv-1");
    expect(parsed.reconciliation.importedParents).toBe(1);
    expect(parsed.reconciliation.importedSubitems).toBe(1);
    expect(parsed.reconciliation.warnings.some((w) => w.code === "MIRROR_DISPLAY_ONLY")).toBe(true);
  });

  it("parses monday.com GraphQL JSON with native IDs, multi-board warning, and incomplete pagination flag", () => {
    const gql = JSON.stringify({
      data: {
        boards: [
          {
            id: "987654321",
            name: "RevOps Pipeline",
            columns: [{ id: "deal_val", title: "Deal Value", type: "numbers" }],
            items_page: {
              cursor: "next_page_cursor_abc",
              items: [
                {
                  id: "111222333",
                  name: "Enterprise Deal",
                  group: { title: "Commit" },
                  column_values: [{ id: "deal_val", text: "120000" }]
                }
              ]
            }
          },
          { id: "999999999", name: "Secondary Board", columns: [], items_page: { items: [] } }
        ]
      }
    });
    const parsed = parseMondayJsonBoard(gql, "gql.json", "board-gql");
    expect(parsed.reconciliation.identityProvenance).toBe("native_monday_ids");
    expect(parsed.reconciliation.complete).toBe(false);
    expect(parsed.reconciliation.warnings.some((w) => w.code === "INCOMPLETE_PAGINATION")).toBe(true);
    expect(parsed.reconciliation.warnings.some((w) => w.code === "MULTI_BOARD_TRUNCATED")).toBe(true);
  });

  it("rejects oversized compressed uploads with IntakeLimitError", () => {
    const oversized = new Uint8Array(2 * 1024 * 1024 + 10);
    expect(() => parseMondayXlsxBoard(oversized, "huge.xlsx", "b1")).toThrow(IntakeLimitError);
  });

  it("detects circular column dependencies while allowing intentional sequential self-updates", () => {
    const schema: BoardSchema = {
      boardId: "cyc",
      boardName: "Cycle Test",
      columns: [
        { id: "col_a", title: "Col A", type: "numbers" },
        { id: "col_b", title: "Col B", type: "numbers" }
      ],
      subitemColumns: [],
      connectedBoardColumns: []
    };

    const cyclicAst: ClearCastRecipeAst = {
      version: "1.0",
      name: "Cyclic Rule",
      description: "A depends on B and B depends on A",
      triggerSources: ["item"],
      actions: [
        { kind: "SET_COLUMN", targetColumnId: "col_a", expression: { op: "COLUMN_REF", columnId: "col_b" } },
        { kind: "SET_COLUMN", targetColumnId: "col_b", expression: { op: "COLUMN_REF", columnId: "col_a" } }
      ]
    };
    const cycRes = verifyRecipeAst(cyclicAst, schema);
    expect(cycRes.valid).toBe(false);
    expect(cycRes.diagnostics.some((d) => d.code === "CIRCULAR_COLUMN_DEPENDENCY")).toBe(true);

    const selfUpdateAst: ClearCastRecipeAst = {
      version: "1.0",
      name: "10% Uplift",
      description: "Sequential self-update",
      triggerSources: ["item"],
      actions: [
        {
          kind: "SET_COLUMN",
          targetColumnId: "col_a",
          expression: {
            op: "MUL",
            left: { op: "COLUMN_REF", columnId: "col_a" },
            right: { op: "LITERAL", value: 1.1 }
          }
        }
      ]
    };
    expect(verifyRecipeAst(selfUpdateAst, schema).valid).toBe(true);
  });

  it("evaluates full boards beyond 10 items (items 11..35) and excludes N/A from AVG_WHERE denominator", async () => {
    const schema: BoardSchema = {
      boardId: "full-35",
      boardName: "35-Item Board",
      columns: [
        { id: "total_burn", title: "Total Burn", type: "numbers" },
        { id: "avg_cost", title: "Avg Cost", type: "numbers" }
      ],
      subitemColumns: [{ id: "sub_cost", title: "Cost", type: "numbers" }],
      connectedBoardColumns: []
    };
    const items: MondayBoardItem[] = Array.from({ length: 35 }, (_, i) => ({
      id: `item-${i + 1}`,
      name: `Project ${i + 1}`,
      group: i < 20 ? "Group A" : "Group B",
      values: { total_burn: 0, avg_cost: 0 },
      subitems: [
        { id: `s-${i}-1`, name: "Valid", values: { sub_cost: i === 34 ? "€100" : "$100" } },
        { id: `s-${i}-2`, name: "Placeholder", values: { sub_cost: "N/A" } }
      ]
    }));

    const ast: ClearCastRecipeAst = {
      version: "1.0",
      name: "Avg & Sum",
      description: "Test full board",
      triggerSources: ["item", "subitem"],
      actions: [
        {
          kind: "SET_COLUMN",
          targetColumnId: "avg_cost",
          expression: { op: "AVG_WHERE", source: "subitems", targetColumnId: "sub_cost", onEmpty: 0 }
        }
      ]
    };

    const dryRun = runBoardDryRun(ast, schema, items, { maxItems: 500, mode: "full", revision: 3 });
    expect(dryRun.itemsEvaluated).toBe(35);
    expect(dryRun.coverage?.complete).toBe(true);
    expect(dryRun.rows[34]!.diffs[0]!.after).toBe(100); // N/A excluded from denominator!

    // Invalid AST never executes in compileAndVerifyRecipe
    const emptySchema: BoardSchema = {
      boardId: "empty",
      boardName: "Empty",
      columns: [],
      subitemColumns: [],
      connectedBoardColumns: []
    };
    const badRes = await compileAndVerifyRecipe({
      prompt: "Sum subitem costs into Total Burn",
      schema: emptySchema,
      items: []
    });
    expect(badRes.verification.valid).toBe(false);
    expect(badRes.dryRun.itemsEvaluated).toBe(0);
    // Direct evaluateRecipeOnItem with embedded EUR currency conversion
    const eval35 = evaluateRecipeOnItem(
      {
        version: "1.0",
        name: "EUR Sum",
        description: "Embedded currency",
        triggerSources: ["subitem"],
        actions: [
          {
            kind: "SET_COLUMN",
            targetColumnId: "total_burn",
            expression: {
              op: "SUM_WHERE",
              source: "subitems",
              targetColumnId: "sub_cost",
              currencyConversion: { currencyColumnId: "sub_currency", rates: { USD: 1, EUR: 1.08 } }
            }
          }
        ]
      },
      schema,
      items[34]!
    );
    expect(eval35.mutations[0]!.after).toBe(108);
  });

  it("handles currency-bearing numeric comparisons (€20 > 100 is false) and rejects malformed commas", () => {
    expect(normalizeNumericCell("1,23,45").kind).toBe("invalid");
    const schema: BoardSchema = {
      boardId: "cmp-eur",
      boardName: "EUR Compare",
      columns: [
        { id: "amount", title: "Amount", type: "numbers" },
        { id: "flag", title: "Flag", type: "status", labels: ["High", "Low"] }
      ],
      subitemColumns: [],
      connectedBoardColumns: []
    };
    const res = evaluateRecipeOnItem(
      {
        version: "1.0",
        name: "EUR Compare",
        description: "Compare €20 > 100",
        triggerSources: ["item"],
        actions: [
          {
            kind: "SET_COLUMN",
            targetColumnId: "flag",
            expression: {
              op: "IF",
              condition: {
                op: "CMP",
                comparator: "GT",
                left: { op: "COLUMN_REF", columnId: "amount" },
                right: { op: "LITERAL", value: 100 }
              },
              thenExpr: { op: "LITERAL", value: "High" },
              elseExpr: { op: "LITERAL", value: "Low" }
            }
          }
        ]
      },
      schema,
      { id: "i1", name: "Small EUR", values: { amount: "€20", flag: "High" } }
    );
    expect(res.mutations[0]!.after).toBe("Low");
  });

  it("resolves CSV forward parent references, flags missing parents, preserves sparse XLSX items, and rejects 501-item JSON", () => {
    const csv = [
      "Name,Parent Item,Cost",
      "Alpha,,0",
      "ChildOfBeta,Beta,500",
      "OrphanChild,MissingParent,200",
      "Beta,,0"
    ].join("\n");
    const parsedCsv = parseMondayCsvBoard(csv, "forward.csv", "b-fwd");
    expect(parsedCsv.items.find((i) => i.name === "Beta")?.subitems?.length).toBe(1);
    expect(parsedCsv.items.find((i) => i.name === "Alpha")?.subitems ?? []).toHaveLength(0);
    expect(parsedCsv.reconciliation.unresolvedRows).toBe(1);
    expect(parsedCsv.reconciliation.complete).toBe(false);
    expect(parsedCsv.reconciliation.identityProvenance).not.toBe("native_monday_ids");

    // Sparse XLSX item (only Name populated) must NOT be dropped as a group banner
    const sparseXlsx = buildMinimalXlsx(`
      <row r="1"><c r="A1" t="inlineStr"><is><t>Name</t></is></c><c r="B1" t="inlineStr"><is><t>Cost</t></is></c></row>
      <row r="2"><c r="A2" t="inlineStr"><is><t>Alpha</t></is></c></row>
      <row r="3"><c r="A3" t="inlineStr"><is><t>Beta</t></is></c><c r="B3"><v>15</v></c></row>
    `);
    const parsedSparse = parseMondayXlsxBoard(sparseXlsx, "sparse.xlsx", "b-sparse");
    expect(parsedSparse.items.map((i) => i.name)).toEqual(["Alpha", "Beta"]);

    // 501-item JSON rejected instead of silently truncated
    const tooMany = JSON.stringify({
      schema: { boardId: "x", boardName: "Big", columns: [{ id: "a", title: "A", type: "numbers" }], subitemColumns: [], connectedBoardColumns: [] },
      items: Array.from({ length: 501 }, (_, i) => ({ id: `i${i}`, name: `Item ${i}`, values: { a: i } }))
    });
    expect(() => parseMondayJsonBoard(tooMany, "big.json", "b-big")).toThrow(IntakeLimitError);

    // Malformed native JSON rejected
    expect(() => parseMondayJsonBoard(JSON.stringify({ schema: {}, items: [] }), "bad.json", "b-bad")).toThrow(IntakeLimitError);

    // Malformed GraphQL items_page.items rejected
    expect(() =>
      parseMondayJsonBoard(
        JSON.stringify({ data: { boards: [{ id: "123", name: "Bad", columns: [], items_page: { items: "oops" } }] } }),
        "bad-gql.json",
        "b-bad-gql"
      )
    ).toThrow(IntakeLimitError);

    // Ambiguous duplicate same-group CSV parents mark child unresolved
    const dupCsv = [
      "Name,Group,Parent Item,Cost",
      "DupParent,Q4,,100",
      "DupParent,Q4,,200",
      "AmbigChild,Q4,DupParent,50"
    ].join("\n");
    const parsedDup = parseMondayCsvBoard(dupCsv, "dup.csv", "b-dup");
    expect(parsedDup.reconciliation.unresolvedRows).toBe(1);
    expect(parsedDup.reconciliation.complete).toBe(false);
  });

  it("blocks cross-recipe circular dependencies even when generated by Workers AI stub", async () => {
    const schema: BoardSchema = {
      boardId: "ai-cyc",
      boardName: "AI Cycle",
      columns: [
        { id: "col_a", title: "Col A", type: "numbers" },
        { id: "col_b", title: "Col B", type: "numbers" }
      ],
      subitemColumns: [],
      connectedBoardColumns: []
    };
    const existingActive: ClearCastRecipeAst = {
      version: "1.0",
      name: "B from A",
      description: "B reads A",
      triggerSources: ["item"],
      actions: [{ kind: "SET_COLUMN", targetColumnId: "col_b", expression: { op: "COLUMN_REF", columnId: "col_a" } }]
    };
    const cyclicCandidate: ClearCastRecipeAst = {
      version: "1.0",
      name: "A from B",
      description: "A reads B",
      triggerSources: ["item"],
      actions: [{ kind: "SET_COLUMN", targetColumnId: "col_a", expression: { op: "COLUMN_REF", columnId: "col_b" } }]
    };
    const res = await compileAndVerifyRecipe({
      prompt: "Set Col A equal to Col B",
      schema,
      items: [{ id: "i1", name: "Item 1", values: { col_a: 10, col_b: 20 } }],
      existingActiveRecipes: [existingActive],
      aiGenerator: {
        async generateJsonAst() {
          return { rawText: JSON.stringify(cyclicCandidate), tokensUsed: 10 };
        }
      }
    });
    expect(res.verification.valid).toBe(false);
    expect(
      res.verifierTurns.some((t) =>
        t.diagnostics.some((d) => d.code === "CIRCULAR_COLUMN_DEPENDENCY")
      )
    ).toBe(true);
    expect(res.dryRun.itemsEvaluated).toBe(0);
  });

  it("never misparses 'USD, EUR x 1.08, GBP x 1.27' as USD=1.08 and preserves At Risk on imported status columns", async () => {
    const rates = extractCurrencyRatesFromPrompt(
      "keep Approved subitem Total Burn USD, EUR x 1.08, GBP x 1.27 and Utilization %"
    );
    expect(rates).toEqual({ USD: 1, EUR: 1.08, GBP: 1.27 });

    // Imported board where existing rows only have "On Track" and "Watch" MUST still allow writing "At Risk"
    const xlsx = buildMinimalXlsx(`
      <row r="1"><c r="A1" t="inlineStr"><is><t>Name</t></is></c><c r="B1" t="inlineStr"><is><t>Budget</t></is></c><c r="C1" t="inlineStr"><is><t>Total Burn</t></is></c><c r="D1" t="inlineStr"><is><t>Budget Health</t></is></c></row>
      <row r="2"><c r="A2" t="inlineStr"><is><t>Meridian</t></is></c><c r="B2"><v>60000</v></c><c r="C2"><v>15000</v></c><c r="D2" t="inlineStr"><is><t>On Track</t></is></c></row>
      <row r="3"><c r="A3" t="inlineStr"><is><t>Subitems</t></is></c><c r="B3" t="inlineStr"><is><t>Name</t></is></c><c r="C3" t="inlineStr"><is><t>Cost</t></is></c><c r="D3" t="inlineStr"><is><t>Currency</t></is></c><c r="E3" t="inlineStr"><is><t>Status</t></is></c></row>
      <row r="4"><c r="B4" t="inlineStr"><is><t>Infra</t></is></c><c r="C4"><v>32000</v></c><c r="D4" t="inlineStr"><is><t>USD</t></is></c><c r="E4" t="inlineStr"><is><t>Approved</t></is></c></row>
      <row r="5"><c r="B5" t="inlineStr"><is><t>Audit</t></is></c><c r="C5"><v>20000</v></c><c r="D5" t="inlineStr"><is><t>EUR</t></is></c><c r="E5" t="inlineStr"><is><t>Approved</t></is></c></row>
      <row r="6"><c r="A6" t="inlineStr"><is><t>Sandbox</t></is></c><c r="B6"><v>0</v></c><c r="C6"><v>0</v></c><c r="D6" t="inlineStr"><is><t>Watch</t></is></c></row>
    `);
    const parsed = parseMondayXlsxBoard(xlsx, "meridian.xlsx", "b-meridian");
    const compiled = await compileAndVerifyRecipe({
      prompt: "Sum Approved subitem Cost (EUR at 1.08, GBP at 1.27) into Total Burn and set Budget Health to At Risk above 85% of Budget",
      schema: parsed.schema,
      items: parsed.items,
      maxDryRunItems: 500,
      coverageMode: "full"
    });
    expect(compiled.verification.valid).toBe(true);
    const meridian = compiled.dryRun.rows.find((r) => r.itemName === "Meridian")!;
    expect(meridian.diffs.find((d) => d.columnId === "total_burn")?.after).toBe(53600);
    expect(meridian.diffs.find((d) => d.columnId === "budget_health")?.after).toBe("At Risk");
  });
});
