import {
  addBusinessDays,
  businessDaysBetween,
  daysUntilDate,
  formatUtcIsoDate,
  parseUtcIsoDate
} from "./date-math";
import { executeSafeRegexExtract } from "./regex-safety";
import type {
  AstExpr,
  BoardSchema,
  ClearCastRecipeAst,
  ColumnMutationResult,
  ComparatorOp,
  CurrencyConversionSpec,
  ItemEvaluationResult,
  MondayApiCellValue,
  MondayBoardItem,
  MondayChildRow,
  MondayColumnSchema,
  MondayColumnValuesMap,
  MondayRowValues,
  MondayScalar,
  RecipeAction,
  RowPredicate,
  RowSource
} from "./types";

const MAX_AST_DEPTH = 24;

type EvalValue = MondayScalar | Array<string | number>;

interface EvalContext {
  schema: BoardSchema;
  columnMap: Map<string, MondayColumnSchema>;
  item: MondayBoardItem;
  workingValues: MondayRowValues;
  holidays: ReadonlySet<string>;
  referenceDate: string;
  warnings: Set<string>;
}

function isEmptyValue(val: EvalValue | undefined): boolean {
  if (val === null || val === undefined) {
    return true;
  }
  if (typeof val === "string") {
    return val.trim().length === 0;
  }
  if (typeof val === "number") {
    return !Number.isFinite(val);
  }
  if (Array.isArray(val)) {
    return val.length === 0;
  }
  return false;
}

function toFiniteNumber(val: EvalValue | undefined, ctx: EvalContext, hint?: string): number {
  if (typeof val === "number") {
    if (Number.isFinite(val)) {
      return val;
    }
    if (hint) {
      ctx.warnings.add(`Non-finite numeric value in ${hint} coalesced to 0.`);
    }
    return 0;
  }
  if (typeof val === "boolean") {
    return val ? 1 : 0;
  }
  if (typeof val === "string") {
    const cleaned = val.replace(/[$,%\s]/g, "");
    if (cleaned === "") {
      return 0;
    }
    const parsed = Number(cleaned);
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }
  return 0;
}

function toStringValue(val: EvalValue | undefined): string {
  if (val === null || val === undefined) {
    return "";
  }
  if (Array.isArray(val)) {
    return val.join(", ");
  }
  if (typeof val === "number") {
    return Number.isFinite(val) ? String(val) : "";
  }
  return String(val);
}

function toBooleanValue(val: EvalValue | undefined): boolean {
  if (typeof val === "boolean") {
    return val;
  }
  if (typeof val === "number") {
    return Number.isFinite(val) && val !== 0;
  }
  if (typeof val === "string") {
    const norm = val.trim().toLowerCase();
    return norm !== "" && norm !== "false" && norm !== "0" && norm !== "no";
  }
  if (Array.isArray(val)) {
    return val.length > 0;
  }
  return false;
}

function evaluateComparator(
  comparator: ComparatorOp,
  left: EvalValue | undefined,
  right: EvalValue | undefined
): boolean {
  if (comparator === "IN") {
    const list = Array.isArray(right)
      ? right.map((x) => String(x).trim().toLowerCase())
      : toStringValue(right)
          .split(",")
          .map((x) => x.trim().toLowerCase())
          .filter(Boolean);
    const leftNorm = toStringValue(left).trim().toLowerCase();
    return list.includes(leftNorm);
  }

  if (comparator === "CONTAINS") {
    return toStringValue(left)
      .toLowerCase()
      .includes(toStringValue(right).toLowerCase());
  }

  // Numeric comparison if both sides parse cleanly as numbers
  const leftNum =
    typeof left === "number"
      ? left
      : typeof left === "string" && left.trim() !== ""
        ? Number(left)
        : NaN;
  const rightNum =
    typeof right === "number"
      ? right
      : typeof right === "string" && right.trim() !== ""
        ? Number(right)
        : NaN;

  if (Number.isFinite(leftNum) && Number.isFinite(rightNum)) {
    switch (comparator) {
      case "EQ":
        return Math.abs(leftNum - rightNum) < 1e-9;
      case "NEQ":
        return Math.abs(leftNum - rightNum) >= 1e-9;
      case "GT":
        return leftNum > rightNum;
      case "GTE":
        return leftNum >= rightNum;
      case "LT":
        return leftNum < rightNum;
      case "LTE":
        return leftNum <= rightNum;
    }
  }

  // Date comparison if both sides parse as ISO dates
  const leftDate = typeof left === "string" ? parseUtcIsoDate(left) : null;
  const rightDate = typeof right === "string" ? parseUtcIsoDate(right) : null;
  if (leftDate && rightDate) {
    const lt = leftDate.getTime();
    const rt = rightDate.getTime();
    switch (comparator) {
      case "EQ":
        return lt === rt;
      case "NEQ":
        return lt !== rt;
      case "GT":
        return lt > rt;
      case "GTE":
        return lt >= rt;
      case "LT":
        return lt < rt;
      case "LTE":
        return lt <= rt;
    }
  }

  const leftStr = toStringValue(left).trim().toLowerCase();
  const rightStr = toStringValue(right).trim().toLowerCase();

  switch (comparator) {
    case "EQ":
      return leftStr === rightStr;
    case "NEQ":
      return leftStr !== rightStr;
    case "GT":
      return leftStr > rightStr;
    case "GTE":
      return leftStr >= rightStr;
    case "LT":
      return leftStr < rightStr;
    case "LTE":
      return leftStr <= rightStr;
  }
}

export function matchesRowPredicate(row: MondayChildRow, predicate?: RowPredicate): boolean {
  if (!predicate) {
    return true;
  }
  switch (predicate.kind) {
    case "AND":
      return predicate.predicates.every((p) => matchesRowPredicate(row, p));
    case "OR":
      return predicate.predicates.some((p) => matchesRowPredicate(row, p));
    case "NOT":
      return !matchesRowPredicate(row, predicate.predicate);
    case "CMP": {
      const cell = row.values[predicate.columnId] ?? null;
      if (predicate.comparator === "IS_EMPTY") {
        return isEmptyValue(cell);
      }
      if (predicate.comparator === "NOT_EMPTY") {
        return !isEmptyValue(cell);
      }
      return evaluateComparator(predicate.comparator, cell, predicate.value ?? null);
    }
  }
}

function getSourceRows(item: MondayBoardItem, source: RowSource): MondayChildRow[] {
  if (source === "subitems") {
    return item.subitems ?? [];
  }
  return item.connectedItems ?? [];
}

function extractConvertedNumeric(
  row: MondayChildRow,
  targetColumnId: string,
  conversion: CurrencyConversionSpec | undefined,
  ctx: EvalContext
): number {
  const raw = row.values[targetColumnId];
  const base = toFiniteNumber(raw ?? 0, ctx, targetColumnId);
  if (!conversion) {
    return base;
  }
  const currencyRaw = row.values[conversion.currencyColumnId];
  const code = typeof currencyRaw === "string" ? currencyRaw.trim().toUpperCase() : "";
  if (!code) {
    return base * (conversion.defaultRate ?? 1);
  }
  const matchedRate = conversion.rates[code];
  if (typeof matchedRate === "number" && Number.isFinite(matchedRate)) {
    if (matchedRate !== 1) {
      ctx.warnings.add(
        `Applied currency rate ${code} × ${matchedRate} on item "${ctx.item.name}".`
      );
    }
    return base * matchedRate;
  }
  const fallbackRate = conversion.defaultRate ?? 1;
  ctx.warnings.add(
    `Unknown currency "${code}" on item "${ctx.item.name}" defaulted to rate ${fallbackRate}.`
  );
  return base * fallbackRate;
}

export function evaluateAstExpr(expr: AstExpr, ctx: EvalContext, depth: number = 0): EvalValue {
  if (depth > MAX_AST_DEPTH) {
    throw new Error(`AST recursion depth exceeded safety bound of ${MAX_AST_DEPTH}.`);
  }

  switch (expr.op) {
    case "LITERAL":
      return expr.value;

    case "ITEM_NAME":
      return ctx.item.name;

    case "COLUMN_REF": {
      const val = ctx.workingValues[expr.columnId];
      return val === undefined ? null : val;
    }

    case "ADD":
      return (
        toFiniteNumber(evaluateAstExpr(expr.left, ctx, depth + 1), ctx) +
        toFiniteNumber(evaluateAstExpr(expr.right, ctx, depth + 1), ctx)
      );

    case "SUB":
      return (
        toFiniteNumber(evaluateAstExpr(expr.left, ctx, depth + 1), ctx) -
        toFiniteNumber(evaluateAstExpr(expr.right, ctx, depth + 1), ctx)
      );

    case "MUL":
      return (
        toFiniteNumber(evaluateAstExpr(expr.left, ctx, depth + 1), ctx) *
        toFiniteNumber(evaluateAstExpr(expr.right, ctx, depth + 1), ctx)
      );

    case "DIV": {
      const num = toFiniteNumber(evaluateAstExpr(expr.numerator, ctx, depth + 1), ctx);
      const den = toFiniteNumber(evaluateAstExpr(expr.denominator, ctx, depth + 1), ctx);
      if (Math.abs(den) < 1e-12) {
        ctx.warnings.add(
          `Zero-division guard triggered on item "${ctx.item.name}" — returned fallback ${expr.onDivideByZero}.`
        );
        return expr.onDivideByZero;
      }
      return num / den;
    }

    case "PCT": {
      const part = toFiniteNumber(evaluateAstExpr(expr.part, ctx, depth + 1), ctx);
      const whole = toFiniteNumber(evaluateAstExpr(expr.whole, ctx, depth + 1), ctx);
      if (Math.abs(whole) < 1e-12) {
        ctx.warnings.add(
          `Zero-division guard in PCT triggered on item "${ctx.item.name}" — returned fallback ${expr.onDivideByZero}%.`
        );
        return expr.onDivideByZero;
      }
      return (part / whole) * 100;
    }

    case "ROUND": {
      const val = toFiniteNumber(evaluateAstExpr(expr.value, ctx, depth + 1), ctx);
      const decimals = Math.max(0, Math.min(6, Math.trunc(expr.decimals)));
      const factor = 10 ** decimals;
      return Math.round((val + Number.EPSILON) * factor) / factor;
    }

    case "MIN": {
      if (expr.args.length === 0) {
        return 0;
      }
      const nums = expr.args.map((a) => toFiniteNumber(evaluateAstExpr(a, ctx, depth + 1), ctx));
      return Math.min(...nums);
    }

    case "MAX": {
      if (expr.args.length === 0) {
        return 0;
      }
      const nums = expr.args.map((a) => toFiniteNumber(evaluateAstExpr(a, ctx, depth + 1), ctx));
      return Math.max(...nums);
    }

    case "CLAMP": {
      const v = toFiniteNumber(evaluateAstExpr(expr.value, ctx, depth + 1), ctx);
      const min = toFiniteNumber(evaluateAstExpr(expr.min, ctx, depth + 1), ctx);
      const max = toFiniteNumber(evaluateAstExpr(expr.max, ctx, depth + 1), ctx);
      const lower = Math.min(min, max);
      const upper = Math.max(min, max);
      return Math.min(upper, Math.max(lower, v));
    }

    case "CMP": {
      const left = evaluateAstExpr(expr.left, ctx, depth + 1);
      const right = evaluateAstExpr(expr.right, ctx, depth + 1);
      return evaluateComparator(expr.comparator, left, right);
    }

    case "LOGIC": {
      if (expr.operator === "AND") {
        return expr.args.every((arg) => toBooleanValue(evaluateAstExpr(arg, ctx, depth + 1)));
      }
      return expr.args.some((arg) => toBooleanValue(evaluateAstExpr(arg, ctx, depth + 1)));
    }

    case "NOT":
      return !toBooleanValue(evaluateAstExpr(expr.arg, ctx, depth + 1));

    case "IS_EMPTY":
      return isEmptyValue(evaluateAstExpr(expr.arg, ctx, depth + 1));

    case "SUM_WHERE": {
      const rows = getSourceRows(ctx.item, expr.source);
      const matched = rows.filter((r) => matchesRowPredicate(r, expr.where));
      if (matched.length === 0) {
        ctx.warnings.add(
          `Item "${ctx.item.name}" matched 0 ${expr.source === "subitems" ? "subitems" : "connected rows"} for SUM_WHERE — coalesced to 0.`
        );
        return 0;
      }
      let sum = 0;
      for (const row of matched) {
        sum += extractConvertedNumeric(row, expr.targetColumnId, expr.currencyConversion, ctx);
      }
      return Math.round((sum + Number.EPSILON) * 100) / 100;
    }

    case "AVG_WHERE": {
      const rows = getSourceRows(ctx.item, expr.source);
      const matched = rows.filter((r) => matchesRowPredicate(r, expr.where));
      if (matched.length === 0) {
        const fallback = expr.onEmpty ?? 0;
        ctx.warnings.add(
          `Item "${ctx.item.name}" matched 0 ${expr.source === "subitems" ? "subitems" : "connected rows"} for AVG_WHERE — returned fallback ${fallback}.`
        );
        return fallback;
      }
      let sum = 0;
      for (const row of matched) {
        sum += extractConvertedNumeric(row, expr.targetColumnId, expr.currencyConversion, ctx);
      }
      return Math.round((sum / matched.length + Number.EPSILON) * 100) / 100;
    }

    case "COUNT_WHERE": {
      const rows = getSourceRows(ctx.item, expr.source);
      return rows.filter((r) => matchesRowPredicate(r, expr.where)).length;
    }

    case "ANY_WHERE": {
      const rows = getSourceRows(ctx.item, expr.source);
      return rows.some((r) => matchesRowPredicate(r, expr.where));
    }

    case "ALL_WHERE": {
      const rows = getSourceRows(ctx.item, expr.source);
      if (rows.length === 0) {
        return expr.requireNonEmpty ? false : true;
      }
      return rows.every((r) => matchesRowPredicate(r, expr.where));
    }

    case "BUSINESS_DAYS_BETWEEN": {
      const start = evaluateAstExpr(expr.startDate, ctx, depth + 1);
      const end = evaluateAstExpr(expr.endDate, ctx, depth + 1);
      const res = businessDaysBetween(start, end, ctx.holidays);
      if (res === null) {
        ctx.warnings.add(
          `Missing or invalid date in BUSINESS_DAYS_BETWEEN on item "${ctx.item.name}" — coalesced to 0.`
        );
        return 0;
      }
      return res;
    }

    case "ADD_BUSINESS_DAYS": {
      const start = evaluateAstExpr(expr.startDate, ctx, depth + 1);
      const days = toFiniteNumber(evaluateAstExpr(expr.days, ctx, depth + 1), ctx);
      const res = addBusinessDays(start, days, ctx.holidays);
      if (res === null) {
        ctx.warnings.add(
          `Missing start date in ADD_BUSINESS_DAYS on item "${ctx.item.name}" — kept empty.`
        );
        return null;
      }
      return res;
    }

    case "DAYS_UNTIL": {
      const target = evaluateAstExpr(expr.targetDate, ctx, depth + 1);
      const res = daysUntilDate(
        target,
        ctx.referenceDate,
        Boolean(expr.businessDaysOnly),
        ctx.holidays
      );
      if (res === null) {
        ctx.warnings.add(
          `Missing target date in DAYS_UNTIL on item "${ctx.item.name}" — coalesced to 0.`
        );
        return 0;
      }
      return res;
    }

    case "FORMAT_ISO_DATE": {
      const val = evaluateAstExpr(expr.value, ctx, depth + 1);
      const parsed = parseUtcIsoDate(val);
      return parsed ? formatUtcIsoDate(parsed) : null;
    }

    case "CONCAT": {
      return expr.args
        .map((arg) => toStringValue(evaluateAstExpr(arg, ctx, depth + 1)))
        .join("");
    }

    case "TRIM":
      return toStringValue(evaluateAstExpr(expr.value, ctx, depth + 1)).trim();

    case "UPPER":
      return toStringValue(evaluateAstExpr(expr.value, ctx, depth + 1)).toUpperCase();

    case "LOWER":
      return toStringValue(evaluateAstExpr(expr.value, ctx, depth + 1)).toLowerCase();

    case "REGEX_EXTRACT": {
      const input = toStringValue(evaluateAstExpr(expr.value, ctx, depth + 1));
      return executeSafeRegexExtract(
        input,
        expr.pattern,
        expr.group ?? 0,
        expr.fallback ?? ""
      );
    }

    case "COALESCE": {
      for (const arg of expr.args) {
        const val = evaluateAstExpr(arg, ctx, depth + 1);
        if (!isEmptyValue(val)) {
          return Array.isArray(val) ? val.join(", ") : val;
        }
      }
      return null;
    }

    case "IF": {
      const cond = toBooleanValue(evaluateAstExpr(expr.condition, ctx, depth + 1));
      return cond
        ? evaluateAstExpr(expr.thenExpr, ctx, depth + 1)
        : evaluateAstExpr(expr.elseExpr, ctx, depth + 1);
    }
  }
}

function coerceToMondayColumnValue(
  rawValue: EvalValue,
  column: MondayColumnSchema,
  ctx: EvalContext
): { scalar: MondayScalar; mondayApiValue: MondayApiCellValue } {
  switch (column.type) {
    case "numbers": {
      if (rawValue === null) {
        return { scalar: null, mondayApiValue: "" };
      }
      const num = toFiniteNumber(rawValue, ctx, column.title);
      const rounded = Math.round((num + Number.EPSILON) * 100) / 100;
      return { scalar: rounded, mondayApiValue: String(rounded) };
    }
    case "status": {
      const label = toStringValue(rawValue).trim();
      if (!label) {
        return { scalar: null, mondayApiValue: {} };
      }
      return { scalar: label, mondayApiValue: { label } };
    }
    case "date": {
      const parsed = parseUtcIsoDate(rawValue);
      if (!parsed) {
        return { scalar: null, mondayApiValue: {} };
      }
      const iso = formatUtcIsoDate(parsed);
      return { scalar: iso, mondayApiValue: { date: iso } };
    }
    case "text":
    default: {
      const text = toStringValue(rawValue);
      return { scalar: text, mondayApiValue: text };
    }
  }
}

function scalarsEqual(a: MondayScalar, b: MondayScalar): boolean {
  if (a === b) {
    return true;
  }
  if (typeof a === "number" && typeof b === "number") {
    return Math.abs(a - b) < 1e-6;
  }
  if ((a === null || a === "") && (b === null || b === "")) {
    return true;
  }
  return false;
}

function executeActions(
  actions: RecipeAction[],
  ctx: EvalContext,
  mutationMap: Map<
    string,
    { before: MondayScalar; after: MondayScalar; mondayApiValue: MondayApiCellValue }
  >,
  depth: number = 0
): void {
  if (depth > MAX_AST_DEPTH) {
    throw new Error("Recipe action nesting exceeded maximum depth.");
  }

  for (const action of actions) {
    if (action.kind === "SET_COLUMN") {
      const col = ctx.columnMap.get(action.targetColumnId);
      if (!col) {
        throw new Error(`Missing target column "${action.targetColumnId}" during AST execution.`);
      }
      const initialBefore = mutationMap.has(col.id)
        ? mutationMap.get(col.id)!.before
        : (ctx.item.values[col.id] ?? null);
      const evaluated = evaluateAstExpr(action.expression, ctx, 0);
      const { scalar, mondayApiValue } = coerceToMondayColumnValue(evaluated, col, ctx);
      ctx.workingValues[col.id] = scalar;
      mutationMap.set(col.id, {
        before: initialBefore,
        after: scalar,
        mondayApiValue
      });
    } else if (action.kind === "IF_ELSE") {
      const cond = toBooleanValue(evaluateAstExpr(action.condition, ctx, 0));
      if (cond) {
        executeActions(action.thenActions, ctx, mutationMap, depth + 1);
      } else if (action.elseActions && action.elseActions.length > 0) {
        executeActions(action.elseActions, ctx, mutationMap, depth + 1);
      }
    }
  }
}

/**
 * Evaluates a compiled ClearCastRecipeAst against a single Monday item in <1ms
 * with ZERO eval(), ZERO new Function(), and ZERO LLM tokens.
 */
export function evaluateRecipeOnItem(
  recipe: ClearCastRecipeAst,
  schema: BoardSchema,
  item: MondayBoardItem
): ItemEvaluationResult {
  const startedAt = performance.now();
  const columnMap = new Map<string, MondayColumnSchema>(
    schema.columns.map((col) => [col.id, col])
  );
  const workingValues: MondayRowValues = { ...item.values };
  const holidays = new Set<string>(schema.holidays ?? []);
  const referenceDate =
    schema.referenceDate ?? formatUtcIsoDate(new Date());

  const ctx: EvalContext = {
    schema,
    columnMap,
    item,
    workingValues,
    holidays,
    referenceDate,
    warnings: new Set<string>()
  };

  const mutationMap = new Map<
    string,
    { before: MondayScalar; after: MondayScalar; mondayApiValue: MondayApiCellValue }
  >();

  executeActions(recipe.actions, ctx, mutationMap, 0);

  const mutations: ColumnMutationResult[] = [];
  const mondayColumnValuesPayload: MondayColumnValuesMap = {};

  for (const [columnId, entry] of mutationMap.entries()) {
    const col = columnMap.get(columnId)!;
    const changed = !scalarsEqual(entry.before, entry.after);
    mutations.push({
      columnId,
      columnTitle: col.title,
      columnType: col.type,
      before: entry.before,
      after: entry.after,
      changed,
      mondayApiValue: entry.mondayApiValue
    });
    if (changed) {
      mondayColumnValuesPayload[columnId] = entry.mondayApiValue;
    }
  }

  const executionTimeMs = Math.round((performance.now() - startedAt) * 1000) / 1000;

  return {
    itemId: item.id,
    itemName: item.name,
    mutations,
    warnings: Array.from(ctx.warnings),
    mondayColumnValuesPayload,
    executionTimeMs
  };
}
