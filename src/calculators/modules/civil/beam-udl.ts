import {
  buildErrorResult,
  makeOutputMetric,
  validateAndNormalizeInputs,
} from "../../helpers";
import type { CalculatorModule } from "../../types";
import { formatEngineeringNumber } from "../../units";

export const beamUdlCalculator: CalculatorModule = {
  slug: "beam-udl",
  title: "Simply Supported Beam (UDL)",
  shortTitle: "Beam UDL",
  category: "civil",
  summary:
    "Compute maximum bending moment, shear reaction, and mid-span deflection for a simply supported beam under uniform load.",
  formulaDisplay: "M_max = wL² / 8   |   δ_max = 5wL⁴ / (384EI)",
  standards: ["Eurocode 3 (EN 1993-1-1)", "AISC 360-22"],
  assumptions: [
    "Simply supported pin-roller boundary conditions with uniform load w along full span L.",
    "Linear-elastic, isotropic prismatic section (Euler-Bernoulli beam theory).",
    "Shear deformation and self-weight (unless included in w) are neglected.",
  ],
  constants: [
    { symbol: "E_steel", name: "Structural Steel Modulus", value: "200 GPa (29,000 ksi)" },
    { symbol: "L/360", name: "IBC/Eurocode Floor Limit", value: "Deflection serviceability bound" },
  ],
  keywords: ["beam", "udl", "moment", "deflection", "shear", "structural", "steel"],
  fields: [
    {
      key: "span",
      label: "Beam Span",
      symbol: "L",
      siUnit: "m",
      imperialUnit: "ft",
      defaultSi: 6,
      min: 0.5,
      max: 100,
      step: 0.5,
      unitDimension: "length_m_ft",
      allowZero: false,
    },
    {
      key: "load",
      label: "Uniformly Distributed Load",
      symbol: "w",
      siUnit: "kN/m",
      imperialUnit: "kip/ft",
      defaultSi: 12,
      min: 0.1,
      max: 1000,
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
      defaultSi: 8500,
      min: 10,
      max: 5000000,
      step: 100,
      unitDimension: "inertia_cm4_in4",
      allowZero: false,
    },
  ],
  presets: [
    {
      label: "6m Steel IPE 300 Floor Beam",
      description: "w = 12 kN/m, E = 200 GPa, I = 8360 cm⁴",
      valuesSi: { span: 6, load: 12, modulus: 200, inertia: 8360 },
    },
    {
      label: "8m Roof Purlin (Heavy Snow)",
      description: "w = 8 kN/m, E = 200 GPa, I = 5410 cm⁴",
      valuesSi: { span: 8, load: 8, modulus: 200, inertia: 5410 },
    },
  ],
  compute(inputs, unitSystem) {
    const norm = validateAndNormalizeInputs(this.fields, inputs, unitSystem);
    if (!norm.ok) {
      return buildErrorResult(norm.errors, norm.siInputs, "beam-udl");
    }

    const L = norm.siInputs["span"] ?? 6; // m
    const wKnM = norm.siInputs["load"] ?? 0; // kN/m
    const E_GPa = norm.siInputs["modulus"] ?? 200; // GPa
    const I_cm4 = norm.siInputs["inertia"] ?? 8500; // cm^4

    const wNm = wKnM * 1000; // N/m
    const E_Pa = E_GPa * 1e9; // N/m^2
    const I_m4 = I_cm4 * 1e-8; // m^4

    const M_max_kNm = (wKnM * L * L) / 8;
    const V_max_kN = (wKnM * L) / 2;
    const delta_m = (5 * wNm * Math.pow(L, 4)) / (384 * E_Pa * I_m4);
    const delta_mm = delta_m * 1000;
    const spanRatio = delta_mm > 0 ? (L * 1000) / delta_mm : Infinity;

    let classification: {
      label: string;
      detail: string;
      tone: "emerald" | "cyan" | "amber" | "rose";
    };
    if (delta_mm === 0 || spanRatio >= 360) {
      classification = {
        label: "Serviceable (≤ L/360)",
        detail: "Passes strict floor/plaster deflection limit (L/360).",
        tone: "emerald",
      };
    } else if (spanRatio >= 240) {
      classification = {
        label: "Roof / General Serviceable (L/240–L/360)",
        detail: "Meets L/240 general limit; exceeds L/360 brittle finish limit.",
        tone: "amber",
      };
    } else {
      classification = {
        label: "Excessive Deflection (> L/240)",
        detail: "Increase section moment of inertia (I) or reduce span.",
        tone: "rose",
      };
    }

    return {
      status: spanRatio < 240 ? "warning" : norm.warnings.length > 0 ? "warning" : "ok",
      classification,
      outputs: [
        makeOutputMetric({
          key: "maxMoment",
          label: "Max Bending Moment (M_max)",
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
          key: "maxDeflection",
          label: "Mid-Span Deflection (δ_max)",
          siValue: delta_mm,
          siUnit: "mm",
          imperialUnit: "in",
          dimension: "deflection_mm_in",
          unitSystem,
          decimals: 2,
          status: spanRatio >= 360 ? "good" : spanRatio >= 240 ? "warning" : "critical",
        }),
        makeOutputMetric({
          key: "maxShear",
          label: "Support Reaction / Shear (V_max)",
          siValue: V_max_kN,
          siUnit: "kN",
          imperialUnit: "kip",
          dimension: "force_n_lbf", // 1 kN = 0.224809 kip
          unitSystem,
          decimals: 2,
        }),
        makeOutputMetric({
          key: "spanDeflectionRatio",
          label: "Deflection Ratio (L / δ)",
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
          expression: `L=${formatEngineeringNumber(L)} m, w=${formatEngineeringNumber(wKnM)} kN/m`,
          result: "Valid (E > 0, I > 0)",
        },
        {
          stage: "normalize",
          title: "SI Section Stiffness",
          expression: `EI = (${formatEngineeringNumber(E_GPa)}×10⁹)·(${formatEngineeringNumber(I_cm4)}×10⁻⁸)`,
          result: `${formatEngineeringNumber(E_Pa * I_m4, 0)} N·m²`,
        },
        {
          stage: "compute",
          title: "Moment & Deflection",
          expression: `M = wL²/8, δ = 5wL⁴/(384EI)`,
          result: `M=${formatEngineeringNumber(M_max_kNm, 2)} kN·m, δ=${formatEngineeringNumber(delta_mm, 2)} mm`,
        },
        {
          stage: "classify",
          title: "Serviceability Check",
          expression: Number.isFinite(spanRatio)
            ? `L/δ = ${formatEngineeringNumber(spanRatio, 0)}`
            : "δ = 0 mm",
          result: classification.label,
        },
      ],
      warnings: norm.warnings,
      diagram: {
        kind: "beam-udl",
        metrics: {
          spanM: L,
          loadKnM: wKnM,
          momentKnm: M_max_kNm,
          deflectionMm: delta_mm,
          spanRatio: Number.isFinite(spanRatio) ? spanRatio : 9999,
        },
      },
    };
  },
};
