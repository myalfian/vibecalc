import {
  buildErrorResult,
  makeOutputMetric,
  validateAndNormalizeInputs,
} from "../../helpers";
import type { CalculatorModule } from "../../types";
import { formatEngineeringNumber } from "../../units";

export const stormwaterRunoffCalculator: CalculatorModule = {
  slug: "stormwater-runoff",
  title: "Stormwater Runoff (Rational Method)",
  shortTitle: "Stormwater Runoff",
  category: "civil",
  summary:
    "Compute peak urban/site stormwater discharge Q = C·I·A / 360 and preliminary storm drain sizing.",
  formulaDisplay:
    "Q = (C · I · A) / 360   |   D_est = √(4·Q / (π·1.5))",
  standards: ["Rational Method (ASCE / FHWA HEC-22)", "Urban Drainage Manual"],
  assumptions: [
    "Catchment time of concentration matches storm duration; uniform rainfall intensity I over area A.",
    "Valid for small-to-medium urban catchments (typically A ≤ 80 ha / 200 acres).",
    "Preliminary pipe diameter estimated at self-cleansing design velocity V = 1.5 m/s.",
  ],
  constants: [
    { symbol: "K", name: "SI Rational Conversion Factor", value: "1 / 360 (m³/s per mm/h·ha)" },
  ],
  keywords: [
    "stormwater",
    "runoff",
    "rational method",
    "drainage",
    "catchment",
    "hydraulics",
  ],
  fields: [
    {
      key: "runoffCoeff",
      label: "Runoff Coefficient",
      symbol: "C",
      siUnit: "—",
      imperialUnit: "—",
      defaultSi: 0.75,
      min: 0.1,
      max: 0.98,
      step: 0.05,
      unitDimension: "none",
      allowZero: false,
    },
    {
      key: "rainfallIntensity",
      label: "Rainfall Intensity",
      symbol: "I",
      siUnit: "mm/h",
      imperialUnit: "in/h",
      defaultSi: 90,
      min: 5,
      max: 300,
      step: 5,
      unitDimension: "rainfall_mmh_inh",
      allowZero: false,
    },
    {
      key: "catchmentArea",
      label: "Catchment Area",
      symbol: "A",
      siUnit: "ha",
      imperialUnit: "acre",
      defaultSi: 2.5,
      min: 0.05,
      max: 200,
      step: 0.25,
      unitDimension: "area_ha_acre",
      allowZero: false,
    },
  ],
  presets: [
    {
      label: "Commercial / Paved Site (C=0.85, 2.5 ha)",
      description: "Design storm I = 100 mm/h",
      valuesSi: {
        runoffCoeff: 0.85,
        rainfallIntensity: 100,
        catchmentArea: 2.5,
      },
    },
    {
      label: "Suburban Residential (C=0.55, 6.0 ha)",
      description: "Design storm I = 75 mm/h",
      valuesSi: {
        runoffCoeff: 0.55,
        rainfallIntensity: 75,
        catchmentArea: 6.0,
      },
    },
  ],
  compute(inputs, unitSystem) {
    const norm = validateAndNormalizeInputs(this.fields, inputs, unitSystem);
    const cRaw = inputs["runoffCoeff"];
    if (cRaw !== undefined && cRaw > 1.0) {
      norm.ok = false;
      norm.errors.push("Runoff coefficient C cannot exceed 1.0.");
    }
    if (!norm.ok) {
      return buildErrorResult(norm.errors, norm.siInputs, "stormwater-runoff");
    }

    const C = norm.siInputs["runoffCoeff"] ?? 0.75;
    const I = norm.siInputs["rainfallIntensity"] ?? 90; // mm/h
    const A = norm.siInputs["catchmentArea"] ?? 2.5; // ha

    const Q = (C * I * A) / 360; // m^3/s
    const qLpm = Q * 60000; // L/min
    const pipeDiaMm = Math.sqrt((4 * Q) / (Math.PI * 1.5)) * 1000;

    if (A > 80) {
      norm.warnings.push(
        "Catchment > 80 ha: Rational Method loses accuracy; consider SCS Unit Hydrograph."
      );
    }

    const classification =
      C >= 0.75
        ? {
            label: "High Imperviousness (Urban/Paved)",
            detail: "Rapid peak runoff; consider detention/retention basin or oversized storm trunk.",
            tone: "amber" as const,
          }
        : C >= 0.45
          ? {
              label: "Mixed Suburban Catchment",
              detail: "Moderate infiltration; standard curb-inlet and storm pipe network.",
              tone: "emerald" as const,
            }
          : {
              label: "Pervious / Landscaped Catchment",
              detail: "Low runoff coefficient; swales and infiltration trenches are effective.",
              tone: "cyan" as const,
            };

    return {
      status: norm.warnings.length > 0 ? "warning" : "ok",
      classification,
      outputs: [
        makeOutputMetric({
          key: "peakDischarge",
          label: "Peak Runoff Discharge (Q)",
          siValue: Q,
          siUnit: "m³/s",
          imperialUnit: "cfs",
          dimension: "flow_m3s_cfs",
          unitSystem,
          decimals: 4,
          isPrimary: true,
          status: "good",
        }),
        makeOutputMetric({
          key: "flowRateLpm",
          label: "Peak Flow (L/min | gpm)",
          siValue: qLpm,
          siUnit: "L/min",
          imperialUnit: "gpm",
          dimension: "flow_lpm_gpm",
          unitSystem,
          decimals: 0,
        }),
        makeOutputMetric({
          key: "prelimPipeDia",
          label: "Preliminary Pipe Ø (at 1.5 m/s)",
          siValue: pipeDiaMm,
          siUnit: "mm",
          imperialUnit: "in",
          dimension: "length_mm_in",
          unitSystem,
          decimals: 0,
        }),
      ],
      normalizedInputsSi: norm.siInputs,
      formulaSteps: [
        {
          stage: "validate",
          title: "Catchment Parameters",
          expression: `C=${C}, I=${formatEngineeringNumber(I, 1)} mm/h, A=${formatEngineeringNumber(A, 2)} ha`,
          result: "Valid",
        },
        {
          stage: "normalize",
          title: "SI Rational Conversion",
          expression: `1 ha·mm/h = 1/360 m³/s`,
          result: `I·A = ${formatEngineeringNumber(I * A, 1)}`,
        },
        {
          stage: "compute",
          title: "Peak Discharge & Pipe Size",
          expression: `Q = (${C} × ${formatEngineeringNumber(I, 1)} × ${formatEngineeringNumber(A, 2)}) / 360`,
          result: `${formatEngineeringNumber(Q, 4)} m³/s (Ø ≈ ${formatEngineeringNumber(pipeDiaMm, 0)} mm)`,
        },
        {
          stage: "classify",
          title: "Surface Regime",
          expression: `C = ${C}`,
          result: classification.label,
        },
      ],
      warnings: norm.warnings,
      diagram: {
        kind: "stormwater-runoff",
        metrics: {
          C,
          I,
          A,
          Q,
          pipeDiaMm,
        },
      },
    };
  },
};
