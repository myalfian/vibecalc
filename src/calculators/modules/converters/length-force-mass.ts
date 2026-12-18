import {
  buildErrorResult,
  makeOutputMetric,
  validateAndNormalizeInputs,
} from "../../helpers";
import type { CalculatorModule } from "../../types";
import { formatEngineeringNumber } from "../../units";

export const lengthForceMassConverterCalculator: CalculatorModule = {
  slug: "length-force-mass",
  title: "Length, Force & Mass Converter",
  shortTitle: "Length · Force · Mass",
  category: "converters",
  summary:
    "Simultaneous SI <-> Imperial conversion for mechanical length, force, and mass, plus gravitational weight check.",
  formulaDisplay: "1 m = 3.28084 ft   |   1 N = 0.22481 lbf   |   1 kg = 2.20462 lb",
  standards: ["NIST SP 811", "ISO 80000-1"],
  assumptions: [
    "Standard Earth gravity g₀ = 9.80665 m/s² for mass-to-weight reference.",
    "International foot (0.3048 m exact) and avoirdupois pound (0.45359237 kg exact).",
  ],
  constants: [
    { symbol: "ft", name: "International Foot", value: "0.3048 m exact" },
    { symbol: "lb", name: "Avoirdupois Pound", value: "0.45359237 kg exact" },
  ],
  keywords: ["length", "force", "mass", "newton", "lbf", "kg", "lb", "feet", "meters"],
  fields: [
    {
      key: "length",
      label: "Length",
      symbol: "L",
      siUnit: "m",
      imperialUnit: "ft",
      defaultSi: 3.0,
      min: 0,
      max: 100000,
      step: 0.5,
      unitDimension: "length_m_ft",
      allowZero: true,
    },
    {
      key: "force",
      label: "Force",
      symbol: "F",
      siUnit: "N",
      imperialUnit: "lbf",
      defaultSi: 1000,
      min: 0,
      max: 10000000,
      step: 50,
      unitDimension: "force_n_lbf",
      allowZero: true,
    },
    {
      key: "mass",
      label: "Mass",
      symbol: "m",
      siUnit: "kg",
      imperialUnit: "lb",
      defaultSi: 50,
      min: 0,
      max: 1000000,
      step: 5,
      unitDimension: "mass_kg_lb",
      allowZero: true,
    },
  ],
  presets: [
    {
      label: "100 kg Rigging Load (3m Span)",
      description: "Check lifting mass, weight force, and sling length",
      valuesSi: { length: 3, force: 980.665, mass: 100 },
    },
    {
      label: "10 ft Beam / 500 lbf Load",
      description: "3.048 m / 2,224 N / 226.8 kg reference",
      valuesSi: { length: 3.048, force: 2224.11, mass: 226.8 },
    },
  ],
  compute(inputs, unitSystem) {
    const norm = validateAndNormalizeInputs(this.fields, inputs, unitSystem);
    if (!norm.ok) {
      return buildErrorResult(norm.errors, norm.siInputs, "converter");
    }

    const lenM = norm.siInputs["length"] ?? 0;
    const forceN = norm.siInputs["force"] ?? 0;
    const massKg = norm.siInputs["mass"] ?? 0;

    const lenFt = lenM * 3.280839895013123;
    const forceLbf = forceN * 0.2248089430997105;
    const massLb = massKg * 2.2046226218487757;
    const weightN = massKg * 9.80665;

    const classification = {
      label: "Deterministic NIST Exact Factors",
      detail: `Mass ${formatEngineeringNumber(massKg, 2)} kg exerts ${formatEngineeringNumber(weightN, 1)} N static weight at 1g.`,
      tone: "emerald" as const,
    };

    return {
      status: norm.warnings.length > 0 ? "warning" : "ok",
      classification,
      outputs: [
        makeOutputMetric({
          key: "lengthOut",
          label: unitSystem === "SI" ? "Length (Imperial)" : "Length (SI)",
          siValue: unitSystem === "SI" ? lenFt : lenM,
          siUnit: unitSystem === "SI" ? "ft" : "m",
          imperialUnit: unitSystem === "SI" ? "ft" : "m",
          dimension: "none",
          unitSystem,
          decimals: 4,
          isPrimary: true,
          status: "good",
        }),
        makeOutputMetric({
          key: "forceOut",
          label: unitSystem === "SI" ? "Force (Imperial)" : "Force (SI)",
          siValue: unitSystem === "SI" ? forceLbf : forceN,
          siUnit: unitSystem === "SI" ? "lbf" : "N",
          imperialUnit: unitSystem === "SI" ? "lbf" : "N",
          dimension: "none",
          unitSystem,
          decimals: 3,
        }),
        makeOutputMetric({
          key: "massOut",
          label: unitSystem === "SI" ? "Mass (Imperial)" : "Mass (SI)",
          siValue: unitSystem === "SI" ? massLb : massKg,
          siUnit: unitSystem === "SI" ? "lb" : "kg",
          imperialUnit: unitSystem === "SI" ? "lb" : "kg",
          dimension: "none",
          unitSystem,
          decimals: 3,
        }),
        makeOutputMetric({
          key: "weightForce",
          label: "Static Weight (m·g₀)",
          siValue: weightN,
          siUnit: "N",
          imperialUnit: "lbf",
          dimension: "force_n_lbf",
          unitSystem,
          decimals: 2,
        }),
      ],
      normalizedInputsSi: norm.siInputs,
      formulaSteps: [
        {
          stage: "validate",
          title: "Input Validation",
          expression: `L=${formatEngineeringNumber(lenM, 3)} m, F=${formatEngineeringNumber(forceN, 1)} N, m=${formatEngineeringNumber(massKg, 2)} kg`,
          result: "Valid (≥ 0)",
        },
        {
          stage: "normalize",
          title: "SI Base Quantities",
          expression: "Meters, Newtons, Kilograms",
          result: "Normalized",
        },
        {
          stage: "compute",
          title: "Cross-System Conversion",
          expression: `${formatEngineeringNumber(lenFt, 3)} ft | ${formatEngineeringNumber(forceLbf, 2)} lbf | ${formatEngineeringNumber(massLb, 2)} lb`,
          result: `W = ${formatEngineeringNumber(weightN, 1)} N`,
        },
        {
          stage: "classify",
          title: "Precision Reference",
          expression: "g₀ = 9.80665 m/s²",
          result: classification.label,
        },
      ],
      warnings: norm.warnings,
      diagram: {
        kind: "converter",
        metrics: {
          primaryVal: forceN,
          primaryUnit: "N",
          secondaryVal: forceLbf,
          secondaryUnit: "lbf",
          ratioPct: Math.min(100, (massKg / 250) * 100),
        },
      },
    };
  },
};
