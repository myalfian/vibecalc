import type { UnitDimension, UnitSystem } from "./types";

/**
 * Exact deterministic SI -> Imperial multiplication factors.
 * To convert Imperial -> SI, divide by the factor.
 */
const SI_TO_IMPERIAL_FACTOR: Record<UnitDimension, number> = {
  none: 1,
  length_m_ft: 3.280839895013123, // 1 m = 3.28084 ft
  length_mm_in: 0.03937007874015748, // 1 mm = 1 / 25.4 in
  area_mm2_in2: 0.0015500031000062, // 1 mm^2 = 1 / 645.16 in^2
  volume_m3_yd3: 1.3079506193143922, // 1 m^3 = 1.30795 yd^3
  mass_kg_lb: 2.2046226218487757, // 1 kg = 2.20462 lb
  force_n_lbf: 0.2248089430997105, // 1 N = 0.224809 lbf
  pressure_kpa_psi: 0.14503773773020923, // 1 kPa = 0.145038 psi
  pressure_bar_psi: 14.503773773020923, // 1 bar = 14.5038 psi
  flow_lpm_gpm: 0.26417205235814845, // 1 L/min = 0.264172 US gpm
  flow_m3h_cfm: 0.5885777702110221, // 1 m^3/h = 0.588578 cfm
  velocity_ms_fts: 3.280839895013123, // 1 m/s = 3.28084 ft/s
  torque_nm_lbft: 0.7375621492772656, // 1 N·m = 0.737562 lb·ft
  power_kw_hp: 1.3410220895950279, // 1 kW = 1.341022 mechanical hp
  density_kgm3_lbft3: 0.06242796057614461, // 1 kg/m^3 = 0.062428 lb/ft^3
  viscosity_pas_cp: 1000, // 1 Pa·s = 1000 cP
  distributed_load_knm_klfft: 0.06852176585679175, // 1 kN/m = 0.068522 kip/ft
  moment_knm_kipft: 0.7375621492772656, // 1 kN·m = 0.737562 kip·ft
  deflection_mm_in: 0.03937007874015748, // 1 mm = 1 / 25.4 in
  modulus_gpa_ksi: 145.03773773020923, // 1 GPa = 145.038 ksi
  inertia_cm4_in4: 0.024025096098043095, // 1 cm^4 = 0.024025 in^4
  voltage: 1,
  current: 1,
  resistance: 1,
  power_w: 1,
  power_kw: 1,
  power_kva: 1,
  power_kvar: 1,
  percent: 1,
  rpm: 1,
  unit_weight_knm3_lbft3: 6.36588035, // 1 kN/m^3 = 6.36588 lbf/ft^3
  flow_m3s_cfs: 35.31466672148859, // 1 m^3/s = 35.3147 cfs
  mass_kgm_lbft: 0.6719689751395089, // 1 kg/m = 0.671969 lb/ft
  area_cm2_in2: 0.15500031000062, // 1 cm^2 = 0.155 in^2
  section_modulus_cm3_in3: 0.061023744094732284, // 1 cm^3 = 0.0610237 in^3
  area_m2_ft2: 10.763910416709722, // 1 m^2 = 10.76391 ft^2
  force_kn_kip: 0.2248089430997105, // 1 kN = 0.224809 kip
  stress_mpa_ksi: 0.14503773773020923, // 1 MPa = 0.145038 ksi
  mass_t_ton: 1.102311310924388, // 1 metric tonne = 1.10231 US short tons
  volume_l_gal: 0.26417205235814845, // 1 L = 0.264172 US gal
  coverage_m2l_ft2gal: 40.74583333333333, // 1 m^2/L = 40.7458 ft^2/gal
  rainfall_mmh_inh: 0.03937007874015748, // 1 mm/h = 0.03937 in/h
  area_ha_acre: 2.471053814671653, // 1 ha = 2.47105 acres
  temp_c_f: 1.8, // handled as affine in convertValue
  temp_diff_c_f: 1.8, // 1 K (Δ°C) = 1.8 Δ°F
  pressure_pa_inwg: 0.0040146307866177, // 1 Pa = 1 / 249.0889 in. w.g.
};

export function convertValue(
  value: number,
  dimension: UnitDimension,
  from: UnitSystem,
  to: UnitSystem
): number {
  if (!Number.isFinite(value)) return NaN;
  if (from === to || dimension === "none") return value;
  if (dimension === "temp_c_f") {
    return from === "SI" ? (value * 9) / 5 + 32 : ((value - 32) * 5) / 9;
  }
  const factor = SI_TO_IMPERIAL_FACTOR[dimension];
  if (from === "SI" && to === "Imperial") {
    return value * factor;
  }
  return value / factor;
}

export function roundToSigOrDec(value: number, decimals = 4): number {
  if (!Number.isFinite(value)) return NaN;
  if (Math.abs(value) < 1e-12) return 0;
  const factor = Math.pow(10, decimals);
  const rounded = Math.round(value * factor) / factor;
  return Object.is(rounded, -0) ? 0 : rounded;
}

export function formatEngineeringNumber(value: number, decimals = 3): string {
  if (!Number.isFinite(value)) return "—";
  if (Math.abs(value) < 1e-12) return "0";
  const abs = Math.abs(value);
  if (abs >= 1e6 || (abs > 0 && abs < 1e-3)) {
    return value.toExponential(decimals);
  }
  const fixed = value.toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  });
  return fixed === "-0" ? "0" : fixed;
}
