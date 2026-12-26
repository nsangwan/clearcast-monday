import { parseUtcIsoDate } from "../ast/date-math";
import { validateSafeRegexPattern } from "../ast/regex-safety";
import type {
  AstExpr,
  BoardSchema,
  ClearCastRecipeAst,
  MondayColumnSchema,
  MondayColumnType,
  RecipeAction,
  RowPredicate,
  RowSource
} from "../ast/types";

export type InferredValueType =
  | "number"
  | "string"
  | "boolean"
  | "date"
  | "null"
  | "unknown";

export type VerificationErrorCode =
  | "EMPTY_ACTIONS"
  | "MAX_DEPTH_EXCEEDED"
  | "MAX_NODES_EXCEEDED"
  | "MAX_ACTIONS_EXCEEDED"
  | "CIRCULAR_COLUMN_DEPENDENCY"
  | "UNKNOWN_OPERATOR"
  | "MISSING_COLUMN"
  | "READONLY_TARGET_COLUMN"
  | "MISSING_CHILD_COLUMN"
  | "CHILD_TARGET_NOT_NUMERIC"
  | "TYPE_MISMATCH"
  | "INVALID_STATUS_LABEL"
  | "MISSING_ZERO_DIVISION_GUARD"
  | "UNSAFE_REGEX_PATTERN"
  | "INVALID_CURRENCY_RATE";

const MAX_TOTAL_AST_NODES = 250;
const MAX_TOTAL_ACTIONS = 32;

export interface VerificationDiagnostic {
  code: VerificationErrorCode;
  severity: "error" | "warning";
  path: string;
  message: string;
  expected?: string;
  actual?: string;
}

export interface VerificationResult {
  valid: boolean;
  diagnostics: VerificationDiagnostic[];
  referencedParentColumns: string[];
  referencedSubitemColumns: string[];
  referencedConnectedColumns: string[];
  mutatedColumns: string[];
}

const WRITABLE_COLUMN_TYPES = new Set<MondayColumnType>([
  "numbers",
  "status",
  "date",
  "text"
]);

function mapColumnToInferredType(col: MondayColumnSchema): InferredValueType {
  switch (col.type) {
    case "numbers":
      return "number";
    case "date":
      return "date";
    case "status":
    case "text":
      return "string";
    default:
      return "unknown";
  }
}

function getChildColumnMap(
  schema: BoardSchema,
  source: RowSource
): Map<string, MondayColumnSchema> {
  const cols =
    source === "subitems" ? schema.subitemColumns : schema.connectedBoardColumns;
  return new Map(cols.map((c) => [c.id, c]));
}

function collectStatusStringLiterals(expr: AstExpr): string[] {
  if (expr.op === "LITERAL" && typeof expr.value === "string") {
    return [expr.value];
  }
  if (expr.op === "IF") {
    return [
      ...collectStatusStringLiterals(expr.thenExpr),
      ...collectStatusStringLiterals(expr.elseExpr)
    ];
  }
  if (expr.op === "COALESCE") {
    return expr.args.flatMap((a) => collectStatusStringLiterals(a));
  }
  return [];
}

function verifyRowPredicate(
  pred: RowPredicate,
  childMap: Map<string, MondayColumnSchema>,
  source: RowSource,
  path: string,
  diagnostics: VerificationDiagnostic[],
  childRefSet: Set<string>
): void {
  switch (pred.kind) {
    case "AND":
    case "OR":
      pred.predicates.forEach((p, idx) =>
        verifyRowPredicate(
          p,
          childMap,
          source,
          `${path}.predicates[${idx}]`,
          diagnostics,
          childRefSet
        )
      );
      return;
    case "NOT":
      verifyRowPredicate(
        pred.predicate,
        childMap,
        source,
        `${path}.predicate`,
        diagnostics,
        childRefSet
      );
      return;
    case "CMP":
      childRefSet.add(pred.columnId);
      if (!childMap.has(pred.columnId)) {
        diagnostics.push({
          code: "MISSING_CHILD_COLUMN",
          severity: "error",
          path: `${path}.columnId`,
          message: `Filter column "${pred.columnId}" does not exist in ${source} schema.`,
          expected: Array.from(childMap.keys()).join(", "),
          actual: pred.columnId
        });
      }
      return;
  }
}

/**
 * Statically checks every AST expression node, infers its output type, and validates
 * column existence, zero-division guards, regex safety, and child rollup schemas.
 */
export function verifyAstExpr(
  expr: AstExpr,
  schema: BoardSchema,
  parentMap: Map<string, MondayColumnSchema>,
  path: string,
  diagnostics: VerificationDiagnostic[],
  refs: {
    parent: Set<string>;
    subitems: Set<string>;
    connected: Set<string>;
  },
  depth: number = 0
): InferredValueType {
  if (depth > 24) {
    diagnostics.push({
      code: "MAX_DEPTH_EXCEEDED",
      severity: "error",
      path,
      message: "AST expression exceeded maximum allowed depth of 24."
    });
    return "unknown";
  }

  if (!expr || typeof expr !== "object" || typeof (expr as { op?: unknown }).op !== "string") {
    diagnostics.push({
      code: "UNKNOWN_OPERATOR",
      severity: "error",
      path,
      message: "AST node is missing a valid string 'op' field."
    });
    return "unknown";
  }

  switch (expr.op) {
    case "LITERAL": {
      if (expr.value === null) {
        return "null";
      }
      if (typeof expr.value === "number") {
        if (!Number.isFinite(expr.value)) {
          diagnostics.push({
            code: "TYPE_MISMATCH",
            severity: "error",
            path,
            message: "Numeric LITERAL must be a finite number."
          });
        }
        return "number";
      }
      if (typeof expr.value === "boolean") {
        return "boolean";
      }
      if (typeof expr.value === "string") {
        if (/^\d{4}-\d{2}-\d{2}$/.test(expr.value) && parseUtcIsoDate(expr.value)) {
          return "date";
        }
        return "string";
      }
      return "unknown";
    }

    case "ITEM_NAME":
      return "string";

    case "COLUMN_REF": {
      refs.parent.add(expr.columnId);
      const col = parentMap.get(expr.columnId);
      if (!col) {
        diagnostics.push({
          code: "MISSING_COLUMN",
          severity: "error",
          path: `${path}.columnId`,
          message: `Referenced column "${expr.columnId}" does not exist on board "${schema.boardName}".`,
          expected: Array.from(parentMap.keys()).join(", "),
          actual: expr.columnId
        });
        return "unknown";
      }
      return mapColumnToInferredType(col);
    }

    case "ADD":
    case "SUB":
    case "MUL": {
      const lt = verifyAstExpr(expr.left, schema, parentMap, `${path}.left`, diagnostics, refs, depth + 1);
      const rt = verifyAstExpr(expr.right, schema, parentMap, `${path}.right`, diagnostics, refs, depth + 1);
      for (const [side, t] of [
        ["left", lt],
        ["right", rt]
      ] as const) {
        if (t !== "number" && t !== "unknown" && t !== "null") {
          diagnostics.push({
            code: "TYPE_MISMATCH",
            severity: "error",
            path: `${path}.${side}`,
            message: `Arithmetic operator ${expr.op} expects numeric operand on ${side}, got ${t}.`,
            expected: "number",
            actual: t
          });
        }
      }
      return "number";
    }

    case "DIV": {
      if (typeof expr.onDivideByZero !== "number" || !Number.isFinite(expr.onDivideByZero)) {
        diagnostics.push({
          code: "MISSING_ZERO_DIVISION_GUARD",
          severity: "error",
          path: `${path}.onDivideByZero`,
          message: "DIV operator requires an explicit finite numeric onDivideByZero fallback."
        });
      }
      const nt = verifyAstExpr(
        expr.numerator,
        schema,
        parentMap,
        `${path}.numerator`,
        diagnostics,
        refs,
        depth + 1
      );
      const dt = verifyAstExpr(
        expr.denominator,
        schema,
        parentMap,
        `${path}.denominator`,
        diagnostics,
        refs,
        depth + 1
      );
      if (nt !== "number" && nt !== "unknown") {
        diagnostics.push({
          code: "TYPE_MISMATCH",
          severity: "error",
          path: `${path}.numerator`,
          message: `DIV numerator must evaluate to number, got ${nt}.`,
          expected: "number",
          actual: nt
        });
      }
      if (dt !== "number" && dt !== "unknown") {
        diagnostics.push({
          code: "TYPE_MISMATCH",
          severity: "error",
          path: `${path}.denominator`,
          message: `DIV denominator must evaluate to number, got ${dt}.`,
          expected: "number",
          actual: dt
        });
      }
      return "number";
    }

    case "PCT": {
      if (typeof expr.onDivideByZero !== "number" || !Number.isFinite(expr.onDivideByZero)) {
        diagnostics.push({
          code: "MISSING_ZERO_DIVISION_GUARD",
          severity: "error",
          path: `${path}.onDivideByZero`,
          message: "PCT operator requires an explicit finite numeric onDivideByZero fallback."
        });
      }
      const pt = verifyAstExpr(expr.part, schema, parentMap, `${path}.part`, diagnostics, refs, depth + 1);
      const wt = verifyAstExpr(expr.whole, schema, parentMap, `${path}.whole`, diagnostics, refs, depth + 1);
      if (pt !== "number" && pt !== "unknown") {
        diagnostics.push({
          code: "TYPE_MISMATCH",
          severity: "error",
          path: `${path}.part`,
          message: `PCT part must evaluate to number, got ${pt}.`,
          expected: "number",
          actual: pt
        });
      }
      if (wt !== "number" && wt !== "unknown") {
        diagnostics.push({
          code: "TYPE_MISMATCH",
          severity: "error",
          path: `${path}.whole`,
          message: `PCT whole must evaluate to number, got ${wt}.`,
          expected: "number",
          actual: wt
        });
      }
      return "number";
    }

    case "ROUND": {
      const vt = verifyAstExpr(expr.value, schema, parentMap, `${path}.value`, diagnostics, refs, depth + 1);
      if (vt !== "number" && vt !== "unknown") {
        diagnostics.push({
          code: "TYPE_MISMATCH",
          severity: "error",
          path: `${path}.value`,
          message: `ROUND expects a numeric value, got ${vt}.`,
          expected: "number",
          actual: vt
        });
      }
      return "number";
    }

    case "MIN":
    case "MAX": {
      if (!Array.isArray(expr.args) || expr.args.length === 0) {
        diagnostics.push({
          code: "TYPE_MISMATCH",
          severity: "error",
          path: `${path}.args`,
          message: `${expr.op} requires at least one numeric argument.`
        });
        return "number";
      }
      expr.args.forEach((arg, idx) => {
        const at = verifyAstExpr(arg, schema, parentMap, `${path}.args[${idx}]`, diagnostics, refs, depth + 1);
        if (at !== "number" && at !== "unknown") {
          diagnostics.push({
            code: "TYPE_MISMATCH",
            severity: "error",
            path: `${path}.args[${idx}]`,
            message: `${expr.op} argument ${idx} must be number, got ${at}.`,
            expected: "number",
            actual: at
          });
        }
      });
      return "number";
    }

    case "CLAMP": {
      for (const field of ["value", "min", "max"] as const) {
        const ft = verifyAstExpr(
          expr[field],
          schema,
          parentMap,
          `${path}.${field}`,
          diagnostics,
          refs,
          depth + 1
        );
        if (ft !== "number" && ft !== "unknown") {
          diagnostics.push({
            code: "TYPE_MISMATCH",
            severity: "error",
            path: `${path}.${field}`,
            message: `CLAMP.${field} must evaluate to number, got ${ft}.`,
            expected: "number",
            actual: ft
          });
        }
      }
      return "number";
    }

    case "CMP": {
      verifyAstExpr(expr.left, schema, parentMap, `${path}.left`, diagnostics, refs, depth + 1);
      verifyAstExpr(expr.right, schema, parentMap, `${path}.right`, diagnostics, refs, depth + 1);
      return "boolean";
    }

    case "LOGIC": {
      expr.args.forEach((arg, idx) => {
        verifyAstExpr(arg, schema, parentMap, `${path}.args[${idx}]`, diagnostics, refs, depth + 1);
      });
      return "boolean";
    }

    case "NOT":
    case "IS_EMPTY": {
      verifyAstExpr(expr.arg, schema, parentMap, `${path}.arg`, diagnostics, refs, depth + 1);
      return "boolean";
    }

    case "SUM_WHERE":
    case "AVG_WHERE": {
      const childMap = getChildColumnMap(schema, expr.source);
      const refSet = expr.source === "subitems" ? refs.subitems : refs.connected;
      refSet.add(expr.targetColumnId);
      const targetCol = childMap.get(expr.targetColumnId);
      if (!targetCol) {
        diagnostics.push({
          code: "MISSING_CHILD_COLUMN",
          severity: "error",
          path: `${path}.targetColumnId`,
          message: `Rollup target column "${expr.targetColumnId}" does not exist in ${expr.source} schema.`,
          expected: Array.from(childMap.keys()).join(", "),
          actual: expr.targetColumnId
        });
      } else if (targetCol.type !== "numbers") {
        diagnostics.push({
          code: "CHILD_TARGET_NOT_NUMERIC",
          severity: "error",
          path: `${path}.targetColumnId`,
          message: `${expr.op} target column "${expr.targetColumnId}" must be of type "numbers", got "${targetCol.type}".`,
          expected: "numbers",
          actual: targetCol.type
        });
      }
      if (expr.where) {
        verifyRowPredicate(expr.where, childMap, expr.source, `${path}.where`, diagnostics, refSet);
      }
      if (expr.currencyConversion) {
        refSet.add(expr.currencyConversion.currencyColumnId);
        if (!childMap.has(expr.currencyConversion.currencyColumnId)) {
          diagnostics.push({
            code: "MISSING_CHILD_COLUMN",
            severity: "error",
            path: `${path}.currencyConversion.currencyColumnId`,
            message: `Currency column "${expr.currencyConversion.currencyColumnId}" does not exist in ${expr.source} schema.`,
            expected: Array.from(childMap.keys()).join(", "),
            actual: expr.currencyConversion.currencyColumnId
          });
        }
        for (const [currency, rate] of Object.entries(expr.currencyConversion.rates)) {
          if (typeof rate !== "number" || !Number.isFinite(rate) || rate <= 0) {
            diagnostics.push({
              code: "INVALID_CURRENCY_RATE",
              severity: "error",
              path: `${path}.currencyConversion.rates.${currency}`,
              message: `Currency conversion rate for "${currency}" must be a positive finite number.`
            });
          }
        }
      }
      return "number";
    }

    case "COUNT_WHERE": {
      const childMap = getChildColumnMap(schema, expr.source);
      const refSet = expr.source === "subitems" ? refs.subitems : refs.connected;
      if (expr.where) {
        verifyRowPredicate(expr.where, childMap, expr.source, `${path}.where`, diagnostics, refSet);
      }
      return "number";
    }

    case "ANY_WHERE":
    case "ALL_WHERE": {
      const childMap = getChildColumnMap(schema, expr.source);
      const refSet = expr.source === "subitems" ? refs.subitems : refs.connected;
      verifyRowPredicate(expr.where, childMap, expr.source, `${path}.where`, diagnostics, refSet);
      return "boolean";
    }

    case "BUSINESS_DAYS_BETWEEN": {
      const st = verifyAstExpr(
        expr.startDate,
        schema,
        parentMap,
        `${path}.startDate`,
        diagnostics,
        refs,
        depth + 1
      );
      const et = verifyAstExpr(
        expr.endDate,
        schema,
        parentMap,
        `${path}.endDate`,
        diagnostics,
        refs,
        depth + 1
      );
      if (st !== "date" && st !== "string" && st !== "unknown") {
        diagnostics.push({
          code: "TYPE_MISMATCH",
          severity: "error",
          path: `${path}.startDate`,
          message: `BUSINESS_DAYS_BETWEEN.startDate expects date, got ${st}.`,
          expected: "date",
          actual: st
        });
      }
      if (et !== "date" && et !== "string" && et !== "unknown") {
        diagnostics.push({
          code: "TYPE_MISMATCH",
          severity: "error",
          path: `${path}.endDate`,
          message: `BUSINESS_DAYS_BETWEEN.endDate expects date, got ${et}.`,
          expected: "date",
          actual: et
        });
      }
      return "number";
    }

    case "ADD_BUSINESS_DAYS": {
      const st = verifyAstExpr(
        expr.startDate,
        schema,
        parentMap,
        `${path}.startDate`,
        diagnostics,
        refs,
        depth + 1
      );
      const dt = verifyAstExpr(expr.days, schema, parentMap, `${path}.days`, diagnostics, refs, depth + 1);
      if (st !== "date" && st !== "string" && st !== "unknown") {
        diagnostics.push({
          code: "TYPE_MISMATCH",
          severity: "error",
          path: `${path}.startDate`,
          message: `ADD_BUSINESS_DAYS.startDate expects date, got ${st}.`,
          expected: "date",
          actual: st
        });
      }
      if (dt !== "number" && dt !== "unknown") {
        diagnostics.push({
          code: "TYPE_MISMATCH",
          severity: "error",
          path: `${path}.days`,
          message: `ADD_BUSINESS_DAYS.days expects number, got ${dt}.`,
          expected: "number",
          actual: dt
        });
      }
      return "date";
    }

    case "DAYS_UNTIL": {
      const tt = verifyAstExpr(
        expr.targetDate,
        schema,
        parentMap,
        `${path}.targetDate`,
        diagnostics,
        refs,
        depth + 1
      );
      if (tt !== "date" && tt !== "string" && tt !== "unknown") {
        diagnostics.push({
          code: "TYPE_MISMATCH",
          severity: "error",
          path: `${path}.targetDate`,
          message: `DAYS_UNTIL.targetDate expects date, got ${tt}.`,
          expected: "date",
          actual: tt
        });
      }
      return "number";
    }

    case "FORMAT_ISO_DATE": {
      verifyAstExpr(expr.value, schema, parentMap, `${path}.value`, diagnostics, refs, depth + 1);
      return "date";
    }

    case "CONCAT": {
      expr.args.forEach((arg, idx) => {
        verifyAstExpr(arg, schema, parentMap, `${path}.args[${idx}]`, diagnostics, refs, depth + 1);
      });
      return "string";
    }

    case "TRIM":
    case "UPPER":
    case "LOWER": {
      verifyAstExpr(expr.value, schema, parentMap, `${path}.value`, diagnostics, refs, depth + 1);
      return "string";
    }

    case "REGEX_EXTRACT": {
      verifyAstExpr(expr.value, schema, parentMap, `${path}.value`, diagnostics, refs, depth + 1);
      const safety = validateSafeRegexPattern(expr.pattern);
      if (!safety.safe) {
        diagnostics.push({
          code: "UNSAFE_REGEX_PATTERN",
          severity: "error",
          path: `${path}.pattern`,
          message: safety.reason ?? "Unsafe regex pattern rejected."
        });
      }
      return "string";
    }

    case "COALESCE": {
      let resolved: InferredValueType = "unknown";
      expr.args.forEach((arg, idx) => {
        const at = verifyAstExpr(
          arg,
          schema,
          parentMap,
          `${path}.args[${idx}]`,
          diagnostics,
          refs,
          depth + 1
        );
        if (resolved === "unknown" && at !== "null" && at !== "unknown") {
          resolved = at;
        }
      });
      return resolved;
    }

    case "IF": {
      verifyAstExpr(
        expr.condition,
        schema,
        parentMap,
        `${path}.condition`,
        diagnostics,
        refs,
        depth + 1
      );
      const tt = verifyAstExpr(
        expr.thenExpr,
        schema,
        parentMap,
        `${path}.thenExpr`,
        diagnostics,
        refs,
        depth + 1
      );
      const et = verifyAstExpr(
        expr.elseExpr,
        schema,
        parentMap,
        `${path}.elseExpr`,
        diagnostics,
        refs,
        depth + 1
      );
      if (tt === et) {
        return tt;
      }
      if (tt === "null") {
        return et;
      }
      if (et === "null") {
        return tt;
      }
      // date literals ("YYYY-MM-DD") are also valid strings
      if ((tt === "date" && et === "string") || (tt === "string" && et === "date")) {
        return "string";
      }
      return tt !== "unknown" ? tt : et;
    }

    default: {
      diagnostics.push({
        code: "UNKNOWN_OPERATOR",
        severity: "error",
        path,
        message: `Unsupported AST operator "${String((expr as { op?: unknown }).op)}".`
      });
      return "unknown";
    }
  }
}

function verifyActions(
  actions: RecipeAction[],
  schema: BoardSchema,
  parentMap: Map<string, MondayColumnSchema>,
  path: string,
  diagnostics: VerificationDiagnostic[],
  refs: {
    parent: Set<string>;
    subitems: Set<string>;
    connected: Set<string>;
    mutated: Set<string>;
  },
  depth: number = 0
): void {
  if (depth > 16) {
    diagnostics.push({
      code: "MAX_DEPTH_EXCEEDED",
      severity: "error",
      path,
      message: "Action nesting exceeded maximum depth of 16."
    });
    return;
  }

  actions.forEach((action, idx) => {
    const actionPath = `${path}[${idx}]`;
    if (action.kind === "SET_COLUMN") {
      refs.mutated.add(action.targetColumnId);
      const targetCol = parentMap.get(action.targetColumnId);
      if (!targetCol) {
        diagnostics.push({
          code: "MISSING_COLUMN",
          severity: "error",
          path: `${actionPath}.targetColumnId`,
          message: `Target column "${action.targetColumnId}" does not exist on board "${schema.boardName}".`,
          expected: Array.from(parentMap.keys()).join(", "),
          actual: action.targetColumnId
        });
      } else if (!WRITABLE_COLUMN_TYPES.has(targetCol.type)) {
        diagnostics.push({
          code: "READONLY_TARGET_COLUMN",
          severity: "error",
          path: `${actionPath}.targetColumnId`,
          message: `Column "${targetCol.title}" (${targetCol.type}) cannot be written directly.`
        });
      }

      const exprType = verifyAstExpr(
        action.expression,
        schema,
        parentMap,
        `${actionPath}.expression`,
        diagnostics,
        refs,
        0
      );

      if (targetCol && WRITABLE_COLUMN_TYPES.has(targetCol.type)) {
        if (targetCol.type === "numbers" && exprType !== "number" && exprType !== "unknown") {
          diagnostics.push({
            code: "TYPE_MISMATCH",
            severity: "error",
            path: `${actionPath}.expression`,
            message: `Numeric target column "${targetCol.title}" (${targetCol.id}) cannot receive expression of type "${exprType}".`,
            expected: "number",
            actual: exprType
          });
        } else if (
          targetCol.type === "date" &&
          exprType !== "date" &&
          exprType !== "null" &&
          exprType !== "unknown"
        ) {
          diagnostics.push({
            code: "TYPE_MISMATCH",
            severity: "error",
            path: `${actionPath}.expression`,
            message: `Date target column "${targetCol.title}" (${targetCol.id}) requires a date expression, got "${exprType}".`,
            expected: "date",
            actual: exprType
          });
        } else if (targetCol.type === "status") {
          if (exprType !== "string" && exprType !== "unknown") {
            diagnostics.push({
              code: "TYPE_MISMATCH",
              severity: "error",
              path: `${actionPath}.expression`,
              message: `Status target column "${targetCol.title}" (${targetCol.id}) requires string label output, got "${exprType}".`,
              expected: "string",
              actual: exprType
            });
          } else if (targetCol.labels && targetCol.labels.length > 0) {
            const candidateLabels = collectStatusStringLiterals(action.expression);
            for (const candidate of candidateLabels) {
              if (!targetCol.labels.includes(candidate)) {
                diagnostics.push({
                  code: "INVALID_STATUS_LABEL",
                  severity: "error",
                  path: `${actionPath}.expression`,
                  message: `Status label "${candidate}" is not configured on column "${targetCol.title}". Allowed labels: ${targetCol.labels.join(", ")}.`,
                  expected: targetCol.labels.join(" | "),
                  actual: candidate
                });
              }
            }
          }
        }
      }
    } else if (action.kind === "IF_ELSE") {
      verifyAstExpr(
        action.condition,
        schema,
        parentMap,
        `${actionPath}.condition`,
        diagnostics,
        refs,
        0
      );
      verifyActions(
        action.thenActions,
        schema,
        parentMap,
        `${actionPath}.thenActions`,
        diagnostics,
        refs,
        depth + 1
      );
      if (action.elseActions && action.elseActions.length > 0) {
        verifyActions(
          action.elseActions,
          schema,
          parentMap,
          `${actionPath}.elseActions`,
          diagnostics,
          refs,
          depth + 1
        );
      }
    }
  });
}

function collectParentExprReads(expr: AstExpr, out: Set<string>, counter: { nodes: number }): void {
  counter.nodes++;
  if (counter.nodes > MAX_TOTAL_AST_NODES + 1) return;
  switch (expr.op) {
    case "COLUMN_REF":
      out.add(`parent:${expr.columnId}`);
      return;
    case "ADD":
    case "SUB":
    case "MUL":
      collectParentExprReads(expr.left, out, counter);
      collectParentExprReads(expr.right, out, counter);
      return;
    case "DIV":
      collectParentExprReads(expr.numerator, out, counter);
      collectParentExprReads(expr.denominator, out, counter);
      return;
    case "PCT":
      collectParentExprReads(expr.part, out, counter);
      collectParentExprReads(expr.whole, out, counter);
      return;
    case "ROUND":
    case "FORMAT_ISO_DATE":
    case "TRIM":
    case "UPPER":
    case "LOWER":
    case "REGEX_EXTRACT":
      collectParentExprReads(expr.value, out, counter);
      return;
    case "MIN":
    case "MAX":
    case "LOGIC":
    case "CONCAT":
    case "COALESCE":
      for (const a of expr.args) collectParentExprReads(a, out, counter);
      return;
    case "CLAMP":
      collectParentExprReads(expr.value, out, counter);
      collectParentExprReads(expr.min, out, counter);
      collectParentExprReads(expr.max, out, counter);
      return;
    case "CMP":
      collectParentExprReads(expr.left, out, counter);
      collectParentExprReads(expr.right, out, counter);
      return;
    case "NOT":
    case "IS_EMPTY":
      collectParentExprReads(expr.arg, out, counter);
      return;
    case "BUSINESS_DAYS_BETWEEN":
      collectParentExprReads(expr.startDate, out, counter);
      collectParentExprReads(expr.endDate, out, counter);
      return;
    case "ADD_BUSINESS_DAYS":
      collectParentExprReads(expr.startDate, out, counter);
      collectParentExprReads(expr.days, out, counter);
      return;
    case "DAYS_UNTIL":
      collectParentExprReads(expr.targetDate, out, counter);
      return;
    case "IF":
      collectParentExprReads(expr.condition, out, counter);
      collectParentExprReads(expr.thenExpr, out, counter);
      collectParentExprReads(expr.elseExpr, out, counter);
      return;
    default:
      return;
  }
}

function buildDependencyEdges(
  actions: RecipeAction[],
  edges: Map<string, Set<string>>,
  inheritedCondReads: Set<string>,
  counter: { nodes: number; actions: number }
): void {
  for (const action of actions) {
    counter.actions++;
    if (counter.actions > MAX_TOTAL_ACTIONS + 1) return;
    if (action.kind === "SET_COLUMN") {
      const targetKey = `parent:${action.targetColumnId}`;
      const reads = new Set<string>(inheritedCondReads);
      collectParentExprReads(action.expression, reads, counter);
      // Allow intentional sequential self-update (e.g., x = x * 1.1); track distinct cross-column edges
      reads.delete(targetKey);
      if (!edges.has(targetKey)) edges.set(targetKey, new Set());
      for (const r of reads) edges.get(targetKey)!.add(r);
    } else if (action.kind === "IF_ELSE") {
      const condReads = new Set<string>(inheritedCondReads);
      collectParentExprReads(action.condition, condReads, counter);
      buildDependencyEdges(action.thenActions, edges, condReads, counter);
      if (action.elseActions) {
        buildDependencyEdges(action.elseActions, edges, condReads, counter);
      }
    }
  }
}

function detectDependencyCycle(edges: Map<string, Set<string>>): string[] | null {
  const state = new Map<string, "visiting" | "visited">();
  const stack: string[] = [];

  const dfs = (node: string): string[] | null => {
    state.set(node, "visiting");
    stack.push(node);
    const deps = edges.get(node);
    if (deps) {
      for (const dep of deps) {
        if (state.get(dep) === "visiting") {
          const idx = stack.indexOf(dep);
          return [...stack.slice(idx), dep].map((k) => k.replace(/^parent:/, ""));
        }
        if (!state.has(dep) && edges.has(dep)) {
          const cycle = dfs(dep);
          if (cycle) return cycle;
        }
      }
    }
    stack.pop();
    state.set(node, "visited");
    return null;
  };

  for (const node of edges.keys()) {
    if (!state.has(node)) {
      const cycle = dfs(node);
      if (cycle) return cycle;
    }
  }
  return null;
}

/**
 * Verifies a full ClearCastRecipeAst statically against a Monday.com BoardSchema,
 * including node/action bounds and scope-qualified circular column dependency checks
 * (both within the recipe and optionally across existing active recipes on the board).
 */
export function verifyRecipeAst(
  recipe: ClearCastRecipeAst,
  schema: BoardSchema,
  existingActiveRecipes: ClearCastRecipeAst[] = []
): VerificationResult {
  const diagnostics: VerificationDiagnostic[] = [];
  const parentMap = new Map<string, MondayColumnSchema>(
    schema.columns.map((c) => [c.id, c])
  );
  const refs = {
    parent: new Set<string>(),
    subitems: new Set<string>(),
    connected: new Set<string>(),
    mutated: new Set<string>()
  };

  if (!recipe || !Array.isArray(recipe.actions) || recipe.actions.length === 0) {
    diagnostics.push({
      code: "EMPTY_ACTIONS",
      severity: "error",
      path: "actions",
      message: "Compiled recipe must contain at least one column mutation action."
    });
  } else {
    verifyActions(recipe.actions, schema, parentMap, "actions", diagnostics, refs, 0);

    const edges = new Map<string, Set<string>>();
    const counter = { nodes: 0, actions: 0 };
    buildDependencyEdges(recipe.actions, edges, new Set(), counter);

    if (counter.actions > MAX_TOTAL_ACTIONS) {
      diagnostics.push({
        code: "MAX_ACTIONS_EXCEEDED",
        severity: "error",
        path: "actions",
        message: `Recipe contains more than the maximum allowed ${MAX_TOTAL_ACTIONS} actions.`
      });
    }
    if (counter.nodes > MAX_TOTAL_AST_NODES) {
      diagnostics.push({
        code: "MAX_NODES_EXCEEDED",
        severity: "error",
        path: "actions",
        message: `Recipe exceeds the maximum allowed ${MAX_TOTAL_AST_NODES} expression nodes.`
      });
    }

    for (const active of existingActiveRecipes) {
      const activeCounter = { nodes: 0, actions: 0 };
      if (Array.isArray(active.actions)) {
        buildDependencyEdges(active.actions, edges, new Set(), activeCounter);
      }
    }

    const cycle = detectDependencyCycle(edges);
    if (cycle) {
      diagnostics.push({
        code: "CIRCULAR_COLUMN_DEPENDENCY",
        severity: "error",
        path: "actions",
        message: `Circular column dependency detected: ${cycle.join(" -> ")}. Break the cycle before activating.`
      });
    }
  }

  return {
    valid: diagnostics.every((d) => d.severity !== "error"),
    diagnostics,
    referencedParentColumns: Array.from(refs.parent),
    referencedSubitemColumns: Array.from(refs.subitems),
    referencedConnectedColumns: Array.from(refs.connected),
    mutatedColumns: Array.from(refs.mutated)
  };
}

function normalizeToken(raw: string): string {
  return raw.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function tokenizeWords(raw: string): string[] {
  return raw
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

/**
 * Finds the closest matching column ID in `columns` when an LLM or schema drift
 * produced a column title, camelCase alias, or renamed column ID.
 */
export function findBestColumnMatch(
  brokenRef: string,
  columns: MondayColumnSchema[],
  preferredType?: MondayColumnType
): MondayColumnSchema | null {
  const exact = columns.find((c) => c.id === brokenRef);
  if (exact) {
    return exact;
  }

  const normBroken = normalizeToken(brokenRef);
  const brokenWords = new Set(tokenizeWords(brokenRef));

  // 1. Exact normalized title or ID match (e.g. "Total Burn" or "TotalBurn" -> "total_burn")
  const exactNorm = columns.find(
    (c) =>
      (!preferredType || c.type === preferredType) &&
      (normalizeToken(c.id) === normBroken || normalizeToken(c.title) === normBroken)
  );
  if (exactNorm) {
    return exactNorm;
  }

  // 2. Semantic token overlap + type affinity score
  const SYNONYM_GROUPS: string[][] = [
    ["burn", "spend", "spent", "cost", "expense", "actual"],
    ["budget", "allocated", "cap", "limit"],
    ["health", "risk", "rag", "indicator"],
    ["deal", "amount", "contract", "revenue", "arr"],
    ["probability", "confidence", "likelihood", "odds", "win"],
    ["forecast", "expected", "weighted", "projection"],
    ["sla", "breach", "deadline", "turnaround"],
    ["target", "due", "deadline", "delivery"],
    ["start", "created", "kickoff", "opened"],
    ["sku", "code", "identifier", "key"],
    ["billed", "invoiced", "paid", "collected"]
  ];

  const expandedBroken = new Set(brokenWords);
  for (const w of brokenWords) {
    for (const group of SYNONYM_GROUPS) {
      if (group.includes(w)) {
        group.forEach((syn) => expandedBroken.add(syn));
      }
    }
  }

  const GENERIC_MODIFIERS = new Set(["total", "pct", "usd", "num", "col", "val", "value", "id"]);

  let bestCol: MondayColumnSchema | null = null;
  let bestScore = 0;

  for (const col of columns) {
    if (!WRITABLE_COLUMN_TYPES.has(col.type)) {
      continue;
    }
    if (preferredType && col.type !== preferredType) {
      continue;
    }
    const colWords = tokenizeWords(`${col.id} ${col.title}`);
    let score = 0;
    for (const cw of colWords) {
      if (brokenWords.has(cw)) {
        score += GENERIC_MODIFIERS.has(cw) ? 1 : 4;
      } else if (expandedBroken.has(cw)) {
        score += 3;
      }
    }
    if (normalizeToken(col.title).includes(normBroken) || normBroken.includes(normalizeToken(col.title))) {
      score += 2;
    }
    if (preferredType && col.type === preferredType) {
      score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      bestCol = col;
    }
  }

  return bestScore >= 2 ? bestCol : null;
}

function snapStatusLabel(candidate: string, allowedLabels: string[]): string {
  if (allowedLabels.includes(candidate)) {
    return candidate;
  }
  const lower = candidate.trim().toLowerCase();
  const caseMatch = allowedLabels.find((l) => l.toLowerCase() === lower);
  if (caseMatch) {
    return caseMatch;
  }

  // Semantic buckets: negative/danger, warning/middle, positive/good
  const dangerTerms = ["risk", "danger", "red", "breach", "overdue", "block", "fail", "critical", "late"];
  const warnTerms = ["watch", "warn", "yellow", "amber", "soon", "upside", "review", "pending"];
  const goodTerms = ["track", "good", "green", "ok", "healthy", "within", "ready", "ship", "commit", "approved"];

  const matchesBucket = (text: string, terms: string[]) =>
    terms.some((t) => text.toLowerCase().includes(t));

  if (matchesBucket(lower, dangerTerms)) {
    const found = allowedLabels.find((l) => matchesBucket(l, dangerTerms));
    if (found) return found;
  }
  if (matchesBucket(lower, warnTerms)) {
    const found = allowedLabels.find((l) => matchesBucket(l, warnTerms));
    if (found) return found;
  }
  if (matchesBucket(lower, goodTerms)) {
    const found = allowedLabels.find((l) => matchesBucket(l, goodTerms));
    if (found) return found;
  }

  return allowedLabels[0]!;
}

function repairPredicate(
  pred: RowPredicate,
  childCols: MondayColumnSchema[],
  repairs: string[]
): RowPredicate {
  switch (pred.kind) {
    case "AND":
    case "OR":
      return {
        kind: pred.kind,
        predicates: pred.predicates.map((p) => repairPredicate(p, childCols, repairs))
      };
    case "NOT":
      return {
        kind: "NOT",
        predicate: repairPredicate(pred.predicate, childCols, repairs)
      };
    case "CMP": {
      const matched = findBestColumnMatch(pred.columnId, childCols);
      let nextColumnId = pred.columnId;
      if (matched && matched.id !== pred.columnId) {
        repairs.push(`Remapped child filter column "${pred.columnId}" → "${matched.id}".`);
        nextColumnId = matched.id;
      }
      let nextValue = pred.value;
      const resolvedCol = childCols.find((c) => c.id === nextColumnId);
      if (
        resolvedCol?.type === "status" &&
        resolvedCol.labels &&
        typeof nextValue === "string" &&
        !resolvedCol.labels.includes(nextValue)
      ) {
        const snapped = snapStatusLabel(nextValue, resolvedCol.labels);
        repairs.push(`Snapped child status filter "${nextValue}" → "${snapped}".`);
        nextValue = snapped;
      }
      return {
        kind: "CMP",
        comparator: pred.comparator,
        columnId: nextColumnId,
        value: nextValue
      };
    }
  }
}

function repairExpr(
  expr: AstExpr,
  schema: BoardSchema,
  repairs: string[],
  targetStatusCol?: MondayColumnSchema
): AstExpr {
  switch (expr.op) {
    case "LITERAL": {
      if (
        targetStatusCol?.type === "status" &&
        targetStatusCol.labels &&
        typeof expr.value === "string" &&
        !targetStatusCol.labels.includes(expr.value)
      ) {
        const snapped = snapStatusLabel(expr.value, targetStatusCol.labels);
        repairs.push(
          `Snapped status label "${expr.value}" → "${snapped}" on column "${targetStatusCol.title}".`
        );
        return { op: "LITERAL", value: snapped };
      }
      return expr;
    }

    case "COLUMN_REF": {
      const matched = findBestColumnMatch(expr.columnId, schema.columns);
      if (matched && matched.id !== expr.columnId) {
        repairs.push(`Remapped column reference "${expr.columnId}" → "${matched.id}".`);
        return { op: "COLUMN_REF", columnId: matched.id };
      }
      return expr;
    }

    case "ADD":
    case "SUB":
    case "MUL":
      return {
        ...expr,
        left: repairExpr(expr.left, schema, repairs),
        right: repairExpr(expr.right, schema, repairs)
      };

    case "DIV": {
      const guard =
        typeof expr.onDivideByZero === "number" && Number.isFinite(expr.onDivideByZero)
          ? expr.onDivideByZero
          : 0;
      if (guard !== expr.onDivideByZero) {
        repairs.push("Injected explicit onDivideByZero: 0 guard on DIV node.");
      }
      return {
        op: "DIV",
        numerator: repairExpr(expr.numerator, schema, repairs),
        denominator: repairExpr(expr.denominator, schema, repairs),
        onDivideByZero: guard
      };
    }

    case "PCT": {
      const guard =
        typeof expr.onDivideByZero === "number" && Number.isFinite(expr.onDivideByZero)
          ? expr.onDivideByZero
          : 0;
      if (guard !== expr.onDivideByZero) {
        repairs.push("Injected explicit onDivideByZero: 0 guard on PCT node.");
      }
      return {
        op: "PCT",
        part: repairExpr(expr.part, schema, repairs),
        whole: repairExpr(expr.whole, schema, repairs),
        onDivideByZero: guard
      };
    }

    case "ROUND":
      return {
        ...expr,
        decimals:
          typeof expr.decimals === "number" && Number.isFinite(expr.decimals)
            ? expr.decimals
            : 2,
        value: repairExpr(expr.value, schema, repairs)
      };

    case "MIN":
    case "MAX":
      return {
        ...expr,
        args: expr.args.map((a) => repairExpr(a, schema, repairs))
      };

    case "CLAMP":
      return {
        op: "CLAMP",
        value: repairExpr(expr.value, schema, repairs),
        min: repairExpr(expr.min, schema, repairs),
        max: repairExpr(expr.max, schema, repairs)
      };

    case "CMP":
      return {
        ...expr,
        left: repairExpr(expr.left, schema, repairs),
        right: repairExpr(expr.right, schema, repairs)
      };

    case "LOGIC":
      return {
        ...expr,
        args: expr.args.map((a) => repairExpr(a, schema, repairs))
      };

    case "NOT":
    case "IS_EMPTY":
      return {
        ...expr,
        arg: repairExpr(expr.arg, schema, repairs)
      };

    case "SUM_WHERE":
    case "AVG_WHERE": {
      const childCols =
        expr.source === "subitems" ? schema.subitemColumns : schema.connectedBoardColumns;
      const matchedTarget = findBestColumnMatch(expr.targetColumnId, childCols, "numbers");
      let targetColumnId = expr.targetColumnId;
      if (matchedTarget && matchedTarget.id !== expr.targetColumnId) {
        repairs.push(
          `Remapped ${expr.source} numeric target "${expr.targetColumnId}" → "${matchedTarget.id}".`
        );
        targetColumnId = matchedTarget.id;
      }
      const nextWhere = expr.where
        ? repairPredicate(expr.where, childCols, repairs)
        : undefined;
      let nextConversion = expr.currencyConversion;
      if (nextConversion) {
        const matchedCurr = findBestColumnMatch(
          nextConversion.currencyColumnId,
          childCols
        );
        if (matchedCurr && matchedCurr.id !== nextConversion.currencyColumnId) {
          repairs.push(
            `Remapped currency column "${nextConversion.currencyColumnId}" → "${matchedCurr.id}".`
          );
          nextConversion = {
            ...nextConversion,
            currencyColumnId: matchedCurr.id
          };
        }
      }
      return {
        ...expr,
        targetColumnId,
        where: nextWhere,
        currencyConversion: nextConversion
      };
    }

    case "COUNT_WHERE": {
      const childCols =
        expr.source === "subitems" ? schema.subitemColumns : schema.connectedBoardColumns;
      return {
        ...expr,
        where: expr.where ? repairPredicate(expr.where, childCols, repairs) : undefined
      };
    }

    case "ANY_WHERE":
    case "ALL_WHERE": {
      const childCols =
        expr.source === "subitems" ? schema.subitemColumns : schema.connectedBoardColumns;
      return {
        ...expr,
        where: repairPredicate(expr.where, childCols, repairs)
      };
    }

    case "BUSINESS_DAYS_BETWEEN":
      return {
        op: "BUSINESS_DAYS_BETWEEN",
        startDate: repairExpr(expr.startDate, schema, repairs),
        endDate: repairExpr(expr.endDate, schema, repairs)
      };

    case "ADD_BUSINESS_DAYS":
      return {
        op: "ADD_BUSINESS_DAYS",
        startDate: repairExpr(expr.startDate, schema, repairs),
        days: repairExpr(expr.days, schema, repairs)
      };

    case "DAYS_UNTIL":
      return {
        ...expr,
        targetDate: repairExpr(expr.targetDate, schema, repairs)
      };

    case "FORMAT_ISO_DATE":
    case "TRIM":
    case "UPPER":
    case "LOWER":
      return {
        ...expr,
        value: repairExpr(expr.value, schema, repairs)
      };

    case "CONCAT":
    case "COALESCE":
      return {
        ...expr,
        args: expr.args.map((a) => repairExpr(a, schema, repairs, targetStatusCol))
      };

    case "REGEX_EXTRACT": {
      const safety = validateSafeRegexPattern(expr.pattern);
      let nextPattern = expr.pattern;
      if (!safety.safe) {
        nextPattern = "[A-Za-z0-9_-]+";
        repairs.push(
          `Replaced unsafe regex pattern "${expr.pattern}" with bounded safe token pattern "${nextPattern}".`
        );
      }
      return {
        ...expr,
        pattern: nextPattern,
        value: repairExpr(expr.value, schema, repairs)
      };
    }

    case "IF":
      return {
        op: "IF",
        condition: repairExpr(expr.condition, schema, repairs),
        thenExpr: repairExpr(expr.thenExpr, schema, repairs, targetStatusCol),
        elseExpr: repairExpr(expr.elseExpr, schema, repairs, targetStatusCol)
      };

    default:
      return expr;
  }
}

function repairActionList(
  actions: RecipeAction[],
  schema: BoardSchema,
  repairs: string[]
): RecipeAction[] {
  return actions.map((action) => {
    if (action.kind === "SET_COLUMN") {
      const matchedTarget = findBestColumnMatch(action.targetColumnId, schema.columns);
      let targetColumnId = action.targetColumnId;
      if (matchedTarget && matchedTarget.id !== action.targetColumnId) {
        repairs.push(
          `Remapped target column "${action.targetColumnId}" → "${matchedTarget.id}".`
        );
        targetColumnId = matchedTarget.id;
      }
      const targetCol = schema.columns.find((c) => c.id === targetColumnId);
      return {
        kind: "SET_COLUMN",
        targetColumnId,
        expression: repairExpr(
          action.expression,
          schema,
          repairs,
          targetCol?.type === "status" ? targetCol : undefined
        )
      };
    }
    return {
      kind: "IF_ELSE",
      condition: repairExpr(action.condition, schema, repairs),
      thenActions: repairActionList(action.thenActions, schema, repairs),
      elseActions: action.elseActions
        ? repairActionList(action.elseActions, schema, repairs)
        : undefined
    };
  });
}

/**
 * Deterministically repairs common LLM / schema-drift AST errors:
 * column titles instead of IDs, renamed columns, mismatched status label casing/synonyms,
 * missing zero-division guards, and unsafe regexes.
 */
export function attemptDeterministicAstRepair(
  recipe: ClearCastRecipeAst,
  schema: BoardSchema
): { repairedAst: ClearCastRecipeAst; repairsApplied: string[] } {
  const repairsApplied: string[] = [];
  const repairedAst: ClearCastRecipeAst = {
    ...recipe,
    version: "1.0",
    actions: Array.isArray(recipe.actions)
      ? repairActionList(recipe.actions, schema, repairsApplied)
      : []
  };
  return { repairedAst, repairsApplied };
}
