import {
  buildErrorResult,
  makeOutputMetric,
  validateAndNormalizeInputs,
} from "../../helpers";
import type { CalculatorModule } from "../../types";
import { formatEngineeringNumber } from "../../units";

export const cantileverBeamCalculator: CalculatorModule = {
  slug: "cantilever-beam",
  title: "Cantilever Beam (Point + UDL)",
  shortTitle: "Cantilever Beam",
  category: "civil",
  summary:
    "Analyze fixed-end shear, bending moment, and free-tip deflection for a cantilever beam under combined tip point load and UDL.",
  formulaDisplay: "M_max = P·L + wL²/2   |   δ_tip = PL³/(3EI) + wL⁴/(8EI)",
  standards: ["Eurocode 3 (EN 1993-1-1)", "AISC 360-22"],
  assumptions: [
    "Rigidly fixed (clamped) support at x = 0, free end at x = L.",
    "Superposition of downward tip point load P and uniform load w.",
    "Linear-elastic Euler-Bernoulli prismatic beam.",
  ],
  constants: [
    { symbol: "L/240", name: "Cantilever Deflection Check", value: "Common overhang serviceability bound" },
  ],
  keywords: ["cantilever", "beam", "overhang", "moment", "shear", "deflection", "civilcalc"],
  fields: [
    {
      key: "span",
      label: "Cantilever Length",
      symbol: "L",
      siUnit: "m",
      imperialUnit: "ft",
      defaultSi: 2.5,
      min: 0.2,
      max: 30,
      step: 0.25,
      unitDimension: "length_m_ft",
      allowZero: false,
    },
    {
      key: "pointLoad",
      label: "Tip Point Load",
      symbol: "P",
      siUnit: "kN",
      imperialUnit: "kip",
      defaultSi: 8,
      min: 0,
      max: 1000,
      step: 0.5,
      unitDimension: "force_n_lbf", // 1 kN = 0.224809 kip
      allowZero: true,
    },
    {
      key: "udl",
      label: "Distributed Load",
      symbol: "w",
      siUnit: "kN/m",
      imperialUnit: "kip/ft",
      defaultSi: 4,
      min: 0,
      max: 500,
      step: 0.5,
      unitDimension: "distributed_load_knm_klfft",
      allowZero: true,
    },
    {
      key: "modulus",
      label: "Elastic Modulus",
      symbol: "E",
      siUnit: "GPa",
      imperialUnit: "ksi",
      defaultSi: 200,
      min: 5,
      max: 500,
      step: 5,
      unitDimension: "modulus_gpa_ksi",
      allowZero: false,
    },
    {
      key: "inertia",
      label: "Moment of Inertia",
      symbol: "I",
      siUnit: "cm⁴",
      imperialUnit: "in⁴",
      defaultSi: 8360,
      min: 10,
      max: 5000000,
      step: 100,
      unitDimension: "inertia_cm4_in4",
      allowZero: false,
    },
  ],
  presets: [
    {
      label: "2.5m Balcony Canopy (IPE 300)",
      description: "P = 8 kN tip fascia + w = 4 kN/m deck",
      valuesSi: { span: 2.5, pointLoad: 8, udl: 4, modulus: 200, inertia: 8360 },
    },
    {
      label: "1.8m Hoist Monorail Beam",
      description: "P = 15 kN tip hoist, negligible UDL",
      valuesSi: { span: 1.8, pointLoad: 15, udl: 1, modulus: 200, inertia: 5410 },
    },
  ],
  compute(inputs, unitSystem) {
    const norm = validateAndNormalizeInputs(this.fields, inputs, unitSystem);
    if (!norm.ok) {
      return buildErrorResult(norm.errors, norm.siInputs, "cantilever-beam");
    }

    const L = norm.siInputs["span"] ?? 2.5;
    const P_kN = norm.siInputs["pointLoad"] ?? 0;
    const w_kNm = norm.siInputs["udl"] ?? 0;
    const E_GPa = norm.siInputs["modulus"] ?? 200;
    const I_cm4 = norm.siInputs["inertia"] ?? 8360;

    const V_max_kN = P_kN + w_kNm * L;
    const M_max_kNm = P_kN * L + (w_kNm * L * L) / 2;

    const EI = E_GPa * 1e9 * (I_cm4 * 1e-8); // N*m^2
    const deltaM =
      (P_kN * 1000 * Math.pow(L, 3)) / (3 * EI) +
      (w_kNm * 1000 * Math.pow(L, 4)) / (8 * EI);
    const deltaMm = deltaM * 1000;
    const spanRatio = deltaMm > 0 ? (L * 1000) / deltaMm : Infinity;

    let classification: {
      label: string;
      detail: string;
      tone: "emerald" | "cyan" | "amber" | "rose";
    };
    if (deltaMm === 0 || spanRatio >= 360) {
      classification = {
        label: "Stiff Cantilever (≤ L/360)",
        detail: "Passes strict architectural glazing/finish deflection criteria.",
        tone: "emerald",
      };
    } else if (spanRatio >= 240) {
      classification = {
        label: "Acceptable Overhang (L/240–L/360)",
        detail: "Meets general L/240 cantilever serviceability; check ponding on flat roofs.",
        tone: "cyan",
      };
    } else {
      classification = {
        label: "Excessive Tip Deflection (> L/240)",
        detail: "Increase section inertia I or add diagonal knee brace.",
        tone: "rose",
      };
    }

    return {
      status: spanRatio < 240 ? "warning" : norm.warnings.length > 0 ? "warning" : "ok",
      classification,
      outputs: [
        makeOutputMetric({
          key: "maxMoment",
          label: "Fixed-End Moment (M_max)",
          siValue: M_max_kNm,
          siUnit: "kN·m",
          imperialUnit: "kip·ft",
          dimension: "moment_knm_kipft",
          unitSystem,
          decimals: 2,
          isPrimary: true,
          status: "good",
        }),
        makeOutputMetric({
          key: "tipDeflection",
          label: "Free-Tip Deflection (δ_tip)",
          siValue: deltaMm,
          siUnit: "mm",
          imperialUnit: "in",
          dimension: "deflection_mm_in",
          unitSystem,
          decimals: 2,
          status: spanRatio >= 240 ? "good" : "critical",
        }),
        makeOutputMetric({
          key: "maxShear",
          label: "Fixed-End Shear (V_max)",
          siValue: V_max_kN,
          siUnit: "kN",
          imperialUnit: "kip",
          dimension: "force_n_lbf",
          unitSystem,
          decimals: 2,
        }),
        makeOutputMetric({
          key: "spanRatio",
          label: "Tip Ratio (L / δ)",
          siValue: Number.isFinite(spanRatio) ? spanRatio : 0,
          siUnit: "L/δ",
          imperialUnit: "L/δ",
          dimension: "none",
          unitSystem,
          decimals: 0,
        }),
      ],
      normalizedInputsSi: norm.siInputs,
      formulaSteps: [
        {
          stage: "validate",
          title: "Input Validation",
          expression: `L=${formatEngineeringNumber(L, 2)}m, P=${formatEngineeringNumber(P_kN, 1)}kN, w=${formatEngineeringNumber(w_kNm, 1)}kN/m`,
          result: "Valid",
        },
        {
          stage: "normalize",
          title: "Flexural Rigidity",
          expression: `EI = (${E_GPa}×10⁹)·(${I_cm4}×10⁻⁸)`,
          result: `${formatEngineeringNumber(EI, 0)} N·m²`,
        },
        {
          stage: "compute",
          title: "Superposition M & δ",
          expression: `M = P·L + wL²/2, δ = PL³/(3EI) + wL⁴/(8EI)`,
          result: `M=${formatEngineeringNumber(M_max_kNm, 2)} kN·m, δ=${formatEngineeringNumber(deltaMm, 2)} mm`,
        },
        {
          stage: "classify",
          title: "Serviceability Check",
          expression: Number.isFinite(spanRatio) ? `L/δ = ${formatEngineeringNumber(spanRatio, 0)}` : "δ = 0",
          result: classification.label,
        },
      ],
      warnings: norm.warnings,
      diagram: {
        kind: "cantilever-beam",
        metrics: {
          spanM: L,
          deflectionMm: deltaMm,
          spanRatio: Number.isFinite(spanRatio) ? spanRatio : 9999,
          momentKnm: M_max_kNm,
        },
      },
    };
  },
};
