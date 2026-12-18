import {
  buildErrorResult,
  makeOutputMetric,
  validateAndNormalizeInputs,
} from "../../helpers";
import type { CalculatorModule } from "../../types";
import { formatEngineeringNumber } from "../../units";

export const bearingCapacityCalculator: CalculatorModule = {
  slug: "bearing-capacity",
  title: "Shallow Foundation Bearing Capacity",
  shortTitle: "Bearing Capacity",
  category: "civil",
  summary:
    "Calculate Terzaghi ultimate and allowable soil bearing capacity for a continuous strip footing.",
  formulaDisplay: "q_u = c·N_c + γ·D_f·N_q + 0.5·γ·B·N_γ   |   q_allow = q_u / FS",
  standards: ["Terzaghi (1943)", "Eurocode 7 (EN 1997-1) / ASCE 7"],
  assumptions: [
    "General shear failure in homogeneous, isotropic soil under a continuous strip footing.",
    "Water table is located well below the failure zone (> B below footing base).",
    "Standard Terzaghi bearing capacity factors (Nq, Nc, Nγ) computed from friction angle φ.",
  ],
  constants: [
    { symbol: "FS", name: "Typical Geotechnical Factor", value: "3.0 (allowable stress)" },
  ],
  keywords: ["bearing capacity", "terzaghi", "foundation", "footing", "geotechnical", "soil"],
  fields: [
    {
      key: "width",
      label: "Footing Width",
      symbol: "B",
      siUnit: "m",
      imperialUnit: "ft",
      defaultSi: 1.5,
      min: 0.3,
      max: 20,
      step: 0.1,
      unitDimension: "length_m_ft",
      allowZero: false,
    },
    {
      key: "depth",
      label: "Embedment Depth",
      symbol: "D_f",
      siUnit: "m",
      imperialUnit: "ft",
      defaultSi: 1.2,
      min: 0,
      max: 15,
      step: 0.1,
      unitDimension: "length_m_ft",
      allowZero: true,
    },
    {
      key: "unitWeight",
      label: "Soil Unit Weight",
      symbol: "γ",
      siUnit: "kN/m³",
      imperialUnit: "lb/ft³",
      defaultSi: 18.5,
      min: 10,
      max: 26,
      step: 0.5,
      unitDimension: "unit_weight_knm3_lbft3",
      allowZero: false,
    },
    {
      key: "cohesion",
      label: "Soil Cohesion",
      symbol: "c",
      siUnit: "kPa",
      imperialUnit: "psi",
      defaultSi: 15,
      min: 0,
      max: 500,
      step: 5,
      unitDimension: "pressure_kpa_psi",
      allowZero: true,
    },
    {
      key: "frictionAngle",
      label: "Friction Angle",
      symbol: "φ",
      siUnit: "°",
      imperialUnit: "°",
      defaultSi: 30,
      min: 0,
      max: 45,
      step: 1,
      unitDimension: "none",
      allowZero: true,
    },
    {
      key: "safetyFactor",
      label: "Factor of Safety",
      symbol: "FS",
      siUnit: "×",
      imperialUnit: "×",
      defaultSi: 3.0,
      min: 1.5,
      max: 6.0,
      step: 0.25,
      unitDimension: "none",
      allowZero: false,
    },
  ],
  presets: [
    {
      label: "Medium Dense Sand-Clay (φ=30°, c=15 kPa)",
      description: "1.5m strip footing at 1.2m depth, FS=3.0",
      valuesSi: {
        width: 1.5,
        depth: 1.2,
        unitWeight: 18.5,
        cohesion: 15,
        frictionAngle: 30,
        safetyFactor: 3.0,
      },
    },
    {
      label: "Saturated Soft Clay (φ=0°, c=35 kPa)",
      description: "Undrained clay check (Nq=1, Nc=5.7, Nγ=0)",
      valuesSi: {
        width: 2.0,
        depth: 1.0,
        unitWeight: 17.5,
        cohesion: 35,
        frictionAngle: 0,
        safetyFactor: 3.0,
      },
    },
  ],
  compute(inputs, unitSystem) {
    const norm = validateAndNormalizeInputs(this.fields, inputs, unitSystem);
    const phiRaw = inputs["frictionAngle"];
    if (phiRaw !== undefined && phiRaw > 48) {
      norm.ok = false;
      norm.errors.push("Friction Angle φ must be ≤ 48° for Terzaghi general shear.");
    }
    if (!norm.ok) {
      return buildErrorResult(norm.errors, norm.siInputs, "bearing-capacity");
    }

    const B = norm.siInputs["width"] ?? 1.5;
    const Df = norm.siInputs["depth"] ?? 1.2;
    const gamma = norm.siInputs["unitWeight"] ?? 18.5;
    const c = norm.siInputs["cohesion"] ?? 15;
    const phiDeg = norm.siInputs["frictionAngle"] ?? 30;
    const fs = norm.siInputs["safetyFactor"] ?? 3.0;

    // Terzaghi bearing capacity factors
    let Nq: number;
    let Nc: number;
    let Ngamma: number;

    if (phiDeg === 0) {
      Nq = 1.0;
      Nc = 5.7;
      Ngamma = 0.0;
    } else {
      const phiRad = (phiDeg * Math.PI) / 180;
      const a = Math.exp((0.75 * Math.PI - phiRad / 2) * Math.tan(phiRad));
      Nq = (a * a) / (2 * Math.pow(Math.cos(Math.PI / 4 + phiRad / 2), 2));
      Nc = (Nq - 1) / Math.tan(phiRad);
      // Kumbhojkar / Coduto accurate polynomial approximation for Terzaghi N_gamma
      const kpGamma =
        8 * Math.pow(Math.tan(phiRad), 2) +
        (Nq - 1) * Math.tan(1.4 * phiRad);
      Ngamma = 0.5 * kpGamma;
    }

    const qUlt = c * Nc + gamma * Df * Nq + 0.5 * gamma * B * Ngamma;
    const qAllow = qUlt / fs;

    let classification: {
      label: string;
      detail: string;
      tone: "emerald" | "cyan" | "amber" | "rose";
    };
    if (qAllow < 100) {
      classification = {
        label: "Low Bearing Capacity (< 100 kPa)",
        detail: "Soft/loose strata; consider wider strip, mat foundation, or soil improvement.",
        tone: "amber",
      };
    } else if (qAllow <= 300) {
      classification = {
        label: "Standard Shallow Footing (100–300 kPa)",
        detail: "Typical competent soil for low-to-mid-rise shallow foundations; verify settlement.",
        tone: "emerald",
      };
    } else {
      classification = {
        label: "High Capacity Strata (> 300 kPa)",
        detail: "Dense granular/stiff soil; structural concrete punching shear often governs.",
        tone: "cyan",
      };
    }

    return {
      status: qAllow < 100 || norm.warnings.length > 0 ? "warning" : "ok",
      classification,
      outputs: [
        makeOutputMetric({
          key: "qAllow",
          label: "Allowable Bearing Capacity (q_allow)",
          siValue: qAllow,
          siUnit: "kPa",
          imperialUnit: "psi",
          dimension: "pressure_kpa_psi",
          unitSystem,
          decimals: 1,
          isPrimary: true,
          status: qAllow < 100 ? "warning" : "good",
        }),
        makeOutputMetric({
          key: "qUlt",
          label: "Ultimate Bearing Capacity (q_u)",
          siValue: qUlt,
          siUnit: "kPa",
          imperialUnit: "psi",
          dimension: "pressure_kpa_psi",
          unitSystem,
          decimals: 1,
        }),
        makeOutputMetric({
          key: "factors",
          label: "Terzaghi Factors (Nc / Nq)",
          siValue: Nc,
          siUnit: `(${formatEngineeringNumber(Nq, 1)} Nq)`,
          imperialUnit: `(${formatEngineeringNumber(Nq, 1)} Nq)`,
          dimension: "none",
          unitSystem,
          decimals: 1,
        }),
        makeOutputMetric({
          key: "nGamma",
          label: "Self-Weight Factor (Nγ)",
          siValue: Ngamma,
          siUnit: "—",
          imperialUnit: "—",
          dimension: "none",
          unitSystem,
          decimals: 1,
        }),
      ],
      normalizedInputsSi: norm.siInputs,
      formulaSteps: [
        {
          stage: "validate",
          title: "Input Validation",
          expression: `B=${formatEngineeringNumber(B, 2)}m, Df=${formatEngineeringNumber(Df, 2)}m, φ=${phiDeg}°`,
          result: "Valid",
        },
        {
          stage: "normalize",
          title: "Terzaghi Factors",
          expression: `Nc=${formatEngineeringNumber(Nc, 1)}, Nq=${formatEngineeringNumber(Nq, 1)}, Nγ=${formatEngineeringNumber(Ngamma, 1)}`,
          result: `γ = ${formatEngineeringNumber(gamma, 1)} kN/m³`,
        },
        {
          stage: "compute",
          title: "Ultimate & Allowable Stress",
          expression: `q_u = ${formatEngineeringNumber(qUlt, 1)} kPa, q_allow = q_u / ${fs}`,
          result: `${formatEngineeringNumber(qAllow, 1)} kPa`,
        },
        {
          stage: "classify",
          title: "Geotechnical Class",
          expression: `q_allow = ${formatEngineeringNumber(qAllow, 1)} kPa`,
          result: classification.label,
        },
      ],
      warnings: norm.warnings,
      diagram: {
        kind: "bearing-capacity",
        metrics: {
          width: B,
          depth: Df,
          qAllow,
          qUlt,
        },
      },
    };
  },
};
