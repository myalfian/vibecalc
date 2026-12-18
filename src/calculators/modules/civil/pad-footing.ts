import {
  buildErrorResult,
  makeOutputMetric,
  validateAndNormalizeInputs,
} from "../../helpers";
import type { CalculatorModule } from "../../types";
import { formatEngineeringNumber } from "../../units";

export const padFootingCalculator: CalculatorModule = {
  slug: "pad-footing",
  title: "Isolated Pad Footing Pre-Sizing",
  shortTitle: "Pad Footing",
  category: "civil",
  summary:
    "Pre-size a square reinforced concrete isolated pad footing for soil bearing, punching shear, and flexural steel.",
  formulaDisplay:
    "B_req = √(P / q_net)   |   φV_c = 0.75·0.33·√f'c·b_0·d   |   M_u = q_u·B·((B−c)/2)² / 2",
  standards: ["ACI 318-19 (Ch. 13 & 22)", "Eurocode 2 / BS 8110 Pre-Sizing"],
  assumptions: [
    "Concentric axial service load on a square pad footing (B × B) supporting a square column (c × c).",
    "Concrete unit weight γ_c = 24 kN/m³ deducted from allowable bearing to get net soil pressure.",
    "Factored load approximated as P_u = 1.40 × P_service; effective depth d = h − 75 mm.",
  ],
  constants: [
    { symbol: "γ_c", name: "Reinforced Concrete Unit Weight", value: "24 kN/m³" },
    { symbol: "φ_v", name: "Shear Strength Reduction (ACI)", value: "0.75" },
  ],
  keywords: [
    "pad footing",
    "isolated footing",
    "foundation",
    "punching shear",
    "aci 318",
    "concrete footing",
  ],
  fields: [
    {
      key: "axialLoad",
      label: "Service Axial Load",
      symbol: "P",
      siUnit: "kN",
      imperialUnit: "kip",
      defaultSi: 900,
      min: 20,
      max: 15000,
      step: 25,
      unitDimension: "force_kn_kip",
      allowZero: false,
    },
    {
      key: "columnSize",
      label: "Square Column Width",
      symbol: "c",
      siUnit: "mm",
      imperialUnit: "in",
      defaultSi: 400,
      min: 150,
      max: 1500,
      step: 25,
      unitDimension: "length_mm_in",
      allowZero: false,
    },
    {
      key: "allowableBearing",
      label: "Allowable Bearing Pressure",
      symbol: "q_a",
      siUnit: "kPa",
      imperialUnit: "psi",
      defaultSi: 200,
      min: 40,
      max: 1200,
      step: 10,
      unitDimension: "pressure_kpa_psi",
      allowZero: false,
    },
    {
      key: "thickness",
      label: "Footing Thickness",
      symbol: "h",
      siUnit: "mm",
      imperialUnit: "in",
      defaultSi: 450,
      min: 200,
      max: 1800,
      step: 25,
      unitDimension: "length_mm_in",
      allowZero: false,
    },
    {
      key: "concreteFc",
      label: "Concrete Strength",
      symbol: "f'c",
      siUnit: "MPa",
      imperialUnit: "ksi",
      defaultSi: 25,
      min: 17,
      max: 60,
      step: 1,
      unitDimension: "stress_mpa_ksi",
      allowZero: false,
    },
    {
      key: "steelFy",
      label: "Rebar Yield Strength",
      symbol: "f_y",
      siUnit: "MPa",
      imperialUnit: "ksi",
      defaultSi: 420,
      min: 250,
      max: 550,
      step: 10,
      unitDimension: "stress_mpa_ksi",
      allowZero: false,
    },
  ],
  presets: [
    {
      label: "Standard Building Column (900 kN, qa=200 kPa)",
      description: "400 mm column on 450 mm thick pad footing",
      valuesSi: {
        axialLoad: 900,
        columnSize: 400,
        allowableBearing: 200,
        thickness: 450,
        concreteFc: 25,
        steelFy: 420,
      },
    },
    {
      label: "Heavy Frame Column (2200 kN, qa=250 kPa)",
      description: "500 mm column on 650 mm thick pad footing",
      valuesSi: {
        axialLoad: 2200,
        columnSize: 500,
        allowableBearing: 250,
        thickness: 650,
        concreteFc: 30,
        steelFy: 420,
      },
    },
  ],
  compute(inputs, unitSystem) {
    const norm = validateAndNormalizeInputs(this.fields, inputs, unitSystem);
    if (!norm.ok) {
      return buildErrorResult(norm.errors, norm.siInputs, "pad-footing");
    }

    const P = norm.siInputs["axialLoad"] ?? 900; // kN
    const cMm = norm.siInputs["columnSize"] ?? 400; // mm
    const qAllow = norm.siInputs["allowableBearing"] ?? 200; // kPa
    const hMm = norm.siInputs["thickness"] ?? 450; // mm
    const fc = norm.siInputs["concreteFc"] ?? 25; // MPa
    const fy = norm.siInputs["steelFy"] ?? 420; // MPa

    const dMm = hMm - 75;
    if (dMm <= 50) {
      return buildErrorResult(
        ["Footing thickness must be > 125 mm to provide at least 50 mm effective depth (d = h − 75 mm)."],
        norm.siInputs,
        "pad-footing"
      );
    }

    const selfWeightPressure = 24 * (hMm / 1000); // kPa
    const qNet = qAllow - selfWeightPressure;
    if (qNet <= 0) {
      return buildErrorResult(
        ["Allowable bearing pressure must exceed footing self-weight pressure (24·h)."],
        norm.siInputs,
        "pad-footing"
      );
    }

    const areaReq = P / qNet; // m^2
    const bReq = Math.sqrt(areaReq); // m
    // Round up to nearest 50 mm for practical construction
    const bDesign = Math.ceil(bReq / 0.05) * 0.05; // m
    const cM = cMm / 1000;
    const dM = dMm / 1000;

    if (bDesign <= cM) {
      norm.warnings.push("Required footing width is smaller than column width; using minimum c + 0.30 m.");
    }
    const B = Math.max(bDesign, cM + 0.3);

    const Pu = 1.4 * P; // kN
    const qu = Pu / (B * B); // kPa

    // Two-way punching shear at d/2 from column face
    const b0Mm = 4 * (cMm + dMm);
    const punchAreaM2 = Math.pow(cM + dM, 2);
    const Vu = Math.max(0, Pu - qu * punchAreaM2); // kN
    const phiVc = (0.75 * 0.33 * Math.sqrt(fc) * b0Mm * dMm) / 1000; // kN
    const punchRatio = phiVc > 0 ? (Vu / phiVc) * 100 : 999;

    // Flexural moment at column face
    const arm = Math.max(0, (B - cM) / 2); // m
    const Mu = (qu * B * arm * arm) / 2; // kN·m
    const AsReq = (Mu * 1e6) / (0.9 * fy * 0.9 * dMm); // mm^2 across full width B
    const AsMin = 0.0018 * (B * 1000) * hMm; // mm^2
    const AsDesign = Math.max(AsReq, AsMin);

    let classification: {
      label: string;
      detail: string;
      tone: "emerald" | "cyan" | "amber" | "rose";
    };
    if (punchRatio > 100) {
      classification = {
        label: "Punching Shear Exceeded (> 100%)",
        detail: "Increase footing thickness h or concrete strength f'c to satisfy two-way punching shear.",
        tone: "rose",
      };
    } else if (punchRatio > 85) {
      classification = {
        label: "High Shear Utilization (85–100%)",
        detail: "Punching shear is near capacity; consider increasing thickness by 50 mm.",
        tone: "amber",
      };
    } else {
      classification = {
        label: "Adequate Pre-Sizing (Shear OK)",
        detail: "Bearing area and two-way punching shear satisfy preliminary ACI 318 checks.",
        tone: "emerald",
      };
    }

    return {
      status: punchRatio > 100 ? "warning" : norm.warnings.length > 0 ? "warning" : "ok",
      classification,
      outputs: [
        makeOutputMetric({
          key: "footingSize",
          label: "Recommended Square Size (B)",
          siValue: B,
          siUnit: "m",
          imperialUnit: "ft",
          dimension: "length_m_ft",
          unitSystem,
          decimals: 2,
          isPrimary: true,
          status: punchRatio > 100 ? "warning" : "good",
        }),
        makeOutputMetric({
          key: "punchingUtil",
          label: "Punching Shear Utilization",
          siValue: punchRatio,
          siUnit: "%",
          imperialUnit: "%",
          dimension: "percent",
          unitSystem,
          decimals: 1,
          status: punchRatio > 100 ? "critical" : punchRatio > 85 ? "warning" : "good",
        }),
        makeOutputMetric({
          key: "flexuralMoment",
          label: "Factored Moment at Face (Mu)",
          siValue: Mu,
          siUnit: "kN·m",
          imperialUnit: "kip·ft",
          dimension: "moment_knm_kipft",
          unitSystem,
          decimals: 1,
        }),
        makeOutputMetric({
          key: "steelArea",
          label: "Required Steel Area (As, each way)",
          siValue: AsDesign,
          siUnit: "mm²",
          imperialUnit: "in²",
          dimension: "area_mm2_in2",
          unitSystem,
          decimals: 0,
        }),
      ],
      normalizedInputsSi: norm.siInputs,
      formulaSteps: [
        {
          stage: "validate",
          title: "Input Validation",
          expression: `P=${formatEngineeringNumber(P, 0)} kN, c=${cMm} mm, h=${hMm} mm (d=${dMm} mm)`,
          result: "Valid",
        },
        {
          stage: "normalize",
          title: "Net Bearing & Plan Size",
          expression: `q_net = ${formatEngineeringNumber(qAllow, 1)} − ${formatEngineeringNumber(selfWeightPressure, 1)} = ${formatEngineeringNumber(qNet, 1)} kPa`,
          result: `B = ${formatEngineeringNumber(B, 2)} m`,
        },
        {
          stage: "compute",
          title: "Punching Shear & Flexure",
          expression: `Vu=${formatEngineeringNumber(Vu, 1)} kN vs φVc=${formatEngineeringNumber(phiVc, 1)} kN | Mu=${formatEngineeringNumber(Mu, 1)} kN·m`,
          result: `As = ${formatEngineeringNumber(AsDesign, 0)} mm²`,
        },
        {
          stage: "classify",
          title: "Shear Adequacy",
          expression: `Vu / φVc = ${formatEngineeringNumber(punchRatio, 1)}%`,
          result: classification.label,
        },
      ],
      warnings: norm.warnings,
      diagram: {
        kind: "pad-footing",
        metrics: {
          B,
          cM,
          hMm,
          punchRatio,
        },
      },
    };
  },
};
