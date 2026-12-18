import {
  buildErrorResult,
  makeOutputMetric,
  validateAndNormalizeInputs,
} from "../../helpers";
import type { CalculatorModule } from "../../types";
import { formatEngineeringNumber } from "../../units";

export const pipeCulvertFlowCalculator: CalculatorModule = {
  slug: "pipe-culvert-flow",
  title: "Circular Pipe / Culvert Flow (Manning)",
  shortTitle: "Pipe Culvert Flow",
  category: "civil",
  summary:
    "Compute partial-full or full-bore gravity flow velocity, discharge, and self-cleansing check in circular storm/sewer pipes.",
  formulaDisplay:
    "V = (1/n) · R_h^(2/3) · S^(1/2)   |   Q = A · V   |   θ = 2·arccos(1 − 2·y/D)",
  standards: ["Manning's Open-Channel Pipe Flow", "WEF / ASCE Gravity Sewer"],
  assumptions: [
    "Uniform steady gravity flow in a circular conduit at fill depth ratio y/D.",
    "Minimum self-cleansing velocity ≈ 0.75 m/s; maximum non-scouring velocity ≈ 3.5 m/s.",
    "Standard roughness n: PVC/HDPE ≈ 0.010, concrete ≈ 0.013, corrugated metal ≈ 0.024.",
  ],
  constants: [
    { symbol: "V_min", name: "Self-Cleansing Velocity", value: "0.75 m/s (2.5 ft/s)" },
    { symbol: "V_max", name: "Typical Concrete Scour Limit", value: "3.50 m/s (11.5 ft/s)" },
  ],
  keywords: [
    "pipe flow",
    "culvert",
    "manning",
    "sewer",
    "storm drain",
    "partial full",
    "hydraulics",
  ],
  fields: [
    {
      key: "diameter",
      label: "Pipe Inner Diameter",
      symbol: "D",
      siUnit: "mm",
      imperialUnit: "in",
      defaultSi: 600,
      min: 100,
      max: 4000,
      step: 50,
      unitDimension: "length_mm_in",
      allowZero: false,
    },
    {
      key: "fillRatio",
      label: "Depth Fill Ratio (y/D)",
      symbol: "y/D",
      siUnit: "%",
      imperialUnit: "%",
      defaultSi: 75,
      min: 5,
      max: 100,
      step: 5,
      unitDimension: "percent",
      allowZero: false,
    },
    {
      key: "slope",
      label: "Pipe Longitudinal Slope",
      symbol: "S",
      siUnit: "%",
      imperialUnit: "%",
      defaultSi: 0.5,
      min: 0.05,
      max: 15,
      step: 0.05,
      unitDimension: "percent",
      allowZero: false,
    },
    {
      key: "manningN",
      label: "Manning Roughness",
      symbol: "n",
      siUnit: "—",
      imperialUnit: "—",
      defaultSi: 0.013,
      min: 0.008,
      max: 0.04,
      step: 0.001,
      unitDimension: "none",
      allowZero: false,
    },
  ],
  presets: [
    {
      label: "600 mm Concrete Storm Pipe (75% Full)",
      description: "Slope S = 0.5%, n = 0.013",
      valuesSi: {
        diameter: 600,
        fillRatio: 75,
        slope: 0.5,
        manningN: 0.013,
      },
    },
    {
      label: "300 mm PVC Sanitary Sewer (50% Full)",
      description: "Slope S = 0.8%, n = 0.010",
      valuesSi: {
        diameter: 300,
        fillRatio: 50,
        slope: 0.8,
        manningN: 0.01,
      },
    },
  ],
  compute(inputs, unitSystem) {
    const norm = validateAndNormalizeInputs(this.fields, inputs, unitSystem);
    const fillRaw = inputs["fillRatio"];
    if (fillRaw !== undefined && (fillRaw <= 0 || fillRaw > 100)) {
      norm.ok = false;
      norm.errors.push("Depth fill ratio (y/D) must be between 0% and 100%.");
    }
    if (!norm.ok) {
      return buildErrorResult(norm.errors, norm.siInputs, "pipe-culvert-flow");
    }

    const dMm = norm.siInputs["diameter"] ?? 600;
    const fillPct = norm.siInputs["fillRatio"] ?? 75;
    const slopePct = norm.siInputs["slope"] ?? 0.5;
    const n = norm.siInputs["manningN"] ?? 0.013;

    const D = dMm / 1000; // m
    const r = Math.min(1, Math.max(0.01, fillPct / 100));
    const S = slopePct / 100; // m/m

    const theta = 2 * Math.acos(Math.max(-1, Math.min(1, 1 - 2 * r)));
    const area = ((D * D) / 8) * (theta - Math.sin(theta)); // m^2
    const wettedP = (D / 2) * theta; // m
    const rh = area / wettedP; // m

    const velocity = (1 / n) * Math.pow(rh, 2 / 3) * Math.sqrt(S);
    const discharge = area * velocity; // m^3/s

    const fullArea = (Math.PI * D * D) / 4;
    const fullRh = D / 4;
    const qFull = fullArea * (1 / n) * Math.pow(fullRh, 2 / 3) * Math.sqrt(S);
    const pctFullCap = (discharge / qFull) * 100;

    let classification: {
      label: string;
      detail: string;
      tone: "emerald" | "cyan" | "amber" | "rose";
    };
    if (velocity < 0.75) {
      classification = {
        label: "Low Velocity — Sedimentation Risk",
        detail: "Velocity < 0.75 m/s; increase pipe slope to maintain self-cleansing.",
        tone: "amber",
      };
    } else if (velocity > 3.5) {
      classification = {
        label: "High Velocity — Scour Risk",
        detail: "Velocity > 3.5 m/s; provide drop manholes or abrasion-resistant lining.",
        tone: "rose",
      };
    } else {
      classification = {
        label: "Optimal Gravity Flow (0.75–3.5 m/s)",
        detail: "Self-cleansing velocity achieved without excessive concrete scour.",
        tone: "emerald",
      };
    }

    return {
      status: velocity < 0.75 || velocity > 3.5 || norm.warnings.length > 0 ? "warning" : "ok",
      classification,
      outputs: [
        makeOutputMetric({
          key: "discharge",
          label: "Pipe Discharge (Q)",
          siValue: discharge,
          siUnit: "m³/s",
          imperialUnit: "cfs",
          dimension: "flow_m3s_cfs",
          unitSystem,
          decimals: 4,
          isPrimary: true,
          status: "good",
        }),
        makeOutputMetric({
          key: "velocity",
          label: "Flow Velocity (V)",
          siValue: velocity,
          siUnit: "m/s",
          imperialUnit: "ft/s",
          dimension: "velocity_ms_fts",
          unitSystem,
          decimals: 2,
          status: velocity < 0.75 ? "warning" : velocity > 3.5 ? "critical" : "good",
        }),
        makeOutputMetric({
          key: "fullCapacity",
          label: "Full-Bore Capacity (Q_full)",
          siValue: qFull,
          siUnit: "m³/s",
          imperialUnit: "cfs",
          dimension: "flow_m3s_cfs",
          unitSystem,
          decimals: 4,
        }),
        makeOutputMetric({
          key: "capacityRatio",
          label: "Share of Full Capacity",
          siValue: pctFullCap,
          siUnit: "%",
          imperialUnit: "%",
          dimension: "percent",
          unitSystem,
          decimals: 1,
        }),
      ],
      normalizedInputsSi: norm.siInputs,
      formulaSteps: [
        {
          stage: "validate",
          title: "Pipe & Fill Geometry",
          expression: `D=${dMm} mm, y/D=${fillPct}%, S=${slopePct}%, n=${n}`,
          result: `θ = ${formatEngineeringNumber((theta * 180) / Math.PI, 1)}°`,
        },
        {
          stage: "normalize",
          title: "Partial-Full Hydraulic Radius",
          expression: `A=${formatEngineeringNumber(area, 4)} m², P=${formatEngineeringNumber(wettedP, 3)} m`,
          result: `Rh = ${formatEngineeringNumber(rh, 4)} m`,
        },
        {
          stage: "compute",
          title: "Manning Velocity & Flow",
          expression: `V = (1/${n})·Rh^(2/3)·√${formatEngineeringNumber(S, 4)}`,
          result: `V=${formatEngineeringNumber(velocity, 2)} m/s, Q=${formatEngineeringNumber(discharge, 4)} m³/s`,
        },
        {
          stage: "classify",
          title: "Velocity Check",
          expression: `V = ${formatEngineeringNumber(velocity, 2)} m/s (${formatEngineeringNumber(pctFullCap, 1)}% Q_full)`,
          result: classification.label,
        },
      ],
      warnings: norm.warnings,
      diagram: {
        kind: "pipe-culvert-flow",
        metrics: {
          dMm,
          fillPct,
          velocity,
          discharge,
        },
      },
    };
  },
};
