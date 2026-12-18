import {
  buildErrorResult,
  makeOutputMetric,
  validateAndNormalizeInputs,
} from "../../helpers";
import type { CalculatorModule } from "../../types";
import { formatEngineeringNumber } from "../../units";

export const shaftTorquePowerCalculator: CalculatorModule = {
  slug: "shaft-torque-power",
  title: "Shaft Torque & Mechanical Power",
  shortTitle: "Shaft Torque",
  category: "mechanical",
  summary:
    "Calculate nominal and service-factored shaft torque from transmitted power and rotational speed.",
  formulaDisplay: "T = (P_kW × 9549.3) / N   |   ω = 2πN / 60",
  standards: ["AGMA 9001", "ISO 10816"],
  assumptions: [
    "Steady-state rotational transmission without torsional resonance.",
    "Service factor (SF) accounts for prime-mover and driven-load shock.",
    "9549.2966 = 60,000 / (2π) exact metric conversion constant.",
  ],
  constants: [
    { symbol: "K_m", name: "Metric Torque Constant", value: "9549.2966 N·m·RPM/kW" },
  ],
  keywords: ["torque", "shaft", "power", "rpm", "motor", "gearbox", "coupling"],
  fields: [
    {
      key: "power",
      label: "Transmitted Power",
      symbol: "P",
      siUnit: "kW",
      imperialUnit: "hp",
      defaultSi: 15,
      min: 0.1,
      max: 50000,
      step: 0.5,
      unitDimension: "power_kw_hp",
      allowZero: true,
    },
    {
      key: "rpm",
      label: "Rotational Speed",
      symbol: "N",
      siUnit: "RPM",
      imperialUnit: "RPM",
      defaultSi: 1450,
      min: 1,
      max: 50000,
      step: 10,
      unitDimension: "rpm",
      allowZero: false,
    },
    {
      key: "serviceFactor",
      label: "Service Factor",
      symbol: "SF",
      siUnit: "×",
      imperialUnit: "×",
      defaultSi: 1.25,
      min: 1.0,
      max: 3.0,
      step: 0.05,
      unitDimension: "none",
      allowZero: false,
    },
  ],
  presets: [
    {
      label: "15 kW 4-Pole Motor (1450 RPM)",
      description: "Standard 50 Hz industrial induction motor",
      valuesSi: { power: 15, rpm: 1450, serviceFactor: 1.25 },
    },
    {
      label: "7.5 kW Gearbox Output (120 RPM)",
      description: "High-torque conveyor drive shaft",
      valuesSi: { power: 7.5, rpm: 120, serviceFactor: 1.5 },
    },
  ],
  compute(inputs, unitSystem) {
    const norm = validateAndNormalizeInputs(this.fields, inputs, unitSystem);
    if (!norm.ok) {
      return buildErrorResult(norm.errors, norm.siInputs, "shaft-torque");
    }

    const P_kW = norm.siInputs["power"] ?? 0;
    const N = norm.siInputs["rpm"] ?? 1;
    const SF = norm.siInputs["serviceFactor"] ?? 1;

    const omega = (2 * Math.PI * N) / 60;
    const torqueNm = (P_kW * 1000) / omega;
    const designTorqueNm = torqueNm * SF;

    let classification: {
      label: string;
      detail: string;
      tone: "emerald" | "cyan" | "amber" | "rose";
    };
    if (designTorqueNm < 100) {
      classification = {
        label: "Light-Duty Shafting (< 100 N·m)",
        detail: "Standard keyed couplings or jaw couplings typically sufficient.",
        tone: "emerald",
      };
    } else if (designTorqueNm <= 2000) {
      classification = {
        label: "Medium Industrial Drive (100–2,000 N·m)",
        detail: "Verify keyway shear stress and coupling misalignment tolerance.",
        tone: "cyan",
      };
    } else {
      classification = {
        label: "Heavy-Duty High Torque (> 2,000 N·m)",
        detail: "Consider splined/shrink-disc hubs and fatigue safety factor check.",
        tone: "amber",
      };
    }

    return {
      status: norm.warnings.length > 0 ? "warning" : "ok",
      classification,
      outputs: [
        makeOutputMetric({
          key: "torque",
          label: "Nominal Shaft Torque (T)",
          siValue: torqueNm,
          siUnit: "N·m",
          imperialUnit: "lb·ft",
          dimension: "torque_nm_lbft",
          unitSystem,
          decimals: 2,
          isPrimary: true,
          status: "good",
        }),
        makeOutputMetric({
          key: "designTorque",
          label: "Design Torque (T × SF)",
          siValue: designTorqueNm,
          siUnit: "N·m",
          imperialUnit: "lb·ft",
          dimension: "torque_nm_lbft",
          unitSystem,
          decimals: 2,
        }),
        makeOutputMetric({
          key: "angularVelocity",
          label: "Angular Velocity (ω)",
          siValue: omega,
          siUnit: "rad/s",
          imperialUnit: "rad/s",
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
          expression: `P=${formatEngineeringNumber(P_kW)} kW, N=${formatEngineeringNumber(N)} RPM`,
          result: "Valid (N > 0)",
        },
        {
          stage: "normalize",
          title: "Angular Speed",
          expression: `ω = 2π·${formatEngineeringNumber(N)} / 60`,
          result: `${formatEngineeringNumber(omega, 2)} rad/s`,
        },
        {
          stage: "compute",
          title: "Torque & Service Factor",
          expression: `T = (P·1000)/ω, T_des = T·${SF}`,
          result: `${formatEngineeringNumber(torqueNm, 2)} N·m (Design: ${formatEngineeringNumber(designTorqueNm, 2)} N·m)`,
        },
        {
          stage: "classify",
          title: "Duty Classification",
          expression: `T_des = ${formatEngineeringNumber(designTorqueNm, 1)} N·m`,
          result: classification.label,
        },
      ],
      warnings: norm.warnings,
      diagram: {
        kind: "shaft-torque",
        metrics: {
          torqueNm,
          designTorqueNm,
          rpm: N,
          powerKw: P_kW,
        },
      },
    };
  },
};
