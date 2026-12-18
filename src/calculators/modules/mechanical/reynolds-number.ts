import {
  buildErrorResult,
  makeOutputMetric,
  validateAndNormalizeInputs,
} from "../../helpers";
import type { CalculatorModule } from "../../types";
import { formatEngineeringNumber } from "../../units";

export const reynoldsNumberCalculator: CalculatorModule = {
  slug: "reynolds-number",
  title: "Reynolds Number & Flow Regime",
  shortTitle: "Reynolds Number",
  category: "mechanical",
  summary:
    "Determine dimensionless Reynolds number and classify internal pipe flow as laminar, transitional, or turbulent.",
  formulaDisplay: "Re = (ρ · v · D) / μ",
  standards: ["ASME MFC-3M", "ISO 5167-1"],
  assumptions: [
    "Fully developed, incompressible Newtonian fluid flow in a circular pipe.",
    "Characteristic length is the internal pipe diameter D.",
    "Critical transition bounds: Re < 2,300 (Laminar), 2,300–4,000 (Transitional), > 4,000 (Turbulent).",
  ],
  constants: [
    { symbol: "ρ_w", name: "Water Density (20°C)", value: "998.2 kg/m³" },
    { symbol: "μ_w", name: "Water Viscosity (20°C)", value: "0.001002 Pa·s (1.002 cP)" },
  ],
  keywords: ["reynolds", "laminar", "turbulent", "pipe", "fluid", "viscosity"],
  fields: [
    {
      key: "density",
      label: "Fluid Density",
      symbol: "ρ",
      siUnit: "kg/m³",
      imperialUnit: "lb/ft³",
      defaultSi: 998.2,
      min: 0.1,
      max: 20000,
      step: 1,
      unitDimension: "density_kgm3_lbft3",
      allowZero: false,
    },
    {
      key: "velocity",
      label: "Mean Flow Velocity",
      symbol: "v",
      siUnit: "m/s",
      imperialUnit: "ft/s",
      defaultSi: 1.8,
      min: 0,
      max: 100,
      step: 0.1,
      unitDimension: "velocity_ms_fts",
      allowZero: true,
    },
    {
      key: "diameter",
      label: "Pipe Inner Diameter",
      symbol: "D",
      siUnit: "mm",
      imperialUnit: "in",
      defaultSi: 50,
      min: 1,
      max: 5000,
      step: 1,
      unitDimension: "length_mm_in",
      allowZero: false,
    },
    {
      key: "viscosity",
      label: "Dynamic Viscosity",
      symbol: "μ",
      siUnit: "Pa·s",
      imperialUnit: "cP",
      defaultSi: 0.001002,
      min: 0.00001,
      max: 100,
      step: 0.0001,
      unitDimension: "viscosity_pas_cp",
      allowZero: false,
    },
  ],
  presets: [
    {
      label: "Water in DN50 Pipe (1.8 m/s)",
      description: "20°C water in 50 mm commercial pipe",
      valuesSi: { density: 998.2, velocity: 1.8, diameter: 50, viscosity: 0.001002 },
    },
    {
      label: "SAE 30 Oil (Laminar Check)",
      description: "Viscous hydraulic oil at 0.5 m/s in 25 mm tube",
      valuesSi: { density: 880, velocity: 0.5, diameter: 25, viscosity: 0.29 },
    },
    {
      label: "Air Duct Flow (5 m/s)",
      description: "Atmospheric air at 20°C in 200 mm duct",
      valuesSi: { density: 1.204, velocity: 5, diameter: 200, viscosity: 0.00001825 },
    },
  ],
  compute(inputs, unitSystem) {
    const norm = validateAndNormalizeInputs(this.fields, inputs, unitSystem);
    if (!norm.ok) {
      return buildErrorResult(norm.errors, norm.siInputs, "reynolds");
    }

    const rho = norm.siInputs["density"] ?? 998.2;
    const v = norm.siInputs["velocity"] ?? 0;
    const dMm = norm.siInputs["diameter"] ?? 50;
    const dM = dMm / 1000;
    const mu = norm.siInputs["viscosity"] ?? 0.001;

    const re = (rho * v * dM) / mu;
    const nu = mu / rho; // m^2/s

    let classification: {
      label: string;
      detail: string;
      tone: "emerald" | "cyan" | "amber" | "rose";
    };
    if (re < 2300) {
      classification = {
        label: "Laminar Flow (Re < 2,300)",
        detail: "Viscous forces dominate; Hagen-Poiseuille friction factor f = 64/Re applies.",
        tone: "emerald",
      };
    } else if (re <= 4000) {
      classification = {
        label: "Transitional Flow (2,300 ≤ Re ≤ 4,000)",
        detail: "Unstable intermittent eddies; avoid operating critical metering in this band.",
        tone: "amber",
      };
    } else {
      classification = {
        label: "Turbulent Flow (Re > 4,000)",
        detail: "Inertial forces dominate; use Colebrook-White / Moody chart for friction loss.",
        tone: "cyan",
      };
    }

    return {
      status: re >= 2300 && re <= 4000 ? "warning" : norm.warnings.length > 0 ? "warning" : "ok",
      classification,
      outputs: [
        makeOutputMetric({
          key: "reynolds",
          label: "Reynolds Number (Re)",
          siValue: re,
          siUnit: "—",
          imperialUnit: "—",
          dimension: "none",
          unitSystem,
          decimals: 0,
          isPrimary: true,
          status: re >= 2300 && re <= 4000 ? "warning" : "good",
        }),
        makeOutputMetric({
          key: "kinematicViscosity",
          label: "Kinematic Viscosity (ν)",
          siValue: nu,
          siUnit: "m²/s",
          imperialUnit: "m²/s",
          dimension: "none",
          unitSystem,
          decimals: 3,
        }),
        makeOutputMetric({
          key: "diameterMeters",
          label: "Hydraulic Diameter (D)",
          siValue: dM,
          siUnit: "m",
          imperialUnit: "ft",
          dimension: "length_m_ft",
          unitSystem,
          decimals: 4,
        }),
      ],
      normalizedInputsSi: norm.siInputs,
      formulaSteps: [
        {
          stage: "validate",
          title: "Input Validation",
          expression: `ρ=${formatEngineeringNumber(rho)}, D=${formatEngineeringNumber(dMm)} mm, μ=${formatEngineeringNumber(mu)}`,
          result: "Valid (D > 0, μ > 0)",
        },
        {
          stage: "normalize",
          title: "SI Normalization",
          expression: `D = ${formatEngineeringNumber(dMm)} mm → ${formatEngineeringNumber(dM, 4)} m`,
          result: `v = ${formatEngineeringNumber(v)} m/s`,
        },
        {
          stage: "compute",
          title: "Dimensionless Ratio",
          expression: `Re = (${formatEngineeringNumber(rho)} · ${formatEngineeringNumber(v)} · ${formatEngineeringNumber(dM, 4)}) / ${formatEngineeringNumber(mu)}`,
          result: `Re = ${formatEngineeringNumber(re, 0)}`,
        },
        {
          stage: "classify",
          title: "Flow Regime Classification",
          expression: `Re = ${formatEngineeringNumber(re, 0)} vs [2300, 4000]`,
          result: classification.label,
        },
      ],
      warnings: norm.warnings,
      diagram: {
        kind: "reynolds",
        metrics: {
          re,
        },
      },
    };
  },
};
