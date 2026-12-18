import {
  buildErrorResult,
  makeOutputMetric,
  validateAndNormalizeInputs,
} from "../../helpers";
import type { CalculatorModule } from "../../types";
import { formatEngineeringNumber } from "../../units";

export const pressureConverterCalculator: CalculatorModule = {
  slug: "pressure",
  title: "Pressure Unit Converter",
  shortTitle: "Pressure",
  category: "converters",
  summary:
    "Deterministic conversion across bar, kPa, MPa, psi, and standard atmospheres (atm).",
  formulaDisplay: "1 bar = 100 kPa = 14.5038 psi = 0.986923 atm",
  standards: ["ISO 80000-4", "NIST SP 811"],
  assumptions: [
    "Gauge or absolute pressure scale is preserved identically across converted units.",
    "Standard atmosphere defined as 101.325 kPa exact.",
  ],
  constants: [
    { symbol: "atm", name: "Standard Atmosphere", value: "101.325 kPa" },
    { symbol: "psi", name: "Pound-force per sq in", value: "6.894757 kPa" },
  ],
  keywords: ["pressure", "bar", "psi", "kpa", "mpa", "atm", "converter"],
  fields: [
    {
      key: "pressure",
      label: "Input Pressure",
      symbol: "P",
      siUnit: "kPa",
      imperialUnit: "psi",
      defaultSi: 600,
      min: 0,
      max: 1000000,
      step: 10,
      unitDimension: "pressure_kpa_psi",
      allowZero: true,
    },
  ],
  presets: [
    {
      label: "Compressed Air Header (6 bar)",
      description: "600 kPa plant pneumatic supply",
      valuesSi: { pressure: 600 },
    },
    {
      label: "Standard Atmospheric (1 atm)",
      description: "101.325 kPa sea-level reference",
      valuesSi: { pressure: 101.325 },
    },
    {
      label: "Hydraulic System (210 bar)",
      description: "21,000 kPa mobile hydraulic circuit",
      valuesSi: { pressure: 21000 },
    },
  ],
  compute(inputs, unitSystem) {
    const norm = validateAndNormalizeInputs(this.fields, inputs, unitSystem);
    if (!norm.ok) {
      return buildErrorResult(norm.errors, norm.siInputs, "converter");
    }

    const kpa = norm.siInputs["pressure"] ?? 0;
    const bar = kpa / 100;
    const mpa = kpa / 1000;
    const psi = kpa * 0.14503773773020923;
    const atm = kpa / 101.325;

    const classification =
      bar < 1.5
        ? {
            label: "Low / Vacuum-Adjacent (< 1.5 bar)",
            detail: "Typical HVAC duct, blower, or atmospheric range.",
            tone: "emerald" as const,
          }
        : bar <= 16
          ? {
              label: "Pneumatic / Process Piping (1.5–16 bar)",
              detail: "Standard PN16 / ANSI Class 150 plant utilities range.",
              tone: "cyan" as const,
            }
          : {
              label: "High-Pressure Hydraulic (> 16 bar)",
              detail: "Requires high-pressure rated fittings (PN40+ / SAE J518).",
              tone: "amber" as const,
          };

    return {
      status: norm.warnings.length > 0 ? "warning" : "ok",
      classification,
      outputs: [
        makeOutputMetric({
          key: "bar",
          label: "Bar",
          siValue: bar,
          siUnit: "bar",
          imperialUnit: "bar",
          dimension: "none",
          unitSystem,
          decimals: 4,
          isPrimary: true,
          status: "good",
        }),
        makeOutputMetric({
          key: "psi",
          label: "Pounds per Square Inch",
          siValue: psi,
          siUnit: "psi",
          imperialUnit: "psi",
          dimension: "none",
          unitSystem,
          decimals: 3,
        }),
        makeOutputMetric({
          key: "kpa",
          label: "Kilopascal",
          siValue: kpa,
          siUnit: "kPa",
          imperialUnit: "kPa",
          dimension: "none",
          unitSystem,
          decimals: 2,
        }),
        makeOutputMetric({
          key: "mpa",
          label: "Megapascal",
          siValue: mpa,
          siUnit: "MPa",
          imperialUnit: "MPa",
          dimension: "none",
          unitSystem,
          decimals: 4,
        }),
        makeOutputMetric({
          key: "atm",
          label: "Atmospheres",
          siValue: atm,
          siUnit: "atm",
          imperialUnit: "atm",
          dimension: "none",
          unitSystem,
          decimals: 4,
        }),
      ],
      normalizedInputsSi: norm.siInputs,
      formulaSteps: [
        {
          stage: "validate",
          title: "Input Validation",
          expression: `P_kPa = ${formatEngineeringNumber(kpa, 3)} kPa`,
          result: "Valid (≥ 0)",
        },
        {
          stage: "normalize",
          title: "Base SI Pascal",
          expression: `${formatEngineeringNumber(kpa, 3)} kPa`,
          result: `${formatEngineeringNumber(kpa * 1000, 0)} Pa`,
        },
        {
          stage: "compute",
          title: "Exact Factor Scaling",
          expression: "bar = kPa/100, psi = kPa×0.145038",
          result: `${formatEngineeringNumber(bar, 3)} bar | ${formatEngineeringNumber(psi, 2)} psi`,
        },
        {
          stage: "classify",
          title: "Pressure Class",
          expression: `${formatEngineeringNumber(bar, 2)} bar`,
          result: classification.label,
        },
      ],
      warnings: norm.warnings,
      diagram: {
        kind: "converter",
        metrics: {
          primaryVal: bar,
          primaryUnit: "bar",
          secondaryVal: psi,
          secondaryUnit: "psi",
          ratioPct: Math.min(100, (bar / 25) * 100),
        },
      },
    };
  },
};
