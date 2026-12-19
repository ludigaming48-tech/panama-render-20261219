// Dependency-free geometry of the signal kit (lever knob positions). Stages import THIS (not signal.tsx) so a story's stage never pulls in three.js
// kit modules at load time (that created an import cycle stage -> kit -> look -> camera -> takes -> stage).
type V3 = [number, number, number];
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
/** world position of the gas lever's knob (hand target); the lever bar points to -x from a pivot on the +z face */
export const gasLeverTip = (g: {p: V3; lever?: number; k?: number}): V3 => { const ph = 0.6 - 1.2 * cl(g.lever ?? 0), s = g.k ?? 1; return [g.p[0] + s * -0.42 * Math.cos(ph), g.p[1] + s * (0.8 + 0.42 * Math.sin(ph)), g.p[2] + s * 0.33]; };
/** world position of the booth lever's knob; the bar points to +x from a pivot on the +z face */
export const boothLeverTip = (b: {p: V3; ry?: number; lever?: number; k?: number}): V3 => {
  const ph = 0.6 - 1.2 * cl(b.lever ?? 0), ry = b.ry ?? 0, s = b.k ?? 1, lx = 0.3 + 0.42 * Math.cos(ph), ly = 0.95 + 0.42 * Math.sin(ph), lz = 0.68;
  return [b.p[0] + s * (lx * Math.cos(ry) + lz * Math.sin(ry)), b.p[1] + s * ly, b.p[2] + s * (-lx * Math.sin(ry) + lz * Math.cos(ry))];
};

// ---------- solid boxes (x0 x1 y0 y1 z0 z1 name) of the signal props, for the framing gates (camera inside / face hidden) ----------
type Sol = [number, number, number, number, number, number, string];
type Sig = {
  gas?: {p: V3; tilt?: number; k?: number};
  elec?: {p: V3; ry?: number; k?: number}[];
  booth?: {p: V3; k?: number};
  carriages?: {p: V3; ry?: number; horse?: boolean}[];
  landmark?: {p: V3; k?: number};
};
/** axis-aligned box of a local box [x0,x1]x[y0,y1]x[z0,z1] that is rotated by ry about y and moved to p */
const rotBox = (p: V3, ry: number, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, name: string): Sol => {
  const c = Math.cos(ry), s = Math.sin(ry), xs: number[] = [], zs: number[] = [];
  for (const x of [x0, x1]) for (const z of [z0, z1]) { xs.push(p[0] + x * c + z * s); zs.push(p[2] - x * s + z * c); }
  return [Math.min(...xs), Math.max(...xs), p[1] + y0, p[1] + y1, Math.min(...zs), Math.max(...zs), name];
};
export const signalSolids = (t: Sig): Sol[] => {
  const out: Sol[] = [];
  if (t.gas && !(t.gas.tilt && t.gas.tilt > 0.05)) { const k = t.gas.k ?? 1, g = t.gas.p; out.push([g[0] - 0.45 * k, g[0] + 0.45 * k, g[1], g[1] + 6.6 * k, g[2] - 0.45 * k, g[2] + 0.45 * k, 'gas signal']); }
  if (t.booth) { const k = t.booth.k ?? 1, b = t.booth.p; out.push([b[0] - 0.8 * k, b[0] + 0.8 * k, b[1], b[1] + 2.2 * k, b[2] - 0.8 * k, b[2] + 0.8 * k, 'booth']); }
  (t.elec ?? []).forEach((e, i) => { const k = e.k ?? 1; out.push(rotBox(e.p, e.ry ?? 0, -0.1 * k, 0.1 * k, 0, 2.4 * k, -0.1 * k, 0.1 * k, 'signal pole ' + i), rotBox(e.p, e.ry ?? 0, -0.3 * k, 0.3 * k, 2.35 * k, 3.4 * k, -0.22 * k, 0.22 * k, 'signal head ' + i)); });
  (t.carriages ?? []).forEach((c, i) => {
    out.push(rotBox(c.p, c.ry ?? 0, -1.45, 1.35, 0, 1.6, -0.62, 0.62, 'carriage ' + i));
    if (c.horse !== false) out.push(rotBox(c.p, c.ry ?? 0, 1.7, 3.95, 0, 1.85, -0.3, 0.3, 'horse ' + i));
  });
  if (t.landmark) { const k = t.landmark.k ?? 1, l = t.landmark.p; out.push([l[0] - 3.5 * k, l[0] + 3.5 * k, 0, 32 * k, l[2] - 3.5 * k, l[2] + 3.5 * k, 'clock tower']); }
  return out;
};
