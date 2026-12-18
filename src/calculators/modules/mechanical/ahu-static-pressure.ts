import {
  buildErrorResult,
  makeOutputMetric,
  validateAndNormalizeInputs,
} from "../../helpers";
import type { CalculatorModule } from "../../types";
import { formatEngineeringNumber } from "../../units";

export const ahuStaticPressureCalculator: CalculatorModule = {
  slug: "ahu-static-pressure",
  title: "AHU External Static Pressure (ESP)",
  shortTitle: "AHU Static Pressure",
  category: "mechanical",
  summary:
    "Sum external return-side and supply-side duct, fitting, damper, and terminal diffuser pressure losses for AHU fan selection.",
  formulaDisplay: "ESP = Σ ΔP_external = ΔP_ret + ΔP_grille + ΔP_sup + ΔP_fit + ΔP_damp + ΔP_diff",
  standards: ["ASHRAE Duct Fitting / Fan System", "SMACNA HVAC Duct Design"],
  assumptions: [
    "Includes only external air-system pressure losses across AHU connections.",
    "Internal AHU losses (filters, cooling/heating coils, heat recovery) are excluded from ESP.",
    "1 in. w.g. = 249.09 Pa.",
  ],
  constants: [
    { symbol: "C_wg", name: "Water Gauge Conversion", value: "1 in. w.g. = 249.09 Pa" },
  ],
  keywords: ["ahu", "esp", "external static pressure", "hvac", "duct", "diffuser", "fan"],
  fields: [
    {
      key: "returnDuctLoss",
      label: "Return Duct Friction Loss",
      symbol: "ΔP_rd",
      siUnit: "Pa",
      imperialUnit: "in.wg",
      defaultSi: 20,
      min: 0,
      max: 2000,
      step: 5,
      unitDimension: "pressure_pa_inwg",
      allowZero: true,
    },
    {
      key: "returnGrilleLoss",
      label: "Return Grille Loss",
      symbol: "ΔP_rg",
      siUnit: "Pa",
      imperialUnit: "in.wg",
      defaultSi: 15,
      min: 0,
      max: 500,
      step: 5,
      unitDimension: "pressure_pa_inwg",
      allowZero: true,
    },
    {
      key: "supplyDuctLoss",
      label: "Supply Duct Friction Loss",
      symbol: "ΔP_sd",
      siUnit: "Pa",
      imperialUnit: "in.wg",
      defaultSi: 36,
      min: 0,
      max: 2000,
      step: 5,
      unitDimension: "pressure_pa_inwg",
      allowZero: true,
    },
    {
      key: "fittingsLoss",
      label: "Elbows / Fittings Loss",
      symbol: "ΔP_fit",
      siUnit: "Pa",
      imperialUnit: "in.wg",
      defaultSi: 40,
      min: 0,
      max: 2000,
      step: 5,
      unitDimension: "pressure_pa_inwg",
      allowZero: true,
    },
    {
      key: "damperLoss",
      label: "Volume Damper Loss",
      symbol: "ΔP_dmp",
      siUnit: "Pa",
      imperialUnit: "in.wg",
      defaultSi: 15,
      min: 0,
      max: 500,
      step: 5,
      unitDimension: "pressure_pa_inwg",
      allowZero: true,
    },
    {
      key: "diffuserLoss",
      label: "Supply Diffuser Loss",
      symbol: "ΔP_dif",
      siUnit: "Pa",
      imperialUnit: "in.wg",
      defaultSi: 25,
      min: 0,
      max: 500,
      step: 5,
      unitDimension: "pressure_pa_inwg",
      allowZero: true,
    },
  ],
  presets: [
    {
      label: "Two-Sided Duct Example (151 Pa)",
      description: "20+15 Pa return + 36+40+15+25 Pa supply",
      valuesSi: {
        returnDuctLoss: 20,
        returnGrilleLoss: 15,
        supplyDuctLoss: 36,
        fittingsLoss: 40,
        damperLoss: 15,
        diffuserLoss: 25,
      },
    },
    {
      label: "Long Commercial Index Run (380 Pa)",
      description: "Higher duct friction & VAV damper drop",
      valuesSi: {
        returnDuctLoss: 55,
        returnGrilleLoss: 25,
        supplyDuctLoss: 120,
        fittingsLoss: 95,
        damperLoss: 45,
        diffuserLoss: 40,
      },
    },
  ],
  compute(inputs, unitSystem) {
    const norm = validateAndNormalizeInputs(this.fields, inputs, unitSystem);
    if (!norm.ok) {
      return buildErrorResult(norm.errors, norm.siInputs, "ahu-static-pressure");
    }

    const rd = norm.siInputs["returnDuctLoss"] ?? 20;
    const rg = norm.siInputs["returnGrilleLoss"] ?? 15;
    const sd = norm.siInputs["supplyDuctLoss"] ?? 36;
    const fit = norm.siInputs["fittingsLoss"] ?? 40;
    const dmp = norm.siInputs["damperLoss"] ?? 15;
    const dif = norm.siInputs["diffuserLoss"] ?? 25;

    const returnTotal = rd + rg;
    const supplyTotal = sd + fit + dmp + dif;
    const totalEsp = returnTotal + supplyTotal;

    if (totalEsp <= 0) {
      return buildErrorResult(
        ["At least one external pressure loss component must be greater than zero."],
        norm.siInputs,
        "ahu-static-pressure"
      );
    }

    const classification =
      totalEsp <= 200
        ? {
            label: "Low-Pressure Ductwork (≤ 200 Pa)",
            detail: "Typical compact FCU / small AHU distribution.",
            tone: "emerald" as const,
          }
        : totalEsp <= 500
          ? {
              label: "Medium-Pressure Commercial AHU (200–500 Pa)",
              detail: "Standard commercial AHU index-run external static pressure.",
              tone: "cyan" as const,
            }
          : {
              label: "High-Resistance System (> 500 Pa)",
              detail: "Verify duct sizing and fitting K-factors to reduce fan brake power.",
              tone: "amber" as const,
            };

    return {
      status: totalEsp > 500 || norm.warnings.length > 0 ? "warning" : "ok",
      classification,
      outputs: [
        makeOutputMetric({
          key: "totalEsp",
          label: "Total External Static Pressure (ESP)",
          siValue: totalEsp,
          siUnit: "Pa",
          imperialUnit: "in. w.g.",
          dimension: "pressure_pa_inwg",
          unitSystem,
          decimals: unitSystem === "SI" ? 0 : 2,
          isPrimary: true,
          status: "good",
        }),
        makeOutputMetric({
          key: "returnTotal",
          label: "Return-Side Losses",
          siValue: returnTotal,
          siUnit: "Pa",
          imperialUnit: "in. w.g.",
          dimension: "pressure_pa_inwg",
          unitSystem,
          decimals: unitSystem === "SI" ? 0 : 2,
        }),
        makeOutputMetric({
          key: "supplyTotal",
          label: "Supply-Side Losses",
          siValue: supplyTotal,
          siUnit: "Pa",
          imperialUnit: "in. w.g.",
          dimension: "pressure_pa_inwg",
          unitSystem,
          decimals: unitSystem === "SI" ? 0 : 2,
        }),
      ],
      normalizedInputsSi: norm.siInputs,
      formulaSteps: [
        {
          stage: "validate",
          title: "Component Drops",
          expression: `Return=${formatEngineeringNumber(returnTotal, 0)} Pa, Supply=${formatEngineeringNumber(supplyTotal, 0)} Pa`,
          result: "Valid",
        },
        {
          stage: "normalize",
          title: "SI Pascal Sum",
          expression: `${rd}+${rg}+${sd}+${fit}+${dmp}+${dif} Pa`,
          result: `${formatEngineeringNumber(totalEsp, 0)} Pa`,
        },
        {
          stage: "compute",
          title: "Water Gauge Equivalent",
          expression: `${formatEngineeringNumber(totalEsp, 0)} / 249.09`,
          result: `${formatEngineeringNumber(totalEsp / 249.09, 2)} in. w.g.`,
        },
        {
          stage: "classify",
          title: "System Pressure Class",
          expression: `ESP = ${formatEngineeringNumber(totalEsp, 0)} Pa`,
          result: classification.label,
        },
      ],
      warnings: norm.warnings,
      diagram: {
        kind: "ahu-static-pressure",
        metrics: { returnTotal, supplyTotal, totalEsp },
      },
    };
  },
};
