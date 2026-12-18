import {
  buildErrorResult,
  makeOutputMetric,
  validateAndNormalizeInputs,
} from "../../helpers";
import type { CalculatorModule } from "../../types";
import { formatEngineeringNumber } from "../../units";

export const threePhasePowerCalculator: CalculatorModule = {
  slug: "three-phase-power",
  title: "Three-Phase AC Power",
  shortTitle: "3Φ AC Power",
  category: "electrical",
  summary:
    "Compute real (kW), apparent (kVA), and reactive (kVAR) power for balanced three-phase loads.",
  formulaDisplay: "P = √3 · V_LL · I_L · cos(φ)   |   S = √3 · V_LL · I_L",
  standards: ["IEEE Std 1459", "IEC 60038"],
  assumptions: [
    "Balanced three-phase sinusoidal voltage and current waveforms.",
    "Line-to-line RMS voltage (V_LL) and line RMS current (I_L).",
    "Lagging inductive power factor assumed for positive reactive power.",
  ],
  constants: [
    { symbol: "√3", name: "Three-Phase Factor", value: "1.73205" },
  ],
  keywords: ["three phase", "3 phase", "kw", "kva", "kvar", "power factor", "motor"],
  fields: [
    {
      key: "voltageLL",
      label: "Line-to-Line Voltage",
      symbol: "V_LL",
      siUnit: "V",
      imperialUnit: "V",
      defaultSi: 400,
      min: 100,
      max: 35000,
      step: 10,
      unitDimension: "voltage",
      allowZero: true,
    },
    {
      key: "currentL",
      label: "Line Current",
      symbol: "I_L",
      siUnit: "A",
      imperialUnit: "A",
      defaultSi: 45,
      min: 0,
      max: 5000,
      step: 1,
      unitDimension: "current",
      allowZero: true,
    },
    {
      key: "powerFactor",
      label: "Power Factor",
      symbol: "cos φ",
      siUnit: "PF",
      imperialUnit: "PF",
      defaultSi: 0.88,
      min: 0.1,
      max: 1.0,
      step: 0.01,
      unitDimension: "none",
      allowZero: false,
      helpText: "Dimensionless ratio between 0.01 and 1.00.",
    },
  ],
  presets: [
    {
      label: "400V 45A Motor (PF 0.88)",
      description: "IEC industrial 3-phase induction motor",
      valuesSi: { voltageLL: 400, currentL: 45, powerFactor: 0.88 },
    },
    {
      label: "480V 100A Chiller (PF 0.92)",
      description: "North American commercial HVAC load",
      valuesSi: { voltageLL: 480, currentL: 100, powerFactor: 0.92 },
    },
    {
      label: "400V 60A Poor PF (0.72)",
      description: "Lightly loaded motor requiring capacitor bank",
      valuesSi: { voltageLL: 400, currentL: 60, powerFactor: 0.72 },
    },
  ],
  compute(inputs, unitSystem) {
    const norm = validateAndNormalizeInputs(this.fields, inputs, unitSystem);
    const pfRaw = inputs["powerFactor"];
    if (pfRaw !== undefined && pfRaw > 1) {
      norm.ok = false;
      norm.errors.push("Power Factor cannot exceed 1.0.");
    }
    if (!norm.ok) {
      return buildErrorResult(norm.errors, norm.siInputs, "three-phase");
    }

    const V = norm.siInputs["voltageLL"] ?? 0;
    const I = norm.siInputs["currentL"] ?? 0;
    const pf = norm.siInputs["powerFactor"] ?? 1;

    const S_kVA = (Math.sqrt(3) * V * I) / 1000;
    const P_kW = S_kVA * pf;
    const Q_kVAR = Math.sqrt(Math.max(0, S_kVA * S_kVA - P_kW * P_kW));
    const phiDeg = (Math.acos(Math.min(1, Math.max(-1, pf))) * 180) / Math.PI;

    let classification: {
      label: string;
      detail: string;
      tone: "emerald" | "cyan" | "amber" | "rose";
    };
    if (pf >= 0.95) {
      classification = {
        label: "High Efficiency PF (≥ 0.95)",
        detail: "Minimal reactive current; avoids utility power factor penalties.",
        tone: "emerald",
      };
    } else if (pf >= 0.85) {
      classification = {
        label: "Acceptable Industrial PF (0.85–0.94)",
        detail: "Typical induction load; monitor if utility tariff penalizes below 0.90.",
        tone: "cyan",
      };
    } else {
      classification = {
        label: "PF Correction Recommended (< 0.85)",
        detail: "High reactive demand (kVAR); consider capacitor bank sizing.",
        tone: "amber",
      };
    }

    return {
      status: pf < 0.85 || norm.warnings.length > 0 ? "warning" : "ok",
      classification,
      outputs: [
        makeOutputMetric({
          key: "realPower",
          label: "Real Power (P)",
          siValue: P_kW,
          siUnit: "kW",
          imperialUnit: "kW",
          dimension: "power_kw",
          unitSystem,
          isPrimary: true,
          status: "good",
        }),
        makeOutputMetric({
          key: "apparentPower",
          label: "Apparent Power (S)",
          siValue: S_kVA,
          siUnit: "kVA",
          imperialUnit: "kVA",
          dimension: "power_kva",
          unitSystem,
        }),
        makeOutputMetric({
          key: "reactivePower",
          label: "Reactive Power (Q)",
          siValue: Q_kVAR,
          siUnit: "kVAR",
          imperialUnit: "kVAR",
          dimension: "power_kvar",
          unitSystem,
        }),
        makeOutputMetric({
          key: "phaseAngle",
          label: "Phase Angle (φ)",
          siValue: phiDeg,
          siUnit: "°",
          imperialUnit: "°",
          dimension: "none",
          unitSystem,
          decimals: 2,
        }),
      ],
      normalizedInputsSi: norm.siInputs,
      formulaSteps: [
        {
          stage: "validate",
          title: "Input Validation",
          expression: `V_LL=${formatEngineeringNumber(V)} V, I_L=${formatEngineeringNumber(I)} A, PF=${pf}`,
          result: "Valid (0 < PF ≤ 1)",
        },
        {
          stage: "normalize",
          title: "SI Normalization",
          expression: "RMS Line-to-Line Voltage & Line Current",
          result: `S_base = √3 · ${formatEngineeringNumber(V)} · ${formatEngineeringNumber(I)}`,
        },
        {
          stage: "compute",
          title: "Power Triangle",
          expression: "P = S·cos(φ), Q = √(S² − P²)",
          result: `P = ${formatEngineeringNumber(P_kW)} kW, S = ${formatEngineeringNumber(S_kVA)} kVA`,
        },
        {
          stage: "classify",
          title: "Power Factor Assessment",
          expression: `cos φ = ${pf} (φ = ${formatEngineeringNumber(phiDeg, 1)}°)`,
          result: classification.label,
        },
      ],
      warnings: norm.warnings,
      diagram: {
        kind: "three-phase",
        metrics: {
          p: P_kW,
          q: Q_kVAR,
          s: S_kVA,
          pf,
          phiDeg,
        },
      },
    };
  },
};
