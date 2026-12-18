import {
  buildErrorResult,
  makeOutputMetric,
  validateAndNormalizeInputs,
} from "../../helpers";
import type { CalculatorModule } from "../../types";
import { formatEngineeringNumber } from "../../units";

export const hvacDeltaTCalculator: CalculatorModule = {
  slug: "hvac-delta-t",
  title: "HVAC Delta T (Return vs Supply Air)",
  shortTitle: "HVAC Delta T",
  category: "mechanical",
  summary:
    "Evaluate air-conditioning coil cooling split ΔT = T_return − T_supply as a quick HVAC health check.",
  formulaDisplay: "ΔT = T_return − T_supply",
  standards: ["ASHRAE Commissioning", "HVAC Cooling Split Diagnostic"],
  assumptions: [
    "Measured after 10–15 minutes of stabilized compressor/chilled-water coil operation.",
    "Typical healthy DX/chilled-water cooling split is 8–11 K (14–20 °F), depending on humidity.",
  ],
  constants: [
    { symbol: "ΔT_nom", name: "Healthy Cooling Split", value: "8 – 11 K (14 – 20 °F)" },
  ],
  keywords: ["delta t", "hvac", "return air", "supply air", "cooling split", "coil"],
  fields: [
    {
      key: "returnAirTemp",
      label: "Return Air Temperature",
      symbol: "T_ret",
      siUnit: "°C",
      imperialUnit: "°F",
      defaultSi: 24,
      min: 10,
      max: 50,
      step: 0.5,
      unitDimension: "temp_c_f",
      allowZero: true,
      allowNegative: false,
    },
    {
      key: "supplyAirTemp",
      label: "Supply Air Temperature",
      symbol: "T_sup",
      siUnit: "°C",
      imperialUnit: "°F",
      defaultSi: 13,
      min: 0,
      max: 40,
      step: 0.5,
      unitDimension: "temp_c_f",
      allowZero: true,
      allowNegative: false,
    },
  ],
  presets: [
    {
      label: "Healthy DX Cooling Split (24°C → 13°C)",
      description: "ΔT = 11 K (≈ 20 °F)",
      valuesSi: { returnAirTemp: 24, supplyAirTemp: 13 },
    },
    {
      label: "Low Split / High Airflow (24°C → 18°C)",
      description: "ΔT = 6 K — possible low capacity or excess CFM",
      valuesSi: { returnAirTemp: 24, supplyAirTemp: 18 },
    },
  ],
  compute(inputs, unitSystem) {
    const norm = validateAndNormalizeInputs(this.fields, inputs, unitSystem);
    if (!norm.ok) {
      return buildErrorResult(norm.errors, norm.siInputs, "hvac-delta-t");
    }

    const tRet = norm.siInputs["returnAirTemp"] ?? 24;
    const tSup = norm.siInputs["supplyAirTemp"] ?? 13;
    const deltaT = tRet - tSup;

    if (deltaT <= 0) {
      norm.warnings.push("Supply air is not cooler than return air (cooling mode inactive or heating mode).");
    }

    const classification =
      deltaT <= 0
        ? {
            label: "No Cooling Split (ΔT ≤ 0 K)",
            detail: "Supply air temperature ≥ return air; check compressor/chilled-water valve.",
            tone: "rose" as const,
          }
        : deltaT < 8
          ? {
              label: "Low Delta T (< 8 K)",
              detail: "May indicate excess blower airflow, low refrigerant charge, or low coil capacity.",
              tone: "amber" as const,
            }
          : deltaT <= 12
            ? {
                label: "Optimal Cooling Split (8–12 K)",
                detail: "Normal stabilized cooling performance across indoor coil.",
                tone: "emerald" as const,
              }
            : {
                label: "High Delta T (> 12 K)",
                detail: "Low airflow across coil (check dirty filter, closed dampers, or blower speed).",
                tone: "amber" as const,
              };

    return {
      status: deltaT < 8 || deltaT > 12 || norm.warnings.length > 0 ? "warning" : "ok",
      classification,
      outputs: [
        makeOutputMetric({
          key: "deltaT",
          label: "Temperature Split (ΔT)",
          siValue: deltaT,
          siUnit: "K",
          imperialUnit: "°F",
          dimension: "temp_diff_c_f",
          unitSystem,
          decimals: 1,
          isPrimary: true,
          status: deltaT >= 8 && deltaT <= 12 ? "good" : "warning",
        }),
      ],
      normalizedInputsSi: norm.siInputs,
      formulaSteps: [
        {
          stage: "validate",
          title: "Air Temperatures",
          expression: `T_ret = ${formatEngineeringNumber(tRet, 1)} °C, T_sup = ${formatEngineeringNumber(tSup, 1)} °C`,
          result: "Valid",
        },
        {
          stage: "normalize",
          title: "SI Celsius Reference",
          expression: "Normalized to °C / K",
          result: `${formatEngineeringNumber(tRet, 1)} °C − ${formatEngineeringNumber(tSup, 1)} °C`,
        },
        {
          stage: "compute",
          title: "Cooling Split",
          expression: `ΔT = ${formatEngineeringNumber(tRet, 1)} − ${formatEngineeringNumber(tSup, 1)}`,
          result: `${formatEngineeringNumber(deltaT, 1)} K`,
        },
        {
          stage: "classify",
          title: "HVAC Health Check",
          expression: `ΔT = ${formatEngineeringNumber(deltaT, 1)} K`,
          result: classification.label,
        },
      ],
      warnings: norm.warnings,
      diagram: {
        kind: "hvac-delta-t",
        metrics: { tRet, tSup, deltaT },
      },
    };
  },
};
