import {
  buildErrorResult,
  makeOutputMetric,
  validateAndNormalizeInputs,
} from "../../helpers";
import type { CalculatorModule } from "../../types";
import { formatEngineeringNumber } from "../../units";

export const voltageDrop1pCalculator: CalculatorModule = {
  slug: "voltage-drop-1p",
  title: "Single-Phase Voltage Drop",
  shortTitle: "1Φ Voltage Drop",
  category: "electrical",
  summary:
    "Calculate two-wire single-phase voltage drop and percentage loss across copper conductors.",
  formulaDisplay: "Vd = (2 · L · I · ρ) / A   |   %Vd = (Vd / V) × 100",
  standards: ["NEC 210.19(A) Informational Note 4", "IEC 60364-5-52"],
  assumptions: [
    "Copper conductor at 75°C operating temperature (ρ = 0.0217 Ω·mm²/m).",
    "Purely resistive approximation (reactance negligible for <= 50 mm² cables).",
    "Two-wire round-trip length (2 × L) for single-phase supply and return.",
  ],
  constants: [
    { symbol: "ρ₇₅", name: "Copper Resistivity (75°C)", value: "0.0217 Ω·mm²/m" },
    { symbol: "ρ₂₀", name: "Copper Resistivity (20°C)", value: "0.01724 Ω·mm²/m" },
  ],
  keywords: ["voltage drop", "cable", "wire", "nec", "iec", "single phase", "ampacity"],
  fields: [
    {
      key: "voltage",
      label: "System Voltage",
      symbol: "V",
      siUnit: "V",
      imperialUnit: "V",
      defaultSi: 230,
      min: 12,
      max: 1000,
      step: 1,
      unitDimension: "voltage",
      allowZero: false,
    },
    {
      key: "current",
      label: "Load Current",
      symbol: "I",
      siUnit: "A",
      imperialUnit: "A",
      defaultSi: 20,
      min: 0.1,
      max: 400,
      step: 0.5,
      unitDimension: "current",
      allowZero: true,
    },
    {
      key: "length",
      label: "One-Way Cable Length",
      symbol: "L",
      siUnit: "m",
      imperialUnit: "ft",
      defaultSi: 35,
      min: 0.5,
      max: 1000,
      step: 1,
      unitDimension: "length_m_ft",
      allowZero: true,
    },
    {
      key: "area",
      label: "Conductor Cross-Section",
      symbol: "A",
      siUnit: "mm²",
      imperialUnit: "in²",
      defaultSi: 4,
      min: 0.5,
      max: 500,
      step: 0.5,
      unitDimension: "area_mm2_in2",
      allowZero: false,
      helpText: "e.g., 2.5 mm², 4 mm², 6 mm² (or AWG equivalent in in²).",
    },
  ],
  presets: [
    {
      label: "230V 20A Branch (4 mm², 35m)",
      description: "Typical residential/commercial branch circuit",
      valuesSi: { voltage: 230, current: 20, length: 35, area: 4 },
    },
    {
      label: "120V 15A Long Run (2.5 mm², 50m)",
      description: "Long outdoor lighting feeder check",
      valuesSi: { voltage: 120, current: 15, length: 50, area: 2.5 },
    },
    {
      label: "24V DC Sensor Run (1.5 mm², 25m)",
      description: "Low-voltage DC run sensitive to drop",
      valuesSi: { voltage: 24, current: 3, length: 25, area: 1.5 },
    },
  ],
  compute(inputs, unitSystem) {
    const norm = validateAndNormalizeInputs(this.fields, inputs, unitSystem);
    if (!norm.ok) {
      return buildErrorResult(norm.errors, norm.siInputs, "voltage-drop");
    }

    const V = norm.siInputs["voltage"] ?? 230;
    const I = norm.siInputs["current"] ?? 0;
    const L = norm.siInputs["length"] ?? 0;
    const A = norm.siInputs["area"] ?? 4;

    const RHO_CU_75C = 0.0217; // Ohm*mm^2/m
    const vd = (2 * L * I * RHO_CU_75C) / A;
    const pctDrop = (vd / V) * 100;
    const vLoad = Math.max(0, V - vd);
    const powerLossW = vd * I;

    let classification: {
      label: string;
      detail: string;
      tone: "emerald" | "cyan" | "amber" | "rose";
    };
    if (pctDrop <= 3) {
      classification = {
        label: "NEC/IEC Branch Compliant (≤ 3%)",
        detail: "Meets recommended 3% branch circuit voltage drop limit.",
        tone: "emerald",
      };
    } else if (pctDrop <= 5) {
      classification = {
        label: "Feeder Marginal (3% – 5%)",
        detail: "Acceptable for total feeder+branch (5% max), exceeds 3% branch guideline.",
        tone: "amber",
      };
    } else {
      classification = {
        label: "Excessive Drop (> 5%)",
        detail: "Increase conductor cross-section or reduce run length to prevent equipment issues.",
        tone: "rose",
      };
    }

    return {
      status: pctDrop > 5 ? "warning" : norm.warnings.length > 0 ? "warning" : "ok",
      classification,
      outputs: [
        makeOutputMetric({
          key: "pctDrop",
          label: "Percentage Voltage Drop",
          siValue: pctDrop,
          siUnit: "%",
          imperialUnit: "%",
          dimension: "percent",
          unitSystem,
          decimals: 2,
          isPrimary: true,
          status: pctDrop <= 3 ? "good" : pctDrop <= 5 ? "warning" : "critical",
        }),
        makeOutputMetric({
          key: "vd",
          label: "Voltage Drop (Vd)",
          siValue: vd,
          siUnit: "V",
          imperialUnit: "V",
          dimension: "voltage",
          unitSystem,
          decimals: 2,
        }),
        makeOutputMetric({
          key: "vLoad",
          label: "Voltage at Load",
          siValue: vLoad,
          siUnit: "V",
          imperialUnit: "V",
          dimension: "voltage",
          unitSystem,
          decimals: 2,
        }),
        makeOutputMetric({
          key: "powerLoss",
          label: "Conductor I²R Loss",
          siValue: powerLossW,
          siUnit: "W",
          imperialUnit: "W",
          dimension: "power_w",
          unitSystem,
          decimals: 1,
        }),
      ],
      normalizedInputsSi: norm.siInputs,
      formulaSteps: [
        {
          stage: "validate",
          title: "Input Validation",
          expression: `V=${formatEngineeringNumber(V)} V, A=${formatEngineeringNumber(A)} mm²`,
          result: "Valid",
        },
        {
          stage: "normalize",
          title: "SI Normalization",
          expression: `2·L = ${formatEngineeringNumber(2 * L)} m, ρ = 0.0217 Ω·mm²/m`,
          result: `I=${formatEngineeringNumber(I)} A`,
        },
        {
          stage: "compute",
          title: "Two-Wire Drop",
          expression: `Vd = (2·${formatEngineeringNumber(L)}·${formatEngineeringNumber(I)}·0.0217)/${formatEngineeringNumber(A)}`,
          result: `${formatEngineeringNumber(vd, 2)} V (${formatEngineeringNumber(pctDrop, 2)}%)`,
        },
        {
          stage: "classify",
          title: "Code Threshold Check",
          expression: `%Vd = ${formatEngineeringNumber(pctDrop, 2)}% vs 3% / 5%`,
          result: classification.label,
        },
      ],
      warnings: norm.warnings,
      diagram: {
        kind: "voltage-drop",
        metrics: {
          vSource: V,
          vLoad,
          vd,
          pctDrop,
        },
      },
    };
  },
};
