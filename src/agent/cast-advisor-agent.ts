import { callable } from "agents";
import { createAI } from "agents/models/ai-sdk";
import { AIChatAgent, type OnChatMessageOptions } from "@cloudflare/ai-chat";
import {
  convertToModelMessages,
  createUIMessageStream,
  createUIMessageStreamResponse,
  stepCountIs,
  streamText,
  tool
} from "ai";
import { z } from "zod";
import { normalizeNumericCell } from "../ast/normalize";
import type { BoardSchema, MondayBoardItem } from "../ast/types";
import type { AdvisorProposalCardData } from "../shared/advisor-types";

export type { AdvisorProposalCardData };

export const INTERNAL_BOARD_KEY_HEADER = "X-ClearCast-Internal-Board-Key";
export const INTERNAL_BOARD_ID_HEADER = "X-ClearCast-Internal-Board-Id";
export const INTERNAL_TOKEN_LIMIT_HEADER = "X-ClearCast-Internal-Token-Limit";
const MAX_TRANSCRIPT_MESSAGES = 40;
const MAX_USER_MESSAGE_CHARS = 4000;

type AdvisorMetaRow = {
  board_storage_key: string;
  board_id: string;
  token_limit?: number | null;
};

function formatScalarPreview(v: unknown): string {
  if (v === null || v === undefined || v === "") return "—";
  if (typeof v === "number") return v.toLocaleString("en-US", { maximumFractionDigits: 2 });
  return String(v);
}

function buildAdvisorSystemPrompt(args: {
  schema: BoardSchema;
  items: MondayBoardItem[];
  revision: number;
  activeRecipesCount: number;
  intakeWarningsCount: number;
}): string {
  const parentCols = args.schema.columns
    .map((c) => `${c.title} (${c.id}, ${c.type}${c.labels ? `, labels: [${c.labels.join(", ")}]` : ""})`)
    .join("; ");
  const subCols = args.schema.subitemColumns
    .map((c) => `${c.title} (${c.id}, ${c.type}${c.labels ? `, labels: [${c.labels.join(", ")}]` : ""})`)
    .join("; ");
  const connCols = args.schema.connectedBoardColumns
    .map((c) => `${c.title} (${c.id}, ${c.type})`)
    .join("; ");
  const groups = Array.from(new Set(args.items.map((i) => i.group ?? "Main Group")));
  const totalSubs = args.items.reduce((acc, i) => acc + (i.subitems?.length ?? 0), 0);

  return `You are the ClearCast Formula & Rollup Advisor for monday.com.
Help RevOps, PMO, and operations managers inspect their board data, catch edge cases (blank/N/A values, zero budgets, mixed currencies, timeline ranges, status drift), and propose verified cross-board rollup and column formula rules.

Live Board Context (Revision v${args.revision}):
- Board: "${args.schema.boardName}" (ID: ${args.schema.boardId})
- Rows: ${args.items.length} parent items across ${groups.length} group(s) [${groups.slice(0, 6).join(", ")}], ${totalSubs} subitems
- Active rules: ${args.activeRecipesCount}; Intake warnings: ${args.intakeWarningsCount}
- Parent columns: ${parentCols || "None"}
- Subitem columns: ${subCols || "None"}
- Connected board columns: ${connCols || "None"}

Guidelines:
1. When the user asks to create, adjust, or test a formula or rollup, ALWAYS call proposeFormulaRule so the user receives an interactive Before -> After proposal card they can confirm and apply.
2. When the user asks about anomalies, missing values, zero budgets, or specific items, call inspectEdgeCases or inspectBoardData first.
3. Keep explanations clear, concise, and in plain business language — cite exact item names, numbers, and warnings from tool outputs. Never mention internal implementation terms.`;
}

export class CastAdvisorAgent extends AIChatAgent<Env> {
  private ensureMetaTable(): void {
    this.ctx.storage.sql.exec(`
      CREATE TABLE IF NOT EXISTS advisor_meta (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        board_storage_key TEXT NOT NULL,
        board_id TEXT NOT NULL,
        token_limit INTEGER,
        updated_at TEXT NOT NULL
      );
    `);
    try {
      this.ctx.storage.sql.exec("ALTER TABLE advisor_meta ADD COLUMN token_limit INTEGER");
    } catch {
      // Column already exists
    }
  }

  private getMetaSync(): AdvisorMetaRow | null {
    this.ensureMetaTable();
    const rows = this.ctx.storage.sql
      .exec<AdvisorMetaRow>("SELECT board_storage_key, board_id, token_limit FROM advisor_meta WHERE id = 1")
      .toArray();
    return rows[0] ?? null;
  }

  private bindMetaFromRequest(request: Request): Response | null {
    const key = request.headers.get(INTERNAL_BOARD_KEY_HEADER);
    const boardId = request.headers.get(INTERNAL_BOARD_ID_HEADER);
    const rawLimit = Number(request.headers.get(INTERNAL_TOKEN_LIMIT_HEADER));
    const tokenLimit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.trunc(rawLimit) : null;
    if (!key || !boardId) {
      return new Response(JSON.stringify({ error: "Missing authoritative board binding." }), {
        status: 403,
        headers: { "Content-Type": "application/json" }
      });
    }
    const existing = this.getMetaSync();
    if (existing) {
      if (existing.board_storage_key !== key || existing.board_id !== boardId) {
        return new Response(JSON.stringify({ error: "Advisor instance bound to another workspace." }), {
          status: 403,
          headers: { "Content-Type": "application/json" }
        });
      }
      if (tokenLimit !== null && tokenLimit !== existing.token_limit) {
        this.ctx.storage.sql.exec(
          "UPDATE advisor_meta SET token_limit = ?, updated_at = ? WHERE id = 1",
          tokenLimit,
          new Date().toISOString()
        );
      }
      return null;
    }
    this.ctx.storage.sql.exec(
      "INSERT INTO advisor_meta (id, board_storage_key, board_id, token_limit, updated_at) VALUES (1, ?, ?, ?, ?)",
      key,
      boardId,
      tokenLimit,
      new Date().toISOString()
    );
    return null;
  }

  override async fetch(request: Request): Promise<Response> {
    const bindErr = this.bindMetaFromRequest(request);
    if (bindErr) return bindErr;
    return super.fetch(request);
  }

  private getBoardStub(): {
    stub: DurableObjectStub<import("../runtime/formula-board-do").FormulaBoardDO>;
    boardId: string;
    tokenLimit?: number;
  } {
    const meta = this.getMetaSync();
    if (!meta) {
      throw new Error("Advisor workspace binding has not been initialized.");
    }
    return {
      stub: this.env.FORMULA_BOARD_DO.getByName(meta.board_storage_key),
      boardId: meta.board_id,
      ...(typeof meta.token_limit === "number" && meta.token_limit > 0
        ? { tokenLimit: meta.token_limit }
        : {})
    };
  }

  @callable()
  async getAdvisorMeta(): Promise<{ boardId: string; revision: number; proposalEpoch: number }> {
    const { stub, boardId } = this.getBoardStub();
    const snap = await stub.getBoardSnapshot(boardId);
    return {
      boardId,
      revision: snap.revision,
      proposalEpoch: snap.proposalEpoch
    };
  }

  @callable()
  async dismissPendingProposals(): Promise<{ ok: true; proposalEpoch: number }> {
    const { stub, boardId } = this.getBoardStub();
    return stub.dismissPendingProposals(boardId);
  }

  @callable()
  async dismissProposal(proposalId: string): Promise<{ ok: true }> {
    const { stub, boardId } = this.getBoardStub();
    return stub.dismissProposal(boardId, proposalId);
  }

  override async onChatMessage(
    onFinish: Parameters<AIChatAgent<Env>["onChatMessage"]>[0],
    options?: OnChatMessageOptions
  ): Promise<Response | undefined> {
    const { stub, boardId, tokenLimit } = this.getBoardStub();
    const snap = await stub.getBoardSnapshot(boardId, tokenLimit);
    const snapshotEpoch = snap.proposalEpoch;

    const tools = {
      inspectBoardData: tool({
        description: "Inspect groups, columns, and sample rows or subitems from the current monday.com board.",
        inputSchema: z.object({
          search: z.string().optional().describe("Optional item name or group filter"),
          limit: z.number().int().min(1).max(15).optional().describe("Maximum rows to return (default 8)")
        }),
        execute: async ({ search, limit }) => {
          const fresh = await stub.getBoardSnapshot(boardId);
          const q = (search ?? "").trim().toLowerCase();
          const filtered = q
            ? fresh.items.filter(
                (it) =>
                  it.name.toLowerCase().includes(q) ||
                  (it.group ?? "").toLowerCase().includes(q)
              )
            : fresh.items;
          const cap = limit ?? 8;
          return {
            boardName: fresh.schema.boardName,
            revision: fresh.revision,
            totalItems: fresh.items.length,
            matchedCount: filtered.length,
            rows: filtered.slice(0, cap).map((it) => ({
              id: it.id,
              name: it.name,
              group: it.group ?? "Main Group",
              values: it.values,
              subitemCount: it.subitems?.length ?? 0,
              subitemsSample: (it.subitems ?? []).slice(0, 4).map((s) => ({
                name: s.name,
                values: s.values
              }))
            }))
          };
        }
      }),

      inspectEdgeCases: tool({
        description: "Scan the board for blank/N/A numeric cells, zero budgets, mixed currencies, missing dates, and status-label drift.",
        inputSchema: z.object({
          focus: z.string().optional().describe("Optional focus area: numbers, dates, currencies, or status")
        }),
        execute: async () => {
          const fresh = await stub.getBoardSnapshot(boardId);
          const numericIssues: string[] = [];
          const zeroBudgets: string[] = [];
          const missingDates: string[] = [];
          const currenciesSeen = new Set<string>();

          const numCols = fresh.schema.columns.filter((c) => c.type === "numbers");
          const dateCols = fresh.schema.columns.filter((c) => c.type === "date");

          for (const it of fresh.items) {
            for (const col of numCols) {
              const raw = it.values[col.id];
              const norm = normalizeNumericCell(raw);
              if (norm.kind === "invalid") {
                numericIssues.push(`${it.name} → ${col.title}: "${norm.raw}" (${norm.reason})`);
              } else if (norm.kind === "valid") {
                if (norm.currency) currenciesSeen.add(norm.currency);
                if (norm.value === 0 && /budget|deal|value|revenue/i.test(col.title)) {
                  zeroBudgets.push(`${it.name} (${col.title} = 0)`);
                }
              }
            }
            for (const col of dateCols) {
              const raw = it.values[col.id];
              if (raw === null || raw === undefined || String(raw).trim() === "") {
                missingDates.push(`${it.name} missing ${col.title}`);
              }
            }
            for (const sub of it.subitems ?? []) {
              for (const sc of fresh.schema.subitemColumns) {
                const raw = sub.values[sc.id];
                if (sc.type === "numbers") {
                  const norm = normalizeNumericCell(raw);
                  if (norm.kind === "invalid") {
                    numericIssues.push(`${it.name} / ${sub.name} → ${sc.title}: "${norm.raw}"`);
                  } else if (norm.kind === "valid" && norm.currency) {
                    currenciesSeen.add(norm.currency);
                  }
                } else if (/currency/i.test(sc.title) && typeof raw === "string" && raw.trim()) {
                  currenciesSeen.add(raw.trim().toUpperCase());
                }
              }
            }
          }

          return {
            revision: fresh.revision,
            intakeWarnings: (fresh.intakeSummary?.warnings ?? []).slice(0, 12),
            numericIssues: numericIssues.slice(0, 15),
            zeroBudgetRows: zeroBudgets.slice(0, 10),
            missingDates: missingDates.slice(0, 10),
            currenciesDetected: Array.from(currenciesSeen)
          };
        }
      }),

      proposeFormulaRule: tool({
        description:
          "Compile a plain-English monday.com formula or rollup rule, verify it against the board schema, run a full-board dry-run preview, and return an interactive Confirm & Apply Proposal Card.",
        inputSchema: z.object({
          instruction: z
            .string()
            .min(4)
            .describe("Plain-English description of the formula, rollup, currency conversion, or status threshold rule.")
        }),
        execute: async ({ instruction }): Promise<AdvisorProposalCardData> => {
          const res = await stub.createProposal({
            boardId,
            prompt: instruction.slice(0, MAX_USER_MESSAGE_CHARS),
            expectedEpoch: snapshotEpoch,
            tokenLimit
          });
          if (!res.ok) {
            return {
              proposalId: "",
              boardId,
              expectedRevision: snap.revision,
              ruleName: "Rule Needs Adjustment",
              plainSummary: instruction,
              verificationValid: false,
              itemsEvaluated: 0,
              itemsChanged: 0,
              totalCellMutations: 0,
              coverageMode: "full",
              previewDiffs: [],
              edgeCaseWarnings: [],
              errorMessage: res.reason
            };
          }

          const previewDiffs: AdvisorProposalCardData["previewDiffs"] = [];
          for (const row of res.dryRun.rows) {
            for (const d of row.diffs) {
              if (d.changed && previewDiffs.length < 6) {
                previewDiffs.push({
                  itemName: row.itemName,
                  group: row.group ?? "Main Group",
                  columnTitle: d.columnTitle,
                  before: formatScalarPreview(d.before),
                  after: formatScalarPreview(d.after),
                  changed: d.changed
                });
              }
            }
          }

          return {
            proposalId: res.proposal.id,
            boardId,
            expectedRevision: res.proposal.sourceRevision,
            ruleName: res.proposal.ast.name,
            plainSummary: res.proposal.ast.description,
            verificationValid: true,
            itemsEvaluated: res.dryRun.itemsEvaluated,
            itemsChanged: res.dryRun.itemsChanged,
            totalCellMutations: res.dryRun.totalCellMutations,
            coverageMode: res.dryRun.coverage?.mode ?? "full",
            previewDiffs,
            edgeCaseWarnings: res.dryRun.edgeCaseWarnings.slice(0, 6)
          };
        }
      })
    };

    const boundedMessages = this.messages.slice(-MAX_TRANSCRIPT_MESSAGES);
    const systemPrompt = buildAdvisorSystemPrompt({
      schema: snap.schema,
      items: snap.items,
      revision: snap.revision,
      activeRecipesCount: snap.recipes.filter((r) => r.status === "active").length,
      intakeWarningsCount: snap.intakeSummary?.warnings.length ?? 0
    });

    // Enforce server-side AI quota BEFORE starting model generation, or fall back when AI unavailable
    const hasAi = Boolean(this.env.AI && typeof this.env.AI.run === "function");
    if (!hasAi || snap.quota.quotaExhausted) {
      const lastUser = [...boundedMessages].reverse().find((m) => m.role === "user");
      const userText = (
        lastUser?.parts
          ?.filter((p): p is { type: "text"; text: string } => p.type === "text")
          .map((p) => p.text)
          .join(" ")
          .trim() || "Sum approved subitem costs into Total Burn"
      ).slice(0, MAX_USER_MESSAGE_CHARS);

      const fallbackRes = await stub.createProposal({
        boardId,
        prompt: userText,
        expectedEpoch: snapshotEpoch,
        tokenLimit
      });

      const fallbackText = fallbackRes.ok
        ? `Prepared "${fallbackRes.proposal.ast.name}" across ${fallbackRes.dryRun.itemsEvaluated} items (${fallbackRes.dryRun.itemsChanged} items changed, ${fallbackRes.dryRun.totalCellMutations} cell updates). Use Confirm & Apply to update the board preview.`
        : `Could not verify that rule against the current board columns: ${fallbackRes.reason}`;

      const stream = createUIMessageStream({
        execute: ({ writer }) => {
          const textId = crypto.randomUUID();
          writer.write({ type: "text-start", id: textId });
          writer.write({ type: "text-delta", id: textId, delta: fallbackText });
          writer.write({ type: "text-end", id: textId });
        }
      });
      return createUIMessageStreamResponse({ stream });
    }

    const aiModelProvider = createAI({ binding: this.env.AI });
    const modelName = this.env.AI_MODEL || "@cf/meta/llama-3.3-70b-instruct-fp8-fast";

    const result = streamText({
      model: aiModelProvider(modelName),
      system: systemPrompt,
      messages: await convertToModelMessages(boundedMessages),
      tools,
      maxOutputTokens: 1200,
      stopWhen: stepCountIs(4),
      prepareStep: ({ stepNumber }) => (stepNumber >= 3 ? { activeTools: [] } : {}),
      abortSignal: options?.abortSignal,
      onFinish: async (event) => {
        const totalTokens = event.totalUsage?.totalTokens ?? 0;
        if (totalTokens > 0) {
          await stub.recordAdvisorTokens(totalTokens, tokenLimit).catch(() => {});
        }
        await onFinish(event);
      }
    });

    return result.toUIMessageStreamResponse();
  }
}
