import {
  buildErrorResult,
  makeOutputMetric,
  validateAndNormalizeInputs,
} from "../../helpers";
import type { CalculatorModule } from "../../types";
import { formatEngineeringNumber } from "../../units";

export const luxIntensityCalculator: CalculatorModule = {
  slug: "lux-intensity",
  title: "Lighting Lux Intensity & Lumen",
  shortTitle: "Lux Intensity",
  category: "electrical",
  summary:
    "Calculate theoretical and realistic room illuminance (Lux) using Utilization Factor (UF) and Maintenance Factor (MF).",
  formulaDisplay: "E_real = (N · F · UF · MF) / (L · W)",
  standards: ["EN 12464-1 / IESNA", "Interior Lighting Design"],
  assumptions: [
    "Uniformly spaced ceiling luminaires over a rectangular working plane.",
    "Realistic illuminance accounts for room surface reflectance (UF ≈ 0.7) and lamp depreciation (MF ≈ 0.8).",
    "Recommended levels: Corridor 50–100 lx, Living 100–200 lx, Office/Workshop 300–500 lx, Inspection 750–1500 lx.",
  ],
  constants: [
    { symbol: "UF", name: "Typical Utilization Factor", value: "0.70" },
    { symbol: "MF", name: "Typical Maintenance Factor", value: "0.80" },
  ],
  keywords: ["lux", "lumen", "lighting", "illuminance", "room", "uf", "mf", "electrical"],
  fields: [
    {
      key: "roomLength",
      label: "Room Length",
      symbol: "L",
      siUnit: "m",
      imperialUnit: "ft",
      defaultSi: 5.0,
      min: 1,
      max: 100,
      step: 0.5,
      unitDimension: "length_m_ft",
      allowZero: false,
    },
    {
      key: "roomWidth",
      label: "Room Width",
      symbol: "W",
      siUnit: "m",
      imperialUnit: "ft",
      defaultSi: 4.0,
      min: 1,
      max: 100,
      step: 0.5,
      unitDimension: "length_m_ft",
      allowZero: false,
    },
    {
      key: "fixtureCount",
      label: "Number of Luminaires",
      symbol: "N",
      siUnit: "nos",
      imperialUnit: "nos",
      defaultSi: 4,
      min: 1,
      max: 200,
      step: 1,
      unitDimension: "none",
      allowZero: false,
    },
    {
      key: "lumensPerFixture",
      label: "Lumens per Light",
      symbol: "F",
      siUnit: "lm",
      imperialUnit: "lm",
      defaultSi: 2000,
      min: 100,
      max: 50000,
      step: 100,
      unitDimension: "none",
      allowZero: false,
    },
    {
      key: "utilizationFactor",
      label: "Utilization Factor",
      symbol: "UF",
      siUnit: "—",
      imperialUnit: "—",
      defaultSi: 0.7,
      min: 0.2,
      max: 1.0,
      step: 0.05,
      unitDimension: "none",
      allowZero: false,
    },
    {
      key: "maintenanceFactor",
      label: "Maintenance Factor",
      symbol: "MF",
      siUnit: "—",
      imperialUnit: "—",
      defaultSi: 0.8,
      min: 0.4,
      max: 1.0,
      step: 0.05,
      unitDimension: "none",
      allowZero: false,
    },
  ],
  presets: [
    {
      label: "Standard Room (5×4 m, 4 × 2,000 lm)",
      description: "UF=0.7, MF=0.8 → 224 Lux",
      valuesSi: {
        roomLength: 5,
        roomWidth: 4,
        fixtureCount: 4,
        lumensPerFixture: 2000,
        utilizationFactor: 0.7,
        maintenanceFactor: 0.8,
      },
    },
    {
      label: "Office Workspace (8×6 m, 12 × 3,200 lm)",
      description: "Target 300–500 Lux office task level",
      valuesSi: {
        roomLength: 8,
        roomWidth: 6,
        fixtureCount: 12,
        lumensPerFixture: 3200,
        utilizationFactor: 0.7,
        maintenanceFactor: 0.8,
      },
    },
  ],
  compute(inputs, unitSystem) {
    const norm = validateAndNormalizeInputs(this.fields, inputs, unitSystem);
    if (!norm.ok) {
      return buildErrorResult(norm.errors, norm.siInputs, "lux-intensity");
    }

    const L = norm.siInputs["roomLength"] ?? 5;
    const W = norm.siInputs["roomWidth"] ?? 4;
    const N = Math.round(norm.siInputs["fixtureCount"] ?? 4);
    const F = norm.siInputs["lumensPerFixture"] ?? 2000;
    const UF = norm.siInputs["utilizationFactor"] ?? 0.7;
    const MF = norm.siInputs["maintenanceFactor"] ?? 0.8;

    const area = L * W;
    const totalLumens = N * F;
    const theoreticalLux = totalLumens / area;
    const realisticLux = (totalLumens * UF * MF) / area;

    const classification =
      realisticLux < 100
        ? {
            label: "Corridor / Ambient (< 100 lx)",
            detail: "Suitable for hallways, storage, or circulation zones.",
            tone: "amber" as const,
          }
        : realisticLux < 300
          ? {
              label: "Residential / Living (100–300 lx)",
              detail: "Comfortable for bedrooms, living rooms, and lounges.",
              tone: "cyan" as const,
            }
          : realisticLux <= 750
            ? {
                label: "Office / Workshop (300–750 lx)",
                detail: "Meets EN 12464-1 / IESNA task lighting for offices & workshops.",
                tone: "emerald" as const,
              }
            : {
                label: "Inspection / Precision (> 750 lx)",
                detail: "High-illuminance level for detailed inspection & fine assembly.",
                tone: "cyan" as const,
              };

    return {
      status: norm.warnings.length > 0 ? "warning" : "ok",
      classification,
      outputs: [
        makeOutputMetric({
          key: "realisticLux",
          label: "Realistic Illuminance (E_real)",
          siValue: realisticLux,
          siUnit: "lx",
          imperialUnit: "lx",
          dimension: "none",
          unitSystem,
          decimals: 0,
          isPrimary: true,
          status: "good",
        }),
        makeOutputMetric({
          key: "theoreticalLux",
          label: "Theoretical Illuminance",
          siValue: theoreticalLux,
          siUnit: "lx",
          imperialUnit: "lx",
          dimension: "none",
          unitSystem,
          decimals: 0,
        }),
        makeOutputMetric({
          key: "roomArea",
          label: "Floor Area",
          siValue: area,
          siUnit: "m²",
          imperialUnit: "ft²",
          dimension: "area_m2_ft2",
          unitSystem,
          decimals: 1,
        }),
        makeOutputMetric({
          key: "totalLumens",
          label: "Total Luminous Flux",
          siValue: totalLumens,
          siUnit: "lm",
          imperialUnit: "lm",
          dimension: "none",
          unitSystem,
          decimals: 0,
        }),
      ],
      normalizedInputsSi: norm.siInputs,
      formulaSteps: [
        {
          stage: "validate",
          title: "Room & Fixtures",
          expression: `${formatEngineeringNumber(L, 1)}×${formatEngineeringNumber(W, 1)} m, ${N} × ${F} lm`,
          result: `Area = ${formatEngineeringNumber(area, 1)} m²`,
        },
        {
          stage: "normalize",
          title: "Loss Factors",
          expression: `UF = ${UF}, MF = ${MF}`,
          result: `Net Factor = ${formatEngineeringNumber(UF * MF, 2)}`,
        },
        {
          stage: "compute",
          title: "Lux Calculation",
          expression: `E = (${totalLumens} × ${UF} × ${MF}) / ${formatEngineeringNumber(area, 1)}`,
          result: `${formatEngineeringNumber(realisticLux, 0)} lx`,
        },
        {
          stage: "classify",
          title: "Task Suitability",
          expression: `E_real = ${formatEngineeringNumber(realisticLux, 0)} lx`,
          result: classification.label,
        },
      ],
      warnings: norm.warnings,
      diagram: {
        kind: "lux-intensity",
        metrics: {
          N,
          realisticLux,
          theoreticalLux,
        },
      },
    };
  },
};
