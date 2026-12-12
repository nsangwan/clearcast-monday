import type { ClearCastRecipeAst } from "../ast/types";

export interface VerifiedRecipeTemplate {
  id: string;
  category: "Finance & Rollups" | "Sales & RevOps" | "SLA & Operations" | "Data Hygiene";
  title: string;
  plainEnglishPrompt: string;
  whyItMatters: string;
  operatorsShowcased: string[];
  ast: ClearCastRecipeAst;
}

export const VERIFIED_RECIPE_TEMPLATES: VerifiedRecipeTemplate[] = [
  {
    id: "subitem-budget-burn-health",
    category: "Finance & Rollups",
    title: "Subitem Filtered Budget Burn & Health Status",
    plainEnglishPrompt:
      "Sum Subitem Cost where Status is Approved, convert EUR rows at 1.08 and GBP rows at 1.27, write to parent Total Burn, and flip Budget Health to At Risk when Total Burn exceeds 85% of Budget (or Watch above 65%).",
    whyItMatters:
      "Replaces manual multi-currency subitem spreadsheets and triggers real monday.com status automations when approved spend crosses 85% of budget.",
    operatorsShowcased: ["SUM_WHERE", "Currency Rates", "PCT", "IF_ELSE"],
    ast: {
      version: "1.0",
      name: "Subitem Filtered Budget Burn & Health Status",
      description:
        "Aggregates Approved subitem costs with EUR (1.08) and GBP (1.27) conversion into Total Burn, computes Utilization %, and updates Budget Health.",
      triggerSources: ["item", "subitem"],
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
        },
        {
          kind: "SET_COLUMN",
          targetColumnId: "utilization_pct",
          expression: {
            op: "ROUND",
            decimals: 1,
            value: {
              op: "PCT",
              part: { op: "COLUMN_REF", columnId: "total_burn" },
              whole: { op: "COLUMN_REF", columnId: "budget" },
              onDivideByZero: 0
            }
          }
        },
        {
          kind: "IF_ELSE",
          condition: {
            op: "LOGIC",
            operator: "AND",
            args: [
              {
                op: "CMP",
                comparator: "GT",
                left: { op: "COLUMN_REF", columnId: "budget" },
                right: { op: "LITERAL", value: 0 }
              },
              {
                op: "CMP",
                comparator: "GT",
                left: { op: "COLUMN_REF", columnId: "total_burn" },
                right: {
                  op: "MUL",
                  left: { op: "COLUMN_REF", columnId: "budget" },
                  right: { op: "LITERAL", value: 0.85 }
                }
              }
            ]
          },
          thenActions: [
            {
              kind: "SET_COLUMN",
              targetColumnId: "budget_health",
              expression: { op: "LITERAL", value: "At Risk" }
            }
          ],
          elseActions: [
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
                      comparator: "GT",
                      left: { op: "COLUMN_REF", columnId: "budget" },
                      right: { op: "LITERAL", value: 0 }
                    },
                    {
                      op: "CMP",
                      comparator: "GT",
                      left: { op: "COLUMN_REF", columnId: "total_burn" },
                      right: {
                        op: "MUL",
                        left: { op: "COLUMN_REF", columnId: "budget" },
                        right: { op: "LITERAL", value: 0.65 }
                      }
                    }
                  ]
                },
                thenExpr: { op: "LITERAL", value: "Watch" },
                elseExpr: { op: "LITERAL", value: "On Track" }
              }
            }
          ]
        }
      ]
    }
  },
  {
    id: "weighted-sales-pipeline-forecast",
    category: "Sales & RevOps",
    title: "Weighted Sales Pipeline Forecast & Commit Tier",
    plainEnglishPrompt:
      "Multiply Deal Value by Win Probability divided by 100 rounded to 2 decimals into Weighted Forecast, and set Forecast Tier to Commit at 80%+ probability, Upside at 50%+, otherwise Pipeline.",
    whyItMatters:
      "Writes real numeric Weighted Forecast values that native monday dashboards and CRM integrations can sum across boards.",
    operatorsShowcased: ["MUL", "DIV", "ROUND", "IF"],
    ast: {
      version: "1.0",
      name: "Weighted Sales Pipeline Forecast & Commit Tier",
      description:
        "Calculates Deal Value × (Win Probability / 100) into Weighted Forecast and classifies Forecast Tier.",
      triggerSources: ["item"],
      actions: [
        {
          kind: "SET_COLUMN",
          targetColumnId: "weighted_forecast",
          expression: {
            op: "ROUND",
            decimals: 2,
            value: {
              op: "MUL",
              left: { op: "COLUMN_REF", columnId: "deal_value" },
              right: {
                op: "DIV",
                numerator: { op: "COLUMN_REF", columnId: "win_probability" },
                denominator: { op: "LITERAL", value: 100 },
                onDivideByZero: 0
              }
            }
          }
        },
        {
          kind: "SET_COLUMN",
          targetColumnId: "forecast_tier",
          expression: {
            op: "IF",
            condition: {
              op: "CMP",
              comparator: "GTE",
              left: { op: "COLUMN_REF", columnId: "win_probability" },
              right: { op: "LITERAL", value: 80 }
            },
            thenExpr: { op: "LITERAL", value: "Commit" },
            elseExpr: {
              op: "IF",
              condition: {
                op: "CMP",
                comparator: "GTE",
                left: { op: "COLUMN_REF", columnId: "win_probability" },
                right: { op: "LITERAL", value: 50 }
              },
              thenExpr: { op: "LITERAL", value: "Upside" },
              elseExpr: { op: "LITERAL", value: "Pipeline" }
            }
          }
        }
      ]
    }
  },
  {
    id: "business-day-sla-breach-calculator",
    category: "SLA & Operations",
    title: "Business-Day SLA Breach & Due-Soon Escalator",
    plainEnglishPrompt:
      "Compute working business days between Start Date and Target Date into SLA Business Days, and flip SLA Status to Breached when Target Date is past due, Due Soon within 3 business days, else Within SLA.",
    whyItMatters:
      "Excludes weekends and holidays deterministically so client SLAs never misfire on Monday mornings.",
    operatorsShowcased: ["BUSINESS_DAYS_BETWEEN", "DAYS_UNTIL", "IF"],
    ast: {
      version: "1.0",
      name: "Business-Day SLA Breach & Due-Soon Escalator",
      description:
        "Calculates business days between Start Date and Target Date and updates SLA Status from remaining business days.",
      triggerSources: ["item"],
      actions: [
        {
          kind: "SET_COLUMN",
          targetColumnId: "sla_business_days",
          expression: {
            op: "BUSINESS_DAYS_BETWEEN",
            startDate: { op: "COLUMN_REF", columnId: "start_date" },
            endDate: { op: "COLUMN_REF", columnId: "target_date" }
          }
        },
        {
          kind: "SET_COLUMN",
          targetColumnId: "sla_status",
          expression: {
            op: "IF",
            condition: {
              op: "CMP",
              comparator: "LT",
              left: {
                op: "DAYS_UNTIL",
                targetDate: { op: "COLUMN_REF", columnId: "target_date" },
                businessDaysOnly: true
              },
              right: { op: "LITERAL", value: 0 }
            },
            thenExpr: { op: "LITERAL", value: "Breached" },
            elseExpr: {
              op: "IF",
              condition: {
                op: "CMP",
                comparator: "LTE",
                left: {
                  op: "DAYS_UNTIL",
                  targetDate: { op: "COLUMN_REF", columnId: "target_date" },
                  businessDaysOnly: true
                },
                right: { op: "LITERAL", value: 3 }
              },
              thenExpr: { op: "LITERAL", value: "Due Soon" },
              elseExpr: { op: "LITERAL", value: "Within SLA" }
            }
          }
        }
      ]
    }
  },
  {
    id: "cross-board-invoice-rollup",
    category: "Finance & Rollups",
    title: "Cross-Board Paid & Approved Invoice Rollup",
    plainEnglishPrompt:
      "Sum Connected Invoice Amount where Invoice Status is Paid or Approved (converting EUR at 1.08) into Billed Total, and write Deal Value minus Billed Total (floored at 0) into Remaining Retainer.",
    whyItMatters:
      "Eliminates mirror-column blind spots by writing real numeric Billed Total and Remaining Retainer columns on the parent project.",
    operatorsShowcased: ["SUM_WHERE (connected_items)", "IN", "SUB", "MAX"],
    ast: {
      version: "1.0",
      name: "Cross-Board Paid & Approved Invoice Rollup",
      description:
        "Sums Paid and Approved connected invoices with EUR conversion into Billed Total and computes Remaining Retainer.",
      triggerSources: ["item", "connected_item"],
      actions: [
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
            },
            currencyConversion: {
              currencyColumnId: "inv_currency",
              rates: { USD: 1, EUR: 1.08, GBP: 1.27 },
              defaultRate: 1
            }
          }
        },
        {
          kind: "SET_COLUMN",
          targetColumnId: "remaining_retainer",
          expression: {
            op: "MAX",
            args: [
              { op: "LITERAL", value: 0 },
              {
                op: "SUB",
                left: { op: "COLUMN_REF", columnId: "deal_value" },
                right: { op: "COLUMN_REF", columnId: "billed_total" }
              }
            ]
          }
        }
      ]
    }
  },
  {
    id: "auto-sku-project-code-generator",
    category: "Data Hygiene",
    title: "Auto-SKU & Standardized Project Code Generator",
    plainEnglishPrompt:
      "Build Project SKU by joining uppercase trimmed Dept Code, the first word extracted from Item Name, and Fiscal Quarter separated by hyphens.",
    whyItMatters:
      "Generates clean, searchable ERP/Jira keys in a real Text column whenever new items are created or moved.",
    operatorsShowcased: ["CONCAT", "UPPER", "TRIM", "REGEX_EXTRACT"],
    ast: {
      version: "1.0",
      name: "Auto-SKU & Standardized Project Code Generator",
      description:
        "Formats standardized UPPER(TRIM(Dept))-<FirstWord>-<Quarter> SKU codes into Project SKU.",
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
                op: "UPPER",
                value: {
                  op: "REGEX_EXTRACT",
                  value: { op: "ITEM_NAME" },
                  pattern: "^[A-Za-z0-9]+",
                  fallback: "PROJ"
                }
              },
              { op: "LITERAL", value: "-" },
              {
                op: "COALESCE",
                args: [
                  { op: "UPPER", value: { op: "TRIM", value: { op: "COLUMN_REF", columnId: "fiscal_quarter" } } },
                  { op: "LITERAL", value: "Q4" }
                ]
              }
            ]
          }
        }
      ]
    }
  },
  {
    id: "subitem-qa-release-readiness-gate",
    category: "SLA & Operations",
    title: "Subitem QA All-Approved Release Readiness Gate",
    plainEnglishPrompt:
      "Flip Release Gate to Ready to Ship only when every subitem has Status Approved (with at least 1 subitem), otherwise set Release Gate to Blocked.",
    whyItMatters:
      "Prevents premature release sign-offs when zero subitems exist or a single subitem is still Pending or Rejected.",
    operatorsShowcased: ["ALL_WHERE", "IF"],
    ast: {
      version: "1.0",
      name: "Subitem QA All-Approved Release Readiness Gate",
      description:
        "Sets Release Gate to Ready to Ship when all non-empty subitems are Approved, otherwise Blocked.",
      triggerSources: ["item", "subitem"],
      actions: [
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
            elseExpr: { op: "LITERAL", value: "Blocked" }
          }
        }
      ]
    }
  },
  {
    id: "gross-margin-guardrail",
    category: "Finance & Rollups",
    title: "Gross Margin % & Low-Margin Risk Alert",
    plainEnglishPrompt:
      "Compute Gross Margin % as ((Deal Value - Total Burn) / Deal Value) * 100 with zero-division guard, and set Budget Health to At Risk if Gross Margin % drops below 30%.",
    whyItMatters:
      "Protects service delivery margins automatically, safely handling $0 internal sandbox projects without #DIV/0! crashes.",
    operatorsShowcased: ["PCT", "SUB", "ROUND", "Zero-Division Guard"],
    ast: {
      version: "1.0",
      name: "Gross Margin % & Low-Margin Risk Alert",
      description:
        "Computes Gross Margin % safely and flags projects under 30% margin as At Risk.",
      triggerSources: ["item"],
      actions: [
        {
          kind: "SET_COLUMN",
          targetColumnId: "gross_margin_pct",
          expression: {
            op: "ROUND",
            decimals: 1,
            value: {
              op: "PCT",
              part: {
                op: "SUB",
                left: { op: "COLUMN_REF", columnId: "deal_value" },
                right: { op: "COLUMN_REF", columnId: "total_burn" }
              },
              whole: { op: "COLUMN_REF", columnId: "deal_value" },
              onDivideByZero: 0
            }
          }
        },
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
                  comparator: "GT",
                  left: { op: "COLUMN_REF", columnId: "deal_value" },
                  right: { op: "LITERAL", value: 0 }
                },
                {
                  op: "CMP",
                  comparator: "LT",
                  left: { op: "COLUMN_REF", columnId: "gross_margin_pct" },
                  right: { op: "LITERAL", value: 30 }
                }
              ]
            },
            thenExpr: { op: "LITERAL", value: "At Risk" },
            elseExpr: { op: "LITERAL", value: "On Track" }
          }
        }
      ]
    }
  },
  {
    id: "sla-target-deadline-stamper",
    category: "SLA & Operations",
    title: "10-Business-Day Target Deadline Auto-Stamper",
    plainEnglishPrompt:
      "Add 10 business days (skipping weekends and board holidays) to Start Date and write the ISO date to Target Date.",
    whyItMatters:
      "Stamps real Date columns that drive native monday calendar views, Gantt dependencies, and reminder automations.",
    operatorsShowcased: ["ADD_BUSINESS_DAYS", "FORMAT_ISO_DATE"],
    ast: {
      version: "1.0",
      name: "10-Business-Day Target Deadline Auto-Stamper",
      description: "Advances Start Date by 10 business days skipping weekends and holidays.",
      triggerSources: ["item"],
      actions: [
        {
          kind: "SET_COLUMN",
          targetColumnId: "target_date",
          expression: {
            op: "ADD_BUSINESS_DAYS",
            startDate: { op: "COLUMN_REF", columnId: "start_date" },
            days: { op: "LITERAL", value: 10 }
          }
        }
      ]
    }
  },
  {
    id: "high-cost-unapproved-blocker-detector",
    category: "SLA & Operations",
    title: "High-Value Unapproved Subitem Escalation Detector",
    plainEnglishPrompt:
      "If any subitem has Cost above $15,000 and Status not equal to Approved, escalate Release Gate to Exec Review, else Ready to Ship.",
    whyItMatters:
      "Surfaces unapproved >$15k vendor commitments to executive reviewers immediately before procurement lock-in.",
    operatorsShowcased: ["ANY_WHERE", "AND", "IF"],
    ast: {
      version: "1.0",
      name: "High-Value Unapproved Subitem Escalation Detector",
      description:
        "Escalates Release Gate to Exec Review if any subitem > $15,000 is not yet Approved.",
      triggerSources: ["item", "subitem"],
      actions: [
        {
          kind: "SET_COLUMN",
          targetColumnId: "release_gate",
          expression: {
            op: "IF",
            condition: {
              op: "ANY_WHERE",
              source: "subitems",
              where: {
                kind: "AND",
                predicates: [
                  {
                    kind: "CMP",
                    columnId: "sub_cost",
                    comparator: "GT",
                    value: 15000
                  },
                  {
                    kind: "CMP",
                    columnId: "sub_status",
                    comparator: "NEQ",
                    value: "Approved"
                  }
                ]
              }
            },
            thenExpr: { op: "LITERAL", value: "Exec Review" },
            elseExpr: { op: "LITERAL", value: "Ready to Ship" }
          }
        }
      ]
    }
  },
  {
    id: "average-approved-vendor-spend",
    category: "Finance & Rollups",
    title: "Average Approved Subitem Cost Benchmark",
    plainEnglishPrompt:
      "Calculate the average Cost of Approved subitems (converting EUR at 1.08 and GBP at 1.27, defaulting to 0 when empty) into Avg Subitem Cost.",
    whyItMatters:
      "Benchmarks mean work-package spend across departments without breaking when a newly created item has zero subitems.",
    operatorsShowcased: ["AVG_WHERE", "Currency Rates", "Empty Fallback"],
    ast: {
      version: "1.0",
      name: "Average Approved Subitem Cost Benchmark",
      description:
        "Computes currency-normalized average Cost across Approved subitems into Avg Subitem Cost.",
      triggerSources: ["item", "subitem"],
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
            },
            currencyConversion: {
              currencyColumnId: "sub_currency",
              rates: { USD: 1, EUR: 1.08, GBP: 1.27 },
              defaultRate: 1
            }
          }
        }
      ]
    }
  },
  {
    id: "external-invoice-id-extractor",
    category: "Data Hygiene",
    title: "Invoice Reference Extractor with Dept Fallback",
    plainEnglishPrompt:
      "Extract INV-XXXX pattern from External Ref into Project SKU, or fall back to PENDING-<UPPER(TRIM(Dept Code))> when no invoice tag is present.",
    whyItMatters:
      "Normalizes messy free-text PO/contract notes into clean invoice IDs ready for NetSuite or QuickBooks reconciliation.",
    operatorsShowcased: ["REGEX_EXTRACT", "COALESCE", "CONCAT", "UPPER", "TRIM"],
    ast: {
      version: "1.0",
      name: "Invoice Reference Extractor with Dept Fallback",
      description:
        "Extracts INV-dddd from External Ref or generates PENDING-<DEPT> fallback.",
      triggerSources: ["item"],
      actions: [
        {
          kind: "SET_COLUMN",
          targetColumnId: "project_sku",
          expression: {
            op: "COALESCE",
            args: [
              {
                op: "REGEX_EXTRACT",
                value: { op: "COLUMN_REF", columnId: "external_ref" },
                pattern: "INV-[0-9]{4}"
              },
              {
                op: "CONCAT",
                args: [
                  { op: "LITERAL", value: "PENDING-" },
                  {
                    op: "UPPER",
                    value: { op: "TRIM", value: { op: "COLUMN_REF", columnId: "dept_code" } }
                  }
                ]
              }
            ]
          }
        }
      ]
    }
  },
  {
    id: "clamped-budget-utilization-score",
    category: "Finance & Rollups",
    title: "Clamped 0–150% Budget Utilization Score",
    plainEnglishPrompt:
      "Compute Total Burn as a percentage of Budget, round to 1 decimal, and clamp between 0 and 150 into Utilization % so chart outliers never skew executive widgets.",
    whyItMatters:
      "Keeps monday dashboard battery and chart widgets clean by bounding extreme percentage outliers between 0% and 150%.",
    operatorsShowcased: ["CLAMP", "ROUND", "PCT", "MIN/MAX Safety"],
    ast: {
      version: "1.0",
      name: "Clamped 0–150% Budget Utilization Score",
      description: "Computes clamped [0, 150] budget utilization percentage.",
      triggerSources: ["item"],
      actions: [
        {
          kind: "SET_COLUMN",
          targetColumnId: "utilization_pct",
          expression: {
            op: "CLAMP",
            value: {
              op: "ROUND",
              decimals: 1,
              value: {
                op: "PCT",
                part: { op: "COLUMN_REF", columnId: "total_burn" },
                whole: { op: "COLUMN_REF", columnId: "budget" },
                onDivideByZero: 0
              }
            },
            min: { op: "LITERAL", value: 0 },
            max: { op: "LITERAL", value: 150 }
          }
        }
      ]
    }
  }
];
