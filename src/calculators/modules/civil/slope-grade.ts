import {
  buildErrorResult,
  makeOutputMetric,
  validateAndNormalizeInputs,
} from "../../helpers";
import type { CalculatorModule } from "../../types";
import { formatEngineeringNumber } from "../../units";

export const slopeGradeCalculator: CalculatorModule = {
  slug: "slope-grade",
  title: "Slope, Grade % & Pitch Angle",
  shortTitle: "Slope & Grade",
  category: "civil",
  summary:
    "Convert horizontal run and vertical rise into percentage grade, pitch angle, ratio, and true slope length.",
  formulaDisplay: "Grade% = (Rise / Run) × 100   |   θ = arctan(Rise / Run)",
  standards: ["ADA 2010 Section 405", "ASCE Gravity Sewer Guidelines"],
  assumptions: [
    "Planar constant-grade segment between two elevation points.",
    "Horizontal Run must be strictly greater than zero.",
  ],
  constants: [
    { symbol: "1:12", name: "ADA Max Ramp Grade", value: "8.33% (4.76°)" },
    { symbol: "2%", name: "Standard Site Drainage", value: "1:50 (1.15°)" },
  ],
  keywords: ["slope", "grade", "rise", "run", "drainage", "ramp", "ada", "pitch"],
  fields: [
    {
      key: "run",
      label: "Horizontal Run",
      symbol: "Δx",
      siUnit: "m",
      imperialUnit: "ft",
      defaultSi: 25,
      min: 0.1,
      max: 10000,
      step: 0.5,
      unitDimension: "length_m_ft",
      allowZero: false,
    },
    {
      key: "rise",
      label: "Vertical Rise / Drop",
      symbol: "Δy",
      siUnit: "m",
      imperialUnit: "ft",
      defaultSi: 0.5,
      min: 0,
      max: 5000,
      step: 0.05,
      unitDimension: "length_m_ft",
      allowZero: true,
    },
  ],
  presets: [
    {
      label: "Site Drainage Swale (2% Grade)",
      description: "0.5 m drop over 25 m run",
      valuesSi: { run: 25, rise: 0.5 },
    },
    {
      label: "ADA Accessible Ramp (1:12)",
      description: "1.0 m rise over 12.0 m run",
      valuesSi: { run: 12, rise: 1 },
    },
  ],
  compute(inputs, unitSystem) {
    const norm = validateAndNormalizeInputs(this.fields, inputs, unitSystem);
    if (!norm.ok) {
      return buildErrorResult(norm.errors, norm.siInputs, "slope-grade");
    }

    const dx = norm.siInputs["run"] ?? 1;
    const dy = norm.siInputs["rise"] ?? 0;

    const gradePct = (dy / dx) * 100;
    const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
    const slopeLen = Math.hypot(dx, dy);
    const ratioDenom = dy > 0 ? dx / dy : Infinity;

    let classification: {
      label: string;
      detail: string;
      tone: "emerald" | "cyan" | "amber" | "rose";
    };
    if (gradePct < 0.5) {
      classification = {
        label: "Flat / Ponding Risk (< 0.5%)",
        detail: "Below typical 0.5% minimum drainage slope; verify laser-leveled tolerances.",
        tone: "amber",
      };
    } else if (gradePct <= 8.34) {
      classification = {
        label: "ADA / Standard Drainage Band (0.5%–8.33%)",
        detail: "Suitable for gravity drainage and ADA-compliant pedestrian ramps (≤ 1:12).",
        tone: "emerald",
      };
    } else if (gradePct <= 15) {
      classification = {
        label: "Moderate / Driveway Grade (8.3%–15%)",
        detail: "Exceeds ADA ramp limit; typical for vehicular ramps or steep piping.",
        tone: "cyan",
      };
    } else {
      classification = {
        label: "Steep Grade (> 15%)",
        detail: "Erosion control, thrust blocks, or stepped access recommended.",
        tone: "rose",
      };
    }

    return {
      status: norm.warnings.length > 0 ? "warning" : "ok",
      classification,
      outputs: [
        makeOutputMetric({
          key: "gradePct",
          label: "Percent Grade",
          siValue: gradePct,
          siUnit: "%",
          imperialUnit: "%",
          dimension: "percent",
          unitSystem,
          decimals: 2,
          isPrimary: true,
          status: "good",
        }),
        makeOutputMetric({
          key: "angleDeg",
          label: "Pitch Angle (θ)",
          siValue: angleDeg,
          siUnit: "°",
          imperialUnit: "°",
          dimension: "none",
          unitSystem,
          decimals: 2,
        }),
        makeOutputMetric({
          key: "slopeLength",
          label: "True Slope Length",
          siValue: slopeLen,
          siUnit: "m",
          imperialUnit: "ft",
          dimension: "length_m_ft",
          unitSystem,
          decimals: 3,
        }),
        makeOutputMetric({
          key: "ratio",
          label: "Run : Rise (1 : X)",
          siValue: Number.isFinite(ratioDenom) ? ratioDenom : 0,
          siUnit: "X",
          imperialUnit: "X",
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
          expression: `Δx=${formatEngineeringNumber(dx)} m, Δy=${formatEngineeringNumber(dy)} m`,
          result: "Valid (Δx > 0)",
        },
        {
          stage: "normalize",
          title: "SI Geometry",
          expression: `Ratio = ${formatEngineeringNumber(dy)} / ${formatEngineeringNumber(dx)}`,
          result: formatEngineeringNumber(dy / dx, 4),
        },
        {
          stage: "compute",
          title: "Grade, Angle & Hypotenuse",
          expression: `atan(${formatEngineeringNumber(dy / dx, 4)}), √(Δx²+Δy²)`,
          result: `${formatEngineeringNumber(gradePct, 2)}% (${formatEngineeringNumber(angleDeg, 2)}°)`,
        },
        {
          stage: "classify",
          title: "Civil Grade Band",
          expression: `${formatEngineeringNumber(gradePct, 2)}%`,
          result: classification.label,
        },
      ],
      warnings: norm.warnings,
      diagram: {
        kind: "slope-grade",
        metrics: {
          run: dx,
          rise: dy,
          gradePct,
          angleDeg,
        },
      },
    };
  },
};
