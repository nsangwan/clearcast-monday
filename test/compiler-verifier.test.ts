import { describe, expect, it } from "vitest";
import type { ClearCastRecipeAst } from "../src/ast";
import {
  compileAndVerifyRecipe,
  runTenItemDryRun,
  verifyRecipeAst,
  type AiTextGenerator
} from "../src/compiler";
import {
  DEFAULT_SANDBOX_ITEMS,
  DEFAULT_SANDBOX_SCHEMA
} from "../src/data/sandbox-board";
import { VERIFIED_RECIPE_TEMPLATES } from "../src/templates/recipes";
import { normalizeMondayGraphqlBoard } from "../src/ui/monday-bridge";

describe("2027 AI Compiler, Static Schema Verifier, Self-Repair Loop & 10-Item Dry-Run", () => {
  it("statically verifies and dry-runs all 12 built-in verified monday.com recipes", () => {
    expect(VERIFIED_RECIPE_TEMPLATES.length).toBe(12);

    for (const tpl of VERIFIED_RECIPE_TEMPLATES) {
      const check = verifyRecipeAst(tpl.ast, DEFAULT_SANDBOX_SCHEMA);
      expect(check.valid, `Template ${tpl.id} failed verification: ${JSON.stringify(check.diagnostics)}`).toBe(true);

      const dryRun = runTenItemDryRun(tpl.ast, DEFAULT_SANDBOX_SCHEMA, DEFAULT_SANDBOX_ITEMS, 10);
      expect(dryRun.itemsEvaluated).toBe(10);
      expect(dryRun.itemsChanged).toBeGreaterThan(0);
      expect(dryRun.rows[0]!.diffs.length).toBeGreaterThan(0);
    }
  });

  it("catches missing parent columns, missing child columns, and non-numeric rollup targets", () => {
    const brokenAst: ClearCastRecipeAst = {
      version: "1.0",
      name: "Broken Column References",
      description: "Invalid IDs",
      triggerSources: ["item"],
      actions: [
        {
          kind: "SET_COLUMN",
          targetColumnId: "non_existent_parent_col",
          expression: {
            op: "SUM_WHERE",
            source: "subitems",
            targetColumnId: "sub_owner", // text column, not numbers!
            where: {
              kind: "CMP",
              columnId: "missing_sub_filter",
              comparator: "EQ",
              value: "Approved"
            }
          }
        }
      ]
    };

    const res = verifyRecipeAst(brokenAst, DEFAULT_SANDBOX_SCHEMA);
    expect(res.valid).toBe(false);
    const codes = res.diagnostics.map((d) => d.code);
    expect(codes).toContain("MISSING_COLUMN");
    expect(codes).toContain("CHILD_TARGET_NOT_NUMERIC");
    expect(codes).toContain("MISSING_CHILD_COLUMN");
  });

  it("catches column output type mismatches and invalid Monday status labels", () => {
    const badTypesAst: ClearCastRecipeAst = {
      version: "1.0",
      name: "Type Mismatch AST",
      description: "Writes string into numbers and unconfigured label into status",
      triggerSources: ["item"],
      actions: [
        {
          kind: "SET_COLUMN",
          targetColumnId: "total_burn", // numbers column
          expression: {
            op: "CONCAT",
            args: [{ op: "LITERAL", value: "USD " }, { op: "LITERAL", value: "100" }]
          }
        },
        {
          kind: "SET_COLUMN",
          targetColumnId: "budget_health", // allowed: On Track | Watch | At Risk
          expression: {
            op: "LITERAL",
            value: "Meltdown"
          }
        }
      ]
    };

    const res = verifyRecipeAst(badTypesAst, DEFAULT_SANDBOX_SCHEMA);
    expect(res.valid).toBe(false);
    expect(res.diagnostics.some((d) => d.code === "TYPE_MISMATCH")).toBe(true);
    expect(res.diagnostics.some((d) => d.code === "INVALID_STATUS_LABEL")).toBe(true);
  });

  it("rejects DIV without explicit zero-division guard and unsafe ReDoS REGEX_EXTRACT", () => {
    const unsafeAst = {
      version: "1.0",
      name: "Unsafe AST",
      description: "Missing zero-division guard and unsafe regex",
      triggerSources: ["item"],
      actions: [
        {
          kind: "SET_COLUMN",
          targetColumnId: "utilization_pct",
          expression: {
            op: "DIV",
            numerator: { op: "COLUMN_REF", columnId: "total_burn" },
            denominator: { op: "COLUMN_REF", columnId: "budget" },
            onDivideByZero: Number.NaN
          }
        },
        {
          kind: "SET_COLUMN",
          targetColumnId: "project_sku",
          expression: {
            op: "REGEX_EXTRACT",
            value: { op: "ITEM_NAME" },
            pattern: "(a+)+"
          }
        }
      ]
    } as ClearCastRecipeAst;

    const res = verifyRecipeAst(unsafeAst, DEFAULT_SANDBOX_SCHEMA);
    expect(res.valid).toBe(false);
    expect(res.diagnostics.some((d) => d.code === "MISSING_ZERO_DIVISION_GUARD")).toBe(true);
    expect(res.diagnostics.some((d) => d.code === "UNSAFE_REGEX_PATTERN")).toBe(true);
  });

  it("self-repairs invalid AI drafts across up to 3 hidden verifier turns by feeding diagnostics back", async () => {
    const receivedPrompts: string[] = [];

    const mockThreeTurnAi: AiTextGenerator = {
      async generateJsonAst({ userPrompt, turn }) {
        receivedPrompts.push(userPrompt);
        if (turn === 1) {
          return { rawText: "Sorry, here is malformed non-json output", tokensUsed: 110 };
        }
        if (turn === 2) {
          // Turn 2: valid JSON, but uses wrong column ID 'TotalBurn' and invalid status label 'Critical'
          return {
            rawText: JSON.stringify({
              version: "1.0",
              name: "Draft With Hallucinated IDs",
              description: "Needs repair",
              triggerSources: ["item"],
              actions: [
                {
                  kind: "SET_COLUMN",
                  targetColumnId: "TotalBurn",
                  expression: { op: "LITERAL", value: 12000 }
                },
                {
                  kind: "SET_COLUMN",
                  targetColumnId: "budget_health",
                  expression: { op: "LITERAL", value: "Critical" }
                }
              ]
            }),
            tokensUsed: 240
          };
        }
        // Turn 3: AI reads the verifier diagnostics and emits exact schema IDs & labels
        return {
          rawText: JSON.stringify({
            version: "1.0",
            name: "Repaired Burn & Health",
            description: "Verified on Turn 3",
            triggerSources: ["item"],
            actions: [
              {
                kind: "SET_COLUMN",
                targetColumnId: "total_burn",
                expression: { op: "LITERAL", value: 49000 }
              },
              {
                kind: "SET_COLUMN",
                targetColumnId: "budget_health",
                expression: { op: "LITERAL", value: "At Risk" }
              }
            ]
          }),
          tokensUsed: 260
        };
      }
    };

    const out = await compileAndVerifyRecipe({
      prompt: "Set Total Burn to 49000 and Budget Health to At Risk",
      schema: DEFAULT_SANDBOX_SCHEMA,
      items: DEFAULT_SANDBOX_ITEMS,
      aiGenerator: mockThreeTurnAi
    });

    expect(out.verification.valid).toBe(true);
    expect(out.compilerEngine).toBe("workers_ai_verified");
    expect(out.verifierTurns.length).toBe(3);
    expect(out.verifierTurns[0]!.valid).toBe(false);
    expect(out.verifierTurns[1]!.valid).toBe(false);
    expect(out.verifierTurns[2]!.valid).toBe(true);
    // Verify Turn 3 prompt actually contained Turn 2's static diagnostics!
    expect(receivedPrompts[2]).toContain("MISSING_COLUMN");
    expect(receivedPrompts[2]).toContain("INVALID_STATUS_LABEL");
    expect(out.totalTokensUsed).toBe(610);
  });

  it("auto-repairs column titles and status label synonyms deterministically on Turn 3 if LLM still drifts", async () => {
    const stubbornAi: AiTextGenerator = {
      async generateJsonAst() {
        return {
          rawText: JSON.stringify({
            version: "1.0",
            name: "Column Titles Draft",
            description: "Uses titles instead of IDs",
            triggerSources: ["item", "subitem"],
            actions: [
              {
                kind: "SET_COLUMN",
                targetColumnId: "Total Burn",
                expression: {
                  op: "SUM_WHERE",
                  source: "subitems",
                  targetColumnId: "Cost",
                  where: {
                    kind: "CMP",
                    columnId: "Status",
                    comparator: "EQ",
                    value: "approved"
                  }
                }
              },
              {
                kind: "SET_COLUMN",
                targetColumnId: "Budget Health",
                expression: { op: "LITERAL", value: "Danger" }
              }
            ]
          }),
          tokensUsed: 150
        };
      }
    };

    const out = await compileAndVerifyRecipe({
      prompt: "Sum approved subitem cost into Total Burn and mark Danger",
      schema: DEFAULT_SANDBOX_SCHEMA,
      items: DEFAULT_SANDBOX_ITEMS,
      aiGenerator: stubbornAi
    });

    expect(out.verification.valid).toBe(true);
    expect(out.verifierTurns[2]!.source).toBe("deterministic_repair");
    expect(out.verifierTurns[2]!.repairsApplied.length).toBeGreaterThanOrEqual(3);
    expect(out.compiledAst.actions[0]).toMatchObject({
      kind: "SET_COLUMN",
      targetColumnId: "total_burn"
    });
  });

  it("supports interactive steering chat refinements updating thresholds and currency rates", async () => {
    const initial = await compileAndVerifyRecipe({
      prompt:
        "Sum Subitem Cost where Status is Approved, convert EUR rows at 1.08, write to parent Total Burn, and flip Budget Health to At Risk when Total Burn exceeds 85% of Budget.",
      schema: DEFAULT_SANDBOX_SCHEMA,
      items: DEFAULT_SANDBOX_ITEMS,
      aiGenerator: null
    });
    expect(initial.verification.valid).toBe(true);

    // Before steering: item-102 has Budget 80,000 and Total Burn 55,580 (~69.5%), which is Watch at 85% At-Risk threshold.
    const row102Before = initial.dryRun.rows.find((r) => r.itemId === "item-102")!;
    expect(row102Before.diffs.find((d) => d.columnId === "budget_health")!.after).toBe("Watch");

    // Steer threshold down to 65% and EUR rate up to 1.20 -> item-102 Burn becomes 35000*1.2 + 14000*1.27 = 59,780 (~74.7% > 65% -> At Risk!)
    const steered = await compileAndVerifyRecipe({
      prompt: "Lower the threshold to 65% and convert EUR at 1.20",
      schema: DEFAULT_SANDBOX_SCHEMA,
      items: DEFAULT_SANDBOX_ITEMS,
      previousAst: initial.compiledAst,
      aiGenerator: null
    });

    expect(steered.verification.valid).toBe(true);
    const row102After = steered.dryRun.rows.find((r) => r.itemId === "item-102")!;
    expect(row102After.diffs.find((d) => d.columnId === "total_burn")!.after).toBe(59780);
    expect(row102After.diffs.find((d) => d.columnId === "budget_health")!.after).toBe("At Risk");
  });

  it("compiles SLA business-day, weighted pipeline, connected invoice, and SKU prompts via deterministic fallback", async () => {
    const prompts = [
      "Multiply Deal Value by Win Probability into Weighted Forecast",
      "Calculate business days between Start Date and Target Date for SLA breach",
      "Add 7 business days to Start Date into Target Date",
      "Sum connected invoice amounts where paid or approved into Billed Total",
      "Extract INV-XXXX regex code from External Ref into Project SKU"
    ];

    for (const prompt of prompts) {
      const compiled = await compileAndVerifyRecipe({
        prompt,
        schema: DEFAULT_SANDBOX_SCHEMA,
        items: DEFAULT_SANDBOX_ITEMS,
        aiGenerator: null
      });
      expect(compiled.verification.valid, `Failed prompt: ${prompt}`).toBe(true);
      expect(compiled.dryRun.itemsEvaluated).toBe(10);
    }
  });

  it("normalizes live monday.com GraphQL board payloads via monday-sdk-js bridge", () => {
    const normalized = normalizeMondayGraphqlBoard({
      boardId: "987654",
      boardName: "Live Embedded Monday Board",
      columns: [
        { id: "numbers_1", title: "Budget", type: "numeric" },
        {
          id: "status_1",
          title: "Health",
          type: "color",
          settings_str: JSON.stringify({ labels: { "0": "On Track", "1": "At Risk" } })
        }
      ],
      subitemColumns: [{ id: "sub_num", title: "Cost", type: "numeric" }],
      items: [
        {
          id: "551",
          name: "Live Item A",
          column_values: [
            { id: "numbers_1", text: "$12,500" },
            { id: "status_1", text: "On Track" }
          ],
          subitems: [
            {
              id: "551-sub",
              name: "Sub A",
              column_values: [{ id: "sub_num", text: "4200" }]
            }
          ]
        }
      ]
    });

    expect(normalized.schema.columns[0]!.type).toBe("numbers");
    expect(normalized.schema.columns[1]!.labels).toEqual(["On Track", "At Risk"]);
    expect(normalized.items[0]!.values.numbers_1).toBe(12500);
    expect(normalized.items[0]!.subitems![0]!.values.sub_num).toBe(4200);
  });
});
