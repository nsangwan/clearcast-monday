import { Unzip, UnzipInflate } from "fflate";
import {
  excelSerialToUtcDate,
  formatUtcIsoDate,
  parseTimelineRange,
  parseUtcIsoDate
} from "../ast/date-math";
import { normalizeNumericCell } from "../ast/normalize";
import type {
  BoardSchema,
  IdentityProvenance,
  IntakeReconciliation,
  IntakeWarning,
  MondayBoardItem,
  MondayChildRow,
  MondayColumnSchema,
  MondayColumnType,
  MondayRowValues,
  MondayScalar
} from "../ast/types";

export const INTAKE_LIMITS = {
  maxCompressedBytes: 2 * 1024 * 1024, // 2 MB
  maxTextBytes: 2 * 1024 * 1024, // 2 MB
  maxZipEntries: 64,
  maxEntryDecompressedBytes: 5 * 1024 * 1024, // 5 MB
  maxTotalDecompressedBytes: 10 * 1024 * 1024, // 10 MB
  maxCells: 50_000,
  maxCellChars: 4096,
  maxColumns: 60,
  maxParentItems: 500,
  maxSubitems: 2000,
  maxConnectedItems: 1000,
  maxSerializedBoardBytes: 4 * 1024 * 1024 // 4 MB
} as const;

// Native JSON imports can exceed the REST preview limits. Check their structure
// independently, including boards saved before nested entries were validated.
export function boardInputProblem(schema: BoardSchema, items: MondayBoardItem[]) {
  for (const key of ["columns", "subitemColumns", "connectedBoardColumns"] as const) {
    const columns = schema[key];
    if (!Array.isArray(columns)) return { rule: "INVALID_SCHEMA", reason: `schema.${key} must be an array.` };
    const index = columns.findIndex(col => typeof col?.id !== "string" || !col.id.trim() ||
      typeof col.title !== "string" || typeof col.type !== "string");
    if (index !== -1) return {
      rule: "INVALID_SCHEMA",
      reason: `schema.${key}[${index}] must be a column object with a non-empty id, string title and string type.`
    };
  }

  const validRow = (row: MondayChildRow) => typeof row?.id === "string" && row.id.trim() &&
    row.values && typeof row.values === "object" && !Array.isArray(row.values);
  for (const [i, item] of items.entries()) {
    if (!validRow(item) || typeof item.name !== "string") {
      return { rule: "INVALID_ITEMS", reason: `items[${i}] needs a non-empty id, string name and values object.` };
    }
    for (const key of ["subitems", "connectedItems"] as const) {
      const rows = item[key];
      if (rows === undefined) continue;
      if (!Array.isArray(rows)) return { rule: "INVALID_ITEMS", reason: `items[${i}].${key} must be an array.` };
      const index = rows.findIndex(row => !validRow(row));
      if (index !== -1) return {
        rule: "INVALID_ITEMS",
        reason: `items[${i}].${key}[${index}] must be a row object with a non-empty id and values object.`
      };
    }
  }
}

export interface ParsedBoardImport {
  schema: BoardSchema;
  items: MondayBoardItem[];
  reconciliation: IntakeReconciliation;
  serializedBytes: number;
}

export class IntakeLimitError extends Error {
  readonly code: string;
  constructor(code: string, message: string) {
    super(message);
    this.name = "IntakeLimitError";
    this.code = code;
  }
}

function slugifyColumnId(title: string, used: Set<string>): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 40) || "col";
  let cand = base;
  let i = 2;
  while (used.has(cand)) {
    cand = `${base}_${i++}`;
  }
  used.add(cand);
  return cand;
}

function decodeXmlEntities(raw: string): string {
  return raw
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex: string) => {
      const cp = parseInt(hex, 16);
      return Number.isFinite(cp) ? String.fromCodePoint(cp) : "";
    })
    .replace(/&#(\d+);/g, (_, dec: string) => {
      const cp = parseInt(dec, 10);
      return Number.isFinite(cp) ? String.fromCodePoint(cp) : "";
    })
    .replace(/&amp;/g, "&");
}

function colLettersToIndex(letters: string): number {
  let idx = 0;
  for (let i = 0; i < letters.length; i++) {
    idx = idx * 26 + (letters.charCodeAt(i) - 64);
  }
  return idx - 1;
}

/**
 * Streaming-bounded ZIP extraction for OOXML .xlsx files.
 * Enforces entry count, per-entry actual inflated bytes, and cumulative actual inflated bytes
 * DURING decompression (never trusting ZIP header metadata alone).
 */
function extractAllowlistedXlsxParts(bytes: Uint8Array): Map<string, string> {
  if (bytes.byteLength > INTAKE_LIMITS.maxCompressedBytes) {
    throw new IntakeLimitError(
      "FILE_TOO_LARGE",
      `Uploaded workbook exceeds the ${Math.round(INTAKE_LIMITS.maxCompressedBytes / (1024 * 1024))} MB limit.`
    );
  }

  const parts = new Map<string, string>();
  const decoder = new TextDecoder("utf-8");
  let entryCount = 0;
  let totalInflated = 0;
  let abortErr: Error | null = null;

  const isAllowlisted = (name: string): boolean => {
    const norm = name.replace(/^\/+/, "");
    return (
      norm === "[Content_Types].xml" ||
      norm === "xl/workbook.xml" ||
      norm === "xl/_rels/workbook.xml.rels" ||
      norm === "xl/sharedStrings.xml" ||
      norm === "xl/styles.xml" ||
      /^xl\/worksheets\/sheet\d+\.xml$/i.test(norm)
    );
  };

  const unzipper = new Unzip((file) => {
    if (abortErr) return;
    entryCount++;
    if (entryCount > INTAKE_LIMITS.maxZipEntries) {
      abortErr = new IntakeLimitError(
        "ZIP_TOO_MANY_ENTRIES",
        `Workbook archive contains more than ${INTAKE_LIMITS.maxZipEntries} entries.`
      );
      return;
    }
    const normName = file.name.replace(/^\/+/, "");
    if (!isAllowlisted(normName)) {
      return;
    }
    const chunks: Uint8Array[] = [];
    let entryBytes = 0;
    file.ondata = (err, data, final) => {
      if (abortErr) return;
      if (err) {
        abortErr = new IntakeLimitError("INVALID_XLSX", `Could not decompress "${normName}": ${err.message}`);
        return;
      }
      entryBytes += data.byteLength;
      totalInflated += data.byteLength;
      if (entryBytes > INTAKE_LIMITS.maxEntryDecompressedBytes) {
        abortErr = new IntakeLimitError(
          "ENTRY_DECOMPRESSION_LIMIT",
          `Worksheet part "${normName}" exceeded 5 MB decompressed limit.`
        );
        return;
      }
      if (totalInflated > INTAKE_LIMITS.maxTotalDecompressedBytes) {
        abortErr = new IntakeLimitError(
          "TOTAL_DECOMPRESSION_LIMIT",
          "Workbook exceeded 10 MB total decompressed XML limit."
        );
        return;
      }
      if (data.byteLength > 0) {
        chunks.push(data);
      }
      if (final) {
        const merged = new Uint8Array(entryBytes);
        let offset = 0;
        for (const c of chunks) {
          merged.set(c, offset);
          offset += c.byteLength;
        }
        parts.set(normName, decoder.decode(merged));
      }
    };
    file.start();
  });

  unzipper.register(UnzipInflate);
  try {
    // Feed in 64 KiB chunks so decompression stops immediately upon hitting byte limits
    const CHUNK_SIZE = 65_536;
    for (let offset = 0; offset < bytes.byteLength; offset += CHUNK_SIZE) {
      if (abortErr) break;
      const end = Math.min(offset + CHUNK_SIZE, bytes.byteLength);
      const isFinal = end >= bytes.byteLength;
      unzipper.push(bytes.subarray(offset, end), isFinal);
    }
    if (bytes.byteLength === 0) {
      unzipper.push(bytes, true);
    }
  } catch (err) {
    if (abortErr) throw abortErr;
    throw new IntakeLimitError(
      "INVALID_XLSX",
      `Uploaded .xlsx file is not a valid ZIP/OOXML workbook: ${err instanceof Error ? err.message : String(err)}`
    );
  }
  if (abortErr) {
    throw abortErr;
  }
  return parts;
}

function parseSharedStrings(xml: string | undefined): string[] {
  if (!xml) return [];
  const out: string[] = [];
  const siRe = /<si\b[^>]*>([\s\S]*?)<\/si>/gi;
  let m: RegExpExecArray | null;
  while ((m = siRe.exec(xml)) !== null) {
    const body = m[1]!;
    const tParts: string[] = [];
    const tRe = /<t\b[^>]*>([\s\S]*?)<\/t>/gi;
    let tm: RegExpExecArray | null;
    while ((tm = tRe.exec(body)) !== null) {
      tParts.push(decodeXmlEntities(tm[1]!));
    }
    out.push(tParts.join("").slice(0, INTAKE_LIMITS.maxCellChars));
  }
  return out;
}

const BUILTIN_DATE_NUMFMT_IDS = new Set([
  14, 15, 16, 17, 18, 19, 20, 21, 22, 45, 46, 47
]);

function parseDateStyleIndices(stylesXml: string | undefined): Set<number> {
  const dateStyleIndices = new Set<number>();
  if (!stylesXml) return dateStyleIndices;

  const customDateFmtIds = new Set<number>();
  const numFmtRe = /<numFmt\b[^>]*numFmtId="(\d+)"[^>]*formatCode="([^"]*)"/gi;
  let nm: RegExpExecArray | null;
  while ((nm = numFmtRe.exec(stylesXml)) !== null) {
    const id = Number(nm[1]);
    const code = decodeXmlEntities(nm[2]!).toLowerCase().replace(/"[^"]*"/g, "");
    if (/[ymd]/.test(code) && !/\[h\]|0\.00/.test(code)) {
      customDateFmtIds.add(id);
    }
  }

  const cellXfsMatch = /<cellXfs\b[^>]*>([\s\S]*?)<\/cellXfs>/i.exec(stylesXml);
  if (!cellXfsMatch) return dateStyleIndices;
  const xfRe = /<xf\b([^>]*?)(?:\/>|>[\s\S]*?<\/xf>)/gi;
  let xfMatch: RegExpExecArray | null;
  let idx = 0;
  while ((xfMatch = xfRe.exec(cellXfsMatch[1]!)) !== null) {
    const attrs = xfMatch[1]!;
    const idMatch = /numFmtId="(\d+)"/i.exec(attrs);
    if (idMatch) {
      const fmtId = Number(idMatch[1]);
      if (BUILTIN_DATE_NUMFMT_IDS.has(fmtId) || customDateFmtIds.has(fmtId)) {
        dateStyleIndices.add(idx);
      }
    }
    idx++;
  }
  return dateStyleIndices;
}

function parseWorkbookMeta(
  workbookXml: string | undefined,
  relsXml: string | undefined
): { use1904: boolean; primarySheetPath: string; sheetName: string } {
  const use1904 = Boolean(workbookXml && /<workbookPr\b[^>]*date1904="(?:1|true)"/i.test(workbookXml));
  const relMap = new Map<string, string>();
  if (relsXml) {
    const relRe = /<Relationship\b[^>]*Id="([^"]+)"[^>]*Target="([^"]+)"/gi;
    let rm: RegExpExecArray | null;
    while ((rm = relRe.exec(relsXml)) !== null) {
      const target = rm[2]!.replace(/^\/+/, "");
      relMap.set(rm[1]!, target.startsWith("xl/") ? target : `xl/${target}`);
    }
  }

  const sheets: Array<{ name: string; path: string }> = [];
  if (workbookXml) {
    const sheetRe = /<sheet\b([^>]*)\/>/gi;
    let sm: RegExpExecArray | null;
    while ((sm = sheetRe.exec(workbookXml)) !== null) {
      const attrs = sm[1]!;
      const name = decodeXmlEntities(/name="([^"]+)"/i.exec(attrs)?.[1] ?? "Board");
      const rId = /r:id="([^"]+)"/i.exec(attrs)?.[1] ?? "";
      const path = relMap.get(rId) ?? `xl/worksheets/sheet${sheets.length + 1}.xml`;
      sheets.push({ name, path });
    }
  }

  // Skip monday.com "Updates" tab if another data sheet exists
  const chosen =
    sheets.find((s) => !/^updates$/i.test(s.name.trim())) ??
    sheets[0] ?? { name: "Imported Board", path: "xl/worksheets/sheet1.xml" };

  return { use1904, primarySheetPath: chosen.path, sheetName: chosen.name };
}

interface RawGridRow {
  rowNumber: number;
  cells: Array<string | number | boolean | null>;
}

function parseWorksheetRows(
  sheetXml: string,
  sharedStrings: string[],
  dateStyles: Set<number>,
  use1904: boolean
): RawGridRow[] {
  const rows: RawGridRow[] = [];
  let totalCells = 0;

  const rowRe = /<row\b([^>]*)>([\s\S]*?)<\/row>/gi;
  let rm: RegExpExecArray | null;
  while ((rm = rowRe.exec(sheetXml)) !== null) {
    const rowAttrs = rm[1]!;
    const rowBody = rm[2]!;
    const rowNum = Number(/r="(\d+)"/i.exec(rowAttrs)?.[1] ?? rows.length + 1);
    const cells: Array<string | number | boolean | null> = [];
    const cellRe = /<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/gi;
    let cm: RegExpExecArray | null;
    let fallbackCol = 0;
    while ((cm = cellRe.exec(rowBody)) !== null) {
      totalCells++;
      if (totalCells > INTAKE_LIMITS.maxCells) {
        throw new IntakeLimitError(
          "CELL_LIMIT_EXCEEDED",
          `Workbook exceeds maximum supported cell count (${INTAKE_LIMITS.maxCells.toLocaleString()} cells).`
        );
      }
      const cAttrs = cm[1]!;
      const cInner = cm[2] ?? "";
      const refMatch = /r="([A-Z]+)\d+"/i.exec(cAttrs);
      const colIdx = refMatch ? colLettersToIndex(refMatch[1]!.toUpperCase()) : fallbackCol;
      fallbackCol = colIdx + 1;
      if (colIdx >= INTAKE_LIMITS.maxColumns + 10) continue;

      const tAttr = /\bt="([^"]+)"/i.exec(cAttrs)?.[1] ?? "";
      const sAttr = /\bs="(\d+)"/i.exec(cAttrs)?.[1];
      const styleIdx = sAttr ? Number(sAttr) : -1;

      let val: string | number | boolean | null = null;
      if (tAttr === "s") {
        const vMatch = /<v\b[^>]*>([\s\S]*?)<\/v>/i.exec(cInner);
        const ssIdx = vMatch ? Number(vMatch[1]) : -1;
        val = ssIdx >= 0 && ssIdx < sharedStrings.length ? sharedStrings[ssIdx]! : "";
      } else if (tAttr === "inlineStr") {
        const tParts: string[] = [];
        const tRe = /<t\b[^>]*>([\s\S]*?)<\/t>/gi;
        let tm: RegExpExecArray | null;
        while ((tm = tRe.exec(cInner)) !== null) {
          tParts.push(decodeXmlEntities(tm[1]!));
        }
        val = tParts.join("").slice(0, INTAKE_LIMITS.maxCellChars);
      } else if (tAttr === "b") {
        const vMatch = /<v\b[^>]*>([\s\S]*?)<\/v>/i.exec(cInner);
        val = vMatch?.[1]?.trim() === "1";
      } else if (tAttr === "str") {
        const vMatch = /<v\b[^>]*>([\s\S]*?)<\/v>/i.exec(cInner);
        val = vMatch ? decodeXmlEntities(vMatch[1]!).slice(0, INTAKE_LIMITS.maxCellChars) : "";
      } else if (tAttr === "e") {
        const vMatch = /<v\b[^>]*>([\s\S]*?)<\/v>/i.exec(cInner);
        val = vMatch ? decodeXmlEntities(vMatch[1]!) : "#ERROR!";
      } else {
        const vMatch = /<v\b[^>]*>([\s\S]*?)<\/v>/i.exec(cInner);
        if (vMatch && vMatch[1]!.trim().length > 0) {
          const num = Number(vMatch[1]!.trim());
          if (Number.isFinite(num)) {
            if (dateStyles.has(styleIdx)) {
              const dt = excelSerialToUtcDate(num, use1904);
              val = dt ? formatUtcIsoDate(dt) : num;
            } else {
              val = num;
            }
          } else {
            val = decodeXmlEntities(vMatch[1]!).slice(0, INTAKE_LIMITS.maxCellChars);
          }
        }
      }

      while (cells.length <= colIdx) cells.push(null);
      cells[colIdx] = val;
    }

    if (cells.some((c) => c !== null && String(c).trim() !== "")) {
      rows.push({ rowNumber: rowNum, cells });
    }
  }
  return rows;
}

function isNameHeaderCell(v: unknown): boolean {
  if (typeof v !== "string") return false;
  const norm = v.trim().toLowerCase();
  return norm === "name" || norm === "item" || norm === "item name" || norm === "task" || norm === "project" || norm === "deal" || norm === "pulse name";
}

function isHeaderRow(cells: Array<string | number | boolean | null>): boolean {
  const nonEmpty = cells.filter((c) => c !== null && String(c).trim() !== "");
  if (nonEmpty.length < 2) return false;
  if (isNameHeaderCell(cells[0])) return true;
  // Also allow "Subitems" in col 0 and "Name" in col 1
  if (
    typeof cells[0] === "string" &&
    cells[0].trim().toLowerCase() === "subitems" &&
    isNameHeaderCell(cells[1])
  ) {
    return true;
  }
  return false;
}

function isStructuralSummaryRow(
  cells: Array<string | number | boolean | null>,
  headerCount: number
): boolean {
  const first = typeof cells[0] === "string" ? cells[0].trim().toLowerCase() : "";
  // Only treat as a footer/summary row when col 0 is blank or a summary keyword AND
  // it has numeric totals in later columns while lacking typical row structure, or col 0 is empty.
  if (first === "" && cells.slice(1).some((c) => c !== null && String(c).trim() !== "")) {
    return true;
  }
  if ((first === "sum" || first === "total" || first === "average" || first === "count") && headerCount >= 3) {
    // Structural check: summary rows in monday.com have blank status/owner cells between col 0 and numeric totals
    const nonEmptyIndices: number[] = [];
    cells.forEach((c, idx) => {
      if (idx > 0 && c !== null && String(c).trim() !== "") nonEmptyIndices.push(idx);
    });
    const allLaterNumeric =
      nonEmptyIndices.length > 0 &&
      nonEmptyIndices.every((idx) => normalizeNumericCell(cells[idx]).kind === "valid");
    if (allLaterNumeric) return true;
  }
  return false;
}

function inferColumnSchema(
  titles: string[],
  rawRows: Array<Record<string, MondayScalar>>,
  warnings: IntakeWarning[]
): {
  columns: MondayColumnSchema[];
  idByTitle: Map<string, string>;
  normalizedRows: Array<MondayRowValues>;
} {
  const usedIds = new Set<string>();
  const columns: MondayColumnSchema[] = [];
  const idByTitle = new Map<string, string>();
  const extraTimelineCols: Array<{ baseTitle: string; startId: string; endId: string }> = [];

  for (const rawTitle of titles) {
    const title = rawTitle.trim() || "Column";
    const id = slugifyColumnId(title, usedIds);
    idByTitle.set(rawTitle, id);

    const sampleVals = rawRows.map((r) => r[rawTitle] ?? null).filter((v) => v !== null && String(v).trim() !== "");
    let numValid = 0;
    let numInvalidPlaceholder = 0;
    let dateValid = 0;
    let timelineCount = 0;
    let inferredUnit: string | undefined;

    for (const v of sampleVals) {
      if (typeof v === "string" && parseTimelineRange(v)) {
        timelineCount++;
        dateValid++;
        continue;
      }
      const norm = normalizeNumericCell(v);
      if (norm.kind === "valid") {
        numValid++;
        if (norm.currency && !inferredUnit) {
          inferredUnit = norm.currency === "USD" ? "$" : norm.currency === "EUR" ? "€" : norm.currency === "GBP" ? "£" : norm.currency;
        } else if (norm.isPercent && !inferredUnit) {
          inferredUnit = "%";
        }
      } else if (norm.kind === "invalid" && /^(n\/a|na|tbd|tba|--|-|—|none|#n\/a|#div\/0!|#error!)$/i.test(norm.raw)) {
        numInvalidPlaceholder++;
      } else if (typeof v === "string" && parseUtcIsoDate(v)) {
        dateValid++;
      }
    }

    let type: MondayColumnType = "text";
    let labels: string[] | undefined;
    const lowerTitle = title.toLowerCase();

    if (timelineCount > 0 && timelineCount >= sampleVals.length * 0.4) {
      type = "date";
      const startId = slugifyColumnId(`${title} Start`, usedIds);
      const endId = slugifyColumnId(`${title} End`, usedIds);
      extraTimelineCols.push({ baseTitle: rawTitle, startId, endId });
      columns.push({ id, title, type: "date" });
      columns.push({ id: startId, title: `${title} (Start)`, type: "date" });
      columns.push({ id: endId, title: `${title} (End)`, type: "date" });
      warnings.push({
        severity: "warning",
        code: "TIMELINE_SPLIT",
        columnTitle: title,
        message: `Timeline column "${title}" was split into "${title} (Start)" and "${title} (End)" so both endpoints are preserved.`
      });
      continue;
    }

    if (
      sampleVals.length > 0 &&
      numValid > 0 &&
      (numValid + numInvalidPlaceholder) / sampleVals.length >= 0.7 &&
      !/\b(id|code|sku|ref|quarter|owner|email|name|status|currency|group)\b/i.test(lowerTitle)
    ) {
      type = "numbers";
    } else if (
      sampleVals.length > 0 &&
      dateValid / sampleVals.length >= 0.7
    ) {
      type = "date";
    } else if (
      /\b(status|stage|health|tier|priority|gate|state|phase|approval)\b/i.test(lowerTitle) ||
      (sampleVals.length >= 3 &&
        new Set(sampleVals.map((v) => String(v).trim().toLowerCase())).size <= 8 &&
        !/\b(currency|owner|email|sku|ref|notes|name|mirror|connect)\b/i.test(lowerTitle))
    ) {
      type = "status";
      // Canonicalize status labels while detecting whitespace/case drift
      const canonicalMap = new Map<string, string>();
      const drifted = new Set<string>();
      for (const v of sampleVals) {
        const rawStr = String(v);
        const trimmed = rawStr.trim();
        const key = trimmed.toLowerCase();
        if (!canonicalMap.has(key)) {
          canonicalMap.set(key, trimmed);
        } else if (canonicalMap.get(key) !== rawStr) {
          drifted.add(`"${rawStr}" → "${canonicalMap.get(key)}"`);
        } else if (rawStr !== trimmed) {
          drifted.add(`"${rawStr}" → "${trimmed}"`);
        }
      }
      // Note: Do NOT close the labels enum on inferred CSV/XLSX status columns,
      // because imported rows only show currently-used labels (e.g. "On Track", "Watch")
      // and must allow rules to write new target labels like "At Risk" without remapping.
      labels = undefined;
      if (drifted.size > 0) {
        warnings.push({
          severity: "warning",
          code: "STATUS_CASE_DRIFT",
          columnTitle: title,
          message: `Normalized status label whitespace/casing drift in "${title}": ${Array.from(drifted).slice(0, 4).join(", ")}.`
        });
      }
    } else if (/\b(mirror|connect\s*boards?)\b/i.test(lowerTitle)) {
      type = "text";
      warnings.push({
        severity: "warning",
        code: "MIRROR_DISPLAY_ONLY",
        columnTitle: title,
        message: `Column "${title}" is imported as display text; export the connected board directly for structured cross-board rollups.`
      });
    }

    columns.push({
      id,
      title,
      type,
      ...(labels && labels.length > 0 ? { labels } : {}),
      ...(inferredUnit ? { unit: inferredUnit } : {})
    });
  }

  const colById = new Map(columns.map((c) => [c.id, c]));
  const normalizedRows: MondayRowValues[] = rawRows.map((rawRow, rowIdx) => {
    const out: MondayRowValues = {};
    for (const rawTitle of titles) {
      const id = idByTitle.get(rawTitle)!;
      const col = colById.get(id)!;
      const rawVal = rawRow[rawTitle] ?? null;

      const tlSpec = extraTimelineCols.find((t) => t.baseTitle === rawTitle);
      if (tlSpec) {
        const range = parseTimelineRange(rawVal);
        if (range) {
          out[id] = range.startDate;
          out[tlSpec.startId] = range.startDate;
          out[tlSpec.endId] = range.endDate;
        } else {
          const single = parseUtcIsoDate(rawVal);
          const iso = single ? formatUtcIsoDate(single) : null;
          out[id] = iso;
          out[tlSpec.startId] = iso;
          out[tlSpec.endId] = iso;
        }
        continue;
      }

      if (col.type === "numbers") {
        const norm = normalizeNumericCell(rawVal);
        if (norm.kind === "valid" || norm.kind === "ambiguous") {
          // Preserve raw string if it carries a non-USD currency symbol so evaluator can detect embedded currency
          out[id] = norm.currency && norm.currency !== "USD" ? String(rawVal) : norm.value;
        } else if (norm.kind === "invalid") {
          out[id] = rawVal;
          warnings.push({
            severity: "warning",
            code: "NON_NUMERIC_PLACEHOLDER",
            rowRef: `Row ${rowIdx + 1}`,
            columnTitle: col.title,
            message: `${norm.reason} in numeric column "${col.title}" (Row ${rowIdx + 1}).`
          });
        } else {
          out[id] = null;
        }
      } else if (col.type === "status") {
        if (rawVal === null || String(rawVal).trim() === "") {
          out[id] = null;
        } else {
          const trimmed = String(rawVal).trim();
          const matched = col.labels?.find((l) => l.toLowerCase() === trimmed.toLowerCase());
          out[id] = matched ?? trimmed;
        }
      } else if (col.type === "date") {
        const dt = parseUtcIsoDate(rawVal);
        out[id] = dt ? formatUtcIsoDate(dt) : rawVal === null || String(rawVal).trim() === "" ? null : String(rawVal).trim();
      } else {
        out[id] = rawVal === null ? null : String(rawVal).slice(0, INTAKE_LIMITS.maxCellChars);
      }
    }
    return out;
  });

  return { columns, idByTitle, normalizedRows };
}

function finalizeBoardImport(args: {
  sourceFormat: "xlsx" | "csv" | "json";
  filename: string;
  boardId: string;
  boardName: string;
  sourceRows: number;
  structuralRowsSkipped: number;
  unresolvedRows: number;
  parentTitles: string[];
  rawParentRecords: Array<{ id?: string; name: string; group?: string; values: Record<string, MondayScalar>; rawSubitems: Array<{ id?: string; name: string; values: Record<string, MondayScalar> }> }>;
  subitemTitles: string[];
  identityProvenance: IdentityProvenance;
  complete: boolean;
  warnings: IntakeWarning[];
}): ParsedBoardImport {
  if (args.rawParentRecords.length === 0) {
    throw new IntakeLimitError("EMPTY_IMPORT", "No board items were found in the uploaded file.");
  }
  if (args.rawParentRecords.length > INTAKE_LIMITS.maxParentItems) {
    throw new IntakeLimitError(
      "PARENT_LIMIT_EXCEEDED",
      `Board contains ${args.rawParentRecords.length} items, exceeding the ${INTAKE_LIMITS.maxParentItems}-item limit.`
    );
  }

  const parentSchemaRes = inferColumnSchema(
    args.parentTitles,
    args.rawParentRecords.map((r) => r.values),
    args.warnings
  );

  const flatSubitemRaw: Array<Record<string, MondayScalar>> = [];
  for (const p of args.rawParentRecords) {
    for (const s of p.rawSubitems) {
      flatSubitemRaw.push(s.values);
    }
  }
  if (flatSubitemRaw.length > INTAKE_LIMITS.maxSubitems) {
    throw new IntakeLimitError(
      "SUBITEM_LIMIT_EXCEEDED",
      `Board contains ${flatSubitemRaw.length} subitems, exceeding the ${INTAKE_LIMITS.maxSubitems}-subitem limit.`
    );
  }

  const subSchemaRes =
    args.subitemTitles.length > 0 && flatSubitemRaw.length > 0
      ? inferColumnSchema(args.subitemTitles, flatSubitemRaw, args.warnings)
      : { columns: [], idByTitle: new Map<string, string>(), normalizedRows: [] };

  // Detect duplicate parent item names (important for CSV matching key provenance)
  const seenNames = new Map<string, number>();
  for (const p of args.rawParentRecords) {
    const key = p.name.trim().toLowerCase();
    seenNames.set(key, (seenNames.get(key) ?? 0) + 1);
  }
  let duplicateNames = 0;
  for (const [name, count] of seenNames.entries()) {
    if (count > 1) {
      duplicateNames++;
      args.warnings.push({
        severity: "warning",
        code: "DUPLICATE_ITEM_NAME",
        message: `Duplicate item name "${name}" appears ${count} times — confirm matching keys before re-importing CSV updates to monday.com.`
      });
    }
  }

  const provenance: IdentityProvenance =
    args.identityProvenance === "native_monday_ids"
      ? "native_monday_ids"
      : duplicateNames === 0
        ? "user_matching_key"
        : "synthetic";

  const groupsSet = new Set<string>();
  let subCursor = 0;
  const items: MondayBoardItem[] = args.rawParentRecords.map((p, idx) => {
    if (p.group) groupsSet.add(p.group);
    const subitems: MondayChildRow[] = p.rawSubitems.map((s, sIdx) => ({
      id: s.id ?? `sub-${idx + 1}-${sIdx + 1}`,
      name: s.name,
      values: subSchemaRes.normalizedRows[subCursor++] ?? {}
    }));
    return {
      id: p.id ?? `row-${idx + 1}`,
      name: p.name,
      ...(p.group ? { group: p.group } : {}),
      values: parentSchemaRes.normalizedRows[idx] ?? {},
      ...(subitems.length > 0 ? { subitems } : {}),
      connectedItems: []
    };
  });

  const schema: BoardSchema = {
    boardId: args.boardId,
    boardName: args.boardName,
    columns: parentSchemaRes.columns.slice(0, INTAKE_LIMITS.maxColumns),
    subitemColumns: subSchemaRes.columns.slice(0, INTAKE_LIMITS.maxColumns),
    connectedBoardColumns: [],
    referenceDate: formatUtcIsoDate(new Date())
  };

  const serializedBytes = new TextEncoder().encode(JSON.stringify({ schema, items })).byteLength;
  if (serializedBytes > INTAKE_LIMITS.maxSerializedBoardBytes) {
    throw new IntakeLimitError(
      "BOARD_TOO_LARGE",
      "Normalized board exceeds the 4 MB workspace storage budget."
    );
  }

  const reconciliation: IntakeReconciliation = {
    sourceFormat: args.sourceFormat,
    filename: args.filename,
    sourceRows: args.sourceRows,
    importedParents: items.length,
    importedSubitems: flatSubitemRaw.length,
    importedConnected: 0,
    structuralRowsSkipped: args.structuralRowsSkipped,
    unresolvedRows: args.unresolvedRows,
    groupsDetected: Array.from(groupsSet),
    identityProvenance: provenance,
    complete: args.complete && args.unresolvedRows === 0,
    warnings: args.warnings.slice(0, 100)
  };

  return { schema, items, reconciliation, serializedBytes };
}

/**
 * Parses a real-world monday.com .xlsx export (multi-group, preamble, nested Subitems,
 * summary footers, Excel serial dates, mixed currencies, N/A placeholders).
 */
export function parseMondayXlsxBoard(
  bytes: Uint8Array,
  filename: string,
  boardId: string
): ParsedBoardImport {
  const parts = extractAllowlistedXlsxParts(bytes);
  const meta = parseWorkbookMeta(
    parts.get("xl/workbook.xml"),
    parts.get("xl/_rels/workbook.xml.rels")
  );
  const sheetXml = parts.get(meta.primarySheetPath) ?? parts.get("xl/worksheets/sheet1.xml");
  if (!sheetXml) {
    throw new IntakeLimitError("INVALID_XLSX", "Could not find a readable worksheet inside the .xlsx file.");
  }
  const sharedStrings = parseSharedStrings(parts.get("xl/sharedStrings.xml"));
  const dateStyles = parseDateStyleIndices(parts.get("xl/styles.xml"));
  const rawRows = parseWorksheetRows(sheetXml, sharedStrings, dateStyles, meta.use1904);

  const warnings: IntakeWarning[] = [];
  let boardName = meta.sheetName || filename.replace(/\.xlsx$/i, "");
  let currentGroup = "Main Group";
  let parentHeaders: string[] = [];
  const parentTitleSet = new Set<string>();
  const subitemTitleSet = new Set<string>();
  let activeSubHeaders: string[] | null = null;
  let structuralRowsSkipped = 0;
  let unresolvedRows = 0;
  let seenFirstHeader = false;

  const parentRecords: Array<{
    name: string;
    group: string;
    values: Record<string, MondayScalar>;
    rawSubitems: Array<{ name: string; values: Record<string, MondayScalar> }>;
  }> = [];

  for (let i = 0; i < rawRows.length; i++) {
    const row = rawRows[i]!;
    const cells = row.cells;
    const nonEmptyCells = cells.filter((c) => c !== null && String(c).trim() !== "");

    // Single-cell banner row -> board title (before first header), Subitems marker, OR group title
    // ONLY when preceding a header row (never drop legitimate sparse name-only items!)
    if (nonEmptyCells.length === 1) {
      const text = String(nonEmptyCells[0]!).trim();
      const nextRow = rawRows[i + 1];
      const nextIsHeader = Boolean(nextRow && isHeaderRow(nextRow.cells));
      if (!seenFirstHeader && i === 0) {
        boardName = text;
        structuralRowsSkipped++;
        continue;
      }
      if (text.toLowerCase() === "subitems" && nextIsHeader) {
        structuralRowsSkipped++;
        continue;
      }
      if (!seenFirstHeader || nextIsHeader) {
        currentGroup = text;
        activeSubHeaders = null;
        structuralRowsSkipped++;
        continue;
      }
      // Otherwise fall through and import as a legitimate sparse parent/subitem row!
    }

    // Check for nested Subitems header row (e.g. ["Subitems", "Name", "Cost", "Status"] or ["", "Name", "Cost", "Status"])
    const firstStr = typeof cells[0] === "string" ? cells[0].trim().toLowerCase() : "";
    if (
      seenFirstHeader &&
      (firstStr === "subitems" || firstStr === "") &&
      isNameHeaderCell(cells[1])
    ) {
      activeSubHeaders = cells.slice(2).map((c, idx) => String(c ?? `Sub Col ${idx + 1}`).trim());
      for (const h of activeSubHeaders) {
        if (h) subitemTitleSet.add(h);
      }
      structuralRowsSkipped++;
      continue;
    }

    // Check for parent column header row (repeated per group in monday.com exports)
    if (isHeaderRow(cells)) {
      seenFirstHeader = true;
      activeSubHeaders = null;
      parentHeaders = cells.slice(1).map((c, idx) => String(c ?? `Column ${idx + 1}`).trim());
      for (const h of parentHeaders) {
        if (h && h.toLowerCase() !== "subitems") parentTitleSet.add(h);
      }
      structuralRowsSkipped++;
      continue;
    }

    if (!seenFirstHeader) {
      structuralRowsSkipped++;
      continue;
    }

    // Nested subitem data row
    if (activeSubHeaders && (firstStr === "" || firstStr === "subitem") && cells[1] !== null && String(cells[1]).trim() !== "") {
      const parent = parentRecords[parentRecords.length - 1];
      if (!parent) {
        unresolvedRows++;
        warnings.push({
          severity: "warning",
          code: "UNRESOLVED_ROW",
          rowRef: `Row ${row.rowNumber}`,
          message: `Orphaned subitem "${String(cells[1]).trim()}" had no preceding parent item.`
        });
        continue;
      }
      const subName = String(cells[1]).trim();
      const subVals: Record<string, MondayScalar> = {};
      activeSubHeaders.forEach((h, idx) => {
        if (!h) return;
        const cellVal = cells[idx + 2] ?? null;
        subVals[h] = cellVal;
      });
      parent.rawSubitems.push({ name: subName, values: subVals });
      continue;
    }

    // Check structural summary/footer row (e.g. monday.com group sum row)
    if (isStructuralSummaryRow(cells, parentHeaders.length + 1)) {
      activeSubHeaders = null;
      structuralRowsSkipped++;
      continue;
    }

    // Regular parent item row
    activeSubHeaders = null;
    const itemName = cells[0] !== null ? String(cells[0]).trim() : "";
    if (!itemName) {
      structuralRowsSkipped++;
      continue;
    }

    const vals: Record<string, MondayScalar> = {};
    parentHeaders.forEach((h, idx) => {
      if (!h || h.toLowerCase() === "subitems") return;
      vals[h] = cells[idx + 1] ?? null;
    });
    parentRecords.push({
      name: itemName,
      group: currentGroup,
      values: vals,
      rawSubitems: []
    });
  }

  return finalizeBoardImport({
    sourceFormat: "xlsx",
    filename,
    boardId,
    boardName,
    sourceRows: rawRows.length,
    structuralRowsSkipped,
    unresolvedRows,
    parentTitles: Array.from(parentTitleSet),
    rawParentRecords: parentRecords,
    subitemTitles: Array.from(subitemTitleSet),
    identityProvenance: "synthetic",
    complete: true,
    warnings
  });
}

function detectCsvDelimiter(sampleLine: string): string {
  const candidates = [",", ";", "\t"];
  let best = ",";
  let bestCount = -1;
  for (const delim of candidates) {
    let count = 0;
    let inQuotes = false;
    for (let i = 0; i < sampleLine.length; i++) {
      const ch = sampleLine[i]!;
      if (ch === '"') inQuotes = !inQuotes;
      else if (ch === delim && !inQuotes) count++;
    }
    if (count > bestCount) {
      bestCount = count;
      best = delim;
    }
  }
  return best;
}

function parseCsvRows(text: string): string[][] {
  const clean = text.replace(/^\uFEFF/, "");
  const firstNewline = clean.indexOf("\n");
  const delim = detectCsvDelimiter(firstNewline >= 0 ? clean.slice(0, firstNewline) : clean);

  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;
  let cellCount = 0;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i]!;
    if (inQuotes) {
      if (ch === '"') {
        if (clean[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        if (cell.length < INTAKE_LIMITS.maxCellChars) cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delim) {
      row.push(cell);
      cell = "";
      cellCount++;
      if (cellCount > INTAKE_LIMITS.maxCells) {
        throw new IntakeLimitError("CELL_LIMIT_EXCEEDED", "CSV exceeds maximum 50,000 cells.");
      }
    } else if (ch === "\r" || ch === "\n") {
      if (ch === "\r" && clean[i + 1] === "\n") i++;
      row.push(cell);
      cell = "";
      if (row.some((c) => c.trim().length > 0)) {
        rows.push(row);
      }
      row = [];
    } else {
      if (cell.length < INTAKE_LIMITS.maxCellChars) cell += ch;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    if (row.some((c) => c.trim().length > 0)) {
      rows.push(row);
    }
  }
  return rows;
}

/**
 * Parses a flat or hierarchical monday.com CSV export (supporting Group, Item Type, Parent Item).
 */
export function parseMondayCsvBoard(
  text: string,
  filename: string,
  boardId: string
): ParsedBoardImport {
  if (new TextEncoder().encode(text).byteLength > INTAKE_LIMITS.maxTextBytes) {
    throw new IntakeLimitError("FILE_TOO_LARGE", "CSV file exceeds 2 MB limit.");
  }
  const rows = parseCsvRows(text);
  if (rows.length < 2) {
    throw new IntakeLimitError("EMPTY_IMPORT", "CSV must contain a header row and at least one data row.");
  }

  const headers = rows[0]!.map((h, i) => h.trim() || `Column ${i + 1}`);
  const nameIdx = Math.max(0, headers.findIndex((h) => isNameHeaderCell(h)));
  const groupIdx = headers.findIndex((h) => /^group$/i.test(h));
  const itemTypeIdx = headers.findIndex((h) => /^(item\s*type|row\s*type|level)$/i.test(h));
  const parentItemIdx = headers.findIndex((h) => /^(parent\s*item|parent\s*name|parent)$/i.test(h));
  const idIdx = headers.findIndex((h) => /^(item\s*id|pulse\s*id|monday\s*id)$/i.test(h));

  const skipMeta = new Set([nameIdx, groupIdx, itemTypeIdx, parentItemIdx, idIdx].filter((x) => x >= 0));
  const dataHeaders = headers.filter((_, idx) => !skipMeta.has(idx));

  const warnings: IntakeWarning[] = [];
  const parentRecords: Array<{
    id?: string;
    name: string;
    group: string;
    values: Record<string, MondayScalar>;
    rawSubitems: Array<{ id?: string; name: string; values: Record<string, MondayScalar> }>;
  }> = [];
  const parentByGroupAndName = new Map<string, Array<(typeof parentRecords)[number]>>();
  const parentByName = new Map<string, Array<(typeof parentRecords)[number]>>();
  const pendingSubitems: Array<{
    rowNumber: number;
    id?: string;
    name: string;
    group: string;
    parentName: string;
    precedingParentIdx: number;
    values: Record<string, MondayScalar>;
  }> = [];
  const subitemTitleSet = new Set<string>();
  let unresolvedRows = 0;

  // Pass 1: collect all parents and stage subitems so forward parent references resolve accurately
  for (let r = 1; r < rows.length; r++) {
    const cells = rows[r]!;
    const name = (cells[nameIdx] ?? "").trim();
    if (!name) continue;
    const rowId = idIdx >= 0 ? (cells[idIdx] ?? "").trim() : "";
    const rowGroup =
      groupIdx >= 0 && (cells[groupIdx] ?? "").trim() ? (cells[groupIdx] ?? "").trim() : "Main Group";
    const rowType = itemTypeIdx >= 0 ? (cells[itemTypeIdx] ?? "").trim().toLowerCase() : "";
    const parentName = parentItemIdx >= 0 ? (cells[parentItemIdx] ?? "").trim() : "";
    const isSubitem =
      rowType === "subitem" ||
      (parentName.length > 0 && parentName.toLowerCase() !== name.toLowerCase());

    const vals: Record<string, MondayScalar> = {};
    headers.forEach((h, idx) => {
      if (skipMeta.has(idx)) return;
      const v = (cells[idx] ?? "").trim();
      vals[h] = v.length > 0 ? v : null;
    });

    if (isSubitem) {
      pendingSubitems.push({
        rowNumber: r + 1,
        ...(rowId ? { id: rowId } : {}),
        name,
        group: rowGroup,
        parentName,
        precedingParentIdx: parentRecords.length - 1,
        values: vals
      });
    } else {
      const rec = {
        ...(rowId ? { id: rowId } : {}),
        name,
        group: rowGroup,
        values: vals,
        rawSubitems: []
      };
      parentRecords.push(rec);
      const gk = `${rowGroup.toLowerCase()}::${name.toLowerCase()}`;
      const gArr = parentByGroupAndName.get(gk) ?? [];
      gArr.push(rec);
      parentByGroupAndName.set(gk, gArr);
      const nk = name.toLowerCase();
      const arr = parentByName.get(nk) ?? [];
      arr.push(rec);
      parentByName.set(nk, arr);
    }
  }

  // Pass 2: resolve subitems strictly (NEVER fall back to wrong parent or ambiguous duplicates)
  for (const sub of pendingSubitems) {
    let targetParent: (typeof parentRecords)[number] | undefined;
    if (sub.parentName) {
      const gk = `${sub.group.toLowerCase()}::${sub.parentName.toLowerCase()}`;
      const groupMatches = parentByGroupAndName.get(gk) ?? [];
      if (groupMatches.length === 1) {
        targetParent = groupMatches[0];
      } else if (groupMatches.length > 1) {
        unresolvedRows++;
        warnings.push({
          severity: "warning",
          code: "UNRESOLVED_ROW",
          rowRef: `Row ${sub.rowNumber}`,
          message: `Subitem "${sub.name}" matched ${groupMatches.length} duplicate parent items named "${sub.parentName}" in group "${sub.group}".`
        });
        continue;
      } else {
        const matches = parentByName.get(sub.parentName.toLowerCase()) ?? [];
        if (matches.length === 1) {
          targetParent = matches[0];
        } else if (matches.length > 1) {
          unresolvedRows++;
          warnings.push({
            severity: "warning",
            code: "UNRESOLVED_ROW",
            rowRef: `Row ${sub.rowNumber}`,
            message: `Subitem "${sub.name}" matched multiple parent items named "${sub.parentName}" across groups.`
          });
          continue;
        }
      }
      if (!targetParent) {
        unresolvedRows++;
        warnings.push({
          severity: "warning",
          code: "UNRESOLVED_ROW",
          rowRef: `Row ${sub.rowNumber}`,
          message: `Subitem "${sub.name}" referenced missing parent "${sub.parentName}".`
        });
        continue;
      }
    } else if (sub.precedingParentIdx >= 0) {
      targetParent = parentRecords[sub.precedingParentIdx];
    } else {
      unresolvedRows++;
      warnings.push({
        severity: "warning",
        code: "UNRESOLVED_ROW",
        rowRef: `Row ${sub.rowNumber}`,
        message: `Subitem "${sub.name}" had no preceding parent item.`
      });
      continue;
    }

    if (!targetParent) continue;
    for (const h of dataHeaders) {
      if (sub.values[h] !== null) subitemTitleSet.add(h);
    }
    targetParent.rawSubitems.push({
      ...(sub.id ? { id: sub.id } : {}),
      name: sub.name,
      values: sub.values
    });
  }

  return finalizeBoardImport({
    sourceFormat: "csv",
    filename,
    boardId,
    boardName: filename.replace(/\.csv$/i, ""),
    sourceRows: rows.length,
    structuralRowsSkipped: 1,
    unresolvedRows,
    parentTitles: dataHeaders,
    rawParentRecords: parentRecords,
    subitemTitles: Array.from(subitemTitleSet),
    // CSV column IDs are display-title slugs, never verified native monday.com column IDs
    identityProvenance: "synthetic",
    complete: true,
    warnings
  });
}

/**
 * Parses ClearCast JSON ({ schema, items }) or monday.com GraphQL API JSON
 * ({ data: { boards: [{ id, name, columns, items_page: { cursor, items } }] } }).
 */
export function parseMondayJsonBoard(
  text: string,
  filename: string,
  boardId: string
): ParsedBoardImport {
  if (new TextEncoder().encode(text).byteLength > INTAKE_LIMITS.maxTextBytes) {
    throw new IntakeLimitError("FILE_TOO_LARGE", "JSON file exceeds 2 MB limit.");
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new IntakeLimitError("INVALID_JSON", "Uploaded file is not valid JSON.");
  }
  if (!parsed || typeof parsed !== "object") {
    throw new IntakeLimitError("INVALID_JSON", "JSON root must be an object.");
  }
  const obj = parsed as Record<string, unknown>;
  const warnings: IntakeWarning[] = [];

  // Format A: monday.com GraphQL export
  const gqlBoards =
    (obj.data && typeof obj.data === "object" && Array.isArray((obj.data as Record<string, unknown>).boards)
      ? (obj.data as { boards: Array<Record<string, unknown>> }).boards
      : Array.isArray(obj.boards)
        ? (obj.boards as Array<Record<string, unknown>>)
        : null);

  if (gqlBoards && gqlBoards.length > 0) {
    if (gqlBoards.length > 1) {
      warnings.push({
        severity: "warning",
        code: "MULTI_BOARD_TRUNCATED",
        message: `JSON export contained ${gqlBoards.length} boards; imported the first board (${String(gqlBoards[0]!.name ?? gqlBoards[0]!.id ?? "Board 1")}).`
      });
    }
    const board = gqlBoards[0]!;
    const gqlCols = Array.isArray(board.columns) ? (board.columns as Array<Record<string, unknown>>) : [];
    const itemsPage = (board.items_page && typeof board.items_page === "object"
      ? (board.items_page as Record<string, unknown>)
      : null);
    const cursor = itemsPage?.cursor;
    let complete = true;
    if (typeof cursor === "string" && cursor.trim().length > 0) {
      complete = false;
      warnings.push({
        severity: "warning",
        code: "INCOMPLETE_PAGINATION",
        message: "GraphQL export includes a non-null items_page.cursor — additional pages exist on monday.com."
      });
    }
    const rawItemsCandidate = itemsPage ? itemsPage.items : board.items;
    if (!Array.isArray(rawItemsCandidate)) {
      throw new IntakeLimitError(
        "INVALID_JSON",
        "GraphQL board export requires an array in items_page.items or board.items."
      );
    }
    const rawItems = rawItemsCandidate as Array<Record<string, unknown>>;

    const colTitleById = new Map<string, string>();
    const parentCols: MondayColumnSchema[] = [];
    for (const c of gqlCols) {
      const cid = String(c.id ?? "").trim();
      const ctitle = String(c.title ?? cid).trim();
      const rawType = String(c.type ?? "text").toLowerCase();
      if (!cid || rawType === "name" || rawType === "subtasks") continue;
      colTitleById.set(cid, ctitle);
      const mappedType: MondayColumnType =
        rawType === "numbers" || rawType === "numeric"
          ? "numbers"
          : rawType === "status" || rawType === "color"
            ? "status"
            : rawType === "date" || rawType === "timeline"
              ? "date"
              : rawType === "board_relation"
                ? "board_relation"
                : "text";
      parentCols.push({ id: cid, title: ctitle, type: mappedType });
    }

    if (rawItems.length > INTAKE_LIMITS.maxParentItems) {
      throw new IntakeLimitError(
        "PARENT_LIMIT_EXCEEDED",
        `GraphQL board export contains ${rawItems.length} items, exceeding the ${INTAKE_LIMITS.maxParentItems}-item limit.`
      );
    }
    if (parentCols.length > INTAKE_LIMITS.maxColumns) {
      throw new IntakeLimitError(
        "COLUMN_LIMIT_EXCEEDED",
        `GraphQL board export contains ${parentCols.length} columns, exceeding the ${INTAKE_LIMITS.maxColumns}-column limit.`
      );
    }

    const subColMap = new Map<string, MondayColumnSchema>();
    const items: MondayBoardItem[] = [];
    const groupsSet = new Set<string>();
    const seenItemIds = new Set<string>();
    let allNativeItemIds = rawItems.length > 0 && parentCols.length > 0;
    let totalSubs = 0;

    for (const it of rawItems) {
      const rawItemId = it.id !== undefined && it.id !== null ? String(it.id).trim() : "";
      if (!/^\d+$/.test(rawItemId) || seenItemIds.has(rawItemId)) {
        allNativeItemIds = false;
      } else {
        seenItemIds.add(rawItemId);
      }
      const itemId = rawItemId || `item-${items.length + 1}`;
      const itemName = String(it.name ?? itemId);
      const groupObj = it.group && typeof it.group === "object" ? (it.group as Record<string, unknown>) : null;
      const groupTitle = groupObj && typeof groupObj.title === "string" ? groupObj.title : "Main Group";
      groupsSet.add(groupTitle);

      const vals: MondayRowValues = {};
      const colVals = Array.isArray(it.column_values) ? (it.column_values as Array<Record<string, unknown>>) : [];
      for (const cv of colVals) {
        const cid = String(cv.id ?? "");
        if (!cid) continue;
        const textVal = typeof cv.text === "string" ? cv.text : null;
        vals[cid] = textVal && textVal.trim().length > 0 ? textVal : null;
      }

      const rawSubs = Array.isArray(it.subitems) ? (it.subitems as Array<Record<string, unknown>>) : [];
      const subitems: MondayChildRow[] = [];
      for (const s of rawSubs) {
        totalSubs++;
        if (totalSubs > INTAKE_LIMITS.maxSubitems) {
          throw new IntakeLimitError(
            "SUBITEM_LIMIT_EXCEEDED",
            `GraphQL board export exceeds the ${INTAKE_LIMITS.maxSubitems}-subitem limit.`
          );
        }
        const sVals: MondayRowValues = {};
        const sColVals = Array.isArray(s.column_values) ? (s.column_values as Array<Record<string, unknown>>) : [];
        for (const scv of sColVals) {
          const scid = String(scv.id ?? "");
          if (!scid) continue;
          const stext = typeof scv.text === "string" ? scv.text : null;
          sVals[scid] = stext && stext.trim().length > 0 ? stext : null;
          if (!subColMap.has(scid)) {
            const stype = String(scv.type ?? "text").toLowerCase();
            subColMap.set(scid, {
              id: scid,
              title: String(scv.title ?? scid),
              type: stype === "numbers" || stype === "numeric" ? "numbers" : stype === "status" ? "status" : stype === "date" ? "date" : "text"
            });
          }
        }
        subitems.push({
          id: String(s.id ?? `sub-${totalSubs}`),
          name: String(s.name ?? `Subitem ${totalSubs}`),
          values: sVals
        });
      }

      items.push({
        id: itemId,
        name: itemName,
        group: groupTitle,
        values: vals,
        ...(subitems.length > 0 ? { subitems } : {}),
        connectedItems: []
      });
    }

    const nativeBoardId = board.id !== undefined && board.id !== null ? String(board.id).trim() : "";
    const isNativeBoard = /^\d+$/.test(nativeBoardId) && allNativeItemIds;
    const schema: BoardSchema = {
      boardId: nativeBoardId || boardId,
      boardName: String(board.name ?? filename.replace(/\.json$/i, "")),
      columns: parentCols,
      subitemColumns: Array.from(subColMap.values()).slice(0, INTAKE_LIMITS.maxColumns),
      connectedBoardColumns: [],
      referenceDate: formatUtcIsoDate(new Date())
    };
    const serializedBytes = new TextEncoder().encode(JSON.stringify({ schema, items })).byteLength;
    if (serializedBytes > INTAKE_LIMITS.maxSerializedBoardBytes) {
      throw new IntakeLimitError("BOARD_TOO_LARGE", "Normalized board exceeds 4 MB storage budget.");
    }
    return {
      schema,
      items,
      serializedBytes,
      reconciliation: {
        sourceFormat: "json",
        filename,
        sourceRows: rawItems.length,
        importedParents: items.length,
        importedSubitems: totalSubs,
        importedConnected: 0,
        structuralRowsSkipped: 0,
        unresolvedRows: 0,
        groupsDetected: Array.from(groupsSet),
        identityProvenance: isNativeBoard ? "native_monday_ids" : "synthetic",
        complete,
        warnings
      }
    };
  }

  // Format B: ClearCast native { schema, items } JSON (strict runtime validation + no silent truncation)
  if (obj.schema && typeof obj.schema === "object" && Array.isArray(obj.items)) {
    const schemaRaw = obj.schema as Record<string, unknown>;
    if (!Array.isArray(schemaRaw.columns) || schemaRaw.columns.length === 0) {
      throw new IntakeLimitError("INVALID_SCHEMA", "JSON schema must contain a non-empty columns array.");
    }
    if (schemaRaw.columns.length > INTAKE_LIMITS.maxColumns) {
      throw new IntakeLimitError("COLUMN_LIMIT_EXCEEDED", `JSON schema exceeds ${INTAKE_LIMITS.maxColumns} columns.`);
    }
    if (obj.items.length > INTAKE_LIMITS.maxParentItems) {
      throw new IntakeLimitError(
        "PARENT_LIMIT_EXCEEDED",
        `JSON board contains ${obj.items.length} items, exceeding the ${INTAKE_LIMITS.maxParentItems}-item limit.`
      );
    }
    const rawSubCols = schemaRaw.subitemColumns;
    if (rawSubCols !== undefined && !Array.isArray(rawSubCols)) {
      throw new IntakeLimitError("INVALID_SCHEMA", "schema.subitemColumns must be an array.");
    }
    if (Array.isArray(rawSubCols) && rawSubCols.length > INTAKE_LIMITS.maxColumns) {
      throw new IntakeLimitError("COLUMN_LIMIT_EXCEEDED", `schema.subitemColumns exceeds ${INTAKE_LIMITS.maxColumns} columns.`);
    }
    const rawConnCols = schemaRaw.connectedBoardColumns;
    if (rawConnCols !== undefined && !Array.isArray(rawConnCols)) {
      throw new IntakeLimitError("INVALID_SCHEMA", "schema.connectedBoardColumns must be an array.");
    }
    if (Array.isArray(rawConnCols) && rawConnCols.length > INTAKE_LIMITS.maxColumns) {
      throw new IntakeLimitError("COLUMN_LIMIT_EXCEEDED", `schema.connectedBoardColumns exceeds ${INTAKE_LIMITS.maxColumns} columns.`);
    }
    const schema: BoardSchema = {
      boardId,
      boardName: typeof schemaRaw.boardName === "string" && schemaRaw.boardName.trim() ? schemaRaw.boardName : filename.replace(/\.json$/i, ""),
      columns: schemaRaw.columns as MondayColumnSchema[],
      subitemColumns: Array.isArray(rawSubCols) ? (rawSubCols as MondayColumnSchema[]) : [],
      connectedBoardColumns: Array.isArray(rawConnCols) ? (rawConnCols as MondayColumnSchema[]) : [],
      referenceDate: typeof schemaRaw.referenceDate === "string" ? schemaRaw.referenceDate : formatUtcIsoDate(new Date())
    };
    const itemsRaw = obj.items as MondayBoardItem[];
    const problem = boardInputProblem(schema, itemsRaw);
    if (problem) throw new IntakeLimitError(problem.rule, problem.reason);
    const totalSubs = itemsRaw.reduce((acc, it) => acc + (Array.isArray(it.subitems) ? it.subitems.length : 0), 0);
    const totalConn = itemsRaw.reduce((acc, it) => acc + (Array.isArray(it.connectedItems) ? it.connectedItems.length : 0), 0);
    if (totalSubs > INTAKE_LIMITS.maxSubitems) {
      throw new IntakeLimitError("SUBITEM_LIMIT_EXCEEDED", `Subitems exceed ${INTAKE_LIMITS.maxSubitems} limit.`);
    }
    if (totalConn > INTAKE_LIMITS.maxConnectedItems) {
      throw new IntakeLimitError("CONNECTED_LIMIT_EXCEEDED", `Connected items exceed ${INTAKE_LIMITS.maxConnectedItems} limit.`);
    }
    const serializedBytes = new TextEncoder().encode(JSON.stringify({ schema, items: itemsRaw })).byteLength;
    if (serializedBytes > INTAKE_LIMITS.maxSerializedBoardBytes) {
      throw new IntakeLimitError("BOARD_TOO_LARGE", "Normalized board exceeds 4 MB storage budget.");
    }
    return {
      schema,
      items: itemsRaw,
      serializedBytes,
      reconciliation: {
        sourceFormat: "json",
        filename,
        sourceRows: itemsRaw.length,
        importedParents: itemsRaw.length,
        importedSubitems: totalSubs,
        importedConnected: totalConn,
        structuralRowsSkipped: 0,
        unresolvedRows: 0,
        groupsDetected: Array.from(new Set(itemsRaw.map((i) => i.group ?? "Main Group"))),
        identityProvenance: "synthetic",
        complete: true,
        warnings
      }
    };
  }

  throw new IntakeLimitError(
    "UNSUPPORTED_JSON",
    "JSON must be either a monday.com GraphQL board export (data.boards[]) or a ClearCast { schema, items } file."
  );
}
