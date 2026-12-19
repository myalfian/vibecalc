import type { ArticleDiagramKind } from "@/components/ArticleAnimatedDiagram";

export interface ArticleSection {
  heading: string;
  body: string;
  formulaCallout?: string;
  bullets?: string[];
  table?: {
    headers: string[];
    rows: string[][];
  };
}

export interface ArticleCaseStudy {
  title: string;
  problem: string;
  steps: string[];
}

export interface ArticleReference {
  author: string;
  date: string;
  format: string;
  summary: string;
  url: string;
}

export interface TechnicalArticle {
  slug: string;
  title: string;
  subtitle: string;
  category:
    | "Pumps & Piping"
    | "HVAC & Refrigeration"
    | "Fire Protection"
    | "Electrical & Controls"
    | "PLC & Automation"
    | "Mechanical & CAD"
    | "Mechatronics & Systems"
    | "Engineering & Maintenance"
    | "AI & Productivity"
    | "Applied Science"
    | "Industrial Engineering"
    | "Business & Tutorials";
  readTime: string;
  posterPath: string;
  posterAlt: string;
  diagramKind?: ArticleDiagramKind;
  summary: string;
  keyTakeaways: string[];
  relatedCalculators: Array<{ slug: string; label: string }>;
  sections: ArticleSection[];
  caseStudies?: ArticleCaseStudy[];
  closingSummary?: string;
  references?: ArticleReference[];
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
  {
    slug: "plc-portfolio-24v-wiring-panel",
    title: "PLC Control Panel Assembly, 24V DC Wiring & Portfolio Workflow",
    subtitle: "DIN rail, 10A MCB, 24V DC PSU, pump/level control schematics, and Factory I/O + CODESYS + Ignition",
    category: "PLC & Automation",
    readTime: "8 min read",
    posterPath: "/posters/plc-control-panel-wiring.jpg",
    posterAlt: "Realistic industrial PLC automation control panel with 10A MCB, 24V DC PSU, PLC CPU, relays, and KM1/KM2 contactors",
    diagramKind: "plc-24v-wiring",
    summary:
      "Panduan lengkap merakit panel kontrol otomasi 24V DC dari DIN rail, MCB 10A, power supply 24V DC, proteksi sisi DC, skematik pompa/level air, hingga membangun proyek portofolio PLC dengan Factory I/O, CODESYS, dan HMI Ignition.",
    keyTakeaways: [
      "Susun portofolio kerja PLC secara profesional: I/O list terstruktur, skematik listrik standar, simulasi 3D di Factory I/O, ladder logic di CODESYS, dan visualisasi HMI Ignition.",
      "Terapkan kode warna wiring konsisten serta proteksi terpisah pada sisi AC (MCB 10A) dan sisi 24V DC sebelum menuju input/output PLC, relay, dan koil kontaktor.",
      "Pisahkan sinyal kontrol 24V DC dari jalur daya motor 3-fasa untuk mencegah interferensi elektromagnetik (EMI).",
    ],
    relatedCalculators: [
      { slug: "cable-breaker-sizing", label: "Cable & Breaker Sizing" },
      { slug: "ohms-law", label: "Ohm's Law & Power" },
      { slug: "three-phase-power", label: "Three-Phase Power" },
    ],
    sections: [
      {
        heading: "1. Arsitektur Panel Kontrol 24V DC",
        body: "Perakitan panel otomasi sederhana dimulai dengan pemasangan DIN rail pada backplate, terminal block berurutan, MCB 10A sebagai proteksi utama AC, power supply 24V DC, fuse/breaker khusus sisi DC, PLC Siemens/modular, relay perantara, dan kontaktor daya menuju motor.",
        bullets: [
          "Tahap 1 — Daya & Proteksi: Suplai AC masuk melalui MCB 10A menuju Power Supply 24V DC.",
          "Tahap 2 — Kontrol Logika: 24V DC menyuplai CPU PLC, sensor level air/float switch, dan pushbutton.",
          "Tahap 3 — Aktuasi Daya: Output PLC menggerakkan relay/koil kontaktor KM1 agar motor pompa beroperasi aman.",
        ],
      },
      {
        heading: "2. Skematik Kontrol Pompa & Kode Warna Wiring",
        body: "Untuk kontrol pompa/level air berbasis PLC 24V DC, gunakan kode warna kabel yang jelas (misal biru/biru-putih untuk 0V/24V DC kontrol, coklat/hitam untuk fasa daya, hijau-kuning untuk PE grounding) dan lengkapi terminal dengan ferrule serta label wire-marker.",
      },
      {
        heading: "3. Membangun Portofolio PLC & Controls",
        body: "Agar proyek siap dipresentasikan ke rekruter industri, dokumentasikan alur end-to-end: (1) Daftar I/O (DI/DO/AI/AO), (2) Skematik wiring listrik, (3) Program Ladder/ST di CODESYS, (4) Simulasi plant fisik di Factory I/O, dan (5) Layar supervisory HMI di Ignition.",
      },
    ],
    references: [
      {
        author: "Code PLC",
        date: "20 Sep 2026",
        format: "Video",
        summary: "Proyek portofolio PLC & controls memakai Factory I/O, daftar I/O, skematik listrik, ladder CODESYS, dan HMI Ignition.",
        url: "https://www.facebook.com/reel/914512048128634/",
      },
      {
        author: "electrica pro",
        date: "11 Des 2026",
        format: "Video",
        summary: "Animasi wiring sistem kontrol listrik bertahap dari 24V DC PSU ke PLC, relay, kontaktor, hingga motor.",
        url: "https://www.facebook.com/reel/1186825070407855/",
      },
      {
        author: "Electrical & Automation",
        date: "7 Agu 2026",
        format: "Gambar",
        summary: "Skematik kontrol PLC 24V DC untuk pompa/level air lengkap dengan kode warna wiring dan proteksi.",
        url: "https://www.facebook.com/yoitubeelectricalandautomation/posts/pfbid02q1512vPwk9nqVDo6HvpmPw88AgbKCdEX8KCsyJqPxQydgpdYwzajJfudCbvD1RY5l",
      },
      {
        author: "Mach 1 Mechatronics Academy",
        date: "15 Jun 2026",
        format: "Video",
        summary: "Merakit panel kontrol otomasi sederhana: DIN rail, terminal, breaker 10A, PSU 24V DC, PLC Siemens, dan proteksi DC.",
        url: "https://www.facebook.com/reel/2422415224905462/",
      },
    ],
  },
  {
    slug: "siemens-plc-tia-portal-s7-programming",
    title: "Siemens S7-1200 TIA Portal V19 & S7-200 Forward-Reverse Ladder",
    subtitle: "Konfigurasi timer TP/TON 2 detik, interlock kontaktor KM1/KM2, download Ethernet, dan uji panel",
    category: "PLC & Automation",
    readTime: "7 min read",
    posterPath: "/posters/plc-control-panel-wiring.jpg",
    posterAlt: "Siemens PLC control panel with dual reversing contactors and DIN rail wiring",
    diagramKind: "plc-timer-ladder",
    summary:
      "Alur lengkap pemrograman PLC Siemens dari pemilihan software per merek, konfigurasi hardware S7-1200 di TIA Portal V19, ladder timer TP/TON, hingga wiring forward-reverse S7-200 dengan interlock kontaktor.",
    keyTakeaways: [
      "Pada wiring Forward-Reverse (S7-200), pasang interlock elektrik (kontak NC KM2 di jalur koil KM1 dan sebaliknya) plus interlock mekanis agar hubung singkat antar-fasa mustahil terjadi.",
      "Gunakan blok timer TON / TP dengan preset T#2S di TIA Portal V19 untuk menghasilkan pulsa kedip LED Q0.0 berinterval 2 detik.",
      "Selalu lakukan uji dry-run di panel setelah download program via Ethernet sebelum menghubungkan beban motor penuh.",
    ],
    relatedCalculators: [
      { slug: "three-phase-power", label: "Three-Phase Power" },
      { slug: "cable-breaker-sizing", label: "Cable & Breaker Sizing" },
      { slug: "voltage-drop-1p", label: "Voltage Drop" },
    ],
    sections: [
      {
        heading: "1. Workflow Pembuatan Program PLC",
        body: "Mulai dari memastikan skematik wiring lapangan, memilih software pemrograman sesuai merek PLC (TIA Portal untuk Siemens S7-1200/1500, STEP 7-Micro/WIN untuk S7-200, GX Works untuk Mitsubishi, CX-Programmer/Sysmac untuk Omron), menyusun ladder start/stop motor, download ke CPU, lalu pengujian I/O.",
      },
      {
        heading: "2. Konfigurasi TIA Portal V19 & Timer TP/TON (S7-1200)",
        body: "Tambahkan tipe CPU S7-1200 yang sesuai pada Device Configuration, atur alamat IP Ethernet PC dan PLC pada subnet yang sama, buat rung ladder dengan instruksi Timer TON/TP berdurasi 2 detik (T#2S) untuk mengedipkan lampu indikator LED panel, lalu Download to Device dan pantau status online.",
      },
      {
        heading: "3. Wiring Forward-Reverse Motor dengan Siemens S7-200",
        body: "Gunakan MCB proteksi, pushbutton Start Forward, Start Reverse, dan Stop (NC) yang terhubung ke input PLC S7-200. Dua output PLC menggerakkan dua kontaktor (KM1 maju, KM2 mundur dengan dua fasa ditukar) yang saling terkunci secara interlock.",
      },
    ],
    references: [
      {
        author: "Electricity electronic",
        date: "30 Jun 2026",
        format: "Video",
        summary: "Konfigurasi Siemens S7-1200 di TIA Portal V19, ladder timer TP/TON untuk LED berkedip 2 detik, download Ethernet, dan uji panel.",
        url: "https://www.facebook.com/reel/1643973933335018/",
      },
      {
        author: "Electronic Components",
        date: "7 Jul 2025",
        format: "Video",
        summary: "Diagram wiring forward-reverse motor dengan PLC Siemens S7-200, MCB, dua kontaktor, dan pushbutton.",
        url: "https://www.facebook.com/electroniccomponentsofficial/videos/733938199249785/",
      },
      {
        author: "Electrical wifi",
        date: "5 Nov 2025",
        format: "Video",
        summary: "Langkah membuat program PLC dari wiring, pilihan software per merek, ladder start/stop motor, download, dan pengujian.",
        url: "https://www.facebook.com/reel/697498909634628/",
      },
    ],
  },
  {
    slug: "pump-shaft-alignment-solidworks-boiler",
    title: "Shaft Alignment, Flange Coupling CAD, Supercritical Boiler & Machining",
    subtitle: "Koreksi shim pompa–motor, pemodelan SOLIDWORKS Ø80 mm, siklus boiler supercritical, porting head & laser cutting",
    category: "Mechanical & CAD",
    readTime: "8 min read",
    posterPath: "/posters/pump-shaft-alignment-boiler.jpg",
    posterAlt: "Realistic mechanical poster showing centrifugal pump-motor shaft alignment with shims and a supercritical power plant boiler cutaway",
    diagramKind: "shaft-alignment-boiler",
    summary:
      "Catatan lapangan mekanikal: menyelaraskan poros pompa–coupling–motor dengan shim, memodelkan flange coupling Ø80 mm di SOLIDWORKS, memahami alur boiler supercritical, hingga teknik porting cylinder head dan laser cutting akrilik.",
    keyTakeaways: [
      "Jika poros motor terlihat miring terhadap centerline pompa, lakukan koreksi tinggi kaki motor memakai stainless steel shim hingga deviasi angular dan offset masuk toleransi.",
      "Pemodelan flange coupling Ø80 mm di SOLIDWORKS dimulai dari sketch profil 2D presisi, extrude/revolve, lalu pola melingkar (circular pattern) lubang baut pengikat.",
      "Pada boiler supercritical, air umpan dipanaskan bertahap di Economiser → Waterwall → Superheater → Turbin HP → Reheater, sementara gas buang memanaskan udara masuk di Air Pre-Heater.",
    ],
    relatedCalculators: [
      { slug: "shaft-torque-power", label: "Shaft Torque & Power" },
      { slug: "pump-hydraulic", label: "Pump Hydraulic Power" },
      { slug: "section-properties", label: "Section Properties" },
    ],
    sections: [
      {
        heading: "1. Pump–Coupling–Motor Alignment & Shimming",
        body: "Misalignment antara pompa sentrifugal dan motor penggerak memicu getaran berlebih, keausan bearing dini, serta kebocoran mechanical seal. Ukur celah/offset pada coupling dengan dial indicator atau laser alignment, lalu tambahkan shim presisi di bawah kaki motor yang lebih rendah atau miring.",
      },
      {
        heading: "2. Desain Flange Coupling Ø80 mm di SOLIDWORKS",
        body: "Mulai dari pembuatan sketch lingkaran luar Ø80 mm dan diameter poros/hub, berikan fitur Revolve Boss atau Extrude, tambahkan alur pasak (keyway), lalu buat pola baut melingkar agar kedua belah coupling dapat dikencangkan simetris.",
      },
      {
        heading: "3. Siklus Boiler Pembangkit Supercritical & Workshop Fabrikasi",
        body: "Pada pembangkit listrik supercritical, tidak terjadi pendidihan dua fasa konvensional; air berubah mulus menjadi uap bertekanan sangat tinggi melalui Economiser, Evaporator/Waterwall, Superheater, dan Reheater untuk efisiensi termal maksimal. Di sisi fabrikasi bengkel, porting cylinder head memakai rotary tool dengan penerangan dari ruang bakar untuk memeriksa keseragaman port, sedangkan pembuatan plakat akrilik menggunakan alur desain vektor → laser cutting & engraving.",
      },
    ],
    references: [
      {
        author: "Afrian Ginting",
        date: "6 Des 2026",
        format: "Gambar",
        summary: "Kuis alignment pompa-coupling-motor; motor miring terhadap centerline sehingga memerlukan penambahan shim.",
        url: "https://www.facebook.com/afrian.ginting.2025/posts/pfbid02iBDS1DKEaE17GgPxvhRWudm8fuD2t4F185PYxk3owLWCvvFy66JmpYqTfq9rDBfyl",
      },
      {
        author: "Afrian Ginting",
        date: "4 Jun 2026",
        format: "Gambar",
        summary: "Desain flange coupling di SOLIDWORKS dari sketch diameter 80 mm hingga model 3D lengkap dengan baut.",
        url: "https://www.facebook.com/afrian.ginting.2025/posts/pfbid0Hq1XymXWuZfPxsvs53ymY3gPXQQdS2CbXPgaaqUhvGiXYo5n4avWH6gNv9b21FoBl",
      },
      {
        author: "Afrian Ginting",
        date: "19 Okt 2026",
        format: "Video",
        summary: "Animasi cutaway boiler pembangkit supercritical: alur air, steam, superheater, reheater, economiser, dan air pre-heater.",
        url: "https://www.facebook.com/reel/2081644973224440/",
      },
      {
        author: "Dede Dem",
        date: "24 Nov 2026",
        format: "Video",
        summary: "Demo porting cylinder head dengan rotary tool dan pencahayaan dari ruang bakar untuk melihat profil port.",
        url: "https://www.facebook.com/reel/1101617596178121/",
      },
      {
        author: "Tiara Lestari",
        date: "3 Nov 2026",
        format: "Video",
        summary: "Tutorial laser cutting akrilik untuk plakat dari desain digital sampai proses engraving dan hasil akhir.",
        url: "https://www.facebook.com/reel/2061905507858984/",
      },
    ],
  },
  {
    slug: "mechatronics-euler-buckling-systems",
    title: "Mechatronics Ecosystem, Euler Column Buckling & Sistem Keamanan CCTV",
    subtitle: "Integrasi PLC–Robotik–IoT, analisis tekuk kolom Euler (1.874 kN · 202 MPa), dan topologi CCTV DVR",
    category: "Mechatronics & Systems",
    readTime: "7 min read",
    posterPath: "/posters/mechatronics-buckling-systems.jpg",
    posterAlt: "Realistic engineering poster showing Mechatronics ecosystem, Euler column buckling curve, and CCTV DVR wiring topology",
    diagramKind: "euler-buckling",
    summary:
      "Integrasi lintas disiplin teknik: pengantar mekatronika & otomasi modern (PLC, robotik, IoT, Arduino, Raspberry Pi), perhitungan beban tekuk kritis Euler pada kolom langsing, serta topologi instalasi CCTV.",
    keyTakeaways: [
      "Mekatronika memadukan mekanik, elektronika, kendali PLC/mikrokontroler (Arduino, Raspberry Pi), robotik, dan konektivitas IoT untuk otomasi manufaktur.",
      "Beban tekuk kritis Euler P_cr = π²·E·I / (K·L)² menentukan stabilitas kolom tekan langsing sebelum material mencapai tegangan luluh.",
      "Topologi CCTV analog/HD: Kamera Dome → kabel koaksial BNC + catu daya 12V DC → DVR → Router (LAN) & Monitor (HDMI).",
    ],
    relatedCalculators: [
      { slug: "column-axial", label: "RC Column Axial & Slenderness" },
      { slug: "section-properties", label: "Section Properties" },
      { slug: "truss-2d", label: "2D Truss Analysis" },
    ],
    sections: [
      {
        heading: "1. Ekosistem Mekatronika & Otomasi Manufaktur",
        body: "Sistem mekatronika modern menggabungkan aktuator mekanis, sensor, mikrokontroler (Arduino/Raspberry Pi untuk prototyping & edge IoT), serta PLC industri untuk mengorkestrasi lini manufaktur dan lengan robotik secara real-time.",
      },
      {
        heading: "2. Analisis Beban Tekuk Euler (Column Buckling)",
        body: "Kolom struktural yang langsing berisiko gagal akibat tekuk lateral (buckling) jauh sebelum tegangan aksial mencapai batas luluh. Menggunakan rumus Euler P_cr = π²EI / (KL)², contoh kolom baja pada referensi menghasilkan beban kritis 1,874 kN dengan tegangan kritis 202 MPa.",
      },
      {
        heading: "3. Diagram Instalasi CCTV (BNC, 12V DC, LAN & HDMI)",
        body: "Hubungkan kamera dome ke DVR melalui konektor BNC untuk sinyal video dan adaptor 12V DC untuk daya. Dari DVR, tarik kabel LAN ke router untuk akses pemantauan jarak jauh serta kabel HDMI ke monitor lokal.",
      },
    ],
    references: [
      {
        author: "LeMaster Tech",
        date: "25 Agu 2026",
        format: "Video",
        summary: "Pengantar mekatronika dan otomasi: PLC, robotik, IoT, Arduino, Raspberry Pi, dan manufaktur.",
        url: "https://www.facebook.com/reel/3633786576779736/",
      },
      {
        author: "Engr. Godfrey",
        date: "4 Mar 2026",
        format: "Video",
        summary: "Beban tekuk Euler untuk kolom dengan contoh hitungan hingga 1.874 kN dan tegangan 202 MPa.",
        url: "https://www.facebook.com/reel/826599270444536/",
      },
      {
        author: "Servis elektronik Bekasi",
        date: "5 Okt 2026",
        format: "Gambar",
        summary: "Diagram instalasi CCTV: kamera dome ke DVR via BNC & power 12V, DVR ke router via LAN dan monitor via HDMI.",
        url: "https://www.facebook.com/ChordLaguArmada/posts/pfbid02yoC2z43RqYcvVtzK5Aiug5JFEQWmtDNotsxKPzHds8kWGCs8M6JhEnSvKQ8YM7hvl",
      },
    ],
  },
  {
    slug: "pvc-ceiling-construction-cctv-guide",
    title: "Konstruksi Plafon PVC (45° Miter & Tongue-and-Groove) + Topologi CCTV",
    subtitle: "Teknik pengukuran ruang, pemotongan lis sudut 45°, jarak sekrup rangka 30–50 cm, dan pengkabelan gedung",
    category: "Mechatronics & Systems",
    readTime: "5 min read",
    posterPath: "/posters/mechatronics-buckling-systems.jpg",
    posterAlt: "Engineering & construction system poster with PVC ceiling installation and CCTV topology",
    diagramKind: "pvc-ceiling-miter",
    summary:
      "Panduan pemasangan plafon PVC presisi (ukur ruangan, potong profil lis 45°, sistem penguncian tongue-and-groove, sekrup rangka tiap 30–50 cm) serta integrasi pengkabelan CCTV gedung.",
    keyTakeaways: [
      "Potong profil lis sudut plafon PVC tepat 45° menggunakan miter box agar sambungan pojok ruangan rapat sempurna.",
      "Pasang papan PVC dengan sistem saling kunci tongue-and-groove dan sekrup ke rangka hollow setiap jarak 30–50 cm.",
      "Rencanakan jalur kabel BNC + 12V DC CCTV di atas rangka plafon sebelum papan PVC ditutup seluruhnya.",
    ],
    relatedCalculators: [
      { slug: "tile-flooring", label: "Tile & Flooring Estimator" },
      { slug: "paint-coverage", label: "Paint Coverage" },
      { slug: "lux-intensity", label: "Lux Intensity" },
    ],
    sections: [
      {
        heading: "1. Langkah Pemasangan Plafon PVC",
        body: "Ukur panjang dan lebar ruangan, tentukan elevasi rangka hollow yang rata menggunakan waterpass/laser level, pasang lis dinding dengan potongan sudut 45°, lalu sisipkan lembaran PVC secara berurutan memakai sistem lidah-dan-alur (tongue-and-groove) sambil disekrup setiap 30–50 cm.",
      },
      {
        heading: "2. Koordinasi Jalur CCTV & Penerangan di Plafon",
        body: "Sebelum penutupan panel terakhir, tarik kabel video BNC dan catu daya 12V DC kamera dome beserta titik lampu LED sehingga posisi lubang downlight dan kamera sejajar rapi dengan nat plafon.",
      },
    ],
    references: [
      {
        author: "PT Aplus Pacific",
        date: "19 Des 2025",
        format: "Video",
        summary: "Pasang plafon PVC dari ukur ruangan, potong profil 45 derajat, sistem tongue-and-groove, sekrup tiap 30-50 cm.",
        url: "https://www.facebook.com/reel/4373554436191141/",
      },
      {
        author: "Servis elektronik Bekasi",
        date: "5 Okt 2026",
        format: "Gambar",
        summary: "Diagram instalasi CCTV kamera dome ke DVR via BNC & 12V, router LAN, dan monitor HDMI.",
        url: "https://www.facebook.com/ChordLaguArmada/posts/pfbid02yoC2z43RqYcvVtzK5Aiug5JFEQWmtDNotsxKPzHds8kWGCs8M6JhEnSvKQ8YM7hvl",
      },
    ],
  },
  {
    slug: "umkm-hpp-pricing-practical-tutorials",
    title: "Manajemen Keuangan UMKM (HPP & Margin) + Panduan Praktis Digital & Publik",
    subtitle: "Rumus HPP, margin kontribusi, panduan M-Paspor, ujian online UT, kompos 7 langkah, Linktree & kerajinan",
    category: "Business & Tutorials",
    readTime: "7 min read",
    posterPath: "/posters/mechatronics-buckling-systems.jpg",
    posterAlt: "Structured pricing, cost breakdown, and practical digital workflow reference poster",
    diagramKind: "hpp-pricing-margin",
    summary:
      "Panduan praktis keuangan UMKM (HPP dan margin kontribusi), alur layanan publik & pendidikan (M-Paspor dan ujian online UT), pengolahan kompos 7 langkah, serta tutorial digital dan kerajinan.",
    keyTakeaways: [
      "Rumus dasar UMKM: HPP = Bahan Baku + Tenaga Kerja + Overhead, dan Harga Jual = HPP + Margin.",
      "Gunakan pendekatan margin kontribusi (Harga Jual = Biaya Variabel per Unit + Margin Kontribusi) untuk memastikan biaya tetap usaha tertutup.",
      "Layanan digital seperti M-Paspor, ujian online UT, dan profil Linktree mengikuti alur bertahap yang terstruktur.",
    ],
    relatedCalculators: [
      { slug: "concrete-mix", label: "Concrete Mix Estimator" },
      { slug: "asphalt-paving", label: "Asphalt Paving" },
    ],
    sections: [
      {
        heading: "1. Manajemen Keuangan UMKM: HPP & Margin Kontribusi",
        body: "Untuk menjaga arus kas usaha tetap sehat, pisahkan modal usaha dari keuangan pribadi. Hitung Harga Pokok Produksi (HPP = Bahan Baku + Tenaga Kerja + Overhead), lalu tentukan harga jual dengan menambahkan target margin (atau biaya variabel per unit + margin kontribusi untuk menutup biaya tetap).",
      },
      {
        heading: "2. Panduan Layanan Publik & Pendidikan",
        body: "Dua alur layanan digital yang dirangkum dari referensi:",
        bullets: [
          "Pengajuan Paspor Baru (M-Paspor): Registrasi akun → Unggah dokumen persyaratan → Pilih jadwal & kantor imigrasi → Bayar kode billing.",
          "Ujian Online Universitas Terbuka (5 Langkah): Unduh aplikasi ujian → Beri izin kamera/mikrofon perangkat → Login dengan NIM → Kerjakan soal → Cek hasil.",
        ],
      },
      {
        heading: "3. Lingkungan, Digital & Kerajinan Praktis",
        body: "Pengolahan sampah organik rumah tangga menjadi pupuk kompos dapat dilakukan dalam 7 langkah terstruktur (pemilahan, pencacahan, aktivator/EM4, kelembapan, pembalikan berkala, pematangan, pengayakan). Untuk kebutuhan kreator digital dan kerajinan: lengkapi profil Linktree dalam 4 langkah (foto, bio, tautan utama, tema), serta pembuatan rok maxi batik pleated dari pola potongan kain segitiga.",
      },
    ],
    references: [
      {
        author: "Plutkumkmpacitan",
        date: "18 Des 2026",
        format: "Video (Bisnis)",
        summary: "Manajemen keuangan UMKM, modal usaha, HPP = bahan baku + tenaga kerja + overhead, harga jual = HPP + margin.",
        url: "https://www.facebook.com/reel/1714078000420052/",
      },
      {
        author: "eduK",
        date: "6 Apr 2026",
        format: "Video (Bisnis)",
        summary: "Menentukan harga jual dari biaya variabel per unit plus margin kontribusi untuk biaya tetap.",
        url: "https://www.facebook.com/reel/982740480750689/",
      },
      {
        author: "Universitas Terbuka",
        date: "4 Jun 2026",
        format: "Video (Pendidikan)",
        summary: "Panduan aplikasi ujian online UT dalam 5 langkah, dari unduh, izin perangkat, login NIM, sampai hasil.",
        url: "https://www.facebook.com/reel/2075013766761330/",
      },
      {
        author: "Kantor Imigrasi Ketapang",
        date: "22 Mei 2026",
        format: "Video (Layanan Publik)",
        summary: "Pengajuan paspor baru lewat M-Paspor: registrasi, unggah dokumen, pilih jadwal, bayar billing.",
        url: "https://www.facebook.com/reel/991321053394886/",
      },
      {
        author: "Partai NasDem",
        date: "8 Okt 2026",
        format: "Video (Lingkungan)",
        summary: "Membuat pupuk kompos sampah rumah tangga dalam 7 langkah.",
        url: "https://www.facebook.com/reel/4559730604282416/",
      },
      {
        author: "Pixel Didik",
        date: "1 Nov 2026",
        format: "Gambar (Digital)",
        summary: "Melengkapi profil Linktree dalam 4 langkah.",
        url: "https://www.facebook.com/pixeldidik/posts/pfbid02AZfe5UndMdFVcz7U8vuSG1jcz6e1DGhRybEzxNiFs1UsdN8CoPh5WpLuv65izZSBl",
      },
      {
        author: "teh ning's",
        date: "28 Jan 2026",
        format: "Video (Kerajinan)",
        summary: "Membuat rok maxi batik pleated dari potongan kain segitiga.",
        url: "https://www.facebook.com/reel/769481376189841/",
      },
    ],
  },
  {
    slug: "utm-troubleshooting-bearing-rewinding",
    title: "Troubleshooting UTM, Perawatan Bearing & Rewinding Stator Motor",
    subtitle: "Diagnosis load cell ASTM/ISO, pelumasan grease bearing mesin pemoles beras, dan penandaan kumparan stator",
    category: "Engineering & Maintenance",
    readTime: "8 min read",
    posterPath: "/posters/utm-maintenance-rewinding.jpg",
    posterAlt: "Realistic technical poster showing Universal Testing Machine stress-strain frame, ball bearing greasing, and motor stator rewinding",
    diagramKind: "utm-stress-strain",
    summary:
      "Panduan teknik pemeliharaan & pengujian: troubleshooting Universal Testing Machine (UTM) sesuai ASTM/ISO, perawatan bearing berdebu pada mesin pemoles beras ECHO dengan DENZ Super Grease, dan tahap awal rewinding stator motor pompa Shimizu.",
    keyTakeaways: [
      "Bacaan gaya UTM tidak stabil umumnya dipicu koneksi longgar, noise listrik, atau grip spesimen selip; zero drift menuntut pemeriksaan load cell dan preload.",
      "Saat merawat bearing mesin pemoles beras, bersihkan debu sekam dan grease lama terlebih dahulu, lalu isi grease sesuai manual (jenis, kebersihan, dan takaran).",
      "Pada rewinding stator motor pompa, bedakan sisi starting winding dan running winding serta beri label terminal sejak awal agar tidak salah sambung.",
    ],
    relatedCalculators: [
      { slug: "section-properties", label: "Section Properties" },
      { slug: "shaft-torque-power", label: "Shaft Torque & Power" },
      { slug: "ohms-law", label: "Ohm's Law & Power" },
    ],
    sections: [
      {
        heading: "1. Troubleshooting Universal Testing Machine (UTM) — ASTM & ISO",
        body: "Mesin uji tarik/tekan UTM mengukur tegangan (σ = F / A) dan regangan (ε = ΔL / L). Sebelum menjadwalkan kalibrasi atau servis, periksa gejala berikut:",
        bullets: [
          "Bacaan gaya berfluktuasi / tidak stabil: cek konektor kabel load cell, grounding noise listrik, serta kekencangan grip spesimen.",
          "Zero drift saat tanpa beban: periksa zero balance load cell, preload mekanis, dan kestabilan temperatur ruang uji.",
          "Preventive maintenance: bersihkan ulir leadscrew, lumasi guide column, dan verifikasi limit switch sesuai standar ASTM E8 / ISO 6892.",
        ],
      },
      {
        heading: "2. Perawatan Bearing Mesin Pemoles Beras (ECHO)",
        body: "Buka cover pelindung untuk memeriksa kondisi bearing yang terpapar debu halus. Bersihkan pelumas lama yang terkontaminasi sebelum memasukkan grease baru (seperti DENZ Super Grease) dalam jumlah yang sesuai spesifikasi pabrikan agar bearing tidak overheating.",
      },
      {
        heading: "3. Tahap Awal Rewinding Stator Motor Pompa (Shimizu)",
        body: "Siapkan slot stator berinsulasi (kertas mika/nomex) dan kumparan tembaga yang sudah dibentuk sesuai mal. Pisahkan dengan jelas gulungan utama (running winding) dan gulungan bantu (starting winding) lengkap dengan label terminal sejak awal.",
      },
    ],
    references: [
      {
        author: "@jngindustry (JNG Industry Sdn Bhd)",
        date: "17 Des 2026",
        format: "Infografis (Engineering)",
        summary: "Lesson 23: Troubleshooting UTM (gejala, penyebab, perbaikan, komponen, rumus tegangan-regangan, standar ASTM/ISO).",
        url: "https://www.facebook.com/jngindustry/posts/pfbid0JaVUsh5QW9sQTyVhFCa1j6kHibFxAhPGzVw3pR297TE5HmhBDs3vQwWJDBKngCgzl",
      },
      {
        author: "@dkaa.dkaa.52 (Deka)",
        date: "18 Des 2026",
        format: "Video (Maintenance)",
        summary: "Perawatan bearing mesin pemoles beras ECHO: buka cover, inspeksi debu, dan aplikasi DENZ Super Grease.",
        url: "https://www.facebook.com/reel/1382969090499734/",
      },
      {
        author: "Mateo Jamis",
        date: "18 Des 2026",
        format: "Video (Maintenance Listrik)",
        summary: "Awal rewinding stator motor pompa Shimizu: penyiapan kumparan tembaga dan pemisahan starting vs running winding.",
        url: "https://www.facebook.com/reel/2341257363389053/",
      },
    ],
  },
  {
    slug: "home-pump-lo-pump-air-solenoid",
    title: "Diagnostik Pompa Air Menetes, Instalasi LO Pump & Air Solenoid Valve",
    subtitle: "Urutan pancingan pompa sumur–toren, kesejajaran pin LO pump kompresor, dan perakitan solenoid pneumatik",
    category: "Engineering & Maintenance",
    readTime: "7 min read",
    posterPath: "/posters/pump-lo-solenoid-assembly.jpg",
    posterAlt: "Realistic engineering poster showing home water pump system, marine compressor LO pump alignment, and pneumatic air solenoid valve",
    diagramKind: "home-pump-priming",
    summary:
      "Tiga studi praktis sistem fluida & pneumatik: mendiagnosis pompa air rumah yang hanya menetes dari sumur bor ke toren, prosedur instalasi Lube Oil (LO) pump pada kompresor kapal/industri, dan perakitan air solenoid valve untuk injection molding.",
    keyTakeaways: [
      "Jika pompa air hanya menetes, matikan listrik terlebih dahulu, isi air ke lubang pancingan, lalu periksa foot valve (katup kaki) dan mechanical seal.",
      "Saat memasang LO pump pada rumah kompresor, oleskan sealant tipis pada flange dan pastikan dowel/pin pengarah sejajar sempurna sebelum mengencangkan baut sesuai torsi.",
      "Perakitan air solenoid valve pneumatik menuntut pemeriksaan berurutan pada body valve, coil elektromagnetik, fitting kuningan, dan konektor udara bertekanan.",
    ],
    relatedCalculators: [
      { slug: "pump-hydraulic", label: "Pump Hydraulic Power" },
      { slug: "pipe-diameter-sizing", label: "Pipe Diameter Sizing" },
      { slug: "globe-valve-loss", label: "Valve Head Loss" },
    ],
    sections: [
      {
        heading: "1. Diagnosis Pompa Air Rumah Hanya Menetes (Sumur → Toren)",
        body: "Aliran air normal bergantung pada urutan: pipa hisap penuh air (katup kaki / foot valve menahan air tidak turun), impeller membangun tekanan, dan saklar otomatis/pelampung toren memutus daya saat penuh. Kehilangan pancingan atau seal bocor membuat pompa hanya menetes.",
      },
      {
        heading: "2. Instalasi LO Pump pada Kompresor (Marine / Industri)",
        body: "Oleskan sealant merata pada permukaan flange mounting, posisikan pompa Lube Oil sejajar dengan pin pengarah (alignment pin) rumah kompresor agar poros tidak bengkok/macet, pasang seluruh baut, lalu kencangkan bertahap menyilang sesuai torsi manual.",
      },
      {
        heading: "3. Perakitan Air Solenoid Valve Pneumatik (Injection Molding)",
        body: "Rakit komponen secara metodis di meja kerja: bersihkan body valve, pasang fitting kuningan dan konektor pneumatik dengan seal memadai, pasang koil solenoid serta konektor DIN, lalu uji aktuasi katup pada panel kontrol mesin.",
      },
    ],
    references: [
      {
        author: "GrahamShanzy",
        date: "17 Des 2026",
        format: "Animasi (Utility)",
        summary: "Animasi enam bab menjelaskan pompa air rumah hanya menetes, fungsi foot valve, pancingan, pelampung toren, dan saklar otomatis.",
        url: "https://www.facebook.com/reel/1648889687038378/",
      },
      {
        author: "@Amir.kelana.baleak (Amir Kelana Kadang)",
        date: "18 Des 2026",
        format: "Video (Maintenance Mekanik)",
        summary: "Instalasi LO pump pada provision compressor: sealant flange, kesejajaran pin, dan pengencangan baut.",
        url: "https://www.facebook.com/reel/1688463375988750/",
      },
      {
        author: "@elvanfahrezzi23 (Adhè ELvan Messi)",
        date: "18 Des 2026",
        format: "Video (Pneumatik)",
        summary: "Perakitan air solenoid valve (body, coil, fitting kuningan, konektor pneumatik) untuk mesin injection molding.",
        url: "https://www.facebook.com/reel/2387424582058800/",
      },
    ],
  },
  {
    slug: "ai-productivity-excel-roadmap-algorithm",
    title: "Produktivitas AI Kerja, Dashboard Excel & Roadmap AI 10 Bagian",
    subtitle: "5 tugas delegasi AI (NGOPI), 7 instruksi asisten AI, Sales Command Center di Excel, roadmap AI, dan algoritma feed",
    category: "AI & Productivity",
    readTime: "8 min read",
    posterPath: "/posters/ai-productivity-roadmap.jpg",
    posterAlt: "Editorial infographic poster showing 7 AI assistant pillars, Excel Sales Command Center KPI dashboard, and 10-part AI Engineer roadmap",
    diagramKind: "ai-roadmap-flow",
    summary:
      "Panduan terstruktur memanfaatkan AI secara aman dan efektif: 5 tugas administratif harian (NGOPI), 7 hal yang wajib diajarkan ke asisten AI kerja, pembuatan dashboard Excel dengan Claude AI, roadmap belajar AI 10 bagian, serta cara kerja algoritma rekomendasi.",
    keyTakeaways: [
      "Delegasikan draf email, ringkasan rapat, jadwal harian, caption, dan laporan singkat ke AI—namun jangan pernah memasukkan kata sandi atau rahasia perusahaan, dan selalu verifikasi hasilnya.",
      "Ajarkan 7 hal ke asisten AI kerja: prioritas, gaya komunikasi, cara mengambil keputusan, contoh hasil baik, larangan, kapan harus bertanya, dan kapan perlu persetujuan manusia.",
      "Bangun kompetensi AI Engineer berurutan (Dasar AI → ML → DL → Data Science → MLOps → Framework → Agent & RAG → Prompt → Proyek → Karier) tanpa langsung melompat ke agent.",
    ],
    relatedCalculators: [
      { slug: "length-force-mass", label: "Unit Converters" },
      { slug: "flow-rate", label: "Flow Rate Converter" },
    ],
    sections: [
      {
        heading: "1. Lima Tugas Kerja & Tujuh Instruksi Asisten AI",
        body: "Untuk mengurangi pekerjaan administratif berulang, gunakan AI menyusun draf awal email, notulen rapat, jadwal harian, caption, dan laporan singkat. Agar AI tidak terus mengulang kesalahan yang sama, latih dengan 7 instruksi tetap: prioritas bisnis, gaya bahasa, kerangka keputusan, contoh output ideal, daftar larangan, aturan bertanya balik, dan titik persetujuan manusia.",
      },
      {
        heading: "2. Dashboard Excel dengan Claude AI & Audit Rumus",
        body: "Data penjualan mentah dapat ditransformasikan menjadi Sales Command Center berisi KPI, grafik pencapaian target, performa kategori, produk teratas, serta slicer tahun/kategori/channel dalam hitungan menit. Namun, setiap rumus dan agregasi wajib diaudit manual sebelum dijadikan dasar keputusan.",
      },
      {
        heading: "3. Roadmap Belajar AI 10 Bagian & Cara Kerja Algoritma",
        body: "Ikuti urutan belajar 10 tahap dari fondasi matematika/AI, Machine Learning, Deep Learning, Data Science, MLOps, framework, AI Agent & RAG, Prompt Engineering, hingga proyek portofolio dan karier. Sementara itu, pahami algoritma sebagai urutan langkah sistematis (seperti resep menyeduh kopi) yang pada media sosial memakai sinyal tontonan, suka, dan komentar untuk mempersonalisasi feed tiap pengguna.",
      },
    ],
    references: [
      {
        author: "@zakssparawpelaut.partuiok (Ahmad Zakaria Saefudin)",
        date: "18 Des 2026",
        format: "Video (NGOPI)",
        summary: "Lima tugas kerja dibantu AI (email, ringkasan rapat, jadwal, caption, laporan) dengan peringatan privasi & verifikasi.",
        url: "https://www.facebook.com/reel/2346537559241351/",
      },
      {
        author: "@pengjoon (Peng Joon)",
        date: "18 Des 2026",
        format: "Carousel (AI Bisnis)",
        summary: "Tujuh hal yang perlu diajarkan ke asisten AI: prioritas, gaya komunikasi, keputusan, contoh, larangan, bertanya, persetujuan.",
        url: "https://www.facebook.com/pengjoon/posts/pfbid0XpAeeP1VXTpvJdocT63uh3VRqCo6MfMACfhSuTLhPuvznH5P94rKDZLN9cFiRK8l",
      },
      {
        author: "Mas Data",
        date: "16 Des 2026",
        format: "Video (Spreadsheet)",
        summary: "Membuat dashboard penjualan interaktif di Excel dengan bantuan Claude AI (KPI, grafik target, filter tahun/kategori/channel).",
        url: "https://www.facebook.com/",
      },
      {
        author: "@codingcloud24 (Coding Cloud)",
        date: "17 Des 2026",
        format: "Infografis (Belajar AI)",
        summary: "Roadmap belajar AI 10 bagian dari dasar AI, ML, DL, Data Science, MLOps, RAG/Agent, hingga proyek & karier.",
        url: "https://www.facebook.com/codingcloud24/posts/pfbid0ZKwBpRZAG8qWyBMHpWDADHvZrWWEme4EdnETyvVypq5o7KM6dfJcdLkbmdwoQXhUl",
      },
      {
        author: "Julma Wardin Buddu",
        date: "18 Des 2026",
        format: "Video (Teknologi)",
        summary: "Penjelasan algoritma lewat contoh menyeduh kopi dan cara kerja personalisasi feed media sosial.",
        url: "https://www.facebook.com/reel/1549952310376917/",
      },
    ],
  },
  {
    slug: "applied-science-appliances-coagulation",
    title: "Sains Cara Kerja Benda: Rice Cooker, Microwave, Blender, Induksi & Tawas",
    subtitle: "Termostat magnetik, gelombang 2,45 GHz, motor 20.000 RPM, arus pusar 25 kHz, dan koagulasi air keruh",
    category: "Applied Science",
    readTime: "8 min read",
    posterPath: "/posters/applied-science-appliances.jpg",
    posterAlt: "3D cutaway educational poster explaining rice cooker, microwave, blender, induction cooktop, and alum water coagulation",
    diagramKind: "induction-microwave-physics",
    summary:
      "Penjelasan fisika dan sains terapan di balik lima perangkat & fenomena sehari-hari: termostat magnetik rice cooker, magnetron microwave 2,45 GHz, sistem mekanis-pengaman blender 20.000 RPM, koil induksi 25 kHz, serta koagulasi lumpur dengan tawas.",
    keyTakeaways: [
      "Rice cooker berpindah otomatis dari COOK ke WARM tanpa komputer karena termostat magnetik kehilangan daya tariknya saat suhu melampaui titik didih air (~100 °C) begitu air habis.",
      "Microwave (2,45 GHz) menggetarkan molekul air/lemak/gula di dalam makanan; jangan masukkan logam karena memicu percikan listrik.",
      "Kompor induksi (25 kHz) memanaskan dasar panci baja secara langsung lewat arus pusar (eddy current), bukan memanaskan kaca.",
      "Ion aluminium (Al³⁺) dari tawas mengkoagulasi partikel lumpur hingga mengendap, tetapi air jernih tersebut tetap wajib direbus sebelum diminum.",
    ],
    relatedCalculators: [
      { slug: "ohms-law", label: "Ohm's Law & Power" },
      { slug: "shaft-torque-power", label: "Shaft Torque & Power" },
    ],
    sections: [
      {
        heading: "1. Rice Cooker & Termostat Magnetik",
        body: "Pelat pemanas meratakan panas ke dasar panci berisi beras dan air. Selama masih ada air mendidih, suhu tertahan di sekitar 100 °C. Begitu air terserap habis, suhu naik melewati titik Curie magnet termostat sehingga pegas memutus saklar utama dari mode COOK ke elemen pemanas kecil WARM.",
      },
      {
        heading: "2. Microwave (2,45 GHz) & Blender (20.000 RPM)",
        body: "Magnetron microwave memancarkan gelombang elektromagnetik 2,45 GHz yang memutar molekul polar (air, lemak, gula) sehingga panas terbentuk merata dengan bantuan piring berputar. Sementara itu, blender memakai motor berkecepatan tinggi (~20.000 RPM), kipas pendingin, coupling pelindung beban berlebih, gasket anti-bocor, bilah miring pembuat pusaran, dan safety interlock.",
      },
      {
        heading: "3. Kompor Induksi (25 kHz) & Koagulasi Tawas",
        body: "Kumparan tembaga berarus bolak-balik ~25 kHz pada kompor induksi menginduksi arus pusar (eddy current) langsung di dasar panci feromagnetik sehingga kaca hanya hangat akibat konduksi balik dari panci. Di bidang pengolahan air darurat, tawas melepaskan ion aluminium yang menetralkan muatan partikel lumpur sehingga menggumpal dan mengendap—namun air tetap harus direbus untuk membunuh kuman.",
      },
    ],
    references: [
      {
        author: "Prompters ID",
        date: "18 Des 2026",
        format: "Animasi 3D",
        summary: "Cara kerja rice cooker: pelat pemanas, batas titik didih air, dan termostat magnetik COOK ke WARM.",
        url: "https://www.facebook.com/reel/1962338295147442/",
      },
      {
        author: "Pejuang Receh",
        date: "18 Des 2026",
        format: "Animasi",
        summary: "Cara kerja microwave dengan magnetron 2,45 GHz, vibrasi molekul, piring berputar, dan larangan logam.",
        url: "https://www.facebook.com/reel/1151011207702183/",
      },
      {
        author: "Kita Bedah Semua",
        date: "18 Des 2026",
        format: "Animasi Slow-Motion",
        summary: "Cara kerja blender 20.000 RPM: motor, kipas, coupling, bilah miring, gasket, dan safety interlock.",
        url: "https://www.facebook.com/reel/1454501643339040/",
      },
      {
        author: "Bimo Animations",
        date: "19 Des 2026",
        format: "Animasi",
        summary: "Tawas menjernihkan air keruh lewat koagulasi ion aluminium; air tetap harus direbus sebelum diminum.",
        url: "https://www.facebook.com/reel/2447130042764530/",
      },
      {
        author: "@jugger.08 (Toko jugger)",
        date: "19 Des 2026",
        format: "Animasi",
        summary: "Cara kerja kompor induksi 25 kHz yang menginduksi arus pusar langsung pada dasar panci baja.",
        url: "https://www.facebook.com/reel/1560353109238611/",
      },
    ],
  },
  {
    slug: "business-finance-stages-online-catalog",
    title: "5 Tahap Pencatatan Keuangan Usaha, Keuangan Pribadi & Katalog Online",
    subtitle: "Evolusi administrasi UMKM, anggaran pribadi ala perusahaan (margin 40%), dan 12 elemen katalog bebas tanya berulang",
    category: "Business & Tutorials",
    readTime: "6 min read",
    posterPath: "/posters/ai-productivity-roadmap.jpg",
    posterAlt: "Structured financial dashboard and business workflow infographic poster",
    diagramKind: "finance-five-stages",
    summary:
      "Panduan sistematis meningkatkan kematangan administrasi keuangan UMKM dalam 5 tahap, mengelola keuangan pribadi layaknya neraca perusahaan, serta menyusun katalog produk/jasa/spare part yang mengurangi pertanyaan berulang.",
    keyTakeaways: [
      "Lima tahap pencatatan usaha: (1) Buku tulis → (2) Tabel acak → (3) Tabel rapi berumus → (4) Dashboard rekap otomatis → (5) Keputusan berbasis data.",
      "Langkah awal perbaikan administrasi: catat setiap hari, pakai satu format konsisten, dan pisahkan uang usaha dari uang pribadi.",
      "Katalog online lengkap (12 elemen: kode, varian, fungsi, harga, satuan, MOQ, stok, estimasi siap, kirim, cara pesan, kontak) membuat pembeli langsung order tanpa tanya berulang.",
    ],
    relatedCalculators: [
      { slug: "concrete-mix", label: "Concrete Mix Estimator" },
      { slug: "tile-flooring", label: "Tile & Flooring" },
    ],
    sections: [
      {
        heading: "1. Lima Tahap Kematangan Pencatatan Keuangan Usaha",
        body: "Banyak UMKM memulai dari buku tulis manual atau tabel spreadsheet yang belum terstruktur. Dengan membiasakan pencatatan harian dalam satu format baku, usaha dapat naik ke tabel berumus otomatis, dashboard rekap kas/laba, hingga pengambilan keputusan ekspansi berbasis data historis.",
      },
      {
        heading: "2. Mengelola Keuangan Pribadi Seperti Perusahaan",
        body: "Terapkan pos anggaran terstruktur pada pemasukan bulanan (sewa, makanan, transport, tagihan, keluarga, hiburan) lalu pantau sisa kas dan persentase margin tabungan/investasi (contoh simulasi: pemasukan Rp10 juta dengan target margin 40% disesuaikan kondisi masing-masing).",
      },
      {
        heading: "3. Katalog Online yang Mengurangi Pertanyaan Berulang",
        body: "Baik untuk produk ritel, jasa teknik, maupun spare part, pastikan setiap kartu katalog mencantumkan: nama/kode, varian, fungsi, harga, satuan, minimum order, status stok, estimasi persiapan, metode pengiriman, cara pesan, dan kontak aktif.",
      },
    ],
    references: [
      {
        author: "Bengkel Digital",
        date: "16 Des 2026",
        format: "Video (Bisnis)",
        summary: "Lima tahap pencatatan keuangan usaha dari buku tulis hingga dashboard otomatis dan keputusan berbasis data.",
        url: "https://www.facebook.com/reel/1927077848451891/",
      },
      {
        author: "Okta Via",
        date: "18 Des 2026",
        format: "Video (Keuangan Pribadi)",
        summary: "Mengelola keuangan pribadi layaknya perusahaan: pembagian pos pengeluaran, sisa kas, dan target margin.",
        url: "https://www.facebook.com/reel/2440881546700662/",
      },
      {
        author: "@pemkotsolo (Pemkot Solo)",
        date: "15 Des 2026",
        format: "Carousel Infografis",
        summary: "12 elemen katalog online (kode, harga, stok, MOQ, pengiriman, cara pesan) untuk mengurangi pertanyaan berulang.",
        url: "https://www.facebook.com/pemkotsolo/posts/pfbid029VYu4tfNAkAYzyi4gyKfgqPC4zKWAgqbGLSjQokZunV87Cno6fYeWLqwtU8j3tyil",
      },
    ],
  },
  {
    slug: "ie-lean-six-sigma-tqm-digital-twin",
    title: "Teknik Industri: Lean Six Sigma, TQM/TPM, MSA & Digital Twin (Panduan Teks & Jurnal)",
    subtitle: "Metodologi optimasi sistem, standar ISO/IATF, Digital Lean Six Sigma, serta direktori alat bantu statistik",
    category: "Industrial Engineering",
    readTime: "7 min read",
    posterPath: "/posters/industrial-engineering-lean-digital-twin.jpg",
    posterAlt: "Industrial Engineering poster featuring Lean Six Sigma DMAIC, SPC control chart, 3D CAD plant layout, and Digital Twin EOQ warehouse",
    diagramKind: "lean-six-sigma-dmaic",
    summary:
      "Kurasi sumber belajar berbasis teks, modul panduan, dan jurnal riset Teknik Industri untuk mendalami Lean Manufacturing, Six Sigma (DMAIC), Total Quality Management (TQM), TPM, Kaizen, MSA, standar ISO/IATF, serta tren Industry 4.0 dan Digital Twin.",
    keyTakeaways: [
      "Learn Lean Sigma menyediakan panduan komprehensif optimasi sistem, Lean Manufacturing, Six Sigma, dan template kerja praktis.",
      "IndustrialKnowledge mengulas terstruktur TQM, TPM, Kaizen, Measurement System Analysis (MSA), hingga kepatuhan ISO/IATF 16949.",
      "Publikasi ISEJOU dan riset ResearchGate mengupas integrasi AI, Digital Lean Six Sigma, dan Digital Twin pada lantai produksi modern.",
    ],
    relatedCalculators: [
      { slug: "formwork-area", label: "Work & Area Estimation" },
      { slug: "length-force-mass", label: "Unit Converters" },
    ],
    sections: [
      {
        heading: "1. Panduan Metodologi & Template Praktis (Lean Six Sigma)",
        body: "Untuk memahami siklus Define–Measure–Analyze–Improve–Control (DMAIC) secara aplikatif, portal Learn Lean Sigma menyediakan artikel mendalam serta template yang dapat langsung diunduh, sedangkan Six Sigma Training Free merangkum kalkulator statistik online dan materi persiapan sertifikasi.",
      },
      {
        heading: "2. Basis Pengetahuan Kualitas & Standar Industri",
        body: "IndustrialKnowledge menyajikan materi terstruktur mengenai pilar Total Quality Management (TQM), Total Productive Maintenance (TPM), perbaikan berkelanjutan (Kaizen), validasi alat ukur lewat MSA (Gage R&R), serta standar mutu ISO 9001 dan IATF 16949.",
      },
      {
        heading: "3. Jurnal Riset Terkini: AI, Digital Lean & Digital Twin",
        body: "Untuk mengikuti perkembangan Industry 4.0, baca artikel ilmiah di Industrial & System Engineering Journals (ISEJOU) dan repositori riset Digital Twin di ResearchGate yang membahas bagaimana kembaran digital dan analitik AI mempercepat deteksi cacat dan pemangkasan pemborosan.",
      },
    ],
  },
  {
    slug: "ie-cad-plant-layout-spc-visualization",
    title: "Visualisasi Teknik Industri: Standar CAD/CAM, Grafik SPC & Supply Chain",
    subtitle: "Standar gambar teknik ISO/ASME (ITS), grafik pengendalian kualitas (Dataxism), dan micro-content Lean",
    category: "Industrial Engineering",
    readTime: "6 min read",
    posterPath: "/posters/industrial-engineering-lean-digital-twin.jpg",
    posterAlt: "Technical Industrial Engineering poster showing SPC X-bar chart and isometric 3D CAD plant layout",
    diagramKind: "spc-control-chart",
    summary:
      "Peran visualisasi teknis dalam Teknik Industri: standar gambar teknik ISO/ASME dan CAD/CAM 3D untuk efisiensi manufaktur, grafik pengendalian kualitas statistik (SPC), serta infografis supply chain dan lean manufacturing.",
    keyTakeaways: [
      "Standar gambar teknik ISO/ASME dan perangkat lunak CAD/CAM 3D (ulasan Teknik Sistem dan Industri ITS) menjadi fondasi akurasi tata letak pabrik (plant layout) dan perancangan produk.",
      "Portal Dataxism menampilkan contoh visualisasi data dan grafik statistik (seperti peta kendali X̄–R, Pareto, dan histogram kapabilitas) untuk Quality Control.",
      "Akun edukasi seperti Engineering Academy ID rutin merilis infografis ringkas mengenai konsep supply chain dan lean manufacturing.",
    ],
    relatedCalculators: [
      { slug: "section-properties", label: "Section Properties" },
      { slug: "truss-2d", label: "2D Truss Analysis" },
    ],
    sections: [
      {
        heading: "1. Standar Gambar Teknik & CAD/CAM 3D (ITS)",
        body: "Artikel dari Departemen Teknik Sistem dan Industri ITS menegaskan bahwa kepatuhan terhadap standar ISO/ASME dan pemodelan CAD/CAM 3D memangkas kesalahan interpretasi di lantai produksi, mempercepat simulasi tata letak fasilitas (plant layout), dan meningkatkan efisiensi manufaktur.",
      },
      {
        heading: "2. Visualisasi Data Pengendalian Kualitas (Dataxism)",
        body: "Grafik Statistical Process Control (SPC) memisahkan variasi alami (common cause) dari penyimpangan khusus (special cause) melalui batas kendali UCL, CL, dan LCL sehingga operator dapat melakukan intervensi sebelum produk cacat diproduksi.",
      },
      {
        heading: "3. Infografis & Micro-Content Supply Chain",
        body: "Untuk tinjauan cepat konsep rantai pasok, manajemen aliran material, dan lean tools, infografis visual dari himpunan mahasiswa maupun lembaga pelatihan seperti Engineering Academy ID membantu memetakan konsep kompleks secara ringkas.",
      },
    ],
  },
  {
    slug: "ie-operations-research-ergonomics-3d-simulation",
    title: "Riset Operasi, Time Study Ergonomi & Animasi 3D Digital Twin (Video & Webinar)",
    subtitle: "EOQ/EPQ & Green OR, Stopwatch Time Study, CPM/PERT & Queuing Theory, simulasi AI warehousing, dan Circular Design",
    category: "Industrial Engineering",
    readTime: "8 min read",
    posterPath: "/posters/industrial-engineering-lean-digital-twin.jpg",
    posterAlt: "Industrial Engineering poster illustrating EOQ inventory sawtooth curve, ergonomic workstation, and Digital Twin smart warehouse",
    diagramKind: "eoq-digital-twin-flow",
    summary:
      "Panduan sumber video & animasi 3D Teknik Industri: kuliah inventori EOQ/EPQ & Green OR, praktikum Stopwatch Time Study & ergonomi, crash course Riset Operasi (CPM/PERT, Queuing, Line Balancing, LP), simulasi 3D AI warehousing, hingga webinar Digital Twin.",
    keyTakeaways: [
      "Industrial Engineering Learning (Bahasa Indonesia) membahas inventori deterministik (EOQ, EPQ), safety stock, hingga Green Operations Research.",
      "Industrial Engineering and Manufacturing mengulas Stopwatch Time Study, penilaian ergonomi kerja, dan desain stasiun kerja; sedangkan GATE ACADEMY & Ekeeda mengupas Forecasting, CPM/PERT, Queuing Theory, Assembly Line Balancing, dan Linear Programming.",
      "EFFE Animation, Virtual Element Studios, dan webinar bulanan Teknik Industri UII memvisualisasikan simulasi manufaktur, pergudangan AI, Digital Twin, dan Circular Product Design.",
    ],
    relatedCalculators: [
      { slug: "flow-rate", label: "Flow Rate Converter" },
      { slug: "length-force-mass", label: "Unit Converters" },
    ],
    sections: [
      {
        heading: "1. Inventori Deterministik, Ergonomi & Time Study",
        body: "Model Economic Order Quantity (EOQ) dan Economic Production Quantity (EPQ) menyeimbangkan biaya pesan/setup dengan biaya simpan, ditambah safety stock untuk meredam fluktuasi permintaan. Di sisi manusia-mesin, Stopwatch Time Study menentukan waktu baku (standard time) dengan mempertimbangkan rating factor dan kelonggaran (allowance), sementara evaluasi ergonomi menjaga postur kerja aman.",
      },
      {
        heading: "2. Riset Operasi: Forecasting, CPM/PERT, Queuing & Line Balancing",
        body: "Crash course dari GATE ACADEMY dan Ekeeda mencakup teknik peramalan permintaan (Forecasting), penjadwalan proyek jalur kritis (CPM & PERT), teori antrean (Queuing Theory), penyeimbangan lintasan perakitan (Assembly Line Balancing), serta optimasi Linear Programming.",
      },
      {
        heading: "3. Animasi 3D Manufaktur, AI Warehousing & Circular Design",
        body: "Simulasi 3D dari EFFE Animation dan Virtual Element Studios memperlihatkan alur AGV/AMR pada gudang berbasis AI dan digital twin mesin secara visual, selaras dengan topik webinar Teknik Industri UII seputar implementasi Digital Twin dan Circular Product Design.",
      },
    ],
  },
  {
    slug: "penerapan-prinsip-manufaktur-lean-efisiensi-produksi",
    title: "Penerapan Prinsip Manufaktur Lean untuk Efisiensi Produksi",
    subtitle: "Makalah Teknik Industri · Sistem Produksi: Analisis Tujuh Pemborosan (Muda), Kanban, Kaizen, JIT, dan 5S",
    category: "Industrial Engineering",
    readTime: "10 min read",
    posterPath: "/posters/industrial-engineering-lean-digital-twin.jpg",
    posterAlt: "Poster infografis Tujuh Jenis Pemborosan (Muda), mekanisme sistem tarik Kanban, dan siklus Metodologi 5S",
    diagramKind: "lean-muda-kanban-5s",
    summary:
      "Makalah lengkap Sistem Produksi Teknik Industri yang membahas filosofi Lean Manufacturing (Toyota Production System) untuk memaksimalkan nilai pelanggan (value) sekaligus menghilangkan tujuh jenis pemborosan (Muda) melalui Just-in-Time (JIT), Sistem Tarik Kanban, Kaizen, dan Metodologi 5S beserta dua studi kasus lantai produksi.",
    keyTakeaways: [
      "Nilai (value) adalah aktivitas yang bersedia dibayar pelanggan; aktivitas lain yang menyerap waktu, tenaga, ruang, atau modal tanpa nilai tambah adalah pemborosan (Muda).",
      "Produksi Berlebih (Overproduction) merupakan pemborosan paling berbahaya karena secara otomatis memicu pemborosan persediaan, transportasi, gerakan, dan waktu tunggu.",
      "Empat pilar utama Lean saling melengkapi: Just-in-Time (JIT), Sistem Tarik Kanban (sinyal visual), Kaizen (perbaikan berkelanjutan), dan Metodologi 5S (Seiri, Seiton, Seiso, Seiketsu, Shitsuke).",
    ],
    relatedCalculators: [
      { slug: "formwork-area", label: "Area & Material Estimator" },
      { slug: "length-force-mass", label: "Unit Converters" },
    ],
    sections: [
      {
        heading: "1. Pendahuluan",
        body: "Di lantai produksi modern, pabrik dituntut menghasilkan produk berkualitas tinggi sekaligus menjaga biaya operasional tetap rendah dan waktu tunggu pengiriman (lead time) tetap singkat. Manufaktur Lean (Lean Manufacturing) menjawab tantangan ini dengan pendekatan sistematis yang berfokus pada satu prinsip: memaksimalkan nilai bagi pelanggan sambil meminimalkan segala bentuk pemborosan (waste). Dengan menghilangkan aktivitas tanpa nilai tambah, aliran produksi menjadi lebih lancar, responsif, dan berkelanjutan.",
      },
      {
        heading: "2. Landasan Teori: Tujuh Jenis Pemborosan (Muda)",
        body: "Dalam filosofi Lean yang berakar dari Toyota Production System (TPS), pemborosan dikenal dengan istilah Jepang Muda. Langkah paling krusial sebelum melakukan perbaikan proses adalah mengenali tujuh jenis pemborosan utama yang sering tersembunyi di lantai produksi:",
        table: {
          headers: ["Jenis Pemborosan", "Definisi dan Dampak di Lantai Produksi"],
          rows: [
            [
              "1. Transportasi (Transportation)",
              "Perpindahan material, komponen, atau produk jadi yang tidak perlu antar area kerja. Membuang waktu tempuh dan meningkatkan risiko kerusakan fisik.",
            ],
            [
              "2. Persediaan (Inventory)",
              "Penumpukan bahan baku, barang setengah jadi (WIP), atau produk jadi melebihi kebutuhan segera. Mengikat modal kerja, memakan ruang gudang, dan menyembunyikan masalah produksi.",
            ],
            [
              "3. Gerakan (Motion)",
              "Pergerakan fisik operator atau mesin yang tidak ergonomis dan tidak efisien, seperti membungkuk berulang kali, menjangkau alat terlalu jauh, atau berjalan mencari perkakas.",
            ],
            [
              "4. Menunggu (Waiting)",
              "Waktu menganggur (idle time) ketika operator, mesin, atau material harus menunggu proses sebelumnya selesai, menunggu pasokan bahan baku, atau menunggu perbaikan mesin rusak.",
            ],
            [
              "5. Produksi Berlebih (Overproduction)",
              "Memproduksi barang lebih banyak atau lebih cepat dari permintaan pelanggan maupun stasiun kerja berikutnya. Dianggap pemborosan paling berbahaya karena memicu pemborosan lain.",
            ],
            [
              "6. Proses Berlebih (Over-processing)",
              "Melakukan tahapan pengerjaan, pengujian, atau penyelesaian akhir (finishing) yang melebihi spesifikasi kualitas pelanggan akibat desain proses yang buruk.",
            ],
            [
              "7. Cacat Produk (Defects)",
              "Produk gagal memenuhi standar kualitas sehingga harus dikerjakan ulang (rework) atau dibuang (scrap). Menghilangkan material, tenaga kerja, dan kepercayaan pelanggan.",
            ],
          ],
        },
      },
      {
        heading: "3. Empat Pilar dan Alat Utama Manufaktur Lean",
        body: "Untuk memberantas tujuh pemborosan di atas, Manufaktur Lean mengintegrasikan empat alat dan filosofi utama yang saling melengkapi:",
        bullets: [
          "A. Just-in-Time (JIT): Memastikan material, komponen, dan produk jadi tiba tepat saat dibutuhkan dan dalam jumlah yang tepat, sehingga memangkas buffer stock besar dan menyelaraskan ritme produksi dengan permintaan.",
          "B. Sistem Kanban: Mekanisme kendali sistem tarik (pull system) menggunakan kartu fisik, wadah kosong, atau sinyal digital untuk memberi tahu stasiun hulu kapan harus memproduksi atau mengirim komponen ke stasiun hilir.",
          "C. Kaizen: Filosofi perbaikan berkelanjutan (continuous improvement) melalui perubahan kecil yang konsisten oleh seluruh karyawan—dari operator hingga manajemen puncak.",
          "D. Metodologi 5S: Seiri (Ringkas — pilah alat terpakai vs tidak terpakai), Seiton (Rapi — tata dengan label jelas), Seiso (Resik — bersihkan sekaligus inspeksi dini kebocoran/kerusakan), Seiketsu (Rawat — standar visual/garis lantai), dan Shitsuke (Rajin — disiplin audit berkala).",
        ],
      },
      {
        heading: "5. Penutup dan Kesimpulan",
        body: "Manufaktur Lean bukan sekadar kumpulan alat teknis, melainkan budaya kerja yang berorientasi pada nilai tambah dan penghargaan terhadap waktu serta sumber daya. Dengan mengenali tujuh jenis pemborosan (Muda), mengatur aliran produksi menggunakan JIT dan sistem tarik Kanban, menata lingkungan kerja melalui 5S, serta menumbuhkan semangat Kaizen, perusahaan manufaktur dapat mencapai efisiensi operasional yang berkelanjutan dan daya saing yang unggul.",
      },
    ],
    caseStudies: [
      {
        title: "Studi Kasus 1: Mengatasi Penumpukan di Lini Perakitan Elektronik",
        problem:
          "Sebuah pabrik perakitan komponen elektronik mengalami penumpukan stok barang setengah jadi (WIP) di antara stasiun pemotongan dan stasiun perakitan, sementara operator perakitan sering terhenti di tengah shift karena kehabisan baut kecil.",
        steps: [
          "Identifikasi Pemborosan: Penumpukan WIP merupakan pemborosan Inventory akibat Overproduction di stasiun pemotongan; terhentinya operator karena kehabisan baut adalah pemborosan Waiting.",
          "Penerapan Kanban: Pasang kartu Kanban di antara kedua stasiun kerja; stasiun pemotongan hanya boleh memotong komponen baru apabila menerima kartu Kanban dari stasiun perakitan.",
          "Sistem 2-Bin (JIT): Untuk komponen baut kecil, terapkan dua wadah—ketika wadah pertama kosong, operator memakai wadah kedua sambil mengirim kartu Kanban wadah pertama ke gudang untuk pengisian ulang.",
          "Evaluasi Kaizen: Lakukan tinjauan mingguan bersama operator kedua stasiun untuk menyesuaikan ukuran lot produksi dan waktu antar material.",
        ],
      },
      {
        title: "Studi Kasus 2: Transformasi 5S di Meja Perawatan Mesin",
        problem:
          "Teknisi pemeliharaan mesin membuang waktu rata-rata 10 menit hanya untuk mencari kunci pas yang sesuai karena perkakas bercampur di meja kerja, sebagian alat rusak, dan permukaan meja dipenuhi ceceran oli.",
        steps: [
          "Seiri (Ringkas): Pilah seluruh perkakas; singkirkan kunci pas yang sudah aus atau tidak relevan dengan jadwal perawatan harian.",
          "Seiton (Rapi): Pasang shadow board (papan bayangan alat) dengan siluet dan label untuk setiap ukuran kunci pas sehingga alat yang hilang langsung terlihat.",
          "Seiso (Resik): Bersihkan tumpahan oli di meja kerja dan lakukan pemeriksaan sumber kebocoran pada peralatan di sekitarnya.",
          "Seiketsu & Shitsuke: Dokumentasikan foto standar meja kerja rapi sebagai acuan harian dan jadwalkan pemeriksaan singkat 5 menit setiap pergantian shift.",
        ],
      },
    ],
    closingSummary:
      "Keberhasilan implementasi Manufaktur Lean bergantung pada konsistensi identifikasi pemborosan (Muda), kelancaran aliran informasi melalui sinyal visual (Kanban), serta keterlibatan aktif seluruh operator dalam perbaikan berkelanjutan (Kaizen dan 5S).",
  },
  {
    slug: "buku-saku-teknik-industri-modul-komprehensif",
    title: "Buku Saku Teknik Industri — Modul Komprehensif (Bab 1–6)",
    subtitle: "Manufaktur Lean, Six Sigma (DPMO & DMAIC), 7 QC Tools, VSM & Poka-Yoke, Ergonomi & Time Study, serta EOQ & Linear Programming",
    category: "Industrial Engineering",
    readTime: "12 min read",
    posterPath: "/posters/industrial-engineering-lean-digital-twin.jpg",
    posterAlt: "Comprehensive Industrial Engineering poster covering Lean, Six Sigma SPC, CAD plant layout, ergonomics, and EOQ Digital Twin",
    diagramKind: "ie-five-pillars",
    summary:
      "Modul komprehensif Teknik Industri yang menyatukan lima pilar utama efisiensi lantai produksi: Manufaktur Lean (7 Muda, JIT, Kanban, Kaizen, 5S), Six Sigma (Y = f(X), DPMO 1σ–6σ, DMAIC & Belt System), 7 QC Tools + VSM + Poka-Yoke, Pengukuran Kerja & Ergonomi, serta Optimasi Rantai Pasok (EOQ, ROP, Safety Stock) & Pemrograman Linear.",
    keyTakeaways: [
      "Six Sigma berlandaskan filosofi Y = f(X): kendalikan variabel penyebab (X) untuk menekan variasi proses hingga 3,4 DPMO (99,99966% bebas cacat pada 6σ).",
      "7 QC Tools, Value Stream Mapping (VSM), dan Poka-Yoke (Pencegahan, Deteksi, Penghentian Otomatis) membentuk perangkat diagnostik dan anti-salah di lantai produksi.",
      "Standard Time (Ts = To × RF × (1 + Allowance)), ergonomi Golden Zone, EOQ (√(2DS/H)), dan Linear Programming memastikan sistem optimal secara manusiawi dan matematis.",
    ],
    relatedCalculators: [
      { slug: "formwork-area", label: "Area & Material Estimator" },
      { slug: "lux-intensity", label: "Workplace Lux Intensity" },
      { slug: "length-force-mass", label: "Unit Converters" },
    ],
    sections: [
      {
        heading: "Bab 1: Prinsip Manufaktur Lean & Tujuh Pemborosan (Muda)",
        body: "Manufaktur Lean memaksimalkan nilai bagi pelanggan (value) sekaligus meminimalkan pemborosan (Muda) melalui empat pilar utama: Just-in-Time (JIT), Sistem Tarik Kanban, Kaizen, dan Metodologi 5S (Seiri, Seiton, Seiso, Seiketsu, Shitsuke).",
        table: {
          headers: ["Jenis Pemborosan", "Definisi dan Dampak di Lantai Produksi"],
          rows: [
            ["1. Transportasi", "Perpindahan material/produk yang tidak perlu antar area kerja; membuang waktu dan berisiko rusak fisik."],
            ["2. Persediaan (Inventory)", "Penumpukan bahan baku, WIP, atau produk jadi melebihi kebutuhan; mengikat modal dan menyembunyikan masalah."],
            ["3. Gerakan (Motion)", "Pergerakan operator/mesin yang tidak ergonomis seperti membungkuk, menjangkau jauh, atau mencari perkakas."],
            ["4. Menunggu (Waiting)", "Idle time saat operator/mesin menunggu proses sebelumnya, pasokan bahan, atau perbaikan mesin."],
            ["5. Produksi Berlebih", "Memproduksi lebih banyak/cepat dari permintaan; pemborosan paling berbahaya karena memicu pemborosan lain."],
            ["6. Proses Berlebih", "Pengerjaan atau inspeksi melebihi standar kualitas yang diminta pelanggan."],
            ["7. Cacat Produk", "Produk gagal spesifikasi sehingga harus rework atau scrap; kehilangan material, tenaga, dan kepercayaan."],
          ],
        },
      },
      {
        heading: "Bab 2: Metodologi Six Sigma, Tingkat DPMO & Siklus DMAIC",
        body: "Six Sigma menghilangkan akar penyebab cacat dengan filosofi Y = f(X), memerangi variasi proses, dan mengambil keputusan berbasis data. Contoh: pemeriksaan 2.000 botol (4 peluang/botol = 8.000 peluang) dengan 16 cacat menghasilkan DPMO = (16 ÷ 8.000) × 1.000.000 = 2.000 DPMO (di antara 4σ dan 5σ). Peran organisasi meliputi Champion, Master Black Belt, Black Belt, Green Belt, dan Yellow Belt.",
        formulaCallout: "DPMO = (Jumlah Cacat ÷ (Jumlah Unit × Peluang Cacat per Unit)) × 1.000.000",
        table: {
          headers: ["Tingkat Sigma / Tahap", "DPMO / Tujuan Utama", "Bebas Cacat / Alat Utama"],
          rows: [
            ["1 Sigma — 3 Sigma", "691.462 → 66.807 DPMO", "30,85% → 93,32% (Industri tradisional)"],
            ["4 Sigma — 5 Sigma", "6.210 → 233 DPMO", "99,38% → 99,977% (Kinerja baik / sempit)"],
            ["6 Sigma (World-Class)", "3,4 DPMO", "99,99966% bebas cacat"],
            ["Define", "Menetapkan masalah & target proyek", "Project Charter, SIPOC, CTQ"],
            ["Measure", "Mengumpulkan data kinerja awal (baseline)", "Check Sheet, MSA, Peta Proses"],
            ["Analyze", "Menemukan akar penyebab variasi/cacat", "Fishbone, Pareto, 5 Whys"],
            ["Improve", "Menerapkan solusi pada akar masalah", "DOE, Poka-Yoke, Kanban"],
            ["Control", "Menstandarkan proses agar tetap terjaga", "Control Chart, SOP, Control Plan"],
          ],
        },
      },
      {
        heading: "Bab 3: 7 QC Tools, Value Stream Mapping (VSM) & Poka-Yoke",
        body: "VSM memetakan aliran material dan informasi (Current State Map → hitung Lead Time → Future State Map dengan Kanban), sedangkan Poka-Yoke mencegah kesalahan lewat Pencegahan (USB-A), Deteksi/Peringatan (alarm sabuk), dan Penghentian Otomatis (microwave mati saat pintu dibuka).",
        table: {
          headers: ["Nama Alat (7 QC Tools)", "Fungsi Utama dan Kegunaan"],
          rows: [
            ["1. Check Sheet", "Lembar periksa terstruktur untuk mencatat data mentah cacat atau kejadian di lapangan."],
            ["2. Pareto Chart", "Mengurutkan masalah terbesar ke terkecil (prinsip 80/20: 80% masalah dari 20% penyebab utama)."],
            ["3. Fishbone Diagram", "Memetakan potensi akar masalah berdasarkan kategori 5M+1E (Man, Machine, Material, Method, Measurement, Environment)."],
            ["4. Histogram", "Grafik batang sebaran data untuk melihat pola variasi dan distribusi proses."],
            ["5. Control Chart", "Peta kendali dengan batas atas (UCL) dan bawah (LCL) untuk memantau stabilitas proses."],
            ["6. Scatter Diagram", "Diagram pencar untuk menguji korelasi sebab-akibat antara dua variabel (X dan Y)."],
            ["7. Flowchart / Stratification", "Memetakan alur kerja langkah demi langkah atau memisahkan data per kelompok (shift/mesin)."],
          ],
        },
      },
      {
        heading: "Bab 4: Pengukuran Kerja (Time Study) & Prinsip Ergonomi",
        body: "Contoh perhitungan: waktu teramati To = 2,0 menit/unit, faktor performa RF = 1,10 (110%), dan Allowance = 15% (0,15) menghasilkan Tn = 2,20 menit dan Ts = 2,53 menit/unit (target ≈ 23 unit/jam). Prinsip ergonomi mencakup Antropometri, Postur Kerja (tulang belakang netral, siku ±90°), Manual Material Handling di golden zone (pinggang–dada) dengan trolley/hoist, serta Lingkungan Fisik (lux, dB, suhu/ventilasi).",
        formulaCallout: "Waktu Normal: Tn = To × RF   |   Waktu Baku: Ts = Tn × (1 + Allowance)",
      },
      {
        heading: "Bab 5: Optimasi Rantai Pasok (EOQ, ROP) & Pemrograman Linear",
        body: "Contoh EOQ: jika kebutuhan D = 10.000 baut/tahun, biaya pesan S = Rp200.000, dan biaya simpan H = Rp1.000/unit/tahun, maka EOQ = √((2 × 10.000 × 200.000) ÷ 1.000) = 2.000 unit/pesanan (5 kali pesan/tahun). Pemrograman Linear mengoptimalkan Variabel Keputusan (x₁, x₂), Fungsi Tujuan (Z), dan Kendala (Constraints).",
        formulaCallout: "EOQ = √((2 × D × S) ÷ H)   |   ROP = (d × L) + Safety Stock",
      },
      {
        heading: "Bab 6: Penutup & Integrasi Sistem Lima Pilar",
        body: "Keunggulan operasional tercapai saat kelima pilar Teknik Industri bekerja terpadu: Lean melancarkan aliran dan menghapus pemborosan, Six Sigma menjaga konsistensi kualitas, 7 QC Tools / VSM / Poka-Yoke menjadi perangkat diagnostik & pencegahan, Ergonomi melindungi manusia sebagai aset utama, dan Riset Operasi mengoptimalkan keputusan bisnis.",
      },
    ],
    caseStudies: [
      {
        title: "Studi Kasus Bab 1: Lini Perakitan Elektronik & 5S Meja Teknisi",
        problem:
          "Penumpukan WIP di antara stasiun pemotongan dan perakitan, operator sering kehabisan baut kecil, serta teknisi membuang ~10 menit mencari kunci pas di meja kerja yang kotor.",
        steps: [
          "Kanban & JIT 2-Bin: Pasang kartu Kanban antar stasiun dan gunakan sistem 2-bin untuk baut kecil.",
          "Transformasi 5S: Pilah kunci pas rusak (Seiri), tata di shadow board berlabel (Seiton), bersihkan oli & cek kebocoran (Seiso), dokumentasikan foto standar (Seiketsu), dan audit tiap pergantian shift (Shitsuke).",
        ],
      },
      {
        title: "Studi Kasus Bab 5: Pemrograman Linear Pabrik Furnitur",
        problem:
          "Meja (x₁) berlaba Rp300.000/unit (butuh 10 kg kayu, 2 jam kerja) dan Kursi (x₂) berlaba Rp150.000/unit (butuh 5 kg kayu, 4 jam kerja), dengan kapasitas 100 kg kayu dan 40 jam kerja/minggu.",
        steps: [
          "Model Matematis: Maksimalkan Z = 300.000x₁ + 150.000x₂ dengan kendala 10x₁ + 5x₂ ≤ 100 dan 2x₁ + 4x₂ ≤ 40.",
          "Keputusan Optimal: Memproduksi 10 Meja dan 0 Kursi menghasilkan laba maksimal Rp3.000.000/minggu (lebih tinggi dari 10 Kursi = Rp1.500.000 atau 6 Meja + 6 Kursi = Rp2.700.000).",
        ],
      },
    ],
    closingSummary:
      "Efisiensi sejati di lantai produksi bukan tentang memaksa pekerja bekerja lebih cepat, melainkan merancang sistem yang cerdas, bebas pemborosan (Lean), minim variasi (Six Sigma), ramah manusia (Ergonomi), dan optimal secara matematis (Riset Operasi).",
  },
  {
    slug: "ie-knowledge-hub-fakta-tips-golden-rules",
    title: "IE Knowledge Hub: Fakta Unik, 5 Tips Lantai Produksi & Golden Rules",
    subtitle: "Dari asal-usul Kanban di supermarket, aturan 5 detik 5S, tutorial 7 QC Tools & VSM, hingga patokan cepat Golden Rules",
    category: "Industrial Engineering",
    readTime: "9 min read",
    posterPath: "/posters/industrial-engineering-lean-digital-twin.jpg",
    posterAlt: "IE Knowledge Hub visual reference poster covering Lean Six Sigma, shop-floor 5S, VSM, and EOQ",
    diagramKind: "ie-golden-rules-hub",
    summary:
      "Panduan ringkas yang mudah dipindai untuk mahasiswa dan praktisi lapangan: empat fakta unik di balik prinsip industri modern, lima trik cepat di lantai produksi (shop-floor), tutorial 7 QC Tools & Value Stream Mapping (VSM), rumus siap pakai, serta tabel Golden Rules & Rules of Thumb.",
    keyTakeaways: [
      "Taiichi Ohno terinspirasi merancang Kanban dari cara supermarket AS mengisi ulang rak berdasarkan barang yang diambil pelanggan (pull system).",
      "Terapkan 5 langkah cepat di lantai produksi: Gemba Walk, Aturan 5 Detik dalam 5S, Poka-Yoke anti-salah, Prioritas Pareto 80/20, dan Shadow Board.",
      "Pada sistem tradisional, waktu bernilai tambah sering hanya ~5% dari total lead time—pangkas dengan Value Stream Mapping (VSM) sebelum membeli otomasi.",
    ],
    relatedCalculators: [
      { slug: "standard-time", label: "Standard Time (Time Study)" },
      { slug: "eoq-inventory", label: "EOQ & Reorder Point" },
      { slug: "lux-intensity", label: "Workplace Lux Intensity" },
    ],
    sections: [
      {
        heading: "1. Did You Know? Fakta Unik Teknik Industri",
        body: "Banyak prinsip besar dalam industri modern berawal dari pengamatan sederhana terhadap efisiensi, perilaku manusia, dan sistem kerja harian:",
        table: {
          headers: ["Kategori Fakta", "Ringkasan Konten Lapangan"],
          rows: [
            [
              "Efisiensi Pabrik (Lean & Six Sigma)",
              "Tingkat kualitas 6 Sigma berarti 99,99966% produk bebas cacat (maksimal 3,4 cacat per satu juta peluang). Di lantai produksi modern, setiap pekerja berhak menarik tali Andon untuk menghentikan lini jika mendeteksi cacat sejak dini.",
            ],
            [
              "Toyota Production System (TPS)",
              "Sistem kartu visual Kanban terinspirasi oleh Taiichi Ohno dari cara supermarket di Amerika Serikat mengisi ulang rak berdasarkan barang yang diambil pelanggan (pull system), bukan mendorong stok berlebih.",
            ],
            [
              "Ergonomi (Faktor Manusia)",
              "Area paling aman dan cepat bagi jangkauan tangan pekerja dikenal sebagai Golden Zone (ruang depan tubuh setinggi pinggang hingga bahu). Menaruh alat utama di sini memangkas kelelahan otot dan mempercepat waktu siklus.",
            ],
            [
              "Rantai Pasok (Supply Chain)",
              "Dalam prinsip Pareto (80/20), sekitar 80% masalah keterlambatan atau biaya persediaan biasanya berasal dari 20% item komponen atau pemasok utama.",
            ],
          ],
        },
      },
      {
        heading: "2. Lima Tips & Trik Cepat Lantai Produksi (Shop-Floor)",
        body: "Lima langkah praktis yang bisa langsung diterapkan di stasiun kerja untuk mendongkrak produktivitas harian:",
        bullets: [
          "1. Gemba Walk: Berjalan langsung ke lokasi kerja untuk mengamati hambatan nyata, berdialog dengan operator, dan menemukan pemborosan tersembunyi.",
          "2. Aturan 5 Detik dalam 5S: Pastikan setiap perkakas atau dokumen dapat ditemukan dan dijangkau dalam maksimal 5 detik.",
          "3. Poka-Yoke (Desain Anti-Salah): Rancang konektor, baki komponen (kitting tray), atau jig fisik agar kesalahan pemasangan mustahil terjadi.",
          "4. Prioritas Pareto 80/20: Urutkan cacat dari yang paling sering terjadi dan selesaikan 2–3 penyebab teratas terlebih dahulu.",
          "5. Shadow Board: Gambar siluet perkakas di papan dinding stasiun kerja agar alat yang hilang langsung terlihat dalam hitungan detik.",
        ],
      },
      {
        heading: "3. Tutorial: 7 QC Tools & Value Stream Mapping (VSM)",
        body: "Tiga langkah praktis Value Stream Mapping: (1) Pilih satu keluarga produk → (2) Gambar Current State Map dari hilir ke hulu untuk mencatat cycle time dan WIP → (3) Rancang Future State Map dengan Kanban untuk memangkas lead time.",
        table: {
          headers: ["Nama Alat", "Fungsi Utama & Kapan Digunakan"],
          rows: [
            ["1. Check Sheet", "Lembar periksa terstruktur untuk mengumpulkan data mentah cacat di lapangan secara konsisten."],
            ["2. Pareto Chart", "Grafik batang berurutan untuk memisahkan penyebab utama (vital few) dari penyebab kecil (80/20)."],
            ["3. Fishbone Diagram", "Diagram tulang ikan (Ishikawa) untuk memetakan akar masalah berbasis 5M+1E."],
            ["4. Control Chart", "Peta kendali (UCL & LCL) untuk memantau apakah proses tetap stabil dari waktu ke waktu."],
            ["5. Histogram, Scatter & Flowchart", "Analisis sebaran data (Histogram), uji korelasi X–Y (Scatter), dan pemetaan alur kerja (Flowchart)."],
          ],
        },
      },
      {
        heading: "4. Rumus Praktis Siap Kalkulator",
        body: "Kedua rumus inti Teknik Industri ini tersedia sebagai kalkulator interaktif di VibeCalc (Standard Time & EOQ Inventory) di panel samping:",
        formulaCallout: "Standard Time: Tn = To × RF | Ts = Tn × (1 + Allowance)   •   EOQ: √((2 × D × S) ÷ H)",
      },
      {
        heading: "5. Golden Rules & Rules of Thumb (Referensi Cepat)",
        body: "Rangkuman prinsip emas (Golden Rules) dan patokan cepat di lapangan (Rules of Thumb) untuk produktivitas pribadi, desain teknik, dan lantai produksi:",
        table: {
          headers: ["Kategori", "Golden Rules (Prinsip Emas)", "Rules of Thumb (Patokan Cepat)"],
          rows: [
            [
              "1. Keseharian (Produktivitas)",
              "Prinsip Pareto 80/20; fokus pada hal yang bisa dikontrol; pencegahan lebih murah daripada perbaikan.",
              "Aturan 2 Menit (langsung kerjakan); Aturan 5 Detik (tata ulang jika >5 detik mencari); 50/30/20 & Buffer 15–20%.",
            ],
            [
              "2. Engineering (Teknis & Desain)",
              "KISS (Keep It Simple, Stupid); filosofi Y = f(X); Data & Safety First di atas biaya.",
              "Safety Factor 2×–3×; hindari operasi mesin terus-menerus di 100% (patokan 80% kapasitas); Measure Twice & 5 Whys.",
            ],
            [
              "3. Industri (Manufaktur & Mutu)",
              "Hapus Muda sebelum otomasi; Built-in Quality dalam proses; Musuh Utama = Variasi; Gemba ke lapangan.",
              "Aturan 5% Value-Added pada sistem tradisional; Poka-Yoke jika human error berulang >2×; Safety Stock & 5 Menit 5S akhir shift.",
            ],
          ],
        },
      },
    ],
    closingSummary:
      "Gunakan ketiga pilar ini—Fakta Unik sebagai wawasan sistem, 5 Tips Shop-Floor untuk aksi harian, dan Golden Rules & Rules of Thumb sebagai kompas keputusan cepat di lapangan.",
  },
];

export function getArticleBySlug(slug: string): TechnicalArticle | undefined {
  return TECHNICAL_ARTICLES.find((a) => a.slug === slug);
}
