// Dependency-free data + solids + Warwolf kinematics of the "castle" kit (video 8: Stirling 1304 / the Warwolf trebuchet). A story stage imports THIS (types and pure math), never castle.tsx.
// World layout (north = -z; the camera at az 0 looks -z; zones far apart so shots never see each other; the sky dome follows the camera):
//   CAMP      : z -4 .. -34 (English siege camp: tents, banners, fires, four small mangonels, Edward's pavilion on a low mound)
//   WARWOLF   : base WB = (8, 0, -20); throws toward -z (local u = -z, lateral = +x). Pivot 7 m up, long arm 10 m, short arm 4 m, hinged weight hanging 2.2 m below the short end.
//   CASTLE    : front curtain wall z -50..-48 (x -16..16, 7 m, merlons), gatehouse x -4.5..4.5 (10.5 m), corner towers x +-16.5, inner wall z -56.5..-54.5 (9 m), keep behind, crag behind that
//   CHURCH    : (62, 0, -8): stone church whose lead roof is stripped, scaffold, ladder, cart + rolls
//   ROOM      : (200, 0) one interior zone dressed two ways (war tent with the plan / map table, or the monastery scriptorium)
export type V3 = [number, number, number];
export const WB: V3 = [8, 0, -20];
export const WALL_Z = -49, INNER_Z = -55.5, HIT_X = 8;
export const WALL_H = 7, INNER_H = 9;
export const CHURCH_C: V3 = [62, 0, -8];
export const ROOM_C: [number, number] = [200, 0];
export const ROOM_W = 13, ROOM_Z0 = -4.6, ROOM_Z1 = 14, ROOM_H = 4.6;
export const PIV_Y = 7.0, ARM_L = 10.0, ARM_S = 4.0, SLING = 3.5, HANG = 1.5;   // Warwolf dimensions (m)
/** a point of the Warwolf frame: lat (x), u (throw direction = -z), y */
export const wwPt = (lat: number, u: number, y: number): V3 => [WB[0] + lat, y, WB[2] - u];
export type Item = {
  k: 'flag' | 'scroll' | 'quill' | 'hammer' | 'sword' | 'beam' | 'roll' | 'torch' | 'plank';
  hold?: {who: string; h?: 'L' | 'R'}; p?: V3; ry?: number; rz?: number; s?: number; t?: number;
};
export type Label = {text: string; sub?: string; p: V3; s?: number; tone?: 'ink' | 'red' | 'blue' | 'gold'; to?: V3};
export type CThings = {
  sky?: 'overcast' | 'dawn';
  ww?: {build: number; fire: number};                  // Warwolf: build 0..1, fire = seconds since the release (< 0 = cocked, waiting)
  hit?: {n: 0 | 1 | 2; t: number};                     // wall holes opened so far (1 = outer wall, 2 = both) and seconds since the last impact (dust)
  mang?: {t: number};                                  // the small mangonels fire from this second on (t < 0 = all cocked)
  gate?: number;                                       // gate leaves open 0..1
  church?: {lead: number; rolls: number};              // lead stripped 0..1, rolls stacked on the ground / cart
  cart?: {x: number};                                  // the loaded cart's x (church side)
  room?: {kind: 'war' | 'scribe'; table?: 'plan' | 'map'; route?: number; pins?: number; ink?: number; docs?: boolean; plan?: number};
  rail?: number;                                       // timeline pennants raised 0..4
  white?: V3[];                                        // extra white flags on poles (wall top, gate...)
  labels?: Label[];
  items?: Item[];
};
// ---------- Warwolf kinematics ----------
const OMEGA = 1.31, DECAY = 0.35, T_REL = 1.34;
/** arm angle phi (deg, from +u rotating up): 220 = cocked (long end down behind), 90 = vertical, then a damped swing about 90 */
export const armPhi = (fire: number) => fire <= 0 ? 220 : 90 + 130 * Math.cos(OMEGA * fire) * Math.exp(-DECAY * fire);
const D2R = Math.PI / 180;
export const RELEASE_T = T_REL;
/** tip of the long arm (u, y) */
export const tipUY = (phi: number): [number, number] => [ARM_L * Math.cos(phi * D2R), PIV_Y + ARM_L * Math.sin(phi * D2R)];
/** short-arm end (u, y) */
export const shortUY = (phi: number): [number, number] => [ARM_S * Math.cos((phi - 180) * D2R), PIV_Y + ARM_S * Math.sin((phi - 180) * D2R)];
/** sling direction angle (deg) */
export const slingPsi = (fire: number) => { if (fire <= 0) return 215; const e = (u: number) => u * u * (3 - 2 * u);
  if (fire < T_REL) return 215 - 65 * e(Math.pow(fire / T_REL, 1.6));
  return 150 - 105 * (1 - Math.exp(-(fire - T_REL) * 2.6)); };
const HIT1: V3 = [HIT_X, 5.2, WALL_Z + 1.0], HIT2: V3 = [HIT_X, 1.9, INNER_Z + 1.0];
export const HOLE1: [number, number] = [HIT_X, 5.2], HOLE2: [number, number] = [HIT_X, 1.9];
const FLY_VX = 20;   // m/s along -z (cartoon speed: the flight lasts ~1.4 s)
/** the stone: position, phase and the seconds of each event after the release */
export function stoneAt(fire: number): {p: V3; phase: 'rest' | 'sling' | 'fly' | 'pierce' | 'gone'; hit1: boolean; hit2: boolean; t1: number; t2: number} {
  const phi = armPhi(fire), [tu, ty] = tipUY(phi), psi = slingPsi(fire) * D2R;
  if (fire < T_REL) { const u = tu + SLING * Math.cos(psi), y = Math.max(0.3, ty + SLING * Math.sin(psi)); return {p: wwPt(0, u, y), phase: fire <= 0 ? 'rest' : 'sling', hit1: false, hit2: false, t1: 99, t2: 99}; }
  const ph0 = armPhi(T_REL), [u0, y0] = tipUY(ph0), ps0 = slingPsi(T_REL) * D2R, uR = u0 + SLING * Math.cos(ps0), yR = y0 + SLING * Math.sin(ps0);
  const zR = WB[2] - uR, x1 = zR - HIT1[2], s0 = 0.2, a = (yR + s0 * x1 - HIT1[1]) / (x1 * x1), tf = x1 / FLY_VX, t = fire - T_REL;
  if (t < tf) { const x = FLY_VX * t; return {p: [HIT_X, yR + s0 * x - a * x * x, zR - x], phase: 'fly', hit1: false, hit2: false, t1: 99, t2: 99}; }
  const len = HIT1[2] - HIT2[2], slope = (HIT1[1] - HIT2[1]) / len, tp = len / (FLY_VX * 0.55), t1 = t - tf;
  if (t1 < tp) { const k = t1 / tp; return {p: [HIT_X, HIT1[1] - slope * len * k, HIT1[2] - len * k], phase: 'pierce', hit1: true, hit2: false, t1, t2: 99}; }
  return {p: [HIT_X, 0.8, HIT2[2] - 2.4], phase: 'gone', hit1: true, hit2: true, t1, t2: t1 - tp};
}
/** seconds after the release at which the stone hits the outer / inner wall */
export const HIT_T1 = (() => { const ph0 = armPhi(T_REL), [u0] = tipUY(ph0), ps0 = slingPsi(T_REL) * D2R, uR = u0 + SLING * Math.cos(ps0); return T_REL + (WB[2] - uR - HIT1[2]) / FLY_VX; })();
export const HIT_T2 = HIT_T1 + (HIT1[2] - HIT2[2]) / (FLY_VX * 0.55);
// ---------- small mangonels ----------
export const MANG: {p: V3; off: number}[] = [{p: [-27, 0, -31], off: 0.0}, {p: [-18, 0, -33], off: 1.1}, {p: [21, 0, -32], off: 2.0}, {p: [29, 0, -30], off: 0.6}];
export const MANG_PERIOD = 3.6;
/** the timeline rail: four month poles in front of the camp (APR, MEI, JUN, JUL) */
export const RAIL: V3[] = [[-14, 0, -7.5], [-8.5, 0, -7.5], [-3, 0, -7.5], [2.5, 0, -7.5]];
export const EDWARD_PAV: V3 = [-24, 0, -12];
/** arm angle (deg) of a small mangonel and the ball position (undefined when not in the air) for a time t */
export function mangAt(t: number, off: number, base: V3): {phi: number; ball?: V3; dust?: number} {
  if (t < 0) return {phi: 215};
  const c = ((t + off * 1.0) % MANG_PERIOD + MANG_PERIOD) % MANG_PERIOD;
  const e = (u: number) => u * u * (3 - 2 * u);
  if (c < 0.3) { const phi = 215 - 140 * e(c / 0.3); return {phi, ball: c > 0.18 ? flyBall(base, c - 0.18) : undefined}; }
  const phi = c < 0.6 ? 75 + 8 * Math.sin((c - 0.3) * 18) * Math.exp(-(c - 0.3) * 5) : 75 + 140 * e((c - 0.6) / 2.4);
  const tf = c - 0.18;
  return {phi: Math.min(215, phi), ball: tf < 1.05 ? flyBall(base, tf) : undefined, dust: tf >= 1.05 && tf < 1.9 ? (tf - 1.05) / 0.85 : undefined};
}
const flyBall = (base: V3, t: number): V3 => { const k = Math.max(0, Math.min(1, t / 1.05)), zt = WALL_Z + 1.4, xt = base[0] * 0.55 + (HIT_X - 12) * 0.45;
  return [base[0] + (xt - base[0]) * k, 2.2 + (1.2 - 2.2) * k + 7.0 * 4 * k * (1 - k), base[2] + (zt - base[2]) * k]; };
export const mangDustPt = (base: V3): V3 => { const zt = WALL_Z + 1.4, xt = base[0] * 0.55 + (HIT_X - 12) * 0.45; return [xt, 1.2, zt]; };
// ---------- solids ----------
type Sol = [number, number, number, number, number, number, string];
/** always-present masses (castle, crag, church, room) - thin parts are left out on purpose; the Warwolf uprights are listed in wwSolids */
export const staticSolids = (): Sol[] => {
  const [cx, , cz] = CHURCH_C, [rx] = ROOM_C, w = ROOM_W / 2 + 0.06;
  return [
    [-16, 16, 0, WALL_H, WALL_Z - 1, WALL_Z + 1, 'front wall'], [-4.5, 4.5, 0, 10.5, WALL_Z - 2.5, WALL_Z + 2.5, 'gatehouse'],
    [-19.7, -13.3, 0, 11.5, WALL_Z - 3.2, WALL_Z + 3.2, 'tower W'], [13.3, 19.7, 0, 11.5, WALL_Z - 3.2, WALL_Z + 3.2, 'tower E'],
    [-16, 16, 0, INNER_H, INNER_Z - 1, INNER_Z + 1, 'inner wall'], [-7, 7, 0, 19, -68, -60, 'keep'], [-40, 40, 0, 14, -92, -72, 'crag'],
    [cx - 6.2, cx + 6.2, 0, 5.2, cz - 3.7, cz + 3.7, 'church'], [cx - 6.4, cx + 6.4, 5.2, 8.6, cz - 1.3, cz + 1.3, 'church roof'],
    [rx - w, rx + w, 0, ROOM_H, ROOM_Z0 - 0.08, ROOM_Z0 + 0.06, 'room back wall'], [rx - w, rx - w + 0.12, 0, ROOM_H, ROOM_Z0, ROOM_Z1, 'room left wall'], [rx + w - 0.12, rx + w, 0, ROOM_H, ROOM_Z0, ROOM_Z1, 'room right wall'],
    [rx - 1.7, rx + 1.7, 0, 0.95, 0.0, 1.8, 'room table'],
  ];
};
/** the Warwolf's uprights (4 thin legs): only the base footprint blocks the floor logic, listed for the gates */
export const wwSolids = (t: CThings): Sol[] => { if (!t.ww || t.ww.build < 0.2) return []; return [[WB[0] - 2.3, WB[0] + 2.3, 0, 0.55, WB[2] - 5.1, WB[2] + 5.1, 'warwolf base']]; };
