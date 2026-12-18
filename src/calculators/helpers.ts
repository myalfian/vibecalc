import type {
  CalculationResult,
  DiagramPayload,
  FieldDefinition,
  FormulaStep,
  OutputMetric,
  UnitDimension,
  UnitSystem,
} from "./types";
import { convertValue, formatEngineeringNumber } from "./units";

export interface NormalizedFieldResult {
  ok: boolean;
  siInputs: Record<string, number>;
  errors: string[];
  warnings: string[];
}

export function validateAndNormalizeInputs(
  fields: FieldDefinition[],
  rawInputs: Record<string, number>,
  unitSystem: UnitSystem
): NormalizedFieldResult {
  const siInputs: Record<string, number> = {};
  const errors: string[] = [];
  const warnings: string[] = [];

  for (const field of fields) {
    const raw = rawInputs[field.key];
    if (raw === undefined || typeof raw !== "number" || !Number.isFinite(raw)) {
      errors.push(`${field.label} must be a valid finite number.`);
      siInputs[field.key] = NaN;
      continue;
    }

    if (!field.allowNegative && raw < 0) {
      errors.push(`${field.label} cannot be negative.`);
    } else if (!field.allowZero && raw === 0) {
      errors.push(`${field.label} must be greater than zero.`);
    }

    const siVal = convertValue(raw, field.unitDimension, unitSystem, "SI");
    siInputs[field.key] = siVal;

    if (field.min !== undefined && siVal < field.min) {
      warnings.push(
        `${field.label} is below typical minimum (${formatEngineeringNumber(
          convertValue(field.min, field.unitDimension, "SI", unitSystem)
        )} ${unitSystem === "SI" ? field.siUnit : field.imperialUnit}).`
      );
    }
    if (field.max !== undefined && siVal > field.max) {
      warnings.push(
        `${field.label} exceeds typical maximum (${formatEngineeringNumber(
          convertValue(field.max, field.unitDimension, "SI", unitSystem)
        )} ${unitSystem === "SI" ? field.siUnit : field.imperialUnit}).`
      );
    }
  }

  return {
    ok: errors.length === 0,
    siInputs,
    errors,
    warnings,
  };
}

export function makeOutputMetric(params: {
  key: string;
  label: string;
  siValue: number;
  siUnit: string;
  imperialUnit: string;
  dimension: UnitDimension;
  unitSystem: UnitSystem;
  decimals?: number;
  isPrimary?: boolean;
  status?: "normal" | "good" | "warning" | "critical";
}): OutputMetric {
  const displayValue = convertValue(
    params.siValue,
    params.dimension,
    "SI",
    params.unitSystem
  );
  const unit =
    params.unitSystem === "SI" ? params.siUnit : params.imperialUnit;
  return {
    key: params.key,
    label: params.label,
    value: displayValue,
    formatted: formatEngineeringNumber(displayValue, params.decimals ?? 3),
    unit,
    siValue: params.siValue,
    siUnit: params.siUnit,
    isPrimary: params.isPrimary,
    status: params.status ?? "normal",
  };
}

export function buildErrorResult(
  errors: string[],
  siInputs: Record<string, number>,
  diagramKind: DiagramPayload["kind"]
): CalculationResult {
  const steps: FormulaStep[] = [
    {
      stage: "validate",
      title: "Input Validation",
      expression: "Check finite numeric bounds",
      result: errors[0] ?? "Invalid input",
    },
    {
      stage: "normalize",
      title: "SI Normalization",
      expression: "Awaiting valid inputs",
      result: "Halted",
    },
    {
      stage: "compute",
      title: "Core Equation",
      expression: "Awaiting valid inputs",
      result: "—",
    },
    {
      stage: "classify",
      title: "Engineering Classification",
      expression: "Awaiting valid inputs",
      result: "Blocked",
    },
  ];

  return {
    status: "error",
    classification: {
      label: "Invalid Input",
      detail: errors.join(" "),
      tone: "rose",
    },
    outputs: [],
    normalizedInputsSi: siInputs,
    formulaSteps: steps,
    warnings: errors,
    diagram: {
      kind: diagramKind,
      metrics: { error: 1 },
    },
  };
}
