import {
  buildErrorResult,
  makeOutputMetric,
  validateAndNormalizeInputs,
} from "../../helpers";
import type { CalculatorModule } from "../../types";
import { formatEngineeringNumber } from "../../units";

export const formworkAreaCalculator: CalculatorModule = {
  slug: "formwork-area",
  title: "Formwork / Shuttering & Plywood",
  shortTitle: "Formwork Area",
  category: "civil",
  summary:
    "Calculate concrete formwork contact area for slabs, beams (3-sided), and columns (4-sided) plus plywood sheet count.",
  formulaDisplay:
    "A_form = A_slab + N_b·L_b·(b_b + 2·d_b) + N_c·P_c·H_c",
  standards: ["QS Formwork Measurement (SMM7 / POMI)", "ACI 347R"],
  assumptions: [
    "Beams require 3-sided shuttering (soffit + two vertical sides); slabs require soffit area only.",
    "Standard phenolic plywood sheet = 1.22 m × 2.44 m (2.977 m²), with 10% cutting wastage.",
    "Reuse factor is not deducted here—outputs represent total contact area for a single pour.",
  ],
  constants: [
    { symbol: "A_ply", name: "Standard Plywood Sheet (4×8 ft)", value: "2.977 m² (32 ft²)" },
  ],
  keywords: [
    "formwork",
    "shuttering",
    "plywood",
    "bekisting",
    "slab",
    "beam",
    "column",
    "qs",
  ],
  fields: [
    {
      key: "slabArea",
      label: "Slab Soffit Area",
      symbol: "A_slab",
      siUnit: "m²",
      imperialUnit: "ft²",
      defaultSi: 80,
      min: 0,
      max: 10000,
      step: 5,
      unitDimension: "area_m2_ft2",
      allowZero: true,
    },
    {
      key: "beamCount",
      label: "Number of Beams",
      symbol: "N_b",
      siUnit: "pcs",
      imperialUnit: "pcs",
      defaultSi: 6,
      min: 0,
      max: 200,
      step: 1,
      unitDimension: "none",
      allowZero: true,
    },
    {
      key: "beamLength",
      label: "Average Beam Length",
      symbol: "L_b",
      siUnit: "m",
      imperialUnit: "ft",
      defaultSi: 5.0,
      min: 0.5,
      max: 30,
      step: 0.5,
      unitDimension: "length_m_ft",
      allowZero: false,
    },
    {
      key: "beamWidth",
      label: "Beam Width",
      symbol: "b_b",
      siUnit: "mm",
      imperialUnit: "in",
      defaultSi: 300,
      min: 100,
      max: 1200,
      step: 25,
      unitDimension: "length_mm_in",
      allowZero: false,
    },
    {
      key: "beamDepth",
      label: "Beam Drop Depth",
      symbol: "d_b",
      siUnit: "mm",
      imperialUnit: "in",
      defaultSi: 450,
      min: 150,
      max: 1500,
      step: 25,
      unitDimension: "length_mm_in",
      allowZero: false,
    },
    {
      key: "columnCount",
      label: "Number of Columns",
      symbol: "N_c",
      siUnit: "pcs",
      imperialUnit: "pcs",
      defaultSi: 8,
      min: 0,
      max: 200,
      step: 1,
      unitDimension: "none",
      allowZero: true,
    },
    {
      key: "columnPerimeter",
      label: "Column Perimeter",
      symbol: "P_c",
      siUnit: "m",
      imperialUnit: "ft",
      defaultSi: 1.6,
      min: 0.4,
      max: 8,
      step: 0.1,
      unitDimension: "length_m_ft",
      allowZero: false,
    },
    {
      key: "columnHeight",
      label: "Column Pour Height",
      symbol: "H_c",
      siUnit: "m",
      imperialUnit: "ft",
      defaultSi: 3.2,
      min: 0.5,
      max: 12,
      step: 0.1,
      unitDimension: "length_m_ft",
      allowZero: false,
    },
  ],
  presets: [
    {
      label: "Typical Floor Bay (80 m² Slab + 6 Beams + 8 Cols)",
      description: "300×450 mm drop beams, 400×400 mm columns",
      valuesSi: {
        slabArea: 80,
        beamCount: 6,
        beamLength: 5.0,
        beamWidth: 300,
        beamDepth: 450,
        columnCount: 8,
        columnPerimeter: 1.6,
        columnHeight: 3.2,
      },
    },
    {
      label: "Column-Only Pour (12 Columns, 3.6 m)",
      description: "450×450 mm columns (P = 1.8 m)",
      valuesSi: {
        slabArea: 0,
        beamCount: 0,
        beamLength: 5.0,
        beamWidth: 300,
        beamDepth: 450,
        columnCount: 12,
        columnPerimeter: 1.8,
        columnHeight: 3.6,
      },
    },
  ],
  compute(inputs, unitSystem) {
    const norm = validateAndNormalizeInputs(this.fields, inputs, unitSystem);
    if (!norm.ok) {
      return buildErrorResult(norm.errors, norm.siInputs, "formwork-area");
    }

    const aSlab = norm.siInputs["slabArea"] ?? 80;
    const nB = Math.round(norm.siInputs["beamCount"] ?? 6);
    const lB = norm.siInputs["beamLength"] ?? 5.0;
    const bB = (norm.siInputs["beamWidth"] ?? 300) / 1000;
    const dB = (norm.siInputs["beamDepth"] ?? 450) / 1000;
    const nC = Math.round(norm.siInputs["columnCount"] ?? 8);
    const pC = norm.siInputs["columnPerimeter"] ?? 1.6;
    const hC = norm.siInputs["columnHeight"] ?? 3.2;

    const aBeams = nB * lB * (bB + 2 * dB);
    const aCols = nC * pC * hC;
    const totalArea = aSlab + aBeams + aCols;

    if (totalArea <= 0) {
      return buildErrorResult(
        ["At least one element (slab, beams, or columns) must have positive area."],
        norm.siInputs,
        "formwork-area"
      );
    }

    const plywoodSheetArea = 1.22 * 2.44; // 2.9768 m^2
    const sheets = Math.ceil((totalArea * 1.1) / plywoodSheetArea);

    const classification =
      aSlab >= aBeams + aCols
        ? {
            label: "Slab-Dominant Formwork",
            detail: "Horizontal decking & shoring props govern the formwork package.",
            tone: "emerald" as const,
          }
        : {
            label: "Vertical / Frame-Dominant Formwork",
            detail: "Beams & columns govern; use tie-rods and clamps for lateral concrete pressure.",
            tone: "cyan" as const,
          };

    return {
      status: norm.warnings.length > 0 ? "warning" : "ok",
      classification,
      outputs: [
        makeOutputMetric({
          key: "totalFormArea",
          label: "Total Formwork Contact Area",
          siValue: totalArea,
          siUnit: "m²",
          imperialUnit: "ft²",
          dimension: "area_m2_ft2",
          unitSystem,
          decimals: 2,
          isPrimary: true,
          status: "good",
        }),
        makeOutputMetric({
          key: "plywoodSheets",
          label: "Plywood Sheets (4×8 ft, +10%)",
          siValue: sheets,
          siUnit: "sheets",
          imperialUnit: "sheets",
          dimension: "none",
          unitSystem,
          decimals: 0,
        }),
        makeOutputMetric({
          key: "beamFormArea",
          label: "Beam Shuttering Area",
          siValue: aBeams,
          siUnit: "m²",
          imperialUnit: "ft²",
          dimension: "area_m2_ft2",
          unitSystem,
          decimals: 2,
        }),
        makeOutputMetric({
          key: "columnFormArea",
          label: "Column Shuttering Area",
          siValue: aCols,
          siUnit: "m²",
          imperialUnit: "ft²",
          dimension: "area_m2_ft2",
          unitSystem,
          decimals: 2,
        }),
      ],
      normalizedInputsSi: norm.siInputs,
      formulaSteps: [
        {
          stage: "validate",
          title: "Element Breakdown",
          expression: `Slab=${formatEngineeringNumber(aSlab, 1)} m², ${nB} beams, ${nC} columns`,
          result: "Valid",
        },
        {
          stage: "normalize",
          title: "Beam & Column Contact",
          expression: `Beams=${formatEngineeringNumber(aBeams, 2)} m², Cols=${formatEngineeringNumber(aCols, 2)} m²`,
          result: `Sum = ${formatEngineeringNumber(aBeams + aCols, 2)} m²`,
        },
        {
          stage: "compute",
          title: "Total Area & Plywood",
          expression: `A_total = ${formatEngineeringNumber(totalArea, 2)} m² → ⌈1.1·A / 2.977⌉`,
          result: `${sheets} sheets`,
        },
        {
          stage: "classify",
          title: "Package Profile",
          expression: `Slab ${formatEngineeringNumber((aSlab / totalArea) * 100, 0)}% of total`,
          result: classification.label,
        },
      ],
      warnings: norm.warnings,
      diagram: {
        kind: "formwork-area",
        metrics: {
          aSlab,
          aBeams,
          aCols,
          totalArea,
        },
      },
    };
  },
};
