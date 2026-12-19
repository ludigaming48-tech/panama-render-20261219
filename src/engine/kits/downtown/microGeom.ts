// Dependency-free data + solids of the "micro" kit (microwave story): room extents, thing types, solid boxes for the framing gates.
// Stages import THIS (types and pure math only), never micro.tsx, so a stage never pulls three.js kit modules in at load time.
export type V3 = [number, number, number];
export const ROOM_C: [number, number] = [160, 0];           // all interiors share one world spot (one is built per shot)
export const ROOM_W = 7, ROOM_Z0 = -3.2, ROOM_Z1 = 10, ROOM_H = 3.4;
export type RoomKind = 'lab' | 'mill' | 'factory' | 'office' | 'kitchen' | 'home' | 'modern';
export type MItem = {
  k: 'choc' | 'corn' | 'kettle' | 'egg' | 'bowl' | 'mag' | 'steam' | 'stool';
  p?: V3; hold?: {who: string; h?: 'R' | 'L' | 'P'}; ry?: number; rz?: number; s?: number;
  t?: number;       // choc: melt 0..1 | corn: seconds since the first kernel pops (<0: not yet) | egg: shake 0..1 | bowl: steam 0..1
  pud?: 0 | 1;     // choc: 0 = no puddle under it (it is in a pocket)
  boom?: number;    // egg: seconds since it burst (undefined = whole)
};
export type MicroThings = {
  room?: RoomKind;
  radar?: {p: V3; on?: number; ry?: number; k?: number};
  oven?: {p: V3; kind: 'big' | 'counter'; door?: number; glow?: number; k?: number; ry?: number; cart?: boolean; water?: number; inside?: 'choc' | 'rice' | 'none'; melt?: number; ph?: number};
  items?: MItem[];
  belt?: {z: number; phase: number};                          // factory conveyor: magnetrons ride along x at depth z
  spin?: number;                                              // mill: spindle / pulley phase
};
type Sol = [number, number, number, number, number, number, string];
export const roomSolids = (): Sol[] => { const [cx, cz] = ROOM_C, w = ROOM_W / 2 + 0.06; void cz;
  return [[cx - w, cx + w, 0, ROOM_H, ROOM_Z0 - 0.08, ROOM_Z0 + 0.06, 'room back wall'], [cx - w, cx - w + 0.12, 0, ROOM_H, ROOM_Z0, ROOM_Z1, 'room left wall'],
    [cx + w - 0.12, cx + w, 0, ROOM_H, ROOM_Z0, ROOM_Z1, 'room right wall'], [cx - w, cx + w, ROOM_H, ROOM_H + 0.3, ROOM_Z0, ROOM_Z1, 'room ceiling']]; };
export const microSolids = (t: MicroThings): Sol[] => { const out: Sol[] = [];
  if (t.room) out.push(...roomSolids());
  if (t.radar) { const k = t.radar.k ?? 1, r = t.radar.p, ry = t.radar.ry ?? 0, c = Math.abs(Math.cos(ry)), s = Math.abs(Math.sin(ry)), hx = 0.45 * c + 0.32 * s, hz = 0.45 * s + 0.32 * c; out.push([r[0] - hx * k, r[0] + hx * k, r[1], r[1] + 1.35 * k, r[2] - hz * k, r[2] + hz * k, 'radar stand']); }
  if (t.oven) { const k = t.oven.k ?? 1, o = t.oven.p, big = t.oven.kind === 'big', ry = t.oven.ry ?? 0, hx = (big ? 0.5 : 0.34) * k, hz = (big ? 0.45 : 0.25) * k, c = Math.abs(Math.cos(ry)), s = Math.abs(Math.sin(ry));
    out.push([o[0] - (hx * c + hz * s), o[0] + (hx * c + hz * s), o[1], o[1] + (big ? 1.85 : 0.4) * k + (t.oven.cart ? 0.2 : 0), o[2] - (hx * s + hz * c), o[2] + (hx * s + hz * c), 'oven']); }
  return out; };
