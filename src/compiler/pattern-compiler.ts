import type {
  AstExpr,
  BoardSchema,
  ClearCastRecipeAst,
  MondayColumnSchema,
  MondayColumnType,
  RecipeAction
} from "../ast/types";
import { VERIFIED_RECIPE_TEMPLATES } from "../templates/recipes";
import { attemptDeterministicAstRepair, findBestColumnMatch } from "./verifier";

function pickCol(
  schema: BoardSchema,
  candidates: string[],
  type: MondayColumnType
): MondayColumnSchema | null {
  for (const cand of candidates) {
    const found = findBestColumnMatch(cand, schema.columns, type);
    if (found) {
      return found;
    }
  }
  return schema.columns.find((c) => c.type === type) ?? null;
}

function pickChildCol(
  cols: MondayColumnSchema[],
  candidates: string[],
  type?: MondayColumnType
): MondayColumnSchema | null {
  for (const cand of candidates) {
    const found = findBestColumnMatch(cand, cols, type);
    if (found) {
      return found;
    }
  }
  return (type ? cols.find((c) => c.type === type) : cols[0]) ?? null;
}

export function extractCurrencyRatesFromPrompt(
  prompt: string,
  baseRates?: Record<string, number>
): Record<string, number> | null {
  const rates: Record<string, number> = {
    USD: 1,
    ...(baseRates ?? {})
  };
  let foundAny = Boolean(baseRates);

  // Tight match: currency code must be followed directly by an optional rate connector (never crossing commas or another currency code!)
  const regex = /\b(EUR|GBP|CAD|AUD|JPY|CHF|USD)\b(?:\s*(?:rows?\s*)?(?:at|to|x|×|=|:|rate(?:\s+of)?)?\s+)(\d+(?:\.\d+)?)/gi;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(prompt)) !== null) {
    const code = match[1]!.toUpperCase();
    const rate = Number(match[2]);
    if (Number.isFinite(rate) && rate > 0) {
      rates[code] = rate;
      foundAny = true;
    }
  }

  if (!foundAny && /\b(currency|convert|eur|gbp)\b/i.test(prompt)) {
    rates.EUR = 1.08;
    rates.GBP = 1.27;
    foundAny = true;
  }

  return foundAny ? rates : null;
}

export function extractPercentageThreshold(prompt: string, fallbackPct: number = 85): number {
  const pctMatch = /(\d+(?:\.\d+)?)\s*%/.exec(prompt);
  if (pctMatch) {
    const num = Number(pctMatch[1]);
    if (Number.isFinite(num) && num > 0 && num <= 500) {
      return num;
    }
  }
  return fallbackPct;
}

function updateThresholdAndRatesInExpr(
  expr: AstExpr,
  newRatio: number | null,
  newRates: Record<string, number> | null,
  newDaysOffset: number | null
): AstExpr {
  switch (expr.op) {
    case "SUM_WHERE":
    case "AVG_WHERE": {
      if (newRates) {
        return {
          ...expr,
          currencyConversion: {
            currencyColumnId: expr.currencyConversion?.currencyColumnId ?? "sub_currency",
            rates: { ...(expr.currencyConversion?.rates ?? { USD: 1 }), ...newRates },
            defaultRate: expr.currencyConversion?.defaultRate ?? 1
          }
        };
      }
      return expr;
    }
    case "MUL": {
      if (
        newRatio !== null &&
        expr.right.op === "LITERAL" &&
        typeof expr.right.value === "number" &&
        expr.right.value > 0 &&
        expr.right.value < 2
      ) {
        return {
          ...expr,
          right: { op: "LITERAL", value: Math.round(newRatio * 10000) / 10000 }
        };
      }
      return {
        ...expr,
        left: updateThresholdAndRatesInExpr(expr.left, newRatio, newRates, newDaysOffset),
        right: updateThresholdAndRatesInExpr(expr.right, newRatio, newRates, newDaysOffset)
      };
    }
    case "ADD_BUSINESS_DAYS": {
      if (newDaysOffset !== null) {
        return {
          ...expr,
          days: { op: "LITERAL", value: newDaysOffset }
        };
      }
      return expr;
    }
    case "CMP":
      return {
        ...expr,
        left: updateThresholdAndRatesInExpr(expr.left, newRatio, newRates, newDaysOffset),
        right: updateThresholdAndRatesInExpr(expr.right, newRatio, newRates, newDaysOffset)
      };
    case "LOGIC":
      return {
        ...expr,
        args: expr.args.map((a) =>
          updateThresholdAndRatesInExpr(a, newRatio, newRates, newDaysOffset)
        )
      };
    case "IF":
      return {
        op: "IF",
        condition: updateThresholdAndRatesInExpr(expr.condition, newRatio, newRates, newDaysOffset),
        thenExpr: updateThresholdAndRatesInExpr(expr.thenExpr, newRatio, newRates, newDaysOffset),
        elseExpr: updateThresholdAndRatesInExpr(expr.elseExpr, newRatio, newRates, newDaysOffset)
      };
    default:
      return expr;
  }
}

function steerExistingAst(
  previousAst: ClearCastRecipeAst,
  steeringPrompt: string
): ClearCastRecipeAst {
  const pctMatch = /(\d+(?:\.\d+)?)\s*%/.exec(steeringPrompt);
  const newRatio = pctMatch ? Number(pctMatch[1]) / 100 : null;
  const newRates = extractCurrencyRatesFromPrompt(steeringPrompt);
  const daysMatch = /(\d+)\s+business\s+days?/i.exec(steeringPrompt);
  const newDays = daysMatch ? Number(daysMatch[1]) : null;

  const walkActions = (actions: RecipeAction[], isPrimaryBranch: boolean): RecipeAction[] =>
    actions.map((act) => {
      if (act.kind === "SET_COLUMN") {
        return {
          ...act,
          expression: updateThresholdAndRatesInExpr(
            act.expression,
            isPrimaryBranch ? newRatio : null,
            newRates,
            newDays
          )
        };
      }
      return {
        kind: "IF_ELSE",
        condition: updateThresholdAndRatesInExpr(
          act.condition,
          newRatio,
          newRates,
          newDays
        ),
        thenActions: walkActions(act.thenActions, false),
        elseActions: act.elseActions ? walkActions(act.elseActions, false) : undefined
      };
    });

  return {
    ...previousAst,
    description: `${previousAst.description} (Steered: ${steeringPrompt.trim()})`,
    actions: walkActions(previousAst.actions, true)
  };
}

/**
 * Deterministic schema-aware Natural-Language Pattern Compiler fallback.
 * Compiles plain-English Monday.com formula & rollup intents into verified ClearCastRecipeAst
 * without burning LLM tokens or requiring external API availability.
 */
export function compileNaturalLanguagePattern(
  prompt: string,
  schema: BoardSchema,
  previousAst?: ClearCastRecipeAst
): ClearCastRecipeAst {
  const trimmed = prompt.trim();
  const lower = trimmed.toLowerCase();

  // Check if this is a steering refinement on an existing AST (e.g. "Change threshold to 75%" or "Also convert GBP at 1.30")
  if (
    previousAst &&
    /\b(change|lower|raise|update|adjust|instead|also|threshold|convert|rate)\b/i.test(lower) &&
    !/\b(sum|multiply|sku|invoice|sla|average|commission|tiered)\b/i.test(lower)
  ) {
    const steered = steerExistingAst(previousAst, trimmed);
    return attemptDeterministicAstRepair(steered, schema).repairedAst;
  }

  // Exact template match shortcut if user clicked or pasted one of the 12 verified prompts
  const exactTemplate = VERIFIED_RECIPE_TEMPLATES.find(
    (t) =>
      t.plainEnglishPrompt.toLowerCase() === lower ||
      t.title.toLowerCase() === lower ||
      t.id === lower
  );
  if (exactTemplate) {
    return attemptDeterministicAstRepair(
      structuredClone(exactTemplate.ast),
      schema
    ).repairedAst;
  }

  // Pattern 1: Connected Board / Invoice Rollup
  if (/\b(connected|invoice|billed|retainer)\b/i.test(lower)) {
    const invAmount = pickChildCol(schema.connectedBoardColumns, ["inv_amount", "amount", "cost"], "numbers");
    const invStatus = pickChildCol(schema.connectedBoardColumns, ["inv_status", "status"], "status");
    const invCurr = pickChildCol(schema.connectedBoardColumns, ["inv_currency", "currency"]);
    const billedCol = pickCol(schema, ["billed_total", "total_burn", "weighted_forecast"], "numbers");
    const retainerCol = pickCol(schema, ["remaining_retainer"], "numbers");
    const dealCol = pickCol(schema, ["deal_value", "budget"], "numbers");
    const rates = extractCurrencyRatesFromPrompt(trimmed, { USD: 1, EUR: 1.08, GBP: 1.27 });

    const actions: RecipeAction[] = [];
    if (billedCol && invAmount) {
      actions.push({
        kind: "SET_COLUMN",
        targetColumnId: billedCol.id,
        expression: {
          op: "SUM_WHERE",
          source: "connected_items",
          targetColumnId: invAmount.id,
          where: invStatus
            ? {
                kind: "CMP",
                columnId: invStatus.id,
                comparator: "IN",
                value: ["Paid", "Approved"]
              }
            : undefined,
          currencyConversion:
            invCurr && rates
              ? { currencyColumnId: invCurr.id, rates, defaultRate: 1 }
              : undefined
        }
      });
    }
    if (retainerCol && dealCol && billedCol && retainerCol.id !== billedCol.id) {
      actions.push({
        kind: "SET_COLUMN",
        targetColumnId: retainerCol.id,
        expression: {
          op: "MAX",
          args: [
            { op: "LITERAL", value: 0 },
            {
              op: "SUB",
              left: { op: "COLUMN_REF", columnId: dealCol.id },
              right: { op: "COLUMN_REF", columnId: billedCol.id }
            }
          ]
        }
      });
    }

    return attemptDeterministicAstRepair(
      {
        version: "1.0",
        name: "Connected-Board Invoice Rollup",
        description: trimmed,
        triggerSources: ["item", "connected_item"],
        actions
      },
      schema
    ).repairedAst;
  }

  // Pattern 2: Subitem ALL_WHERE / ANY_WHERE Release Gate
  if (/\b(all subitems|every subitem|any subitem|release gate|ready to ship|exec review)\b/i.test(lower)) {
    const gateCol = pickCol(schema, ["release_gate", "budget_health", "sla_status"], "status");
    const subStatus = pickChildCol(schema.subitemColumns, ["sub_status", "status"], "status");
    const subCost = pickChildCol(schema.subitemColumns, ["sub_cost", "cost"], "numbers");
    const labels = gateCol?.labels ?? ["Ready to Ship", "Exec Review", "Blocked"];

    if (/\bany\b/i.test(lower) && subCost && subStatus && gateCol) {
      const amountMatch = /\$?(\d[\d,]*)/.exec(trimmed);
      const minCost = amountMatch ? Number(amountMatch[1]!.replace(/,/g, "")) : 15000;
      return attemptDeterministicAstRepair(
        {
          version: "1.0",
          name: "Subitem High-Cost Blocker Escalation",
          description: trimmed,
          triggerSources: ["item", "subitem"],
          actions: [
            {
              kind: "SET_COLUMN",
              targetColumnId: gateCol.id,
              expression: {
                op: "IF",
                condition: {
                  op: "ANY_WHERE",
                  source: "subitems",
                  where: {
                    kind: "AND",
                    predicates: [
                      { kind: "CMP", columnId: subCost.id, comparator: "GT", value: minCost },
                      { kind: "CMP", columnId: subStatus.id, comparator: "NEQ", value: "Approved" }
                    ]
                  }
                },
                thenExpr: { op: "LITERAL", value: labels[1] ?? labels[0]! },
                elseExpr: { op: "LITERAL", value: labels[0]! }
              }
            }
          ]
        },
        schema
      ).repairedAst;
    }

    if (gateCol && subStatus) {
      return attemptDeterministicAstRepair(
        {
          version: "1.0",
          name: "Subitem QA Release Readiness Gate",
          description: trimmed,
          triggerSources: ["item", "subitem"],
          actions: [
            {
              kind: "SET_COLUMN",
              targetColumnId: gateCol.id,
              expression: {
                op: "IF",
                condition: {
                  op: "ALL_WHERE",
                  source: "subitems",
                  requireNonEmpty: true,
                  where: {
                    kind: "CMP",
                    columnId: subStatus.id,
                    comparator: "EQ",
                    value: "Approved"
                  }
                },
                thenExpr: { op: "LITERAL", value: labels[0]! },
                elseExpr: { op: "LITERAL", value: labels[labels.length - 1]! }
              }
            }
          ]
        },
        schema
      ).repairedAst;
    }
  }

  // Pattern 3: Subitem Average Spend
  if (/\b(average|avg)\b/i.test(lower) && /\bsubitem/i.test(lower)) {
    const avgCol = pickCol(schema, ["avg_subitem_cost", "total_burn"], "numbers")!;
    const subCost = pickChildCol(schema.subitemColumns, ["sub_cost", "cost"], "numbers")!;
    const subStatus = pickChildCol(schema.subitemColumns, ["sub_status", "status"], "status");
    const subCurr = pickChildCol(schema.subitemColumns, ["sub_currency", "currency"]);
    const rates = extractCurrencyRatesFromPrompt(trimmed);

    return attemptDeterministicAstRepair(
      {
        version: "1.0",
        name: "Average Approved Subitem Cost",
        description: trimmed,
        triggerSources: ["item", "subitem"],
        actions: [
          {
            kind: "SET_COLUMN",
            targetColumnId: avgCol.id,
            expression: {
              op: "AVG_WHERE",
              source: "subitems",
              targetColumnId: subCost.id,
              onEmpty: 0,
              where: subStatus
                ? { kind: "CMP", columnId: subStatus.id, comparator: "EQ", value: "Approved" }
                : undefined,
              currencyConversion:
                subCurr && rates
                  ? { currencyColumnId: subCurr.id, rates, defaultRate: 1 }
                  : undefined
            }
          }
        ]
      },
      schema
    ).repairedAst;
  }

  // Pattern 4: Date / Business Days / SLA Breach or Add Business Days
  if (/\b(business\s*days?|sla|deadline|overdue|breach|target\s*date)\b/i.test(lower)) {
    const startCol = pickCol(schema, ["start_date", "created_date"], "date");
    const targetCol = pickCol(schema, ["target_date", "due_date"], "date");

    if (/\badd\s+(\d+)\s+business\s+days?/i.test(lower) && startCol && targetCol) {
      const m = /\badd\s+(\d+)\s+business\s+days?/i.exec(lower);
      const offset = m ? Number(m[1]) : 5;
      return attemptDeterministicAstRepair(
        {
          version: "1.0",
          name: `${offset}-Business-Day Deadline Stamper`,
          description: trimmed,
          triggerSources: ["item"],
          actions: [
            {
              kind: "SET_COLUMN",
              targetColumnId: targetCol.id,
              expression: {
                op: "ADD_BUSINESS_DAYS",
                startDate: { op: "COLUMN_REF", columnId: startCol.id },
                days: { op: "LITERAL", value: offset }
              }
            }
          ]
        },
        schema
      ).repairedAst;
    }

    const slaDaysCol = pickCol(schema, ["sla_business_days", "utilization_pct"], "numbers");
    const slaStatusCol = pickCol(schema, ["sla_status", "budget_health"], "status");
    const actions: RecipeAction[] = [];

    if (slaDaysCol && startCol && targetCol) {
      actions.push({
        kind: "SET_COLUMN",
        targetColumnId: slaDaysCol.id,
        expression: {
          op: "BUSINESS_DAYS_BETWEEN",
          startDate: { op: "COLUMN_REF", columnId: startCol.id },
          endDate: { op: "COLUMN_REF", columnId: targetCol.id }
        }
      });
    }
    const daysOnly = /\b(?:count|calculate)\s+business days between\b/i.test(lower) &&
      !/\b(?:status|breach(?:ed)?|overdue|due soon|within sla|flag|classify)\b/i.test(lower);
    if (slaStatusCol && targetCol && !daysOnly) {
      const labels = slaStatusCol.labels ?? ["Within SLA", "Due Soon", "Breached"];
      const breachedLabel = labels.find((l) => /breach|risk|late/i.test(l)) ?? labels[labels.length - 1]!;
      const soonLabel = labels.find((l) => /soon|watch/i.test(l)) ?? labels[1] ?? labels[0]!;
      const okLabel = labels.find((l) => /within|track|ok/i.test(l)) ?? labels[0]!;
      actions.push({
        kind: "SET_COLUMN",
        targetColumnId: slaStatusCol.id,
        expression: {
          op: "IF",
          condition: {
            op: "CMP",
            comparator: "LT",
            left: {
              op: "DAYS_UNTIL",
              targetDate: { op: "COLUMN_REF", columnId: targetCol.id },
              businessDaysOnly: true
            },
            right: { op: "LITERAL", value: 0 }
          },
          thenExpr: { op: "LITERAL", value: breachedLabel },
          elseExpr: {
            op: "IF",
            condition: {
              op: "CMP",
              comparator: "LTE",
              left: {
                op: "DAYS_UNTIL",
                targetDate: { op: "COLUMN_REF", columnId: targetCol.id },
                businessDaysOnly: true
              },
              right: { op: "LITERAL", value: 3 }
            },
            thenExpr: { op: "LITERAL", value: soonLabel },
            elseExpr: { op: "LITERAL", value: okLabel }
          }
        }
      });
    }

    return attemptDeterministicAstRepair(
      {
        version: "1.0",
        name: "Business-Day SLA Breach Calculator",
        description: trimmed,
        triggerSources: ["item"],
        actions
      },
      schema
    ).repairedAst;
  }

  // Pattern 5a: Tiered Sales Commission % & Payout
  if (/\b(commission|payout|tiered\s+sales|accelerator)\b/i.test(lower)) {
    const dealCol = pickCol(schema, ["deal_value", "budget"], "numbers")!;
    const rateCol = pickCol(schema, ["utilization_pct", "win_probability"], "numbers");
    const payoutCol = pickCol(schema, ["weighted_forecast", "billed_total", "total_burn"], "numbers")!;
    const tierCol = pickCol(schema, ["forecast_tier", "budget_health"], "status");

    const rateExpr: AstExpr = {
      op: "IF",
      condition: {
        op: "CMP",
        comparator: "GTE",
        left: { op: "COLUMN_REF", columnId: dealCol.id },
        right: { op: "LITERAL", value: 120000 }
      },
      thenExpr: { op: "LITERAL", value: 12 },
      elseExpr: {
        op: "IF",
        condition: {
          op: "CMP",
          comparator: "GTE",
          left: { op: "COLUMN_REF", columnId: dealCol.id },
          right: { op: "LITERAL", value: 75000 }
        },
        thenExpr: { op: "LITERAL", value: 8 },
        elseExpr: { op: "LITERAL", value: 5 }
      }
    };

    const actions: RecipeAction[] = [];
    const separateRateCol = rateCol && rateCol.id !== payoutCol.id && rateCol.id !== dealCol.id;
    if (separateRateCol) {
      actions.push({
        kind: "SET_COLUMN",
        targetColumnId: rateCol.id,
        expression: rateExpr
      });
    }

    actions.push({
      kind: "SET_COLUMN",
      targetColumnId: payoutCol.id,
      expression: {
        op: "ROUND",
        decimals: 2,
        value: {
          op: "MUL",
          left: { op: "COLUMN_REF", columnId: dealCol.id },
          right: {
            op: "DIV",
            numerator: separateRateCol
              ? { op: "COLUMN_REF", columnId: rateCol.id }
              : rateExpr,
            denominator: { op: "LITERAL", value: 100 },
            onDivideByZero: 0
          }
        }
      }
    });

    if (tierCol) {
      const labels = tierCol.labels ?? ["Commit", "Upside", "Pipeline"];
      actions.push({
        kind: "SET_COLUMN",
        targetColumnId: tierCol.id,
        expression: {
          op: "IF",
          condition: {
            op: "CMP",
            comparator: "GTE",
            left: { op: "COLUMN_REF", columnId: dealCol.id },
            right: { op: "LITERAL", value: 120000 }
          },
          thenExpr: { op: "LITERAL", value: labels[0]! },
          elseExpr: {
            op: "IF",
            condition: {
              op: "CMP",
              comparator: "GTE",
              left: { op: "COLUMN_REF", columnId: dealCol.id },
              right: { op: "LITERAL", value: 75000 }
            },
            thenExpr: { op: "LITERAL", value: labels[1] ?? labels[0]! },
            elseExpr: { op: "LITERAL", value: labels[labels.length - 1]! }
          }
        }
      });
    }

    return attemptDeterministicAstRepair(
      {
        version: "1.0",
        name: "Tiered Sales Commission % & Payout",
        description: trimmed,
        triggerSources: ["item"],
        actions
      },
      schema
    ).repairedAst;
  }

  // Pattern 5: Weighted Sales Pipeline / Forecast
  if (/\b(weighted|pipeline|probability|forecast|deal\s*value)\b/i.test(lower) && !/\bmargin\b/i.test(lower)) {
    const dealCol = pickCol(schema, ["deal_value", "budget"], "numbers")!;
    const probCol = pickCol(schema, ["win_probability", "utilization_pct"], "numbers")!;
    const outCol = pickCol(schema, ["weighted_forecast", "total_burn"], "numbers")!;
    const tierCol = pickCol(schema, ["forecast_tier", "budget_health"], "status");

    const actions: RecipeAction[] = [
      {
        kind: "SET_COLUMN",
        targetColumnId: outCol.id,
        expression: {
          op: "ROUND",
          decimals: 2,
          value: {
            op: "MUL",
            left: { op: "COLUMN_REF", columnId: dealCol.id },
            right: {
              op: "DIV",
              numerator: { op: "COLUMN_REF", columnId: probCol.id },
              denominator: { op: "LITERAL", value: 100 },
              onDivideByZero: 0
            }
          }
        }
      }
    ];

    if (tierCol) {
      const labels = tierCol.labels ?? ["Commit", "Upside", "Pipeline"];
      actions.push({
        kind: "SET_COLUMN",
        targetColumnId: tierCol.id,
        expression: {
          op: "IF",
          condition: {
            op: "CMP",
            comparator: "GTE",
            left: { op: "COLUMN_REF", columnId: probCol.id },
            right: { op: "LITERAL", value: 80 }
          },
          thenExpr: { op: "LITERAL", value: labels[0]! },
          elseExpr: {
            op: "IF",
            condition: {
              op: "CMP",
              comparator: "GTE",
              left: { op: "COLUMN_REF", columnId: probCol.id },
              right: { op: "LITERAL", value: 50 }
            },
            thenExpr: { op: "LITERAL", value: labels[1] ?? labels[0]! },
            elseExpr: { op: "LITERAL", value: labels[labels.length - 1]! }
          }
        }
      });
    }

    return attemptDeterministicAstRepair(
      {
        version: "1.0",
        name: "Weighted Sales Pipeline Forecast",
        description: trimmed,
        triggerSources: ["item"],
        actions
      },
      schema
    ).repairedAst;
  }

  // Pattern 6: SKU / Project Code / Regex Hygiene (only when a text target column exists)
  if (/\b(sku|code|concat|regex|extract|uppercase)\b/i.test(lower)) {
    const skuCol = pickCol(schema, ["project_sku", "external_ref"], "text");
    if (skuCol) {
      const deptCol = pickCol(schema, ["dept_code"], "text");
      const quarterCol = pickCol(schema, ["fiscal_quarter"], "text");
      const extCol = pickCol(schema, ["external_ref"], "text");

      if (/\binv-/i.test(lower) && extCol) {
        return attemptDeterministicAstRepair(
          {
            version: "1.0",
            name: "Invoice Reference Extractor",
            description: trimmed,
            triggerSources: ["item"],
            actions: [
              {
                kind: "SET_COLUMN",
                targetColumnId: skuCol.id,
                expression: {
                  op: "COALESCE",
                  args: [
                    {
                      op: "REGEX_EXTRACT",
                      value: { op: "COLUMN_REF", columnId: extCol.id },
                      pattern: "INV-[0-9]{4}"
                    },
                    {
                      op: "CONCAT",
                      args: [
                        { op: "LITERAL", value: "PENDING-" },
                        deptCol
                          ? { op: "UPPER", value: { op: "TRIM", value: { op: "COLUMN_REF", columnId: deptCol.id } } }
                          : { op: "LITERAL", value: "OPS" }
                      ]
                    }
                  ]
                }
              }
            ]
          },
          schema
        ).repairedAst;
      }

      return attemptDeterministicAstRepair(
        {
          version: "1.0",
          name: "Auto-SKU & Project Code Generator",
          description: trimmed,
          triggerSources: ["item"],
          actions: [
            {
              kind: "SET_COLUMN",
              targetColumnId: skuCol.id,
              expression: {
                op: "CONCAT",
                args: [
                  deptCol
                    ? { op: "UPPER", value: { op: "TRIM", value: { op: "COLUMN_REF", columnId: deptCol.id } } }
                    : { op: "LITERAL", value: "PRJ" },
                  { op: "LITERAL", value: "-" },
                  {
                    op: "UPPER",
                    value: {
                      op: "REGEX_EXTRACT",
                      value: { op: "ITEM_NAME" },
                      pattern: "^[A-Za-z0-9]+",
                      fallback: "ITEM"
                    }
                  },
                  { op: "LITERAL", value: "-" },
                  quarterCol
                    ? {
                        op: "COALESCE",
                        args: [
                          { op: "UPPER", value: { op: "TRIM", value: { op: "COLUMN_REF", columnId: quarterCol.id } } },
                          { op: "LITERAL", value: "Q4" }
                        ]
                      }
                    : { op: "LITERAL", value: "Q4" }
                ]
              }
            }
          ]
        },
        schema
      ).repairedAst;
    }
  }

  // Pattern 7: Margin / Clamp Percentage
  if (/\b(margin)\b/i.test(lower)) {
    return attemptDeterministicAstRepair(
      structuredClone(
        VERIFIED_RECIPE_TEMPLATES.find((t) => t.id === "gross-margin-guardrail")!.ast
      ),
      schema
    ).repairedAst;
  }

  if (/\b(clamp)\b/i.test(lower)) {
    return attemptDeterministicAstRepair(
      structuredClone(
        VERIFIED_RECIPE_TEMPLATES.find((t) => t.id === "clamped-budget-utilization-score")!.ast
      ),
      schema
    ).repairedAst;
  }

  // Default Flagship Pattern: Subitem Filtered Cost Rollup + Currency Conversion + Budget Health Threshold Flip
  const burnCol = pickCol(schema, ["total_burn", "weighted_forecast"], "numbers")!;
  const budgetCol = pickCol(schema, ["budget", "deal_value"], "numbers")!;
  const healthCol = pickCol(schema, ["budget_health", "sla_status"], "status");
  const utilCol = pickCol(schema, ["utilization_pct"], "numbers");
  const subCost = pickChildCol(schema.subitemColumns, ["sub_cost", "cost"], "numbers");
  const subStatus = pickChildCol(schema.subitemColumns, ["sub_status", "status"], "status");
  const subCurr = pickChildCol(schema.subitemColumns, ["sub_currency", "currency"]);

  const thresholdPct = extractPercentageThreshold(trimmed, 85);
  const thresholdRatio = Math.round((thresholdPct / 100) * 10000) / 10000;
  const watchRatio = Math.round(Math.max(0.5, thresholdRatio - 0.2) * 10000) / 10000;
  const rates = extractCurrencyRatesFromPrompt(trimmed, { USD: 1, EUR: 1.08, GBP: 1.27 });

  const actions: RecipeAction[] = [];

  if (burnCol && subCost) {
    actions.push({
      kind: "SET_COLUMN",
      targetColumnId: burnCol.id,
      expression: {
        op: "SUM_WHERE",
        source: "subitems",
        targetColumnId: subCost.id,
        where: subStatus
          ? {
              kind: "CMP",
              columnId: subStatus.id,
              comparator: "EQ",
              value: "Approved"
            }
          : undefined,
        currencyConversion:
          subCurr && rates
            ? {
                currencyColumnId: subCurr.id,
                rates,
                defaultRate: 1
              }
            : undefined
      }
    });
  }

  if (utilCol && burnCol && budgetCol && utilCol.id !== burnCol.id) {
    actions.push({
      kind: "SET_COLUMN",
      targetColumnId: utilCol.id,
      expression: {
        op: "ROUND",
        decimals: 1,
        value: {
          op: "PCT",
          part: { op: "COLUMN_REF", columnId: burnCol.id },
          whole: { op: "COLUMN_REF", columnId: budgetCol.id },
          onDivideByZero: 0
        }
      }
    });
  }

  if (healthCol && burnCol && budgetCol) {
    const labels = healthCol.labels ?? ["On Track", "Watch", "At Risk"];
    const riskLabel = labels.find((l) => /risk|breach|red/i.test(l)) ?? labels[labels.length - 1]!;
    const watchLabel = labels.find((l) => /watch|soon|warn/i.test(l)) ?? labels[1] ?? labels[0]!;
    const okLabel = labels.find((l) => /track|ok|within/i.test(l)) ?? labels[0]!;

    actions.push({
      kind: "IF_ELSE",
      condition: {
        op: "LOGIC",
        operator: "AND",
        args: [
          {
            op: "CMP",
            comparator: "GT",
            left: { op: "COLUMN_REF", columnId: budgetCol.id },
            right: { op: "LITERAL", value: 0 }
          },
          {
            op: "CMP",
            comparator: "GT",
            left: { op: "COLUMN_REF", columnId: burnCol.id },
            right: {
              op: "MUL",
              left: { op: "COLUMN_REF", columnId: budgetCol.id },
              right: { op: "LITERAL", value: thresholdRatio }
            }
          }
        ]
      },
      thenActions: [
        {
          kind: "SET_COLUMN",
          targetColumnId: healthCol.id,
          expression: { op: "LITERAL", value: riskLabel }
        }
      ],
      elseActions: [
        {
          kind: "SET_COLUMN",
          targetColumnId: healthCol.id,
          expression: {
            op: "IF",
            condition: {
              op: "LOGIC",
              operator: "AND",
              args: [
                {
                  op: "CMP",
                  comparator: "GT",
                  left: { op: "COLUMN_REF", columnId: budgetCol.id },
                  right: { op: "LITERAL", value: 0 }
                },
                {
                  op: "CMP",
                  comparator: "GT",
                  left: { op: "COLUMN_REF", columnId: burnCol.id },
                  right: {
                    op: "MUL",
                    left: { op: "COLUMN_REF", columnId: budgetCol.id },
                    right: { op: "LITERAL", value: watchRatio }
                  }
                }
              ]
            },
            thenExpr: { op: "LITERAL", value: watchLabel },
            elseExpr: { op: "LITERAL", value: okLabel }
          }
        }
      ]
    });
  }

  return attemptDeterministicAstRepair(
    {
      version: "1.0",
      name: `Subitem Approved Burn & ${thresholdPct}% Budget Health Rule`,
      description: trimmed,
      triggerSources: ["item", "subitem"],
      actions
    },
    schema
  ).repairedAst;
}
