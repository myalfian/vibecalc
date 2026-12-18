import {
  buildErrorResult,
  makeOutputMetric,
  validateAndNormalizeInputs,
} from "../../helpers";
import type { CalculatorModule } from "../../types";
import { formatEngineeringNumber } from "../../units";

export const sprinklerHydraulicCalculator: CalculatorModule = {
  slug: "sprinkler-hydraulic",
  title: "Fire Sprinkler Hydraulic Basics",
  shortTitle: "Sprinkler Hydraulic",
  category: "mechanical",
  summary:
    "Calculate remote-area fire sprinkler water flow demand, single-head discharge (Q = K√P), and total system supply pressure.",
  formulaDisplay:
    "Q_head = K·√P   |   Q_total = Density · Area   |   P_total = P_remote + h_f + 0.098·H",
  standards: ["NFPA 13 Fire Sprinkler Hydraulics", "FM Global / EN 12845"],
  assumptions: [
    "Uniform design application density over the hydraulically most remote area.",
    "Static elevation head conversion: 1 m vertical rise = 0.0981 bar (1.42 psi).",
  ],
  constants: [
    { symbol: "γ_w", name: "Water Elevation Gradient", value: "0.0981 bar/m (0.433 psi/ft)" },
  ],
  keywords: ["sprinkler", "nfpa 13", "fire protection", "hydraulic", "k-factor", "pressure"],
  fields: [
    {
      key: "designDensity",
      label: "Design Density",
      symbol: "d",
      siUnit: "mm/min",
      imperialUnit: "mm/min",
      defaultSi: 5.0,
      min: 2.0,
      max: 25,
      step: 0.5,
      unitDimension: "none",
      allowZero: false,
    },
    {
      key: "designArea",
      label: "Remote Design Area",
      symbol: "A",
      siUnit: "m²",
      imperialUnit: "ft²",
      defaultSi: 300,
      min: 50,
      max: 1000,
      step: 10,
      unitDimension: "area_m2_ft2",
      allowZero: false,
    },
    {
      key: "kFactor",
      label: "Sprinkler K-Factor (Metric)",
      symbol: "K",
      siUnit: "L/min/√bar",
      imperialUnit: "L/min/√bar",
      defaultSi: 80,
      min: 40,
      max: 360,
      step: 5,
      unitDimension: "none",
      allowZero: false,
    },
    {
      key: "remotePressure",
      label: "Remote Head Min Pressure",
      symbol: "P_rem",
      siUnit: "bar",
      imperialUnit: "psi",
      defaultSi: 1.5,
      min: 0.5,
      max: 10,
      step: 0.1,
      unitDimension: "pressure_bar_psi",
      allowZero: false,
    },
    {
      key: "frictionLoss",
      label: "Pipe Friction Loss (h_f)",
      symbol: "h_f",
      siUnit: "bar",
      imperialUnit: "psi",
      defaultSi: 0.8,
      min: 0,
      max: 10,
      step: 0.1,
      unitDimension: "pressure_bar_psi",
      allowZero: true,
    },
    {
      key: "elevation",
      label: "Elevation Rise (H)",
      symbol: "H",
      siUnit: "m",
      imperialUnit: "ft",
      defaultSi: 6.0,
      min: 0,
      max: 150,
      step: 1,
      unitDimension: "length_m_ft",
      allowZero: true,
    },
  ],
  presets: [
    {
      label: "Light Hazard (5 mm/min, 300 m², K=80)",
      description: "P_rem=1.5 bar, hf=0.8 bar, H=6 m → 1,500 L/min @ 2.89 bar",
      valuesSi: {
        designDensity: 5.0,
        designArea: 300,
        kFactor: 80,
        remotePressure: 1.5,
        frictionLoss: 0.8,
        elevation: 6.0,
      },
    },
    {
      label: "Ordinary Hazard Group 2 (10 mm/min, 216 m²)",
      description: "Higher hazard density + 15 m riser elevation",
      valuesSi: {
        designDensity: 10.0,
        designArea: 216,
        kFactor: 115,
        remotePressure: 1.2,
        frictionLoss: 1.4,
        elevation: 15.0,
      },
    },
  ],
  compute(inputs, unitSystem) {
    const norm = validateAndNormalizeInputs(this.fields, inputs, unitSystem);
    if (!norm.ok) {
      return buildErrorResult(norm.errors, norm.siInputs, "sprinkler-hydraulic");
    }

    const density = norm.siInputs["designDensity"] ?? 5.0;
    const area = norm.siInputs["designArea"] ?? 300;
    const K = norm.siInputs["kFactor"] ?? 80;
    const pRem = norm.siInputs["remotePressure"] ?? 1.5;
    const hf = norm.siInputs["frictionLoss"] ?? 0.8;
    const H = norm.siInputs["elevation"] ?? 6.0;

    const totalFlowLpm = density * area; // 1 mm/min * 1 m2 = 1 L/min
    const headFlowLpm = K * Math.sqrt(pRem);
    const elevBar = 0.0981 * H;
    const totalPressureBar = pRem + hf + elevBar;

    const classification =
      totalPressureBar > 8.0
        ? {
            label: "High-Pressure Fire Pump Required (> 8 bar)",
            detail: "Verify pipe schedule, flange ratings, and pressure-reducing valves.",
            tone: "amber" as const,
          }
        : {
            label: "Standard Sprinkler System Demand",
            detail: `Requires ${formatEngineeringNumber(totalFlowLpm, 0)} L/min at ${formatEngineeringNumber(totalPressureBar, 2)} bar.`,
            tone: "emerald" as const,
          };

    return {
      status: norm.warnings.length > 0 ? "warning" : "ok",
      classification,
      outputs: [
        makeOutputMetric({
          key: "totalFlow",
          label: "Total Design Flow (Q_total)",
          siValue: totalFlowLpm,
          siUnit: "L/min",
          imperialUnit: "gpm",
          dimension: "flow_lpm_gpm",
          unitSystem,
          decimals: 0,
          isPrimary: true,
          status: "good",
        }),
        makeOutputMetric({
          key: "totalPressure",
          label: "Total Supply Pressure (P_total)",
          siValue: totalPressureBar,
          siUnit: "bar",
          imperialUnit: "psi",
          dimension: "pressure_bar_psi",
          unitSystem,
          decimals: 2,
        }),
        makeOutputMetric({
          key: "headFlow",
          label: "Single Head Flow (Q = K√P)",
          siValue: headFlowLpm,
          siUnit: "L/min",
          imperialUnit: "gpm",
          dimension: "flow_lpm_gpm",
          unitSystem,
          decimals: 1,
        }),
        makeOutputMetric({
          key: "elevLoss",
          label: "Static Elevation Pressure",
          siValue: elevBar,
          siUnit: "bar",
          imperialUnit: "psi",
          dimension: "pressure_bar_psi",
          unitSystem,
          decimals: 2,
        }),
      ],
      normalizedInputsSi: norm.siInputs,
      formulaSteps: [
        {
          stage: "validate",
          title: "Hazard & Remote Area",
          expression: `d=${density} mm/min, A=${formatEngineeringNumber(area, 0)} m², K=${K}`,
          result: "Valid",
        },
        {
          stage: "normalize",
          title: "Elevation Head",
          expression: `ΔP_elev = 0.0981 × ${formatEngineeringNumber(H, 1)} m`,
          result: `${formatEngineeringNumber(elevBar, 2)} bar`,
        },
        {
          stage: "compute",
          title: "Flow & Total Demand",
          expression: `Q=${formatEngineeringNumber(totalFlowLpm, 0)} L/min | P=${pRem}+${hf}+${formatEngineeringNumber(elevBar, 2)}`,
          result: `${formatEngineeringNumber(totalPressureBar, 2)} bar`,
        },
        {
          stage: "classify",
          title: "Supply Profile",
          expression: `P_total = ${formatEngineeringNumber(totalPressureBar, 2)} bar`,
          result: classification.label,
        },
      ],
      warnings: norm.warnings,
      diagram: {
        kind: "sprinkler-hydraulic",
        metrics: { totalFlowLpm, totalPressureBar, headFlowLpm },
      },
    };
  },
};
