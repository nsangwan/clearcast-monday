import type { MondayScalar } from "./types";

export type NormalizedNumericResult =
  | { kind: "valid"; value: number; currency?: string; isPercent?: boolean }
  | { kind: "missing" }
  | { kind: "invalid"; raw: string; reason: string }
  | { kind: "ambiguous"; raw: string; value: number; currency?: string; reason: string };

const CURRENCY_PREFIX_MAP: Record<string, string> = {
  $: "USD",
  "€": "EUR",
  "£": "GBP",
  "¥": "JPY",
  USD: "USD",
  EUR: "EUR",
  GBP: "GBP",
  CAD: "CAD",
  AUD: "AUD",
  CHF: "CHF",
  JPY: "JPY"
};

const PLACEHOLDER_TOKENS = new Set([
  "n/a",
  "na",
  "tbd",
  "tba",
  "none",
  "null",
  "-",
  "--",
  "—",
  "pending",
  "#n/a",
  "#ref!",
  "#value!",
  "#div/0!",
  "#name?",
  "#error!"
]);

/**
 * Shared typed numeric & currency normalizer used across intake and AST evaluation.
 * Distinguishes valid numbers, missing blanks, non-numeric placeholders (N/A, TBD, --),
 * European decimal notation (8.400,50), accounting negatives (($1,200)), and embedded currencies.
 */
export function normalizeNumericCell(raw: unknown): NormalizedNumericResult {
  if (raw === null || raw === undefined) {
    return { kind: "missing" };
  }
  if (typeof raw === "number") {
    if (Number.isFinite(raw)) {
      return { kind: "valid", value: raw };
    }
    return { kind: "invalid", raw: String(raw), reason: "Non-finite numeric value" };
  }
  if (typeof raw === "boolean") {
    return { kind: "valid", value: raw ? 1 : 0 };
  }
  if (typeof raw !== "string") {
    return { kind: "invalid", raw: String(raw), reason: "Unsupported value type" };
  }

  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    return { kind: "missing" };
  }
  if (PLACEHOLDER_TOKENS.has(trimmed.toLowerCase())) {
    return {
      kind: "invalid",
      raw: trimmed,
      reason: `Non-numeric placeholder "${trimmed}"`
    };
  }

  let work = trimmed;
  let negative = false;
  let currency: string | undefined;
  let isPercent = false;

  // Accounting negative: ($1,200.50) or (1,200)
  if (work.startsWith("(") && work.endsWith(")")) {
    negative = true;
    work = work.slice(1, -1).trim();
  }

  // Leading/trailing currency code (e.g., "USD 9,500", "EUR 4.200,00", "CA$ 500")
  const codePrefix = /^(USD|EUR|GBP|CAD|AUD|CHF|JPY)\s*/i.exec(work);
  if (codePrefix) {
    currency = CURRENCY_PREFIX_MAP[codePrefix[1]!.toUpperCase()];
    work = work.slice(codePrefix[0].length).trim();
  } else {
    const codeSuffix = /\s*(USD|EUR|GBP|CAD|AUD|CHF|JPY)$/i.exec(work);
    if (codeSuffix) {
      currency = CURRENCY_PREFIX_MAP[codeSuffix[1]!.toUpperCase()];
      work = work.slice(0, work.length - codeSuffix[0].length).trim();
    }
  }

  // Leading sign before symbol (e.g., "-$1,200" or "+€500")
  if (work.startsWith("-")) {
    negative = !negative;
    work = work.slice(1).trim();
  } else if (work.startsWith("+")) {
    work = work.slice(1).trim();
  }

  // Currency symbols
  if (work.startsWith("US$") || work.startsWith("CA$") || work.startsWith("AU$")) {
    currency = work.startsWith("CA$") ? "CAD" : work.startsWith("AU$") ? "AUD" : "USD";
    work = work.slice(3).trim();
  } else if (work.length > 0 && CURRENCY_PREFIX_MAP[work[0]!]) {
    currency = currency ?? CURRENCY_PREFIX_MAP[work[0]!];
    work = work.slice(1).trim();
  } else if (work.length > 0 && CURRENCY_PREFIX_MAP[work[work.length - 1]!]) {
    currency = currency ?? CURRENCY_PREFIX_MAP[work[work.length - 1]!];
    work = work.slice(0, -1).trim();
  }

  // Leading sign after symbol (e.g., "$-1,200")
  if (work.startsWith("-")) {
    negative = !negative;
    work = work.slice(1).trim();
  }

  if (work.endsWith("%")) {
    isPercent = true;
    work = work.slice(0, -1).trim();
  }

  // Strip internal spaces (e.g., "12 500,50")
  const compact = work.replace(/\s+/g, "");
  if (compact.length === 0) {
    return { kind: "invalid", raw: trimmed, reason: `No digits in "${trimmed}"` };
  }

  // Detect European vs US/UK grouping strictly — reject malformed groupings like "1,23,45"
  let normalizedNumStr = compact;
  const hasComma = compact.includes(",");
  const hasDot = compact.includes(".");
  if (hasComma && hasDot) {
    if (/^\d{1,3}(?:\.\d{3})+,\d{1,4}$/.test(compact)) {
      normalizedNumStr = compact.replace(/\./g, "").replace(",", ".");
    } else if (/^\d{1,3}(?:,\d{3})+\.\d+$/.test(compact)) {
      normalizedNumStr = compact.replace(/,/g, "");
    } else {
      return {
        kind: "invalid",
        raw: trimmed,
        reason: `Malformed numeric grouping "${trimmed}"`
      };
    }
  } else if (hasComma && !hasDot) {
    if (/^\d+,\d{1,2}$/.test(compact)) {
      normalizedNumStr = compact.replace(",", ".");
    } else if (/^\d{1,3}(?:,\d{3})+$/.test(compact)) {
      normalizedNumStr = compact.replace(/,/g, "");
    } else {
      return {
        kind: "invalid",
        raw: trimmed,
        reason: `Malformed comma grouping "${trimmed}"`
      };
    }
  }

  if (!/^\d+(?:\.\d+)?$/.test(normalizedNumStr)) {
    return {
      kind: "invalid",
      raw: trimmed,
      reason: `Could not parse "${trimmed}" as a number`
    };
  }

  const parsed = Number(normalizedNumStr);
  if (!Number.isFinite(parsed)) {
    return { kind: "invalid", raw: trimmed, reason: `Numeric overflow for "${trimmed}"` };
  }

  const finalVal = negative ? -parsed : parsed;
  return {
    kind: "valid",
    value: finalVal,
    ...(currency ? { currency } : {}),
    ...(isPercent ? { isPercent: true } : {})
  };
}

/**
 * Decimal-safe half-away-from-zero rounding matching Excel ROUND(x, decimals)
 * so halfway values of both signs (e.g. 10.075 -> 10.08, -10.075 -> -10.08, -1.125 -> -1.13)
 * match identically in JS and XLSX.
 */
export function roundHalfAwayFromZero(val: number, decimals: number = 2): number {
  if (!Number.isFinite(val)) return 0;
  const d = Math.max(0, Math.min(6, Math.trunc(decimals)));
  const abs = Math.abs(val);
  if (abs === 0) return 0;
  const sign = val < 0 ? -1 : 1;
  let rounded: number;
  if (abs >= 1e15) {
    rounded = Math.round(abs);
  } else if (abs < 1e-6) {
    const factor = 10 ** d;
    rounded = Math.round(abs * factor) / factor;
  } else {
    const shifted = Number(`${abs.toFixed(Math.min(12, d + 6))}e${d}`);
    rounded = Number(`${Math.round(shifted)}e-${d}`);
  }
  const out = sign * rounded;
  return Object.is(out, -0) ? 0 : out;
}

/**
 * Extracts an embedded currency symbol/code from a raw scalar cell if present.
 */
export function detectEmbeddedCurrency(raw: MondayScalar | undefined): string | undefined {
  const norm = normalizeNumericCell(raw);
  return norm.kind === "valid" || norm.kind === "ambiguous" ? norm.currency : undefined;
}
