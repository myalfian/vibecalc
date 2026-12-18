import {
  buildErrorResult,
  makeOutputMetric,
  validateAndNormalizeInputs,
} from "../../helpers";
import type { CalculatorModule } from "../../types";
import { formatEngineeringNumber } from "../../units";

export const slabDesignCalculator: CalculatorModule = {
  slug: "slab-design",
  title: "RC Slab One-Way / Two-Way Pre-Sizing",
  shortTitle: "RC Slab Design",
  category: "civil",
  summary:
    "Classify one-way vs two-way reinforced concrete slabs, check minimum deflection thickness, and estimate flexural rebar.",
  formulaDisplay:
    "β = L_long / L_short   |   w_u = 1.2·w_D + 1.6·w_L   |   A_s = M_u / (0.9·f_y·0.9·d)",
  standards: ["ACI 318-19 (Ch. 7 & 8)", "Rankine-Grashof Two-Way Strip"],
  assumptions: [
    "Simply supported panel boundary conditions for conservative pre-sizing (h_min = L/20 for 1-way, perimeter/180 for 2-way).",
    "Effective depth d = h − 25 mm (20 mm clear cover + half of Ø10 bar).",
    "Minimum shrinkage and temperature reinforcement A_s,min = 0.0018 · b · h.",
  ],
  constants: [
    { symbol: "β_lim", name: "One-Way / Two-Way Aspect Cutoff", value: "2.0" },
    { symbol: "ρ_min", name: "Minimum Shrinkage Steel Ratio", value: "0.0018 (Grade 420)" },
  ],
  keywords: [
    "slab",
    "rc slab",
    "one way slab",
    "two way slab",
    "rebar spacing",
    "concrete slab",
  ],
  fields: [
    {
      key: "shortSpan",
      label: "Span X",
      symbol: "L_x",
      siUnit: "m",
      imperialUnit: "ft",
      defaultSi: 4.2,
      min: 1.0,
      max: 14,
      step: 0.2,
      unitDimension: "length_m_ft",
      allowZero: false,
    },
    {
      key: "longSpan",
      label: "Span Y",
      symbol: "L_y",
      siUnit: "m",
      imperialUnit: "ft",
      defaultSi: 5.4,
      min: 1.0,
      max: 20,
      step: 0.2,
      unitDimension: "length_m_ft",
      allowZero: false,
    },
    {
      key: "deadLoad",
      label: "Total Dead Load (incl. SW)",
      symbol: "w_D",
      siUnit: "kPa",
      imperialUnit: "psi",
      defaultSi: 4.8,
      min: 1.5,
      max: 25,
      step: 0.2,
      unitDimension: "pressure_kpa_psi",
      allowZero: false,
    },
    {
      key: "liveLoad",
      label: "Live Load",
      symbol: "w_L",
      siUnit: "kPa",
      imperialUnit: "psi",
      defaultSi: 2.5,
      min: 0.5,
      max: 20,
      step: 0.5,
      unitDimension: "pressure_kpa_psi",
      allowZero: false,
    },
    {
      key: "thickness",
      label: "Trial Slab Thickness",
      symbol: "h",
      siUnit: "mm",
      imperialUnit: "in",
      defaultSi: 150,
      min: 80,
      max: 500,
      step: 10,
      unitDimension: "length_mm_in",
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
  ],
  presets: [
    {
      label: "Residential Two-Way Panel (4.2 × 5.4 m)",
      description: "150 mm slab, 4.8 kPa DL, 2.5 kPa LL",
      valuesSi: {
        shortSpan: 4.2,
        longSpan: 5.4,
        deadLoad: 4.8,
        liveLoad: 2.5,
        thickness: 150,
        steelFy: 420,
      },
    },
    {
      label: "Corridor One-Way Slab (2.8 × 7.5 m)",
      description: "β = 2.68 > 2.0 → One-way bending",
      valuesSi: {
        shortSpan: 2.8,
        longSpan: 7.5,
        deadLoad: 4.5,
        liveLoad: 4.0,
        thickness: 150,
        steelFy: 420,
      },
    },
  ],
  compute(inputs, unitSystem) {
    const norm = validateAndNormalizeInputs(this.fields, inputs, unitSystem);
    if (!norm.ok) {
      return buildErrorResult(norm.errors, norm.siInputs, "slab-design");
    }

    const lx = norm.siInputs["shortSpan"] ?? 4.2;
    const ly = norm.siInputs["longSpan"] ?? 5.4;
    const wd = norm.siInputs["deadLoad"] ?? 4.8; // kPa
    const wl = norm.siInputs["liveLoad"] ?? 2.5; // kPa
    const hMm = norm.siInputs["thickness"] ?? 150; // mm
    const fy = norm.siInputs["steelFy"] ?? 420; // MPa

    const lShort = Math.min(lx, ly);
    const lLong = Math.max(lx, ly);
    const beta = lLong / lShort;
    const isTwoWay = beta <= 2.0;

    const dMm = hMm - 25;
    if (dMm <= 40) {
      return buildErrorResult(
        ["Slab thickness must be > 65 mm to provide at least 40 mm effective depth."],
        norm.siInputs,
        "slab-design"
      );
    }

    const hMinMm = isTwoWay
      ? (2 * (lShort + lLong) * 1000) / 180
      : (lShort * 1000) / 20;

    const wu = 1.2 * wd + 1.6 * wl; // kPa = kN/m^2
    const alphaX = isTwoWay ? Math.pow(beta, 4) / (1 + Math.pow(beta, 4)) : 1.0;
    const Mu = (alphaX * wu * lShort * lShort) / 8; // kN·m per m width

    const AsReq = (Mu * 1e6) / (0.9 * fy * 0.9 * dMm); // mm^2/m
    const AsMin = 0.0018 * 1000 * hMm; // mm^2/m
    const AsDesign = Math.max(AsReq, AsMin);

    // Ø10 bar = 78.54 mm^2
    const rawSpacing = Math.floor((78.54 * 1000) / AsDesign);
    const maxSpacing = Math.min(3 * hMm, 450);
    const spacingMm = Math.max(75, Math.min(rawSpacing, maxSpacing));

    if (hMm < hMinMm) {
      norm.warnings.push(
        `Trial thickness (${hMm} mm) is below ACI minimum (${formatEngineeringNumber(hMinMm, 0)} mm) for deflection.`
      );
    }

    const classification =
      hMm < hMinMm
        ? {
            label: `${isTwoWay ? "Two-Way" : "One-Way"} Slab — Increase Thickness`,
            detail: `Aspect ratio β=${formatEngineeringNumber(beta, 2)}. Thickness below deflection limit (${formatEngineeringNumber(hMinMm, 0)} mm).`,
            tone: "amber" as const,
          }
        : {
            label: `${isTwoWay ? "Two-Way" : "One-Way"} Slab — Thickness OK`,
            detail: `Aspect ratio β=${formatEngineeringNumber(beta, 2)} (${isTwoWay ? "≤ 2.0" : "> 2.0"}). Deflection & flexural steel sized.`,
            tone: "emerald" as const,
          };

    return {
      status: hMm < hMinMm || norm.warnings.length > 0 ? "warning" : "ok",
      classification,
      outputs: [
        makeOutputMetric({
          key: "minThickness",
          label: "Min Deflection Thickness (h_min)",
          siValue: hMinMm,
          siUnit: "mm",
          imperialUnit: "in",
          dimension: "length_mm_in",
          unitSystem,
          decimals: 0,
          isPrimary: true,
          status: hMm < hMinMm ? "warning" : "good",
        }),
        makeOutputMetric({
          key: "designMoment",
          label: "Factored Design Moment (Mu)",
          siValue: Mu,
          siUnit: "kN·m/m",
          imperialUnit: "kip·ft/ft",
          dimension: "moment_knm_kipft",
          unitSystem,
          decimals: 2,
        }),
        makeOutputMetric({
          key: "steelArea",
          label: "Required Steel (As per m)",
          siValue: AsDesign,
          siUnit: "mm²",
          imperialUnit: "in²",
          dimension: "area_mm2_in2",
          unitSystem,
          decimals: 0,
        }),
        makeOutputMetric({
          key: "barSpacing",
          label: "Suggested Ø10 Spacing",
          siValue: spacingMm,
          siUnit: "mm c/c",
          imperialUnit: "in c/c",
          dimension: "length_mm_in",
          unitSystem,
          decimals: 0,
        }),
      ],
      normalizedInputsSi: norm.siInputs,
      formulaSteps: [
        {
          stage: "validate",
          title: "Panel Geometry",
          expression: `L_short=${formatEngineeringNumber(lShort, 2)} m, L_long=${formatEngineeringNumber(lLong, 2)} m`,
          result: `β = ${formatEngineeringNumber(beta, 2)}`,
        },
        {
          stage: "normalize",
          title: "Factored Load & Action",
          expression: `wu = 1.2(${formatEngineeringNumber(wd, 1)}) + 1.6(${formatEngineeringNumber(wl, 1)})`,
          result: `${formatEngineeringNumber(wu, 2)} kPa (${isTwoWay ? "Two-Way" : "One-Way"})`,
        },
        {
          stage: "compute",
          title: "Moment & Rebar Area",
          expression: `Mu = ${formatEngineeringNumber(Mu, 2)} kN·m/m, d = ${dMm} mm`,
          result: `As = ${formatEngineeringNumber(AsDesign, 0)} mm²/m`,
        },
        {
          stage: "classify",
          title: "Deflection & Spacing",
          expression: `h=${hMm} mm vs h_min=${formatEngineeringNumber(hMinMm, 0)} mm`,
          result: `Ø10 @ ${spacingMm} mm`,
        },
      ],
      warnings: norm.warnings,
      diagram: {
        kind: "slab-design",
        metrics: {
          lShort,
          lLong,
          beta,
          hMm,
          hMinMm,
        },
      },
    };
  },
};
