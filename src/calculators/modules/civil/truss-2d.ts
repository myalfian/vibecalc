import {
  buildErrorResult,
  makeOutputMetric,
  validateAndNormalizeInputs,
} from "../../helpers";
import type { CalculatorModule } from "../../types";
import { formatEngineeringNumber } from "../../units";

export const truss2dCalculator: CalculatorModule = {
  slug: "truss-2d",
  title: "2D Roof Truss Member Forces",
  shortTitle: "2D Truss Forces",
  category: "civil",
  summary:
    "Solve support reactions, top-chord compression, and bottom-tie tension for a symmetric 2D triangular truss under apex load.",
  formulaDisplay: "F_chord = P / (2·sin θ) [C]   |   F_tie = P / (2·tan θ) [T]",
  standards: ["AISC 360-22", "Eurocode 3 Truss Statics"],
  assumptions: [
    "Pin-jointed 2D determinate triangular truss with symmetric apex vertical load P.",
    "Left support pinned, right support roller (zero horizontal reaction).",
    "Member self-weight neglected; purely axial tension/compression.",
  ],
  constants: [
    { symbol: "θ", name: "Pitch Angle", value: "arctan(2H / L)" },
  ],
  keywords: ["truss", "2d truss", "tension", "compression", "chord", "statics", "civilcalc"],
  fields: [
    {
      key: "span",
      label: "Truss Span",
      symbol: "L",
      siUnit: "m",
      imperialUnit: "ft",
      defaultSi: 8,
      min: 1,
      max: 60,
      step: 0.5,
      unitDimension: "length_m_ft",
      allowZero: false,
    },
    {
      key: "height",
      label: "Apex Rise Height",
      symbol: "H",
      siUnit: "m",
      imperialUnit: "ft",
      defaultSi: 2,
      min: 0.2,
      max: 20,
      step: 0.2,
      unitDimension: "length_m_ft",
      allowZero: false,
    },
    {
      key: "apexLoad",
      label: "Vertical Apex Load",
      symbol: "P",
      siUnit: "kN",
      imperialUnit: "kip",
      defaultSi: 20,
      min: 0,
      max: 2000,
      step: 1,
      unitDimension: "force_n_lbf",
      allowZero: true,
    },
  ],
  presets: [
    {
      label: "8m Steel Roof Truss (2m Rise, 20 kN)",
      description: "26.6° pitch symmetric gable truss",
      valuesSi: { span: 8, height: 2, apexLoad: 20 },
    },
    {
      label: "12m Low-Slope Truss (1.5m Rise, 30 kN)",
      description: "Shallow 14° pitch with high axial chord forces",
      valuesSi: { span: 12, height: 1.5, apexLoad: 30 },
    },
  ],
  compute(inputs, unitSystem) {
    const norm = validateAndNormalizeInputs(this.fields, inputs, unitSystem);
    if (!norm.ok) {
      return buildErrorResult(norm.errors, norm.siInputs, "truss-2d");
    }

    const L = norm.siInputs["span"] ?? 8;
    const H = norm.siInputs["height"] ?? 2;
    const P_kN = norm.siInputs["apexLoad"] ?? 0;

    const halfSpan = L / 2;
    const thetaRad = Math.atan2(H, halfSpan);
    const thetaDeg = (thetaRad * 180) / Math.PI;
    const reactionKn = P_kN / 2;
    const chordForceKn = P_kN / (2 * Math.sin(thetaRad));
    const tieForceKn = P_kN / (2 * Math.tan(thetaRad));

    const classification =
      thetaDeg < 15
        ? {
            label: `Shallow Pitch (${formatEngineeringNumber(thetaDeg, 1)}° < 15°) — High Axial Force`,
            detail: "Low pitch amplifies chord compression (> 1.9× load); check buckling.",
            tone: "amber" as const,
          }
        : thetaDeg <= 45
          ? {
              label: `Efficient Truss Geometry (${formatEngineeringNumber(thetaDeg, 1)}°)`,
              detail: "Well-proportioned pitch balancing chord compression and roof height.",
              tone: "emerald" as const,
            }
          : {
              label: `Steep Truss (${formatEngineeringNumber(thetaDeg, 1)}° > 45°)`,
              detail: "Low bottom-tie tension; check lateral wind uplift on steep rafters.",
              tone: "cyan" as const,
            };

    return {
      status: thetaDeg < 15 || norm.warnings.length > 0 ? "warning" : "ok",
      classification,
      outputs: [
        makeOutputMetric({
          key: "chordCompression",
          label: "Top Chord Force (Compression)",
          siValue: chordForceKn,
          siUnit: "kN [C]",
          imperialUnit: "kip [C]",
          dimension: "force_n_lbf",
          unitSystem,
          decimals: 2,
          isPrimary: true,
          status: "good",
        }),
        makeOutputMetric({
          key: "tieTension",
          label: "Bottom Tie Force (Tension)",
          siValue: tieForceKn,
          siUnit: "kN [T]",
          imperialUnit: "kip [T]",
          dimension: "force_n_lbf",
          unitSystem,
          decimals: 2,
        }),
        makeOutputMetric({
          key: "supportReaction",
          label: "Support Reactions (RA = RB)",
          siValue: reactionKn,
          siUnit: "kN",
          imperialUnit: "kip",
          dimension: "force_n_lbf",
          unitSystem,
          decimals: 2,
        }),
        makeOutputMetric({
          key: "pitchAngle",
          label: "Truss Pitch Angle (θ)",
          siValue: thetaDeg,
          siUnit: "°",
          imperialUnit: "°",
          dimension: "none",
          unitSystem,
          decimals: 2,
        }),
      ],
      normalizedInputsSi: norm.siInputs,
      formulaSteps: [
        {
          stage: "validate",
          title: "Input Validation",
          expression: `L=${formatEngineeringNumber(L, 2)}m, H=${formatEngineeringNumber(H, 2)}m, P=${formatEngineeringNumber(P_kN, 1)}kN`,
          result: "Valid",
        },
        {
          stage: "normalize",
          title: "Truss Pitch Angle",
          expression: `θ = arctan(${formatEngineeringNumber(H, 2)} / ${formatEngineeringNumber(halfSpan, 2)})`,
          result: `${formatEngineeringNumber(thetaDeg, 2)}°`,
        },
        {
          stage: "compute",
          title: "Method of Joints",
          expression: `Fc = P/(2·sin θ), Ft = P/(2·tan θ)`,
          result: `Fc=${formatEngineeringNumber(chordForceKn, 2)} kN [C], Ft=${formatEngineeringNumber(tieForceKn, 2)} kN [T]`,
        },
        {
          stage: "classify",
          title: "Geometry Efficiency",
          expression: `θ = ${formatEngineeringNumber(thetaDeg, 1)}°`,
          result: classification.label,
        },
      ],
      warnings: norm.warnings,
      diagram: {
        kind: "truss-2d",
        metrics: {
          spanM: L,
          heightM: H,
          chordKn: chordForceKn,
          tieKn: tieForceKn,
          thetaDeg,
        },
      },
    };
  },
};
