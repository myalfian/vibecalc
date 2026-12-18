import {
  buildErrorResult,
  makeOutputMetric,
  validateAndNormalizeInputs,
} from "../../helpers";
import type { CalculatorModule } from "../../types";
import { formatEngineeringNumber } from "../../units";

export const concreteMixCalculator: CalculatorModule = {
  slug: "concrete-mix",
  title: "Concrete Batch & Mix Estimator",
  shortTitle: "Concrete Mix",
  category: "civil",
  summary:
    "Estimate dry-rodded cement bags, fine sand, coarse aggregate, and mixing water for nominal M20 (1:1.5:3) concrete.",
  formulaDisplay: "V_dry = V_wet × 1.54 × (1 + waste)   |   1 : 1.5 : 3 (M20)",
  standards: ["ACI 211.1", "IS 456 / BS 8500"],
  assumptions: [
    "Nominal M20 mix proportion (1 Cement : 1.5 Sand : 3 Coarse Aggregate by volume).",
    "Dry-to-wet bulking/voids factor = 1.54.",
    "Bulk densities: Cement 1,440 kg/m³, Sand 1,600 kg/m³, Aggregate 1,500 kg/m³; 1 bag = 50 kg.",
  ],
  constants: [
    { symbol: "k_dry", name: "Dry Volume Factor", value: "1.54" },
    { symbol: "M_bag", name: "Standard Cement Bag", value: "50 kg (110.2 lb)" },
  ],
  keywords: ["concrete", "cement", "sand", "aggregate", "m20", "batch", "slab", "footing"],
  fields: [
    {
      key: "volume",
      label: "Net Pour Volume",
      symbol: "V",
      siUnit: "m³",
      imperialUnit: "yd³",
      defaultSi: 5,
      min: 0.1,
      max: 5000,
      step: 0.5,
      unitDimension: "volume_m3_yd3",
      allowZero: true,
    },
    {
      key: "wastePct",
      label: "Waste & Spillage Margin",
      symbol: "W%",
      siUnit: "%",
      imperialUnit: "%",
      defaultSi: 10,
      min: 0,
      max: 30,
      step: 1,
      unitDimension: "percent",
      allowZero: true,
    },
    {
      key: "wcRatio",
      label: "Water-Cement Ratio",
      symbol: "w/c",
      siUnit: "ratio",
      imperialUnit: "ratio",
      defaultSi: 0.5,
      min: 0.35,
      max: 0.7,
      step: 0.02,
      unitDimension: "none",
      allowZero: false,
    },
  ],
  presets: [
    {
      label: "5 m³ Structural Slab",
      description: "M20 nominal mix with 10% site waste",
      valuesSi: { volume: 5, wastePct: 10, wcRatio: 0.5 },
    },
    {
      label: "1.5 m³ Equipment Pad",
      description: "Low w/c (0.45) dense concrete pad",
      valuesSi: { volume: 1.5, wastePct: 8, wcRatio: 0.45 },
    },
  ],
  compute(inputs, unitSystem) {
    const norm = validateAndNormalizeInputs(this.fields, inputs, unitSystem);
    if (!norm.ok) {
      return buildErrorResult(norm.errors, norm.siInputs, "concrete-mix");
    }

    const V_wet = norm.siInputs["volume"] ?? 0;
    const waste = (norm.siInputs["wastePct"] ?? 0) / 100;
    const wc = norm.siInputs["wcRatio"] ?? 0.5;

    const V_dry = V_wet * (1 + waste) * 1.54;
    const sumParts = 1 + 1.5 + 3; // 5.5

    const cementVol = (1 / sumParts) * V_dry;
    const sandVol = (1.5 / sumParts) * V_dry;
    const aggVol = (3 / sumParts) * V_dry;

    const cementKg = cementVol * 1440;
    const bags50Kg = cementKg / 50;
    const sandKg = sandVol * 1600;
    const aggKg = aggVol * 1500;
    const waterL = cementKg * wc;

    let classification: {
      label: string;
      detail: string;
      tone: "emerald" | "cyan" | "amber" | "rose";
    };
    if (wc <= 0.45) {
      classification = {
        label: "High-Durability Low w/c (≤ 0.45)",
        detail: "Low permeability; consider plasticizer/admixture for workability.",
        tone: "emerald",
      };
    } else if (wc <= 0.55) {
      classification = {
        label: "Standard Structural Workability (0.46–0.55)",
        detail: "Balanced strength and slump for slabs, beams, and footings.",
        tone: "cyan",
      };
    } else {
      classification = {
        label: "High w/c (> 0.55) — Strength Risk",
        detail: "Excess water reduces compressive strength and increases shrinkage cracking.",
        tone: "amber",
      };
    }

    return {
      status: wc > 0.55 || norm.warnings.length > 0 ? "warning" : "ok",
      classification,
      outputs: [
        makeOutputMetric({
          key: "cementBags",
          label: "Cement (50 kg Bags)",
          siValue: bags50Kg,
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
          label: "Fine Sand Mass",
          siValue: sandKg,
          siUnit: "kg",
          imperialUnit: "lb",
          dimension: "mass_kg_lb",
          unitSystem,
          decimals: 0,
        }),
        makeOutputMetric({
          key: "aggMass",
          label: "Coarse Aggregate Mass",
          siValue: aggKg,
          siUnit: "kg",
          imperialUnit: "lb",
          dimension: "mass_kg_lb",
          unitSystem,
          decimals: 0,
        }),
        makeOutputMetric({
          key: "waterVolume",
          label: "Mixing Water",
          siValue: waterL,
          siUnit: "L",
          imperialUnit: "gal",
          dimension: "flow_lpm_gpm", // 1 L = 0.264172 US gal exact!
          unitSystem,
          decimals: 0,
        }),
      ],
      normalizedInputsSi: norm.siInputs,
      formulaSteps: [
        {
          stage: "validate",
          title: "Input Validation",
          expression: `V_wet=${formatEngineeringNumber(V_wet)} m³, waste=${(waste * 100).toFixed(0)}%, w/c=${wc}`,
          result: "Valid",
        },
        {
          stage: "normalize",
          title: "Dry Volume Expansion",
          expression: `V_dry = ${formatEngineeringNumber(V_wet)} × ${(1 + waste).toFixed(2)} × 1.54`,
          result: `${formatEngineeringNumber(V_dry, 2)} m³`,
        },
        {
          stage: "compute",
          title: "1:1.5:3 Batch Quantities",
          expression: `Cement=${formatEngineeringNumber(cementKg, 0)} kg (${formatEngineeringNumber(bags50Kg, 1)} bags)`,
          result: `Sand=${formatEngineeringNumber(sandKg, 0)} kg, Agg=${formatEngineeringNumber(aggKg, 0)} kg`,
        },
        {
          stage: "classify",
          title: "Water-Cement Check",
          expression: `w/c = ${wc}`,
          result: classification.label,
        },
      ],
      warnings: norm.warnings,
      diagram: {
        kind: "concrete-mix",
        metrics: {
          cementKg,
          sandKg,
          aggKg,
          waterL,
          bags50Kg,
        },
      },
    };
  },
};
