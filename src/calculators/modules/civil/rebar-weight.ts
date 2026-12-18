import {
  buildErrorResult,
  makeOutputMetric,
  validateAndNormalizeInputs,
} from "../../helpers";
import type { CalculatorModule } from "../../types";
import { formatEngineeringNumber } from "../../units";

export const rebarWeightCalculator: CalculatorModule = {
  slug: "rebar-weight",
  title: "Rebar Weight & Bar Bending Estimator",
  shortTitle: "Rebar Weight",
  category: "civil",
  summary:
    "Compute deformed steel reinforcement unit weight, total mass, metric tonnage, and lap-waste allowance.",
  formulaDisplay: "w = (π/4) · d² · ρ_s ≈ d² / 162.28 (kg/m)   |   W = w · L · N · (1 + waste)",
  standards: ["ASTM A615 / A706", "BS 4449 / ISO 6935-2"],
  assumptions: [
    "Nominal deformed carbon-steel density ρ_s = 7,850 kg/m³.",
    "Circular nominal cross-section based on bar diameter d (mm).",
    "Standard 12 m (40 ft) stock bar length used for stock-bar count estimate.",
  ],
  constants: [
    { symbol: "ρ_s", name: "Reinforcing Steel Density", value: "7,850 kg/m³ (490 lb/ft³)" },
    { symbol: "D16", name: "16 mm / #5 Bar Unit Weight", value: "1.578 kg/m" },
  ],
  keywords: ["rebar", "bbs", "bar bending", "steel weight", "reinforcement", "astm", "civil"],
  fields: [
    {
      key: "diameter",
      label: "Bar Diameter",
      symbol: "d",
      siUnit: "mm",
      imperialUnit: "in",
      defaultSi: 16,
      min: 6,
      max: 50,
      step: 2,
      unitDimension: "length_mm_in",
      allowZero: false,
    },
    {
      key: "length",
      label: "Cut Length per Bar",
      symbol: "L",
      siUnit: "m",
      imperialUnit: "ft",
      defaultSi: 6.0,
      min: 0.2,
      max: 24,
      step: 0.5,
      unitDimension: "length_m_ft",
      allowZero: false,
    },
    {
      key: "count",
      label: "Number of Bars",
      symbol: "N",
      siUnit: "bars",
      imperialUnit: "bars",
      defaultSi: 24,
      min: 1,
      max: 10000,
      step: 1,
      unitDimension: "none",
      allowZero: false,
    },
    {
      key: "wastePct",
      label: "Lap & Cutting Waste",
      symbol: "W%",
      siUnit: "%",
      imperialUnit: "%",
      defaultSi: 5,
      min: 0,
      max: 25,
      step: 1,
      unitDimension: "percent",
      allowZero: true,
    },
  ],
  presets: [
    {
      label: "D16 Beam Main Bars (24 × 6m)",
      description: "16 mm (#5) longitudinal reinforcement with 5% lap",
      valuesSi: { diameter: 16, length: 6, count: 24, wastePct: 5 },
    },
    {
      label: "D10 Slab Mesh (80 × 4.5m)",
      description: "10 mm (#3) slab distribution bars",
      valuesSi: { diameter: 10, length: 4.5, count: 80, wastePct: 5 },
    },
  ],
  compute(inputs, unitSystem) {
    const norm = validateAndNormalizeInputs(this.fields, inputs, unitSystem);
    if (!norm.ok) {
      return buildErrorResult(norm.errors, norm.siInputs, "converter");
    }

    const dMm = norm.siInputs["diameter"] ?? 16;
    const lenM = norm.siInputs["length"] ?? 6;
    const count = norm.siInputs["count"] ?? 1;
    const waste = (norm.siInputs["wastePct"] ?? 0) / 100;

    const dM = dMm / 1000;
    const areaM2 = (Math.PI / 4) * dM * dM;
    const unitWeightKgM = areaM2 * 7850;
    const totalLengthM = lenM * count * (1 + waste);
    const totalMassKg = unitWeightKgM * totalLengthM;
    const metricTons = totalMassKg / 1000;
    const stockBars12m = Math.ceil(totalLengthM / 12);

    const classification =
      dMm <= 12
        ? {
            label: "Light / Stirrup & Slab Mesh (≤ 12 mm)",
            detail: "Typically used for ties, stirrups, and temperature/shrinkage mesh.",
            tone: "emerald" as const,
          }
        : dMm <= 25
          ? {
              label: "Primary Structural Flexural (13–25 mm)",
              detail: "Standard beam, slab, and column longitudinal reinforcement.",
              tone: "cyan" as const,
            }
          : {
              label: "Heavy Foundation / Column (> 25 mm)",
              detail: "Verify minimum bend radius (≥ 6d–8d) and mechanical coupler splice.",
              tone: "amber" as const,
            };

    return {
      status: norm.warnings.length > 0 ? "warning" : "ok",
      classification,
      outputs: [
        makeOutputMetric({
          key: "totalMass",
          label: "Total Steel Mass (incl. waste)",
          siValue: totalMassKg,
          siUnit: "kg",
          imperialUnit: "lb",
          dimension: "mass_kg_lb",
          unitSystem,
          decimals: 1,
          isPrimary: true,
          status: "good",
        }),
        makeOutputMetric({
          key: "unitWeight",
          label: "Unit Weight",
          siValue: unitWeightKgM,
          siUnit: "kg/m",
          imperialUnit: "lb/ft",
          dimension: "mass_kgm_lbft",
          unitSystem,
          decimals: 3,
        }),
        makeOutputMetric({
          key: "totalLength",
          label: "Total Length (incl. waste)",
          siValue: totalLengthM,
          siUnit: "m",
          imperialUnit: "ft",
          dimension: "length_m_ft",
          unitSystem,
          decimals: 1,
        }),
        makeOutputMetric({
          key: "metricTons",
          label: "Tonnage / 12m Stock Bars",
          siValue: metricTons,
          siUnit: `t (${stockBars12m}×12m)`,
          imperialUnit: `t (${stockBars12m}×12m)`,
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
          expression: `d=${formatEngineeringNumber(dMm, 1)} mm, L=${formatEngineeringNumber(lenM, 2)} m, N=${formatEngineeringNumber(count, 0)}`,
          result: "Valid",
        },
        {
          stage: "normalize",
          title: "Unit Steel Weight",
          expression: `w = (π/4)·(${formatEngineeringNumber(dMm, 1)}mm)²·7850`,
          result: `${formatEngineeringNumber(unitWeightKgM, 3)} kg/m`,
        },
        {
          stage: "compute",
          title: "Total Mass & Stock Bars",
          expression: `W = ${formatEngineeringNumber(unitWeightKgM, 3)} × ${formatEngineeringNumber(totalLengthM, 1)} m`,
          result: `${formatEngineeringNumber(totalMassKg, 1)} kg (${formatEngineeringNumber(metricTons, 3)} t)`,
        },
        {
          stage: "classify",
          title: "Bar Size Category",
          expression: `d = ${formatEngineeringNumber(dMm, 1)} mm`,
          result: classification.label,
        },
      ],
      warnings: norm.warnings,
      diagram: {
        kind: "converter",
        metrics: {
          "Unit Weight": `${formatEngineeringNumber(unitWeightKgM, 3)} kg/m`,
          "Total Mass": `${formatEngineeringNumber(totalMassKg, 1)} kg`,
          "Total Length": `${formatEngineeringNumber(totalLengthM, 1)} m`,
          "12m Stock Bars": stockBars12m,
        },
      },
    };
  },
};
