import { asphaltPavingCalculator } from "./modules/civil/asphalt-paving";
import { beamUdlCalculator } from "./modules/civil/beam-udl";
import { bearingCapacityCalculator } from "./modules/civil/bearing-capacity";
import { brickworkMasonryCalculator } from "./modules/civil/brickwork-masonry";
import { cantileverBeamCalculator } from "./modules/civil/cantilever-beam";
import { civilPhysicsBernoulliCalculator } from "./modules/civil/civil-physics-bernoulli";
import { columnAxialCalculator } from "./modules/civil/column-axial";
import { concreteMixCalculator } from "./modules/civil/concrete-mix";
import { earthworkExcavationCalculator } from "./modules/civil/earthwork-excavation";
import { formworkAreaCalculator } from "./modules/civil/formwork-area";
import { manningsChannelCalculator } from "./modules/civil/mannings-channel";
import { padFootingCalculator } from "./modules/civil/pad-footing";
import { paintCoverageCalculator } from "./modules/civil/paint-coverage";
import { pipeCulvertFlowCalculator } from "./modules/civil/pipe-culvert-flow";
import { plasterMortarCalculator } from "./modules/civil/plaster-mortar";
import { rebarWeightCalculator } from "./modules/civil/rebar-weight";
import { retainingWallCalculator } from "./modules/civil/retaining-wall";
import { sectionPropertiesCalculator } from "./modules/civil/section-properties";
import { slabDesignCalculator } from "./modules/civil/slab-design";
import { slopeGradeCalculator } from "./modules/civil/slope-grade";
import { staircaseDesignCalculator } from "./modules/civil/staircase-design";
import { stormwaterRunoffCalculator } from "./modules/civil/stormwater-runoff";
import { tileFlooringCalculator } from "./modules/civil/tile-flooring";
import { truss2dCalculator } from "./modules/civil/truss-2d";
import { flowRateConverterCalculator } from "./modules/converters/flow-rate";
import { lengthForceMassConverterCalculator } from "./modules/converters/length-force-mass";
import { pressureConverterCalculator } from "./modules/converters/pressure";
import { cableBreakerSizingCalculator } from "./modules/electrical/cable-breaker-sizing";
import { luxIntensityCalculator } from "./modules/electrical/lux-intensity";
import { ohmsLawCalculator } from "./modules/electrical/ohms-law";
import { threePhasePowerCalculator } from "./modules/electrical/three-phase-power";
import { voltageDrop1pCalculator } from "./modules/electrical/voltage-drop-1p";
import { ahuStaticPressureCalculator } from "./modules/mechanical/ahu-static-pressure";
import { combinedGasLawCalculator } from "./modules/mechanical/combined-gas-law";
import { eoqInventoryCalculator } from "./modules/mechanical/eoq-inventory";
import { globeValveLossCalculator } from "./modules/mechanical/globe-valve-loss";
import { hvacDeltaTCalculator } from "./modules/mechanical/hvac-delta-t";
import { hvacRoomCfmCalculator } from "./modules/mechanical/hvac-room-cfm";
import { pipeDiameterSizingCalculator } from "./modules/mechanical/pipe-diameter-sizing";
import { pumpHydraulicCalculator } from "./modules/mechanical/pump-hydraulic";
import { reynoldsNumberCalculator } from "./modules/mechanical/reynolds-number";
import { shaftTorquePowerCalculator } from "./modules/mechanical/shaft-torque-power";
import { sprinklerHydraulicCalculator } from "./modules/mechanical/sprinkler-hydraulic";
import { standardTimeCalculator } from "./modules/mechanical/standard-time";
import type { CalculatorCategory, CalculatorModule } from "./types";

export const CALCULATOR_MODULES: CalculatorModule[] = [
  ohmsLawCalculator,
  voltageDrop1pCalculator,
  threePhasePowerCalculator,
  reynoldsNumberCalculator,
  shaftTorquePowerCalculator,
  pumpHydraulicCalculator,
  beamUdlCalculator,
  concreteMixCalculator,
  slopeGradeCalculator,
  rebarWeightCalculator,
  brickworkMasonryCalculator,
  manningsChannelCalculator,
  bearingCapacityCalculator,
  sectionPropertiesCalculator,
  cantileverBeamCalculator,
  truss2dCalculator,
  retainingWallCalculator,
  staircaseDesignCalculator,
  plasterMortarCalculator,
  earthworkExcavationCalculator,
  padFootingCalculator,
  columnAxialCalculator,
  slabDesignCalculator,
  tileFlooringCalculator,
  paintCoverageCalculator,
  formworkAreaCalculator,
  asphaltPavingCalculator,
  stormwaterRunoffCalculator,
  pipeCulvertFlowCalculator,
  civilPhysicsBernoulliCalculator,
  cableBreakerSizingCalculator,
  luxIntensityCalculator,
  pipeDiameterSizingCalculator,
  hvacDeltaTCalculator,
  combinedGasLawCalculator,
  ahuStaticPressureCalculator,
  hvacRoomCfmCalculator,
  sprinklerHydraulicCalculator,
  globeValveLossCalculator,
  standardTimeCalculator,
  eoqInventoryCalculator,
  pressureConverterCalculator,
  flowRateConverterCalculator,
  lengthForceMassConverterCalculator,
];

const MODULE_BY_SLUG = new Map<string, CalculatorModule>(
  CALCULATOR_MODULES.map((m) => [m.slug, m])
);

export const CATEGORY_META: Record<
  CalculatorCategory,
  { label: string; description: string; accentClass: string }
> = {
  electrical: {
    label: "Electrical",
    description: "Circuits, voltage drop, and three-phase power",
    accentClass: "text-teal-700 border-teal-200 bg-teal-50",
  },
  mechanical: {
    label: "Mechanical",
    description: "Fluid dynamics, rotating shafts, and hydraulics",
    accentClass: "text-emerald-700 border-emerald-200 bg-emerald-50",
  },
  civil: {
    label: "Civil & Structural",
    description: "Beams, concrete batching, and site grading",
    accentClass: "text-amber-800 border-amber-200 bg-amber-50",
  },
  converters: {
    label: "Converters",
    description: "Deterministic SI <-> Imperial unit conversions",
    accentClass: "text-sky-700 border-sky-200 bg-sky-50",
  },
};

export function getCalculatorBySlug(slug: string): CalculatorModule | undefined {
  return MODULE_BY_SLUG.get(slug);
}

export function searchCalculators(
  query: string,
  category?: CalculatorCategory | "all"
): CalculatorModule[] {
  const q = query.trim().toLowerCase();
  return CALCULATOR_MODULES.filter((calc) => {
    if (category && category !== "all" && calc.category !== category) {
      return false;
    }
    if (!q) return true;
    const haystack = [
      calc.title,
      calc.shortTitle,
      calc.slug,
      calc.summary,
      calc.category,
      ...calc.keywords,
      ...calc.standards,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });
}
