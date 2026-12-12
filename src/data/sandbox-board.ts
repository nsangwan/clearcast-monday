import type { BoardSchema, MondayBoardItem } from "../ast/types";

export const DEFAULT_SANDBOX_BOARD_ID = "monday-portfolio-2027";

export const DEFAULT_SANDBOX_SCHEMA: BoardSchema = {
  boardId: DEFAULT_SANDBOX_BOARD_ID,
  boardName: "Q4 Revenue Delivery & Subitem Cost Rollup Board",
  referenceDate: "2026-12-12",
  holidays: ["2026-12-25", "2027-01-01"],
  columns: [
    { id: "budget", title: "Budget", type: "numbers", unit: "$" },
    { id: "total_burn", title: "Total Burn", type: "numbers", unit: "$" },
    {
      id: "budget_health",
      title: "Budget Health",
      type: "status",
      labels: ["On Track", "Watch", "At Risk"]
    },
    { id: "utilization_pct", title: "Utilization %", type: "numbers", unit: "%" },
    { id: "deal_value", title: "Deal Value", type: "numbers", unit: "$" },
    { id: "win_probability", title: "Win Probability", type: "numbers", unit: "%" },
    { id: "weighted_forecast", title: "Weighted Forecast", type: "numbers", unit: "$" },
    {
      id: "forecast_tier",
      title: "Forecast Tier",
      type: "status",
      labels: ["Commit", "Upside", "Pipeline"]
    },
    { id: "gross_margin_pct", title: "Gross Margin %", type: "numbers", unit: "%" },
    { id: "start_date", title: "Start Date", type: "date" },
    { id: "target_date", title: "Target Date", type: "date" },
    { id: "sla_business_days", title: "SLA Business Days", type: "numbers", unit: "days" },
    {
      id: "sla_status",
      title: "SLA Status",
      type: "status",
      labels: ["Within SLA", "Due Soon", "Breached"]
    },
    { id: "dept_code", title: "Dept Code", type: "text" },
    { id: "fiscal_quarter", title: "Fiscal Quarter", type: "text" },
    { id: "external_ref", title: "External Ref", type: "text" },
    { id: "project_sku", title: "Project SKU", type: "text" },
    { id: "billed_total", title: "Billed Total", type: "numbers", unit: "$" },
    { id: "remaining_retainer", title: "Remaining Retainer", type: "numbers", unit: "$" },
    { id: "avg_subitem_cost", title: "Avg Subitem Cost", type: "numbers", unit: "$" },
    {
      id: "release_gate",
      title: "Release Gate",
      type: "status",
      labels: ["Ready to Ship", "Exec Review", "Blocked"]
    }
  ],
  subitemColumns: [
    { id: "sub_cost", title: "Cost", type: "numbers", unit: "$" },
    { id: "sub_currency", title: "Currency", type: "text" },
    {
      id: "sub_status",
      title: "Status",
      type: "status",
      labels: ["Approved", "Pending", "Rejected"]
    },
    { id: "sub_owner", title: "Owner", type: "text" }
  ],
  connectedBoardColumns: [
    { id: "inv_amount", title: "Invoice Amount", type: "numbers", unit: "$" },
    { id: "inv_currency", title: "Invoice Currency", type: "text" },
    {
      id: "inv_status",
      title: "Invoice Status",
      type: "status",
      labels: ["Paid", "Approved", "Draft", "Disputed"]
    }
  ]
};

export const DEFAULT_SANDBOX_ITEMS: MondayBoardItem[] = [
  {
    id: "item-101",
    name: "Atlas Core SSO Migration",
    values: {
      budget: 50000,
      total_burn: 18000,
      budget_health: "On Track",
      utilization_pct: 36,
      deal_value: 85000,
      win_probability: 90,
      weighted_forecast: 0,
      forecast_tier: "Pipeline",
      gross_margin_pct: 0,
      start_date: "2026-12-01",
      target_date: "2026-12-10",
      sla_business_days: 0,
      sla_status: "Within SLA",
      dept_code: " eng ",
      fiscal_quarter: "Q4",
      external_ref: "PO-9921 / INV-4410",
      project_sku: "",
      billed_total: 0,
      remaining_retainer: 0,
      avg_subitem_cost: 0,
      release_gate: "Blocked"
    },
    subitems: [
      {
        id: "sub-101-1",
        name: "Okta SAML Integration",
        values: { sub_cost: 22000, sub_currency: "USD", sub_status: "Approved", sub_owner: "Maya" }
      },
      {
        id: "sub-101-2",
        name: "Frankfurt Penetration Test",
        values: { sub_cost: 21000, sub_currency: "EUR", sub_status: "Approved", sub_owner: "Lukas" }
      },
      {
        id: "sub-101-3",
        name: "Optional Hardware Keys",
        values: { sub_cost: 6500, sub_currency: "USD", sub_status: "Rejected", sub_owner: "Maya" }
      }
    ],
    connectedItems: [
      {
        id: "inv-1",
        name: "Milestone 1 Invoice",
        values: { inv_amount: 30000, inv_currency: "USD", inv_status: "Paid" }
      },
      {
        id: "inv-2",
        name: "Milestone 2 Invoice",
        values: { inv_amount: 15000, inv_currency: "EUR", inv_status: "Approved" }
      }
    ]
  },
  {
    id: "item-102",
    name: "Beacon EMEA Data Residency",
    values: {
      budget: 80000,
      total_burn: 32000,
      budget_health: "On Track",
      utilization_pct: 40,
      deal_value: 140000,
      win_probability: 75,
      weighted_forecast: 0,
      forecast_tier: "Pipeline",
      gross_margin_pct: 0,
      start_date: "2026-12-03",
      target_date: "2026-12-15",
      sla_business_days: 0,
      sla_status: "Within SLA",
      dept_code: "sec",
      fiscal_quarter: "Q4",
      external_ref: "Contract #INV-7823",
      project_sku: "",
      billed_total: 0,
      remaining_retainer: 0,
      avg_subitem_cost: 0,
      release_gate: "Blocked"
    },
    subitems: [
      {
        id: "sub-102-1",
        name: "EU Sovereign Cluster",
        values: { sub_cost: 35000, sub_currency: "EUR", sub_status: "Approved", sub_owner: "Elena" }
      },
      {
        id: "sub-102-2",
        name: "UK Legal Audit",
        values: { sub_cost: 14000, sub_currency: "GBP", sub_status: "Approved", sub_owner: "Oliver" }
      },
      {
        id: "sub-102-3",
        name: "DR Failover Drill",
        values: { sub_cost: 18000, sub_currency: "USD", sub_status: "Pending", sub_owner: "Elena" }
      }
    ],
    connectedItems: [
      {
        id: "inv-3",
        name: "Retainer Deposit",
        values: { inv_amount: 50000, inv_currency: "USD", inv_status: "Paid" }
      },
      {
        id: "inv-4",
        name: "Draft Change Order",
        values: { inv_amount: 20000, inv_currency: "USD", inv_status: "Draft" }
      }
    ]
  },
  {
    id: "item-103",
    name: "Cobalt Analytics Warehouse",
    values: {
      budget: 60000,
      total_burn: 10000,
      budget_health: "On Track",
      utilization_pct: 16.6,
      deal_value: 95000,
      win_probability: 60,
      weighted_forecast: 0,
      forecast_tier: "Pipeline",
      gross_margin_pct: 0,
      start_date: "2026-12-07",
      target_date: "2026-12-23",
      sla_business_days: 0,
      sla_status: "Within SLA",
      dept_code: "data",
      fiscal_quarter: "Q1",
      external_ref: "No invoice tag yet",
      project_sku: "",
      billed_total: 0,
      remaining_retainer: 0,
      avg_subitem_cost: 0,
      release_gate: "Blocked"
    },
    subitems: [
      {
        id: "sub-103-1",
        name: "dbt Incremental Models",
        values: { sub_cost: 16000, sub_currency: "USD", sub_status: "Approved", sub_owner: "Priya" }
      },
      {
        id: "sub-103-2",
        name: "BI Semantic Layer",
        values: { sub_cost: 12000, sub_currency: "USD", sub_status: "Approved", sub_owner: "Noah" }
      }
    ],
    connectedItems: [
      {
        id: "inv-5",
        name: "Kickoff Retainer",
        values: { inv_amount: 28000, inv_currency: "USD", inv_status: "Paid" }
      }
    ]
  },
  {
    id: "item-104",
    name: "Delta Zero-Budget Sandbox POC",
    values: {
      budget: 0,
      total_burn: 0,
      budget_health: "On Track",
      utilization_pct: 0,
      deal_value: 0,
      win_probability: 35,
      weighted_forecast: 0,
      forecast_tier: "Pipeline",
      gross_margin_pct: 0,
      start_date: "2026-12-10",
      target_date: "2026-12-28",
      sla_business_days: 0,
      sla_status: "Within SLA",
      dept_code: "rnd",
      fiscal_quarter: "Q1",
      external_ref: "",
      project_sku: "",
      billed_total: 0,
      remaining_retainer: 0,
      avg_subitem_cost: 0,
      release_gate: "Blocked"
    },
    subitems: [],
    connectedItems: []
  },
  {
    id: "item-105",
    name: "Echo Retail POS Rollout",
    values: {
      budget: 120000,
      total_burn: 95000,
      budget_health: "Watch",
      utilization_pct: 79.1,
      deal_value: 175000,
      win_probability: 95,
      weighted_forecast: 0,
      forecast_tier: "Pipeline",
      gross_margin_pct: 0,
      start_date: "2026-11-24",
      target_date: "2026-12-11",
      sla_business_days: 0,
      sla_status: "Within SLA",
      dept_code: "ops",
      fiscal_quarter: "Q4",
      external_ref: "REF: INV-5502",
      project_sku: "",
      billed_total: 0,
      remaining_retainer: 0,
      avg_subitem_cost: 0,
      release_gate: "Blocked"
    },
    subitems: [
      {
        id: "sub-105-1",
        name: "Terminal Firmware Wave 1",
        values: { sub_cost: 55000, sub_currency: "USD", sub_status: "Approved", sub_owner: "Liam" }
      },
      {
        id: "sub-105-2",
        name: "Paris Flagship Store Install",
        values: { sub_cost: 48000, sub_currency: "EUR", sub_status: "Approved", sub_owner: "Chloe" }
      }
    ],
    connectedItems: [
      {
        id: "inv-6",
        name: "Hardware Batch A",
        values: { inv_amount: 95000, inv_currency: "USD", inv_status: "Paid" }
      },
      {
        id: "inv-7",
        name: "Disputed Freight Charge",
        values: { inv_amount: 8400, inv_currency: "USD", inv_status: "Disputed" }
      }
    ]
  },
  {
    id: "item-106",
    name: "Falcon AI Copilot Pilot",
    values: {
      budget: 45000,
      total_burn: 12000,
      budget_health: "On Track",
      utilization_pct: 26.6,
      deal_value: 68000,
      win_probability: 80,
      weighted_forecast: 0,
      forecast_tier: "Pipeline",
      gross_margin_pct: 0,
      start_date: "2026-12-08",
      target_date: "2026-12-14",
      sla_business_days: 0,
      sla_status: "Within SLA",
      dept_code: "ai",
      fiscal_quarter: "Q4",
      external_ref: "INV-6109",
      project_sku: "",
      billed_total: 0,
      remaining_retainer: 0,
      avg_subitem_cost: 0,
      release_gate: "Blocked"
    },
    subitems: [
      {
        id: "sub-106-1",
        name: "Prompt Guardrail Eval Suite",
        values: { sub_cost: 19000, sub_currency: "USD", sub_status: "Approved", sub_owner: "Aria" }
      },
      {
        id: "sub-106-2",
        name: "GPU Fine-Tuning Burst",
        values: { sub_cost: 21000, sub_currency: "USD", sub_status: "Pending", sub_owner: "Aria" }
      }
    ],
    connectedItems: [
      {
        id: "inv-8",
        name: "Pilot Subscription",
        values: { inv_amount: 34000, inv_currency: "USD", inv_status: "Approved" }
      }
    ]
  },
  {
    id: "item-107",
    name: "Glacier Cold-Storage Archive",
    values: {
      budget: 30000,
      total_burn: 8000,
      budget_health: "On Track",
      utilization_pct: 26.6,
      deal_value: 44000,
      win_probability: 50,
      weighted_forecast: 0,
      forecast_tier: "Pipeline",
      gross_margin_pct: 0,
      start_date: "2026-12-09",
      target_date: "2026-12-30",
      sla_business_days: 0,
      sla_status: "Within SLA",
      dept_code: "infra",
      fiscal_quarter: "Q1",
      external_ref: "INV-3029",
      project_sku: "",
      billed_total: 0,
      remaining_retainer: 0,
      avg_subitem_cost: 0,
      release_gate: "Blocked"
    },
    subitems: [
      {
        id: "sub-107-1",
        name: "S3 Glacier Lifecycle Policy",
        values: { sub_cost: 9500, sub_currency: "USD", sub_status: "Approved", sub_owner: "Sam" }
      },
      {
        id: "sub-107-2",
        name: "Compliance Retention Verification",
        values: { sub_cost: 11200, sub_currency: "USD", sub_status: "Approved", sub_owner: "Sam" }
      }
    ],
    connectedItems: [
      {
        id: "inv-9",
        name: "Archival Setup Fee",
        values: { inv_amount: 15000, inv_currency: "USD", inv_status: "Paid" }
      }
    ]
  },
  {
    id: "item-108",
    name: "Helios ERP Billing Connector",
    values: {
      budget: 75000,
      total_burn: 40000,
      budget_health: "On Track",
      utilization_pct: 53.3,
      deal_value: 82000,
      win_probability: 85,
      weighted_forecast: 0,
      forecast_tier: "Pipeline",
      gross_margin_pct: 0,
      start_date: "2026-11-30",
      target_date: "2026-12-09",
      sla_business_days: 0,
      sla_status: "Within SLA",
      dept_code: "fin",
      fiscal_quarter: "Q4",
      external_ref: "ERP-INV-8891",
      project_sku: "",
      billed_total: 0,
      remaining_retainer: 0,
      avg_subitem_cost: 0,
      release_gate: "Blocked"
    },
    subitems: [
      {
        id: "sub-108-1",
        name: "NetSuite Webhook Sync",
        values: { sub_cost: 34000, sub_currency: "USD", sub_status: "Approved", sub_owner: "Zoe" }
      },
      {
        id: "sub-108-2",
        name: "Munich VAT Rules Engine",
        values: { sub_cost: 31000, sub_currency: "EUR", sub_status: "Approved", sub_owner: "Felix" }
      }
    ],
    connectedItems: [
      {
        id: "inv-10",
        name: "Phase 1 Delivery",
        values: { inv_amount: 45000, inv_currency: "USD", inv_status: "Paid" }
      },
      {
        id: "inv-11",
        name: "Phase 2 Delivery",
        values: { inv_amount: 25000, inv_currency: "USD", inv_status: "Approved" }
      }
    ]
  },
  {
    id: "item-109",
    name: "Ion Mobile Push Revamp",
    values: {
      budget: 40000,
      total_burn: 20000,
      budget_health: "On Track",
      utilization_pct: 50,
      deal_value: 62000,
      win_probability: 40,
      weighted_forecast: 0,
      forecast_tier: "Pipeline",
      gross_margin_pct: 0,
      start_date: "2026-12-04",
      target_date: "2026-12-16",
      sla_business_days: 0,
      sla_status: "Within SLA",
      dept_code: "mob",
      fiscal_quarter: "Q4",
      external_ref: "Pending PO",
      project_sku: "",
      billed_total: 0,
      remaining_retainer: 0,
      avg_subitem_cost: 0,
      release_gate: "Blocked"
    },
    subitems: [
      {
        id: "sub-109-1",
        name: "APNs Token Migration",
        values: { sub_cost: 14000, sub_currency: "USD", sub_status: "Approved", sub_owner: "Kai" }
      },
      {
        id: "sub-109-2",
        name: "FCM Rich Push",
        values: { sub_cost: 14500, sub_currency: "USD", sub_status: "Approved", sub_owner: "Kai" }
      }
    ],
    connectedItems: [
      {
        id: "inv-12",
        name: "Mobile Sprint 1",
        values: { inv_amount: 20000, inv_currency: "USD", inv_status: "Paid" }
      }
    ]
  },
  {
    id: "item-110",
    name: "Jupiter SOC2 Type II Automation",
    values: {
      budget: 90000,
      total_burn: 50000,
      budget_health: "On Track",
      utilization_pct: 55.5,
      deal_value: 150000,
      win_probability: 92,
      weighted_forecast: 0,
      forecast_tier: "Pipeline",
      gross_margin_pct: 0,
      start_date: "2026-12-02",
      target_date: "2026-12-22",
      sla_business_days: 0,
      sla_status: "Within SLA",
      dept_code: "grc",
      fiscal_quarter: "Q4",
      external_ref: "INV-9044",
      project_sku: "",
      billed_total: 0,
      remaining_retainer: 0,
      avg_subitem_cost: 0,
      release_gate: "Blocked"
    },
    subitems: [
      {
        id: "sub-110-1",
        name: "Evidence Collector Pipelines",
        values: { sub_cost: 38000, sub_currency: "USD", sub_status: "Approved", sub_owner: "Nora" }
      },
      {
        id: "sub-110-2",
        name: "London Auditor Engagement",
        values: { sub_cost: 32000, sub_currency: "GBP", sub_status: "Approved", sub_owner: "James" }
      }
    ],
    connectedItems: [
      {
        id: "inv-13",
        name: "SOC2 Annual Contract",
        values: { inv_amount: 75000, inv_currency: "USD", inv_status: "Paid" }
      },
      {
        id: "inv-14",
        name: "Auditor Pass-Through",
        values: { inv_amount: 15000, inv_currency: "USD", inv_status: "Approved" }
      }
    ]
  }
];
