import {
  buildErrorResult,
  makeOutputMetric,
  validateAndNormalizeInputs,
} from "../../helpers";
import type { CalculatorModule } from "../../types";
import { formatEngineeringNumber } from "../../units";

export const globeValveLossCalculator: CalculatorModule = {
  slug: "globe-valve-loss",
  title: "Globe Valve Pressure & Head Loss",
  shortTitle: "Globe Valve Loss",
  category: "mechanical",
  summary:
    "Calculate flow velocity, Reynolds number, pressure drop (ΔP = K·ρV²/2), and equivalent head loss (h_L) across a fully open globe valve.",
  formulaDisplay: "ΔP = K · (ρ·V² / 2)   |   h_L = ΔP / (ρ·g)",
  standards: ["Crane TP-410", "Idelchik Hydraulic Resistance / ASME B31.3"],
  assumptions: [
    "Fully open globe valve with steady incompressible flow and uniform inlet velocity.",
    "Default loss coefficient K = 20 (Crane TP-410 / Idelchik typical value for 6-inch globe valve).",
  ],
  constants: [
    { symbol: "K_std", name: "Typical Full-Open Globe Valve K", value: "10 – 20 (body dependent)" },
  ],
  keywords: ["globe valve", "head loss", "pressure drop", "crane tp-410", "k-factor", "piping"],
  fields: [
    {
      key: "flowRateLpm",
      label: "Volumetric Flow Rate",
      symbol: "Q",
      siUnit: "L/min",
      imperialUnit: "gpm",
      defaultSi: 800,
      min: 1,
      max: 100000,
      step: 25,
      unitDimension: "flow_lpm_gpm",
      allowZero: false,
    },
    {
      key: "diameterMm",
      label: "Flow Passage Diameter",
      symbol: "D",
      siUnit: "mm",
      imperialUnit: "in",
      defaultSi: 152.4,
      min: 10,
      max: 1500,
      step: 5,
      unitDimension: "length_mm_in",
      allowZero: false,
    },
    {
      key: "density",
      label: "Fluid Density",
      symbol: "ρ",
      siUnit: "kg/m³",
      imperialUnit: "lb/ft³",
      defaultSi: 1000,
      min: 100,
      max: 2500,
      step: 10,
      unitDimension: "density_kgm3_lbft3",
      allowZero: false,
    },
    {
      key: "viscosity",
      label: "Dynamic Viscosity",
      symbol: "μ",
      siUnit: "Pa·s",
      imperialUnit: "cP",
      defaultSi: 0.001,
      min: 0.0001,
      max: 5.0,
      step: 0.0001,
      unitDimension: "viscosity_pas_cp",
      allowZero: false,
    },
    {
      key: "lossCoeffK",
      label: "Valve Loss Coefficient (K)",
      symbol: "K",
      siUnit: "—",
      imperialUnit: "—",
      defaultSi: 20,
      min: 0.5,
      max: 100,
      step: 1,
      unitDimension: "none",
      allowZero: false,
    },
  ],
  presets: [
    {
      label: "6-inch Globe Valve (800 L/min Water, K=20)",
      description: "ΔP ≈ 5.33 kPa, h_L ≈ 0.54 m, Re ≈ 111,000",
      valuesSi: {
        flowRateLpm: 800,
        diameterMm: 152.4,
        density: 1000,
        viscosity: 0.001,
        lossCoeffK: 20,
      },
    },
    {
      label: "3-inch Control Valve (450 L/min, K=15)",
      description: "Higher velocity throttling service",
      valuesSi: {
        flowRateLpm: 450,
        diameterMm: 76.2,
        density: 1000,
        viscosity: 0.001,
        lossCoeffK: 15,
      },
    },
  ],
  compute(inputs, unitSystem) {
    const norm = validateAndNormalizeInputs(this.fields, inputs, unitSystem);
    if (!norm.ok) {
      return buildErrorResult(norm.errors, norm.siInputs, "globe-valve-loss");
    }

    const qLpm = norm.siInputs["flowRateLpm"] ?? 800;
    const dMm = norm.siInputs["diameterMm"] ?? 152.4;
    const rho = norm.siInputs["density"] ?? 1000;
    const mu = norm.siInputs["viscosity"] ?? 0.001;
    const K = norm.siInputs["lossCoeffK"] ?? 20;

    const qM3s = qLpm / 60000;
    const dM = dMm / 1000;
    const area = (Math.PI * dM * dM) / 4;
    const velocity = qM3s / area;
    const reynolds = (rho * velocity * dM) / mu;
    const deltaPKpa = (K * rho * velocity * velocity) / 2000;
    const headLossM = (deltaPKpa * 1000) / (rho * 9.81);

    const classification =
      reynolds < 2300
        ? {
            label: "Laminar Valve Flow (Re < 2,300)",
            detail: "Low Reynolds number; K-factor may be higher than turbulent Crane TP-410 value.",
            tone: "amber" as const,
          }
        : deltaPKpa > 50
          ? {
              label: "High Pressure Drop (> 50 kPa)",
              detail: "Turbulent flow with significant throttling loss; check cavitation index.",
              tone: "amber" as const,
            }
          : {
              label: "Turbulent Flow — Normal Valve Drop",
              detail: `Re = ${formatEngineeringNumber(reynolds, 0)} (Turbulent); ΔP = ${formatEngineeringNumber(deltaPKpa, 2)} kPa.`,
              tone: "emerald" as const,
            };

    return {
      status: deltaPKpa > 50 || norm.warnings.length > 0 ? "warning" : "ok",
      classification,
      outputs: [
        makeOutputMetric({
          key: "pressureDrop",
          label: "Valve Pressure Loss (ΔP)",
          siValue: deltaPKpa,
          siUnit: "kPa",
          imperialUnit: "psi",
          dimension: "pressure_kpa_psi",
          unitSystem,
          decimals: 2,
          isPrimary: true,
          status: deltaPKpa > 50 ? "warning" : "good",
        }),
        makeOutputMetric({
          key: "headLoss",
          label: "Equivalent Head Loss (h_L)",
          siValue: headLossM,
          siUnit: "m",
          imperialUnit: "ft",
          dimension: "length_m_ft",
          unitSystem,
          decimals: 2,
        }),
        makeOutputMetric({
          key: "velocity",
          label: "Average Velocity (V)",
          siValue: velocity,
          siUnit: "m/s",
          imperialUnit: "ft/s",
          dimension: "velocity_ms_fts",
          unitSystem,
          decimals: 2,
        }),
        makeOutputMetric({
          key: "reynolds",
          label: "Reynolds Number (Re)",
          siValue: reynolds,
          siUnit: "—",
          imperialUnit: "—",
          dimension: "none",
          unitSystem,
          decimals: 0,
        }),
      ],
      normalizedInputsSi: norm.siInputs,
      formulaSteps: [
        {
          stage: "validate",
          title: "Flow & Valve Size",
          expression: `Q=${formatEngineeringNumber(qLpm, 0)} L/min, D=${formatEngineeringNumber(dMm, 1)} mm, K=${K}`,
          result: `Q = ${formatEngineeringNumber(qM3s, 5)} m³/s`,
        },
        {
          stage: "normalize",
          title: "Velocity & Reynolds",
          expression: `V=${formatEngineeringNumber(velocity, 2)} m/s, Re=ρVD/μ`,
          result: `Re = ${formatEngineeringNumber(reynolds, 0)}`,
        },
        {
          stage: "compute",
          title: "Pressure & Head Loss",
          expression: `ΔP = ${K}·${rho}·${formatEngineeringNumber(velocity, 2)}² / 2`,
          result: `${formatEngineeringNumber(deltaPKpa, 2)} kPa (${formatEngineeringNumber(headLossM, 2)} m)`,
        },
        {
          stage: "classify",
          title: "Regime Check",
          expression: `Re = ${formatEngineeringNumber(reynolds, 0)}`,
          result: classification.label,
        },
      ],
      warnings: norm.warnings,
      diagram: {
        kind: "globe-valve-loss",
        metrics: { velocity, deltaPKpa, headLossM, reynolds },
      },
    };
  },
};
