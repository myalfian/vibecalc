import {
  buildErrorResult,
  makeOutputMetric,
  validateAndNormalizeInputs,
} from "../../helpers";
import type { CalculatorModule } from "../../types";
import { formatEngineeringNumber } from "../../units";

export const retainingWallCalculator: CalculatorModule = {
  slug: "retaining-wall",
  title: "Retaining Wall Stability (Rankine)",
  shortTitle: "Retaining Wall",
  category: "civil",
  summary:
    "Check Rankine active earth thrust, overturning factor of safety, and sliding stability for a concrete cantilever retaining wall.",
  formulaDisplay: "Ka = (1 − sin φ)/(1 + sin φ)   |   Pa = ½·Ka·γ·H²   |   FS_ot = Mr / Mo",
  standards: ["Rankine (1857)", "Eurocode 7 (EN 1997-1) / ASCE 7"],
  assumptions: [
    "Level cohesionless granular backfill with drained hydrostatic conditions (weep holes provided).",
    "Concrete unit weight γ_c = 24 kN/m³; base-to-soil friction coefficient μ = tan(0.75·φ).",
    "Simplified cantilever L-wall geometry: toe = 0.25·B, stem = 0.35 m average, heel = B − toe − stem.",
  ],
  constants: [
    { symbol: "FS_ot", name: "Min Overturning FS", value: "≥ 2.0 (Granular)" },
    { symbol: "FS_sl", name: "Min Sliding FS", value: "≥ 1.5" },
  ],
  keywords: ["retaining wall", "rankine", "earth pressure", "overturning", "sliding", "civilconcept"],
  fields: [
    {
      key: "height",
      label: "Total Wall Height",
      symbol: "H",
      siUnit: "m",
      imperialUnit: "ft",
      defaultSi: 3.5,
      min: 0.8,
      max: 15,
      step: 0.25,
      unitDimension: "length_m_ft",
      allowZero: false,
    },
    {
      key: "baseWidth",
      label: "Base Slab Width",
      symbol: "B",
      siUnit: "m",
      imperialUnit: "ft",
      defaultSi: 2.2,
      min: 0.6,
      max: 12,
      step: 0.1,
      unitDimension: "length_m_ft",
      allowZero: false,
    },
    {
      key: "soilWeight",
      label: "Backfill Unit Weight",
      symbol: "γ",
      siUnit: "kN/m³",
      imperialUnit: "lb/ft³",
      defaultSi: 18.0,
      min: 12,
      max: 24,
      step: 0.5,
      unitDimension: "unit_weight_knm3_lbft3",
      allowZero: false,
    },
    {
      key: "frictionAngle",
      label: "Backfill Friction Angle",
      symbol: "φ",
      siUnit: "°",
      imperialUnit: "°",
      defaultSi: 32,
      min: 15,
      max: 45,
      step: 1,
      unitDimension: "none",
      allowZero: false,
    },
  ],
  presets: [
    {
      label: "3.5m Cantilever Wall (B = 2.2m, φ = 32°)",
      description: "Standard highway/site retaining wall check",
      valuesSi: { height: 3.5, baseWidth: 2.2, soilWeight: 18, frictionAngle: 32 },
    },
    {
      label: "5.0m Tall Wall (B = 3.2m, φ = 30°)",
      description: "Deep cut retaining wall stability check",
      valuesSi: { height: 5.0, baseWidth: 3.2, soilWeight: 18.5, frictionAngle: 30 },
    },
  ],
  compute(inputs, unitSystem) {
    const norm = validateAndNormalizeInputs(this.fields, inputs, unitSystem);
    const phiRaw = inputs["frictionAngle"];
    if (phiRaw !== undefined && phiRaw > 48) {
      norm.ok = false;
      norm.errors.push("Friction Angle φ must be ≤ 48°.");
    }
    if (!norm.ok) {
      return buildErrorResult(norm.errors, norm.siInputs, "retaining-wall");
    }

    const H = norm.siInputs["height"] ?? 3.5;
    const B = norm.siInputs["baseWidth"] ?? 2.2;
    const gamma = norm.siInputs["soilWeight"] ?? 18;
    const phiDeg = norm.siInputs["frictionAngle"] ?? 32;

    const phiRad = (phiDeg * Math.PI) / 180;
    const Ka = (1 - Math.sin(phiRad)) / (1 + Math.sin(phiRad));
    const Pa = 0.5 * Ka * gamma * H * H; // kN/m
    const Mo = Pa * (H / 3); // kN*m/m about toe

    // Simplified cantilever wall proportions per meter length
    const baseThick = Math.max(0.3, H * 0.1);
    const stemThick = 0.35;
    const toeWidth = Math.min(B * 0.3, 0.25 * B);
    const heelWidth = Math.max(0.2, B - toeWidth - stemThick);
    const stemH = Math.max(0.3, H - baseThick);

    const wBase = B * baseThick * 24;
    const wStem = stemThick * stemH * 24;
    const wHeelSoil = heelWidth * stemH * gamma;
    const wTotal = wBase + wStem + wHeelSoil;

    const mrBase = wBase * (B / 2);
    const mrStem = wStem * (toeWidth + stemThick / 2);
    const mrSoil = wHeelSoil * (toeWidth + stemThick + heelWidth / 2);
    const Mr = mrBase + mrStem + mrSoil;

    const fsOverturn = Mo > 0 ? Mr / Mo : 99;
    const mu = Math.tan(0.75 * phiRad);
    const fsSlide = Pa > 0 ? (mu * wTotal) / Pa : 99;

    let classification: {
      label: string;
      detail: string;
      tone: "emerald" | "cyan" | "amber" | "rose";
    };
    if (fsOverturn >= 2.0 && fsSlide >= 1.5) {
      classification = {
        label: "Stable Wall (FS_ot ≥ 2.0 & FS_sl ≥ 1.5)",
        detail: "Passes both overturning and sliding stability thresholds.",
        tone: "emerald",
      };
    } else if (fsOverturn >= 1.5 && fsSlide >= 1.2) {
      classification = {
        label: "Marginal Stability — Add Shear Key / Wider Heel",
        detail: "Below recommended FS_ot (2.0) or FS_sl (1.5); widen base slab B.",
        tone: "amber",
      };
    } else {
      classification = {
        label: "Unstable Geometry (FS Below Minimum)",
        detail: "Fails overturning or sliding check; increase base width B or add shear key.",
        tone: "rose",
      };
    }

    return {
      status: fsOverturn < 2.0 || fsSlide < 1.5 ? "warning" : norm.warnings.length > 0 ? "warning" : "ok",
      classification,
      outputs: [
        makeOutputMetric({
          key: "activeThrust",
          label: "Active Earth Thrust (Pa)",
          siValue: Pa,
          siUnit: "kN/m",
          imperialUnit: "kip/ft",
          dimension: "distributed_load_knm_klfft",
          unitSystem,
          decimals: 2,
          isPrimary: true,
          status: "good",
        }),
        makeOutputMetric({
          key: "fsOverturn",
          label: "Overturning FS (Mr / Mo)",
          siValue: fsOverturn,
          siUnit: "×",
          imperialUnit: "×",
          dimension: "none",
          unitSystem,
          decimals: 2,
          status: fsOverturn >= 2.0 ? "good" : fsOverturn >= 1.5 ? "warning" : "critical",
        }),
        makeOutputMetric({
          key: "fsSlide",
          label: "Sliding FS (μ·W / Pa)",
          siValue: fsSlide,
          siUnit: "×",
          imperialUnit: "×",
          dimension: "none",
          unitSystem,
          decimals: 2,
          status: fsSlide >= 1.5 ? "good" : fsSlide >= 1.2 ? "warning" : "critical",
        }),
        makeOutputMetric({
          key: "ka",
          label: "Rankine Coefficient (Ka)",
          siValue: Ka,
          siUnit: "—",
          imperialUnit: "—",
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
          expression: `H=${formatEngineeringNumber(H, 2)}m, B=${formatEngineeringNumber(B, 2)}m, φ=${phiDeg}°`,
          result: "Valid",
        },
        {
          stage: "normalize",
          title: "Rankine Ka & Thrust",
          expression: `Ka = ${formatEngineeringNumber(Ka, 3)}, Pa = ½·Ka·γ·H²`,
          result: `${formatEngineeringNumber(Pa, 2)} kN/m`,
        },
        {
          stage: "compute",
          title: "Stability Ratios",
          expression: `Mr=${formatEngineeringNumber(Mr, 1)} / Mo=${formatEngineeringNumber(Mo, 1)} kN·m/m`,
          result: `FS_ot=${formatEngineeringNumber(fsOverturn, 2)}, FS_sl=${formatEngineeringNumber(fsSlide, 2)}`,
        },
        {
          stage: "classify",
          title: "Code Stability Check",
          expression: "FS_ot ≥ 2.0, FS_sl ≥ 1.5",
          result: classification.label,
        },
      ],
      warnings: norm.warnings,
      diagram: {
        kind: "retaining-wall",
        metrics: {
          height: H,
          baseWidth: B,
          pa: Pa,
          fsOverturn,
          fsSlide,
        },
      },
    };
  },
};
