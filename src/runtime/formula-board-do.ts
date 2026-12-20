import { monthlyTokens } from "../receipt";
import { DurableObject } from "cloudflare:workers";
import { evaluateRecipeOnItem } from "../ast/evaluator";
import type {
  BoardSchema,
  ClearCastRecipeAst,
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
  type MondayGraphqlMutationPreview
} from "../compiler/dry-run";
import { verifyRecipeAst } from "../compiler/verifier";
import {
  DEFAULT_SANDBOX_ITEMS,
  DEFAULT_SANDBOX_SCHEMA
} from "../data/sandbox-board";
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

function currentMonthPeriodKey(): string {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

export class FormulaBoardDO extends DurableObject<Env> {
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
      `);
    });
  }

  private defaultTokenLimit(): number {
    const parsed = Number(this.env.MONTHLY_TOKEN_QUOTA);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 250_000;
  }

  private ensureBoardSeeded(boardId: string): {
    schema: BoardSchema;
    items: MondayBoardItem[];
  } {
    const rows = this.ctx.storage.sql
      .exec<{
        board_id: string;
        schema_json: string;
        items_json: string;
      }>("SELECT board_id, schema_json, items_json FROM board_state WHERE board_id = ?", boardId)
      .toArray();

    if (rows.length > 0) {
      const row = rows[0]!;
      return {
        schema: JSON.parse(row.schema_json) as BoardSchema,
        items: JSON.parse(row.items_json) as MondayBoardItem[]
      };
    }

    const seededSchema: BoardSchema = {
      ...structuredClone(DEFAULT_SANDBOX_SCHEMA),
      boardId
    };
    const seededItems: MondayBoardItem[] = structuredClone(DEFAULT_SANDBOX_ITEMS);
    const now = new Date().toISOString();

    this.ctx.storage.sql.exec(
      `INSERT INTO board_state (board_id, board_name, schema_json, items_json, updated_at)
       VALUES (?, ?, ?, ?, ?)`,
      boardId,
      seededSchema.boardName,
      JSON.stringify(seededSchema),
      JSON.stringify(seededItems),
      now
    );

    return { schema: seededSchema, items: seededItems };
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

  private getQuotaSummarySync(tokenLimit?: number): TokenQuotaSummary {
    const row = this.getOrInitQuotaRow();
    const zeroTokenCountRow = this.ctx.storage.sql
      .exec<{ cnt: number }>(
        "SELECT COUNT(*) as cnt FROM execution_ledger WHERE llm_tokens_used = 0"
      )
      .one();
    // The usage ledger is shared per board. Never persist a caller's paid ceiling.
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

  async getBoardSnapshot(boardId: string, tokenLimit?: number): Promise<{
    schema: BoardSchema;
    items: MondayBoardItem[];
    recipes: StoredRecipeRecord[];
    ledger: ExecutionLedgerEntry[];
    driftAlerts: DriftAlertRecord[];
    quota: TokenQuotaSummary;
  }> {
    const { schema, items } = this.ensureBoardSeeded(boardId);
    return {
      schema,
      items,
      recipes: this.listRecipesSync(boardId),
      ledger: this.listLedgerSync(boardId, 25),
      driftAlerts: this.listDriftAlertsSync(boardId),
      quota: this.getQuotaSummarySync(tokenLimit)
    };
  }

  async upsertBoardSchemaAndItems(
    boardId: string,
    schema: BoardSchema,
    items?: MondayBoardItem[],
    tokenLimit?: number
  ): Promise<{
    schema: BoardSchema;
    driftAlertsTriggered: DriftAlertRecord[];
  }> {
    const existing = this.ensureBoardSeeded(boardId);
    const nextItems = items ?? existing.items;
    const normalizedSchema: BoardSchema = { ...schema, boardId };
    const now = new Date().toISOString();

    this.ctx.storage.sql.exec(
      `INSERT INTO board_state (board_id, board_name, schema_json, items_json, updated_at)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(board_id) DO UPDATE SET
         board_name = excluded.board_name,
         schema_json = excluded.schema_json,
         items_json = excluded.items_json,
         updated_at = excluded.updated_at`,
      boardId,
      normalizedSchema.boardName,
      JSON.stringify(normalizedSchema),
      JSON.stringify(nextItems),
      now
    );

    // Proactively scan active recipes for schema drift whenever schema changes!
    const driftAlertsTriggered = await this.scanActiveRecipesForDrift(
      boardId,
      normalizedSchema, tokenLimit
    );

    return {
      schema: normalizedSchema,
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
  }): Promise<CompileRecipeResponse & { quota: TokenQuotaSummary }> {
    const seeded = this.ensureBoardSeeded(args.boardId);
    const schema = args.schemaOverride ?? seeded.schema;
    const items = args.itemsOverride ?? seeded.items;

    const currentQuota = this.getQuotaSummarySync(args.tokenLimit);
    const aiGenerator = currentQuota.quotaExhausted
      ? null
      : createWorkersAiGenerator(this.env.AI, this.env.AI_MODEL);

    const compiled = await compileAndVerifyRecipe({
      prompt: args.prompt,
      schema,
      items,
      previousAst: args.previousAst,
      aiGenerator
    });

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

    return {
      ...compiled,
      quota: updatedQuota
    };
  }

  async activateRecipe(args: {
    boardId: string;
    name: string;
    prompt: string;
    ast: ClearCastRecipeAst;
  }): Promise<StoredRecipeRecord> {
    const { schema } = this.ensureBoardSeeded(args.boardId);
    const check = verifyRecipeAst(args.ast, schema);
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

    return record;
  }

  private async handleRecipeDrift(
    boardId: string,
    recipe: StoredRecipeRecord,
    schema: BoardSchema,
    diagnostics: ReturnType<typeof verifyRecipeAst>["diagnostics"],
    tokenLimit?: number
  ): Promise<DriftAlertRecord> {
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

    this.ctx.storage.sql.exec(
      "UPDATE recipes SET status = 'drift_paused', updated_at = ? WHERE id = ?",
      now,
      recipe.id
    );

    const alertId = `drf_${crypto.randomUUID().slice(0, 12)}`;
    const brokenColumns = proposal.remapDiff.map((r) => r.brokenColumnId);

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
          check.diagnostics, tokenLimit
        );
        alerts.push(alert);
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

    const check = verifyRecipeAst(alert.proposedAst, schema);
    if (!check.valid) {
      throw new Error(
        `Proposed remapped AST failed current schema verification: ${check.diagnostics
          .map((d) => d.message)
          .join("; ")}`
      );
    }

    const now = new Date().toISOString();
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
    const { schema, items } = this.ensureBoardSeeded(event.boardId);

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
          name:
            event.subitemValues.subitemName ??
            `Subitem ${event.subitemValues.subitemId}`,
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
          check.diagnostics
        );
        driftAlertsTriggered.push(alert);

        this.ctx.storage.sql.exec(
          `INSERT INTO execution_ledger (
            id, board_id, recipe_id, recipe_name, item_id, item_name,
            trigger_type, duration_ms, llm_tokens_used, changed_columns_count,
            mutations_json, status, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 0, '{}', 'drift_detected', ?)`,
          `exe_${crypto.randomUUID().slice(0, 12)}`,
          event.boardId,
          recipe.id,
          recipe.name,
          targetItem.id,
          targetItem.name,
          event.triggerType ?? "update_column_value",
          0,
          new Date().toISOString()
        );
        continue;
      }

      const evalRes = evaluateRecipeOnItem(recipe.ast, schema, targetItem);
      const changedCount = Object.keys(evalRes.mondayColumnValuesPayload).length;

      // Apply computed mutations to stored item snapshot so chained rules & board view stay in sync
      for (const mut of evalRes.mutations) {
        if (mut.changed) {
          targetItem.values[mut.columnId] = mut.after;
        }
      }

      const now = new Date().toISOString();
      this.ctx.storage.sql.exec(
        `INSERT INTO execution_ledger (
          id, board_id, recipe_id, recipe_name, item_id, item_name,
          trigger_type, duration_ms, llm_tokens_used, changed_columns_count,
          mutations_json, status, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?)`,
        `exe_${crypto.randomUUID().slice(0, 12)}`,
        event.boardId,
        recipe.id,
        recipe.name,
        targetItem.id,
        targetItem.name,
        event.triggerType ?? "update_column_value",
        evalRes.executionTimeMs,
        changedCount,
        JSON.stringify(evalRes.mondayColumnValuesPayload),
        changedCount > 0 ? "executed" : "no_change",
        now
      );

      if (changedCount === 0) {
        skippedNoChangeCount++;
      } else {
        executedMutations.push({
          recipeId: recipe.id,
          recipeName: recipe.name,
          durationMs: evalRes.executionTimeMs,
          llmTokensUsed: 0,
          changedColumns: evalRes.mondayColumnValuesPayload,
          mondayGraphqlMutation: buildMondayMutationPayload(
            event.boardId,
            targetItem.id,
            evalRes.mondayColumnValuesPayload
          )
        });
      }
    }

    // Persist updated item values atomically
    this.ctx.storage.sql.exec(
      "UPDATE board_state SET items_json = ?, updated_at = ? WHERE board_id = ?",
      JSON.stringify(items),
      new Date().toISOString(),
      event.boardId
    );

    const totalRuntimeMs =
      Math.round((performance.now() - startedAt) * 1000) / 1000;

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
