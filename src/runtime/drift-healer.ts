import type { BoardSchema, ClearCastRecipeAst } from "../ast/types";
import {
  createWorkersAiGenerator,
  extractJsonObjectFromText,
  type AiTextGenerator
} from "../compiler/compiler";
import {
  attemptDeterministicAstRepair,
  verifyRecipeAst,
  type VerificationDiagnostic
} from "../compiler/verifier";

export interface ColumnRemapDiffEntry {
  brokenColumnId: string;
  proposedColumnId: string;
  proposedColumnTitle: string;
  reason: string;
}

export interface DriftHealProposal {
  healed: boolean;
  proposedAst: ClearCastRecipeAst;
  remapDiff: ColumnRemapDiffEntry[];
  repairsSummary: string[];
  tokensUsed: number;
  alertMessage: string;
}

function extractBrokenColumns(diagnostics: VerificationDiagnostic[]): string[] {
  const broken = new Set<string>();
  for (const d of diagnostics) {
    if (
      (d.code === "MISSING_COLUMN" ||
        d.code === "MISSING_CHILD_COLUMN" ||
        d.code === "INVALID_STATUS_LABEL") &&
      d.actual
    ) {
      broken.add(d.actual);
    }
  }
  return Array.from(broken);
}

/**
 * Proposes a verified self-healing AST remap when a board admin renames, replaces,
 * or re-labels a monday.com column referenced by an active ClearCast recipe.
 * Invokes Workers AI at most ONCE (if available and within quota) and falls back
 * to deterministic semantic column-type+title remapping.
 */
export async function proposeSelfHealingDriftRemap(args: {
  recipeName: string;
  brokenAst: ClearCastRecipeAst;
  updatedSchema: BoardSchema;
  initialDiagnostics: VerificationDiagnostic[];
  aiBinding?: Ai;
  aiGeneratorOverride?: AiTextGenerator | null;
  allowAiCall: boolean;
  modelName?: string;
}): Promise<DriftHealProposal> {
  const brokenColumns = extractBrokenColumns(args.initialDiagnostics);
  let tokensUsed = 0;
  let candidateAst: ClearCastRecipeAst | null = null;
  let repairsSummary: string[] = [];

  const generator =
    args.aiGeneratorOverride !== undefined
      ? args.aiGeneratorOverride
      : args.allowAiCall
        ? createWorkersAiGenerator(args.aiBinding, args.modelName)
        : null;

  if (generator && args.allowAiCall) {
    try {
      const systemPrompt = `You are ClearCast Self-Healing Schema Drift Remapper for monday.com.
A board admin renamed or replaced one or more columns, breaking an active recipe AST.
Remap the broken column IDs or status labels to the closest matching columns in the updated BoardSchema.
Return ONLY the updated ClearCastRecipeAst JSON object.`;
      const userPrompt = `Updated Board Schema:\n${JSON.stringify({
        columns: args.updatedSchema.columns,
        subitemColumns: args.updatedSchema.subitemColumns,
        connectedBoardColumns: args.updatedSchema.connectedBoardColumns
      })}\n\nBroken Diagnostics:\n${JSON.stringify(args.initialDiagnostics)}\n\nBroken Recipe AST:\n${JSON.stringify(args.brokenAst)}`;

      const aiRes = await generator.generateJsonAst({
        systemPrompt,
        userPrompt,
        turn: 1
      });
      tokensUsed += aiRes.tokensUsed;
      const parsed = extractJsonObjectFromText(aiRes.rawText);
      if (parsed) {
        const check = verifyRecipeAst(parsed, args.updatedSchema);
        if (check.valid) {
          candidateAst = parsed;
          repairsSummary.push("Workers AI proposed verified column remap for drifted schema.");
        }
      }
    } catch {
      // Fall back cleanly to deterministic remapper
    }
  }

  if (!candidateAst) {
    const det = attemptDeterministicAstRepair(args.brokenAst, args.updatedSchema);
    candidateAst = det.repairedAst;
    repairsSummary = det.repairsApplied;
  }

  const finalCheck = verifyRecipeAst(candidateAst, args.updatedSchema);

  // Build structured remap diff comparing broken column IDs to newly referenced columns
  const oldCheck = verifyRecipeAst(args.brokenAst, args.updatedSchema);
  const oldRefs = new Set([
    ...oldCheck.referencedParentColumns,
    ...oldCheck.referencedSubitemColumns,
    ...oldCheck.referencedConnectedColumns,
    ...oldCheck.mutatedColumns
  ]);
  const newRefs = [
    ...finalCheck.referencedParentColumns,
    ...finalCheck.referencedSubitemColumns,
    ...finalCheck.referencedConnectedColumns,
    ...finalCheck.mutatedColumns
  ];

  const allCols = [
    ...args.updatedSchema.columns,
    ...args.updatedSchema.subitemColumns,
    ...args.updatedSchema.connectedBoardColumns
  ];
  const newlyAddedCols = Array.from(new Set(newRefs)).filter((id) => !oldRefs.has(id));

  const remapDiff: ColumnRemapDiffEntry[] = brokenColumns.map((brokenId, idx) => {
    const mappedId = newlyAddedCols[idx] ?? newlyAddedCols[0] ?? brokenId;
    const colMeta = allCols.find((c) => c.id === mappedId);
    return {
      brokenColumnId: brokenId,
      proposedColumnId: mappedId,
      proposedColumnTitle: colMeta?.title ?? mappedId,
      reason:
        repairsSummary[idx] ??
        `Matched drifted reference "${brokenId}" to "${colMeta?.title ?? mappedId}" (${colMeta?.type ?? "column"}).`
    };
  });

  const alertMessage = finalCheck.valid
    ? `Schema drift detected on recipe "${args.recipeName}": missing column reference (${brokenColumns.join(", ")}). ClearCast paused mutations to protect board data and verified a 1-click remap (${remapDiff.map((d) => `${d.brokenColumnId} → ${d.proposedColumnId}`).join(", ")}).`
    : `Schema drift detected on recipe "${args.recipeName}": missing column (${brokenColumns.join(", ")}). ClearCast paused mutations; add a replacement column or review the recipe.`;

  return {
    healed: finalCheck.valid,
    proposedAst: candidateAst,
    remapDiff,
    repairsSummary,
    tokensUsed,
    alertMessage
  };
}
