import { describe, expect, it } from "vitest";
import {
  convertValue,
  formatEngineeringNumber,
  roundToSigOrDec,
} from "@/calculators/units";
import type { UnitDimension } from "@/calculators/types";

describe("units engine", () => {
  const dimensions: UnitDimension[] = [
    "length_m_ft",
    "length_mm_in",
    "area_mm2_in2",
    "volume_m3_yd3",
    "mass_kg_lb",
    "force_n_lbf",
    "pressure_kpa_psi",
    "flow_lpm_gpm",
    "velocity_ms_fts",
    "torque_nm_lbft",
    "power_kw_hp",
    "density_kgm3_lbft3",
    "viscosity_pas_cp",
    "distributed_load_knm_klfft",
    "moment_knm_kipft",
    "deflection_mm_in",
    "modulus_gpa_ksi",
    "inertia_cm4_in4",
    "unit_weight_knm3_lbft3",
    "flow_m3s_cfs",
    "mass_kgm_lbft",
    "area_cm2_in2",
    "section_modulus_cm3_in3",
    "area_m2_ft2",
    "force_kn_kip",
    "stress_mpa_ksi",
    "mass_t_ton",
    "volume_l_gal",
    "coverage_m2l_ft2gal",
    "rainfall_mmh_inh",
    "area_ha_acre",
    "temp_c_f",
    "temp_diff_c_f",
    "pressure_pa_inwg",
  ];

  it.each(dimensions)("roundtrips SI -> Imperial -> SI for %s", (dim) => {
    const original = 42.5;
    const imp = convertValue(original, dim, "SI", "Imperial");
    const back = convertValue(imp, dim, "Imperial", "SI");
    expect(back).toBeCloseTo(original, 9);
  });

  it("handles zero, NaN, and Infinity deterministically", () => {
    expect(convertValue(0, "length_m_ft", "SI", "Imperial")).toBe(0);
    expect(Number.isNaN(convertValue(NaN, "length_m_ft", "SI", "Imperial"))).toBe(
      true
    );
    expect(
      Number.isNaN(convertValue(Infinity, "pressure_kpa_psi", "SI", "Imperial"))
    ).toBe(true);
  });

  it("formats engineering numbers cleanly without -0", () => {
    expect(formatEngineeringNumber(-0)).toBe("0");
    expect(formatEngineeringNumber(NaN)).toBe("—");
    expect(formatEngineeringNumber(0.0000123, 2)).toBe("1.23e-5");
    expect(roundToSigOrDec(-0.00000000000001, 4)).toBe(0);
  });
});
