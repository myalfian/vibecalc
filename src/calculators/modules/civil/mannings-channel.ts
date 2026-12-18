import {
  buildErrorResult,
  makeOutputMetric,
  validateAndNormalizeInputs,
} from "../../helpers";
import type { CalculatorModule } from "../../types";
import { formatEngineeringNumber } from "../../units";

export const manningsChannelCalculator: CalculatorModule = {
  slug: "mannings-channel",
  title: "Open-Channel Flow (Manning's Eq.)",
  shortTitle: "Manning's Flow",
  category: "civil",
  summary:
    "Compute open-channel discharge, flow velocity, hydraulic radius, and Froude regime for rectangular storm/drainage channels.",
  formulaDisplay: "Q = (1/n) · A · R_h^(2/3) · S^(1/2)   |   Fr = v / √(g·y)",
  standards: ["FHWA HEC-22", "ASCE Open-Channel Hydraulics"],
  assumptions: [
    "Steady, uniform open-channel flow in a prismatic rectangular channel.",
    "Manning's n: 0.013 (smooth concrete), 0.015 (unfinished concrete), 0.025 (clean earth).",
    "Hydraulic depth equals flow depth y for rectangular cross-sections.",
  ],
  constants: [
    { symbol: "n_conc", name: "Troweled Concrete Roughness", value: "0.013" },
    { symbol: "g", name: "Standard Gravity", value: "9.80665 m/s²" },
  ],
  keywords: ["manning", "open channel", "drainage", "stormwater", "culvert", "froude", "hydraulic"],
  fields: [
    {
      key: "width",
      label: "Channel Bottom Width",
      symbol: "b",
      siUnit: "m",
      imperialUnit: "ft",
      defaultSi: 1.5,
      min: 0.1,
      max: 100,
      step: 0.1,
      unitDimension: "length_m_ft",
      allowZero: false,
    },
    {
      key: "depth",
      label: "Water Flow Depth",
      symbol: "y",
      siUnit: "m",
      imperialUnit: "ft",
      defaultSi: 0.6,
      min: 0.02,
      max: 30,
      step: 0.05,
      unitDimension: "length_m_ft",
      allowZero: false,
    },
    {
      key: "slope",
      label: "Channel Bed Slope",
      symbol: "S",
      siUnit: "m/m",
      imperialUnit: "ft/ft",
      defaultSi: 0.002,
      min: 0.0001,
      max: 0.5,
      step: 0.0005,
      unitDimension: "none",
      allowZero: false,
      helpText: "Dimensionless longitudinal slope (e.g., 0.002 = 0.2%).",
    },
    {
      key: "roughness",
      label: "Manning's Roughness",
      symbol: "n",
      siUnit: "—",
      imperialUnit: "—",
      defaultSi: 0.013,
      min: 0.008,
      max: 0.15,
      step: 0.001,
      unitDimension: "none",
      allowZero: false,
    },
  ],
  presets: [
    {
      label: "Concrete Storm Drain (1.5m × 0.6m @ 0.2%)",
      description: "Troweled concrete n = 0.013",
      valuesSi: { width: 1.5, depth: 0.6, slope: 0.002, roughness: 0.013 },
    },
    {
      label: "Steep Chute (1.0m × 0.3m @ 3%)",
      description: "Supercritical concrete spillway check",
      valuesSi: { width: 1.0, depth: 0.3, slope: 0.03, roughness: 0.013 },
    },
  ],
  compute(inputs, unitSystem) {
    const norm = validateAndNormalizeInputs(this.fields, inputs, unitSystem);
    if (!norm.ok) {
      return buildErrorResult(norm.errors, norm.siInputs, "mannings-channel");
    }

    const b = norm.siInputs["width"] ?? 1.5;
    const y = norm.siInputs["depth"] ?? 0.6;
    const S = norm.siInputs["slope"] ?? 0.002;
    const n = norm.siInputs["roughness"] ?? 0.013;
    const g = 9.80665;

    const A = b * y;
    const P_w = b + 2 * y;
    const R_h = A / P_w;
    const v = (1 / n) * Math.pow(R_h, 2 / 3) * Math.sqrt(S);
    const Q = A * v;
    const froude = v / Math.sqrt(g * y);

    let classification: {
      label: string;
      detail: string;
      tone: "emerald" | "cyan" | "amber" | "rose";
    };
    if (froude < 0.95) {
      classification = {
        label: `Subcritical Flow (Fr = ${formatEngineeringNumber(froude, 2)} < 1)`,
        detail: "Tranquil flow controlled by downstream conditions; low scour risk.",
        tone: "emerald",
      };
    } else if (froude <= 1.05) {
      classification = {
        label: `Near-Critical Flow (Fr ≈ ${formatEngineeringNumber(froude, 2)})`,
        detail: "Unstable standing waves possible; adjust slope or width away from Fr = 1.",
        tone: "amber",
      };
    } else {
      classification = {
        label: `Supercritical Flow (Fr = ${formatEngineeringNumber(froude, 2)} > 1)`,
        detail: "Rapid shooting flow; check lining erosion and hydraulic jump energy dissipation.",
        tone: "cyan",
      };
    }

    return {
      status: froude >= 0.95 && froude <= 1.05 ? "warning" : norm.warnings.length > 0 ? "warning" : "ok",
      classification,
      outputs: [
        makeOutputMetric({
          key: "discharge",
          label: "Volumetric Discharge (Q)",
          siValue: Q,
          siUnit: "m³/s",
          imperialUnit: "cfs",
          dimension: "flow_m3s_cfs",
          unitSystem,
          decimals: 3,
          isPrimary: true,
          status: "good",
        }),
        makeOutputMetric({
          key: "velocity",
          label: "Mean Flow Velocity (v)",
          siValue: v,
          siUnit: "m/s",
          imperialUnit: "ft/s",
          dimension: "velocity_ms_fts",
          unitSystem,
          decimals: 3,
        }),
        makeOutputMetric({
          key: "hydraulicRadius",
          label: "Hydraulic Radius (R_h)",
          siValue: R_h,
          siUnit: "m",
          imperialUnit: "ft",
          dimension: "length_m_ft",
          unitSystem,
          decimals: 3,
        }),
        makeOutputMetric({
          key: "froude",
          label: "Froude Number (Fr)",
          siValue: froude,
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
          expression: `b=${formatEngineeringNumber(b, 2)}m, y=${formatEngineeringNumber(y, 2)}m, S=${S}, n=${n}`,
          result: "Valid",
        },
        {
          stage: "normalize",
          title: "Section Geometry",
          expression: `A=${formatEngineeringNumber(A, 2)} m², P_w=${formatEngineeringNumber(P_w, 2)} m`,
          result: `R_h = ${formatEngineeringNumber(R_h, 3)} m`,
        },
        {
          stage: "compute",
          title: "Manning's Velocity & Q",
          expression: `v = (1/${n})·R_h^(2/3)·√${S}`,
          result: `v=${formatEngineeringNumber(v, 2)} m/s, Q=${formatEngineeringNumber(Q, 3)} m³/s`,
        },
        {
          stage: "classify",
          title: "Froude Regime",
          expression: `Fr = v / √(g·y) = ${formatEngineeringNumber(froude, 2)}`,
          result: classification.label,
        },
      ],
      warnings: norm.warnings,
      diagram: {
        kind: "mannings-channel",
        metrics: {
          width: b,
          depth: y,
          velocity: v,
          froude,
        },
      },
    };
  },
};
