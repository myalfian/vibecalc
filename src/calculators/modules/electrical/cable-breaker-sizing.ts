import {
  buildErrorResult,
  makeOutputMetric,
  validateAndNormalizeInputs,
} from "../../helpers";
import type { CalculatorModule } from "../../types";
import { formatEngineeringNumber } from "../../units";

const CABLE_BREAKER_TABLE = [
  { cableMm2: 1.0, breakerA: 10, maxWatts: 2300, note: "Lighting & small appliances" },
  { cableMm2: 1.5, breakerA: 16, maxWatts: 3600, note: "TV, fans, light circuits" },
  { cableMm2: 2.5, breakerA: 20, maxWatts: 4600, note: "Refrigerator, microwave, sockets" },
  { cableMm2: 4.0, breakerA: 25, maxWatts: 5750, note: "Washing machine, water heater" },
  { cableMm2: 6.0, breakerA: 32, maxWatts: 7360, note: "Air conditioner (1.5 Ton)" },
  { cableMm2: 10.0, breakerA: 40, maxWatts: 9200, note: "Electric oven, water pump" },
  { cableMm2: 16.0, breakerA: 63, maxWatts: 14500, note: "Heavy machinery, sub-panels" },
  { cableMm2: 25.0, breakerA: 80, maxWatts: 18400, note: "Main distribution, large equipment" },
  { cableMm2: 35.0, breakerA: 100, maxWatts: 23000, note: "Generators, main supply" },
];

export const cableBreakerSizingCalculator: CalculatorModule = {
  slug: "cable-breaker-sizing",
  title: "Cable Size, Breaker & Load Guide",
  shortTitle: "Cable & Breaker",
  category: "electrical",
  summary:
    "Select copper cable cross-section (mm²), recommended MCB breaker rating (A), and safe load capacity.",
  formulaDisplay: "I_load = P / (V · PF)   |   I_design = I_load · SF",
  standards: ["IEC 60364 / BS 7671", "Residential & Industrial Wiring Guide"],
  assumptions: [
    "Single-phase 230V nominal reference for standard residential/light-industrial MCB table.",
    "Standard 1.25× continuous-load safety factor applied to select MCB and copper cable.",
    "Verify voltage drop and ambient temperature derating for runs > 25 m.",
  ],
  constants: [
    { symbol: "SF", name: "Continuous Load Factor", value: "1.25×" },
  ],
  keywords: ["cable size", "breaker", "mcb", "ampacity", "wiring", "load", "electrical"],
  fields: [
    {
      key: "loadPowerW",
      label: "Connected Load Power",
      symbol: "P",
      siUnit: "W",
      imperialUnit: "W",
      defaultSi: 3600,
      min: 50,
      max: 23000,
      step: 100,
      unitDimension: "power_w",
      allowZero: false,
    },
    {
      key: "voltage",
      label: "Supply Voltage",
      symbol: "V",
      siUnit: "V",
      imperialUnit: "V",
      defaultSi: 230,
      min: 100,
      max: 480,
      step: 10,
      unitDimension: "voltage",
      allowZero: false,
    },
    {
      key: "powerFactor",
      label: "Power Factor",
      symbol: "PF",
      siUnit: "—",
      imperialUnit: "—",
      defaultSi: 0.95,
      min: 0.5,
      max: 1.0,
      step: 0.05,
      unitDimension: "none",
      allowZero: false,
    },
    {
      key: "safetyFactor",
      label: "Safety / Margin Factor",
      symbol: "SF",
      siUnit: "×",
      imperialUnit: "×",
      defaultSi: 1.25,
      min: 1.0,
      max: 1.5,
      step: 0.05,
      unitDimension: "none",
      allowZero: false,
    },
  ],
  presets: [
    {
      label: "AC 1.5 Ton Circuit (5,000 W)",
      description: "230 V, PF 0.90, 1.25× safety margin",
      valuesSi: { loadPowerW: 5000, voltage: 230, powerFactor: 0.9, safetyFactor: 1.25 },
    },
    {
      label: "Sub-Panel / Heavy Machinery (12,000 W)",
      description: "230 V, PF 0.90, 1.25× safety margin",
      valuesSi: { loadPowerW: 12000, voltage: 230, powerFactor: 0.9, safetyFactor: 1.25 },
    },
  ],
  compute(inputs, unitSystem) {
    const norm = validateAndNormalizeInputs(this.fields, inputs, unitSystem);
    const pfRaw = inputs["powerFactor"];
    if (pfRaw !== undefined && pfRaw > 1.0) {
      norm.ok = false;
      norm.errors.push("Power Factor cannot exceed 1.0.");
    }
    if (!norm.ok) {
      return buildErrorResult(norm.errors, norm.siInputs, "cable-breaker-sizing");
    }

    const P = norm.siInputs["loadPowerW"] ?? 3600;
    const V = norm.siInputs["voltage"] ?? 230;
    const pf = norm.siInputs["powerFactor"] ?? 0.95;
    const sf = norm.siInputs["safetyFactor"] ?? 1.25;

    const iLoad = P / (V * pf);
    const iDesign = iLoad * sf;

    const match =
      CABLE_BREAKER_TABLE.find((row) => row.breakerA >= iDesign) ??
      CABLE_BREAKER_TABLE[CABLE_BREAKER_TABLE.length - 1] ?? {
        cableMm2: 35.0,
        breakerA: 100,
        maxWatts: 23000,
        note: "Generators, main supply",
      };

    const exceeded = iDesign > 100;
    if (exceeded) {
      norm.warnings.push("Design current exceeds 100 A single-phase guide; consider 3-phase supply.");
    }

    const classification = exceeded
      ? {
          label: "Exceeds 100 A Guide — 3-Phase Recommended",
          detail: "Use three-phase distribution or parallel feeders.",
          tone: "rose" as const,
        }
      : {
          label: `C${match.breakerA} MCB · ${match.cableMm2} mm² Copper`,
          detail: `Typical application: ${match.note} (max ${match.maxWatts} W @ 230V).`,
          tone: "emerald" as const,
        };

    return {
      status: exceeded || norm.warnings.length > 0 ? "warning" : "ok",
      classification,
      outputs: [
        makeOutputMetric({
          key: "recommendedCable",
          label: "Recommended Cable Size",
          siValue: match.cableMm2,
          siUnit: "mm²",
          imperialUnit: "in²",
          dimension: "area_mm2_in2",
          unitSystem,
          decimals: 1,
          isPrimary: true,
          status: exceeded ? "warning" : "good",
        }),
        makeOutputMetric({
          key: "recommendedBreaker",
          label: "Recommended MCB Breaker",
          siValue: match.breakerA,
          siUnit: "A",
          imperialUnit: "A",
          dimension: "current",
          unitSystem,
          decimals: 0,
        }),
        makeOutputMetric({
          key: "designCurrent",
          label: "Design Current (I_load × SF)",
          siValue: iDesign,
          siUnit: "A",
          imperialUnit: "A",
          dimension: "current",
          unitSystem,
          decimals: 1,
        }),
        makeOutputMetric({
          key: "maxLoadWatts",
          label: "Circuit Max Load Rating",
          siValue: match.maxWatts,
          siUnit: "W",
          imperialUnit: "W",
          dimension: "power_w",
          unitSystem,
          decimals: 0,
        }),
      ],
      normalizedInputsSi: norm.siInputs,
      formulaSteps: [
        {
          stage: "validate",
          title: "Load & Supply",
          expression: `P=${P} W, V=${V} V, PF=${pf}`,
          result: "Valid",
        },
        {
          stage: "normalize",
          title: "Load Current",
          expression: `I = ${P} / (${V} × ${pf})`,
          result: `${formatEngineeringNumber(iLoad, 2)} A`,
        },
        {
          stage: "compute",
          title: "Breaker & Cable Selection",
          expression: `I_design = ${formatEngineeringNumber(iLoad, 2)} × ${sf} = ${formatEngineeringNumber(iDesign, 2)} A`,
          result: `C${match.breakerA} · ${match.cableMm2} mm²`,
        },
        {
          stage: "classify",
          title: "Wiring Class",
          expression: `${match.note}`,
          result: classification.label,
        },
      ],
      warnings: norm.warnings,
      diagram: {
        kind: "cable-breaker-sizing",
        metrics: {
          cableMm2: match.cableMm2,
          breakerA: match.breakerA,
          iDesign,
          utilizationPct: (iDesign / match.breakerA) * 100,
        },
      },
    };
  },
};
