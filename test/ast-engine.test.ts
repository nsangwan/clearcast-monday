import { describe, expect, it } from "vitest";
import {
  addBusinessDays,
  businessDaysBetween,
  daysUntilDate,
  evaluateRecipeOnItem,
  validateSafeRegexPattern,
  type BoardSchema,
  type ClearCastRecipeAst,
  type MondayBoardItem
} from "../src/ast";
import { DEFAULT_SANDBOX_ITEMS, DEFAULT_SANDBOX_SCHEMA } from "../src/data/sandbox-board";

describe("Safe Deterministic Formula & Rollup AST Engine (Zero eval)", () => {
  it("evaluates ADD, SUB, MUL, ROUND, MIN, MAX, and CLAMP deterministically", () => {
    const recipe: ClearCastRecipeAst = {
      version: "1.0",
      name: "Arithmetic Suite",
      description: "Tests core arithmetic operators",
      triggerSources: ["item"],
      actions: [
        {
          kind: "SET_COLUMN",
          targetColumnId: "weighted_forecast",
          expression: {
            op: "ROUND",
            decimals: 2,
            value: {
              op: "ADD",
              left: {
                op: "MUL",
                left: { op: "COLUMN_REF", columnId: "deal_value" },
                right: { op: "LITERAL", value: 0.33333 }
              },
              right: {
                op: "SUB",
                left: {
                  op: "MAX",
                  args: [
                    { op: "LITERAL", value: 100 },
                    { op: "LITERAL", value: 500 }
                  ]
                },
                right: {
                  op: "MIN",
                  args: [
                    { op: "LITERAL", value: 50 },
                    { op: "LITERAL", value: 200 }
                  ]
                }
              }
            }
          }
        },
        {
          kind: "SET_COLUMN",
          targetColumnId: "utilization_pct",
          expression: {
            op: "CLAMP",
            value: { op: "LITERAL", value: 245.9 },
            min: { op: "LITERAL", value: 0 },
            max: { op: "LITERAL", value: 150 }
          }
        }
      ]
    };

    const item: MondayBoardItem = {
      id: "arith-1",
      name: "Arithmetic Item",
      values: { deal_value: 1000, weighted_forecast: 0, utilization_pct: 0 }
    };

    const res = evaluateRecipeOnItem(recipe, DEFAULT_SANDBOX_SCHEMA, item);
    const wf = res.mutations.find((m) => m.columnId === "weighted_forecast")!;
    const util = res.mutations.find((m) => m.columnId === "utilization_pct")!;

    // 1000 * 0.33333 + (500 - 50) = 333.33 + 450 = 783.33
    expect(wf.after).toBe(783.33);
    expect(util.after).toBe(150);
  });

  it("enforces explicit zero-division guards on DIV and PCT without NaN or Infinity", () => {
    const recipe: ClearCastRecipeAst = {
      version: "1.0",
      name: "Zero Division Safety",
      description: "Guards DIV and PCT when Budget is 0 or null",
      triggerSources: ["item"],
      actions: [
        {
          kind: "SET_COLUMN",
          targetColumnId: "utilization_pct",
          expression: {
            op: "PCT",
            part: { op: "COLUMN_REF", columnId: "total_burn" },
            whole: { op: "COLUMN_REF", columnId: "budget" },
            onDivideByZero: 0
          }
        },
        {
          kind: "SET_COLUMN",
          targetColumnId: "avg_subitem_cost",
          expression: {
            op: "DIV",
            numerator: { op: "COLUMN_REF", columnId: "total_burn" },
            denominator: { op: "LITERAL", value: 0 },
            onDivideByZero: -1
          }
        }
      ]
    };

    const zeroBudgetItem = DEFAULT_SANDBOX_ITEMS.find((i) => i.id === "item-104")!;
    const res = evaluateRecipeOnItem(recipe, DEFAULT_SANDBOX_SCHEMA, zeroBudgetItem);

    expect(res.mutations.find((m) => m.columnId === "utilization_pct")!.after).toBe(0);
    expect(res.mutations.find((m) => m.columnId === "avg_subitem_cost")!.after).toBe(-1);
    expect(res.warnings.some((w) => w.includes("Zero-division guard"))).toBe(true);
  });

  it("aggregates SUM_WHERE across Approved subitems with multi-currency EUR/GBP conversion", () => {
    const recipe: ClearCastRecipeAst = {
      version: "1.0",
      name: "Multi-Currency Subitem Rollup",
      description: "Sum Approved subitem Cost converting EUR at 1.08 and GBP at 1.27",
      triggerSources: ["subitem"],
      actions: [
        {
          kind: "SET_COLUMN",
          targetColumnId: "total_burn",
          expression: {
            op: "SUM_WHERE",
            source: "subitems",
            targetColumnId: "sub_cost",
            where: {
              kind: "CMP",
              columnId: "sub_status",
              comparator: "EQ",
              value: "Approved"
            },
            currencyConversion: {
              currencyColumnId: "sub_currency",
              rates: { USD: 1, EUR: 1.08, GBP: 1.27 },
              defaultRate: 1
            }
          }
        }
      ]
    };

    // item-102 has: 35,000 EUR (Approved -> 37,800), 14,000 GBP (Approved -> 17,780), 18,000 USD (Pending -> ignored)
    const item102 = DEFAULT_SANDBOX_ITEMS.find((i) => i.id === "item-102")!;
    const res = evaluateRecipeOnItem(recipe, DEFAULT_SANDBOX_SCHEMA, item102);

    const burn = res.mutations.find((m) => m.columnId === "total_burn")!;
    expect(burn.after).toBe(55580);
    expect(burn.mondayApiValue).toBe("55580");
    expect(res.warnings.some((w) => w.includes("EUR × 1.08"))).toBe(true);
    expect(res.warnings.some((w) => w.includes("GBP × 1.27"))).toBe(true);
  });

  it("evaluates AVG_WHERE, COUNT_WHERE, ANY_WHERE, and ALL_WHERE across subitems and connected boards", () => {
    const recipe: ClearCastRecipeAst = {
      version: "1.0",
      name: "Rollup Quantifiers",
      description: "Tests AVG_WHERE, COUNT_WHERE, ANY_WHERE, ALL_WHERE",
      triggerSources: ["item", "subitem", "connected_item"],
      actions: [
        {
          kind: "SET_COLUMN",
          targetColumnId: "avg_subitem_cost",
          expression: {
            op: "AVG_WHERE",
            source: "subitems",
            targetColumnId: "sub_cost",
            onEmpty: 0,
            where: {
              kind: "CMP",
              columnId: "sub_status",
              comparator: "EQ",
              value: "Approved"
            }
          }
        },
        {
          kind: "SET_COLUMN",
          targetColumnId: "billed_total",
          expression: {
            op: "SUM_WHERE",
            source: "connected_items",
            targetColumnId: "inv_amount",
            where: {
              kind: "CMP",
              columnId: "inv_status",
              comparator: "IN",
              value: ["Paid", "Approved"]
            }
          }
        },
        {
          kind: "SET_COLUMN",
          targetColumnId: "sla_business_days",
          expression: {
            op: "COUNT_WHERE",
            source: "subitems",
            where: {
              kind: "CMP",
              columnId: "sub_status",
              comparator: "EQ",
              value: "Approved"
            }
          }
        },
        {
          kind: "SET_COLUMN",
          targetColumnId: "release_gate",
          expression: {
            op: "IF",
            condition: {
              op: "ALL_WHERE",
              source: "subitems",
              requireNonEmpty: true,
              where: {
                kind: "CMP",
                columnId: "sub_status",
                comparator: "EQ",
                value: "Approved"
              }
            },
            thenExpr: { op: "LITERAL", value: "Ready to Ship" },
            elseExpr: {
              op: "IF",
              condition: {
                op: "ANY_WHERE",
                source: "subitems",
                where: {
                  kind: "AND",
                  predicates: [
                    { kind: "CMP", columnId: "sub_cost", comparator: "GT", value: 15000 },
                    { kind: "CMP", columnId: "sub_status", comparator: "NEQ", value: "Approved" }
                  ]
                }
              },
              thenExpr: { op: "LITERAL", value: "Exec Review" },
              elseExpr: { op: "LITERAL", value: "Blocked" }
            }
          }
        }
      ]
    };

    // item-103 has 2 subitems: 16,000 Approved and 12,000 Approved -> ALL Approved!
    const item103 = DEFAULT_SANDBOX_ITEMS.find((i) => i.id === "item-103")!;
    const res103 = evaluateRecipeOnItem(recipe, DEFAULT_SANDBOX_SCHEMA, item103);
    expect(res103.mutations.find((m) => m.columnId === "avg_subitem_cost")!.after).toBe(14000);
    expect(res103.mutations.find((m) => m.columnId === "sla_business_days")!.after).toBe(2);
    expect(res103.mutations.find((m) => m.columnId === "release_gate")!.after).toBe("Ready to Ship");

    // item-106 has 19,000 Approved + 21,000 Pending (>15,000 and != Approved) -> Exec Review
    const item106 = DEFAULT_SANDBOX_ITEMS.find((i) => i.id === "item-106")!;
    const res106 = evaluateRecipeOnItem(recipe, DEFAULT_SANDBOX_SCHEMA, item106);
    expect(res106.mutations.find((m) => m.columnId === "release_gate")!.after).toBe("Exec Review");

    // item-104 has 0 subitems -> requireNonEmpty makes ALL_WHERE false, ANY_WHERE false -> Blocked, AVG -> 0
    const item104 = DEFAULT_SANDBOX_ITEMS.find((i) => i.id === "item-104")!;
    const res104 = evaluateRecipeOnItem(recipe, DEFAULT_SANDBOX_SCHEMA, item104);
    expect(res104.mutations.find((m) => m.columnId === "avg_subitem_cost")!.after).toBe(0);
    expect(res104.mutations.find((m) => m.columnId === "release_gate")!.after).toBe("Blocked");
  });

  it("computes BUSINESS_DAYS_BETWEEN skipping weekends and configured ISO holidays", () => {
    const holidays = new Set(["2026-12-25", "2027-01-01"]);
    // 2026-12-24 (Thu) -> 2026-12-28 (Mon): Fri Dec 25 is holiday, Sat/Sun weekend -> only Mon Dec 28 counts = 1
    expect(businessDaysBetween("2026-12-24", "2026-12-28", holidays)).toBe(1);
    // Reversed range returns negative business days
    expect(businessDaysBetween("2026-12-28", "2026-12-24", holidays)).toBe(-1);
    // Same day = 0
    expect(businessDaysBetween("2026-12-14", "2026-12-14", holidays)).toBe(0);
  });

  it("computes ADD_BUSINESS_DAYS and DAYS_UNTIL across weekends and holidays", () => {
    const holidays = new Set(["2026-12-25"]);
    // Starting Thu Dec 24, +2 business days skips Fri Dec 25 (holiday), Sat Dec 26, Sun Dec 27 -> lands Tue Dec 29
    expect(addBusinessDays("2026-12-24", 2, holidays)).toBe("2026-12-29");
    // Subtracting 1 business day from Mon Dec 28 skips Sun/Sat/Fri(holiday) -> lands Thu Dec 24
    expect(addBusinessDays("2026-12-28", -1, holidays)).toBe("2026-12-24");
    // Overdue target date relative to reference date 2026-12-12 returns negative days
    expect(daysUntilDate("2026-12-10", "2026-12-12", false, holidays)).toBe(-2);
  });

  it("executes string hygiene operators CONCAT, TRIM, UPPER, LOWER, REGEX_EXTRACT, and COALESCE", () => {
    const recipe: ClearCastRecipeAst = {
      version: "1.0",
      name: "String Hygiene",
      description: "Normalizes SKU and external references",
      triggerSources: ["item"],
      actions: [
        {
          kind: "SET_COLUMN",
          targetColumnId: "project_sku",
          expression: {
            op: "CONCAT",
            args: [
              { op: "UPPER", value: { op: "TRIM", value: { op: "COLUMN_REF", columnId: "dept_code" } } },
              { op: "LITERAL", value: "-" },
              {
                op: "LOWER",
                value: {
                  op: "COALESCE",
                  args: [
                    {
                      op: "REGEX_EXTRACT",
                      value: { op: "COLUMN_REF", columnId: "external_ref" },
                      pattern: "INV-[0-9]{4}"
                    },
                    { op: "LITERAL", value: "UNASSIGNED" }
                  ]
                }
              }
            ]
          }
        }
      ]
    };

    const itemWithInv = DEFAULT_SANDBOX_ITEMS[0]!; // dept_code: " eng ", external_ref: "PO-9921 / INV-4410"
    const res1 = evaluateRecipeOnItem(recipe, DEFAULT_SANDBOX_SCHEMA, itemWithInv);
    expect(res1.mutations[0]!.after).toBe("ENG-inv-4410");

    const itemWithoutInv = DEFAULT_SANDBOX_ITEMS[2]!; // dept_code: "data", external_ref: "No invoice tag yet"
    const res2 = evaluateRecipeOnItem(recipe, DEFAULT_SANDBOX_SCHEMA, itemWithoutInv);
    expect(res2.mutations[0]!.after).toBe("DATA-unassigned");
  });

  it("blocks ReDoS nested quantifiers, backreferences, lookbehinds, and oversized regex patterns", () => {
    expect(validateSafeRegexPattern("^INV-[0-9]{4}$").safe).toBe(true);
    expect(validateSafeRegexPattern("(a+)+").safe).toBe(false);
    expect(validateSafeRegexPattern("(.*)*").safe).toBe(false);
    expect(validateSafeRegexPattern("([a-z]+)+").safe).toBe(false);
    expect(validateSafeRegexPattern("(foo)\\1").safe).toBe(false);
    expect(validateSafeRegexPattern("(?<=foo)bar").safe).toBe(false);
    expect(validateSafeRegexPattern("a".repeat(130)).safe).toBe(false);
  });

  it("supports multi-column conditional IF_ELSE mutations chaining newly computed column values", () => {
    const recipe: ClearCastRecipeAst = {
      version: "1.0",
      name: "Chained Multi-Column IF_ELSE",
      description: "Computes Total Burn then branches multi-column writes",
      triggerSources: ["item", "subitem"],
      actions: [
        {
          kind: "SET_COLUMN",
          targetColumnId: "total_burn",
          expression: {
            op: "SUM_WHERE",
            source: "subitems",
            targetColumnId: "sub_cost",
            where: { kind: "CMP", columnId: "sub_status", comparator: "EQ", value: "Approved" },
            currencyConversion: {
              currencyColumnId: "sub_currency",
              rates: { USD: 1, EUR: 1.08 },
              defaultRate: 1
            }
          }
        },
        {
          kind: "IF_ELSE",
          condition: {
            op: "CMP",
            comparator: "GT",
            left: { op: "COLUMN_REF", columnId: "total_burn" },
            right: {
              op: "MUL",
              left: { op: "COLUMN_REF", columnId: "budget" },
              right: { op: "LITERAL", value: 0.85 }
            }
          },
          thenActions: [
            {
              kind: "SET_COLUMN",
              targetColumnId: "budget_health",
              expression: { op: "LITERAL", value: "At Risk" }
            },
            {
              kind: "SET_COLUMN",
              targetColumnId: "release_gate",
              expression: { op: "LITERAL", value: "Exec Review" }
            }
          ],
          elseActions: [
            {
              kind: "SET_COLUMN",
              targetColumnId: "budget_health",
              expression: { op: "LITERAL", value: "On Track" }
            }
          ]
        }
      ]
    };

    // item-101: Budget = 50,000; Approved subitems = 22,000 USD + 21,000 EUR * 1.08 (22,680) = 44,680 (> 42,500 = 85%)
    const item101 = DEFAULT_SANDBOX_ITEMS[0]!;
    const res = evaluateRecipeOnItem(recipe, DEFAULT_SANDBOX_SCHEMA, item101);

    expect(res.mondayColumnValuesPayload).toEqual({
      total_burn: "44680",
      budget_health: { label: "At Risk" },
      release_gate: { label: "Exec Review" }
    });
  });

  it("formats Monday date column mutations as { date: 'YYYY-MM-DD' } objects", () => {
    const schema: BoardSchema = DEFAULT_SANDBOX_SCHEMA;
    const recipe: ClearCastRecipeAst = {
      version: "1.0",
      name: "Date Formatter",
      description: "Writes ISO date to Target Date",
      triggerSources: ["item"],
      actions: [
        {
          kind: "SET_COLUMN",
          targetColumnId: "target_date",
          expression: {
            op: "ADD_BUSINESS_DAYS",
            startDate: { op: "COLUMN_REF", columnId: "start_date" },
            days: { op: "LITERAL", value: 5 }
          }
        }
      ]
    };
    const item101 = DEFAULT_SANDBOX_ITEMS[0]!; // start_date: 2026-12-01 (Tue) + 5 business days = 2026-12-08 (Tue)
    const res = evaluateRecipeOnItem(recipe, schema, item101);
    expect(res.mondayColumnValuesPayload.target_date).toEqual({ date: "2026-12-08" });
  });
});
