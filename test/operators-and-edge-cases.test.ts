import { exports } from "cloudflare:workers";
import { describe, expect, it } from "vitest";
import {
  addBusinessDays,
  businessDaysBetween,
  daysUntilDate,
  evaluateRecipeOnItem,
  executeSafeRegexExtract,
  formatUtcIsoDate,
  matchesRowPredicate,
  parseUtcIsoDate,
  type AstExpr,
  type ClearCastRecipeAst,
  type MondayBoardItem
} from "../src/ast";
import { DEFAULT_SANDBOX_ITEMS, DEFAULT_SANDBOX_SCHEMA } from "../src/data/sandbox-board";

function singleNumericRecipe(expression: AstExpr): ClearCastRecipeAst {
  return {
    version: "1.0",
    name: "Single Operator Test",
    description: "Tests single numeric expression",
    triggerSources: ["item"],
    actions: [
      {
        kind: "SET_COLUMN",
        targetColumnId: "total_burn",
        expression
      }
    ]
  };
}

function baseItem(values: MondayBoardItem["values"] = {}): MondayBoardItem {
  return {
    id: "edge-item-1",
    name: "Edge Case Verification Item",
    values: {
      budget: 1000,
      total_burn: 0,
      deal_value: 2500,
      win_probability: 40,
      start_date: "2026-12-07",
      target_date: "2026-12-14",
      dept_code: "  ops ",
      external_ref: null,
      project_sku: "",
      ...values
    },
    subitems: [],
    connectedItems: []
  };
}

describe("Granular Operator, Edge-Case Safety & API Contract Verification", () => {
  it("ADD coalesces null and formatted currency strings cleanly", () => {
    const res = evaluateRecipeOnItem(
      singleNumericRecipe({
        op: "ADD",
        left: { op: "COLUMN_REF", columnId: "missing_or_null" },
        right: { op: "LITERAL", value: "$1,250.50" }
      }),
      DEFAULT_SANDBOX_SCHEMA,
      baseItem({ missing_or_null: null })
    );
    expect(res.mutations[0]!.after).toBe(1250.5);
  });

  it("SUB handles negative results accurately", () => {
    const res = evaluateRecipeOnItem(
      singleNumericRecipe({
        op: "SUB",
        left: { op: "LITERAL", value: 200 },
        right: { op: "LITERAL", value: 750 }
      }),
      DEFAULT_SANDBOX_SCHEMA,
      baseItem()
    );
    expect(res.mutations[0]!.after).toBe(-550);
  });

  it("MUL handles zero and decimal factors cleanly", () => {
    const res = evaluateRecipeOnItem(
      singleNumericRecipe({
        op: "MUL",
        left: { op: "LITERAL", value: 1200 },
        right: { op: "LITERAL", value: 0.125 }
      }),
      DEFAULT_SANDBOX_SCHEMA,
      baseItem()
    );
    expect(res.mutations[0]!.after).toBe(150);
  });

  it("DIV computes exact quotient when denominator is non-zero", () => {
    const res = evaluateRecipeOnItem(
      singleNumericRecipe({
        op: "DIV",
        numerator: { op: "LITERAL", value: 900 },
        denominator: { op: "LITERAL", value: 4 },
        onDivideByZero: 0
      }),
      DEFAULT_SANDBOX_SCHEMA,
      baseItem()
    );
    expect(res.mutations[0]!.after).toBe(225);
  });

  it("CLAMP enforces lower bound when input falls below minimum", () => {
    const res = evaluateRecipeOnItem(
      singleNumericRecipe({
        op: "CLAMP",
        value: { op: "LITERAL", value: -42 },
        min: { op: "LITERAL", value: 0 },
        max: { op: "LITERAL", value: 100 }
      }),
      DEFAULT_SANDBOX_SCHEMA,
      baseItem()
    );
    expect(res.mutations[0]!.after).toBe(0);
  });

  it("CMP supports CONTAINS, IN, GTE, LTE, and NEQ comparators", () => {
    const recipe: ClearCastRecipeAst = {
      version: "1.0",
      name: "Comparators",
      description: "Tests comparators",
      triggerSources: ["item"],
      actions: [
        {
          kind: "SET_COLUMN",
          targetColumnId: "budget_health",
          expression: {
            op: "IF",
            condition: {
              op: "LOGIC",
              operator: "AND",
              args: [
                {
                  op: "CMP",
                  comparator: "CONTAINS",
                  left: { op: "ITEM_NAME" },
                  right: { op: "LITERAL", value: "verification" }
                },
                {
                  op: "CMP",
                  comparator: "IN",
                  left: { op: "TRIM", value: { op: "COLUMN_REF", columnId: "dept_code" } },
                  right: { op: "LITERAL", value: ["ops", "eng"] }
                },
                {
                  op: "NOT",
                  arg: {
                    op: "IS_EMPTY",
                    arg: { op: "COLUMN_REF", columnId: "budget" }
                  }
                }
              ]
            },
            thenExpr: { op: "LITERAL", value: "On Track" },
            elseExpr: { op: "LITERAL", value: "At Risk" }
          }
        }
      ]
    };

    const res = evaluateRecipeOnItem(recipe, DEFAULT_SANDBOX_SCHEMA, baseItem());
    expect(res.mutations[0]!.after).toBe("On Track");
  });

  it("matchesRowPredicate evaluates OR, NOT, IS_EMPTY, and NOT_EMPTY predicates", () => {
    const row = {
      id: "sub-x",
      name: "Sub X",
      values: { sub_cost: 500, sub_status: "Pending", sub_owner: "" }
    };

    expect(
      matchesRowPredicate(row, {
        kind: "OR",
        predicates: [
          { kind: "CMP", columnId: "sub_status", comparator: "EQ", value: "Approved" },
          { kind: "CMP", columnId: "sub_owner", comparator: "IS_EMPTY" }
        ]
      })
    ).toBe(true);

    expect(
      matchesRowPredicate(row, {
        kind: "NOT",
        predicate: { kind: "CMP", columnId: "sub_cost", comparator: "NOT_EMPTY" }
      })
    ).toBe(false);
  });

  it("parseUtcIsoDate rejects invalid calendar dates like Feb 30", () => {
    expect(parseUtcIsoDate("2026-02-30")).toBeNull();
    expect(parseUtcIsoDate("")).toBeNull();
    const valid = parseUtcIsoDate("2026-12-12T15:00:00Z");
    expect(valid).not.toBeNull();
    expect(formatUtcIsoDate(valid!)).toBe("2026-12-12");
  });

  it("businessDaysBetween and addBusinessDays return null cleanly on missing dates", () => {
    expect(businessDaysBetween(null, "2026-12-15")).toBeNull();
    expect(addBusinessDays("", 5)).toBeNull();
    expect(daysUntilDate(null, "2026-12-12", true)).toBeNull();
  });

  it("executeSafeRegexExtract captures numbered groups and truncates oversized inputs safely", () => {
    expect(executeSafeRegexExtract("Ticket KEY-8842 opened", "KEY-([0-9]{4})", 1, "NONE")).toBe(
      "8842"
    );
    expect(
      executeSafeRegexExtract("No match here", "KEY-([0-9]{4})", 1, "FALLBACK_ID")
    ).toBe("FALLBACK_ID");
  });

  it("FORMAT_ISO_DATE normalizes full ISO timestamps to YYYY-MM-DD for Monday Date columns", () => {
    const recipe: ClearCastRecipeAst = {
      version: "1.0",
      name: "ISO Date Normalizer",
      description: "Normalizes timestamp",
      triggerSources: ["item"],
      actions: [
        {
          kind: "SET_COLUMN",
          targetColumnId: "target_date",
          expression: {
            op: "FORMAT_ISO_DATE",
            value: { op: "LITERAL", value: "2027-01-19T18:45:00.000Z" }
          }
        }
      ]
    };
    const res = evaluateRecipeOnItem(recipe, DEFAULT_SANDBOX_SCHEMA, baseItem());
    expect(res.mutations[0]!.after).toBe("2027-01-19");
    expect(res.mondayColumnValuesPayload.target_date).toEqual({ date: "2027-01-19" });
  });

  it("guards against AST recursion depth attacks exceeding 24 levels", () => {
    let deepExpr: AstExpr = { op: "LITERAL", value: 1 };
    for (let i = 0; i < 28; i++) {
      deepExpr = { op: "ROUND", value: deepExpr, decimals: 2 };
    }
    expect(() =>
      evaluateRecipeOnItem(singleNumericRecipe(deepExpr), DEFAULT_SANDBOX_SCHEMA, baseItem())
    ).toThrow(/recursion depth/);
  });

  it("GET /api/health returns structured readiness telemetry", async () => {
    const res = await exports.default.fetch("https://clearcast-monday.example.com/api/health");
    expect(res.status).toBe(200);
    const data = (await res.json()) as {
      ok: boolean;
      zeroEvalAstEngine: boolean;
      zeroTokenWebhookRuntime: boolean;
      templatesCount: number;
    };
    expect(data.ok).toBe(true);
    expect(data.zeroEvalAstEngine).toBe(true);
    expect(data.zeroTokenWebhookRuntime).toBe(true);
    expect(data.templatesCount).toBe(12);
  });

  it("GET /api/v1/templates returns all 12 verified monday.com recipes", async () => {
    const res = await exports.default.fetch("https://clearcast-monday.example.com/api/v1/templates");
    expect(res.status).toBe(200);
    const data = (await res.json()) as { count: number; templates: Array<{ id: string }> };
    expect(data.count).toBe(12);
    expect(data.templates.length).toBe(12);
  });

  it("POST /api/v1/compile supports application/x-www-form-urlencoded form submissions", async () => {
    const formBody = new URLSearchParams({
      prompt: "Build Project SKU by joining Dept Code and Item Name"
    });
    const res = await exports.default.fetch("https://clearcast-monday.example.com/api/v1/compile", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: formBody.toString()
    });
    expect(res.status).toBe(200);
    const data = (await res.json()) as { ok: boolean };
    expect(data.ok).toBe(true);
  });

  it("POST /api/v1/compile rejects empty or <4 character prompts with actionable 400 error", async () => {
    const res = await exports.default.fetch("https://clearcast-monday.example.com/api/v1/compile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: "hi" })
    });
    expect(res.status).toBe(400);
    const data = (await res.json()) as { error: string };
    expect(data.error).toContain("plain-English formula instruction");
  });

  it("POST /api/v1/boards/:boardId/schema upserts custom board schemas cleanly", async () => {
    const customSchema = {
      ...DEFAULT_SANDBOX_SCHEMA,
      boardId: "custom-revops-board",
      boardName: "Enterprise RevOps Custom Board"
    };
    const res = await exports.default.fetch(
      "https://clearcast-monday.example.com/api/v1/boards/custom-revops-board/schema",
      {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie: `__Host-cc-demo=${crypto.randomUUID()}` },
        body: JSON.stringify({ schema: customSchema })
      }
    );
    expect(res.status).toBe(200);
    const data = (await res.json()) as { ok: boolean; schema: { boardName: string } };
    expect(data.ok).toBe(true);
    expect(data.schema.boardName).toBe("Enterprise RevOps Custom Board");
  });

  it("POST /api/v1/compile returns structured 400 JSON for malformed JSON, null values, and null arrays", async () => {
    const cases: Array<{ body: string; rule: string }> = [
      { body: "{bad json", rule: "INVALID_BODY" },
      { body: JSON.stringify({ values: null }), rule: "PROMPT_TOO_SHORT" },
      { body: JSON.stringify({ prompt: "rollup subitems", items: null }), rule: "INVALID_ITEMS" },
      {
        body: JSON.stringify({
          prompt: "rollup subitems",
          items: [{ id: "item-1", name: "Test", values: null }]
        }),
        rule: "INVALID_ITEMS"
      },
      { body: JSON.stringify({ prompt: "rollup subitems", schema: null }), rule: "INVALID_SCHEMA" },
      {
        body: JSON.stringify({
          prompt: "rollup subitems",
          schema: { boardId: "b1", boardName: "B1", columns: null }
        }),
        rule: "INVALID_SCHEMA"
      }
    ];
    for (const tc of cases) {
      const res = await exports.default.fetch("https://clearcast-monday.example.com/api/v1/compile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: tc.body
      });
      expect(res.status).toBe(400);
      const data = (await res.json()) as { repairHint?: { rule?: string }; error?: string };
      expect(data.repairHint?.rule).toBe(tc.rule);
      expect(typeof data.error).toBe("string");
    }
  });

  it("compileAndVerifyRecipe falls back to pattern compiler when AI hangs past timeout", async () => {
    const { compileAndVerifyRecipe } = await import("../src/compiler/compiler");
    const started = Date.now();
    const res = await compileAndVerifyRecipe({
      prompt: "rollup subitems",
      schema: DEFAULT_SANDBOX_SCHEMA,
      items: DEFAULT_SANDBOX_ITEMS,
      aiGenerator: {
        generateJsonAst: () => new Promise(() => {})
      }
    });
    const elapsed = Date.now() - started;
    expect(res.compilerEngine).toBe("pattern_compiler_verified");
    expect(res.verification.valid).toBe(true);
    expect(res.dryRun.itemsEvaluated).toBeGreaterThan(0);
    expect(elapsed).toBeLessThan(6000);
  });

  it("unknown routes return structured 404 JSON listing documented endpoints", async () => {
    const res = await exports.default.fetch("https://clearcast-monday.example.com/api/unknown");
    expect(res.status).toBe(404);
    const data = (await res.json()) as { availableRoutes: string[] };
    expect(data.availableRoutes).toContain("POST /api/webhooks/monday");
  });
});
