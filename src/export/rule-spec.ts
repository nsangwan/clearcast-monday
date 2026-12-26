import { MAX_EXPORT_BYTES, type ImmutableVerifiedResult } from "./types";

/**
 * Generates a versioned, portable ClearCast Rule Specification JSON directly
 * from an immutable VerifiedResultRecord. Emits executable monday.com GraphQL
 * mutation previews ONLY when identityProvenance === "native_monday_ids".
 */
export function buildRuleSpecJson(result: ImmutableVerifiedResult): string {
  const nativeIds = result.provenance === "native_monday_ids";
  const graphqlPreviews = nativeIds
    ? result.rows
        .filter((r) => r.changed && r.mondayGraphqlPreview)
        .map((r) => ({
          itemId: r.itemId,
          itemName: r.itemName,
          mutation: r.mondayGraphqlPreview
        }))
    : null;

  const payload = {
    specVersion: "clearcast-rule-spec/2.0",
    exportedAt: new Date().toISOString(),
    resultId: result.id,
    boardId: result.boardId,
    boardName: result.boardName,
    boardRevision: result.revision,
    referenceDate: result.referenceDate,
    identityProvenance: result.provenance,
    coverage: result.coverage,
    recipe: {
      name: result.recipeName,
      prompt: result.prompt,
      ast: result.ast
    },
    schemaBindings: {
      parentColumns: result.schema.columns.map((c) => ({
        id: c.id,
        title: c.title,
        type: c.type,
        ...(c.labels ? { labels: c.labels } : {})
      })),
      subitemColumns: result.schema.subitemColumns.map((c) => ({
        id: c.id,
        title: c.title,
        type: c.type
      })),
      connectedBoardColumns: result.schema.connectedBoardColumns.map((c) => ({
        id: c.id,
        title: c.title,
        type: c.type
      }))
    },
    summary: {
      itemsEvaluated: result.itemsEvaluated,
      itemsChanged: result.itemsChanged,
      totalCellMutations: result.totalCellMutations,
      edgeCaseWarnings: result.edgeCaseWarnings
    },
    mondayGraphqlPreviews: graphqlPreviews,
    ...(nativeIds
      ? {}
      : {
          mondayGraphqlPreviewsNote:
            "GraphQL mutation previews are omitted because this board was imported with synthetic or name-matched keys rather than verified native monday.com IDs."
        })
  };

  const json = JSON.stringify(payload, null, 2);
  if (new TextEncoder().encode(json).byteLength > MAX_EXPORT_BYTES) {
    throw new Error("Generated Rule Spec JSON exceeds the 8 MB export size budget.");
  }
  return json;
}
