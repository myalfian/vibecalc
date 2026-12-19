import {
  buildErrorResult,
  makeOutputMetric,
  validateAndNormalizeInputs,
} from "../../helpers";
import type { CalculatorModule } from "../../types";
import { formatEngineeringNumber } from "../../units";

export const eoqInventoryCalculator: CalculatorModule = {
  slug: "eoq-inventory",
  title: "EOQ & Reorder Point (ROP) Inventory",
  shortTitle: "EOQ & ROP",
  category: "mechanical",
  summary:
    "Calculate Economic Order Quantity EOQ = √(2DS / H), annual order frequency, and Reorder Point (ROP).",
  formulaDisplay: "EOQ = √((2 · D · S) / H)   |   ROP = (d · L) + Safety Stock",
  standards: ["Deterministic Inventory Control", "Industrial Engineering & Supply Chain"],
  assumptions: [
    "Constant annual demand D and deterministic supplier lead time L.",
    "Daily usage d = D / 365 days.",
    "Order cost S and holding cost H use consistent currency units.",
  ],
  constants: [
    { symbol: "365", name: "Annual Calendar Days", value: "d = D / 365" },
  ],
  keywords: ["eoq", "rop", "reorder point", "safety stock", "inventory", "supply chain"],
  fields: [
    {
      key: "annualDemand",
      label: "Annual Demand (D)",
      symbol: "D",
      siUnit: "units/yr",
      imperialUnit: "units/yr",
      defaultSi: 10000,
      min: 10,
      max: 10000000,
      step: 500,
      unitDimension: "none",
      allowZero: false,
    },
    {
      key: "orderCost",
      label: "Ordering Cost per Order (S)",
      symbol: "S",
      siUnit: "cost",
      imperialUnit: "cost",
      defaultSi: 200000,
      min: 1,
      max: 100000000,
      step: 10000,
      unitDimension: "none",
      allowZero: false,
    },
    {
      key: "holdingCost",
      label: "Holding Cost per Unit/Yr (H)",
      symbol: "H",
      siUnit: "cost/unit",
      imperialUnit: "cost/unit",
      defaultSi: 1000,
      min: 0.1,
      max: 10000000,
      step: 100,
      unitDimension: "none",
      allowZero: false,
    },
    {
      key: "leadTimeDays",
      label: "Supplier Lead Time (L)",
      symbol: "L",
      siUnit: "days",
      imperialUnit: "days",
      defaultSi: 5,
      min: 0,
      max: 180,
      step: 1,
      unitDimension: "none",
      allowZero: true,
    },
    {
      key: "safetyStock",
      label: "Safety Stock (SS)",
      symbol: "SS",
      siUnit: "units",
      imperialUnit: "units",
      defaultSi: 150,
      min: 0,
      max: 1000000,
      step: 25,
      unitDimension: "none",
      allowZero: true,
    },
  ],
  presets: [
    {
      label: "Fasteners (D=10,000, S=200k, H=1,000)",
      description: "EOQ = 2,000 units/order (5 orders/year)",
      valuesSi: {
        annualDemand: 10000,
        orderCost: 200000,
        holdingCost: 1000,
        leadTimeDays: 5,
        safetyStock: 150,
      },
    },
    {
      label: "High-Turnover Packaging (D=50,000, S=150, H=12)",
      description: "EOQ ≈ 1,118 units/order",
      valuesSi: {
        annualDemand: 50000,
        orderCost: 150,
        holdingCost: 12,
        leadTimeDays: 4,
        safetyStock: 200,
      },
    },
  ],
  compute(inputs, unitSystem) {
    const norm = validateAndNormalizeInputs(this.fields, inputs, unitSystem);
    if (!norm.ok) {
      return buildErrorResult(norm.errors, norm.siInputs, "eoq-inventory");
    }

    const D = norm.siInputs["annualDemand"] ?? 10000;
    const S = norm.siInputs["orderCost"] ?? 200000;
    const H = norm.siInputs["holdingCost"] ?? 1000;
    const L = norm.siInputs["leadTimeDays"] ?? 5;
    const ss = norm.siInputs["safetyStock"] ?? 150;

    const eoq = Math.sqrt((2 * D * S) / H);
    const ordersPerYear = D / eoq;
    const dailyDemand = D / 365;
    const rop = dailyDemand * L + ss;

    const classification =
      ordersPerYear > 24
        ? {
            label: "High-Frequency Replenishment (> 24×/yr)",
            detail: "Consider Kanban 2-bin or blanket purchase orders to reduce admin overhead.",
            tone: "cyan" as const,
          }
        : {
            label: "Balanced Order Lot (EOQ Optimal)",
            detail: `Order ${formatEngineeringNumber(eoq, 0)} units when stock hits ${formatEngineeringNumber(rop, 0)} units.`,
            tone: "emerald" as const,
          };

    return {
      status: norm.warnings.length > 0 ? "warning" : "ok",
      classification,
      outputs: [
        makeOutputMetric({
          key: "eoq",
          label: "Economic Order Quantity (EOQ)",
          siValue: eoq,
          siUnit: "units",
          imperialUnit: "units",
          dimension: "none",
          unitSystem,
          decimals: 0,
          isPrimary: true,
          status: "good",
        }),
        makeOutputMetric({
          key: "rop",
          label: "Reorder Point (ROP)",
          siValue: rop,
          siUnit: "units",
          imperialUnit: "units",
          dimension: "none",
          unitSystem,
          decimals: 0,
        }),
        makeOutputMetric({
          key: "ordersPerYear",
          label: "Order Frequency (D / EOQ)",
          siValue: ordersPerYear,
          siUnit: "orders/yr",
          imperialUnit: "orders/yr",
          dimension: "none",
          unitSystem,
          decimals: 1,
        }),
      ],
      normalizedInputsSi: norm.siInputs,
      formulaSteps: [
        {
          stage: "validate",
          title: "Demand & Costs",
          expression: `D=${formatEngineeringNumber(D, 0)}, S=${formatEngineeringNumber(S, 0)}, H=${formatEngineeringNumber(H, 1)}`,
          result: "Valid",
        },
        {
          stage: "normalize",
          title: "Daily Usage Rate",
          expression: `d = ${formatEngineeringNumber(D, 0)} / 365`,
          result: `${formatEngineeringNumber(dailyDemand, 1)} units/day`,
        },
        {
          stage: "compute",
          title: "EOQ & Reorder Point",
          expression: `EOQ=√(2·D·S/H), ROP=d·${L}+${ss}`,
          result: `${formatEngineeringNumber(eoq, 0)} units | ROP ${formatEngineeringNumber(rop, 0)}`,
        },
        {
          stage: "classify",
          title: "Replenishment Cadence",
          expression: `${formatEngineeringNumber(ordersPerYear, 1)} orders/yr`,
          result: classification.label,
        },
      ],
      warnings: norm.warnings,
      diagram: {
        kind: "eoq-inventory",
        metrics: { eoq, rop, ordersPerYear },
      },
    };
  },
};
