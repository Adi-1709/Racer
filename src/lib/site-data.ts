export interface TimelineEntry {
  year: string;
  frame: "side" | "centre";
  align: "left" | "right" | "centre";
  lead?: string;
  body?: string;
  copyWidth?: number;
  alt: string;
}

export const TIMELINE_ENTRIES: TimelineEntry[] = [
  {
    year: "2012",
    frame: "centre",
    align: "centre",
    lead: "The first kart.",
    body: "At six, Kimi discovered karting — turning a childhood curiosity into something of his own.",
    copyWidth: 228,
    alt: "Kimi in kart overalls in the paddock, aged six",
  },
  {
    year: "2015",
    frame: "side",
    align: "right",
    alt: "Kimi holding a karting trophy at sunset",
  },
  {
    year: "2019",
    frame: "centre",
    align: "centre",
    lead: "Finding his people.",
    body: "Kimi joined the Mercedes Junior Programme, marking his first major step into professional motorsport.",
    copyWidth: 272,
    alt: "Kimi signing with the Mercedes junior team",
  },
  {
    year: "2021",
    frame: "side",
    align: "left",
    alt: "Kimi beside a single-seater in the garage",
  },
  {
    year: "2024",
    frame: "centre",
    align: "centre",
    lead: "The year everything changed.",
    body: "Formula 2 brought Kimi closer to F1, while Mercedes confirmed him as their future race driver.",
    copyWidth: 278,
    alt: "Kimi walking the pit lane in Mercedes kit",
  },
  {
    year: "2025",
    frame: "side",
    align: "right",
    alt: "Kimi in the Mercedes garage",
  },
  {
    year: "2026",
    frame: "centre",
    align: "centre",
    lead: "From karts to f1.",
    body: "Kimi is now racing at the highest level, with Bologna still his anchor — family, home and life beyond racing.",
    copyWidth: 284,
    alt: "The Mercedes-AMG F1 car on track",
  },
];

export interface PaddockRound {
  round: string;
  num: string;
  name: string;
  date: string;
  x: number;
  width: number;
  marker: string;
  live: boolean;
}

export const PADDOCK_ROUNDS: PaddockRound[] = [
  { round: "round 11", num: "11", name: "austrian gp", date: "29 jun", x: 347, width: 100, marker: "p6", live: false },
  { round: "round 12", num: "12", name: "british gp", date: "12 jul", x: 511, width: 100, marker: "p4", live: false },
  { round: "round 13", num: "13", name: "belgian gp", date: "27 jul", x: 675, width: 100, marker: "live", live: true },
  { round: "round 14", num: "14", name: "hungarian gp", date: "03 aug", x: 839, width: 114, marker: "ring", live: false },
  { round: "round 15", num: "15", name: "dutch gp", date: "31 aug", x: 1017, width: 76, marker: "ring", live: false },
];

export interface SeasonRace {
  round: number;
  gp: string;
  circuit: string;
  country: string;
  date: string;
  status: "completed" | "live" | "upcoming";
  quali?: string;
  finish?: string;
  points: number;
  fastestLap?: string;
  topSpeedKph: number;
  sectorPace: [number, number, number];
  summary: string;
}

export const SEASON_2026_CALENDAR: SeasonRace[] = [
  {
    round: 1,
    gp: "Australian GP",
    circuit: "Albert Park",
    country: "Australia",
    date: "08 Mar 2026",
    status: "completed",
    quali: "P3",
    finish: "P2",
    points: 18,
    fastestLap: "1:19.412",
    topSpeedKph: 329,
    sectorPace: [96, 94, 98],
    summary: "Immediate front-row threat on the 2026 active-aero debut; overtook into Turn 11 on medium degradation.",
  },
  {
    round: 2,
    gp: "Chinese GP",
    circuit: "Shanghai Int'l",
    country: "China",
    date: "15 Mar 2026",
    status: "completed",
    quali: "P2",
    finish: "P1",
    points: 25,
    fastestLap: "1:33.104",
    topSpeedKph: 341,
    sectorPace: [97, 99, 98],
    summary: "Clean opening stint management on Turn 1 spiral carried victory from pole offset.",
  },
  {
    round: 3,
    gp: "Japanese GP",
    circuit: "Suzuka",
    country: "Japan",
    date: "29 Mar 2026",
    status: "completed",
    quali: "P1",
    finish: "P1",
    points: 26,
    fastestLap: "1:29.882",
    topSpeedKph: 332,
    sectorPace: [100, 99, 97],
    summary: "Dominant Sector 1 S-curves commitment yielded grand chelem weekend in damp-to-dry conditions.",
  },
  {
    round: 4,
    gp: "Bahrain GP",
    circuit: "Sakhir",
    country: "Bahrain",
    date: "12 Apr 2026",
    status: "completed",
    quali: "P4",
    finish: "P3",
    points: 15,
    topSpeedKph: 336,
    sectorPace: [92, 95, 93],
    summary: "Recovered under safety car restart with triple slipstream pass into Turn 1.",
  },
  {
    round: 5,
    gp: "Saudi Arabian GP",
    circuit: "Jeddah Corniche",
    country: "Saudi Arabia",
    date: "19 Apr 2026",
    status: "completed",
    quali: "P2",
    finish: "P1",
    points: 25,
    fastestLap: "1:28.510",
    topSpeedKph: 346,
    sectorPace: [98, 100, 97],
    summary: "Razor wall-proximity pace through Turn 22 chicanes under floods.",
  },
  {
    round: 6,
    gp: "Miami GP",
    circuit: "Miami Gardens",
    country: "USA",
    date: "03 May 2026",
    status: "completed",
    quali: "P3",
    finish: "P5",
    points: 10,
    topSpeedKph: 340,
    sectorPace: [91, 90, 92],
    summary: "Rear tyre thermal cliff required two-stop undercut defence to harvest championship points.",
  },
  {
    round: 7,
    gp: "Canadian GP",
    circuit: "Gilles Villeneuve",
    country: "Canada",
    date: "24 May 2026",
    status: "completed",
    quali: "P1",
    finish: "P1",
    points: 25,
    topSpeedKph: 335,
    sectorPace: [98, 97, 99],
    summary: "Kerb ride compliance gave decisive exit traction out of hairpin.",
  },
  {
    round: 8,
    gp: "Monaco GP",
    circuit: "Monte Carlo",
    country: "Monaco",
    date: "07 Jun 2026",
    status: "completed",
    quali: "P1",
    finish: "P1",
    points: 25,
    topSpeedKph: 292,
    sectorPace: [100, 99, 98],
    summary: "Millimetric qualifying pole at Piscine exit and faultless 78-lap lead.",
  },
  {
    round: 9,
    gp: "Spanish GP",
    circuit: "Barcelona-Catalunya",
    country: "Spain",
    date: "14 Jun 2026",
    status: "completed",
    quali: "P2",
    finish: "P2",
    points: 18,
    topSpeedKph: 331,
    sectorPace: [95, 96, 94],
    summary: "High-speed front-limited Turn 3 benchmark testing aero balance updates.",
  },
  {
    round: 10,
    gp: "Emilia Romagna GP",
    circuit: "Imola",
    country: "Italy",
    date: "21 Jun 2026",
    status: "completed",
    quali: "P1",
    finish: "P1",
    points: 25,
    topSpeedKph: 333,
    sectorPace: [99, 98, 100],
    summary: "Home-soil breakthrough minutes from Bologna in front of the Tifosi.",
  },
  {
    round: 11,
    gp: "Austrian GP",
    circuit: "Red Bull Ring",
    country: "Austria",
    date: "29 Jun 2026",
    status: "completed",
    quali: "P5",
    finish: "P6",
    points: 8,
    topSpeedKph: 334,
    sectorPace: [88, 91, 90],
    summary: "Energy harvesting compromise through rapid altitude climbs; zero track-limit infractions.",
  },
  {
    round: 12,
    gp: "British GP",
    circuit: "Silverstone",
    country: "United Kingdom",
    date: "12 Jul 2026",
    status: "completed",
    quali: "P6",
    finish: "P4",
    points: 12,
    fastestLap: "1:26.744",
    topSpeedKph: 338,
    sectorPace: [93, 95, 94],
    summary: "Composed drive through changing Silverstone gusts kept P1 championship lead intact.",
  },
  {
    round: 13,
    gp: "Belgian GP",
    circuit: "Spa-Francorchamps",
    country: "Belgium",
    date: "27 Jul 2026",
    status: "live",
    quali: "PENDING",
    finish: "NEXT",
    points: 0,
    topSpeedKph: 349,
    sectorPace: [96, 98, 95],
    summary: "Active weekend focus: low-drag Kemmel setup paired with rain-ready floor stability.",
  },
  {
    round: 14,
    gp: "Hungarian GP",
    circuit: "Hungaroring",
    country: "Hungary",
    date: "03 Aug 2026",
    status: "upcoming",
    points: 0,
    topSpeedKph: 318,
    sectorPace: [92, 95, 93],
    summary: "Maximum downforce package validation before the summer factory shutdown.",
  },
  {
    round: 15,
    gp: "Dutch GP",
    circuit: "Zandvoort",
    country: "Netherlands",
    date: "31 Aug 2026",
    status: "upcoming",
    points: 0,
    topSpeedKph: 326,
    sectorPace: [94, 96, 95],
    summary: "Banked Hugenholtz & Luyendyk telemetry calibration post-summer break.",
  },
];

export interface JournalArticle {
  slug: string;
  roundTag: string;
  category: "RACE REPORT" | "TELEMETRY" | "GARAGE" | "FEATURE";
  date: string;
  title: string;
  excerpt: string;
  readTime: string;
  imageRel: string;
  metrics: { label: string; value: string }[];
  paragraphs: string[];
}

export const JOURNAL_ARTICLES: JournalArticle[] = [
  {
    slug: "hungarian-gp",
    roundTag: "ROUND 12 // SILVERSTONE",
    category: "RACE REPORT",
    date: "12 JUL 2026",
    title: "SILVERSTONE COMPOSURE & P1 DEFENCE",
    excerpt:
      "A composed drive through a difficult weekend secured crucial points — and kept Kimi at the top of the championship heading into Spa.",
    readTime: "04 MIN READ",
    imageRel: "timeline/2026.webp",
    metrics: [
      { label: "CLASSIFIED", value: "P4" },
      { label: "POINTS ADDED", value: "+12" },
      { label: "PEAK LATERAL", value: "5.4 G" },
      { label: "FASTEST LAP", value: "1:26.744" },
    ],
    paragraphs: [
      "Silverstone arrived with shifting crosswinds across Copse and Maggotts-Becketts that unsettled nearly half the grid during FP2. Rather than chasing peak headline trim, Kimi and the Brackley engineering group locked in a progressive mechanical balance designed to protect the front-left across stint two.",
      "Qualifying P6 left work to be done into Village and onto the Wellington Straight. An assertive opening lap gained two positions cleanly around Stowe before virtual safety car timing demanded disciplined delta compliance.",
      "Over the closing eighteen laps on fresh hard tyres, Antonelli matched the race leaders tenth-for-tenth while managing battery deploy out of Club. Crossing the line P4 scored 12 vital points — holding P1 overall ahead of Round 13 at Spa-Francorchamps.",
    ],
  },
  {
    slug: "imola-home-victory",
    roundTag: "ROUND 10 // IMOLA",
    category: "FEATURE",
    date: "21 JUN 2026",
    title: "MINUTES FROM BOLOGNA: FIRST HOME WIN",
    excerpt:
      "Growing up fifteen kilometres from the Santerno Valley, taking checkered flag in front of home grandstands validated every lap since 2012.",
    readTime: "06 MIN READ",
    imageRel: "timeline/2024.webp",
    metrics: [
      { label: "CLASSIFIED", value: "P1" },
      { label: "POLE POSITION", value: "1:14.208" },
      { label: "LAPS LED", value: "63 / 63" },
      { label: "SECTOR 2 GAP", value: "-0.184S" },
    ],
    paragraphs: [
      "Emilia Romagna is where Kimi's story began at six years old in coastal karting paddocks. Driving out through Tamburello in silver and Petronas cyan carried a quiet electricity all weekend.",
      "A clean Launch Control trace paired with aggressive Acque Minerali kerb discipline stretched the opening cushion beyond undercut range by lap 14.",
      "Holding the trophy above the Santerno podium bridged fourteen years of progression — from 2012 rental karts straight into Factory Mercedes-AMG machinery.",
    ],
  },
  {
    slug: "w17-active-aero-briefing",
    roundTag: "TECH BRIEF // W17",
    category: "GARAGE",
    date: "18 JUL 2026",
    title: "INSIDE THE 2026 X-MODE & Z-MODE BALANCE",
    excerpt:
      "How the driver_012 telemetry group tunes transition speed between high-downforce cornering and low-drag Kemmel straight trim.",
    readTime: "05 MIN READ",
    imageRel: "timeline/2025.webp",
    metrics: [
      { label: "MGU-K OUTPUT", value: "350 KW" },
      { label: "ACTUATION LAG", value: "0.14 S" },
      { label: "DRAG DROP", value: "-31%" },
      { label: "PEAK VMAX", value: "349 KPH" },
    ],
    paragraphs: [
      "Under the 2026 regulatory reset, energy harvesting and active wing actuators turn every long straight like Spa's Kemmel climb into an aerodynamic transition laboratory.",
      "With 350kW electrical deployment now matching internal combustion output closely, smooth pedal map linearity out of La Source and Eau Rouge becomes worth three tenths by Les Combes.",
      "In Garage 012, simulator runs prior to Belgium focus on rear pitch stability the instant front and rear flaps snap closed under braking.",
    ],
  },
  {
    slug: "spa-sector-analysis",
    roundTag: "PREVIEW // ROUND 13",
    category: "TELEMETRY",
    date: "23 JUL 2026",
    title: "SPA-FRANCORCHAMPS: EAU ROUGE TO BLANCHIMONT",
    excerpt:
      "Breaking down compression loads through Raidillon and tyre-warmup strategy across 7.004km of Ardennes tarmac.",
    readTime: "03 MIN READ",
    imageRel: "timeline/2019.webp",
    metrics: [
      { label: "TRACK LENGTH", value: "7.004 KM" },
      { label: "FULL THROTTLE", value: "78%" },
      { label: "COMPRESSION", value: "2.1 G VERT" },
      { label: "LAPS", value: "44" },
    ],
    paragraphs: [
      "Few circuits reward bravery over commit-blind bumps quite like Spa-Francorchamps. Sector 1 demands total faith at 315 kph through Eau Rouge; Sector 2 punishes understeer through Pouhon.",
      "With Ardennes micro-climates rarely staying uniform across all three sectors simultaneously, communication between race wall and visor display defines qualifying.",
    ],
  },
];

export interface StoreProduct {
  slug: string;
  sku: string;
  name: string;
  category: "HELMETS" | "APPAREL" | "PRINTS";
  price: number;
  tag: string;
  sizes: string[];
  editions: string[];
  accentCode: string;
  imageRel: string;
  description: string;
  specs: string[];
}

export const STORE_PRODUCTS: StoreProduct[] = [
  {
    slug: "hp77-carbon-gold-1-2",
    sku: "GR1-012-HLM",
    name: "1:2 BELL HP77 CARBON-GOLD REPLICA",
    category: "HELMETS",
    price: 340,
    tag: "LIMITED 500 UNITS",
    sizes: ["ONE SIZE (1:2)", "1:5 DESK"],
    editions: ["2026 SPEC", "SIGN-PLATE #012"],
    accentCode: "012 // HELMET SPEC",
    imageRel: "footer/helmet.webp",
    description:
      "Scale faithful reproduction of Kimi Antonelli's 2026 carbon weave and metallic gold aero shell with chrome cyan visor tear-offs.",
    specs: ["AUTOCLAVE WEAVE FINISH", "ACRYLIC DUST CASE", "NUMBERED PLAQUE"],
  },
  {
    slug: "grido1-pitwall-shell",
    sku: "GR1-012-SHL",
    name: "GRIDO1 012 PITWALL TECHNICAL SHELL",
    category: "APPAREL",
    price: 265,
    tag: "SEASON 2026 DROP",
    sizes: ["S", "M", "L", "XL"],
    editions: ["STEALTH BLACK", "CYAN ACCENT"],
    accentCode: "PW-W17 // OUTERWEAR",
    imageRel: "timeline/2025.webp",
    description:
      "Three-layer seam-sealed paddock shell featuring laser-perforated telemetry vents, AquaGuard zips, and driver_012 shoulder mark.",
    specs: ["3L RIPSTOP MEMBRANE", "CHAMFERED CUFF TABS", "INTERNAL COMMS POCKET"],
  },
  {
    slug: "antonelli-telemetry-hoodie",
    sku: "GR1-012-HDY",
    name: "DRIVER_012 HEAVYWEIGHT HOODIE",
    category: "APPAREL",
    price: 145,
    tag: "CORE UNIFORM",
    sizes: ["S", "M", "L", "XL"],
    editions: ["JET INK", "ICE 50"],
    accentCode: "480 GSM // JERSEY",
    imageRel: "paddock/portrait.webp",
    description:
      "Box-cut 480gsm organic cotton fleece with high-density OSWALD back typography and metallic cyan coordinate print.",
    specs: ["480 GSM LOOPBACK", "DROP SHOULDER FIT", "PRE-SHRUNK GARMENT"],
  },
  {
    slug: "bologna-karting-tee",
    sku: "GR1-012-TEE",
    name: "FROM KARTS TO F1 TECHNICAL TEE",
    category: "APPAREL",
    price: 78,
    tag: "HERITAGE DROP",
    sizes: ["XS", "S", "M", "L", "XL"],
    editions: ["OBSIDIAN", "CHALK"],
    accentCode: "2012-2026 // ARCHIVE",
    imageRel: "timeline/2012.webp",
    description:
      "Combines heavyweight combed jersey with stepped timeline blueprint artwork charting 2012 karting through 2026 Formula 1.",
    specs: ["280 GSM COMBED COTTON", "WOVEN GRIDO1 LABEL", "RELAXED TRACK CUT"],
  },
  {
    slug: "spa-sector-lithograph",
    sku: "GR1-012-PRT",
    name: "SPA-FRANCORCHAMPS SECTOR LITHOGRAPH",
    category: "PRINTS",
    price: 95,
    tag: "ARCHIVE EDITION",
    sizes: ["50X70CM", "70X100CM"],
    editions: ["CYAN FOIL", "MONO"],
    accentCode: "7.004KM // PRINT",
    imageRel: "hero/ui/circuit-spa.webp",
    description:
      "Museum-grade 310gsm cotton rag print mapping the 907-vertex circuit trace with silver foil coordinate reticule.",
    specs: ["310 GSM HAHNEMÜHLE", "EMBOSSED SEAL", "UNFRAMED TUBE"],
  },
  {
    slug: "team-cap-012",
    sku: "GR1-012-CAP",
    name: "ANTONELLI 012 PADDOCK CAP",
    category: "APPAREL",
    price: 58,
    tag: "BACK IN STOCK",
    sizes: ["ADJUSTABLE"],
    editions: ["CARBON BLK", "TRICOLORE BILL"],
    accentCode: "012 // HEADWEAR",
    imageRel: "timeline/2019.webp",
    description:
      "6-panel performance microfiber crown with 3D weld 012 crest and stealth Italian tricolor peak piping.",
    specs: ["LASER MESH BACK", "SWEATBAND LINER", "MATTE ALLOY CLASP"],
  },
];

export interface HelmetHotspot {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  position3D: [number, number, number];
  specs: string[];
  description: string;
}

export const HELMET_HOTSPOTS: HelmetHotspot[] = [
  {
    id: "shell",
    code: "01 // SHELL",
    title: "AUTOCLAVE CARBON-KEVLAR COMPOSITE",
    subtitle: "FIA 8860-2018 ABP HOMOLOGATION",
    position3D: [0.0, 0.34, 0.02],
    specs: ["WEIGHT: 1,180G READY", "12-LAYER PREPREG WEAVE", "ZERO-GAP GOLD FLUSH"],
    description:
      "Ultra-lightweight high-modulus carbon weave paired with bespoke Italian Tricolore crown stripes and stealth metallic gold flake.",
  },
  {
    id: "visor",
    code: "02 // VISOR",
    title: "OPTICAL GRADE 5MM POLYCARBONATE",
    subtitle: "ANTI-FOG DUAL PANE + CYAN IRIDIUM",
    position3D: [0.0, 0.08, 0.28],
    specs: ["ZYLON BROW STRIP", "CENTRAL LOCK LATCH", "320 KPH TEAR-OFF STACK"],
    description:
      "Narrowed ballistic eyeport reinforced with advanced Zylon composite brow strip for impact resistance without peripheral compromise.",
  },
  {
    id: "aero",
    code: "03 // AERO",
    title: "CFD CHIN BAR & REAR SPOILER",
    subtitle: "ZERO-LIFT COCKPIT WAKE INTEGRATION",
    position3D: [0.0, -0.18, 0.25],
    specs: ["14 INTAKE CHANNELS", "REAR WAKE DIFFUSER", "DRAG -4.2% @ 330KPH"],
    description:
      "Wind-tunnel sculpted lower diffuser and rear ducktail stabilizer tuned specifically for W17 airbox inlet flow.",
  },
  {
    id: "hans",
    code: "04 // SAFETY",
    title: "TITANIUM FHR ANCHORS & COMMS",
    subtitle: "BINAURAL PITWALL TELEMETRY LINK",
    position3D: [0.22, -0.14, 0.04],
    specs: ["M6 TITANIUM POSTS", "DUAL NOISE-CANCEL MIC", "INTEGRATED HYDRATION"],
    description:
      "Quick-release helmet restraint anchors aligned to Kimi's bespoke race seat geometry with redundant pit-wall audio channel.",
  },
];
