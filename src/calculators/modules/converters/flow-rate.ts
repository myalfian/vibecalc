import {
  buildErrorResult,
  makeOutputMetric,
  validateAndNormalizeInputs,
} from "../../helpers";
import type { CalculatorModule } from "../../types";
import { formatEngineeringNumber } from "../../units";

export const flowRateConverterCalculator: CalculatorModule = {
  slug: "flow-rate",
  title: "Volumetric Flow Rate Converter",
  shortTitle: "Flow Rate",
  category: "converters",
  summary:
    "Convert volumetric flow across L/min, m³/h, L/s, US GPM, and cubic feet per minute (CFM).",
  formulaDisplay: "1 m³/h = 16.6667 L/min = 4.40287 US GPM = 0.58858 CFM",
  standards: ["NIST SP 811", "ISO 80000-4"],
  assumptions: [
    "Volumetric flow rate (actual volume per unit time, not mass flow).",
    "US liquid gallon = 3.785411784 liters exact.",
  ],
  constants: [
    { symbol: "GPM", name: "US Gallon per Minute", value: "3.78541 L/min" },
    { symbol: "CFM", name: "Cubic Foot per Minute", value: "28.3168 L/min" },
  ],
  keywords: ["flow", "lpm", "gpm", "cfm", "m3/h", "converter", "hvac", "piping"],
  fields: [
    {
      key: "flow",
      label: "Volumetric Flow",
      symbol: "Q",
      siUnit: "L/min",
      imperialUnit: "GPM",
      defaultSi: 150,
      min: 0,
      max: 1000000,
      step: 5,
      unitDimension: "flow_lpm_gpm",
      allowZero: true,
    },
  ],
  presets: [
    {
      label: "150 L/min Chilled Loop",
      description: "9.0 m³/h (~39.6 US GPM)",
      valuesSi: { flow: 150 },
    },
    {
      label: "1000 L/min Fire Main",
      description: "60 m³/h (~264.2 US GPM)",
      valuesSi: { flow: 1000 },
    },
  ],
  compute(inputs, unitSystem) {
    const norm = validateAndNormalizeInputs(this.fields, inputs, unitSystem);
    if (!norm.ok) {
      return buildErrorResult(norm.errors, norm.siInputs, "converter");
    }

    const lpm = norm.siInputs["flow"] ?? 0;
    const m3h = (lpm * 60) / 1000;
    const lps = lpm / 60;
    const gpm = lpm * 0.26417205235814845;
    const cfm = lpm / 28.316846592;

    const classification = {
      label: lpm < 50 ? "Low-Flow Branch (< 50 L/min)" : lpm <= 500 ? "Process / HVAC Header (50–500 L/min)" : "High-Capacity Main (> 500 L/min)",
      detail: `Equivalent to ${formatEngineeringNumber(m3h, 2)} m³/h or ${formatEngineeringNumber(gpm, 2)} US GPM.`,
      tone: "cyan" as const,
    };

    return {
      status: norm.warnings.length > 0 ? "warning" : "ok",
      classification,
      outputs: [
        makeOutputMetric({
          key: "m3h",
          label: "Cubic Meters / Hour",
          siValue: m3h,
          siUnit: "m³/h",
          imperialUnit: "m³/h",
          dimension: "none",
          unitSystem,
          decimals: 3,
          isPrimary: true,
          status: "good",
        }),
        makeOutputMetric({
          key: "gpm",
          label: "US Gallons / Minute",
          siValue: gpm,
          siUnit: "GPM",
          imperialUnit: "GPM",
          dimension: "none",
          unitSystem,
          decimals: 3,
        }),
        makeOutputMetric({
          key: "lpm",
          label: "Liters / Minute",
          siValue: lpm,
          siUnit: "L/min",
          imperialUnit: "L/min",
          dimension: "none",
          unitSystem,
          decimals: 2,
        }),
        makeOutputMetric({
          key: "lps",
          label: "Liters / Second",
          siValue: lps,
          siUnit: "L/s",
          imperialUnit: "L/s",
          dimension: "none",
          unitSystem,
          decimals: 3,
        }),
        makeOutputMetric({
          key: "cfm",
          label: "Cubic Feet / Minute",
          siValue: cfm,
          siUnit: "CFM",
          imperialUnit: "CFM",
          dimension: "none",
          unitSystem,
          decimals: 3,
        }),
      ],
      normalizedInputsSi: norm.siInputs,
      formulaSteps: [
        {
          stage: "validate",
          title: "Input Validation",
          expression: `Q = ${formatEngineeringNumber(lpm, 2)} L/min`,
          result: "Valid (≥ 0)",
        },
        {
          stage: "normalize",
          title: "SI Base Rate",
          expression: `Q = ${formatEngineeringNumber(lps, 4)} L/s`,
          result: `${formatEngineeringNumber(m3h, 3)} m³/h`,
        },
        {
          stage: "compute",
          title: "Imperial Equivalents",
          expression: "GPM = L/min × 0.264172, CFM = L/min / 28.3168",
          result: `${formatEngineeringNumber(gpm, 2)} GPM | ${formatEngineeringNumber(cfm, 2)} CFM`,
        },
        {
          stage: "classify",
          title: "Flow Scale",
          expression: `${formatEngineeringNumber(lpm, 1)} L/min`,
          result: classification.label,
        },
      ],
      warnings: norm.warnings,
      diagram: {
        kind: "converter",
        metrics: {
          primaryVal: m3h,
          primaryUnit: "m³/h",
          secondaryVal: gpm,
          secondaryUnit: "GPM",
          ratioPct: Math.min(100, (lpm / 500) * 100),
        },
      },
    };
  },
};
