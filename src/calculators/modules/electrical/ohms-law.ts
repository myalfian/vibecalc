import {
  buildErrorResult,
  makeOutputMetric,
  validateAndNormalizeInputs,
} from "../../helpers";
import type { CalculatorModule } from "../../types";
import { formatEngineeringNumber } from "../../units";

export const ohmsLawCalculator: CalculatorModule = {
  slug: "ohms-law",
  title: "Ohm's Law & DC Power",
  shortTitle: "Ohm's Law",
  category: "electrical",
  summary:
    "Compute steady-state circuit current, dissipated power, and conductance from applied voltage and resistance.",
  formulaDisplay: "I = V / R   |   P = V · I = V² / R",
  standards: ["IEC 60027-1", "IEEE Std 100"],
  assumptions: [
    "Linear, time-invariant resistive load (ohmic behavior).",
    "Steady-state DC or purely resistive RMS AC circuit (PF = 1.0).",
    "Conductor and contact resistances are lumped into total R.",
  ],
  constants: [
    { symbol: "G", name: "Conductance", value: "1 / R (Siemens)" },
  ],
  keywords: ["ohm", "voltage", "current", "resistance", "power", "dc", "watts"],
  fields: [
    {
      key: "voltage",
      label: "Supply Voltage",
      symbol: "V",
      siUnit: "V",
      imperialUnit: "V",
      defaultSi: 24,
      min: 0,
      max: 100000,
      step: 0.5,
      unitDimension: "voltage",
      allowZero: true,
      helpText: "Applied potential difference across the load.",
    },
    {
      key: "resistance",
      label: "Load Resistance",
      symbol: "R",
      siUnit: "Ω",
      imperialUnit: "Ω",
      defaultSi: 12,
      min: 0.001,
      max: 10000000,
      step: 0.5,
      unitDimension: "resistance",
      allowZero: false,
      helpText: "Total effective resistance in ohms (must be > 0).",
    },
  ],
  presets: [
    {
      label: "24V PLC Control Loop",
      description: "Industrial 24 VDC solenoid / relay coil",
      valuesSi: { voltage: 24, resistance: 48 },
    },
    {
      label: "5V Logic Pull-Up",
      description: "Microcontroller 5V rail with 1 kΩ pull-up",
      valuesSi: { voltage: 5, resistance: 1000 },
    },
    {
      label: "120V Heater Element",
      description: "Resistive heating element at 120 VAC RMS",
      valuesSi: { voltage: 120, resistance: 15 },
    },
  ],
  compute(inputs, unitSystem) {
    const norm = validateAndNormalizeInputs(this.fields, inputs, unitSystem);
    if (!norm.ok) {
      return buildErrorResult(norm.errors, norm.siInputs, "ohms-law");
    }

    const V = norm.siInputs["voltage"] ?? 0;
    const R = norm.siInputs["resistance"] ?? 1;

    const I = V / R;
    const P = V * I;
    const G = 1 / R;

    let classification: {
      label: string;
      detail: string;
      tone: "emerald" | "cyan" | "amber" | "rose";
    } = {
      label: "Low-Power Signal",
      detail: "Dissipation ≤ 1 W; standard 1/4W–1W resistors or signal traces suffice.",
      tone: "cyan",
    };

    if (V === 0) {
      classification = {
        label: "Zero-Potential State",
        detail: "No applied voltage; zero steady-state current and power.",
        tone: "emerald",
      };
    } else if (P > 1000) {
      classification = {
        label: "High-Power Load (>1 kW)",
        detail: "Thermal management, dedicated breaker, and ampacity sizing required.",
        tone: "amber",
      };
    } else if (P > 1) {
      classification = {
        label: "Active Power Load",
        detail: "Verify resistor/wire wattage rating with >= 2x thermal derating.",
        tone: "emerald",
      };
    }

    return {
      status: norm.warnings.length > 0 ? "warning" : "ok",
      classification,
      outputs: [
        makeOutputMetric({
          key: "current",
          label: "Circuit Current (I)",
          siValue: I,
          siUnit: "A",
          imperialUnit: "A",
          dimension: "current",
          unitSystem,
          isPrimary: true,
          status: "good",
        }),
        makeOutputMetric({
          key: "power",
          label: "Dissipated Power (P)",
          siValue: P,
          siUnit: "W",
          imperialUnit: "W",
          dimension: "power_w",
          unitSystem,
          status: P > 1000 ? "warning" : "normal",
        }),
        makeOutputMetric({
          key: "conductance",
          label: "Conductance (G)",
          siValue: G,
          siUnit: "S",
          imperialUnit: "S",
          dimension: "none",
          unitSystem,
          decimals: 4,
        }),
      ],
      normalizedInputsSi: norm.siInputs,
      formulaSteps: [
        {
          stage: "validate",
          title: "Input Validation",
          expression: `V = ${formatEngineeringNumber(V)} V, R = ${formatEngineeringNumber(R)} Ω`,
          result: "Valid (R > 0)",
        },
        {
          stage: "normalize",
          title: "SI Normalization",
          expression: "V in Volts, R in Ohms",
          result: `${formatEngineeringNumber(V)} V / ${formatEngineeringNumber(R)} Ω`,
        },
        {
          stage: "compute",
          title: "Ohm's Law & Joule Power",
          expression: `I = V/R, P = V·I`,
          result: `I = ${formatEngineeringNumber(I)} A, P = ${formatEngineeringNumber(P)} W`,
        },
        {
          stage: "classify",
          title: "Thermal / Load Regime",
          expression: `P = ${formatEngineeringNumber(P)} W`,
          result: classification.label,
        },
      ],
      warnings: norm.warnings,
      diagram: {
        kind: "ohms-law",
        metrics: {
          voltage: V,
          resistance: R,
          current: I,
          power: P,
        },
      },
    };
  },
};
