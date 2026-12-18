export interface ArticleSection {
  heading: string;
  body: string;
  bullets?: string[];
}

export interface TechnicalArticle {
  slug: string;
  title: string;
  subtitle: string;
  category: "Pumps & Piping" | "HVAC & Refrigeration" | "Fire Protection" | "Electrical & Controls";
  readTime: string;
  posterPath: string;
  posterAlt: string;
  summary: string;
  keyTakeaways: string[];
  relatedCalculators: Array<{ slug: string; label: string }>;
  sections: ArticleSection[];
}

export const TECHNICAL_ARTICLES: TechnicalArticle[] = [
  {
    slug: "centrifugal-pump-installation-piping",
    title: "Centrifugal Water Pump Installation, Piping & Strainer Essentials",
    subtitle: "Component functions, suction/discharge arrangement, and cavitation prevention",
    category: "Pumps & Piping",
    readTime: "6 min read",
    posterPath: "/posters/centrifugal-pump-installation.jpg",
    posterAlt: "Realistic engineering poster of centrifugal water pump installation and labeled piping components",
    summary:
      "A field-ready technical paper detailing centrifugal pump mounting, union connectors, check valves, isolation ball valves, priming plugs, and suction Y-strainers.",
    keyTakeaways: [
      "Always install a union connector on both suction and discharge sides so the pump can be unbolted without cutting pipe.",
      "Place a swing or spring check valve immediately after the discharge riser to prevent backflow and water-hammer on shutdown.",
      "Use a priming tee and threaded plug at the high point of the discharge riser to vent trapped air before startup.",
    ],
    relatedCalculators: [
      { slug: "pump-hydraulic", label: "Pump Hydraulic Power" },
      { slug: "pipe-diameter-sizing", label: "Pipe Diameter Sizing" },
      { slug: "globe-valve-loss", label: "Valve Head Loss" },
    ],
    sections: [
      {
        heading: "1. Foundation & Vibration Isolation",
        body: "Mount the centrifugal pump on a level concrete inertia plinth at least 150 mm above the finished floor to protect the motor housing from washdown water and floor moisture. Anchor bolts must be torqued evenly after checking shaft alignment.",
      },
      {
        heading: "2. Essential Discharge & Suction Components",
        body: "Every reliable pump installation follows a strict sequence of isolation, protection, and maintenance fittings:",
        bullets: [
          "Union Connector: Allows rapid mechanical disconnection for seal or impeller servicing.",
          "Check Valve: Prevents reverse spin of the impeller when the pump stops against static head.",
          "Tee Accessory & Threaded Plug: Provides a dedicated priming and air-bleed port.",
          "Isolation Ball / Gate Valve: Enables downstream isolation during strainer cleaning or maintenance.",
          "Suction Strainer: Protects impeller vanes from scale, weld slag, and debris.",
        ],
      },
      {
        heading: "3. Suction Piping Rules (NPSH Protection)",
        body: "Keep the suction line short, straight, and free of air pockets. Use eccentric reducers (flat-on-top) when transitioning to a smaller pump suction flange so air cannot accumulate at the impeller eye.",
      },
    ],
  },
  {
    slug: "refrigeration-cycle-subcooling-charging",
    title: "Complete AC Refrigeration Cycle, Subcooling & Vacuum Charging",
    subtitle: "Compressor, condenser, expansion valve, evaporator, and subcooling diagnostics",
    category: "HVAC & Refrigeration",
    readTime: "7 min read",
    posterPath: "/posters/refrigeration-cycle-subcooling.jpg",
    posterAlt: "Realistic cutaway poster of the complete air conditioner refrigeration cycle",
    summary:
      "Comprehensive engineering guide to the vapor-compression refrigeration cycle, high- vs. low-pressure states, subcooling verification, and deep vacuum evacuation.",
    keyTakeaways: [
      "Subcooling = Condensing Saturation Temperature − Actual Liquid Line Temperature (healthy TXV target: 5–8 K / 9–14 °F).",
      "Evacuate the refrigeration circuit below 500 microns with a two-stage vacuum pump before breaking vacuum with refrigerant.",
      "High-pressure discharge gas leaves the compressor hot (~90 °C) and rejects heat in the condenser coil before subcooling.",
    ],
    relatedCalculators: [
      { slug: "hvac-delta-t", label: "HVAC Delta T Split" },
      { slug: "combined-gas-law", label: "Combined Gas Law" },
      { slug: "hvac-room-cfm", label: "HVAC Room CFM" },
    ],
    sections: [
      {
        heading: "1. Four Core Stages of the Vapor-Compression Cycle",
        body: "Air conditioners transfer heat from indoor air to outdoor air by circulating refrigerant through four thermodynamic states:",
        bullets: [
          "Compression: Low-pressure cool vapor is compressed into high-pressure, high-temperature superheated gas.",
          "Condensation: Outdoor condenser coil + fan reject latent heat, condensing vapor into high-pressure liquid.",
          "Expansion: The TXV or capillary tube drops pressure abruptly, creating a cold liquid-vapor mixture.",
          "Evaporation: Indoor evaporator coil absorbs room heat, boiling refrigerant back into low-pressure vapor.",
        ],
      },
      {
        heading: "2. What Is Subcooling & Why It Matters",
        body: "Subcooling ensures 100% solid liquid reaches the expansion device without flash gas. Insufficient subcooling starves the evaporator; excessive subcooling indicates overcharge or restricted condenser airflow.",
      },
      {
        heading: "3. Vacuum & Charging Best Practices",
        body: "Always perform a nitrogen pressure decay test before evacuation. Connect a digital micron gauge away from the vacuum pump, pull below 500 microns, and verify a 15-minute isolation hold before weighing in refrigerant.",
      },
    ],
  },
  {
    slug: "fire-pump-deluge-commissioning",
    title: "Fire Pump Commissioning, Deluge Valves & Standpipe Sizing",
    subtitle: "NFPA 13 / NFPA 20 hydraulic acceptance testing and deluge trim components",
    category: "Fire Protection",
    readTime: "7 min read",
    posterPath: "/posters/fire-pump-deluge-commissioning.jpg",
    posterAlt: "Realistic engineering poster of a fire protection deluge valve and commissioning components",
    summary:
      "Technical paper on fire pump commissioning curves (churn, 100%, 150% flow), deluge valve trim operation, and minimum standpipe/branch feeder sizing.",
    keyTakeaways: [
      "A fire pump must deliver 100% rated flow at ≥ 100% rated pressure and 150% rated flow at ≥ 65% rated pressure.",
      "Deluge valves hold back water via pilot pressure until a solenoid valve or manual release vents the priming chamber.",
      "Never overlook elevation head (0.0981 bar/m) and remote-area friction loss in hydraulic calculations.",
    ],
    relatedCalculators: [
      { slug: "sprinkler-hydraulic", label: "Sprinkler Hydraulics" },
      { slug: "pipe-diameter-sizing", label: "Pipe Diameter Sizing" },
      { slug: "pump-hydraulic", label: "Pump Hydraulic Power" },
    ],
    sections: [
      {
        heading: "1. Deluge Valve Components & Working Principle",
        body: "In high-hazard areas (transformers, warehouses, fuel bays), open-nozzle deluge systems flood the entire zone simultaneously upon fire detection:",
        bullets: [
          "Fire Detection: Heat or smoke detectors signal the releasing control panel.",
          "Solenoid Activation: The solenoid valve opens, venting pressure from the deluge diaphragm chamber.",
          "Main Valve Opening: Supply water pushes open the clapper, flooding all open nozzles and ringing the hydraulic alarm bell.",
        ],
      },
      {
        heading: "2. Fire Pump Commissioning Checklist",
        body: "Verify suction supply pressure, jockey pump cut-in/cut-out bands, churn (0% flow) pressure, 100% rated point, and 150% overload point against the factory certified pump curve.",
      },
    ],
  },
  {
    slug: "hvac-ductwork-cleanroom-testing",
    title: "HVAC Ductwork, Cleanroom Airflow & Smoke Purge Design",
    subtitle: "ESP budgeting, diffuser selection, duct leakage testing, and fire alarm interface",
    category: "HVAC & Refrigeration",
    readTime: "6 min read",
    posterPath: "/posters/hvac-duct-cleanroom-testing.jpg",
    posterAlt: "Realistic engineering poster of HVAC AHU ductwork, diffusers, and cleanroom airflow",
    summary:
      "Practical design guide covering AHU External Static Pressure (ESP), square ceiling diffusers vs. double-deflection grilles, cleanroom ACH, and duct pressure testing.",
    keyTakeaways: [
      "ESP includes only external duct, fitting, damper, and terminal losses—AHU internal coils and filters are accounted for separately.",
      "Use square 4-way ceiling diffusers for uniform mixing in offices and double-deflection grilles for long-throw sidewall supply.",
      "Fire alarm duct smoke detectors must shut down normal AHUs or trigger dedicated smoke purge dampers per life-safety matrix.",
    ],
    relatedCalculators: [
      { slug: "ahu-static-pressure", label: "AHU Static Pressure" },
      { slug: "hvac-room-cfm", label: "HVAC Room CFM" },
      { slug: "hvac-delta-t", label: "HVAC Delta T Split" },
    ],
    sections: [
      {
        heading: "1. External Static Pressure (ESP) Accounting",
        body: "Sum the index run losses on both the return-air side (return grille + return duct) and supply-air side (supply duct + elbows/fittings + volume dampers + terminal diffuser). Dynamic fitting losses follow ΔP = K · (ρV² / 2).",
      },
      {
        heading: "2. Cleanroom Air Changes & Pressure Cascade",
        body: "Cleanrooms rely on high Air Changes per Hour (ACH) through terminal HEPA filters and positive pressure differentials (10–15 Pa) between adjacent classifications to prevent contaminant ingress.",
      },
      {
        heading: "3. Duct Leakage Testing & Smoke Purge Interface",
        body: "Before insulating concealed ductwork, seal joints and pressure-test sections using a calibrated orifice rig. Coordinate motorized fire/smoke dampers with the fire alarm cause-and-effect matrix.",
      },
    ],
  },
  {
    slug: "plate-heat-exchanger-boiler-flue",
    title: "Plate Heat Exchanger Sizing, Strainers & Boiler Flue Gas",
    subtitle: "Counterflow LMTD principles, Y-strainer protection, and boiler flue gas heat recovery",
    category: "Pumps & Piping",
    readTime: "6 min read",
    posterPath: "/posters/plate-heat-exchanger-boiler.jpg",
    posterAlt: "Realistic cutaway poster of an industrial gasketed plate heat exchanger",
    summary:
      "Engineering overview of gasketed plate heat exchanger (PHE) counterflow heat transfer, piping strainer selection, and boiler flue gas monitoring.",
    keyTakeaways: [
      "Counterflow arrangement maximizes Log Mean Temperature Difference (LMTD) and allows close temperature approaches (1–2 K).",
      "Install Y-strainers or basket strainers upstream of PHEs to prevent narrow plate channels from fouling.",
      "Monitor boiler flue gas O₂, CO, and stack temperature to optimize excess air and prevent acid dew-point corrosion.",
    ],
    relatedCalculators: [
      { slug: "globe-valve-loss", label: "Valve Head Loss" },
      { slug: "pipe-diameter-sizing", label: "Pipe Diameter Sizing" },
      { slug: "reynolds-number", label: "Reynolds Number" },
    ],
    sections: [
      {
        heading: "1. Plate Heat Exchanger Counterflow Mechanics",
        body: "Thin corrugated stainless-steel or titanium plates induce high turbulence even at low Reynolds numbers, yielding overall heat transfer coefficients (U) 3–5× higher than shell-and-tube exchangers in a compact footprint.",
      },
      {
        heading: "2. Protecting Channels with Pipe Strainers",
        body: "Because PHE plate gaps are typically 2–5 mm, upstream strainers with appropriate mesh size and blowdown valves are mandatory to maintain design pressure drop.",
      },
    ],
  },
  {
    slug: "electrical-dol-motor-control-notes",
    title: "3-Station DOL Motor Control & Essential Electrician Field Notes",
    subtitle: "Series STOP / parallel START wiring, latching contacts, and cable/breaker sizing",
    category: "Electrical & Controls",
    readTime: "6 min read",
    posterPath: "/posters/electrical-dol-motor-control.jpg",
    posterAlt: "Technical engineering poster of a 3-station DOL motor starter control wiring diagram",
    summary:
      "Complete reference for multi-station Direct-On-Line (DOL) motor control wiring, overload protection, and safe copper cable/MCB sizing.",
    keyTakeaways: [
      "All STOP pushbuttons (NC) must be wired in SERIES so pressing any emergency/stop station immediately de-energizes KM1.",
      "All START pushbuttons (NO) and the KM1 holding contact (13-14) are wired in PARALLEL so any station can latch the motor.",
      "Always size MCB breakers and copper conductors with a 1.25× continuous-load margin and verify voltage drop.",
    ],
    relatedCalculators: [
      { slug: "cable-breaker-sizing", label: "Cable & Breaker Sizing" },
      { slug: "three-phase-power", label: "Three-Phase Power" },
      { slug: "lux-intensity", label: "Lux Intensity" },
    ],
    sections: [
      {
        heading: "1. Core Wiring Rule for Multi-Station Control",
        body: "In industrial conveyors, workshops, and pump rooms, operators often require Start/Stop control from three or more remote locations. Following the fail-safe ladder rule guarantees deterministic operation:",
        bullets: [
          "Series NC Stop Chain: Opening any Stop button breaks control continuity immediately.",
          "Parallel NO Start + Holding Contact: Momentarily closing any Start button energizes coil KM1, which latches itself via auxiliary contact 13-14.",
          "Overload Protection: OLR NC contact (95-96) sits in series with the control feed to trip KM1 on sustained overcurrent.",
        ],
      },
      {
        heading: "2. Cable & Breaker Coordination",
        body: "Select cable cross-sectional area (1.0 mm² to 35 mm²) so that the MCB thermal-magnetic curve trips before the conductor insulation reaches its thermal limit.",
      },
    ],
  },
];

export function getArticleBySlug(slug: string): TechnicalArticle | undefined {
  return TECHNICAL_ARTICLES.find((a) => a.slug === slug);
}
