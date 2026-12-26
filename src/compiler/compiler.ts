import type {
  BoardSchema,
  ClearCastRecipeAst,
  IdentityProvenance,
  MondayBoardItem
} from "../ast/types";
import {
  buildEmptyDryRunReport,
  runBoardDryRun,
  type DryRunReport
} from "./dry-run";
import { compileNaturalLanguagePattern } from "./pattern-compiler";
import {
  attemptDeterministicAstRepair,
  verifyRecipeAst,
  type VerificationDiagnostic,
  type VerificationResult
} from "./verifier";

export const MAX_HIDDEN_VERIFIER_TURNS = 3;
export const WORKERS_AI_TURN_TIMEOUT_MS = 3500;
export const WORKERS_AI_TOTAL_BUDGET_MS = 4500;

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<T>((_, reject) => {
        timer = setTimeout(() => reject(new Error(`${label} timed out after ${timeoutMs}ms`)), timeoutMs);
      })
    ]);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

export interface AiTextGenerator {
  generateJsonAst(args: {
    systemPrompt: string;
    userPrompt: string;
    turn: number;
  }): Promise<{ rawText: string; tokensUsed: number }>;
}

export interface VerifierTurnTrace {
  turn: number;
  source: "workers_ai" | "deterministic_repair" | "pattern_compiler";
  valid: boolean;
  diagnostics: VerificationDiagnostic[];
  repairsApplied: string[];
  tokensUsed: number;
}

export interface CompileRecipeRequest {
  prompt: string;
  schema: BoardSchema;
  items: MondayBoardItem[];
  previousAst?: ClearCastRecipeAst;
  aiGenerator?: AiTextGenerator | null;
  maxDryRunItems?: number;
  coverageMode?: "sample" | "full";
  boardRevision?: number;
  identityProvenance?: IdentityProvenance;
  existingActiveRecipes?: ClearCastRecipeAst[];
}

export interface CompileRecipeResponse {
  compiledAst: ClearCastRecipeAst;
  verification: VerificationResult;
  dryRun: DryRunReport;
  compilerEngine: "workers_ai_verified" | "pattern_compiler_verified";
  verifierTurns: VerifierTurnTrace[];
  totalTokensUsed: number;
}

function buildCompilerSystemPrompt(schema: BoardSchema): string {
  const parentCols = schema.columns.map((c) => ({
    id: c.id,
    title: c.title,
    type: c.type,
    labels: c.labels
  }));
  const subCols = schema.subitemColumns.map((c) => ({
    id: c.id,
    title: c.title,
    type: c.type,
    labels: c.labels
  }));
  const connCols = schema.connectedBoardColumns.map((c) => ({
    id: c.id,
    title: c.title,
    type: c.type,
    labels: c.labels
  }));

  return `You are the ClearCast 2027 Deterministic AST Compiler for monday.com.
Output ONLY a valid JSON object matching ClearCastRecipeAst (no markdown fences, no commentary).
NEVER output JavaScript or Excel strings.

Board Schema "${schema.boardName}" (ID: ${schema.boardId}):
Parent Columns: ${JSON.stringify(parentCols)}
Subitem Columns: ${JSON.stringify(subCols)}
Connected Board Columns: ${JSON.stringify(connCols)}

ClearCastRecipeAst JSON schema:
{
  "version": "1.0",
  "name": "Short descriptive title",
  "description": "What the recipe computes and mutates",
  "triggerSources": ["item", "subitem"],
  "actions": [
    {
      "kind": "SET_COLUMN",
      "targetColumnId": "<parent column id>",
      "expression": <AstExpr>
    },
    {
      "kind": "IF_ELSE",
      "condition": <AstExpr>,
      "thenActions": [ ... ],
      "elseActions": [ ... ]
    }
  ]
}

Allowed AstExpr ops:
- {"op":"LITERAL","value": 123 | "text" | true | null}
- {"op":"COLUMN_REF","columnId":"<parent column id>"}
- {"op":"ITEM_NAME"}
- {"op":"ADD"|"SUB"|"MUL","left":AstExpr,"right":AstExpr}
- {"op":"DIV","numerator":AstExpr,"denominator":AstExpr,"onDivideByZero":0}
- {"op":"PCT","part":AstExpr,"whole":AstExpr,"onDivideByZero":0}
- {"op":"ROUND","value":AstExpr,"decimals":2}
- {"op":"MIN"|"MAX","args":[AstExpr,...]}
- {"op":"CLAMP","value":AstExpr,"min":AstExpr,"max":AstExpr}
- {"op":"CMP","comparator":"EQ"|"NEQ"|"GT"|"GTE"|"LT"|"LTE"|"CONTAINS"|"IN","left":AstExpr,"right":AstExpr}
- {"op":"LOGIC","operator":"AND"|"OR","args":[AstExpr,...]}
- {"op":"NOT"|"IS_EMPTY","arg":AstExpr}
- {"op":"SUM_WHERE"|"AVG_WHERE","source":"subitems"|"connected_items","targetColumnId":"<child col id>","where":{"kind":"CMP","columnId":"<child col id>","comparator":"EQ","value":"Approved"},"currencyConversion":{"currencyColumnId":"<child currency col id>","rates":{"USD":1,"EUR":1.08},"defaultRate":1}}
- {"op":"COUNT_WHERE","source":"subitems"|"connected_items","where":...}
- {"op":"ANY_WHERE"|"ALL_WHERE","source":"subitems"|"connected_items","where":...,"requireNonEmpty":true}
- {"op":"BUSINESS_DAYS_BETWEEN","startDate":AstExpr,"endDate":AstExpr}
- {"op":"ADD_BUSINESS_DAYS","startDate":AstExpr,"days":AstExpr}
- {"op":"DAYS_UNTIL","targetDate":AstExpr,"businessDaysOnly":true}
- {"op":"FORMAT_ISO_DATE","value":AstExpr}
- {"op":"CONCAT"|"COALESCE","args":[AstExpr,...]}
- {"op":"TRIM"|"UPPER"|"LOWER","value":AstExpr}
- {"op":"REGEX_EXTRACT","value":AstExpr,"pattern":"^[A-Za-z0-9]+","fallback":""}
- {"op":"IF","condition":AstExpr,"thenExpr":AstExpr,"elseExpr":AstExpr}

Rules:
1. Reference exact column IDs from the schema (never titles).
2. Status column writes MUST emit exact labels from that column's "labels" array.
3. Every DIV and PCT node MUST include numeric "onDivideByZero": 0.`;
}

export function extractJsonObjectFromText(raw: string): ClearCastRecipeAst | null {
  const trimmed = raw.trim();
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) {
    return null;
  }
  try {
    const parsed = JSON.parse(trimmed.slice(start, end + 1)) as ClearCastRecipeAst;
    if (parsed && typeof parsed === "object" && Array.isArray(parsed.actions)) {
      return {
        ...parsed,
        version: "1.0",
        name: parsed.name || "Compiled ClearCast Formula",
        description: parsed.description || "Compiled monday.com recipe",
        triggerSources: Array.isArray(parsed.triggerSources)
          ? parsed.triggerSources
          : ["item"]
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function createWorkersAiGenerator(
  aiBinding: Ai | undefined,
  modelName: string = "@cf/meta/llama-3.3-70b-instruct-fp8-fast"
): AiTextGenerator | null {
  if (!aiBinding || typeof aiBinding.run !== "function") {
    return null;
  }
  return {
    async generateJsonAst({ systemPrompt, userPrompt }) {
      const result = (await aiBinding.run(
        modelName as Parameters<Ai["run"]>[0],
        {
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt }
          ],
          temperature: 0.1,
          max_tokens: 1400
        } as Parameters<Ai["run"]>[1]
      )) as {
        response?: string;
        usage?: { total_tokens?: number };
      };
      const rawText =
        typeof result?.response === "string"
          ? result.response
          : JSON.stringify(result ?? {});
      const estimatedTokens =
        result?.usage?.total_tokens ??
        Math.ceil((systemPrompt.length + userPrompt.length + rawText.length) / 4);
      return {
        rawText,
        tokensUsed: estimatedTokens
      };
    }
  };
}

/**
 * Compiles plain English (or steering chat refinement) into a verified ClearCastRecipeAst,
 * performing up to 3 hidden verifier self-repair turns and executing a 10-item deterministic dry-run.
 */
export async function compileAndVerifyRecipe(
  req: CompileRecipeRequest
): Promise<CompileRecipeResponse> {
  const verifierTurns: VerifierTurnTrace[] = [];
  let totalTokensUsed = 0;
  let verifiedAst: ClearCastRecipeAst | null = null;
  let finalVerification: VerificationResult | null = null;
  let compilerEngine: "workers_ai_verified" | "pattern_compiler_verified" =
    "pattern_compiler_verified";

  if (req.aiGenerator) {
    const systemPrompt = buildCompilerSystemPrompt(req.schema);
    const aiDeadline = Date.now() + WORKERS_AI_TOTAL_BUDGET_MS;
    let feedbackContext = req.previousAst
      ? `Existing AST to refine:\n${JSON.stringify(req.previousAst)}\n\nUser steering request: ${req.prompt}`
      : `User automation request: ${req.prompt}`;

    for (let turn = 1; turn <= MAX_HIDDEN_VERIFIER_TURNS; turn++) {
      const remainingMs = aiDeadline - Date.now();
      if (remainingMs <= 0) {
        break;
      }
      try {
        const aiOut = await withTimeout(
          req.aiGenerator.generateJsonAst({
            systemPrompt,
            userPrompt: feedbackContext,
            turn
          }),
          Math.min(WORKERS_AI_TURN_TIMEOUT_MS, remainingMs),
          `Workers AI compile turn ${turn}`
        );
        totalTokensUsed += aiOut.tokensUsed;

        const candidate = extractJsonObjectFromText(aiOut.rawText);
        if (!candidate) {
          const parseDiag: VerificationDiagnostic = {
            code: "UNKNOWN_OPERATOR",
            severity: "error",
            path: "root",
            message: "AI output did not contain a valid ClearCastRecipeAst JSON object."
          };
          verifierTurns.push({
            turn,
            source: "workers_ai",
            valid: false,
            diagnostics: [parseDiag],
            repairsApplied: [],
            tokensUsed: aiOut.tokensUsed
          });
          feedbackContext = `Your previous response was not valid JSON matching ClearCastRecipeAst. Return ONLY valid JSON for: ${req.prompt}`;
          continue;
        }

        const directCheck = verifyRecipeAst(candidate, req.schema, req.existingActiveRecipes);
        if (directCheck.valid) {
          verifierTurns.push({
            turn,
            source: "workers_ai",
            valid: true,
            diagnostics: directCheck.diagnostics,
            repairsApplied: [],
            tokensUsed: aiOut.tokensUsed
          });
          verifiedAst = candidate;
          finalVerification = directCheck;
          compilerEngine = "workers_ai_verified";
          break;
        }

        // Record the initial error diagnostics on this turn before continuing LLM self-repair,
        // or apply deterministic repair on the final allowed turn if LLM still struggled.
        if (turn < MAX_HIDDEN_VERIFIER_TURNS) {
          verifierTurns.push({
            turn,
            source: "workers_ai",
            valid: false,
            diagnostics: directCheck.diagnostics,
            repairsApplied: [],
            tokensUsed: aiOut.tokensUsed
          });
          const errorLines = directCheck.diagnostics
            .map((d) => `- [${d.code}] at ${d.path}: ${d.message}`)
            .join("\n");
          feedbackContext = `Your previous AST failed static verification:\n${errorLines}\n\nPrevious AST:\n${JSON.stringify(candidate)}\n\nFix all errors and output ONLY the corrected ClearCastRecipeAst JSON for: ${req.prompt}`;
        } else {
          // Final turn: run deterministic AST auto-repairer on the LLM candidate!
          const { repairedAst, repairsApplied } = attemptDeterministicAstRepair(
            candidate,
            req.schema
          );
          const repairedCheck = verifyRecipeAst(repairedAst, req.schema, req.existingActiveRecipes);
          verifierTurns.push({
            turn,
            source: "deterministic_repair",
            valid: repairedCheck.valid,
            diagnostics: repairedCheck.diagnostics,
            repairsApplied,
            tokensUsed: aiOut.tokensUsed
          });
          if (repairedCheck.valid) {
            verifiedAst = repairedAst;
            finalVerification = repairedCheck;
            compilerEngine = "workers_ai_verified";
          }
        }
      } catch {
        // Workers AI unavailable in offline/test environment or transient error — fall back cleanly
        break;
      }
    }
  }

  if (!verifiedAst || !finalVerification) {
    const patternAst = compileNaturalLanguagePattern(
      req.prompt,
      req.schema,
      req.previousAst
    );
    const patternCheck = verifyRecipeAst(
      patternAst,
      req.schema,
      req.existingActiveRecipes
    );
    verifierTurns.push({
      turn: verifierTurns.length + 1,
      source: "pattern_compiler",
      valid: patternCheck.valid,
      diagnostics: patternCheck.diagnostics,
      repairsApplied: [],
      tokensUsed: 0
    });
    verifiedAst = patternAst;
    finalVerification = patternCheck;
    compilerEngine = "pattern_compiler_verified";
  }

  // Strict pre-execution validity gate: invalid ASTs NEVER execute against board rows.
  const dryRun = finalVerification.valid
    ? runBoardDryRun(verifiedAst, req.schema, req.items, {
        maxItems: req.maxDryRunItems ?? 10,
        mode: req.coverageMode ?? (req.maxDryRunItems && req.maxDryRunItems > 10 ? "full" : "sample"),
        revision: req.boardRevision ?? 1,
        identityProvenance: req.identityProvenance ?? "native_monday_ids"
      })
    : buildEmptyDryRunReport(req.schema, req.items.length, req.boardRevision ?? 1);

  return {
    compiledAst: verifiedAst,
    verification: finalVerification,
    dryRun,
    compilerEngine,
    verifierTurns,
    totalTokensUsed
  };
}
