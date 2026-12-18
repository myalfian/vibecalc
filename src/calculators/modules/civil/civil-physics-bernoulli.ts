import {
  buildErrorResult,
  makeOutputMetric,
  validateAndNormalizeInputs,
} from "../../helpers";
import type { CalculatorModule } from "../../types";
import { formatEngineeringNumber } from "../../units";

export const civilPhysicsBernoulliCalculator: CalculatorModule = {
  slug: "civil-physics-bernoulli",
  title: "Civil Physics: Hydrostatic & Bernoulli",
  shortTitle: "Hydrostatic & Head",
  category: "civil",
  summary:
    "Compute hydrostatic pressure (P = ρgh), dynamic pressure, Torricelli jet velocity, and total Bernoulli elevation head.",
  formulaDisplay:
    "P = ρ·g·h   |   v = √(2·g·h)   |   H = P/(ρg) + v²/(2g) + z",
  standards: ["Civil Engineering Fluid Physics", "Bernoulli Energy Equation"],
  assumptions: [
    "Incompressible, steady, inviscid fluid flow along a streamline (g = 9.81 m/s²).",
    "Gauge hydrostatic pressure relative to free surface at depth h.",
  ],
  constants: [
    { symbol: "g", name: "Gravitational Acceleration", value: "9.81 m/s²" },
  ],
  keywords: ["bernoulli", "hydrostatic", "pressure", "head", "physics", "fluid", "civil"],
  fields: [
    {
      key: "fluidDensity",
      label: "Fluid Density",
      symbol: "ρ",
      siUnit: "kg/m³",
      imperialUnit: "lb/ft³",
      defaultSi: 1000,
      min: 500,
      max: 2000,
      step: 10,
      unitDimension: "density_kgm3_lbft3",
      allowZero: false,
    },
    {
      key: "depthH",
      label: "Fluid Depth / Pressure Head",
      symbol: "h",
      siUnit: "m",
      imperialUnit: "ft",
      defaultSi: 5.0,
      min: 0.1,
      max: 200,
      step: 0.5,
      unitDimension: "length_m_ft",
      allowZero: false,
    },
    {
      key: "velocity",
      label: "Stream Velocity",
      symbol: "v",
      siUnit: "m/s",
      imperialUnit: "ft/s",
      defaultSi: 2.5,
      min: 0,
      max: 50,
      step: 0.5,
      unitDimension: "velocity_ms_fts",
      allowZero: true,
    },
    {
      key: "elevationZ",
      label: "Datum Elevation",
      symbol: "z",
      siUnit: "m",
      imperialUnit: "ft",
      defaultSi: 3.0,
      min: 0,
      max: 500,
      step: 0.5,
      unitDimension: "length_m_ft",
      allowZero: true,
    },
  ],
  presets: [
    {
      label: "Water Tank (h = 5.0 m, v = 2.5 m/s)",
      description: "ρ = 1000 kg/m³, z = 3.0 m",
      valuesSi: { fluidDensity: 1000, depthH: 5.0, velocity: 2.5, elevationZ: 3.0 },
    },
    {
      label: "Deep Reservoir (h = 25 m, v = 4.0 m/s)",
      description: "High hydrostatic head check",
      valuesSi: { fluidDensity: 1000, depthH: 25, velocity: 4.0, elevationZ: 10 },
    },
  ],
  compute(inputs, unitSystem) {
    const norm = validateAndNormalizeInputs(this.fields, inputs, unitSystem);
    if (!norm.ok) {
      return buildErrorResult(norm.errors, norm.siInputs, "civil-physics-bernoulli");
    }

    const rho = norm.siInputs["fluidDensity"] ?? 1000;
    const h = norm.siInputs["depthH"] ?? 5.0;
    const v = norm.siInputs["velocity"] ?? 2.5;
    const z = norm.siInputs["elevationZ"] ?? 3.0;
    const g = 9.81;

    const pHydroKpa = (rho * g * h) / 1000;
    const pDynKpa = (0.5 * rho * v * v) / 1000;
    const vHead = (v * v) / (2 * g);
    const totalHead = h + vHead + z;
    const torricelliV = Math.sqrt(2 * g * h);

    const classification =
      pHydroKpa > 200
        ? {
            label: "High Hydrostatic Head (> 200 kPa)",
            detail: "Check structural wall thickness, gaskets, and thrust restraint.",
            tone: "amber" as const,
          }
        : {
            label: "Standard Gravity / Tank Head",
            detail: `Total Bernoulli energy head H = ${formatEngineeringNumber(totalHead, 2)} m.`,
            tone: "emerald" as const,
          };

    return {
      status: norm.warnings.length > 0 ? "warning" : "ok",
      classification,
      outputs: [
        makeOutputMetric({
          key: "hydrostaticPressure",
          label: "Hydrostatic Pressure (ρgh)",
          siValue: pHydroKpa,
          siUnit: "kPa",
          imperialUnit: "psi",
          dimension: "pressure_kpa_psi",
          unitSystem,
          decimals: 2,
          isPrimary: true,
          status: "good",
        }),
        makeOutputMetric({
          key: "totalHead",
          label: "Total Bernoulli Head (H)",
          siValue: totalHead,
          siUnit: "m",
          imperialUnit: "ft",
          dimension: "length_m_ft",
          unitSystem,
          decimals: 2,
        }),
        makeOutputMetric({
          key: "dynamicPressure",
          label: "Dynamic Pressure (½ρv²)",
          siValue: pDynKpa,
          siUnit: "kPa",
          imperialUnit: "psi",
          dimension: "pressure_kpa_psi",
          unitSystem,
          decimals: 2,
        }),
        makeOutputMetric({
          key: "torricelliVel",
          label: "Torricelli Efflux Velocity",
          siValue: torricelliV,
          siUnit: "m/s",
          imperialUnit: "ft/s",
          dimension: "velocity_ms_fts",
          unitSystem,
          decimals: 2,
        }),
      ],
      normalizedInputsSi: norm.siInputs,
      formulaSteps: [
        {
          stage: "validate",
          title: "Fluid & Elevation",
          expression: `ρ=${rho} kg/m³, h=${formatEngineeringNumber(h, 2)} m, v=${formatEngineeringNumber(v, 2)} m/s`,
          result: "Valid",
        },
        {
          stage: "normalize",
          title: "Hydrostatic & Dynamic",
          expression: `P_h = ρ·g·h, P_d = 0.5·ρ·v²`,
          result: `${formatEngineeringNumber(pHydroKpa, 2)} kPa | ${formatEngineeringNumber(pDynKpa, 2)} kPa`,
        },
        {
          stage: "compute",
          title: "Bernoulli Head & Efflux",
          expression: `H = ${formatEngineeringNumber(h, 2)} + ${formatEngineeringNumber(vHead, 2)} + ${formatEngineeringNumber(z, 2)}`,
          result: `H = ${formatEngineeringNumber(totalHead, 2)} m`,
        },
        {
          stage: "classify",
          title: "Pressure Regime",
          expression: `P_h = ${formatEngineeringNumber(pHydroKpa, 1)} kPa`,
          result: classification.label,
        },
      ],
      warnings: norm.warnings,
      diagram: {
        kind: "civil-physics-bernoulli",
        metrics: {
          h,
          totalHead,
          pHydroKpa,
          torricelliV,
        },
      },
    };
  },
};
