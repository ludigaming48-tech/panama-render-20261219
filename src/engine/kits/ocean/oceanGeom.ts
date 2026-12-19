// Dependency-free data + kinematics + solids of the "ocean" kit (video 9: the depth levels, a face-drawn foam cup lowered from a research ship down to the Challenger Deep and back).
// A story stage imports THIS (types and pure math), never ocean.tsx.
// World layout (y is up, the surface of the sea is y = SURF; the column the cup travels is x = 0, z = 0; the camera at az 0 looks -z):
//   SHIP      : stern at x -3, bow at x -42 (deck top y = 0, beam 10), A-frame at the stern: its head sheave is HEAD, the winch cable hangs from it
//   COLUMN    : the water column, a marker rope at MARK_X with one signboard per LEVEL; depth is DRAWN COMPRESSED (DEPTHS: real metres -> world metres), the story says so
//   WRECK     : the Titanic bow on a ledge at x 6..28 around 3,800 m
//   TRENCH    : two rock walls at x = -+18 from 5,500 m down, the sea floor at SEABED
//   CABIN     : interior zone (OFFC) dressed as the Trieste crew sphere or the Deepsea Challenger pod; FOAM: interior zone inside the cup foam
export type V3 = [number, number, number];
export type Box = [number, number, number, number, number, number, string];
export const SURF = -2.4;
/** real depth (m) -> world metres below the surface (compressed on purpose: 10,935 m = 170 m) */
export const DEPTHS: [number, number][] = [[0, 0], [50, -6], [200, -24], [1000, -48], [4000, -96], [6000, -120], [10935, -170]];
export const depthY = (d: number) => { const A = DEPTHS; if (d <= 0) return SURF - d * 0.12;   // negative depth = above the surface (the cup leaves the water)
   for (let i = 1; i < A.length; i++) if (d <= A[i][0]) { const [d0, y0] = A[i - 1], [d1, y1] = A[i]; return SURF + y0 + (y1 - y0) * (d - d0) / (d1 - d0); } return SURF + A[A.length - 1][1]; };
export const yDepth = (y: number) => { const A = DEPTHS, r = y - SURF; if (r >= 0) return -r / 0.12; for (let i = 1; i < A.length; i++) if (r >= A[i][1]) { const [d0, y0] = A[i - 1], [d1, y1] = A[i]; return d0 + (d1 - d0) * (r - y0) / (y1 - y0); } return A[A.length - 1][0]; };
export const SEABED = depthY(10935);
export const SHIP = {x0: -42, x1: -3, hw: 5, draft: 5.6};
export const HEAD: V3 = [0.3, 8.4, 0];
export const MARK_X = 3.0;
export type Level = {n: number; title: string; range: string; d0: number; y: number; col: string; ink: string; bg: string};
export const LEVELS: Level[] = [
  {n: 1, title: 'ZONA CAHAYA', range: '0–200 M', d0: 0, y: SURF - 4.2, col: '#2ec4d8', ink: '#063a48', bg: '#e8fbff'},
  {n: 2, title: 'ZONA SENJA', range: '200–1.000 M', d0: 200, y: depthY(200) - 2.3, col: '#3f7fd6', ink: '#0d2250', bg: '#e6efff'},
  {n: 3, title: 'ZONA TENGAH MALAM', range: '1.000–4.000 M', d0: 1000, y: depthY(1000) - 2.3, col: '#5b4fc9', ink: '#1a1450', bg: '#ece9ff'},
  {n: 4, title: 'ZONA ABISAL', range: '4.000–6.000 M', d0: 4000, y: depthY(4000) - 2.3, col: '#b04fb8', ink: '#3a1040', bg: '#f8e6fb'},
  {n: 5, title: 'ZONA HADAL', range: '6.000 M +', d0: 6000, y: depthY(6000) - 2.3, col: '#e8504a', ink: '#481210', bg: '#ffe9e6'},
];
export const SIGN = {x: 3.0, z: 0.0, w: 4.8, h: 2.7};
/** the Titanic bow: lofted hull, local origin = the foot of the stem on the ledge; the ledge top is TIT_Y */
export const TIT_Y = depthY(3800) - 3.4;
export const TIT_C: V3 = [9.5, TIT_Y, -1.0];
export const TIT_SEC: {u: number; w: number; y0: number; y1: number}[] = [{u: 0, w: 0.25, y0: 8.0, y1: 10.6}, {u: 2.4, w: 2.6, y0: 3.8, y1: 11.4}, {u: 7, w: 6.2, y0: 0.6, y1: 12.4}, {u: 13, w: 8.4, y0: 0, y1: 13.0}, {u: 19, w: 8.8, y0: 0, y1: 13.0}];
/** trench: the two walls start here (world y) */
export const TRENCH_TOP = depthY(5600);
export const TRENCH_X = 18;
// ---------- the cup path: smooth monotone interpolation of (second, depth) keys ----------
export type DKey = [number, number];
/** depth (real metres) at absolute real second t from [t, depth] keys: monotone cubic (PCHIP, no overshoot), flat at both ends; a repeated depth is a hold (zero speed) */
export const depthAtKeys = (keys: DKey[], t: number) => {
  const n = keys.length; if (t <= keys[0][0]) return keys[0][1]; if (t >= keys[n - 1][0]) return keys[n - 1][1];
  const dl: number[] = []; for (let i = 0; i < n - 1; i++) dl.push((keys[i + 1][1] - keys[i][1]) / Math.max(1e-6, keys[i + 1][0] - keys[i][0]));
  const m: number[] = []; for (let i = 0; i < n; i++) m.push(i === 0 || i === n - 1 ? 0 : dl[i - 1] * dl[i] <= 0 ? 0 : 2 * dl[i - 1] * dl[i] / (dl[i - 1] + dl[i]));
  let i = 0; while (i + 1 < n - 1 && keys[i + 1][0] <= t) i++;
  const [t0, d0] = keys[i], [t1, d1] = keys[i + 1], h = t1 - t0, u = (t - t0) / h, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * d0 + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * d1 + (u3 - u2) * h * m[i + 1];
};
/** cup shrink with depth: the air inside the foam is compressed (schematic, real cups lose roughly half to two thirds of their size) */
export const cupScale = (d: number) => d < 200 ? 1 - 0.04 * d / 200 : d < 1000 ? 0.96 - 0.12 * (d - 200) / 800 : d < 4000 ? 0.84 - 0.2 * (d - 1000) / 3000 : d < 6000 ? 0.64 - 0.1 * (d - 4000) / 2000 : 0.54 - 0.16 * Math.min(1, (d - 6000) / 4935);
// ---------- things the stage supplies per frame ----------
export type Expr = 'neutral' | 'happy' | 'squint' | 'shock' | 'sweat' | 'strain' | 'wink' | 'grin';
export type CupP = {p: V3; s?: number; expr?: Expr; bag?: boolean; creases?: number; lamp?: number; ry?: number; tilt?: number; v?: V3};   // v = velocity (m/s): bubble trails, speed lines
export type GaugeP = {p: V3; val: number; text: string; expr: Expr; s?: number; shake?: number};
export type Label = {text: string; sub?: string; p: V3; s?: number; tone?: 'ink' | 'red' | 'blue' | 'gold' | 'teal'; to?: V3};
export type OThings = {
  air?: boolean;                                         // the camera is above the water (deck shots)
  cups?: CupP[]; gauge?: GaugeP;
  wreck?: number;                                        // a flood of warm light on the Titanic bow (0..1)
  bubbleSrc?: CupP;                                      // where the bubbles rise from (default: the first cup), e.g. the diver's mouthpiece
  cable?: boolean;                                       // the winch cable from the A-frame head down to the first cup
  angler?: {p: V3; glow: number; bite?: number};         // anglerfish: lure glow 0..1, jaw open 0..1
  whale?: {p: V3; pitch: number};
  splash?: {p: V3; t: number; big?: number};
  puff?: {p: V3; t: number};
  fx?: {snow?: number; bubbles?: number; streak?: number; rings?: number; shafts?: number; glow?: number};   // densities 0..1
  focusCup?: number;
  cabin?: {kind: 'trieste' | 'dsc'; t: number; view?: 'in' | 'out'};
  foam?: {squeeze: number};
  sub?: {kind: 'trieste' | 'dsc'; p: V3; lights: number; ry?: number};
  labels?: Label[];
  stopwatch?: number;                                    // minutes shown (0..20) on the cabin stopwatch
  diver?: boolean;                                       // dive stage + rope with buoy at 50 m
  deckGear?: boolean;                                    // table, crates on deck (always present; flag kept for stories that remove it)
  tiny?: boolean;
};
// ---------- cabin / foam interior zones (far from the sea so shots never see each other) ----------
export const OFFC: V3 = [400, 0, 0];
export const CAB_R = 3.7, CAB_Y = 1.75;
export const OFFF: V3 = [600, 0, 0];
export const CABIN = (x: number, y: number, z: number): V3 => [OFFC[0] + x, y, OFFC[2] + z];
export const FOAMP = (x: number, y: number, z: number): V3 => [OFFF[0] + x, y, OFFF[2] + z];
// ---------- solids (gates: camera collisions, occlusion) ----------
export function staticSolids(): Box[] {
  const S: Box[] = [];
  S.push([SHIP.x0, SHIP.x1, -SHIP.draft, 0, -SHIP.hw, SHIP.hw, 'hull']);
  S.push([-12, -3, 0, 1.2, -5, -4.3, 'bulwark P']); S.push([-12, -3, 0, 0.55, 4.3, 5, 'bulwark S']);
  S.push([-3.4, -2.6, 0, 8.6, -3.4, -2.6, 'A-frame leg P']); S.push([-3.4, -2.6, 0, 8.6, 2.6, 3.4, 'A-frame leg S']);
  S.push([-14, -10, 0, 6.2, -4.6, -1.6, 'bridge']);
  S.push([-9.7, -7.3, 0, 1.0, -2.6, -1.0, 'deck table']);
  S.push([-7.3, -5.5, 0, 1.8, -3.7, -1.3, 'winch drum']);
  S.push([TIT_C[0] - 3, TIT_C[0] + 22, TIT_Y - 3.4, TIT_Y, TIT_C[2] - 10, TIT_C[2] + 10, 'wreck ledge']);
  S.push([TIT_C[0] + 0.8, TIT_C[0] + 19, TIT_Y, TIT_Y + 13, TIT_C[2] - 8.4, TIT_C[2] + 8.4, 'Titanic bow']);
  S.push([-90, 90, SEABED - 2, SEABED, -90, 90, 'sea floor']);
  S.push([-90, -TRENCH_X, SEABED, TRENCH_TOP, -90, 90, 'trench wall W']); S.push([TRENCH_X, 90, SEABED, TRENCH_TOP, -90, 90, 'trench wall E']);
  for (const l of LEVELS) S.push([SIGN.x - SIGN.w / 2, SIGN.x + SIGN.w / 2, l.y - SIGN.h / 2, l.y + SIGN.h / 2, SIGN.z - 0.12, SIGN.z + 0.12, 'sign ' + l.n]);
  return S;
}
/** people stand on: the deck (y = 0) needs nothing; the dive stage (a wire platform on the rope at 50 m) and nothing else */
export const STAGE_Y = depthY(50) - 0.2;
export const STAGE: V3 = [-1.4, STAGE_Y, 0];
export const standOn = (): Box[] => [[STAGE[0] - 1.1, STAGE[0] + 1.1, STAGE_Y - 0.08, STAGE_Y, -0.9, 0.9, 'dive stage']];
