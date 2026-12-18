import {
  buildErrorResult,
  makeOutputMetric,
  validateAndNormalizeInputs,
} from "../../helpers";
import type { CalculatorModule } from "../../types";
import { formatEngineeringNumber } from "../../units";

export const asphaltPavingCalculator: CalculatorModule = {
  slug: "asphalt-paving",
  title: "Asphalt & Pavement Tonnage",
  shortTitle: "Asphalt Paving",
  category: "civil",
  summary:
    "Calculate compacted hot-mix asphalt (HMA) volume, tonnage with wastage, and haul truckloads.",
  formulaDisplay:
    "V = L · W · t   |   M = V · ρ · (1 + w) / 1000",
  standards: ["AASHTO / Asphalt Institute MS-2", "Roadway QS Estimation"],
  assumptions: [
    "Uniform compacted mat thickness t across road length L and width W.",
    "Typical dense-graded HMA compacted bulk density ≈ 2,350 kg/m³ (146.7 lb/ft³).",
    "Haul truckloads rounded up to nearest integer truck capacity.",
  ],
  constants: [
    { symbol: "ρ_HMA", name: "Typical Compacted HMA Density", value: "2,350 kg/m³ (146.7 lb/ft³)" },
  ],
  keywords: [
    "asphalt",
    "paving",
    "hma",
    "road",
    "tonnage",
    "bitumen",
    "pavement",
  ],
  fields: [
    {
      key: "roadLength",
      label: "Paving Length",
      symbol: "L",
      siUnit: "m",
      imperialUnit: "ft",
      defaultSi: 250,
      min: 1,
      max: 50000,
      step: 10,
      unitDimension: "length_m_ft",
      allowZero: false,
    },
    {
      key: "roadWidth",
      label: "Paving Width",
      symbol: "W",
      siUnit: "m",
      imperialUnit: "ft",
      defaultSi: 7.0,
      min: 0.5,
      max: 50,
      step: 0.5,
      unitDimension: "length_m_ft",
      allowZero: false,
    },
    {
      key: "thickness",
      label: "Compacted Thickness",
      symbol: "t",
      siUnit: "mm",
      imperialUnit: "in",
      defaultSi: 50,
      min: 15,
      max: 300,
      step: 5,
      unitDimension: "length_mm_in",
      allowZero: false,
    },
    {
      key: "density",
      label: "Compacted HMA Density",
      symbol: "ρ",
      siUnit: "kg/m³",
      imperialUnit: "lb/ft³",
      defaultSi: 2350,
      min: 1800,
      max: 2650,
      step: 25,
      unitDimension: "density_kgm3_lbft3",
      allowZero: false,
    },
    {
      key: "wastagePct",
      label: "Compaction / Edge Waste",
      symbol: "w",
      siUnit: "%",
      imperialUnit: "%",
      defaultSi: 5,
      min: 0,
      max: 20,
      step: 1,
      unitDimension: "percent",
      allowZero: true,
    },
    {
      key: "truckCapacity",
      label: "Haul Truck Capacity",
      symbol: "C_truck",
      siUnit: "t",
      imperialUnit: "ton",
      defaultSi: 20,
      min: 5,
      max: 45,
      step: 1,
      unitDimension: "mass_t_ton",
      allowZero: false,
    },
  ],
  presets: [
    {
      label: "2-Lane Wearing Course (250 m × 7.0 m, 50 mm)",
      description: "2,350 kg/m³, 5% waste, 20 t dump trucks",
      valuesSi: {
        roadLength: 250,
        roadWidth: 7.0,
        thickness: 50,
        density: 2350,
        wastagePct: 5,
        truckCapacity: 20,
      },
    },
    {
      label: "Heavy Binder Course (500 m × 7.5 m, 80 mm)",
      description: "High-tonnage highway lift",
      valuesSi: {
        roadLength: 500,
        roadWidth: 7.5,
        thickness: 80,
        density: 2400,
        wastagePct: 5,
        truckCapacity: 25,
      },
    },
  ],
  compute(inputs, unitSystem) {
    const norm = validateAndNormalizeInputs(this.fields, inputs, unitSystem);
    if (!norm.ok) {
      return buildErrorResult(norm.errors, norm.siInputs, "asphalt-paving");
    }

    const L = norm.siInputs["roadLength"] ?? 250;
    const W = norm.siInputs["roadWidth"] ?? 7.0;
    const tMm = norm.siInputs["thickness"] ?? 50;
    const rho = norm.siInputs["density"] ?? 2350;
    const waste = norm.siInputs["wastagePct"] ?? 5;
    const truckCap = norm.siInputs["truckCapacity"] ?? 20;

    const area = L * W; // m^2
    const volume = area * (tMm / 1000); // m^3
    const tonnage = (volume * rho * (1 + waste / 100)) / 1000; // metric tonnes
    const loads = Math.ceil(tonnage / truckCap);

    const classification =
      tMm <= 40
        ? {
            label: "Thin Overlay / Wearing Lift",
            detail: "Rapid cooling risk; ensure tack coat and immediate steel-drum rolling.",
            tone: "cyan" as const,
          }
        : {
            label: "Standard Structural / Wearing Course",
            detail: `${formatEngineeringNumber(tonnage, 1)} t (${loads} haul trucks) for ${formatEngineeringNumber(area, 0)} m² mat.`,
            tone: "emerald" as const,
          };

    return {
      status: norm.warnings.length > 0 ? "warning" : "ok",
      classification,
      outputs: [
        makeOutputMetric({
          key: "totalTonnage",
          label: "Total Asphalt Required",
          siValue: tonnage,
          siUnit: "t",
          imperialUnit: "ton",
          dimension: "mass_t_ton",
          unitSystem,
          decimals: 2,
          isPrimary: true,
          status: "good",
        }),
        makeOutputMetric({
          key: "compactedVolume",
          label: "Compacted Volume",
          siValue: volume,
          siUnit: "m³",
          imperialUnit: "yd³",
          dimension: "volume_m3_yd3",
          unitSystem,
          decimals: 2,
        }),
        makeOutputMetric({
          key: "pavingArea",
          label: "Paving Surface Area",
          siValue: area,
          siUnit: "m²",
          imperialUnit: "ft²",
          dimension: "area_m2_ft2",
          unitSystem,
          decimals: 1,
        }),
        makeOutputMetric({
          key: "truckLoads",
          label: "Haul Truckloads",
          siValue: loads,
          siUnit: "loads",
          imperialUnit: "loads",
          dimension: "none",
          unitSystem,
          decimals: 0,
        }),
      ],
      normalizedInputsSi: norm.siInputs,
      formulaSteps: [
        {
          stage: "validate",
          title: "Roadway Mat Bounds",
          expression: `${formatEngineeringNumber(L, 1)}×${formatEngineeringNumber(W, 2)} m, t=${tMm} mm`,
          result: `Area = ${formatEngineeringNumber(area, 1)} m²`,
        },
        {
          stage: "normalize",
          title: "Compacted Volume",
          expression: `V = ${formatEngineeringNumber(area, 1)} × ${formatEngineeringNumber(tMm / 1000, 3)}`,
          result: `${formatEngineeringNumber(volume, 2)} m³`,
        },
        {
          stage: "compute",
          title: "Tonnage & Haulage",
          expression: `M = ${formatEngineeringNumber(volume, 2)} × ${rho} × ${1 + waste / 100} / 1000`,
          result: `${formatEngineeringNumber(tonnage, 2)} t (${loads} trucks)`,
        },
        {
          stage: "classify",
          title: "Lift Profile",
          expression: `t = ${tMm} mm`,
          result: classification.label,
        },
      ],
      warnings: norm.warnings,
      diagram: {
        kind: "asphalt-paving",
        metrics: {
          L,
          W,
          tMm,
          tonnage,
        },
      },
    };
  },
};
