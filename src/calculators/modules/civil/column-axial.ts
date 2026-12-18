import {
  buildErrorResult,
  makeOutputMetric,
  validateAndNormalizeInputs,
} from "../../helpers";
import type { CalculatorModule } from "../../types";
import { formatEngineeringNumber } from "../../units";

export const columnAxialCalculator: CalculatorModule = {
  slug: "column-axial",
  title: "RC Column Axial & Slenderness",
  shortTitle: "RC Column",
  category: "civil",
  summary:
    "Compute tied reinforced concrete column design axial capacity (ACI 318) and slenderness ratio.",
  formulaDisplay:
    "φP_n,max = 0.65 · 0.80 · [0.85·f'c·(A_g − A_st) + f_y·A_st]   |   λ = k·L_u / r",
  standards: ["ACI 318-19 (Ch. 10 & 22.4.2)", "Braced Frame Tied Column"],
  assumptions: [
    "Tied rectangular reinforced concrete column under concentric compression (φ = 0.65, α = 0.80).",
    "Braced frame effective length factor k = 1.0; radius of gyration r ≈ 0.30 × min(b, h).",
    "Slenderness threshold λ ≤ 22 treated as strictly short column; λ > 34 requires second-order P-Δ analysis.",
  ],
  constants: [
    { symbol: "φ", name: "Tied Column Strength Factor", value: "0.65" },
    { symbol: "α", name: "Minimum Eccentricity Factor", value: "0.80" },
  ],
  keywords: [
    "column",
    "rc column",
    "axial capacity",
    "slenderness",
    "aci 318",
    "reinforced concrete",
  ],
  fields: [
    {
      key: "width",
      label: "Column Width",
      symbol: "b",
      siUnit: "mm",
      imperialUnit: "in",
      defaultSi: 400,
      min: 200,
      max: 1500,
      step: 25,
      unitDimension: "length_mm_in",
      allowZero: false,
    },
    {
      key: "depth",
      label: "Column Depth",
      symbol: "h",
      siUnit: "mm",
      imperialUnit: "in",
      defaultSi: 400,
      min: 200,
      max: 1500,
      step: 25,
      unitDimension: "length_mm_in",
      allowZero: false,
    },
    {
      key: "unsupportedLength",
      label: "Unsupported Height",
      symbol: "L_u",
      siUnit: "m",
      imperialUnit: "ft",
      defaultSi: 3.5,
      min: 1.5,
      max: 15,
      step: 0.25,
      unitDimension: "length_m_ft",
      allowZero: false,
    },
    {
      key: "concreteFc",
      label: "Concrete Strength",
      symbol: "f'c",
      siUnit: "MPa",
      imperialUnit: "ksi",
      defaultSi: 30,
      min: 17,
      max: 70,
      step: 1,
      unitDimension: "stress_mpa_ksi",
      allowZero: false,
    },
    {
      key: "steelFy",
      label: "Rebar Yield Strength",
      symbol: "f_y",
      siUnit: "MPa",
      imperialUnit: "ksi",
      defaultSi: 420,
      min: 250,
      max: 550,
      step: 10,
      unitDimension: "stress_mpa_ksi",
      allowZero: false,
    },
    {
      key: "rebarRatio",
      label: "Longitudinal Steel Ratio",
      symbol: "ρ_g",
      siUnit: "%",
      imperialUnit: "%",
      defaultSi: 1.5,
      min: 1.0,
      max: 8.0,
      step: 0.25,
      unitDimension: "percent",
      allowZero: false,
    },
    {
      key: "factoredLoad",
      label: "Factored Axial Load",
      symbol: "P_u",
      siUnit: "kN",
      imperialUnit: "kip",
      defaultSi: 1800,
      min: 50,
      max: 25000,
      step: 50,
      unitDimension: "force_kn_kip",
      allowZero: false,
    },
  ],
  presets: [
    {
      label: "400×400 mm Interior Column (1.5% Steel)",
      description: "3.5 m story height, f'c=30 MPa, Pu=1800 kN",
      valuesSi: {
        width: 400,
        depth: 400,
        unsupportedLength: 3.5,
        concreteFc: 30,
        steelFy: 420,
        rebarRatio: 1.5,
        factoredLoad: 1800,
      },
    },
    {
      label: "Slender 300×300 mm Column (6.0 m High)",
      description: "Check slenderness trigger for tall unbraced story",
      valuesSi: {
        width: 300,
        depth: 300,
        unsupportedLength: 6.0,
        concreteFc: 25,
        steelFy: 420,
        rebarRatio: 2.0,
        factoredLoad: 1100,
      },
    },
  ],
  compute(inputs, unitSystem) {
    const norm = validateAndNormalizeInputs(this.fields, inputs, unitSystem);
    const rhoRaw = inputs["rebarRatio"];
    if (rhoRaw !== undefined && (rhoRaw < 0.5 || rhoRaw > 12)) {
      norm.ok = false;
      norm.errors.push("Steel ratio ρ_g must be between 0.5% and 12%.");
    }
    if (!norm.ok) {
      return buildErrorResult(norm.errors, norm.siInputs, "column-axial");
    }

    const b = norm.siInputs["width"] ?? 400; // mm
    const h = norm.siInputs["depth"] ?? 400; // mm
    const Lu = norm.siInputs["unsupportedLength"] ?? 3.5; // m
    const fc = norm.siInputs["concreteFc"] ?? 30; // MPa
    const fy = norm.siInputs["steelFy"] ?? 420; // MPa
    const rhoPct = norm.siInputs["rebarRatio"] ?? 1.5; // %
    const Pu = norm.siInputs["factoredLoad"] ?? 1800; // kN

    const Ag = b * h; // mm^2
    const Ast = (rhoPct / 100) * Ag; // mm^2
    const P0 = (0.85 * fc * (Ag - Ast) + fy * Ast) / 1000; // kN
    const phiPnMax = 0.65 * 0.8 * P0; // kN
    const utilization = (Pu / phiPnMax) * 100;

    const r = 0.3 * Math.min(b, h); // mm
    const slenderness = (1.0 * Lu * 1000) / r;

    if (rhoPct < 1.0) {
      norm.warnings.push("ACI 318 requires minimum longitudinal steel ratio ρ_g ≥ 1.0%.");
    } else if (rhoPct > 4.0) {
      norm.warnings.push("Steel ratio > 4.0% may cause rebar congestion at lap splices.");
    }

    let classification: {
      label: string;
      detail: string;
      tone: "emerald" | "cyan" | "amber" | "rose";
    };
    if (utilization > 100) {
      classification = {
        label: "Overloaded (Pu > φPn,max)",
        detail: "Increase column dimensions, concrete f'c, or reinforcement ratio.",
        tone: "rose",
      };
    } else if (slenderness > 34) {
      classification = {
        label: "Slender Column (λ > 34)",
        detail: "Axial capacity OK, but second-order P-Δ moment magnification is required.",
        tone: "amber",
      };
    } else if (slenderness > 22) {
      classification = {
        label: "Moderate Slenderness (22 < λ ≤ 34)",
        detail: "Verify end-moment ratio M1/M2 to confirm if slenderness effects can be neglected.",
        tone: "cyan",
      };
    } else {
      classification = {
        label: "Short Column — Capacity OK",
        detail: "Column satisfies ACI 318 short-column axial strength and slenderness bounds.",
        tone: "emerald",
      };
    }

    return {
      status: utilization > 100 || slenderness > 34 || norm.warnings.length > 0 ? "warning" : "ok",
      classification,
      outputs: [
        makeOutputMetric({
          key: "designCapacity",
          label: "Design Axial Capacity (φPn,max)",
          siValue: phiPnMax,
          siUnit: "kN",
          imperialUnit: "kip",
          dimension: "force_kn_kip",
          unitSystem,
          decimals: 1,
          isPrimary: true,
          status: utilization > 100 ? "critical" : "good",
        }),
        makeOutputMetric({
          key: "utilization",
          label: "Axial Load Utilization",
          siValue: utilization,
          siUnit: "%",
          imperialUnit: "%",
          dimension: "percent",
          unitSystem,
          decimals: 1,
          status: utilization > 100 ? "critical" : utilization > 85 ? "warning" : "good",
        }),
        makeOutputMetric({
          key: "slenderness",
          label: "Slenderness Ratio (kLu / r)",
          siValue: slenderness,
          siUnit: "—",
          imperialUnit: "—",
          dimension: "none",
          unitSystem,
          decimals: 1,
          status: slenderness > 34 ? "warning" : "normal",
        }),
        makeOutputMetric({
          key: "steelArea",
          label: "Longitudinal Steel Area (Ast)",
          siValue: Ast,
          siUnit: "mm²",
          imperialUnit: "in²",
          dimension: "area_mm2_in2",
          unitSystem,
          decimals: 0,
        }),
      ],
      normalizedInputsSi: norm.siInputs,
      formulaSteps: [
        {
          stage: "validate",
          title: "Section & Material Bounds",
          expression: `${b}×${h} mm, Lu=${formatEngineeringNumber(Lu, 2)} m, ρg=${rhoPct}%`,
          result: `Ag = ${formatEngineeringNumber(Ag, 0)} mm²`,
        },
        {
          stage: "normalize",
          title: "Reinforcement & Gyration",
          expression: `Ast = ${formatEngineeringNumber(Ast, 0)} mm², r = 0.30·min(b,h) = ${formatEngineeringNumber(r, 1)} mm`,
          result: `λ = ${formatEngineeringNumber(slenderness, 1)}`,
        },
        {
          stage: "compute",
          title: "ACI 318 Axial Strength",
          expression: `P0 = ${formatEngineeringNumber(P0, 1)} kN → φPn,max = 0.52·P0`,
          result: `${formatEngineeringNumber(phiPnMax, 1)} kN`,
        },
        {
          stage: "classify",
          title: "Capacity & Slenderness",
          expression: `Pu/φPn = ${formatEngineeringNumber(utilization, 1)}%, λ = ${formatEngineeringNumber(slenderness, 1)}`,
          result: classification.label,
        },
      ],
      warnings: norm.warnings,
      diagram: {
        kind: "column-axial",
        metrics: {
          b,
          h,
          Lu,
          utilization,
          slenderness,
        },
      },
    };
  },
};
