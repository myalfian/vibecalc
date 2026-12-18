import {
  buildErrorResult,
  makeOutputMetric,
  validateAndNormalizeInputs,
} from "../../helpers";
import type { CalculatorModule } from "../../types";
import { formatEngineeringNumber } from "../../units";

export const staircaseDesignCalculator: CalculatorModule = {
  slug: "staircase-design",
  title: "Staircase Ergonomics & Concrete Estimator",
  shortTitle: "Staircase Design",
  category: "civil",
  summary:
    "Compute riser count, horizontal run, pitch angle, Blondel ergonomic index (2R+T), and RCC waist-slab concrete volume.",
  formulaDisplay: "N_r = round(H / R)   |   2R + T ∈ [600, 640] mm   |   V = V_waist + V_steps",
  standards: ["IBC Section 1011", "BS 5395-1 / Blondel's Rule"],
  assumptions: [
    "Straight-flight RCC staircase without intermediate landing.",
    "Blondel ergonomic comfort band: 600 mm ≤ 2R + T ≤ 640 mm.",
    "IBC max riser 178 mm (7 in), min tread 279 mm (11 in) for public stairs.",
  ],
  constants: [
    { symbol: "2R+T", name: "Blondel Ergonomic Target", value: "600 – 640 mm" },
  ],
  keywords: ["staircase", "riser", "tread", "waist slab", "concrete", "steps", "civilconcept"],
  fields: [
    {
      key: "floorHeight",
      label: "Floor-to-Floor Height",
      symbol: "H",
      siUnit: "m",
      imperialUnit: "ft",
      defaultSi: 3.15,
      min: 0.6,
      max: 8,
      step: 0.05,
      unitDimension: "length_m_ft",
      allowZero: false,
    },
    {
      key: "targetRiser",
      label: "Target Riser Height",
      symbol: "R",
      siUnit: "mm",
      imperialUnit: "in",
      defaultSi: 175,
      min: 100,
      max: 220,
      step: 5,
      unitDimension: "length_mm_in",
      allowZero: false,
    },
    {
      key: "treadDepth",
      label: "Tread / Going Depth",
      symbol: "T",
      siUnit: "mm",
      imperialUnit: "in",
      defaultSi: 275,
      min: 200,
      max: 400,
      step: 5,
      unitDimension: "length_mm_in",
      allowZero: false,
    },
    {
      key: "stairWidth",
      label: "Stair Flight Width",
      symbol: "W",
      siUnit: "m",
      imperialUnit: "ft",
      defaultSi: 1.2,
      min: 0.75,
      max: 4,
      step: 0.1,
      unitDimension: "length_m_ft",
      allowZero: false,
    },
    {
      key: "waistThickness",
      label: "Waist Slab Thickness",
      symbol: "t_w",
      siUnit: "mm",
      imperialUnit: "in",
      defaultSi: 150,
      min: 100,
      max: 350,
      step: 10,
      unitDimension: "length_mm_in",
      allowZero: false,
    },
  ],
  presets: [
    {
      label: "3.15m Residential Flight (18 Risers)",
      description: "R = 175 mm, T = 275 mm, W = 1.2 m",
      valuesSi: { floorHeight: 3.15, targetRiser: 175, treadDepth: 275, stairWidth: 1.2, waistThickness: 150 },
    },
    {
      label: "3.60m Commercial Flight (1.5m Wide)",
      description: "R = 165 mm, T = 290 mm, W = 1.5 m",
      valuesSi: { floorHeight: 3.6, targetRiser: 165, treadDepth: 290, stairWidth: 1.5, waistThickness: 175 },
    },
  ],
  compute(inputs, unitSystem) {
    const norm = validateAndNormalizeInputs(this.fields, inputs, unitSystem);
    if (!norm.ok) {
      return buildErrorResult(norm.errors, norm.siInputs, "staircase-design");
    }

    const H_m = norm.siInputs["floorHeight"] ?? 3.15;
    const R_target_mm = norm.siInputs["targetRiser"] ?? 175;
    const T_mm = norm.siInputs["treadDepth"] ?? 275;
    const W_m = norm.siInputs["stairWidth"] ?? 1.2;
    const tw_mm = norm.siInputs["waistThickness"] ?? 150;

    const numRisers = Math.max(2, Math.round((H_m * 1000) / R_target_mm));
    const actualRiserMm = (H_m * 1000) / numRisers;
    const numTreads = numRisers - 1;
    const totalRunM = (numTreads * T_mm) / 1000;
    const pitchDeg = (Math.atan2(actualRiserMm, T_mm) * 180) / Math.PI;
    const blondelMm = 2 * actualRiserMm + T_mm;

    const inclinedLenM = Math.hypot(H_m, totalRunM);
    const waistVolM3 = inclinedLenM * W_m * (tw_mm / 1000);
    const stepsVolM3 = numTreads * (0.5 * (actualRiserMm / 1000) * (T_mm / 1000)) * W_m;
    const totalConcreteM3 = waistVolM3 + stepsVolM3;

    let classification: {
      label: string;
      detail: string;
      tone: "emerald" | "cyan" | "amber" | "rose";
    };
    if (blondelMm >= 600 && blondelMm <= 640 && pitchDeg <= 38) {
      classification = {
        label: `Optimal Ergonomics (2R+T = ${formatEngineeringNumber(blondelMm, 0)} mm)`,
        detail: "Within Blondel comfort zone (600–640 mm) and safe pitch (≤ 38°).",
        tone: "emerald",
      };
    } else if (blondelMm >= 570 && blondelMm <= 670) {
      classification = {
        label: `Acceptable Flight (2R+T = ${formatEngineeringNumber(blondelMm, 0)} mm)`,
        detail: "Slightly outside 600–640 mm ideal; verify local building code riser/tread limits.",
        tone: "cyan",
      };
    } else {
      classification = {
        label: `Steep / Awkward Pitch (2R+T = ${formatEngineeringNumber(blondelMm, 0)} mm)`,
        detail: "Adjust target riser R or tread T to bring 2R+T into 600–640 mm.",
        tone: "amber",
      };
    }

    return {
      status: norm.warnings.length > 0 ? "warning" : "ok",
      classification,
      outputs: [
        makeOutputMetric({
          key: "numRisers",
          label: `Riser Count (${numTreads} Treads)`,
          siValue: numRisers,
          siUnit: "risers",
          imperialUnit: "risers",
          dimension: "none",
          unitSystem,
          decimals: 0,
          isPrimary: true,
          status: "good",
        }),
        makeOutputMetric({
          key: "actualRiser",
          label: "Actual Riser Height (R_act)",
          siValue: actualRiserMm,
          siUnit: "mm",
          imperialUnit: "in",
          dimension: "length_mm_in",
          unitSystem,
          decimals: 1,
        }),
        makeOutputMetric({
          key: "totalRun",
          label: "Horizontal Run (L_run)",
          siValue: totalRunM,
          siUnit: "m",
          imperialUnit: "ft",
          dimension: "length_m_ft",
          unitSystem,
          decimals: 2,
        }),
        makeOutputMetric({
          key: "concreteVolume",
          label: "Total RCC Concrete Volume",
          siValue: totalConcreteM3,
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
          expression: `H=${formatEngineeringNumber(H_m, 2)}m, R_tgt=${formatEngineeringNumber(R_target_mm, 0)}mm, T=${formatEngineeringNumber(T_mm, 0)}mm`,
          result: "Valid",
        },
        {
          stage: "normalize",
          title: "Riser & Tread Count",
          expression: `Nr = round(${formatEngineeringNumber(H_m * 1000, 0)} / ${formatEngineeringNumber(R_target_mm, 0)})`,
          result: `${numRisers} risers @ ${formatEngineeringNumber(actualRiserMm, 1)} mm`,
        },
        {
          stage: "compute",
          title: "Run & Concrete Volume",
          expression: `L_run=${formatEngineeringNumber(totalRunM, 2)}m, V = V_waist + V_steps`,
          result: `${formatEngineeringNumber(totalConcreteM3, 2)} m³ (${formatEngineeringNumber(pitchDeg, 1)}°)`,
        },
        {
          stage: "classify",
          title: "Blondel Comfort Check",
          expression: `2R+T = ${formatEngineeringNumber(blondelMm, 0)} mm`,
          result: classification.label,
        },
      ],
      warnings: norm.warnings,
      diagram: {
        kind: "staircase-design",
        metrics: {
          numRisers,
          pitchDeg,
          blondelMm,
          totalRunM,
        },
      },
    };
  },
};
