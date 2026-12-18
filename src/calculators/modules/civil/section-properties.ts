import {
  buildErrorResult,
  makeOutputMetric,
  validateAndNormalizeInputs,
} from "../../helpers";
import type { CalculatorModule } from "../../types";
import { formatEngineeringNumber } from "../../units";

export const sectionPropertiesCalculator: CalculatorModule = {
  slug: "section-properties",
  title: "I-Beam Section Properties (Ix, Iy, Sx)",
  shortTitle: "Section Properties",
  category: "civil",
  summary:
    "Compute area, strong/weak-axis moments of inertia, elastic section modulus, and radius of gyration for symmetric I/H sections.",
  formulaDisplay: "Ix = (bf·h³ − (bf−tw)·(h−2tf)³) / 12   |   Sx = 2·Ix / h",
  standards: ["AISC 360-22", "Eurocode 3 (EN 1993-1-1)"],
  assumptions: [
    "Doubly symmetric sharp-cornered wide-flange or I-section (root fillets neglected).",
    "Geometric invariants: total depth h > 2·tf and flange width bf > tw.",
    "Steel unit mass calculated at ρ = 7,850 kg/m³.",
  ],
  constants: [
    { symbol: "IPE300", name: "Reference IPE 300 Ix", value: "8,356 cm⁴ (approx. sharp)" },
  ],
  keywords: ["section properties", "inertia", "modulus", "i-beam", "wide flange", "gyration", "civilcalc"],
  fields: [
    {
      key: "depth",
      label: "Total Section Depth",
      symbol: "h",
      siUnit: "mm",
      imperialUnit: "in",
      defaultSi: 300,
      min: 40,
      max: 2000,
      step: 10,
      unitDimension: "length_mm_in",
      allowZero: false,
    },
    {
      key: "flangeWidth",
      label: "Flange Width",
      symbol: "b_f",
      siUnit: "mm",
      imperialUnit: "in",
      defaultSi: 150,
      min: 20,
      max: 1000,
      step: 5,
      unitDimension: "length_mm_in",
      allowZero: false,
    },
    {
      key: "flangeThickness",
      label: "Flange Thickness",
      symbol: "t_f",
      siUnit: "mm",
      imperialUnit: "in",
      defaultSi: 10.7,
      min: 2,
      max: 150,
      step: 0.5,
      unitDimension: "length_mm_in",
      allowZero: false,
    },
    {
      key: "webThickness",
      label: "Web Thickness",
      symbol: "t_w",
      siUnit: "mm",
      imperialUnit: "in",
      defaultSi: 7.1,
      min: 2,
      max: 100,
      step: 0.5,
      unitDimension: "length_mm_in",
      allowZero: false,
    },
  ],
  presets: [
    {
      label: "IPE 300 (300 × 150 × 10.7 × 7.1 mm)",
      description: "Standard European medium-flange beam",
      valuesSi: { depth: 300, flangeWidth: 150, flangeThickness: 10.7, webThickness: 7.1 },
    },
    {
      label: "HEA 200 (190 × 200 × 10 × 6.5 mm)",
      description: "Wide-flange H-column profile",
      valuesSi: { depth: 190, flangeWidth: 200, flangeThickness: 10, webThickness: 6.5 },
    },
  ],
  compute(inputs, unitSystem) {
    const norm = validateAndNormalizeInputs(this.fields, inputs, unitSystem);
    const h = norm.siInputs["depth"] ?? 300;
    const bf = norm.siInputs["flangeWidth"] ?? 150;
    const tf = norm.siInputs["flangeThickness"] ?? 10.7;
    const tw = norm.siInputs["webThickness"] ?? 7.1;

    if (norm.ok) {
      if (2 * tf >= h) {
        norm.ok = false;
        norm.errors.push("2 × Flange Thickness (tf) must be less than Total Depth (h).");
      }
      if (tw >= bf) {
        norm.ok = false;
        norm.errors.push("Web Thickness (tw) must be less than Flange Width (bf).");
      }
    }
    if (!norm.ok) {
      return buildErrorResult(norm.errors, norm.siInputs, "section-properties");
    }

    const hw = h - 2 * tf;
    // Convert mm -> cm for cm^2, cm^3, cm^4
    const hCm = h / 10;
    const bfCm = bf / 10;
    const tfCm = tf / 10;
    const twCm = tw / 10;
    const hwCm = hw / 10;

    const areaCm2 = 2 * bfCm * tfCm + hwCm * twCm;
    const ixCm4 = (bfCm * Math.pow(hCm, 3) - (bfCm - twCm) * Math.pow(hwCm, 3)) / 12;
    const iyCm4 = (2 * tfCm * Math.pow(bfCm, 3) + hwCm * Math.pow(twCm, 3)) / 12;
    const sxCm3 = (2 * ixCm4) / hCm;
    const rxMm = Math.sqrt(ixCm4 / areaCm2) * 10;
    const massKgM = (areaCm2 * 1e-4) * 7850;

    const flangeSlenderness = bf / (2 * tf);
    const classification =
      flangeSlenderness <= 9
        ? {
            label: "Compact / Plastic Section (Class 1)",
            detail: `Flange slenderness bf/(2tf) = ${formatEngineeringNumber(flangeSlenderness, 1)} ≤ 9; develops full plastic moment.`,
            tone: "emerald" as const,
          }
        : {
            label: "Non-Compact / Slender Flange",
            detail: `Flange slenderness bf/(2tf) = ${formatEngineeringNumber(flangeSlenderness, 1)} > 9; check local buckling reduction.`,
            tone: "amber" as const,
          };

    return {
      status: norm.warnings.length > 0 ? "warning" : "ok",
      classification,
      outputs: [
        makeOutputMetric({
          key: "ix",
          label: "Strong-Axis Moment of Inertia (Ix)",
          siValue: ixCm4,
          siUnit: "cm⁴",
          imperialUnit: "in⁴",
          dimension: "inertia_cm4_in4",
          unitSystem,
          decimals: 1,
          isPrimary: true,
          status: "good",
        }),
        makeOutputMetric({
          key: "sx",
          label: "Elastic Section Modulus (Sx)",
          siValue: sxCm3,
          siUnit: "cm³",
          imperialUnit: "in³",
          dimension: "section_modulus_cm3_in3",
          unitSystem,
          decimals: 1,
        }),
        makeOutputMetric({
          key: "area",
          label: "Cross-Sectional Area (A)",
          siValue: areaCm2,
          siUnit: "cm²",
          imperialUnit: "in²",
          dimension: "area_cm2_in2",
          unitSystem,
          decimals: 2,
        }),
        makeOutputMetric({
          key: "iy",
          label: "Weak-Axis Inertia (Iy)",
          siValue: iyCm4,
          siUnit: "cm⁴",
          imperialUnit: "in⁴",
          dimension: "inertia_cm4_in4",
          unitSystem,
          decimals: 1,
        }),
        makeOutputMetric({
          key: "rx",
          label: "Radius of Gyration (rx)",
          siValue: rxMm,
          siUnit: "mm",
          imperialUnit: "in",
          dimension: "length_mm_in",
          unitSystem,
          decimals: 1,
        }),
        makeOutputMetric({
          key: "massPerM",
          label: "Steel Linear Mass",
          siValue: massKgM,
          siUnit: "kg/m",
          imperialUnit: "lb/ft",
          dimension: "mass_kgm_lbft",
          unitSystem,
          decimals: 2,
        }),
      ],
      normalizedInputsSi: norm.siInputs,
      formulaSteps: [
        {
          stage: "validate",
          title: "Geometry Bounds",
          expression: `h=${formatEngineeringNumber(h, 1)}mm, bf=${formatEngineeringNumber(bf, 1)}mm`,
          result: "Valid (h > 2tf, bf > tw)",
        },
        {
          stage: "normalize",
          title: "Web Clear Depth",
          expression: `hw = ${formatEngineeringNumber(h, 1)} − 2·${formatEngineeringNumber(tf, 1)}`,
          result: `${formatEngineeringNumber(hw, 1)} mm (A = ${formatEngineeringNumber(areaCm2, 1)} cm²)`,
        },
        {
          stage: "compute",
          title: "Parallel-Axis Inertia",
          expression: "Ix, Iy, Sx = 2·Ix/h",
          result: `Ix=${formatEngineeringNumber(ixCm4, 0)} cm⁴, Sx=${formatEngineeringNumber(sxCm3, 0)} cm³`,
        },
        {
          stage: "classify",
          title: "Flange Slenderness",
          expression: `bf/(2tf) = ${formatEngineeringNumber(flangeSlenderness, 1)}`,
          result: classification.label,
        },
      ],
      warnings: norm.warnings,
      diagram: {
        kind: "section-properties",
        metrics: {
          h,
          bf,
          tf,
          tw,
          ixCm4,
        },
      },
    };
  },
};
