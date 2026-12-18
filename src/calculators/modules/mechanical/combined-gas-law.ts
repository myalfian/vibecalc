import {
  buildErrorResult,
  makeOutputMetric,
  validateAndNormalizeInputs,
} from "../../helpers";
import type { CalculatorModule } from "../../types";
import { formatEngineeringNumber } from "../../units";

export const combinedGasLawCalculator: CalculatorModule = {
  slug: "combined-gas-law",
  title: "Combined & Ideal Gas Law (PV = nRT)",
  shortTitle: "Combined Gas Law",
  category: "mechanical",
  summary:
    "Compute final gas volume V₂ from Boyle's, Charles's, and Gay-Lussac's combined law plus molar quantity n = PV / RT.",
  formulaDisplay: "P₁·V₁ / T₁ = P₂·V₂ / T₂   |   P·V = n·R·T",
  standards: ["Ideal Gas Law (R = 8.3145 J/mol·K)", "Thermodynamics"],
  assumptions: [
    "Ideal gas behavior with constant number of moles (n₁ = n₂) between states 1 and 2.",
    "Input temperatures in °C (°F) are converted to absolute Kelvin (T_K = T_C + 273.15).",
  ],
  constants: [
    { symbol: "R", name: "Universal Gas Constant", value: "8.3145 J/(mol·K)" },
  ],
  keywords: ["gas law", "ideal gas", "boyle", "charles", "gay-lussac", "pv=nrt", "thermodynamics"],
  fields: [
    {
      key: "p1",
      label: "Initial Pressure (P₁)",
      symbol: "P₁",
      siUnit: "kPa",
      imperialUnit: "psi",
      defaultSi: 101.325,
      min: 1,
      max: 50000,
      step: 5,
      unitDimension: "pressure_kpa_psi",
      allowZero: false,
    },
    {
      key: "v1",
      label: "Initial Volume (V₁)",
      symbol: "V₁",
      siUnit: "L",
      imperialUnit: "gal",
      defaultSi: 10,
      min: 0.1,
      max: 100000,
      step: 1,
      unitDimension: "volume_l_gal",
      allowZero: false,
    },
    {
      key: "t1",
      label: "Initial Temperature (T₁)",
      symbol: "T₁",
      siUnit: "°C",
      imperialUnit: "°F",
      defaultSi: 25,
      min: -200,
      max: 1500,
      step: 5,
      unitDimension: "temp_c_f",
      allowZero: true,
      allowNegative: true,
    },
    {
      key: "p2",
      label: "Final Pressure (P₂)",
      symbol: "P₂",
      siUnit: "kPa",
      imperialUnit: "psi",
      defaultSi: 202.65,
      min: 1,
      max: 50000,
      step: 5,
      unitDimension: "pressure_kpa_psi",
      allowZero: false,
    },
    {
      key: "t2",
      label: "Final Temperature (T₂)",
      symbol: "T₂",
      siUnit: "°C",
      imperialUnit: "°F",
      defaultSi: 100,
      min: -200,
      max: 1500,
      step: 5,
      unitDimension: "temp_c_f",
      allowZero: true,
      allowNegative: true,
    },
  ],
  presets: [
    {
      label: "2× Compression + Heating (25°C → 100°C)",
      description: "101.3 → 202.6 kPa, 10 L initial",
      valuesSi: { p1: 101.325, v1: 10, t1: 25, p2: 202.65, t2: 100 },
    },
    {
      label: "Isothermal Expansion (300 → 100 kPa @ 20°C)",
      description: "Boyle's Law P₁V₁ = P₂V₂",
      valuesSi: { p1: 300, v1: 5, t1: 20, p2: 100, t2: 20 },
    },
  ],
  compute(inputs, unitSystem) {
    const norm = validateAndNormalizeInputs(this.fields, inputs, unitSystem);
    if (!norm.ok) {
      return buildErrorResult(norm.errors, norm.siInputs, "combined-gas-law");
    }

    const p1 = norm.siInputs["p1"] ?? 101.325; // kPa
    const v1 = norm.siInputs["v1"] ?? 10; // L
    const t1C = norm.siInputs["t1"] ?? 25;
    const p2 = norm.siInputs["p2"] ?? 202.65;
    const t2C = norm.siInputs["t2"] ?? 100;

    const t1K = t1C + 273.15;
    const t2K = t2C + 273.15;
    if (t1K <= 0 || t2K <= 0) {
      return buildErrorResult(
        ["Absolute temperature must be above 0 K (−273.15 °C)."],
        norm.siInputs,
        "combined-gas-law"
      );
    }

    const v2 = (p1 * v1 * t2K) / (p2 * t1K); // L
    const moles = (p1 * v1) / (8.31446 * t1K); // kPa * L = J
    const ratio = v2 / v1;

    const classification =
      ratio < 1
        ? {
            label: `Gas Compression (V₂ / V₁ = ${formatEngineeringNumber(ratio, 2)}×)`,
            detail: "Volume decreases under higher final pressure or cooling.",
            tone: "cyan" as const,
          }
        : ratio > 1
          ? {
              label: `Gas Expansion (V₂ / V₁ = ${formatEngineeringNumber(ratio, 2)}×)`,
              detail: "Volume expands under lower pressure or heating.",
              tone: "emerald" as const,
            }
          : {
              label: "Isochoric State (V₂ = V₁)",
              detail: "Pressure ratio equals absolute temperature ratio.",
              tone: "emerald" as const,
            };

    return {
      status: norm.warnings.length > 0 ? "warning" : "ok",
      classification,
      outputs: [
        makeOutputMetric({
          key: "finalVolume",
          label: "Final Volume (V₂)",
          siValue: v2,
          siUnit: "L",
          imperialUnit: "gal",
          dimension: "volume_l_gal",
          unitSystem,
          decimals: 2,
          isPrimary: true,
          status: "good",
        }),
        makeOutputMetric({
          key: "moles",
          label: "Gas Quantity (n = PV / RT)",
          siValue: moles,
          siUnit: "mol",
          imperialUnit: "mol",
          dimension: "none",
          unitSystem,
          decimals: 3,
        }),
        makeOutputMetric({
          key: "expansionRatio",
          label: "Volume Ratio (V₂ / V₁)",
          siValue: ratio,
          siUnit: "×",
          imperialUnit: "×",
          dimension: "none",
          unitSystem,
          decimals: 3,
        }),
      ],
      normalizedInputsSi: norm.siInputs,
      formulaSteps: [
        {
          stage: "validate",
          title: "State 1 & State 2",
          expression: `P₁=${formatEngineeringNumber(p1, 1)} kPa, V₁=${formatEngineeringNumber(v1, 1)} L, P₂=${formatEngineeringNumber(p2, 1)} kPa`,
          result: "Valid",
        },
        {
          stage: "normalize",
          title: "Kelvin Conversion",
          expression: `T₁=${formatEngineeringNumber(t1K, 2)} K, T₂=${formatEngineeringNumber(t2K, 2)} K`,
          result: `n = ${formatEngineeringNumber(moles, 3)} mol`,
        },
        {
          stage: "compute",
          title: "Combined Gas Law",
          expression: `V₂ = (${formatEngineeringNumber(p1, 1)}·${formatEngineeringNumber(v1, 1)}·${formatEngineeringNumber(t2K, 1)}) / (${formatEngineeringNumber(p2, 1)}·${formatEngineeringNumber(t1K, 1)})`,
          result: `${formatEngineeringNumber(v2, 2)} L`,
        },
        {
          stage: "classify",
          title: "Process Type",
          expression: `V₂ / V₁ = ${formatEngineeringNumber(ratio, 2)}×`,
          result: classification.label,
        },
      ],
      warnings: norm.warnings,
      diagram: {
        kind: "combined-gas-law",
        metrics: { v1, v2, p1, p2, ratio },
      },
    };
  },
};
