import {
  buildErrorResult,
  makeOutputMetric,
  validateAndNormalizeInputs,
} from "../../helpers";
import type { CalculatorModule } from "../../types";
import { formatEngineeringNumber } from "../../units";

export const tileFlooringCalculator: CalculatorModule = {
  slug: "tile-flooring",
  title: "Tile, Flooring & Adhesive Estimator",
  shortTitle: "Tile & Flooring",
  category: "civil",
  summary:
    "Estimate ceramic/porcelain tile count, boxes, and tile adhesive bags for rectangular rooms including grout & wastage.",
  formulaDisplay:
    "N_tiles = ⌈ (A_room / ((L_t + g)·(W_t + g))) · (1 + w) ⌉",
  standards: ["Quantity Surveying (QS) Standard", "ISO 13006 / ANSI A108"],
  assumptions: [
    "Rectangular floor layout with uniform grout joint width g on two sides per tile.",
    "Standard thin-set adhesive consumption ≈ 4.5 kg/m² (25 kg per bag).",
    "Recommended wastage: 10% for straight grid, 15% for diagonal or complex cuts.",
  ],
  constants: [
    { symbol: "R_adh", name: "Thin-Set Adhesive Rate", value: "4.5 kg/m² (25 kg/bag)" },
  ],
  keywords: [
    "tile",
    "flooring",
    "ceramic",
    "porcelain",
    "grout",
    "adhesive",
    "qs",
  ],
  fields: [
    {
      key: "roomLength",
      label: "Room Length",
      symbol: "L",
      siUnit: "m",
      imperialUnit: "ft",
      defaultSi: 6.0,
      min: 0.5,
      max: 200,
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
      defaultSi: 4.5,
      min: 0.5,
      max: 200,
      step: 0.5,
      unitDimension: "length_m_ft",
      allowZero: false,
    },
    {
      key: "tileLength",
      label: "Tile Length",
      symbol: "L_t",
      siUnit: "mm",
      imperialUnit: "in",
      defaultSi: 600,
      min: 50,
      max: 1800,
      step: 50,
      unitDimension: "length_mm_in",
      allowZero: false,
    },
    {
      key: "tileWidth",
      label: "Tile Width",
      symbol: "W_t",
      siUnit: "mm",
      imperialUnit: "in",
      defaultSi: 600,
      min: 50,
      max: 1800,
      step: 50,
      unitDimension: "length_mm_in",
      allowZero: false,
    },
    {
      key: "groutWidth",
      label: "Grout Joint Width",
      symbol: "g",
      siUnit: "mm",
      imperialUnit: "in",
      defaultSi: 3,
      min: 0,
      max: 15,
      step: 0.5,
      unitDimension: "length_mm_in",
      allowZero: true,
    },
    {
      key: "wastagePct",
      label: "Cutting Wastage",
      symbol: "w",
      siUnit: "%",
      imperialUnit: "%",
      defaultSi: 10,
      min: 0,
      max: 30,
      step: 1,
      unitDimension: "percent",
      allowZero: true,
    },
    {
      key: "tilesPerBox",
      label: "Tiles per Box",
      symbol: "n_box",
      siUnit: "pcs",
      imperialUnit: "pcs",
      defaultSi: 4,
      min: 1,
      max: 50,
      step: 1,
      unitDimension: "none",
      allowZero: false,
    },
  ],
  presets: [
    {
      label: "Living Room (6.0×4.5 m, 600×600 mm)",
      description: "3 mm grout, 10% waste, 4 pcs/box",
      valuesSi: {
        roomLength: 6.0,
        roomWidth: 4.5,
        tileLength: 600,
        tileWidth: 600,
        groutWidth: 3,
        wastagePct: 10,
        tilesPerBox: 4,
      },
    },
    {
      label: "Bathroom Wall/Floor (3.0×2.4 m, 300×300 mm)",
      description: "2 mm grout, 15% waste, 11 pcs/box",
      valuesSi: {
        roomLength: 3.0,
        roomWidth: 2.4,
        tileLength: 300,
        tileWidth: 300,
        groutWidth: 2,
        wastagePct: 15,
        tilesPerBox: 11,
      },
    },
  ],
  compute(inputs, unitSystem) {
    const norm = validateAndNormalizeInputs(this.fields, inputs, unitSystem);
    if (!norm.ok) {
      return buildErrorResult(norm.errors, norm.siInputs, "tile-flooring");
    }

    const L = norm.siInputs["roomLength"] ?? 6.0;
    const W = norm.siInputs["roomWidth"] ?? 4.5;
    const ltMm = norm.siInputs["tileLength"] ?? 600;
    const wtMm = norm.siInputs["tileWidth"] ?? 600;
    const gMm = norm.siInputs["groutWidth"] ?? 3;
    const wastePct = norm.siInputs["wastagePct"] ?? 10;
    const perBox = Math.max(1, Math.round(norm.siInputs["tilesPerBox"] ?? 4));

    const netArea = L * W; // m^2
    const effTileArea = ((ltMm + gMm) / 1000) * ((wtMm + gMm) / 1000); // m^2
    const rawTiles = netArea / effTileArea;
    const totalTiles = Math.ceil(rawTiles * (1 + wastePct / 100));
    const boxes = Math.ceil(totalTiles / perBox);
    const adhesiveBags = Math.ceil((netArea * 4.5) / 25);

    const classification =
      wastePct >= 15
        ? {
            label: "Diagonal / High-Cut Allowance",
            detail: `${wastePct}% wastage covers diagonal patterns and perimeter off-cuts.`,
            tone: "cyan" as const,
          }
        : {
            label: "Standard Grid Layout",
            detail: `${totalTiles} tiles (${boxes} boxes) ordered with ${wastePct}% cutting margin.`,
            tone: "emerald" as const,
          };

    return {
      status: norm.warnings.length > 0 ? "warning" : "ok",
      classification,
      outputs: [
        makeOutputMetric({
          key: "totalTiles",
          label: "Total Tiles (incl. Waste)",
          siValue: totalTiles,
          siUnit: "pcs",
          imperialUnit: "pcs",
          dimension: "none",
          unitSystem,
          decimals: 0,
          isPrimary: true,
          status: "good",
        }),
        makeOutputMetric({
          key: "boxesNeeded",
          label: "Boxes to Order",
          siValue: boxes,
          siUnit: "boxes",
          imperialUnit: "boxes",
          dimension: "none",
          unitSystem,
          decimals: 0,
        }),
        makeOutputMetric({
          key: "netArea",
          label: "Net Floor Area",
          siValue: netArea,
          siUnit: "m²",
          imperialUnit: "ft²",
          dimension: "area_m2_ft2",
          unitSystem,
          decimals: 2,
        }),
        makeOutputMetric({
          key: "adhesiveBags",
          label: "Adhesive (25 kg bags)",
          siValue: adhesiveBags,
          siUnit: "bags",
          imperialUnit: "bags",
          dimension: "none",
          unitSystem,
          decimals: 0,
        }),
      ],
      normalizedInputsSi: norm.siInputs,
      formulaSteps: [
        {
          stage: "validate",
          title: "Room & Tile Bounds",
          expression: `${formatEngineeringNumber(L, 2)}×${formatEngineeringNumber(W, 2)} m, tile ${ltMm}×${wtMm} mm, grout ${gMm} mm`,
          result: `Net Area = ${formatEngineeringNumber(netArea, 2)} m²`,
        },
        {
          stage: "normalize",
          title: "Effective Tile Module",
          expression: `(${ltMm}+${gMm}) × (${wtMm}+${gMm}) mm`,
          result: `${formatEngineeringNumber(effTileArea, 4)} m²/tile`,
        },
        {
          stage: "compute",
          title: "Tile & Box Count",
          expression: `⌈ ${formatEngineeringNumber(rawTiles, 1)} × ${1 + wastePct / 100} ⌉`,
          result: `${totalTiles} pcs (${boxes} boxes)`,
        },
        {
          stage: "classify",
          title: "Adhesive & Procurement",
          expression: `Adhesive = ⌈ ${formatEngineeringNumber(netArea, 2)} × 4.5 / 25 ⌉`,
          result: `${adhesiveBags} bags`,
        },
      ],
      warnings: norm.warnings,
      diagram: {
        kind: "tile-flooring",
        metrics: {
          L,
          W,
          totalTiles,
          boxes,
        },
      },
    };
  },
};
