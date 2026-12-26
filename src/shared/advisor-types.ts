export interface AdvisorProposalCardData {
  proposalId: string;
  boardId: string;
  expectedRevision: number;
  ruleName: string;
  plainSummary: string;
  verificationValid: boolean;
  itemsEvaluated: number;
  itemsChanged: number;
  totalCellMutations: number;
  coverageMode: "sample" | "full";
  previewDiffs: Array<{
    itemName: string;
    group: string;
    columnTitle: string;
    before: string;
    after: string;
    changed: boolean;
  }>;
  edgeCaseWarnings: string[];
  errorMessage?: string;
}
