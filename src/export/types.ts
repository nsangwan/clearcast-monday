import type {
  BoardSchema,
  ChildRollupTrace,
  ClearCastRecipeAst,
  ColumnMutationResult,
  EvaluationCoverage,
  IdentityProvenance,
  IntakeReconciliation,
  MondayRowValues
} from "../ast/types";
import type { MondayGraphqlMutationPreview } from "../compiler/dry-run";

export interface ImmutableVerifiedRow {
  itemId: string;
  itemName: string;
  group: string;
  changed: boolean;
  originalValues?: MondayRowValues;
  diffs: ColumnMutationResult[];
  warnings: string[];
  executionTimeMs: number;
  mondayGraphqlPreview: MondayGraphqlMutationPreview | null;
}

export interface ImmutableVerifiedChildRow {
  rowIndex: number;
  parentItemId: string;
  parentItemName: string;
  parentGroup: string;
  trace: ChildRollupTrace;
}

export interface ImmutableVerifiedResult {
  id: string;
  boardId: string;
  boardName: string;
  revision: number;
  recipeName: string;
  prompt: string;
  ast: ClearCastRecipeAst;
  provenance: IdentityProvenance;
  referenceDate: string;
  coverage: EvaluationCoverage;
  schema: BoardSchema;
  intakeSummary: IntakeReconciliation | null;
  itemsEvaluated: number;
  itemsChanged: number;
  totalCellMutations: number;
  totalExecutionTimeMs: number;
  edgeCaseWarnings: string[];
  rows: ImmutableVerifiedRow[];
  children: ImmutableVerifiedChildRow[];
  createdAt: string;
}

export const MAX_EXPORT_BYTES = 8 * 1024 * 1024; // 8 MB hard export cap
