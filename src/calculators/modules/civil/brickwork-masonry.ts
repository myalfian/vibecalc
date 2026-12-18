import {
  buildErrorResult,
  makeOutputMetric,
  validateAndNormalizeInputs,
} from "../../helpers";
import type { CalculatorModule } from "../../types";
import { formatEngineeringNumber } from "../../units";

export const brickworkMasonryCalculator: CalculatorModule = {
  slug: "brickwork-masonry",
  title: "Brickwork & Mortar BOQ Estimator",
  shortTitle: "Brickwork & Mortar",
  category: "civil",
  summary:
    "Estimate clay/modular brick count, wet & dry mortar volume, cement bags, and masonry sand for wall construction.",
  formulaDisplay: "N_bricks = V_wall / V_modular   |   V_dry_mortar = (V_wall − N·V_brick) × 1.33",
  standards: ["ASTM C62 / C270", "IS 1077 / BS EN 771-1"],
  assumptions: [
    "Modular brick size: 190 × 90 × 90 mm with 10 mm mortar joint (nominal 200 × 100 × 100 mm).",
    "Mortar dry-volume bulking factor = 1.33; 1:6 cement-to-sand mortar ratio.",
    "Cement density 1,440 kg/m³ (50 kg/bag); sand density 1,600 kg/m³.",
  ],
  constants: [
    { symbol: "V_mod", name: "Modular Brick + Mortar", value: "0.0020 m³ (500 bricks/m³)" },
    { symbol: "k_m", name: "Dry Mortar Factor", value: "1.33" },
  ],
  keywords: ["brick", "masonry", "mortar", "wall", "boq", "cement", "sand", "civil"],
  fields: [
    {
      key: "length",
      label: "Wall Length",
      symbol: "L",
      siUnit: "m",
      imperialUnit: "ft",
      defaultSi: 10,
      min: 0.5,
      max: 1000,
      step: 0.5,
      unitDimension: "length_m_ft",
      allowZero: false,
    },
    {
      key: "height",
      label: "Wall Height",
      symbol: "H",
      siUnit: "m",
      imperialUnit: "ft",
      defaultSi: 3,
      min: 0.3,
      max: 50,
      step: 0.25,
      unitDimension: "length_m_ft",
      allowZero: false,
    },
    {
      key: "thickness",
      label: "Wall Thickness",
      symbol: "t",
      siUnit: "mm",
      imperialUnit: "in",
      defaultSi: 230,
      min: 90,
      max: 1000,
      step: 10,
      unitDimension: "length_mm_in",
      allowZero: false,
      helpText: "e.g., 115 mm (half-brick) or 230 mm (full-brick).",
    },
    {
      key: "wastePct",
      label: "Breakage & Waste",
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
      label: "10m × 3m Full-Brick Wall (230 mm)",
      description: "Exterior/structural 230 mm masonry wall",
      valuesSi: { length: 10, height: 3, thickness: 230, wastePct: 5 },
    },
    {
      label: "6m × 2.8m Partition Wall (115 mm)",
      description: "Interior half-brick partition wall",
      valuesSi: { length: 6, height: 2.8, thickness: 115, wastePct: 5 },
    },
  ],
  compute(inputs, unitSystem) {
    const norm = validateAndNormalizeInputs(this.fields, inputs, unitSystem);
    if (!norm.ok) {
      return buildErrorResult(norm.errors, norm.siInputs, "converter");
    }

    const L = norm.siInputs["length"] ?? 10;
    const H = norm.siInputs["height"] ?? 3;
    const tMm = norm.siInputs["thickness"] ?? 230;
    const waste = (norm.siInputs["wastePct"] ?? 0) / 100;

    const wallAreaM2 = L * H;
    const wallVolM3 = wallAreaM2 * (tMm / 1000);

    const modVol = 0.2 * 0.1 * 0.1; // 0.002 m^3
    const actualBrickVol = 0.19 * 0.09 * 0.09; // 0.001539 m^3
    const netBricks = wallVolM3 / modVol;
    const totalBricks = Math.ceil(netBricks * (1 + waste));

    const wetMortarM3 = Math.max(0, wallVolM3 - netBricks * actualBrickVol);
    const dryMortarM3 = wetMortarM3 * 1.33 * (1 + waste);
    // 1:6 cement:sand mortar
    const cementKg = (1 / 7) * dryMortarM3 * 1440;
    const cementBags = cementKg / 50;
    const sandKg = (6 / 7) * dryMortarM3 * 1600;

    const classification =
      tMm < 150
        ? {
            label: "Half-Brick Partition (Non-Load-Bearing)",
            detail: "Provide RCC lintel/tie-beam stiffeners if wall height exceeds 3 m.",
            tone: "cyan" as const,
          }
        : {
            label: "Full-Brick Masonry Wall (≥ 150 mm)",
            detail: "Suitable for exterior infill or low-rise bearing; use Type N/S mortar.",
            tone: "emerald" as const,
          };

    return {
      status: norm.warnings.length > 0 ? "warning" : "ok",
      classification,
      outputs: [
        makeOutputMetric({
          key: "brickCount",
          label: "Total Bricks Required (incl. waste)",
          siValue: totalBricks,
          siUnit: "bricks",
          imperialUnit: "bricks",
          dimension: "none",
          unitSystem,
          decimals: 0,
          isPrimary: true,
          status: "good",
        }),
        makeOutputMetric({
          key: "wallVolume",
          label: "Net Wall Volume",
          siValue: wallVolM3,
          siUnit: "m³",
          imperialUnit: "yd³",
          dimension: "volume_m3_yd3",
          unitSystem,
          decimals: 2,
        }),
        makeOutputMetric({
          key: "cementBags",
          label: "Mortar Cement (50 kg Bags, 1:6)",
          siValue: cementBags,
          siUnit: "bags",
          imperialUnit: "bags",
          dimension: "none",
          unitSystem,
          decimals: 1,
        }),
        makeOutputMetric({
          key: "sandMass",
          label: "Mortar Sand Mass",
          siValue: sandKg,
          siUnit: "kg",
          imperialUnit: "lb",
          dimension: "mass_kg_lb",
          unitSystem,
          decimals: 0,
        }),
      ],
      normalizedInputsSi: norm.siInputs,
      formulaSteps: [
        {
          stage: "validate",
          title: "Input Validation",
          expression: `L=${formatEngineeringNumber(L, 2)}m, H=${formatEngineeringNumber(H, 2)}m, t=${formatEngineeringNumber(tMm, 0)}mm`,
          result: "Valid",
        },
        {
          stage: "normalize",
          title: "Wall Gross Volume",
          expression: `V = ${formatEngineeringNumber(L, 2)} × ${formatEngineeringNumber(H, 2)} × ${formatEngineeringNumber(tMm / 1000, 3)}`,
          result: `${formatEngineeringNumber(wallVolM3, 2)} m³`,
        },
        {
          stage: "compute",
          title: "Bricks & 1:6 Mortar",
          expression: `N = (V/0.002)×${(1 + waste).toFixed(2)}, V_dry = ${formatEngineeringNumber(dryMortarM3, 2)} m³`,
          result: `${totalBricks} bricks | ${formatEngineeringNumber(cementBags, 1)} bags`,
        },
        {
          stage: "classify",
          title: "Wall Class",
          expression: `t = ${formatEngineeringNumber(tMm, 0)} mm`,
          result: classification.label,
        },
      ],
      warnings: norm.warnings,
      diagram: {
        kind: "converter",
        metrics: {
          "Wall Area": `${formatEngineeringNumber(wallAreaM2, 1)} m²`,
          "Total Bricks": totalBricks,
          "Dry Mortar": `${formatEngineeringNumber(dryMortarM3, 2)} m³`,
          "Cement Bags": formatEngineeringNumber(cementBags, 1),
        },
      },
    };
  },
};
