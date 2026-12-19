import {
  buildErrorResult,
  makeOutputMetric,
  validateAndNormalizeInputs,
} from "../../helpers";
import type { CalculatorModule } from "../../types";
import { formatEngineeringNumber } from "../../units";

export const standardTimeCalculator: CalculatorModule = {
  slug: "standard-time",
  title: "Work Measurement: Normal & Standard Time",
  shortTitle: "Standard Time",
  category: "mechanical",
  summary:
    "Compute Normal Time (Tn = To × RF), Standard Time (Ts = Tn × (1 + Allowance)), and hourly production target.",
  formulaDisplay: "T_n = T_o × RF   |   T_s = T_n × (1 + Allowance)",
  standards: ["ILO Work Study", "Stopwatch Time Study (Industrial Engineering)"],
  assumptions: [
    "Observed time To represents the mean cycle time from stopwatch time study.",
    "Rating factor RF normalizes operator pace (100% = standard pace).",
    "Allowance covers personal needs, basic fatigue, and unavoidable delays (typically 10%–20%).",
  ],
  constants: [
    { symbol: "RF_std", name: "Standard Operator Pace", value: "100% (1.00)" },
  ],
  keywords: ["standard time", "normal time", "time study", "industrial engineering", "allowance"],
  fields: [
    {
      key: "observedTime",
      label: "Observed Time (To)",
      symbol: "T_o",
      siUnit: "min/unit",
      imperialUnit: "min/unit",
      defaultSi: 2.0,
      min: 0.05,
      max: 120,
      step: 0.1,
      unitDimension: "none",
      allowZero: false,
    },
    {
      key: "ratingFactorPct",
      label: "Performance Rating (RF)",
      symbol: "RF",
      siUnit: "%",
      imperialUnit: "%",
      defaultSi: 110,
      min: 50,
      max: 160,
      step: 5,
      unitDimension: "percent",
      allowZero: false,
    },
    {
      key: "allowancePct",
      label: "Allowance",
      symbol: "A",
      siUnit: "%",
      imperialUnit: "%",
      defaultSi: 15,
      min: 0,
      max: 40,
      step: 1,
      unitDimension: "percent",
      allowZero: true,
    },
  ],
  presets: [
    {
      label: "Assembly Station (To=2.0 min, RF=110%, A=15%)",
      description: "Tn = 2.20 min, Ts = 2.53 min/unit (~23.7 units/hr)",
      valuesSi: { observedTime: 2.0, ratingFactorPct: 110, allowancePct: 15 },
    },
    {
      label: "Fast Repetitive Packaging (To=0.45 min, RF=100%, A=12%)",
      description: "Standard pace with 12% fatigue allowance",
      valuesSi: { observedTime: 0.45, ratingFactorPct: 100, allowancePct: 12 },
    },
  ],
  compute(inputs, unitSystem) {
    const norm = validateAndNormalizeInputs(this.fields, inputs, unitSystem);
    if (!norm.ok) {
      return buildErrorResult(norm.errors, norm.siInputs, "standard-time");
    }

    const to = norm.siInputs["observedTime"] ?? 2.0;
    const rfPct = norm.siInputs["ratingFactorPct"] ?? 110;
    const allowPct = norm.siInputs["allowancePct"] ?? 15;

    const rf = rfPct / 100;
    const tn = to * rf;
    const ts = tn * (1 + allowPct / 100);
    const unitsPerHour = 60 / ts;

    const classification =
      rfPct > 115
        ? {
            label: "Above-Normal Pace (> 115%)",
            detail: "Operator works faster than standard; verify sustainability and ergonomics.",
            tone: "cyan" as const,
          }
        : rfPct < 85
          ? {
              label: "Below-Normal Pace (< 85%)",
              detail: "Check workstation layout, tool reach (Golden Zone), or training needs.",
              tone: "amber" as const,
            }
          : {
              label: "Balanced Work Measurement",
              detail: `Standard time Ts = ${formatEngineeringNumber(ts, 2)} min/unit (${formatEngineeringNumber(unitsPerHour, 1)} units/hr).`,
              tone: "emerald" as const,
            };

    return {
      status: norm.warnings.length > 0 ? "warning" : "ok",
      classification,
      outputs: [
        makeOutputMetric({
          key: "standardTime",
          label: "Standard Time (Ts)",
          siValue: ts,
          siUnit: "min/unit",
          imperialUnit: "min/unit",
          dimension: "none",
          unitSystem,
          decimals: 2,
          isPrimary: true,
          status: "good",
        }),
        makeOutputMetric({
          key: "normalTime",
          label: "Normal Time (Tn)",
          siValue: tn,
          siUnit: "min/unit",
          imperialUnit: "min/unit",
          dimension: "none",
          unitSystem,
          decimals: 2,
        }),
        makeOutputMetric({
          key: "hourlyTarget",
          label: "Hourly Production Target",
          siValue: unitsPerHour,
          siUnit: "units/hr",
          imperialUnit: "units/hr",
          dimension: "none",
          unitSystem,
          decimals: 1,
        }),
      ],
      normalizedInputsSi: norm.siInputs,
      formulaSteps: [
        {
          stage: "validate",
          title: "Study Inputs",
          expression: `To=${to} min, RF=${rfPct}%, Allowance=${allowPct}%`,
          result: "Valid",
        },
        {
          stage: "normalize",
          title: "Normal Time",
          expression: `Tn = ${to} × ${formatEngineeringNumber(rf, 2)}`,
          result: `${formatEngineeringNumber(tn, 2)} min/unit`,
        },
        {
          stage: "compute",
          title: "Standard Time & Target",
          expression: `Ts = ${formatEngineeringNumber(tn, 2)} × ${formatEngineeringNumber(1 + allowPct / 100, 2)}`,
          result: `${formatEngineeringNumber(ts, 2)} min/unit (${formatEngineeringNumber(unitsPerHour, 1)}/hr)`,
        },
        {
          stage: "classify",
          title: "Pace Assessment",
          expression: `RF = ${rfPct}%`,
          result: classification.label,
        },
      ],
      warnings: norm.warnings,
      diagram: {
        kind: "standard-time",
        metrics: { to, tn, ts, unitsPerHour },
      },
    };
  },
};
