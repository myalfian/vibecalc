import {
  buildErrorResult,
  makeOutputMetric,
  validateAndNormalizeInputs,
} from "../../helpers";
import type { CalculatorModule } from "../../types";
import { formatEngineeringNumber } from "../../units";

export const pumpHydraulicCalculator: CalculatorModule = {
  slug: "pump-hydraulic",
  title: "Pump Hydraulic & Shaft Power",
  shortTitle: "Pump Power",
  category: "mechanical",
  summary:
    "Size centrifugal or positive-displacement pump hydraulic power, brake horsepower, and differential pressure.",
  formulaDisplay: "P_hyd = ρ · g · Q · H   |   P_shaft = P_hyd / η",
  standards: ["HI 1.3 (Hydraulic Institute)", "ISO 9906"],
  assumptions: [
    "Incompressible liquid at steady-state operating point.",
    "Total Dynamic Head (H) includes static lift, friction, and velocity head.",
    "Motor nameplate sizing should add 10–15% margin above P_shaft.",
  ],
  constants: [
    { symbol: "g", name: "Standard Gravity", value: "9.80665 m/s²" },
  ],
  keywords: ["pump", "hydraulic", "head", "flow", "efficiency", "bkw", "bhp"],
  fields: [
    {
      key: "flow",
      label: "Volumetric Flow Rate",
      symbol: "Q",
      siUnit: "L/min",
      imperialUnit: "GPM",
      defaultSi: 300,
      min: 1,
      max: 100000,
      step: 10,
      unitDimension: "flow_lpm_gpm",
      allowZero: true,
    },
    {
      key: "head",
      label: "Total Dynamic Head",
      symbol: "H",
      siUnit: "m",
      imperialUnit: "ft",
      defaultSi: 32,
      min: 0.5,
      max: 1000,
      step: 1,
      unitDimension: "length_m_ft",
      allowZero: true,
    },
    {
      key: "density",
      label: "Fluid Density",
      symbol: "ρ",
      siUnit: "kg/m³",
      imperialUnit: "lb/ft³",
      defaultSi: 998.2,
      min: 500,
      max: 3000,
      step: 1,
      unitDimension: "density_kgm3_lbft3",
      allowZero: false,
    },
    {
      key: "efficiency",
      label: "Pump Efficiency",
      symbol: "η",
      siUnit: "%",
      imperialUnit: "%",
      defaultSi: 74,
      min: 10,
      max: 98,
      step: 1,
      unitDimension: "percent",
      allowZero: false,
    },
  ],
  presets: [
    {
      label: "Chilled Water Booster (300 L/min @ 32m)",
      description: "Standard commercial HVAC circulation pump",
      valuesSi: { flow: 300, head: 32, density: 998.2, efficiency: 74 },
    },
    {
      label: "Fire Jockey Pump (80 L/min @ 65m)",
      description: "High-head low-flow pressure maintenance",
      valuesSi: { flow: 80, head: 65, density: 998.2, efficiency: 58 },
    },
  ],
  compute(inputs, unitSystem) {
    const norm = validateAndNormalizeInputs(this.fields, inputs, unitSystem);
    const effRaw = inputs["efficiency"];
    if (effRaw !== undefined && effRaw > 100) {
      norm.ok = false;
      norm.errors.push("Pump Efficiency cannot exceed 100%.");
    }
    if (!norm.ok) {
      return buildErrorResult(norm.errors, norm.siInputs, "pump-hydraulic");
    }

    const Q_lpm = norm.siInputs["flow"] ?? 0;
    const Q_m3s = Q_lpm / 60000;
    const H = norm.siInputs["head"] ?? 0;
    const rho = norm.siInputs["density"] ?? 998.2;
    const eta = (norm.siInputs["efficiency"] ?? 75) / 100;
    const g = 9.80665;

    const pHydKw = (rho * g * Q_m3s * H) / 1000;
    const pShaftKw = pHydKw / eta;
    const deltaPKpa = (rho * g * H) / 1000;

    let classification: {
      label: string;
      detail: string;
      tone: "emerald" | "cyan" | "amber" | "rose";
    };
    if (eta >= 0.7) {
      classification = {
        label: "High BEP Efficiency (η ≥ 70%)",
        detail: "Operating near Best Efficiency Point; select next standard motor frame >= 1.15× P_shaft.",
        tone: "emerald",
      };
    } else if (eta >= 0.5) {
      classification = {
        label: "Moderate Efficiency (50–69%)",
        detail: "Acceptable for small or high-head pumps; check impeller trim or VFD speed.",
        tone: "cyan",
      };
    } else {
      classification = {
        label: "Low Efficiency (< 50%)",
        detail: "High energy loss & recirculation risk; verify pump curve selection.",
        tone: "amber",
      };
    }

    return {
      status: eta < 0.5 || norm.warnings.length > 0 ? "warning" : "ok",
      classification,
      outputs: [
        makeOutputMetric({
          key: "shaftPower",
          label: "Brake / Shaft Power (P_shaft)",
          siValue: pShaftKw,
          siUnit: "kW",
          imperialUnit: "hp",
          dimension: "power_kw_hp",
          unitSystem,
          decimals: 3,
          isPrimary: true,
          status: "good",
        }),
        makeOutputMetric({
          key: "hydraulicPower",
          label: "Hydraulic Power (P_hyd)",
          siValue: pHydKw,
          siUnit: "kW",
          imperialUnit: "hp",
          dimension: "power_kw_hp",
          unitSystem,
          decimals: 3,
        }),
        makeOutputMetric({
          key: "deltaP",
          label: "Differential Pressure (ΔP)",
          siValue: deltaPKpa,
          siUnit: "kPa",
          imperialUnit: "psi",
          dimension: "pressure_kpa_psi",
          unitSystem,
          decimals: 2,
        }),
      ],
      normalizedInputsSi: norm.siInputs,
      formulaSteps: [
        {
          stage: "validate",
          title: "Input Validation",
          expression: `Q=${formatEngineeringNumber(Q_lpm)} L/min, H=${formatEngineeringNumber(H)} m, η=${formatEngineeringNumber(eta * 100)}%`,
          result: "Valid",
        },
        {
          stage: "normalize",
          title: "Volumetric Flow Conversion",
          expression: `Q = ${formatEngineeringNumber(Q_lpm)} / 60,000`,
          result: `${formatEngineeringNumber(Q_m3s, 5)} m³/s`,
        },
        {
          stage: "compute",
          title: "Hydraulic & Brake Power",
          expression: `P_hyd = ρ·g·Q·H, P_shaft = P_hyd / ${eta.toFixed(2)}`,
          result: `P_hyd=${formatEngineeringNumber(pHydKw, 2)} kW, P_shaft=${formatEngineeringNumber(pShaftKw, 2)} kW`,
        },
        {
          stage: "classify",
          title: "BEP Efficiency Check",
          expression: `η = ${(eta * 100).toFixed(1)}%`,
          result: classification.label,
        },
      ],
      warnings: norm.warnings,
      diagram: {
        kind: "pump-hydraulic",
        metrics: {
          flowLpm: Q_lpm,
          headM: H,
          pHydKw,
          pShaftKw,
          etaPct: eta * 100,
        },
      },
    };
  },
};
