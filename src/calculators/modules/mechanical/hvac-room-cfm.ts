import {
  buildErrorResult,
  makeOutputMetric,
  validateAndNormalizeInputs,
} from "../../helpers";
import type { CalculatorModule } from "../../types";
import { formatEngineeringNumber } from "../../units";

export const hvacRoomCfmCalculator: CalculatorModule = {
  slug: "hvac-room-cfm",
  title: "HVAC Room Required Airflow (CFM / m³/h)",
  shortTitle: "HVAC Room CFM",
  category: "mechanical",
  summary:
    "Determine required supply airflow by comparing Air Changes per Hour (ACH) and Sensible Cooling Load (BTU/hr / kW).",
  formulaDisplay:
    "CFM_ACH = (V_ft3 · ACH) / 60   |   CFM_load = Q_sens / (1.08 · ΔT_°F)",
  standards: ["ASHRAE 62.1 / Fundamentals", "MEP Room Airflow Selection"],
  assumptions: [
    "Design supply airflow is governed by the maximum of ACH ventilation requirement and sensible cooling requirement.",
    "Standard air density factor 1.08 BTU/(hr·CFM·°F) at sea level; 1 kW = 3,412.14 BTU/hr.",
  ],
  constants: [
    { symbol: "C_air", name: "Sensible Air Constant", value: "1.08 BTU/(hr·CFM·°F)" },
  ],
  keywords: ["hvac", "cfm", "airflow", "ach", "sensible load", "cooling", "m3/h"],
  fields: [
    {
      key: "roomLength",
      label: "Room Length",
      symbol: "L",
      siUnit: "m",
      imperialUnit: "ft",
      defaultSi: 6.0,
      min: 1,
      max: 100,
      step: 0.5,
      unitDimension: "length_m_ft",
      allowZero: false,
    },
    {
      key: "roomWidth",
      label: "Room Width",
      symbol: "W",
      siUnit: "m",
      imperialUnit: "ft",
      defaultSi: 5.0,
      min: 1,
      max: 100,
      step: 0.5,
      unitDimension: "length_m_ft",
      allowZero: false,
    },
    {
      key: "roomHeight",
      label: "Ceiling Height",
      symbol: "H",
      siUnit: "m",
      imperialUnit: "ft",
      defaultSi: 3.0,
      min: 1.8,
      max: 20,
      step: 0.2,
      unitDimension: "length_m_ft",
      allowZero: false,
    },
    {
      key: "ach",
      label: "Air Changes per Hour",
      symbol: "ACH",
      siUnit: "1/h",
      imperialUnit: "1/h",
      defaultSi: 6,
      min: 1,
      max: 60,
      step: 1,
      unitDimension: "none",
      allowZero: false,
    },
    {
      key: "sensibleLoadKw",
      label: "Sensible Cooling Load",
      symbol: "Q_s",
      siUnit: "kW",
      imperialUnit: "kW",
      defaultSi: 2.5,
      min: 0.1,
      max: 500,
      step: 0.5,
      unitDimension: "power_kw",
      allowZero: false,
    },
    {
      key: "deltaT",
      label: "Supply-to-Room ΔT",
      symbol: "ΔT",
      siUnit: "K",
      imperialUnit: "°F",
      defaultSi: 11.1,
      min: 2,
      max: 25,
      step: 0.5,
      unitDimension: "temp_diff_c_f",
      allowZero: false,
    },
  ],
  presets: [
    {
      label: "Conference Room (6×5×3 m, 6 ACH, 2.5 kW)",
      description: "ΔT = 11.1 K (20 °F) → ~395 CFM load-governed",
      valuesSi: {
        roomLength: 6,
        roomWidth: 5,
        roomHeight: 3,
        ach: 6,
        sensibleLoadKw: 2.5,
        deltaT: 11.1,
      },
    },
    {
      label: "High-Ventilation Lab (8×6×3.2 m, 12 ACH)",
      description: "ACH-governed clean/lab airflow",
      valuesSi: {
        roomLength: 8,
        roomWidth: 6,
        roomHeight: 3.2,
        ach: 12,
        sensibleLoadKw: 3.0,
        deltaT: 10,
      },
    },
  ],
  compute(inputs, unitSystem) {
    const norm = validateAndNormalizeInputs(this.fields, inputs, unitSystem);
    if (!norm.ok) {
      return buildErrorResult(norm.errors, norm.siInputs, "hvac-room-cfm");
    }

    const L = norm.siInputs["roomLength"] ?? 6;
    const W = norm.siInputs["roomWidth"] ?? 5;
    const H = norm.siInputs["roomHeight"] ?? 3;
    const ach = norm.siInputs["ach"] ?? 6;
    const qKw = norm.siInputs["sensibleLoadKw"] ?? 2.5;
    const dtK = norm.siInputs["deltaT"] ?? 11.1;

    const volM3 = L * W * H;
    const m3hAch = volM3 * ach;
    const cfmAch = m3hAch * 0.58857777;

    const btuHr = qKw * 3412.1416;
    const dtF = dtK * 1.8;
    const cfmLoad = btuHr / (1.08 * dtF);
    const m3hLoad = cfmLoad / 0.58857777;

    const governingM3h = Math.max(m3hAch, m3hLoad);
    const governingCfm = Math.max(cfmAch, cfmLoad);
    const achGoverned = m3hAch >= m3hLoad;

    const classification = achGoverned
      ? {
          label: "ACH-Governed Airflow",
          detail: `Ventilation (${formatEngineeringNumber(cfmAch, 0)} CFM) exceeds cooling load (${formatEngineeringNumber(cfmLoad, 0)} CFM).`,
          tone: "cyan" as const,
        }
      : {
          label: "Cooling-Load Governed Airflow",
          detail: `Sensible cooling (${formatEngineeringNumber(cfmLoad, 0)} CFM) exceeds ACH (${formatEngineeringNumber(cfmAch, 0)} CFM).`,
          tone: "emerald" as const,
        };

    return {
      status: norm.warnings.length > 0 ? "warning" : "ok",
      classification,
      outputs: [
        makeOutputMetric({
          key: "designAirflow",
          label: "Selected Supply Airflow",
          siValue: governingM3h,
          siUnit: "m³/h",
          imperialUnit: "CFM",
          dimension: "flow_m3h_cfm",
          unitSystem,
          decimals: 0,
          isPrimary: true,
          status: "good",
        }),
        makeOutputMetric({
          key: "achAirflow",
          label: "ACH Airflow Requirement",
          siValue: m3hAch,
          siUnit: "m³/h",
          imperialUnit: "CFM",
          dimension: "flow_m3h_cfm",
          unitSystem,
          decimals: 0,
        }),
        makeOutputMetric({
          key: "loadAirflow",
          label: "Sensible Load Airflow",
          siValue: m3hLoad,
          siUnit: "m³/h",
          imperialUnit: "CFM",
          dimension: "flow_m3h_cfm",
          unitSystem,
          decimals: 0,
        }),
      ],
      normalizedInputsSi: norm.siInputs,
      formulaSteps: [
        {
          stage: "validate",
          title: "Room Volume",
          expression: `V = ${formatEngineeringNumber(L, 1)}×${formatEngineeringNumber(W, 1)}×${formatEngineeringNumber(H, 1)}`,
          result: `${formatEngineeringNumber(volM3, 1)} m³`,
        },
        {
          stage: "normalize",
          title: "ACH Method",
          expression: `${formatEngineeringNumber(volM3, 1)} m³ × ${ach} ACH`,
          result: `${formatEngineeringNumber(m3hAch, 0)} m³/h (${formatEngineeringNumber(cfmAch, 0)} CFM)`,
        },
        {
          stage: "compute",
          title: "Sensible Load Method",
          expression: `${formatEngineeringNumber(btuHr, 0)} BTU/hr / (1.08 × ${formatEngineeringNumber(dtF, 1)}°F)`,
          result: `${formatEngineeringNumber(m3hLoad, 0)} m³/h (${formatEngineeringNumber(cfmLoad, 0)} CFM)`,
        },
        {
          stage: "classify",
          title: "Governing Selection",
          expression: `max(${formatEngineeringNumber(cfmAch, 0)}, ${formatEngineeringNumber(cfmLoad, 0)})`,
          result: `${formatEngineeringNumber(governingCfm, 0)} CFM`,
        },
      ],
      warnings: norm.warnings,
      diagram: {
        kind: "hvac-room-cfm",
        metrics: { cfmAch, cfmLoad, governingCfm },
      },
    };
  },
};
