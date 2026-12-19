import { describe, expect, it } from "vitest";
import { CALCULATOR_MODULES, getCalculatorBySlug } from "@/calculators/registry";
import { convertValue } from "@/calculators/units";

describe("calculator modules", () => {
  it("registers all 44 expected calculators", () => {
    expect(CALCULATOR_MODULES).toHaveLength(44);
  });

  it.each(CALCULATOR_MODULES.map((m) => [m.slug, m]))(
    "%s computes valid 4-stage pipeline for default inputs",
    (_slug, calc) => {
      const defaults: Record<string, number> = {};
      for (const f of calc.fields) {
        defaults[f.key] = f.defaultSi;
      }
      const res = calc.compute(defaults, "SI");
      expect(res.status).not.toBe("error");
      expect(res.outputs.length).toBeGreaterThan(0);
      expect(res.formulaSteps.map((s) => s.stage)).toEqual([
        "validate",
        "normalize",
        "compute",
        "classify",
      ]);
    }
  );

  it.each(CALCULATOR_MODULES.map((m) => [m.slug, m]))(
    "%s rejects NaN and negative inputs cleanly",
    (_slug, calc) => {
      const badInputs: Record<string, number> = {};
      for (const f of calc.fields) {
        badInputs[f.key] = NaN;
      }
      const nanRes = calc.compute(badInputs, "SI");
      expect(nanRes.status).toBe("error");
      expect(nanRes.outputs).toHaveLength(0);

      const negInputs: Record<string, number> = {};
      for (const f of calc.fields) {
        negInputs[f.key] = -10;
      }
      const negRes = calc.compute(negInputs, "SI");
      expect(negRes.status).toBe("error");
    }
  );

  it("computes exact Ohm's Law and rejects zero resistance", () => {
    const ohms = getCalculatorBySlug("ohms-law")!;
    const ok = ohms.compute({ voltage: 24, resistance: 12 }, "SI");
    expect(ok.outputs.find((o) => o.key === "current")?.siValue).toBeCloseTo(2, 6);
    expect(ok.outputs.find((o) => o.key === "power")?.siValue).toBeCloseTo(48, 6);

    const zeroR = ohms.compute({ voltage: 24, resistance: 0 }, "SI");
    expect(zeroR.status).toBe("error");
  });

  it("computes Reynolds number and classifies laminar vs turbulent", () => {
    const reCalc = getCalculatorBySlug("reynolds-number")!;
    const turb = reCalc.compute(
      { density: 998.2, velocity: 1.8, diameter: 50, viscosity: 0.001002 },
      "SI"
    );
    const reVal = turb.outputs.find((o) => o.key === "reynolds")?.siValue ?? 0;
    expect(reVal).toBeCloseTo(89658.68, 1);
    expect(turb.classification.label).toContain("Turbulent");

    const lam = reCalc.compute(
      { density: 880, velocity: 0.5, diameter: 25, viscosity: 0.29 },
      "SI"
    );
    expect(lam.classification.label).toContain("Laminar");
  });

  it("preserves physical invariance between SI and Imperial for beam-udl", () => {
    const beam = getCalculatorBySlug("beam-udl")!;
    const siInputs = { span: 6, load: 12, modulus: 200, inertia: 8360 };
    const siRes = beam.compute(siInputs, "SI");

    const impInputs: Record<string, number> = {};
    for (const f of beam.fields) {
      impInputs[f.key] = convertValue(
        siInputs[f.key as keyof typeof siInputs],
        f.unitDimension,
        "SI",
        "Imperial"
      );
    }
    const impRes = beam.compute(impInputs, "Imperial");

    const mSi = siRes.outputs.find((o) => o.key === "maxMoment")!.siValue;
    const mImp = impRes.outputs.find((o) => o.key === "maxMoment")!.siValue;
    expect(mImp).toBeCloseTo(mSi, 4);

    const vSi = siRes.outputs.find((o) => o.key === "maxShear")!.siValue;
    const vImp = impRes.outputs.find((o) => o.key === "maxShear")!.siValue;
    expect(vImp).toBeCloseTo(vSi, 4);
  });

  it("computes pad-footing, column-axial, and slab-design within expected bounds", () => {
    const pad = getCalculatorBySlug("pad-footing")!;
    const padRes = pad.compute(
      {
        axialLoad: 900,
        columnSize: 400,
        allowableBearing: 200,
        thickness: 450,
        concreteFc: 25,
        steelFy: 420,
      },
      "SI"
    );
    expect(padRes.status).toBe("ok");
    expect(padRes.outputs.find((o) => o.key === "footingSize")?.siValue).toBeCloseTo(2.2, 2);

    const col = getCalculatorBySlug("column-axial")!;
    const colRes = col.compute(
      {
        width: 400,
        depth: 400,
        unsupportedLength: 3.5,
        concreteFc: 30,
        steelFy: 420,
        rebarRatio: 1.5,
        factoredLoad: 1800,
      },
      "SI"
    );
    expect(colRes.status).not.toBe("error");
    expect(colRes.outputs.find((o) => o.key === "designCapacity")?.siValue).toBeGreaterThan(2000);

    const slab = getCalculatorBySlug("slab-design")!;
    const slabRes = slab.compute(
      {
        shortSpan: 2.8,
        longSpan: 7.5,
        deadLoad: 4.5,
        liveLoad: 4.0,
        thickness: 150,
        steelFy: 420,
      },
      "SI"
    );
    expect(slabRes.classification.label).toContain("One-Way");
  });

  it("computes stormwater-runoff and pipe-culvert-flow accurately", () => {
    const runoff = getCalculatorBySlug("stormwater-runoff")!;
    const rRes = runoff.compute(
      { runoffCoeff: 0.8, rainfallIntensity: 90, catchmentArea: 2.0 },
      "SI"
    );
    // Q = 0.8 * 90 * 2.0 / 360 = 0.4 m3/s
    expect(rRes.outputs.find((o) => o.key === "peakDischarge")?.siValue).toBeCloseTo(0.4, 6);

    const pipe = getCalculatorBySlug("pipe-culvert-flow")!;
    const pRes = pipe.compute(
      { diameter: 600, fillRatio: 75, slope: 0.5, manningN: 0.013 },
      "SI"
    );
    expect(pRes.status).toBe("ok");
    expect(pRes.outputs.find((o) => o.key === "velocity")?.siValue).toBeGreaterThan(0.75);
  });

  it("computes lux-intensity, ahu-static-pressure, and globe-valve-loss accurately", () => {
    const lux = getCalculatorBySlug("lux-intensity")!;
    const luxRes = lux.compute(
      {
        roomLength: 5,
        roomWidth: 4,
        fixtureCount: 4,
        lumensPerFixture: 2000,
        utilizationFactor: 0.7,
        maintenanceFactor: 0.8,
      },
      "SI"
    );
    expect(luxRes.outputs.find((o) => o.key === "realisticLux")?.siValue).toBeCloseTo(224, 4);

    const esp = getCalculatorBySlug("ahu-static-pressure")!;
    const espRes = esp.compute(
      {
        returnDuctLoss: 20,
        returnGrilleLoss: 15,
        supplyDuctLoss: 36,
        fittingsLoss: 40,
        damperLoss: 15,
        diffuserLoss: 25,
      },
      "SI"
    );
    expect(espRes.outputs.find((o) => o.key === "totalEsp")?.siValue).toBeCloseTo(151, 4);

    const valve = getCalculatorBySlug("globe-valve-loss")!;
    const valveRes = valve.compute(
      {
        flowRateLpm: 800,
        diameterMm: 152.4,
        density: 1000,
        viscosity: 0.001,
        lossCoeffK: 20,
      },
      "SI"
    );
    expect(valveRes.outputs.find((o) => o.key === "pressureDrop")?.siValue).toBeCloseTo(5.33, 1);
  });

  it("computes standard-time and eoq-inventory accurately", () => {
    const st = getCalculatorBySlug("standard-time")!;
    const stRes = st.compute(
      { observedTime: 2.0, ratingFactorPct: 110, allowancePct: 15 },
      "SI"
    );
    expect(stRes.outputs.find((o) => o.key === "normalTime")?.siValue).toBeCloseTo(2.2, 4);
    expect(stRes.outputs.find((o) => o.key === "standardTime")?.siValue).toBeCloseTo(2.53, 4);

    const eoq = getCalculatorBySlug("eoq-inventory")!;
    const eoqRes = eoq.compute(
      {
        annualDemand: 10000,
        orderCost: 200000,
        holdingCost: 1000,
        leadTimeDays: 5,
        safetyStock: 150,
      },
      "SI"
    );
    expect(eoqRes.outputs.find((o) => o.key === "eoq")?.siValue).toBeCloseTo(2000, 4);
  });

  it("computes Terzaghi bearing capacity for undrained clay (phi = 0)", () => {
    const bearing = getCalculatorBySlug("bearing-capacity")!;
    const res = bearing.compute(
      {
        width: 2.0,
        depth: 1.0,
        unitWeight: 17.5,
        cohesion: 35,
        frictionAngle: 0,
        safetyFactor: 3.0,
      },
      "SI"
    );
    // q_u = 35 * 5.7 + 17.5 * 1.0 * 1.0 + 0 = 217 kPa; q_allow = 217 / 3 = 72.333 kPa
    expect(res.outputs.find((o) => o.key === "qUlt")?.siValue).toBeCloseTo(217, 2);
    expect(res.outputs.find((o) => o.key === "qAllow")?.siValue).toBeCloseTo(72.333, 2);
  });

  it("validates I-beam geometric bounds and computes 2D truss axial forces", () => {
    const sec = getCalculatorBySlug("section-properties")!;
    const badSec = sec.compute(
      { depth: 20, flangeWidth: 100, flangeThickness: 12, webThickness: 6 },
      "SI"
    );
    expect(badSec.status).toBe("error");

    const truss = getCalculatorBySlug("truss-2d")!;
    const trussRes = truss.compute({ span: 8, height: 2, apexLoad: 20 }, "SI");
    // halfSpan = 4, height = 2 => tan(theta) = 0.5, sin(theta) = 2 / sqrt(20)
    expect(trussRes.outputs.find((o) => o.key === "tieTension")?.siValue).toBeCloseTo(20, 2);
    expect(trussRes.outputs.find((o) => o.key === "chordCompression")?.siValue).toBeCloseTo(22.3607, 2);
  });

  it("computes Rankine retaining wall Ka and staircase riser count", () => {
    const wall = getCalculatorBySlug("retaining-wall")!;
    const wallRes = wall.compute(
      { height: 3.5, baseWidth: 2.2, soilWeight: 18, frictionAngle: 30 },
      "SI"
    );
    // For phi = 30 deg, Ka = (1 - 0.5)/(1 + 0.5) = 1/3
    expect(wallRes.outputs.find((o) => o.key === "ka")?.siValue).toBeCloseTo(1 / 3, 4);

    const stair = getCalculatorBySlug("staircase-design")!;
    const stairRes = stair.compute(
      { floorHeight: 3.15, targetRiser: 175, treadDepth: 275, stairWidth: 1.2, waistThickness: 150 },
      "SI"
    );
    expect(stairRes.outputs.find((o) => o.key === "numRisers")?.siValue).toBe(18);
  });
});
