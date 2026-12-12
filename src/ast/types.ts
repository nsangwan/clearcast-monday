export type MondayScalar = string | number | boolean | null;

export type MondayColumnType =
  | "numbers"
  | "status"
  | "date"
  | "text"
  | "subtasks"
  | "board_relation";

export interface MondayColumnSchema {
  id: string;
  title: string;
  type: MondayColumnType;
  labels?: string[];
  unit?: string;
  description?: string;
}

export interface BoardSchema {
  boardId: string;
  boardName: string;
  columns: MondayColumnSchema[];
  subitemColumns: MondayColumnSchema[];
  connectedBoardColumns: MondayColumnSchema[];
  holidays?: string[];
  referenceDate?: string;
}

export type MondayRowValues = Record<string, MondayScalar>;

export interface MondayChildRow {
  id: string;
  name: string;
  boardId?: string;
  values: MondayRowValues;
}

export interface MondayBoardItem {
  id: string;
  name: string;
  values: MondayRowValues;
  subitems?: MondayChildRow[];
  connectedItems?: MondayChildRow[];
}

export type RowSource = "subitems" | "connected_items";

export type ComparatorOp =
  | "EQ"
  | "NEQ"
  | "GT"
  | "GTE"
  | "LT"
  | "LTE"
  | "CONTAINS"
  | "IN";

export type RowComparatorOp = ComparatorOp | "IS_EMPTY" | "NOT_EMPTY";

export type RowPredicate =
  | {
      kind: "CMP";
      columnId: string;
      comparator: RowComparatorOp;
      value?: MondayScalar | Array<string | number>;
    }
  | {
      kind: "AND" | "OR";
      predicates: RowPredicate[];
    }
  | {
      kind: "NOT";
      predicate: RowPredicate;
    };

export interface CurrencyConversionSpec {
  currencyColumnId: string;
  rates: Record<string, number>;
  defaultRate?: number;
}

export type AstExpr =
  | { op: "LITERAL"; value: MondayScalar | Array<string | number> }
  | { op: "COLUMN_REF"; columnId: string }
  | { op: "ITEM_NAME" }
  | { op: "ADD"; left: AstExpr; right: AstExpr }
  | { op: "SUB"; left: AstExpr; right: AstExpr }
  | { op: "MUL"; left: AstExpr; right: AstExpr }
  | {
      op: "DIV";
      numerator: AstExpr;
      denominator: AstExpr;
      onDivideByZero: number;
    }
  | { op: "ROUND"; value: AstExpr; decimals: number }
  | { op: "MIN"; args: AstExpr[] }
  | { op: "MAX"; args: AstExpr[] }
  | { op: "CLAMP"; value: AstExpr; min: AstExpr; max: AstExpr }
  | {
      op: "PCT";
      part: AstExpr;
      whole: AstExpr;
      onDivideByZero: number;
    }
  | {
      op: "CMP";
      comparator: ComparatorOp;
      left: AstExpr;
      right: AstExpr;
    }
  | {
      op: "LOGIC";
      operator: "AND" | "OR";
      args: AstExpr[];
    }
  | { op: "NOT"; arg: AstExpr }
  | { op: "IS_EMPTY"; arg: AstExpr }
  | {
      op: "SUM_WHERE";
      source: RowSource;
      targetColumnId: string;
      where?: RowPredicate;
      currencyConversion?: CurrencyConversionSpec;
    }
  | {
      op: "AVG_WHERE";
      source: RowSource;
      targetColumnId: string;
      where?: RowPredicate;
      currencyConversion?: CurrencyConversionSpec;
      onEmpty?: number;
    }
  | {
      op: "COUNT_WHERE";
      source: RowSource;
      where?: RowPredicate;
    }
  | {
      op: "ANY_WHERE";
      source: RowSource;
      where: RowPredicate;
    }
  | {
      op: "ALL_WHERE";
      source: RowSource;
      where: RowPredicate;
      requireNonEmpty?: boolean;
    }
  | {
      op: "BUSINESS_DAYS_BETWEEN";
      startDate: AstExpr;
      endDate: AstExpr;
    }
  | {
      op: "ADD_BUSINESS_DAYS";
      startDate: AstExpr;
      days: AstExpr;
    }
  | {
      op: "DAYS_UNTIL";
      targetDate: AstExpr;
      businessDaysOnly?: boolean;
    }
  | {
      op: "FORMAT_ISO_DATE";
      value: AstExpr;
    }
  | {
      op: "CONCAT";
      args: AstExpr[];
    }
  | {
      op: "TRIM";
      value: AstExpr;
    }
  | {
      op: "UPPER";
      value: AstExpr;
    }
  | {
      op: "LOWER";
      value: AstExpr;
    }
  | {
      op: "REGEX_EXTRACT";
      value: AstExpr;
      pattern: string;
      group?: number;
      fallback?: string;
    }
  | {
      op: "COALESCE";
      args: AstExpr[];
    }
  | {
      op: "IF";
      condition: AstExpr;
      thenExpr: AstExpr;
      elseExpr: AstExpr;
    };

export type RecipeAction =
  | {
      kind: "SET_COLUMN";
      targetColumnId: string;
      expression: AstExpr;
    }
  | {
      kind: "IF_ELSE";
      condition: AstExpr;
      thenActions: RecipeAction[];
      elseActions?: RecipeAction[];
    };

export interface ClearCastRecipeAst {
  version: "1.0";
  name: string;
  description: string;
  triggerSources: Array<"item" | "subitem" | "connected_item">;
  actions: RecipeAction[];
}

export type MondayApiCellValue =
  | string
  | number
  | boolean
  | null
  | { label?: string; date?: string };

export type MondayColumnValuesMap = Record<string, MondayApiCellValue>;

export interface ColumnMutationResult {
  columnId: string;
  columnTitle: string;
  columnType: MondayColumnType;
  before: MondayScalar;
  after: MondayScalar;
  changed: boolean;
  mondayApiValue: MondayApiCellValue;
}

export interface ItemEvaluationResult {
  itemId: string;
  itemName: string;
  mutations: ColumnMutationResult[];
  warnings: string[];
  mondayColumnValuesPayload: MondayColumnValuesMap;
  executionTimeMs: number;
}
