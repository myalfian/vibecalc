import {
  buildErrorResult,
  makeOutputMetric,
  validateAndNormalizeInputs,
} from "../../helpers";
import type { CalculatorModule } from "../../types";
import { formatEngineeringNumber } from "../../units";

export const plasterMortarCalculator: CalculatorModule = {
  slug: "plaster-mortar",
  title: "Wall Plastering & Mortar Estimator",
  shortTitle: "Plaster Mortar",
  category: "civil",
  summary:
    "Calculate wet & dry plaster mortar volume, 50 kg cement bags, and fine sand mass for wall and ceiling finishes.",
  formulaDisplay: "V_dry = A · t · (1 + waste) · 1.33   |   Mix 1 : X (Cement : Sand)",
  standards: ["ASTM C926", "IS 1661 / BS EN 13914"],
  assumptions: [
    "Dry-to-wet mortar bulking factor = 1.33 (includes 20–33% void filling).",
    "Standard 1:4 (external/rich) or 1:6 (internal) cement-to-sand volumetric ratio.",
    "Cement density 1,440 kg/m³ (50 kg/bag); fine plaster sand 1,600 kg/m³.",
  ],
  constants: [
    { symbol: "12mm", name: "Internal Wall Plaster", value: "1:5 or 1:6 mix" },
    { symbol: "20mm", name: "External / Rough Coat", value: "1:4 mix" },
  ],
  keywords: ["plaster", "mortar", "render", "cement", "sand", "wall finish", "civilconcept"],
  fields: [
    {
      key: "area",
      label: "Net Plaster Area",
      symbol: "A",
      siUnit: "m²",
      imperialUnit: "ft²",
      defaultSi: 100,
      min: 1,
      max: 50000,
      step: 5,
      unitDimension: "area_m2_ft2",
      allowZero: false,
    },
    {
      key: "thickness",
      label: "Plaster Thickness",
      symbol: "t",
      siUnit: "mm",
      imperialUnit: "in",
      defaultSi: 12,
      min: 6,
      max: 50,
      step: 1,
      unitDimension: "length_mm_in",
      allowZero: false,
    },
    {
      key: "sandRatio",
      label: "Sand Parts (1 : X)",
      symbol: "X",
      siUnit: "parts",
      imperialUnit: "parts",
      defaultSi: 5,
      min: 2,
      max: 8,
      step: 1,
      unitDimension: "none",
      allowZero: false,
      helpText: "e.g., 4 for 1:4 rich external, 5 or 6 for internal wall.",
    },
    {
      key: "wastePct",
      label: "Joint & Drop Waste",
      symbol: "W%",
      siUnit: "%",
      imperialUnit: "%",
      defaultSi: 20,
      min: 0,
      max: 40,
      step: 5,
      unitDimension: "percent",
      allowZero: true,
    },
  ],
  presets: [
    {
      label: "100 m² Internal Wall (12 mm, 1:5)",
      description: "Standard single-coat internal smooth plaster",
      valuesSi: { area: 100, thickness: 12, sandRatio: 5, wastePct: 20 },
    },
    {
      label: "80 m² External Facade (20 mm, 1:4)",
      description: "Weather-resistant external render",
      valuesSi: { area: 80, thickness: 20, sandRatio: 4, wastePct: 20 },
    },
  ],
  compute(inputs, unitSystem) {
    const norm = validateAndNormalizeInputs(this.fields, inputs, unitSystem);
    if (!norm.ok) {
      return buildErrorResult(norm.errors, norm.siInputs, "converter");
    }

    const areaM2 = norm.siInputs["area"] ?? 100;
    const tMm = norm.siInputs["thickness"] ?? 12;
    const sandPart = norm.siInputs["sandRatio"] ?? 5;
    const waste = (norm.siInputs["wastePct"] ?? 0) / 100;

    const wetVolM3 = areaM2 * (tMm / 1000);
    const dryVolM3 = wetVolM3 * (1 + waste) * 1.33;
    const sumParts = 1 + sandPart;

    const cementKg = (1 / sumParts) * dryVolM3 * 1440;
    const cementBags = cementKg / 50;
    const sandKg = (sandPart / sumParts) * dryVolM3 * 1600;

    const classification =
      tMm <= 15
        ? {
            label: "Single-Coat Internal Plaster (≤ 15 mm)",
            detail: "Apply in one uniform coat over dampened masonry substrate.",
            tone: "emerald" as const,
          }
        : {
            label: "Two-Coat External / Dubbing Render (> 15 mm)",
            detail: "Apply 12 mm base scratch coat + 8 mm finish coat to prevent shrinkage cracks.",
            tone: "cyan" as const,
          };

    return {
      status: norm.warnings.length > 0 ? "warning" : "ok",
      classification,
      outputs: [
        makeOutputMetric({
          key: "cementBags",
          label: `Cement (50 kg Bags, 1:${sandPart})`,
          siValue: cementBags,
          siUnit: "bags",
          imperialUnit: "bags",
          dimension: "none",
          unitSystem,
          decimals: 1,
          isPrimary: true,
          status: "good",
        }),
        makeOutputMetric({
          key: "sandMass",
          label: "Fine Plaster Sand",
          siValue: sandKg,
          siUnit: "kg",
          imperialUnit: "lb",
          dimension: "mass_kg_lb",
          unitSystem,
          decimals: 0,
        }),
        makeOutputMetric({
          key: "dryVolume",
          label: "Dry Mortar Volume",
          siValue: dryVolM3,
          siUnit: "m³",
          imperialUnit: "yd³",
          dimension: "volume_m3_yd3",
          unitSystem,
          decimals: 2,
        }),
        makeOutputMetric({
          key: "wetVolume",
          label: "Net Wet Mortar",
          siValue: wetVolM3,
          siUnit: "m³",
          imperialUnit: "yd³",
          dimension: "volume_m3_yd3",
          unitSystem,
          decimals: 2,
        }),
      ],
      normalizedInputsSi: norm.siInputs,
      formulaSteps: [
        {
          stage: "validate",
          title: "Input Validation",
          expression: `A=${formatEngineeringNumber(areaM2, 1)}m², t=${formatEngineeringNumber(tMm, 0)}mm, 1:${sandPart}`,
          result: "Valid",
        },
        {
          stage: "normalize",
          title: "Dry Mortar Expansion",
          expression: `V_dry = ${formatEngineeringNumber(wetVolM3, 2)} × ${(1 + waste).toFixed(2)} × 1.33`,
          result: `${formatEngineeringNumber(dryVolM3, 2)} m³`,
        },
        {
          stage: "compute",
          title: "Cement & Sand Batch",
          expression: `Cement=${formatEngineeringNumber(cementKg, 0)}kg, Sand=${formatEngineeringNumber(sandKg, 0)}kg`,
          result: `${formatEngineeringNumber(cementBags, 1)} bags (50kg)`,
        },
        {
          stage: "classify",
          title: "Application Method",
          expression: `t = ${formatEngineeringNumber(tMm, 0)} mm`,
          result: classification.label,
        },
      ],
      warnings: norm.warnings,
      diagram: {
        kind: "converter",
        metrics: {
          "Plaster Area": `${formatEngineeringNumber(areaM2, 1)} m²`,
          "Cement Bags": formatEngineeringNumber(cementBags, 1),
          "Sand Mass": `${formatEngineeringNumber(sandKg, 0)} kg`,
          "Dry Mortar": `${formatEngineeringNumber(dryVolM3, 2)} m³`,
        },
      },
    };
  },
};
