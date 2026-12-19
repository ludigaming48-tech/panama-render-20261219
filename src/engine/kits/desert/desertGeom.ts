// Dependency-free data + solids of the "desert" kit (video 7: wet sand / Egyptian colossus). A story stage imports THIS (types and pure math), never desert.tsx.
// World layout (one open world, zones far apart so shots never see each other; the sky dome follows the camera):
//   HAUL track  : along +x at z = 0 (x -30 .. 40), Nile valley far to -z, pyramids at z ~ -150
//   QUARRY      : (-60, 0)   cliff face + scaffold + the finished colossus on a ramp
//   TOMB        : (100, 0)   open-roof courtyard, three painted mural panels on the back wall, incense
//   LAB         : (140, 0)   bright physics lab (bench, sand tray, force gauge, bar-chart screen)
//   GRAINS      : (180, 0)   "inside the sand": giant grains and water bridges on a dark teal backdrop
//   BEACH       : (220, 0)   sand, sea, sandcastle, dry pile
export type V3 = [number, number, number];
export const QUARRY_C: [number, number] = [-60, 0];
export const TOMB_C: [number, number] = [100, 0];
export const LAB_C: [number, number] = [140, 0];
export const GRAIN_C: [number, number] = [180, 0];
export const BEACH_C: [number, number] = [220, 0];
export const PANEL_W = 2.7, PANEL_H = 1.9, PANEL_Y = 1.45;      // each mural panel (m)
export const TOMB_BACK_Z = -3.4;                                  // mural wall plane (z)
export const PANEL_X = [-2.8, 0, 2.8];                            // panel centres relative to TOMB_C[0]
export const LAB_W = 11, LAB_Z0 = -3.2, LAB_Z1 = 13, LAB_H = 4.6;
export const SLEDGE_L = 4.8;                                      // sledge length; its front (hitch) is at +SLEDGE_L/2 from the centre
export type Item = {
  k: 'jar' | 'chisel' | 'incense' | 'spray' | 'bucket' | 'shovel' | 'brush' | 'staff' | 'fan';
  hold?: {who: string; h?: 'L' | 'R'}; p?: V3; ry?: number; rz?: number; s?: number;
  t?: number;      // jar: tilt 0..1 (1 = pouring) | chisel: strike phase (frames) | spray: mist 0..1
};
export type DThings = {
  sky?: 'egypt' | 'plain';
  haul?: {x: number; z?: number; pile?: number; dust?: number; statue?: boolean; ropes?: {a: V3; b: V3; sag?: number}[]; slip?: number};
  quarryStatue?: boolean;
  wet?: {x0: number; x1: number; z: number; w: number; k?: number}[];                 // wet strips on the sand (pourer's trail)
  pour?: {from: V3; to: V3; on: number};                                               // a water stream (blue) from `from` falling to `to`
  chips?: {p: V3; t: number};                                                          // stone chips flying (t = seconds since the strike)
  lab?: {gauge: number; sx: number; wet: number; pile: number; chart: number; motor?: number; mist?: number};
  grains?: {wet: number; t: number};
  beach?: {castle: number; dryPile: number; splash?: number};
  items?: Item[];
};
type Sol = [number, number, number, number, number, number, string];
/** always-present solids (walls, bench, cliff...) */
export const staticSolids = (): Sol[] => {
  const [tx] = TOMB_C, [lx] = LAB_C, [qx] = QUARRY_C, w = LAB_W / 2 + 0.06;
  return [
    [tx - 5.2, tx + 5.2, 0, 2.9, TOMB_BACK_Z - 0.3, TOMB_BACK_Z + 0.02, 'tomb back wall'], [tx - 5.2, tx - 5.0, 0, 2.9, TOMB_BACK_Z, 6.2, 'tomb left wall'], [tx + 5.0, tx + 5.2, 0, 2.9, TOMB_BACK_Z, 6.2, 'tomb right wall'],
    [lx - w, lx + w, 0, LAB_H, LAB_Z0 - 0.08, LAB_Z0 + 0.06, 'lab back wall'], [lx - w, lx - w + 0.12, 0, LAB_H, LAB_Z0, LAB_Z1, 'lab left wall'], [lx + w - 0.12, lx + w, 0, LAB_H, LAB_Z0, LAB_Z1, 'lab right wall'], [lx - w, lx + w, LAB_H, LAB_H + 0.3, LAB_Z0, LAB_Z1, 'lab ceiling'],
    [lx - 1.9, lx + 1.9, 0, 0.92, 1.35, 2.25, 'lab bench'],
    [qx - 14, qx + 14, 0, 7, -9.4, -8.2, 'quarry cliff'],
  ];
};
/** the colossus on its sledge (moves with the story), the quarry statue */
export const desertSolids = (t: DThings): Sol[] => { const out: Sol[] = [];
  if (t.haul) { const h = t.haul, z = h.z ?? 0, x = h.x; out.push([x - 2.4, x + 2.4, 0, 0.6, z - 0.95, z + 0.95, 'sledge']); if (h.statue !== false) out.push([x - 0.8, x + 0.8, 0.5, 4.5, z - 0.8, z + 0.8, 'colossus']); }
  if (t.quarryStatue) out.push([QUARRY_C[0] - 0.8, QUARRY_C[0] + 0.8, 0, 4.5, 0.2 - 0.9, 0.2 + 0.9, 'quarry colossus']);
  return out; };
