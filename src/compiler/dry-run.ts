import { evaluateRecipeOnItem } from "../ast/evaluator";
import type {
  BoardSchema,
  ClearCastRecipeAst,
  ColumnMutationResult,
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
  changed: boolean;
  diffs: ColumnMutationResult[];
  warnings: string[];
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

/**
 * Executes a deterministic 10-Item Dry-Run of a verified ClearCastRecipeAst,
 * generating a complete Before -> After column diff table, GraphQL mutation preview,
 * and deduplicated edge-case warnings before the user activates the rule.
 */
export function runTenItemDryRun(
  recipe: ClearCastRecipeAst,
  schema: BoardSchema,
  items: MondayBoardItem[],
  maxItems: number = 10
): DryRunReport {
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
      changed: anyChanged,
      diffs: res.mutations,
      warnings: res.warnings,
      executionTimeMs: res.executionTimeMs,
      mondayGraphqlPreview: anyChanged
        ? buildMondayMutationPayload(schema.boardId, item.id, res.mondayColumnValuesPayload)
        : null
    });
  }

  const totalExecutionTimeMs =
    Math.round((performance.now() - startedAt) * 1000) / 1000;

  return {
    boardId: schema.boardId,
    boardName: schema.boardName,
    itemsEvaluated: sample.length,
    itemsChanged,
    totalCellMutations,
    totalExecutionTimeMs,
    columnsTouched: Array.from(touchedMap.values()),
    rows,
    edgeCaseWarnings: Array.from(aggregatedWarnings)
  };
}
