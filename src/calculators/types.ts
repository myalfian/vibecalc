import { z } from "zod";

export const ENGINEERING_DISCLAIMER =
  "Engineering Pre-Sizing Disclaimer: VibeCalc outputs are intended for preliminary engineering estimation and educational verification only. Always validate final designs against applicable codes, manufacturer data, site conditions, and a licensed professional engineer before construction or procurement.";

export type UnitSystem = "SI" | "Imperial";

export type CalculatorCategory =
  | "electrical"
  | "mechanical"
  | "civil"
  | "converters";

export type PipelineStage = "validate" | "normalize" | "compute" | "classify";

export type UnitDimension =
  | "none"
  | "length_m_ft"
  | "length_mm_in"
  | "area_mm2_in2"
  | "volume_m3_yd3"
  | "mass_kg_lb"
  | "force_n_lbf"
  | "pressure_kpa_psi"
  | "pressure_bar_psi"
  | "flow_lpm_gpm"
  | "flow_m3h_cfm"
  | "velocity_ms_fts"
  | "torque_nm_lbft"
  | "power_kw_hp"
  | "density_kgm3_lbft3"
  | "viscosity_pas_cp"
  | "distributed_load_knm_klfft"
  | "moment_knm_kipft"
  | "deflection_mm_in"
  | "modulus_gpa_ksi"
  | "inertia_cm4_in4"
  | "voltage"
  | "current"
  | "resistance"
  | "power_w"
  | "power_kw"
  | "power_kva"
  | "power_kvar"
  | "percent"
  | "rpm"
  | "unit_weight_knm3_lbft3"
  | "flow_m3s_cfs"
  | "mass_kgm_lbft"
  | "area_cm2_in2"
  | "section_modulus_cm3_in3"
  | "area_m2_ft2"
  | "force_kn_kip"
  | "stress_mpa_ksi"
  | "mass_t_ton"
  | "volume_l_gal"
  | "coverage_m2l_ft2gal"
  | "rainfall_mmh_inh"
  | "area_ha_acre"
  | "temp_c_f"
  | "temp_diff_c_f"
  | "pressure_pa_inwg";

export interface FieldDefinition {
  key: string;
  label: string;
  symbol?: string;
  siUnit: string;
  imperialUnit: string;
  defaultSi: number;
  min?: number;
  max?: number;
  step?: number;
  helpText?: string;
  unitDimension: UnitDimension;
  allowZero?: boolean;
  allowNegative?: boolean;
}

export interface OutputMetric {
  key: string;
  label: string;
  value: number;
  formatted: string;
  unit: string;
  siValue: number;
  siUnit: string;
  isPrimary?: boolean;
  status?: "normal" | "good" | "warning" | "critical";
}

export interface FormulaStep {
  stage: PipelineStage;
  title: string;
  expression: string;
  result: string;
}

export interface DiagramPayload {
  kind:
    | "ohms-law"
    | "voltage-drop"
    | "three-phase"
    | "reynolds"
    | "shaft-torque"
    | "pump-hydraulic"
    | "beam-udl"
    | "concrete-mix"
    | "slope-grade"
    | "mannings-channel"
    | "bearing-capacity"
    | "section-properties"
    | "cantilever-beam"
    | "truss-2d"
    | "retaining-wall"
    | "staircase-design"
    | "pad-footing"
    | "column-axial"
    | "slab-design"
    | "tile-flooring"
    | "paint-coverage"
    | "formwork-area"
    | "asphalt-paving"
    | "stormwater-runoff"
    | "pipe-culvert-flow"
    | "cable-breaker-sizing"
    | "lux-intensity"
    | "pipe-diameter-sizing"
    | "hvac-delta-t"
    | "combined-gas-law"
    | "ahu-static-pressure"
    | "hvac-room-cfm"
    | "sprinkler-hydraulic"
    | "globe-valve-loss"
    | "civil-physics-bernoulli"
    | "standard-time"
    | "eoq-inventory"
    | "converter";
  metrics: Record<string, number | string>;
}

export interface CalculationResult {
  status: "ok" | "warning" | "error";
  classification: {
    label: string;
    detail: string;
    tone: "emerald" | "cyan" | "amber" | "rose";
  };
  outputs: OutputMetric[];
  normalizedInputsSi: Record<string, number>;
  formulaSteps: FormulaStep[];
  warnings: string[];
  diagram: DiagramPayload;
}

export interface PresetScenario {
  label: string;
  description: string;
  valuesSi: Record<string, number>;
}

export interface ConstantReference {
  symbol: string;
  name: string;
  value: string;
}

export interface CalculatorModule {
  slug: string;
  title: string;
  shortTitle: string;
  category: CalculatorCategory;
  summary: string;
  formulaDisplay: string;
  standards: string[];
  assumptions: string[];
  constants: ConstantReference[];
  keywords: string[];
  fields: FieldDefinition[];
  presets: PresetScenario[];
  compute: (
    inputsInCurrentUnit: Record<string, number>,
    unitSystem: UnitSystem
  ) => CalculationResult;
}

export const UnitSystemSchema = z.enum(["SI", "Imperial"]);

export const CreateSnapshotSchema = z.object({
  slug: z.string().min(1).max(64),
  unitSystem: UnitSystemSchema,
  inputs: z.record(z.string(), z.number().finite()),
  note: z.string().max(280).optional(),
});

export type CreateSnapshotInput = z.infer<typeof CreateSnapshotSchema>;

export const SnapshotOutputSchema = z.object({
  key: z.string(),
  label: z.string(),
  formatted: z.string(),
  unit: z.string(),
  isPrimary: z.boolean().optional(),
});

export const CalculationSnapshotSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  category: z.enum(["electrical", "mechanical", "civil", "converters"]),
  unitSystem: UnitSystemSchema,
  inputs: z.record(z.string(), z.number().finite()),
  outputs: z.array(SnapshotOutputSchema),
  classification: z.object({
    label: z.string(),
    detail: z.string(),
    tone: z.enum(["emerald", "cyan", "amber", "rose"]),
  }),
  standards: z.array(z.string()),
  assumptions: z.array(z.string()),
  note: z.string().optional(),
  createdAt: z.string(),
  disclaimer: z.string(),
});

export type CalculationSnapshot = z.infer<typeof CalculationSnapshotSchema>;
