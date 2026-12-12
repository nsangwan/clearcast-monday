import mondaySdk from "monday-sdk-js";
import type {
  BoardSchema,
  MondayBoardItem,
  MondayColumnSchema,
  MondayColumnType
} from "../ast/types";

export interface RawMondayGraphqlColumn {
  id: string;
  title: string;
  type: string;
  settings_str?: string;
}

export interface RawMondayGraphqlItem {
  id: string;
  name: string;
  column_values?: Array<{
    id: string;
    text?: string | null;
    value?: string | null;
  }>;
  subitems?: Array<{
    id: string;
    name: string;
    column_values?: Array<{
      id: string;
      text?: string | null;
      value?: string | null;
    }>;
  }>;
}

export function createMondayClientInstance() {
  return mondaySdk();
}

function mapMondayApiType(rawType: string): MondayColumnType {
  const norm = rawType.toLowerCase();
  if (norm === "numeric" || norm === "numbers") return "numbers";
  if (norm === "color" || norm === "status") return "status";
  if (norm === "date") return "date";
  if (norm === "subtasks") return "subtasks";
  if (norm === "board_relation" || norm === "board-relation") return "board_relation";
  return "text";
}

function parseStatusLabelsFromSettings(settingsStr?: string): string[] | undefined {
  if (!settingsStr) {
    return undefined;
  }
  try {
    const parsed = JSON.parse(settingsStr) as { labels?: Record<string, string> };
    if (parsed && parsed.labels && typeof parsed.labels === "object") {
      const labels = Object.values(parsed.labels)
        .map((l) => String(l).trim())
        .filter(Boolean);
      return labels.length > 0 ? labels : undefined;
    }
  } catch {
    // Ignore malformed settings_str
  }
  return undefined;
}

/**
 * Normalizes a monday.com GraphQL board query response into ClearCast's typed BoardSchema
 * and MondayBoardItem[] for deterministic dry-run and AST compilation.
 */
export function normalizeMondayGraphqlBoard(args: {
  boardId: string;
  boardName: string;
  columns: RawMondayGraphqlColumn[];
  subitemColumns?: RawMondayGraphqlColumn[];
  connectedBoardColumns?: RawMondayGraphqlColumn[];
  items?: RawMondayGraphqlItem[];
}): { schema: BoardSchema; items: MondayBoardItem[] } {
  const mapCol = (c: RawMondayGraphqlColumn): MondayColumnSchema => ({
    id: c.id,
    title: c.title,
    type: mapMondayApiType(c.type),
    labels: parseStatusLabelsFromSettings(c.settings_str)
  });

  const parentCols = args.columns.map(mapCol);
  const subCols = (args.subitemColumns ?? []).map(mapCol);
  const connCols = (args.connectedBoardColumns ?? []).map(mapCol);

  const parentTypeMap = new Map(parentCols.map((c) => [c.id, c.type]));
  const subTypeMap = new Map(subCols.map((c) => [c.id, c.type]));

  const parseCell = (
    colType: MondayColumnType | undefined,
    text?: string | null
  ): string | number | null => {
    const trimmed = (text ?? "").trim();
    if (!trimmed) return null;
    if (colType === "numbers") {
      const n = Number(trimmed.replace(/[$,%\s]/g, ""));
      return Number.isFinite(n) ? n : 0;
    }
    return trimmed;
  };

  const items: MondayBoardItem[] = (args.items ?? []).map((rawItem) => {
    const values: Record<string, string | number | boolean | null> = {};
    for (const cv of rawItem.column_values ?? []) {
      values[cv.id] = parseCell(parentTypeMap.get(cv.id), cv.text);
    }
    const subitems = (rawItem.subitems ?? []).map((sub) => {
      const subVals: Record<string, string | number | boolean | null> = {};
      for (const scv of sub.column_values ?? []) {
        subVals[scv.id] = parseCell(subTypeMap.get(scv.id), scv.text);
      }
      return {
        id: sub.id,
        name: sub.name,
        values: subVals
      };
    });

    return {
      id: rawItem.id,
      name: rawItem.name,
      values,
      subitems,
      connectedItems: []
    };
  });

  return {
    schema: {
      boardId: args.boardId,
      boardName: args.boardName,
      columns: parentCols,
      subitemColumns: subCols,
      connectedBoardColumns: connCols
    },
    items
  };
}
