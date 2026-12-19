// Deterministic geometry, coordinates, surfaces & collision solids for "Pintu Air Kanal Panama" (10_canal)
// Zero Three/React dependencies so Node gates.ts runs fast.
export type V3 = [number, number, number];

/** Seeded deterministic RNG (Mulberry32) */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ease = (t: number) => { t = cl(t); return t * t * (3 - 2 * t); };

// ---------- Zone A: 3-Chamber Lock Staircase (x=0) ----------
export const Y_OCEAN = 0.0;
export const Y_L1 = 2.4;
export const Y_L2 = 4.8;
export const Y_GATUN = 7.2;

export const LOCK_W = 8.4;       // inner water channel half-width * 2 (x = -4.2 .. +4.2)
export const LOCK_HW = LOCK_W / 2;
export const WALL_W = 4.6;       // walkable concrete wall width on each side
export const WALL_TOP = 9.0;     // top deck height of upper walls (steps down visually per chamber)
export const DECK_1 = 3.4;       // Chamber 1 walkway deck height (Ocean=0 -> L1=2.4)
export const DECK_2 = 5.8;       // Chamber 2 walkway deck height (L1=2.4 -> L2=4.8)
export const DECK_3 = 8.2;       // Chamber 3 walkway deck height (L2=4.8 -> Gatun=7.2)

// Z boundaries of chambers (from Ocean +z stepping UP toward Gatun -z)
export const Z_OCEAN_GATE = 21.0;
export const Z_GATE_12 = 7.0;
export const Z_GATE_23 = -7.0;
export const Z_GATUN_GATE = -21.0;

// Zone origins (separated far along X so cameras never see another zone)
export const ZONE_B_X = 120;   // Cutaway underground culvert + valve wheel
export const ZONE_C_X = 220;   // Miter gate V-angle & pressure arrow diagram
export const ZONE_D_X = -120;  // Lake Gatun golden panorama

// ---------- Dynamic animated state passed from stage.ts to canal.tsx ----------
export type CanalState = {
  /** Which zone to render (only active zone renders -> zero cross-zone bleed & 3x faster!) */
  zone: 'A' | 'B' | 'C' | 'D';
  /** Which zone lighting/sky mood to emphasize */
  mood: 'morning' | 'midday' | 'cutaway' | 'golden';
  /** Ship pose in Zone A (world z, water y, scale=1, steam puff phase) */
  shipZ: number;
  shipY: number;
  shipRoll?: number;
  /** Water level in each lock chamber (Zone A) */
  w1: number;
  w2: number;
  w3: number;
  /** Miter gate open amounts 0=closed V, 1=open flat against wall */
  gOcean: number;
  g12: number;
  g23: number;
  gGatun: number;
  /** Electric towing mule Z position on walls (follows shipZ) */
  muleZ?: number;
  muleOn?: boolean;
  /** Zone B cutaway state */
  wheelRot: number;       // red valve handwheel angle (rad)
  valveOpen: number;      // 0 closed .. 1 open
  cutFlow: number;        // 0..1 water flow speed in culvert
  cutWater: number;       // chamber water height in cutaway (0.8 .. 3.8)
  cutShipY: number;       // ship height in cutaway
  cutJets: number;        // 0..1 floor jet strength
  /** Zone C pressure diagram */
  gateCClose: number;     // 0 slightly open .. 1 locked tight
  arrowPulse: number;     // 0..1 pressure arrow emphasis
  /** Zone D lake ship position */
  lakeShipX: number;
  lakeShipZ: number;
  /** Show special 3D prop billboard */
  showPumpSign?: boolean;
  showLevels?: boolean;
  showDrainFoam?: boolean;
  /** Optional ship hull inside Zone A/D */
  showShipA?: boolean;
  /** World-space wheel knob positions for grabbing hands */
  showCutLabels?: boolean;
};

/** Flat walkable decks for characters (x0, x1, y0, y1, z0, z1, name) */
export const STAND_ON: [number, number, number, number, number, number, string][] = [
  // Zone A east (+x) & west (-x) lock walkways for each terrace
  [LOCK_HW, LOCK_HW + WALL_W + 2, 0, DECK_1, Z_GATE_12, Z_OCEAN_GATE + 8, 'deck1_e'],
  [-LOCK_HW - WALL_W - 2, -LOCK_HW, 0, DECK_1, Z_GATE_12, Z_OCEAN_GATE + 8, 'deck1_w'],
  [LOCK_HW, LOCK_HW + WALL_W + 2, 0, DECK_2, Z_GATE_23, Z_GATE_12, 'deck2_e'],
  [-LOCK_HW - WALL_W - 2, -LOCK_HW, 0, DECK_2, Z_GATE_23, Z_GATE_12, 'deck2_w'],
  [LOCK_HW, LOCK_HW + WALL_W + 2, 0, DECK_3, Z_GATUN_GATE - 10, Z_GATE_23, 'deck3_e'],
  [-LOCK_HW - WALL_W - 2, -LOCK_HW, 0, DECK_3, Z_GATUN_GATE - 10, Z_GATE_23, 'deck3_w'],
  // Ocean quay front apron
  [-24, 24, 0, 0.0, Z_OCEAN_GATE + 6, Z_OCEAN_GATE + 20, 'ocean_quay'],
  // Zone B cutaway operator deck (top of dividing wall)
  [ZONE_B_X - 5.5, ZONE_B_X + 2.5, 0, 4.9, -4, 4, 'cut_deck'],
  // Zone C miter gate overlook deck
  [ZONE_C_X - 10, ZONE_C_X - 3.6, 0, 4.2, -10, 10, 'gatec_w'],
  [ZONE_C_X + 3.6, ZONE_C_X + 10, 0, 4.2, -10, 10, 'gatec_e'],
  // Zone D Lake Gatun viewing pier
  [ZONE_D_X - 12, ZONE_D_X + 12, 0, 1.4, 8, 18, 'lake_pier'],
];

/** Rough static solid boxes as tuples [x0,x1,y0,y1,z0,z1,name] matching gates/check_logic contract */
export function staticSolids(): [number, number, number, number, number, number, string][] {
  return [
    [LOCK_HW + 0.2, LOCK_HW + WALL_W, 0, DECK_1 - 0.1, Z_GATE_12, Z_OCEAN_GATE, 'wall1_e'],
    [-LOCK_HW - WALL_W, -LOCK_HW - 0.2, 0, DECK_1 - 0.1, Z_GATE_12, Z_OCEAN_GATE, 'wall1_w'],
    [LOCK_HW + 0.2, LOCK_HW + WALL_W, 0, DECK_2 - 0.1, Z_GATE_23, Z_GATE_12, 'wall2_e'],
    [-LOCK_HW - WALL_W, -LOCK_HW - 0.2, 0, DECK_2 - 0.1, Z_GATE_23, Z_GATE_12, 'wall2_w'],
    [LOCK_HW + 0.2, LOCK_HW + WALL_W, 0, DECK_3 - 0.1, Z_GATUN_GATE, Z_GATE_23, 'wall3_e'],
    [-LOCK_HW - WALL_W, -LOCK_HW - 0.2, 0, DECK_3 - 0.1, Z_GATUN_GATE, Z_GATE_23, 'wall3_w'],
  ];
}

export const standOn = STAND_ON;
