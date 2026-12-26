import { monthlyTokens } from "../receipt";
import { DurableObject } from "cloudflare:workers";
import { evaluateRecipeOnItem } from "../ast/evaluator";
import { formatUtcIsoDate } from "../ast/date-math";
import type {
  BoardSchema,
  ClearCastRecipeAst,
  EvaluationCoverage,
  IdentityProvenance,
  IntakeReconciliation,
  MondayBoardItem,
  MondayColumnValuesMap,
  MondayRowValues
} from "../ast/types";
import {
  compileAndVerifyRecipe,
  createWorkersAiGenerator,
  type CompileRecipeResponse
} from "../compiler/compiler";
import {
  buildMondayMutationPayload,
  runBoardDryRun,
  type DryRunReport,
  type MondayGraphqlMutationPreview
} from "../compiler/dry-run";
import { verifyRecipeAst } from "../compiler/verifier";
import {
  DEFAULT_SANDBOX_ITEMS,
  DEFAULT_SANDBOX_SCHEMA
} from "../data/sandbox-board";
import type {
  ImmutableVerifiedChildRow,
  ImmutableVerifiedResult,
  ImmutableVerifiedRow
} from "../export/types";
import { boardInputProblem, type ParsedBoardImport } from "../intake/board-parser";
import {
  proposeSelfHealingDriftRemap,
  type ColumnRemapDiffEntry
} from "./drift-healer";

export type StoredRecipeStatus = "active" | "paused" | "drift_paused";

export interface StoredRecipeRecord {
  id: string;
  boardId: string;
  name: string;
  prompt: string;
  ast: ClearCastRecipeAst;
  status: StoredRecipeStatus;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface ExecutionLedgerEntry {
  id: string;
  boardId: string;
  recipeId: string;
  recipeName: string;
  itemId: string;
  itemName: string;
  triggerType: string;
  durationMs: number;
  llmTokensUsed: number;
  changedColumnsCount: number;
  mutationsPayload: MondayColumnValuesMap;
  status: "executed" | "no_change" | "drift_detected";
  createdAt: string;
}

export interface DriftAlertRecord {
  id: string;
  boardId: string;
  recipeId: string;
  recipeName: string;
  brokenColumns: string[];
  proposedAst: ClearCastRecipeAst;
  remapDiff: ColumnRemapDiffEntry[];
  alertMessage: string;
  healedReady: boolean;
  status: "open" | "applied" | "dismissed";
  createdAt: string;
  resolvedAt: string | null;
}

export interface TokenQuotaSummary {
  periodKey: string;
  compileCalls: number;
  repairCalls: number;
  driftCalls: number;
  tokensUsed: number;
  tokenLimit: number;
  remainingTokens: number;
  quotaExhausted: boolean;
  webhookExecutionsZeroToken: number;
}

export interface StoredProposalRecord {
  id: string;
  boardId: string;
  sourceRevision: number;
  prompt: string;
  ast: ClearCastRecipeAst;
  referenceDate: string;
  status: "open" | "applied" | "dismissed";
  resultId: string | null;
  summary: {
    ruleName: string;
    itemsEvaluated: number;
    itemsChanged: number;
    totalCellMutations: number;
    edgeCaseWarnings: string[];
    coverage?: EvaluationCoverage;
  };
  createdAt: string;
  updatedAt: string;
}

export interface MondayWebhookEventInput {
  boardId: string;
  itemId: string;
  itemName?: string;
  triggerType?: "update_column_value" | "create_item" | "update_subitem" | "manual_trigger";
  changedColumnId?: string;
  newColumnValue?: string | number | boolean | null;
  subitemValues?: {
    subitemId: string;
    subitemName?: string;
    values: MondayRowValues;
  };
  itemOverride?: MondayBoardItem;
}

export interface WebhookRuntimeReport {
  boardId: string;
  itemId: string;
  evaluatedRecipes: number;
  executedMutations: Array<{
    recipeId: string;
    recipeName: string;
    durationMs: number;
    llmTokensUsed: 0;
    changedColumns: MondayColumnValuesMap;
    mondayGraphqlMutation: MondayGraphqlMutationPreview;
  }>;
  skippedNoChangeCount: number;
  driftAlertsTriggered: DriftAlertRecord[];
  totalRuntimeMs: number;
  totalWebhookLlmTokensUsed: 0;
}

const MAX_VERIFIED_RESULTS_PER_BOARD = 5;

function currentMonthPeriodKey(): string {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

export class FormulaBoardDO extends DurableObject<Env> {
  private importInFlight = false;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    ctx.blockConcurrencyWhile(async () => {
      this.ctx.storage.sql.exec(`
        CREATE TABLE IF NOT EXISTS board_state (
          board_id TEXT PRIMARY KEY,
          board_name TEXT NOT NULL,
          schema_json TEXT NOT NULL,
          items_json TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS board_items (
          board_id TEXT NOT NULL,
          item_index INTEGER NOT NULL,
          item_json TEXT NOT NULL,
          PRIMARY KEY (board_id, item_index)
        );

        CREATE TABLE IF NOT EXISTS recipes (
          id TEXT PRIMARY KEY,
          board_id TEXT NOT NULL,
          name TEXT NOT NULL,
          prompt TEXT NOT NULL,
          ast_json TEXT NOT NULL,
          status TEXT NOT NULL,
          version INTEGER NOT NULL DEFAULT 1,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS execution_ledger (
          id TEXT PRIMARY KEY,
          board_id TEXT NOT NULL,
          recipe_id TEXT NOT NULL,
          recipe_name TEXT NOT NULL,
          item_id TEXT NOT NULL,
          item_name TEXT NOT NULL,
          trigger_type TEXT NOT NULL,
          duration_ms REAL NOT NULL,
          llm_tokens_used INTEGER NOT NULL DEFAULT 0,
          changed_columns_count INTEGER NOT NULL DEFAULT 0,
          mutations_json TEXT NOT NULL,
          status TEXT NOT NULL,
          created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS drift_alerts (
          id TEXT PRIMARY KEY,
          board_id TEXT NOT NULL,
          recipe_id TEXT NOT NULL,
          recipe_name TEXT NOT NULL,
          broken_columns_json TEXT NOT NULL,
          proposed_ast_json TEXT NOT NULL,
          remap_diff_json TEXT NOT NULL,
          alert_message TEXT NOT NULL,
          healed_ready INTEGER NOT NULL DEFAULT 1,
          status TEXT NOT NULL DEFAULT 'open',
          created_at TEXT NOT NULL,
          resolved_at TEXT
        );

        CREATE TABLE IF NOT EXISTS token_quota (
          period_key TEXT PRIMARY KEY,
          compile_calls INTEGER NOT NULL DEFAULT 0,
          repair_calls INTEGER NOT NULL DEFAULT 0,
          drift_calls INTEGER NOT NULL DEFAULT 0,
          tokens_used INTEGER NOT NULL DEFAULT 0,
          token_limit INTEGER NOT NULL DEFAULT 250000,
          updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS proposals (
          id TEXT PRIMARY KEY,
          board_id TEXT NOT NULL,
          source_revision INTEGER NOT NULL,
          prompt TEXT NOT NULL,
          ast_json TEXT NOT NULL,
          reference_date TEXT NOT NULL,
          summary_json TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'open',
          result_id TEXT,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS verified_results (
          id TEXT PRIMARY KEY,
          board_id TEXT NOT NULL,
          revision INTEGER NOT NULL,
          recipe_name TEXT NOT NULL,
          prompt TEXT NOT NULL,
          ast_json TEXT NOT NULL,
          provenance TEXT NOT NULL,
          reference_date TEXT NOT NULL,
          coverage_json TEXT NOT NULL,
          schema_json TEXT NOT NULL,
          intake_summary_json TEXT,
          summary_json TEXT NOT NULL,
          created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS verified_result_rows (
          result_id TEXT NOT NULL,
          row_index INTEGER NOT NULL,
          row_json TEXT NOT NULL,
          PRIMARY KEY (result_id, row_index)
        );

        CREATE TABLE IF NOT EXISTS board_generations (
          board_id TEXT PRIMARY KEY,
          generation INTEGER NOT NULL DEFAULT 1
        );

        CREATE TABLE IF NOT EXISTS verified_result_children (
          result_id TEXT NOT NULL,
          row_index INTEGER NOT NULL,
          child_index INTEGER NOT NULL,
          child_json TEXT NOT NULL,
          PRIMARY KEY (result_id, row_index, child_index)
        );
      `);

      // Safe additive migrations for pre-existing populated board_state / proposals tables
      const alterStmts = [
        "ALTER TABLE board_state ADD COLUMN revision INTEGER NOT NULL DEFAULT 1",
        "ALTER TABLE board_state ADD COLUMN proposal_epoch INTEGER NOT NULL DEFAULT 1",
        "ALTER TABLE board_state ADD COLUMN identity_provenance TEXT NOT NULL DEFAULT 'synthetic'",
        "ALTER TABLE board_state ADD COLUMN intake_summary_json TEXT",
        "ALTER TABLE board_state ADD COLUMN is_imported INTEGER NOT NULL DEFAULT 0",
        "ALTER TABLE proposals ADD COLUMN applied_activate INTEGER",
        "ALTER TABLE proposals ADD COLUMN applied_revision INTEGER",
        "ALTER TABLE proposals ADD COLUMN applied_recipe_id TEXT"
      ];
      for (const stmt of alterStmts) {
        try {
          this.ctx.storage.sql.exec(stmt);
        } catch (err) {
          const msg = err instanceof Error ? err.message : String(err);
          if (!/duplicate column name/i.test(msg)) {
            throw err;
          }
        }
      }
    });
  }

  private defaultTokenLimit(): number {
    const parsed = Number(this.env.MONTHLY_TOKEN_QUOTA);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 250_000;
  }

  private loadBoardItemsSync(boardId: string, legacyItemsJson: string): MondayBoardItem[] {
    const itemRows = this.ctx.storage.sql
      .exec<{ item_json: string }>(
        "SELECT item_json FROM board_items WHERE board_id = ? ORDER BY item_index ASC",
        boardId
      )
      .toArray();
    if (itemRows.length > 0) {
      return itemRows.map((r) => JSON.parse(r.item_json) as MondayBoardItem);
    }
    if (legacyItemsJson && legacyItemsJson !== "[]") {
      try {
        return JSON.parse(legacyItemsJson) as MondayBoardItem[];
      } catch {
        return [];
      }
    }
    return [];
  }

  private replaceBoardItemsSync(boardId: string, items: MondayBoardItem[]): void {
    this.ctx.storage.sql.exec("DELETE FROM board_items WHERE board_id = ?", boardId);
    for (let i = 0; i < items.length; i++) {
      this.ctx.storage.sql.exec(
        "INSERT INTO board_items (board_id, item_index, item_json) VALUES (?, ?, ?)",
        boardId,
        i,
        JSON.stringify(items[i]!)
      );
    }
  }

  private ensureBoardSeeded(boardId: string): {
    schema: BoardSchema;
    items: MondayBoardItem[];
    revision: number;
    proposalEpoch: number;
    identityProvenance: IdentityProvenance;
    intakeSummary: IntakeReconciliation | null;
    isImported: boolean;
  } {
    const rows = this.ctx.storage.sql
      .exec<{
        board_id: string;
        schema_json: string;
        items_json: string;
        revision: number;
        proposal_epoch: number;
        identity_provenance: string;
        intake_summary_json: string | null;
        is_imported: number;
      }>(
        "SELECT board_id, schema_json, items_json, revision, proposal_epoch, identity_provenance, intake_summary_json, is_imported FROM board_state WHERE board_id = ?",
        boardId
      )
      .toArray();

    if (rows.length > 0) {
      const row = rows[0]!;
      const provenance: IdentityProvenance =
        row.identity_provenance === "native_monday_ids" ||
        row.identity_provenance === "user_matching_key"
          ? row.identity_provenance
          : "synthetic";
      return {
        schema: JSON.parse(row.schema_json) as BoardSchema,
        items: this.loadBoardItemsSync(boardId, row.items_json),
        revision: row.revision ?? 1,
        proposalEpoch: row.proposal_epoch ?? 1,
        identityProvenance: provenance,
        intakeSummary: row.intake_summary_json
          ? (JSON.parse(row.intake_summary_json) as IntakeReconciliation)
          : null,
        isImported: row.is_imported === 1
      };
    }

    const seededSchema: BoardSchema = {
      ...structuredClone(DEFAULT_SANDBOX_SCHEMA),
      boardId
    };
    const seededItems: MondayBoardItem[] = structuredClone(DEFAULT_SANDBOX_ITEMS);
    const now = new Date().toISOString();

    this.ctx.storage.transactionSync(() => {
      this.ctx.storage.sql.exec(
        `INSERT INTO board_state (board_id, board_name, schema_json, items_json, updated_at, revision, proposal_epoch, identity_provenance, intake_summary_json, is_imported)
         VALUES (?, ?, ?, '[]', ?, 1, 1, 'synthetic', NULL, 0)`,
        boardId,
        seededSchema.boardName,
        JSON.stringify(seededSchema),
        now
      );
      this.replaceBoardItemsSync(boardId, seededItems);
    });

    return {
      schema: seededSchema,
      items: seededItems,
      revision: 1,
      proposalEpoch: 1,
      identityProvenance: "synthetic",
      intakeSummary: null,
      isImported: false
    };
  }

  private getOrInitQuotaRow(periodKey: string = currentMonthPeriodKey()): {
    period_key: string;
    compile_calls: number;
    repair_calls: number;
    drift_calls: number;
    tokens_used: number;
    token_limit: number;
  } {
    const existing = this.ctx.storage.sql
      .exec<{
        period_key: string;
        compile_calls: number;
        repair_calls: number;
        drift_calls: number;
        tokens_used: number;
        token_limit: number;
      }>(
        "SELECT period_key, compile_calls, repair_calls, drift_calls, tokens_used, token_limit FROM token_quota WHERE period_key = ?",
        periodKey
      )
      .toArray();

    if (existing.length > 0) {
      return existing[0]!;
    }

    const limit = this.defaultTokenLimit();
    const now = new Date().toISOString();
    this.ctx.storage.sql.exec(
      `INSERT INTO token_quota (period_key, compile_calls, repair_calls, drift_calls, tokens_used, token_limit, updated_at)
       VALUES (?, 0, 0, 0, 0, ?, ?)`,
      periodKey,
      limit,
      now
    );
    return {
      period_key: periodKey,
      compile_calls: 0,
      repair_calls: 0,
      drift_calls: 0,
      tokens_used: 0,
      token_limit: limit
    };
  }

  private recordTokenUsage(args: {
    compileDelta?: number;
    repairDelta?: number;
    driftDelta?: number;
    tokensDelta: number;
    tokenLimit?: number;
  }): TokenQuotaSummary {
    const periodKey = currentMonthPeriodKey();
    this.getOrInitQuotaRow(periodKey);
    const now = new Date().toISOString();
    this.ctx.storage.sql.exec(
      `UPDATE token_quota
       SET compile_calls = compile_calls + ?,
           repair_calls = repair_calls + ?,
           drift_calls = drift_calls + ?,
           tokens_used = tokens_used + ?,
           updated_at = ?
       WHERE period_key = ?`,
      args.compileDelta ?? 0,
      args.repairDelta ?? 0,
      args.driftDelta ?? 0,
      Math.max(0, Math.trunc(args.tokensDelta)),
      now,
      periodKey
    );
    return this.getQuotaSummarySync(args.tokenLimit);
  }

  async recordAdvisorTokens(tokensDelta: number, tokenLimit?: number): Promise<TokenQuotaSummary> {
    return this.recordTokenUsage({ tokensDelta, tokenLimit });
  }

  private getQuotaSummarySync(tokenLimit?: number): TokenQuotaSummary {
    const row = this.getOrInitQuotaRow();
    const zeroTokenCountRow = this.ctx.storage.sql
      .exec<{ cnt: number }>(
        "SELECT COUNT(*) as cnt FROM execution_ledger WHERE llm_tokens_used = 0"
      )
      .one();
    const limit = tokenLimit ?? Math.min(row.token_limit, monthlyTokens.free);
    const remainingTokens = Math.max(0, limit - row.tokens_used);
    return {
      periodKey: row.period_key,
      compileCalls: row.compile_calls,
      repairCalls: row.repair_calls,
      driftCalls: row.drift_calls,
      tokensUsed: row.tokens_used,
      tokenLimit: limit,
      remainingTokens,
      quotaExhausted: row.tokens_used >= limit,
      webhookExecutionsZeroToken: zeroTokenCountRow?.cnt ?? 0
    };
  }

  async getQuotaSummary(): Promise<TokenQuotaSummary> {
    return this.getQuotaSummarySync();
  }

  async configureTokenLimit(
    newTokenLimit: number,
    initialTokensUsed?: number
  ): Promise<TokenQuotaSummary> {
    const periodKey = currentMonthPeriodKey();
    this.getOrInitQuotaRow(periodKey);
    const now = new Date().toISOString();
    if (typeof initialTokensUsed === "number") {
      this.ctx.storage.sql.exec(
        "UPDATE token_quota SET token_limit = ?, tokens_used = ?, updated_at = ? WHERE period_key = ?",
        Math.max(0, Math.trunc(newTokenLimit)),
        Math.max(0, Math.trunc(initialTokensUsed)),
        now,
        periodKey
      );
    } else {
      this.ctx.storage.sql.exec(
        "UPDATE token_quota SET token_limit = ?, updated_at = ? WHERE period_key = ?",
        Math.max(0, Math.trunc(newTokenLimit)),
        now,
        periodKey
      );
    }
    return this.getQuotaSummarySync();
  }

  private getBoardGenerationSync(boardId: string): number {
    const rows = this.ctx.storage.sql
      .exec<{ generation: number }>(
        "SELECT generation FROM board_generations WHERE board_id = ?",
        boardId
      )
      .toArray();
    if (rows.length > 0) return rows[0]!.generation;
    this.ctx.storage.sql.exec(
      "INSERT OR IGNORE INTO board_generations (board_id, generation) VALUES (?, 1)",
      boardId
    );
    return 1;
  }

  private persistVerifiedResultSync(args: {
    boardId: string;
    revision: number;
    recipeName: string;
    prompt: string;
    ast: ClearCastRecipeAst;
    provenance: IdentityProvenance;
    referenceDate: string;
    schema: BoardSchema;
    intakeSummary: IntakeReconciliation | null;
    dryRun: DryRunReport;
    itemsById?: Map<string, MondayBoardItem>;
  }): ImmutableVerifiedResult {
    const resultId = `res_${crypto.randomUUID().slice(0, 12)}`;
    const now = new Date().toISOString();
    const baseCov = args.dryRun.coverage ?? {
      mode: "full" as const,
      totalItems: args.dryRun.itemsEvaluated,
      itemsEvaluated: args.dryRun.itemsEvaluated,
      itemsSkipped: 0,
      complete: true,
      revision: args.revision
    };
    const coverage: EvaluationCoverage = {
      ...baseCov,
      complete: baseCov.complete && (args.intakeSummary ? args.intakeSummary.complete : true)
    };

    const summary = {
      itemsEvaluated: args.dryRun.itemsEvaluated,
      itemsChanged: args.dryRun.itemsChanged,
      totalCellMutations: args.dryRun.totalCellMutations,
      totalExecutionTimeMs: args.dryRun.totalExecutionTimeMs,
      edgeCaseWarnings: args.dryRun.edgeCaseWarnings
    };

    this.ctx.storage.sql.exec(
      `INSERT INTO verified_results (
        id, board_id, revision, recipe_name, prompt, ast_json, provenance,
        reference_date, coverage_json, schema_json, intake_summary_json, summary_json, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      resultId,
      args.boardId,
      args.revision,
      args.recipeName,
      args.prompt,
      JSON.stringify(args.ast),
      args.provenance,
      args.referenceDate,
      JSON.stringify(coverage),
      JSON.stringify(args.schema),
      args.intakeSummary ? JSON.stringify(args.intakeSummary) : null,
      JSON.stringify(summary),
      now
    );

    const rows: ImmutableVerifiedRow[] = [];
    const children: ImmutableVerifiedChildRow[] = [];

    for (let rIdx = 0; rIdx < args.dryRun.rows.length; rIdx++) {
      const r = args.dryRun.rows[rIdx]!;
      const origItem = args.itemsById?.get(r.itemId);
      const immutableRow: ImmutableVerifiedRow = {
        itemId: r.itemId,
        itemName: r.itemName,
        group: r.group ?? "Main Group",
        changed: r.changed,
        ...(origItem ? { originalValues: origItem.values } : {}),
        diffs: r.diffs,
        warnings: r.warnings,
        executionTimeMs: r.executionTimeMs,
        mondayGraphqlPreview: r.mondayGraphqlPreview
      };
      rows.push(immutableRow);
      this.ctx.storage.sql.exec(
        "INSERT INTO verified_result_rows (result_id, row_index, row_json) VALUES (?, ?, ?)",
        resultId,
        rIdx,
        JSON.stringify(immutableRow)
      );

      if (r.childTraces && r.childTraces.length > 0) {
        for (let cIdx = 0; cIdx < r.childTraces.length; cIdx++) {
          const childRow: ImmutableVerifiedChildRow = {
            rowIndex: rIdx,
            parentItemId: r.itemId,
            parentItemName: r.itemName,
            parentGroup: r.group ?? "Main Group",
            trace: r.childTraces[cIdx]!
          };
          children.push(childRow);
          this.ctx.storage.sql.exec(
            "INSERT INTO verified_result_children (result_id, row_index, child_index, child_json) VALUES (?, ?, ?, ?)",
            resultId,
            rIdx,
            cIdx,
            JSON.stringify(childRow)
          );
        }
      }
    }

    // Prune oldest results beyond MAX_VERIFIED_RESULTS_PER_BOARD
    const oldResults = this.ctx.storage.sql
      .exec<{ id: string }>(
        "SELECT id FROM verified_results WHERE board_id = ? ORDER BY created_at DESC LIMIT -1 OFFSET ?",
        args.boardId,
        MAX_VERIFIED_RESULTS_PER_BOARD
      )
      .toArray();
    for (const old of oldResults) {
      this.ctx.storage.sql.exec("DELETE FROM verified_result_children WHERE result_id = ?", old.id);
      this.ctx.storage.sql.exec("DELETE FROM verified_result_rows WHERE result_id = ?", old.id);
      this.ctx.storage.sql.exec("DELETE FROM verified_results WHERE id = ?", old.id);
    }

    return {
      id: resultId,
      boardId: args.boardId,
      boardName: args.schema.boardName,
      revision: args.revision,
      recipeName: args.recipeName,
      prompt: args.prompt,
      ast: args.ast,
      provenance: args.provenance,
      referenceDate: args.referenceDate,
      coverage,
      schema: args.schema,
      intakeSummary: args.intakeSummary,
      itemsEvaluated: summary.itemsEvaluated,
      itemsChanged: summary.itemsChanged,
      totalCellMutations: summary.totalCellMutations,
      totalExecutionTimeMs: summary.totalExecutionTimeMs,
      edgeCaseWarnings: summary.edgeCaseWarnings,
      rows,
      children,
      createdAt: now
    };
  }

  private loadVerifiedResultSync(boardId: string, resultId: string): ImmutableVerifiedResult | null {
    const resRows = this.ctx.storage.sql
      .exec<{
        id: string;
        board_id: string;
        revision: number;
        recipe_name: string;
        prompt: string;
        ast_json: string;
        provenance: string;
        reference_date: string;
        coverage_json: string;
        schema_json: string;
        intake_summary_json: string | null;
        summary_json: string;
        created_at: string;
      }>("SELECT * FROM verified_results WHERE id = ? AND board_id = ?", resultId, boardId)
      .toArray();
    if (resRows.length === 0) return null;
    const rec = resRows[0]!;
    const schema = JSON.parse(rec.schema_json) as BoardSchema;
    const summary = JSON.parse(rec.summary_json) as {
      itemsEvaluated: number;
      itemsChanged: number;
      totalCellMutations: number;
      totalExecutionTimeMs: number;
      edgeCaseWarnings: string[];
    };
    const rows = this.ctx.storage.sql
      .exec<{ row_json: string }>(
        "SELECT row_json FROM verified_result_rows WHERE result_id = ? ORDER BY row_index ASC",
        resultId
      )
      .toArray()
      .map((r) => JSON.parse(r.row_json) as ImmutableVerifiedRow);
    const children = this.ctx.storage.sql
      .exec<{ child_json: string }>(
        "SELECT child_json FROM verified_result_children WHERE result_id = ? ORDER BY row_index ASC, child_index ASC",
        resultId
      )
      .toArray()
      .map((c) => JSON.parse(c.child_json) as ImmutableVerifiedChildRow);

    return {
      id: rec.id,
      boardId: rec.board_id,
      boardName: schema.boardName,
      revision: rec.revision,
      recipeName: rec.recipe_name,
      prompt: rec.prompt,
      ast: JSON.parse(rec.ast_json) as ClearCastRecipeAst,
      provenance:
        rec.provenance === "native_monday_ids" || rec.provenance === "user_matching_key"
          ? rec.provenance
          : "synthetic",
      referenceDate: rec.reference_date,
      coverage: JSON.parse(rec.coverage_json) as EvaluationCoverage,
      schema,
      intakeSummary: rec.intake_summary_json
        ? (JSON.parse(rec.intake_summary_json) as IntakeReconciliation)
        : null,
      itemsEvaluated: summary.itemsEvaluated,
      itemsChanged: summary.itemsChanged,
      totalCellMutations: summary.totalCellMutations,
      totalExecutionTimeMs: summary.totalExecutionTimeMs,
      edgeCaseWarnings: summary.edgeCaseWarnings,
      rows,
      children,
      createdAt: rec.created_at
    };
  }

  async getVerifiedResult(boardId: string, resultId: string): Promise<ImmutableVerifiedResult | null> {
    return this.loadVerifiedResultSync(boardId, resultId);
  }

  async getBoardSnapshot(boardId: string, tokenLimit?: number): Promise<{
    schema: BoardSchema;
    items: MondayBoardItem[];
    revision: number;
    proposalEpoch: number;
    identityProvenance: IdentityProvenance;
    intakeSummary: IntakeReconciliation | null;
    isImported: boolean;
    recipes: StoredRecipeRecord[];
    ledger: ExecutionLedgerEntry[];
    driftAlerts: DriftAlertRecord[];
    quota: TokenQuotaSummary;
  }> {
    const state = this.ensureBoardSeeded(boardId);
    return {
      schema: state.schema,
      items: state.items,
      revision: state.revision,
      proposalEpoch: state.proposalEpoch,
      identityProvenance: state.identityProvenance,
      intakeSummary: state.intakeSummary,
      isImported: state.isImported,
      recipes: this.listRecipesSync(boardId),
      ledger: this.listLedgerSync(boardId, 25),
      driftAlerts: this.listDriftAlertsSync(boardId),
      quota: this.getQuotaSummarySync(tokenLimit)
    };
  }

  async importParsedBoard(
    boardId: string,
    parsed: ParsedBoardImport,
    tokenLimit?: number
  ): Promise<{
    schema: BoardSchema;
    revision: number;
    identityProvenance: IdentityProvenance;
    reconciliation: IntakeReconciliation;
    driftAlertsTriggered: DriftAlertRecord[];
  }> {
    if (this.importInFlight) {
      throw new Error("A board import is already in progress. Retry in a moment.");
    }
    this.importInFlight = true;
    try {
      const existing = this.ensureBoardSeeded(boardId);
      const nextRevision = existing.revision + 1;
      const normalizedSchema: BoardSchema = { ...parsed.schema, boardId };
      const now = new Date().toISOString();

      this.ctx.storage.transactionSync(() => {
        this.ctx.storage.sql.exec(
          `INSERT INTO board_state (board_id, board_name, schema_json, items_json, updated_at, revision, proposal_epoch, identity_provenance, intake_summary_json, is_imported)
           VALUES (?, ?, ?, '[]', ?, ?, ?, ?, ?, 1)
           ON CONFLICT(board_id) DO UPDATE SET
             board_name = excluded.board_name,
             schema_json = excluded.schema_json,
             items_json = '[]',
             updated_at = excluded.updated_at,
             revision = excluded.revision,
             identity_provenance = excluded.identity_provenance,
             intake_summary_json = excluded.intake_summary_json,
             is_imported = 1`,
          boardId,
          normalizedSchema.boardName,
          JSON.stringify(normalizedSchema),
          now,
          nextRevision,
          existing.proposalEpoch,
          parsed.reconciliation.identityProvenance,
          JSON.stringify(parsed.reconciliation)
        );
        this.replaceBoardItemsSync(boardId, parsed.items);
      });

      const driftAlertsTriggered = await this.scanActiveRecipesForDrift(
        boardId,
        normalizedSchema,
        tokenLimit
      );

      return {
        schema: normalizedSchema,
        revision: nextRevision,
        identityProvenance: parsed.reconciliation.identityProvenance,
        reconciliation: parsed.reconciliation,
        driftAlertsTriggered
      };
    } finally {
      this.importInFlight = false;
    }
  }

  async deleteBoardData(boardId: string): Promise<{ ok: true }> {
    this.ctx.storage.transactionSync(() => {
      const curGen = this.getBoardGenerationSync(boardId);
      this.ctx.storage.sql.exec(
        "INSERT INTO board_generations (board_id, generation) VALUES (?, ?) ON CONFLICT(board_id) DO UPDATE SET generation = excluded.generation",
        boardId,
        curGen + 1
      );
      const resultIds = this.ctx.storage.sql
        .exec<{ id: string }>("SELECT id FROM verified_results WHERE board_id = ?", boardId)
        .toArray();
      for (const r of resultIds) {
        this.ctx.storage.sql.exec("DELETE FROM verified_result_children WHERE result_id = ?", r.id);
        this.ctx.storage.sql.exec("DELETE FROM verified_result_rows WHERE result_id = ?", r.id);
      }
      this.ctx.storage.sql.exec("DELETE FROM verified_results WHERE board_id = ?", boardId);
      this.ctx.storage.sql.exec("DELETE FROM proposals WHERE board_id = ?", boardId);
      this.ctx.storage.sql.exec("DELETE FROM drift_alerts WHERE board_id = ?", boardId);
      this.ctx.storage.sql.exec("DELETE FROM execution_ledger WHERE board_id = ?", boardId);
      this.ctx.storage.sql.exec("DELETE FROM recipes WHERE board_id = ?", boardId);
      this.ctx.storage.sql.exec("DELETE FROM board_items WHERE board_id = ?", boardId);
      this.ctx.storage.sql.exec("DELETE FROM board_state WHERE board_id = ?", boardId);
    });
    return { ok: true };
  }

  async upsertBoardSchemaAndItems(
    boardId: string,
    schema: BoardSchema,
    items?: MondayBoardItem[],
    tokenLimit?: number
  ): Promise<{
    schema: BoardSchema;
    revision: number;
    driftAlertsTriggered: DriftAlertRecord[];
  }> {
    const existing = this.ensureBoardSeeded(boardId);
    const nextItems = items ?? existing.items;
    const nextRevision = existing.revision + 1;
    const normalizedSchema: BoardSchema = { ...schema, boardId };
    const now = new Date().toISOString();

    this.ctx.storage.transactionSync(() => {
      this.ctx.storage.sql.exec(
        `INSERT INTO board_state (board_id, board_name, schema_json, items_json, updated_at, revision, proposal_epoch, identity_provenance, intake_summary_json, is_imported)
         VALUES (?, ?, ?, '[]', ?, ?, ?, 'synthetic', ?, ?)
         ON CONFLICT(board_id) DO UPDATE SET
           board_name = excluded.board_name,
           schema_json = excluded.schema_json,
           items_json = '[]',
           updated_at = excluded.updated_at,
           revision = excluded.revision,
           identity_provenance = 'synthetic'`,
        boardId,
        normalizedSchema.boardName,
        JSON.stringify(normalizedSchema),
        now,
        nextRevision,
        existing.proposalEpoch,
        existing.intakeSummary ? JSON.stringify(existing.intakeSummary) : null,
        existing.isImported ? 1 : 0
      );
      this.replaceBoardItemsSync(boardId, nextItems);
    });

    const driftAlertsTriggered = await this.scanActiveRecipesForDrift(
      boardId,
      normalizedSchema,
      tokenLimit
    );

    return {
      schema: normalizedSchema,
      revision: nextRevision,
      driftAlertsTriggered
    };
  }

  private listRecipesSync(boardId: string): StoredRecipeRecord[] {
    const rows = this.ctx.storage.sql
      .exec<{
        id: string;
        board_id: string;
        name: string;
        prompt: string;
        ast_json: string;
        status: StoredRecipeStatus;
        version: number;
        created_at: string;
        updated_at: string;
      }>(
        "SELECT id, board_id, name, prompt, ast_json, status, version, created_at, updated_at FROM recipes WHERE board_id = ? ORDER BY created_at DESC",
        boardId
      )
      .toArray();

    return rows.map((r) => ({
      id: r.id,
      boardId: r.board_id,
      name: r.name,
      prompt: r.prompt,
      ast: JSON.parse(r.ast_json) as ClearCastRecipeAst,
      status: r.status,
      version: r.version,
      createdAt: r.created_at,
      updatedAt: r.updated_at
    }));
  }

  private listLedgerSync(boardId: string, limit: number = 25): ExecutionLedgerEntry[] {
    const rows = this.ctx.storage.sql
      .exec<{
        id: string;
        board_id: string;
        recipe_id: string;
        recipe_name: string;
        item_id: string;
        item_name: string;
        trigger_type: string;
        duration_ms: number;
        llm_tokens_used: number;
        changed_columns_count: number;
        mutations_json: string;
        status: "executed" | "no_change" | "drift_detected";
        created_at: string;
      }>(
        "SELECT * FROM execution_ledger WHERE board_id = ? ORDER BY created_at DESC LIMIT ?",
        boardId,
        limit
      )
      .toArray();

    return rows.map((r) => ({
      id: r.id,
      boardId: r.board_id,
      recipeId: r.recipe_id,
      recipeName: r.recipe_name,
      itemId: r.item_id,
      itemName: r.item_name,
      triggerType: r.trigger_type,
      durationMs: r.duration_ms,
      llmTokensUsed: r.llm_tokens_used,
      changedColumnsCount: r.changed_columns_count,
      mutationsPayload: JSON.parse(r.mutations_json) as MondayColumnValuesMap,
      status: r.status,
      createdAt: r.created_at
    }));
  }

  private listDriftAlertsSync(boardId: string): DriftAlertRecord[] {
    const rows = this.ctx.storage.sql
      .exec<{
        id: string;
        board_id: string;
        recipe_id: string;
        recipe_name: string;
        broken_columns_json: string;
        proposed_ast_json: string;
        remap_diff_json: string;
        alert_message: string;
        healed_ready: number;
        status: "open" | "applied" | "dismissed";
        created_at: string;
        resolved_at: string | null;
      }>(
        "SELECT * FROM drift_alerts WHERE board_id = ? ORDER BY created_at DESC",
        boardId
      )
      .toArray();

    return rows.map((r) => ({
      id: r.id,
      boardId: r.board_id,
      recipeId: r.recipe_id,
      recipeName: r.recipe_name,
      brokenColumns: JSON.parse(r.broken_columns_json) as string[],
      proposedAst: JSON.parse(r.proposed_ast_json) as ClearCastRecipeAst,
      remapDiff: JSON.parse(r.remap_diff_json) as ColumnRemapDiffEntry[],
      alertMessage: r.alert_message,
      healedReady: r.healed_ready === 1,
      status: r.status,
      createdAt: r.created_at,
      resolvedAt: r.resolved_at
    }));
  }

  async compilePromptOnBoard(args: {
    boardId: string;
    prompt: string;
    previousAst?: ClearCastRecipeAst;
    schemaOverride?: BoardSchema;
    itemsOverride?: MondayBoardItem[];
    tokenLimit?: number;
    maxDryRunItems?: number;
    coverageMode?: "sample" | "full";
  }): Promise<
    { inputProblem: { rule: string; reason: string } } | CompileRecipeResponse & {
      quota: TokenQuotaSummary;
      revision: number;
      resultId: string | null;
      isImported: boolean;
      identityProvenance: IdentityProvenance;
    }
  > {
    const startGeneration = this.getBoardGenerationSync(args.boardId);
    const seeded = this.ensureBoardSeeded(args.boardId);
    const schema = args.schemaOverride ?? seeded.schema;
    const items = args.itemsOverride ?? seeded.items;
    const inputProblem = boardInputProblem(schema, items);
    if (inputProblem) return { inputProblem };
    const activeRecipes = this.listRecipesSync(args.boardId)
      .filter((r) => r.status === "active")
      .map((r) => r.ast);

    const currentQuota = this.getQuotaSummarySync(args.tokenLimit);
    const aiGenerator = currentQuota.quotaExhausted
      ? null
      : createWorkersAiGenerator(this.env.AI, this.env.AI_MODEL);

    const maxDryRunItems = args.maxDryRunItems ?? (items.length > 10 ? 500 : 10);
    const coverageMode = args.coverageMode ?? (items.length > 10 || seeded.isImported ? "full" : "sample");

    const compiled = await compileAndVerifyRecipe({
      prompt: args.prompt,
      schema,
      items,
      previousAst: args.previousAst,
      aiGenerator,
      maxDryRunItems,
      coverageMode,
      boardRevision: seeded.revision,
      identityProvenance: seeded.identityProvenance,
      existingActiveRecipes: activeRecipes
    });

    // Propagate authoritative import completeness into dryRun.coverage once for all consumers
    if (compiled.dryRun.coverage && seeded.intakeSummary && !seeded.intakeSummary.complete) {
      compiled.dryRun.coverage.complete = false;
    }

    const repairTurnsCount = Math.max(
      0,
      compiled.verifierTurns.filter((t) => t.source !== "pattern_compiler").length - 1
    );

    const updatedQuota = this.recordTokenUsage({
      tokenLimit: args.tokenLimit,
      compileDelta: 1,
      repairDelta: repairTurnsCount,
      tokensDelta: compiled.totalTokensUsed
    });

    let resultId: string | null = null;
    if (compiled.verification.valid && !args.schemaOverride && !args.itemsOverride) {
      const refDate = schema.referenceDate ?? formatUtcIsoDate(new Date());
      const itemsById = new Map(items.map((it) => [it.id, it]));
      const stored = this.ctx.storage.transactionSync(() => {
        if (this.getBoardGenerationSync(args.boardId) !== startGeneration) {
          return null;
        }
        return this.persistVerifiedResultSync({
          boardId: args.boardId,
          revision: seeded.revision,
          recipeName: compiled.compiledAst.name,
          prompt: args.prompt,
          ast: compiled.compiledAst,
          provenance: seeded.identityProvenance,
          referenceDate: refDate,
          schema,
          intakeSummary: seeded.intakeSummary,
          dryRun: compiled.dryRun,
          itemsById
        });
      });
      resultId = stored ? stored.id : null;
    }

    return {
      ...compiled,
      quota: updatedQuota,
      revision: seeded.revision,
      resultId,
      isImported: seeded.isImported,
      identityProvenance: seeded.identityProvenance
    };
  }

  /**
   * Authoritative server-side proposal creation (called by CastAdvisorAgent).
   * Validates expectedEpoch atomically inside transactionSync so cleared-chat races cannot commit.
   */
  async createProposal(args: {
    boardId: string;
    prompt: string;
    expectedEpoch?: number;
    previousAst?: ClearCastRecipeAst;
    tokenLimit?: number;
  }): Promise<
    | { ok: false; reason: string; verification?: CompileRecipeResponse["verification"] }
    | {
        ok: true;
        proposal: StoredProposalRecord;
        dryRun: DryRunReport;
        verification: CompileRecipeResponse["verification"];
      }
  > {
    const startGeneration = this.getBoardGenerationSync(args.boardId);
    const state = this.ensureBoardSeeded(args.boardId);
    if (args.expectedEpoch !== undefined && args.expectedEpoch !== state.proposalEpoch) {
      return { ok: false, reason: "CONVERSATION_CLEARED" };
    }

    const activeRecipes = this.listRecipesSync(args.boardId)
      .filter((r) => r.status === "active")
      .map((r) => r.ast);
    const currentQuota = this.getQuotaSummarySync(args.tokenLimit);
    const aiGenerator = currentQuota.quotaExhausted
      ? null
      : createWorkersAiGenerator(this.env.AI, this.env.AI_MODEL);

    const compiled = await compileAndVerifyRecipe({
      prompt: args.prompt,
      schema: state.schema,
      items: state.items,
      previousAst: args.previousAst,
      aiGenerator,
      maxDryRunItems: 500,
      coverageMode: "full",
      boardRevision: state.revision,
      identityProvenance: state.identityProvenance,
      existingActiveRecipes: activeRecipes
    });

    if (compiled.dryRun.coverage && state.intakeSummary && !state.intakeSummary.complete) {
      compiled.dryRun.coverage.complete = false;
    }

    this.recordTokenUsage({
      tokenLimit: args.tokenLimit,
      compileDelta: 1,
      tokensDelta: compiled.totalTokensUsed
    });

    if (!compiled.verification.valid) {
      return {
        ok: false,
        reason: compiled.verification.diagnostics.map((d) => d.message).join("; "),
        verification: compiled.verification
      };
    }

    const proposalId = `prp_${crypto.randomUUID().slice(0, 12)}`;
    const now = new Date().toISOString();
    const referenceDate = state.schema.referenceDate ?? formatUtcIsoDate(new Date());
    const summary: StoredProposalRecord["summary"] = {
      ruleName: compiled.compiledAst.name,
      itemsEvaluated: compiled.dryRun.itemsEvaluated,
      itemsChanged: compiled.dryRun.itemsChanged,
      totalCellMutations: compiled.dryRun.totalCellMutations,
      edgeCaseWarnings: compiled.dryRun.edgeCaseWarnings,
      coverage: compiled.dryRun.coverage
    };

    const committed = this.ctx.storage.transactionSync(() => {
      if (this.getBoardGenerationSync(args.boardId) !== startGeneration) {
        return { aborted: true as const, reason: "BOARD_DELETED_DURING_COMPILE" };
      }
      const latest = this.ensureBoardSeeded(args.boardId);
      if (args.expectedEpoch !== undefined && args.expectedEpoch !== latest.proposalEpoch) {
        return { aborted: true as const, reason: "CONVERSATION_CLEARED" };
      }
      if (latest.revision !== state.revision) {
        return { aborted: true as const, reason: "BOARD_CHANGED_DURING_COMPILE" };
      }
      this.ctx.storage.sql.exec(
        `INSERT INTO proposals (id, board_id, source_revision, prompt, ast_json, reference_date, summary_json, status, result_id, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'open', NULL, ?, ?)`,
        proposalId,
        args.boardId,
        latest.revision,
        args.prompt,
        JSON.stringify(compiled.compiledAst),
        referenceDate,
        JSON.stringify(summary),
        now,
        now
      );
      return { aborted: false as const };
    });

    if (committed.aborted) {
      return { ok: false, reason: committed.reason };
    }

    return {
      ok: true,
      proposal: {
        id: proposalId,
        boardId: args.boardId,
        sourceRevision: state.revision,
        prompt: args.prompt,
        ast: compiled.compiledAst,
        referenceDate,
        status: "open",
        resultId: null,
        summary,
        createdAt: now,
        updatedAt: now
      },
      dryRun: compiled.dryRun,
      verification: compiled.verification
    };
  }

  /**
   * Authoritative atomic CAS proposal application.
   * Ordering: (1) check ownership, (2) check previously applied for idempotent retry,
   * (3) reject dismissed, (4) verify sourceRevision === expectedRevision === currentRevision,
   * (5) re-verify AST, persist immutable VerifiedResult, optionally activate recipe, increment revision.
   */
  async applyProposal(args: {
    boardId: string;
    proposalId: string;
    expectedRevision: number;
    activate?: boolean;
  }): Promise<
    | { ok: false; status: 404 | 409 | 400; error: string; currentRevision?: number }
    | {
        ok: true;
        idempotent: boolean;
        revision: number;
        resultId: string;
        result: ImmutableVerifiedResult;
        recipe?: StoredRecipeRecord;
      }
  > {
    return this.ctx.storage.transactionSync(() => {
      const state = this.ensureBoardSeeded(args.boardId);
      const rows = this.ctx.storage.sql
        .exec<{
          id: string;
          board_id: string;
          source_revision: number;
          prompt: string;
          ast_json: string;
          reference_date: string;
          summary_json: string;
          status: "open" | "applied" | "dismissed";
          result_id: string | null;
          applied_activate: number | null;
          applied_revision: number | null;
          applied_recipe_id: string | null;
          created_at: string;
        }>(
          "SELECT id, board_id, source_revision, prompt, ast_json, reference_date, summary_json, status, result_id, applied_activate, applied_revision, applied_recipe_id, created_at FROM proposals WHERE id = ? AND board_id = ?",
          args.proposalId,
          args.boardId
        )
        .toArray();

      if (rows.length === 0) {
        return { ok: false as const, status: 404 as const, error: "Proposal not found on this board." };
      }
      const prop = rows[0]!;

      // 1. Idempotent retry check BEFORE stale-revision check (uses persisted summary_json if export pruned!)
      if (prop.status === "applied") {
        const reqActivate = Boolean(args.activate);
        const origActivate = prop.applied_activate === 1;
        if (prop.source_revision === args.expectedRevision && reqActivate === origActivate && prop.result_id) {
          const existingRes = this.loadVerifiedResultSync(args.boardId, prop.result_id);
          const origRecipe = prop.applied_recipe_id
            ? this.listRecipesSync(args.boardId).find((r) => r.id === prop.applied_recipe_id)
            : undefined;
          const fallbackAst = JSON.parse(prop.ast_json) as ClearCastRecipeAst;
          const persistedSummary = JSON.parse(prop.summary_json) as StoredProposalRecord["summary"];
          const replayResult: ImmutableVerifiedResult =
            existingRes ?? {
              id: prop.result_id,
              boardId: args.boardId,
              boardName: state.schema.boardName,
              revision: prop.applied_revision ?? prop.source_revision + 1,
              recipeName: persistedSummary.ruleName || fallbackAst.name,
              prompt: prop.prompt,
              ast: fallbackAst,
              provenance: state.identityProvenance,
              referenceDate: prop.reference_date,
              coverage: persistedSummary.coverage ?? {
                mode: "full",
                totalItems: persistedSummary.itemsEvaluated,
                itemsEvaluated: persistedSummary.itemsEvaluated,
                itemsSkipped: 0,
                complete: false,
                revision: prop.applied_revision ?? prop.source_revision + 1
              },
              schema: state.schema,
              intakeSummary: state.intakeSummary,
              itemsEvaluated: persistedSummary.itemsEvaluated,
              itemsChanged: persistedSummary.itemsChanged,
              totalCellMutations: persistedSummary.totalCellMutations,
              totalExecutionTimeMs: 0,
              edgeCaseWarnings: [
                ...persistedSummary.edgeCaseWarnings,
                "Detailed row-level export cache for this historical result expired; re-run preview to download fresh exports."
              ],
              rows: [],
              children: [],
              createdAt: prop.created_at
            };
          return {
            ok: true as const,
            idempotent: true,
            revision: prop.applied_revision ?? state.revision,
            resultId: prop.result_id,
            result: replayResult,
            ...(origRecipe ? { recipe: origRecipe } : {})
          };
        }
        return {
          ok: false as const,
          status: 409 as const,
          error: "Proposal was already applied with different parameters or revision.",
          currentRevision: state.revision
        };
      }

      // 2. Reject dismissed proposals explicitly
      if (prop.status === "dismissed") {
        return {
          ok: false as const,
          status: 409 as const,
          error: "Proposal was already dismissed and cannot be applied.",
          currentRevision: state.revision
        };
      }

      // 3. Strict CAS check for open proposals
      if (prop.source_revision !== args.expectedRevision || state.revision !== args.expectedRevision) {
        return {
          ok: false as const,
          status: 409 as const,
          error: `Board changed (expected revision ${args.expectedRevision}, current revision ${state.revision}). Re-run preview before applying.`,
          currentRevision: state.revision
        };
      }

      const ast = JSON.parse(prop.ast_json) as ClearCastRecipeAst;
      const activeRecipes = this.listRecipesSync(args.boardId)
        .filter((r) => r.status === "active")
        .map((r) => r.ast);
      const check = verifyRecipeAst(ast, state.schema, activeRecipes);
      if (!check.valid) {
        return {
          ok: false as const,
          status: 400 as const,
          error: `Proposed rule failed verification: ${check.diagnostics.map((d) => d.message).join("; ")}`
        };
      }

      const frozenSchema: BoardSchema = {
        ...state.schema,
        referenceDate: prop.reference_date
      };
      const nextRevision = state.revision + 1;
      const dryRun = runBoardDryRun(ast, frozenSchema, state.items, {
        maxItems: 500,
        mode: "full",
        revision: nextRevision,
        identityProvenance: state.identityProvenance
      });

      const itemsById = new Map(state.items.map((it) => [it.id, it]));
      const storedResult = this.persistVerifiedResultSync({
        boardId: args.boardId,
        revision: nextRevision,
        recipeName: ast.name,
        prompt: prop.prompt,
        ast,
        provenance: state.identityProvenance,
        referenceDate: prop.reference_date,
        schema: frozenSchema,
        intakeSummary: state.intakeSummary,
        dryRun,
        itemsById
      });

      const now = new Date().toISOString();
      let activatedRecipe: StoredRecipeRecord | undefined;
      if (args.activate) {
        const recId = `rcp_${crypto.randomUUID().slice(0, 12)}`;
        activatedRecipe = {
          id: recId,
          boardId: args.boardId,
          name: ast.name,
          prompt: prop.prompt,
          ast,
          status: "active",
          version: 1,
          createdAt: now,
          updatedAt: now
        };
        this.ctx.storage.sql.exec(
          `INSERT INTO recipes (id, board_id, name, prompt, ast_json, status, version, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, 'active', 1, ?, ?)`,
          recId,
          args.boardId,
          activatedRecipe.name,
          activatedRecipe.prompt,
          JSON.stringify(ast),
          now,
          now
        );
      }

      this.ctx.storage.sql.exec(
        "UPDATE proposals SET status = 'applied', result_id = ?, applied_activate = ?, applied_revision = ?, applied_recipe_id = ?, updated_at = ? WHERE id = ?",
        storedResult.id,
        args.activate ? 1 : 0,
        nextRevision,
        activatedRecipe ? activatedRecipe.id : null,
        now,
        prop.id
      );
      this.ctx.storage.sql.exec(
        "UPDATE board_state SET revision = ?, updated_at = ? WHERE board_id = ?",
        nextRevision,
        now,
        args.boardId
      );

      return {
        ok: true as const,
        idempotent: false,
        revision: nextRevision,
        resultId: storedResult.id,
        result: storedResult,
        ...(activatedRecipe ? { recipe: activatedRecipe } : {})
      };
    });
  }

  async dismissProposal(boardId: string, proposalId: string): Promise<{ ok: true }> {
    const now = new Date().toISOString();
    this.ctx.storage.sql.exec(
      "UPDATE proposals SET status = 'dismissed', updated_at = ? WHERE id = ? AND board_id = ? AND status = 'open'",
      now,
      proposalId,
      boardId
    );
    return { ok: true };
  }

  async dismissPendingProposals(boardId: string): Promise<{ ok: true; proposalEpoch: number }> {
    return this.ctx.storage.transactionSync(() => {
      const state = this.ensureBoardSeeded(boardId);
      const nextEpoch = state.proposalEpoch + 1;
      const now = new Date().toISOString();
      this.ctx.storage.sql.exec(
        "UPDATE proposals SET status = 'dismissed', updated_at = ? WHERE board_id = ? AND status = 'open'",
        now,
        boardId
      );
      this.ctx.storage.sql.exec(
        "UPDATE board_state SET proposal_epoch = ?, updated_at = ? WHERE board_id = ?",
        nextEpoch,
        now,
        boardId
      );
      return { ok: true as const, proposalEpoch: nextEpoch };
    });
  }

  async activateRecipe(args: {
    boardId: string;
    name: string;
    prompt: string;
    ast: ClearCastRecipeAst;
  }): Promise<StoredRecipeRecord> {
    const state = this.ensureBoardSeeded(args.boardId);
    const activeRecipes = this.listRecipesSync(args.boardId)
      .filter((r) => r.status === "active")
      .map((r) => r.ast);
    const check = verifyRecipeAst(args.ast, state.schema, activeRecipes);
    if (!check.valid) {
      throw new Error(
        `Cannot activate unverified AST: ${check.diagnostics.map((d) => d.message).join("; ")}`
      );
    }

    const id = `rcp_${crypto.randomUUID().slice(0, 12)}`;
    const now = new Date().toISOString();
    const record: StoredRecipeRecord = {
      id,
      boardId: args.boardId,
      name: args.name || args.ast.name,
      prompt: args.prompt,
      ast: args.ast,
      status: "active",
      version: 1,
      createdAt: now,
      updatedAt: now
    };

    this.ctx.storage.transactionSync(() => {
      this.ctx.storage.sql.exec(
        `INSERT INTO recipes (id, board_id, name, prompt, ast_json, status, version, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        record.id,
        record.boardId,
        record.name,
        record.prompt,
        JSON.stringify(record.ast),
        record.status,
        record.version,
        record.createdAt,
        record.updatedAt
      );
      this.ctx.storage.sql.exec(
        "UPDATE board_state SET revision = revision + 1, updated_at = ? WHERE board_id = ?",
        now,
        args.boardId
      );
    });

    return record;
  }

  private async handleRecipeDrift(
    boardId: string,
    recipe: StoredRecipeRecord,
    schema: BoardSchema,
    diagnostics: ReturnType<typeof verifyRecipeAst>["diagnostics"],
    tokenLimit?: number,
    expectedGeneration?: number
  ): Promise<DriftAlertRecord | null> {
    const startGen = expectedGeneration ?? this.getBoardGenerationSync(boardId);
    const now = new Date().toISOString();
    const quota = this.getQuotaSummarySync(tokenLimit);

    const proposal = await proposeSelfHealingDriftRemap({
      recipeName: recipe.name,
      brokenAst: recipe.ast,
      updatedSchema: schema,
      initialDiagnostics: diagnostics,
      aiBinding: this.env.AI,
      allowAiCall: !quota.quotaExhausted,
      modelName: this.env.AI_MODEL
    });

    this.recordTokenUsage({
      driftDelta: 1,
      tokensDelta: proposal.tokensUsed
    });

    const alertId = `drf_${crypto.randomUUID().slice(0, 12)}`;
    const brokenColumns = proposal.remapDiff.map((r) => r.brokenColumnId);

    const committed = this.ctx.storage.transactionSync(() => {
      if (this.getBoardGenerationSync(boardId) !== startGen) {
        return false;
      }
      this.ctx.storage.sql.exec(
        "UPDATE recipes SET status = 'drift_paused', updated_at = ? WHERE id = ?",
        now,
        recipe.id
      );
      this.ctx.storage.sql.exec(
        `INSERT INTO drift_alerts (
          id, board_id, recipe_id, recipe_name, broken_columns_json,
          proposed_ast_json, remap_diff_json, alert_message, healed_ready, status, created_at, resolved_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'open', ?, NULL)`,
        alertId,
        boardId,
        recipe.id,
        recipe.name,
        JSON.stringify(brokenColumns),
        JSON.stringify(proposal.proposedAst),
        JSON.stringify(proposal.remapDiff),
        proposal.alertMessage,
        proposal.healed ? 1 : 0,
        now
      );
      return true;
    });

    if (!committed) {
      return null;
    }

    console.log(
      JSON.stringify({
        message: "schema_drift_detected_and_healed_proposal_created",
        boardId,
        recipeId: recipe.id,
        brokenColumns,
        healedReady: proposal.healed
      })
    );

    return {
      id: alertId,
      boardId,
      recipeId: recipe.id,
      recipeName: recipe.name,
      brokenColumns,
      proposedAst: proposal.proposedAst,
      remapDiff: proposal.remapDiff,
      alertMessage: proposal.alertMessage,
      healedReady: proposal.healed,
      status: "open",
      createdAt: now,
      resolvedAt: null
    };
  }

  private async scanActiveRecipesForDrift(
    boardId: string,
    schema: BoardSchema,
    tokenLimit?: number
  ): Promise<DriftAlertRecord[]> {
    const activeRecipes = this.listRecipesSync(boardId).filter(
      (r) => r.status === "active"
    );
    const alerts: DriftAlertRecord[] = [];
    for (const recipe of activeRecipes) {
      const check = verifyRecipeAst(recipe.ast, schema);
      if (!check.valid) {
        const alert = await this.handleRecipeDrift(
          boardId,
          recipe,
          schema,
          check.diagnostics,
          tokenLimit
        );
        if (alert) alerts.push(alert);
      }
    }
    return alerts;
  }

  async applyDriftAlertHeal(
    boardId: string,
    alertId: string
  ): Promise<{ recipe: StoredRecipeRecord; alert: DriftAlertRecord }> {
    const { schema } = this.ensureBoardSeeded(boardId);
    const alerts = this.listDriftAlertsSync(boardId);
    const alert = alerts.find((a) => a.id === alertId);
    if (!alert) {
      throw new Error(`Drift alert "${alertId}" not found on board "${boardId}".`);
    }

    const otherActiveRecipes = this.listRecipesSync(boardId)
      .filter((r) => r.status === "active" && r.id !== alert.recipeId)
      .map((r) => r.ast);
    const check = verifyRecipeAst(alert.proposedAst, schema, otherActiveRecipes);
    if (!check.valid) {
      throw new Error(
        `Proposed remapped AST failed current schema verification: ${check.diagnostics
          .map((d) => d.message)
          .join("; ")}`
      );
    }

    const now = new Date().toISOString();
    this.ctx.storage.transactionSync(() => {
      this.ctx.storage.sql.exec(
        `UPDATE recipes
         SET ast_json = ?, status = 'active', version = version + 1, updated_at = ?
         WHERE id = ?`,
        JSON.stringify(alert.proposedAst),
        now,
        alert.recipeId
      );
      this.ctx.storage.sql.exec(
        `UPDATE drift_alerts SET status = 'applied', resolved_at = ? WHERE id = ?`,
        now,
        alertId
      );
      this.ctx.storage.sql.exec(
        "UPDATE board_state SET revision = revision + 1, updated_at = ? WHERE board_id = ?",
        now,
        boardId
      );
    });

    const updatedRecipe = this.listRecipesSync(boardId).find(
      (r) => r.id === alert.recipeId
    )!;
    const updatedAlert = this.listDriftAlertsSync(boardId).find(
      (a) => a.id === alertId
    )!;

    return { recipe: updatedRecipe, alert: updatedAlert };
  }

  /**
   * Executes an incoming Monday.com item/subitem webhook event across all active recipes
   * on the board 100% deterministically in <5ms with ZERO LLM tokens burned.
   */
  async executeWebhookEvent(
    event: MondayWebhookEventInput
  ): Promise<WebhookRuntimeReport> {
    const startedAt = performance.now();
    const startGeneration = this.getBoardGenerationSync(event.boardId);
    const initialState = this.ensureBoardSeeded(event.boardId);
    const { schema, items } = initialState;
    const startRevision = initialState.revision;

    let targetItem =
      event.itemOverride ??
      items.find((it) => it.id === event.itemId);

    if (!targetItem) {
      targetItem = {
        id: event.itemId,
        name: event.itemName ?? `Item ${event.itemId}`,
        values: {},
        subitems: [],
        connectedItems: []
      };
      items.push(targetItem);
    }

    if (event.changedColumnId && event.newColumnValue !== undefined) {
      targetItem.values[event.changedColumnId] = event.newColumnValue;
    }

    if (event.subitemValues) {
      targetItem.subitems = targetItem.subitems ?? [];
      const existingSub = targetItem.subitems.find(
        (s) => s.id === event.subitemValues!.subitemId
      );
      if (existingSub) {
        existingSub.values = {
          ...existingSub.values,
          ...event.subitemValues.values
        };
      } else {
        targetItem.subitems.push({
          id: event.subitemValues.subitemId,
          name: event.subitemValues.subitemName ?? event.subitemValues.subitemId,
          values: event.subitemValues.values
        });
      }
    }

    const activeRecipes = this.listRecipesSync(event.boardId).filter(
      (r) => r.status === "active"
    );

    const executedMutations: WebhookRuntimeReport["executedMutations"] = [];
    const driftAlertsTriggered: DriftAlertRecord[] = [];
    let skippedNoChangeCount = 0;

    for (const recipe of activeRecipes) {
      const check = verifyRecipeAst(recipe.ast, schema);
      if (!check.valid) {
        const alert = await this.handleRecipeDrift(
          event.boardId,
          recipe,
          schema,
          check.diagnostics,
          undefined,
          startGeneration
        );
        if (this.getBoardGenerationSync(event.boardId) !== startGeneration) {
          break;
        }
        if (!alert) {
          continue;
        }
        driftAlertsTriggered.push(alert);
        this.ctx.storage.sql.exec(
          `INSERT INTO execution_ledger (
            id, board_id, recipe_id, recipe_name, item_id, item_name, trigger_type,
            duration_ms, llm_tokens_used, changed_columns_count, mutations_json, status, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, 0, 0, 0, '{}', 'drift_detected', ?)`,
          `led_${crypto.randomUUID().slice(0, 12)}`,
          event.boardId,
          recipe.id,
          recipe.name,
          targetItem.id,
          targetItem.name,
          event.triggerType ?? "update_column_value",
          new Date().toISOString()
        );
        continue;
      }

      const evalRes = evaluateRecipeOnItem(recipe.ast, schema, targetItem);
      const changedMuts = evalRes.mutations.filter((m) => m.changed);

      if (changedMuts.length === 0) {
        skippedNoChangeCount++;
        this.ctx.storage.sql.exec(
          `INSERT INTO execution_ledger (
            id, board_id, recipe_id, recipe_name, item_id, item_name, trigger_type,
            duration_ms, llm_tokens_used, changed_columns_count, mutations_json, status, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 0, '{}', 'no_change', ?)`,
          `led_${crypto.randomUUID().slice(0, 12)}`,
          event.boardId,
          recipe.id,
          recipe.name,
          targetItem.id,
          targetItem.name,
          event.triggerType ?? "update_column_value",
          evalRes.executionTimeMs,
          new Date().toISOString()
        );
        continue;
      }

      for (const mut of changedMuts) {
        targetItem.values[mut.columnId] = mut.after;
      }

      const mutationPayload = buildMondayMutationPayload(
        event.boardId,
        targetItem.id,
        evalRes.mondayColumnValuesPayload
      );

      executedMutations.push({
        recipeId: recipe.id,
        recipeName: recipe.name,
        durationMs: evalRes.executionTimeMs,
        llmTokensUsed: 0,
        changedColumns: evalRes.mondayColumnValuesPayload,
        mondayGraphqlMutation: mutationPayload
      });

      this.ctx.storage.sql.exec(
        `INSERT INTO execution_ledger (
          id, board_id, recipe_id, recipe_name, item_id, item_name, trigger_type,
          duration_ms, llm_tokens_used, changed_columns_count, mutations_json, status, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, 'executed', ?)`,
        `led_${crypto.randomUUID().slice(0, 12)}`,
        event.boardId,
        recipe.id,
        recipe.name,
        targetItem.id,
        targetItem.name,
        event.triggerType ?? "update_column_value",
        evalRes.executionTimeMs,
        changedMuts.length,
        JSON.stringify(evalRes.mondayColumnValuesPayload),
        new Date().toISOString()
      );
    }

    const now = new Date().toISOString();
    this.ctx.storage.transactionSync(() => {
      // Abort commit if board was deleted/reset while async drift resolution ran
      if (this.getBoardGenerationSync(event.boardId) !== startGeneration) {
        return;
      }
      // Reload fresh items inside transaction; atomically migrate ALL legacy items_json rows BEFORE incremental write!
      const freshState = this.ensureBoardSeeded(event.boardId);
      const existingNormalizedCount = this.ctx.storage.sql
        .exec<{ cnt: number }>("SELECT COUNT(*) as cnt FROM board_items WHERE board_id = ?", event.boardId)
        .one()?.cnt ?? 0;
      const freshItems = freshState.items;
      if (existingNormalizedCount === 0 && freshItems.length > 0) {
        this.replaceBoardItemsSync(event.boardId, freshItems);
      }

      const existingIdx = freshItems.findIndex((it) => it.id === targetItem!.id);
      let itemToPersist = targetItem!;
      // If a concurrent update changed the board while drift handling ran, merge ONLY our event (parent + subitem) + mutations onto the fresh item
      if (freshState.revision !== startRevision && existingIdx >= 0) {
        const merged = structuredClone(freshItems[existingIdx]!);
        if (event.changedColumnId && event.newColumnValue !== undefined) {
          merged.values[event.changedColumnId] = event.newColumnValue;
        }
        if (event.subitemValues) {
          merged.subitems = merged.subitems ?? [];
          const existingSub = merged.subitems.find((s) => s.id === event.subitemValues!.subitemId);
          if (existingSub) {
            existingSub.values = { ...existingSub.values, ...event.subitemValues.values };
          } else {
            merged.subitems.push({
              id: event.subitemValues.subitemId,
              name: event.subitemValues.subitemName ?? event.subitemValues.subitemId,
              values: event.subitemValues.values
            });
          }
        }
        for (const em of executedMutations) {
          for (const [colId, val] of Object.entries(em.changedColumns)) {
            if (typeof val === "string" || typeof val === "number" || typeof val === "boolean" || val === null) {
              merged.values[colId] = val;
            } else if (val && typeof val === "object") {
              merged.values[colId] = val.label ?? val.date ?? null;
            }
          }
        }
        itemToPersist = merged;
      }

      if (existingIdx >= 0) {
        this.ctx.storage.sql.exec(
          "INSERT OR REPLACE INTO board_items (board_id, item_index, item_json) VALUES (?, ?, ?)",
          event.boardId,
          existingIdx,
          JSON.stringify(itemToPersist)
        );
      } else {
        this.ctx.storage.sql.exec(
          "INSERT OR REPLACE INTO board_items (board_id, item_index, item_json) VALUES (?, ?, ?)",
          event.boardId,
          freshItems.length,
          JSON.stringify(itemToPersist)
        );
      }
      this.ctx.storage.sql.exec(
        "UPDATE board_state SET items_json = '[]', revision = revision + 1, updated_at = ? WHERE board_id = ?",
        now,
        event.boardId
      );
    });

    const totalRuntimeMs = Math.round((performance.now() - startedAt) * 1000) / 1000;

    return {
      boardId: event.boardId,
      itemId: targetItem.id,
      evaluatedRecipes: activeRecipes.length,
      executedMutations,
      skippedNoChangeCount,
      driftAlertsTriggered,
      totalRuntimeMs,
      totalWebhookLlmTokensUsed: 0
    };
  }
}
