import { evaluateRecipeOnItem } from "../ast/evaluator";
import type {
  BoardSchema,
  ChildRollupTrace,
  ClearCastRecipeAst,
  ColumnMutationResult,
  EvaluationCoverage,
  IdentityProvenance,
  MondayBoardItem,
  MondayColumnType,
  MondayColumnValuesMap
} from "../ast/types";

export interface MondayGraphqlMutationPreview {
  query: string;
  variables: {
    boardId: number | string;
    itemId: number | string;
    columnValues: string;
  };
}

export interface DryRunItemRow {
  itemId: string;
  itemName: string;
  group?: string;
  changed: boolean;
  diffs: ColumnMutationResult[];
  warnings: string[];
  childTraces?: ChildRollupTrace[];
  executionTimeMs: number;
  mondayGraphqlPreview: MondayGraphqlMutationPreview | null;
}

export interface DryRunReport {
  boardId: string;
  boardName: string;
  itemsEvaluated: number;
  itemsChanged: number;
  totalCellMutations: number;
  totalExecutionTimeMs: number;
  columnsTouched: Array<{
    id: string;
    title: string;
    type: MondayColumnType;
  }>;
  rows: DryRunItemRow[];
  edgeCaseWarnings: string[];
  coverage?: EvaluationCoverage;
}

export const MONDAY_CHANGE_MULTIPLE_COLUMNS_MUTATION = `mutation ClearCastUpdateItem($boardId: ID!, $itemId: ID!, $columnValues: JSON!) {
  change_multiple_column_values(board_id: $boardId, item_id: $itemId, column_values: $columnValues) {
    id
  }
}`;

export function buildMondayMutationPayload(
  boardId: string | number,
  itemId: string | number,
  columnValuesPayload: MondayColumnValuesMap
): MondayGraphqlMutationPreview {
  return {
    query: MONDAY_CHANGE_MULTIPLE_COLUMNS_MUTATION,
    variables: {
      boardId,
      itemId,
      columnValues: JSON.stringify(columnValuesPayload)
    }
  };
}

export function buildEmptyDryRunReport(
  schema: BoardSchema,
  totalItems: number = 0,
  revision: number = 1
): DryRunReport {
  return {
    boardId: schema.boardId,
    boardName: schema.boardName,
    itemsEvaluated: 0,
    itemsChanged: 0,
    totalCellMutations: 0,
    totalExecutionTimeMs: 0,
    columnsTouched: [],
    rows: [],
    edgeCaseWarnings: [],
    coverage: {
      mode: "full",
      totalItems,
      itemsEvaluated: 0,
      itemsSkipped: totalItems,
      complete: false,
      revision
    }
  };
}

export interface BoardDryRunOptions {
  maxItems?: number;
  mode?: "sample" | "full";
  revision?: number;
  identityProvenance?: IdentityProvenance;
}

/**
 * Evaluates a verified ClearCastRecipeAst across board items, producing a
 * Before -> After column diff table, child rollup traces, edge-case warnings,
 * and explicit EvaluationCoverage metadata.
 */
export function runBoardDryRun(
  recipe: ClearCastRecipeAst,
  schema: BoardSchema,
  items: MondayBoardItem[],
  opts: BoardDryRunOptions = {}
): DryRunReport {
  const mode = opts.mode ?? "full";
  const maxItems = opts.maxItems ?? (mode === "sample" ? 10 : 500);
  const revision = opts.revision ?? 1;
  const allowGraphqlPreview = (opts.identityProvenance ?? "native_monday_ids") === "native_monday_ids";
  const sample = items.slice(0, maxItems);
  const startedAt = performance.now();

  const touchedMap = new Map<string, { id: string; title: string; type: MondayColumnType }>();
  const aggregatedWarnings = new Set<string>();
  const rows: DryRunItemRow[] = [];
  let itemsChanged = 0;
  let totalCellMutations = 0;

  for (const item of sample) {
    const res = evaluateRecipeOnItem(recipe, schema, item);
    const anyChanged = res.mutations.some((m) => m.changed);
    if (anyChanged) {
      itemsChanged++;
    }
    for (const mut of res.mutations) {
      touchedMap.set(mut.columnId, {
        id: mut.columnId,
        title: mut.columnTitle,
        type: mut.columnType
      });
      if (mut.changed) {
        totalCellMutations++;
      }
    }
    for (const w of res.warnings) {
      aggregatedWarnings.add(w);
    }

    rows.push({
      itemId: item.id,
      itemName: item.name,
      ...(item.group ? { group: item.group } : {}),
      changed: anyChanged,
      diffs: res.mutations,
      warnings: res.warnings,
      ...(res.childTraces && res.childTraces.length > 0 ? { childTraces: res.childTraces } : {}),
      executionTimeMs: res.executionTimeMs,
      mondayGraphqlPreview:
        anyChanged && allowGraphqlPreview
          ? buildMondayMutationPayload(schema.boardId, item.id, res.mondayColumnValuesPayload)
          : null
    });
  }

  const totalExecutionTimeMs =
    Math.round((performance.now() - startedAt) * 1000) / 1000;

  const itemsSkipped = Math.max(0, items.length - sample.length);
  return {
    boardId: schema.boardId,
    boardName: schema.boardName,
    itemsEvaluated: sample.length,
    itemsChanged,
    totalCellMutations,
    totalExecutionTimeMs,
    columnsTouched: Array.from(touchedMap.values()),
    rows,
    edgeCaseWarnings: Array.from(aggregatedWarnings),
    coverage: {
      mode,
      totalItems: items.length,
      itemsEvaluated: sample.length,
      itemsSkipped,
      complete: itemsSkipped === 0,
      revision
    }
  };
}

/**
 * Backwards-compatible 10-item sample dry-run wrapper (used by /mcp & legacy tests).
 */
export function runTenItemDryRun(
  recipe: ClearCastRecipeAst,
  schema: BoardSchema,
  items: MondayBoardItem[],
  maxItems: number = 10
): DryRunReport {
  return runBoardDryRun(recipe, schema, items, {
    maxItems,
    mode: maxItems <= 10 ? "sample" : "full",
    identityProvenance: "native_monday_ids"
  });
}
