import {
  buildErrorResult,
  makeOutputMetric,
  validateAndNormalizeInputs,
} from "../../helpers";
import type { CalculatorModule } from "../../types";
import { formatEngineeringNumber } from "../../units";

export const earthworkExcavationCalculator: CalculatorModule = {
  slug: "earthwork-excavation",
  title: "Earthwork Excavation & Backfill",
  shortTitle: "Earthwork & Backfill",
  category: "civil",
  summary:
    "Compute bank excavation volume, loose haulage volume with soil swell, net backfill, and dump-truck trip count.",
  formulaDisplay: "V_bank = L · W · D   |   V_loose = V_bank · (1 + swell%)   |   V_backfill = V_bank − V_sub",
  standards: ["ASTM D1557", "RSMeans Earthwork Factors"],
  assumptions: [
    "Vertical-sided trench or foundation pit (add working space to L and W).",
    "Typical soil swell factors: Sand/Gravel 12–15%, Loam/Clay 25–35%, Blasted Rock 50%.",
    "Standard 10 m³ (13 yd³) dump truck capacity used for haulage trip estimate.",
  ],
  constants: [
    { symbol: "Swell", name: "Common Clay/Loam Swell", value: "25% (1.25×)" },
  ],
  keywords: ["earthwork", "excavation", "backfill", "trench", "swell", "cut fill", "civilconcept"],
  fields: [
    {
      key: "length",
      label: "Excavation Length",
      symbol: "L",
      siUnit: "m",
      imperialUnit: "ft",
      defaultSi: 20,
      min: 0.5,
      max: 1000,
      step: 0.5,
      unitDimension: "length_m_ft",
      allowZero: false,
    },
    {
      key: "width",
      label: "Excavation Width",
      symbol: "W",
      siUnit: "m",
      imperialUnit: "ft",
      defaultSi: 2.5,
      min: 0.3,
      max: 500,
      step: 0.25,
      unitDimension: "length_m_ft",
      allowZero: false,
    },
    {
      key: "depth",
      label: "Excavation Depth",
      symbol: "D",
      siUnit: "m",
      imperialUnit: "ft",
      defaultSi: 1.8,
      min: 0.2,
      max: 30,
      step: 0.1,
      unitDimension: "length_m_ft",
      allowZero: false,
    },
    {
      key: "swellPct",
      label: "Soil Swell / Bulking",
      symbol: "S%",
      siUnit: "%",
      imperialUnit: "%",
      defaultSi: 25,
      min: 0,
      max: 80,
      step: 5,
      unitDimension: "percent",
      allowZero: true,
    },
    {
      key: "substructureVol",
      label: "Substructure Concrete Vol",
      symbol: "V_sub",
      siUnit: "m³",
      imperialUnit: "yd³",
      defaultSi: 18,
      min: 0,
      max: 50000,
      step: 1,
      unitDimension: "volume_m3_yd3",
      allowZero: true,
    },
  ],
  presets: [
    {
      label: "20m × 2.5m × 1.8m Strip Footing Trench",
      description: "25% clay/loam swell, 18 m³ concrete displacement",
      valuesSi: { length: 20, width: 2.5, depth: 1.8, swellPct: 25, substructureVol: 18 },
    },
    {
      label: "12m × 10m × 3.0m Basement Pit",
      description: "Deep basement excavation with 120 m³ substructure",
      valuesSi: { length: 12, width: 10, depth: 3.0, swellPct: 25, substructureVol: 120 },
    },
  ],
  compute(inputs, unitSystem) {
    const norm = validateAndNormalizeInputs(this.fields, inputs, unitSystem);
    if (!norm.ok) {
      return buildErrorResult(norm.errors, norm.siInputs, "converter");
    }

    const L = norm.siInputs["length"] ?? 20;
    const W = norm.siInputs["width"] ?? 2.5;
    const D = norm.siInputs["depth"] ?? 1.8;
    const swell = (norm.siInputs["swellPct"] ?? 25) / 100;
    const vSub = norm.siInputs["substructureVol"] ?? 0;

    const vBank = L * W * D;
    const vLoose = vBank * (1 + swell);
    const vBackfill = Math.max(0, vBank - vSub);
    const vSpoilDisposal = Math.max(0, vBank - vBackfill) * (1 + swell);
    const truckTrips = Math.ceil(vLoose / 10);

    const classification =
      D <= 1.2
        ? {
            label: "Shallow Trench (≤ 1.2 m)",
            detail: "Standard open cut; verify utility locates prior to digging.",
            tone: "emerald" as const,
          }
        : D <= 3.0
          ? {
              label: "Medium Excavation (1.2 – 3.0 m) — Shoring Check",
              detail: "OSHA/HSE trench box, benching, or sloped batter required above 1.2–1.5 m.",
              tone: "amber" as const,
            }
          : {
              label: "Deep Excavation (> 3.0 m) — Engineered Shoring",
              detail: "Requires geotechnical shoring design, dewatering, and slope monitoring.",
              tone: "rose" as const,
            };

    return {
      status: D > 1.2 || norm.warnings.length > 0 ? "warning" : "ok",
      classification,
      outputs: [
        makeOutputMetric({
          key: "looseVolume",
          label: "Loose Haulage Volume (incl. Swell)",
          siValue: vLoose,
          siUnit: "m³",
          imperialUnit: "yd³",
          dimension: "volume_m3_yd3",
          unitSystem,
          decimals: 2,
          isPrimary: true,
          status: "good",
        }),
        makeOutputMetric({
          key: "bankVolume",
          label: "Bank (In-Situ) Volume",
          siValue: vBank,
          siUnit: "m³",
          imperialUnit: "yd³",
          dimension: "volume_m3_yd3",
          unitSystem,
          decimals: 2,
        }),
        makeOutputMetric({
          key: "backfillVolume",
          label: "Net Compacted Backfill",
          siValue: vBackfill,
          siUnit: "m³",
          imperialUnit: "yd³",
          dimension: "volume_m3_yd3",
          unitSystem,
          decimals: 2,
        }),
        makeOutputMetric({
          key: "truckTrips",
          label: "10 m³ Dump Truck Loads (All Spoil)",
          siValue: truckTrips,
          siUnit: "trips",
          imperialUnit: "trips",
          dimension: "none",
          unitSystem,
          decimals: 0,
        }),
      ],
      normalizedInputsSi: norm.siInputs,
      formulaSteps: [
        {
          stage: "validate",
          title: "Input Validation",
          expression: `L=${formatEngineeringNumber(L, 1)}m, W=${formatEngineeringNumber(W, 1)}m, D=${formatEngineeringNumber(D, 1)}m`,
          result: "Valid",
        },
        {
          stage: "normalize",
          title: "Bank Cut Volume",
          expression: `V_bank = ${formatEngineeringNumber(L, 1)} × ${formatEngineeringNumber(W, 1)} × ${formatEngineeringNumber(D, 1)}`,
          result: `${formatEngineeringNumber(vBank, 2)} m³`,
        },
        {
          stage: "compute",
          title: "Swell & Backfill",
          expression: `V_loose = V_bank·${(1 + swell).toFixed(2)}, Spoil = ${formatEngineeringNumber(vSpoilDisposal, 1)} m³`,
          result: `${formatEngineeringNumber(vLoose, 2)} m³ (${truckTrips} trucks)`,
        },
        {
          stage: "classify",
          title: "Trench Safety Depth",
          expression: `D = ${formatEngineeringNumber(D, 2)} m`,
          result: classification.label,
        },
      ],
      warnings: norm.warnings,
      diagram: {
        kind: "converter",
        metrics: {
          "Bank Cut": `${formatEngineeringNumber(vBank, 1)} m³`,
          "Loose Vol": `${formatEngineeringNumber(vLoose, 1)} m³`,
          "Net Backfill": `${formatEngineeringNumber(vBackfill, 1)} m³`,
          "10m³ Trucks": truckTrips,
        },
      },
    };
  },
};
