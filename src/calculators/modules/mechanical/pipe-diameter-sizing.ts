import {
  buildErrorResult,
  makeOutputMetric,
  validateAndNormalizeInputs,
} from "../../helpers";
import type { CalculatorModule } from "../../types";
import { formatEngineeringNumber } from "../../units";

export const pipeDiameterSizingCalculator: CalculatorModule = {
  slug: "pipe-diameter-sizing",
  title: "Pipe Diameter from Flow & Velocity",
  shortTitle: "Pipe Diameter",
  category: "mechanical",
  summary:
    "Determine preliminary internal pipe diameter D = √(4Q / πv) from volumetric flow rate and target fluid velocity.",
  formulaDisplay: "Q = A · v = (π·D² / 4) · v   |   D = √(4·Q / (π·v))",
  standards: ["Continuity Equation", "ASME / Hydraulic Piping Pre-Sizing"],
  assumptions: [
    "Steady, incompressible full-bore pipe flow.",
    "Typical water target velocity: 1.0–2.5 m/s (suction 0.8–1.5 m/s, discharge 1.5–3.0 m/s).",
  ],
  constants: [
    { symbol: "v_typ", name: "Typical Water Line Velocity", value: "1.5 – 2.5 m/s" },
  ],
  keywords: ["pipe diameter", "flow rate", "velocity", "continuity", "piping", "mechanical"],
  fields: [
    {
      key: "flowRateLpm",
      label: "Volumetric Flow Rate",
      symbol: "Q",
      siUnit: "L/min",
      imperialUnit: "gpm",
      defaultSi: 600,
      min: 1,
      max: 100000,
      step: 25,
      unitDimension: "flow_lpm_gpm",
      allowZero: false,
    },
    {
      key: "targetVelocity",
      label: "Target Fluid Velocity",
      symbol: "v",
      siUnit: "m/s",
      imperialUnit: "ft/s",
      defaultSi: 2.0,
      min: 0.2,
      max: 10,
      step: 0.1,
      unitDimension: "velocity_ms_fts",
      allowZero: false,
    },
  ],
  presets: [
    {
      label: "Process Water Line (600 L/min @ 2.0 m/s)",
      description: "Q = 0.010 m³/s → D ≈ 79.8 mm",
      valuesSi: { flowRateLpm: 600, targetVelocity: 2.0 },
    },
    {
      label: "Pump Suction Header (1,800 L/min @ 1.2 m/s)",
      description: "Low-velocity suction line to prevent cavitation",
      valuesSi: { flowRateLpm: 1800, targetVelocity: 1.2 },
    },
  ],
  compute(inputs, unitSystem) {
    const norm = validateAndNormalizeInputs(this.fields, inputs, unitSystem);
    if (!norm.ok) {
      return buildErrorResult(norm.errors, norm.siInputs, "pipe-diameter-sizing");
    }

    const qLpm = norm.siInputs["flowRateLpm"] ?? 600;
    const v = norm.siInputs["targetVelocity"] ?? 2.0;

    const qM3s = qLpm / 60000;
    const areaM2 = qM3s / v;
    const dM = Math.sqrt((4 * qM3s) / (Math.PI * v));
    const dMm = dM * 1000;
    const areaCm2 = areaM2 * 10000;

    const classification =
      v < 0.8
        ? {
            label: "Low Velocity (< 0.8 m/s)",
            detail: "Oversized pipe; suspended solids may settle in slurry/raw water.",
            tone: "amber" as const,
          }
        : v > 3.0
          ? {
              label: "High Velocity (> 3.0 m/s)",
              detail: "High friction loss, erosion, and water-hammer risk; consider larger ID.",
              tone: "rose" as const,
            }
          : {
              label: "Optimal Piping Velocity (0.8–3.0 m/s)",
              detail: `Preliminary internal diameter D ≈ ${formatEngineeringNumber(dMm, 1)} mm.`,
              tone: "emerald" as const,
            };

    return {
      status: v > 3.0 || norm.warnings.length > 0 ? "warning" : "ok",
      classification,
      outputs: [
        makeOutputMetric({
          key: "pipeDiameter",
          label: "Required Internal Diameter (D)",
          siValue: dMm,
          siUnit: "mm",
          imperialUnit: "in",
          dimension: "length_mm_in",
          unitSystem,
          decimals: 1,
          isPrimary: true,
          status: "good",
        }),
        makeOutputMetric({
          key: "flowArea",
          label: "Flow Cross-Sectional Area (A)",
          siValue: areaCm2,
          siUnit: "cm²",
          imperialUnit: "in²",
          dimension: "area_cm2_in2",
          unitSystem,
          decimals: 2,
        }),
        makeOutputMetric({
          key: "flowM3s",
          label: "Volumetric Flow (Q)",
          siValue: qM3s,
          siUnit: "m³/s",
          imperialUnit: "cfs",
          dimension: "flow_m3s_cfs",
          unitSystem,
          decimals: 4,
        }),
      ],
      normalizedInputsSi: norm.siInputs,
      formulaSteps: [
        {
          stage: "validate",
          title: "Flow & Target Velocity",
          expression: `Q=${formatEngineeringNumber(qLpm, 0)} L/min, v=${formatEngineeringNumber(v, 2)} m/s`,
          result: "Valid",
        },
        {
          stage: "normalize",
          title: "SI Flow Conversion",
          expression: `Q = ${formatEngineeringNumber(qLpm, 0)} / 60,000`,
          result: `${formatEngineeringNumber(qM3s, 4)} m³/s`,
        },
        {
          stage: "compute",
          title: "Continuity Diameter",
          expression: `D = √(4 × ${formatEngineeringNumber(qM3s, 4)} / (π × ${formatEngineeringNumber(v, 2)}))`,
          result: `${formatEngineeringNumber(dMm, 1)} mm`,
        },
        {
          stage: "classify",
          title: "Velocity Check",
          expression: `v = ${formatEngineeringNumber(v, 2)} m/s`,
          result: classification.label,
        },
      ],
      warnings: norm.warnings,
      diagram: {
        kind: "pipe-diameter-sizing",
        metrics: { dMm, v, qM3s },
      },
    };
  },
};
