import {
  buildErrorResult,
  makeOutputMetric,
  validateAndNormalizeInputs,
} from "../../helpers";
import type { CalculatorModule } from "../../types";
import { formatEngineeringNumber } from "../../units";

export const paintCoverageCalculator: CalculatorModule = {
  slug: "paint-coverage",
  title: "Paint & Wall Finishing Estimator",
  shortTitle: "Paint Coverage",
  category: "civil",
  summary:
    "Calculate net paintable wall area, primer volume, topcoat liters/gallons, and standard pail count.",
  formulaDisplay:
    "A_net = P_wall · H − A_open   |   V_paint = (A_net · N_coats / R_cov) · (1 + w)",
  standards: ["QS Painting & Decorating", "MPI / ASTM D3276 Coverage"],
  assumptions: [
    "Gross wall area calculated from total wall perimeter × height minus doors/windows.",
    "Primer estimated as 1 coat at 1.1× topcoat spreading rate.",
    "Standard commercial pail size assumed as 18 L (~4.75 US gal).",
  ],
  constants: [
    { symbol: "V_pail", name: "Standard Commercial Pail", value: "18 L (≈ 4.75 gal)" },
  ],
  keywords: ["paint", "wall", "primer", "topcoat", "coverage", "finishing", "qs"],
  fields: [
    {
      key: "wallPerimeter",
      label: "Total Wall Length / Perimeter",
      symbol: "P",
      siUnit: "m",
      imperialUnit: "ft",
      defaultSi: 24,
      min: 1,
      max: 1000,
      step: 1,
      unitDimension: "length_m_ft",
      allowZero: false,
    },
    {
      key: "wallHeight",
      label: "Wall Height",
      symbol: "H",
      siUnit: "m",
      imperialUnit: "ft",
      defaultSi: 3.0,
      min: 1.0,
      max: 15,
      step: 0.1,
      unitDimension: "length_m_ft",
      allowZero: false,
    },
    {
      key: "openingsArea",
      label: "Doors & Windows Area",
      symbol: "A_open",
      siUnit: "m²",
      imperialUnit: "ft²",
      defaultSi: 6.0,
      min: 0,
      max: 500,
      step: 0.5,
      unitDimension: "area_m2_ft2",
      allowZero: true,
    },
    {
      key: "coats",
      label: "Topcoat Layers",
      symbol: "N",
      siUnit: "coats",
      imperialUnit: "coats",
      defaultSi: 2,
      min: 1,
      max: 5,
      step: 1,
      unitDimension: "none",
      allowZero: false,
    },
    {
      key: "coverageRate",
      label: "Spreading Rate (per coat)",
      symbol: "R_cov",
      siUnit: "m²/L",
      imperialUnit: "ft²/gal",
      defaultSi: 11,
      min: 4,
      max: 20,
      step: 0.5,
      unitDimension: "coverage_m2l_ft2gal",
      allowZero: false,
    },
    {
      key: "wastagePct",
      label: "Roller / Loss Allowance",
      symbol: "w",
      siUnit: "%",
      imperialUnit: "%",
      defaultSi: 5,
      min: 0,
      max: 25,
      step: 1,
      unitDimension: "percent",
      allowZero: true,
    },
  ],
  presets: [
    {
      label: "Apartment Room (24 m × 3.0 m, 2 coats)",
      description: "6 m² openings, 11 m²/L acrylic emulsion",
      valuesSi: {
        wallPerimeter: 24,
        wallHeight: 3.0,
        openingsArea: 6.0,
        coats: 2,
        coverageRate: 11,
        wastagePct: 5,
      },
    },
    {
      label: "Exterior Facade (60 m × 4.0 m, 3 coats)",
      description: "Rough stucco texture (8 m²/L)",
      valuesSi: {
        wallPerimeter: 60,
        wallHeight: 4.0,
        openingsArea: 28,
        coats: 3,
        coverageRate: 8,
        wastagePct: 10,
      },
    },
  ],
  compute(inputs, unitSystem) {
    const norm = validateAndNormalizeInputs(this.fields, inputs, unitSystem);
    if (!norm.ok) {
      return buildErrorResult(norm.errors, norm.siInputs, "paint-coverage");
    }

    const P = norm.siInputs["wallPerimeter"] ?? 24;
    const H = norm.siInputs["wallHeight"] ?? 3.0;
    const openA = norm.siInputs["openingsArea"] ?? 6.0;
    const coats = Math.max(1, Math.round(norm.siInputs["coats"] ?? 2));
    const cov = norm.siInputs["coverageRate"] ?? 11;
    const waste = norm.siInputs["wastagePct"] ?? 5;

    const grossArea = P * H;
    const netArea = grossArea - openA;
    if (netArea <= 0) {
      return buildErrorResult(
        ["Openings area must be smaller than gross wall area (P × H)."],
        norm.siInputs,
        "paint-coverage"
      );
    }

    const topcoatL = (netArea * coats / cov) * (1 + waste / 100);
    const primerL = (netArea / (cov * 1.1)) * (1 + waste / 100);
    const pails = Math.ceil(topcoatL / 18);

    const classification =
      coats >= 3
        ? {
            label: "Heavy Multi-Coat System",
            detail: `${coats} topcoats specified for high-durability or color-change coverage.`,
            tone: "cyan" as const,
          }
        : {
            label: "Standard Interior/Exterior Finish",
            detail: `${formatEngineeringNumber(topcoatL, 1)} L topcoat (${pails} × 18 L pails) + 1 primer coat.`,
            tone: "emerald" as const,
          };

    return {
      status: norm.warnings.length > 0 ? "warning" : "ok",
      classification,
      outputs: [
        makeOutputMetric({
          key: "topcoatVolume",
          label: "Topcoat Paint Required",
          siValue: topcoatL,
          siUnit: "L",
          imperialUnit: "gal",
          dimension: "volume_l_gal",
          unitSystem,
          decimals: 2,
          isPrimary: true,
          status: "good",
        }),
        makeOutputMetric({
          key: "primerVolume",
          label: "Primer / Sealer (1 coat)",
          siValue: primerL,
          siUnit: "L",
          imperialUnit: "gal",
          dimension: "volume_l_gal",
          unitSystem,
          decimals: 2,
        }),
        makeOutputMetric({
          key: "paintableArea",
          label: "Net Paintable Area",
          siValue: netArea,
          siUnit: "m²",
          imperialUnit: "ft²",
          dimension: "area_m2_ft2",
          unitSystem,
          decimals: 2,
        }),
        makeOutputMetric({
          key: "pails",
          label: "18 L Pails Needed",
          siValue: pails,
          siUnit: "pails",
          imperialUnit: "pails",
          dimension: "none",
          unitSystem,
          decimals: 0,
        }),
      ],
      normalizedInputsSi: norm.siInputs,
      formulaSteps: [
        {
          stage: "validate",
          title: "Wall Geometry",
          expression: `Gross = ${formatEngineeringNumber(P, 1)}×${formatEngineeringNumber(H, 2)} − ${formatEngineeringNumber(openA, 1)}`,
          result: `Net = ${formatEngineeringNumber(netArea, 2)} m²`,
        },
        {
          stage: "normalize",
          title: "Coverage & Coats",
          expression: `${coats} coats @ ${formatEngineeringNumber(cov, 1)} m²/L (+${waste}% loss)`,
          result: `${formatEngineeringNumber(netArea * coats, 1)} m² total coat area`,
        },
        {
          stage: "compute",
          title: "Paint & Primer Volume",
          expression: `Topcoat = ${formatEngineeringNumber(topcoatL, 2)} L | Primer = ${formatEngineeringNumber(primerL, 2)} L`,
          result: `${pails} × 18 L pails`,
        },
        {
          stage: "classify",
          title: "Coating Spec",
          expression: `${coats} topcoats + 1 primer`,
          result: classification.label,
        },
      ],
      warnings: norm.warnings,
      diagram: {
        kind: "paint-coverage",
        metrics: {
          grossArea,
          netArea,
          topcoatL,
          coats,
        },
      },
    };
  },
};
