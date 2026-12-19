// Canvas painters of the ocean kit (video 9: depth levels): level signboards, the cup's face (expressions) and body, the mesh bag, the pressure gauge face, the sea surface, light shafts,
// the sky, deck / hull / rust / sea-floor / rock textures, the steel of the cabin sphere, the porthole view, the stopwatch dial, world labels. All vector-painted at high resolution
// (HD, no blur); text canvases are >= 1024 wide and unlit when used.
import * as THREE from 'three';
import type {Expr, Level} from './oceanGeom';
const INK = '#141a26', FONT = '"Archivo Black", Impact, sans-serif';
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = (c: HTMLCanvasElement, rep = false) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const rnd = (s: number) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
type G = CanvasRenderingContext2D;
const rr = (g: G, x: number, y: number, w: number, h: number, r: number) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const fitText = (g: G, t: string, maxW: number, px: number) => { g.font = `${px}px ${FONT}`; while (g.measureText(t).width > maxW && px > 10) { px -= 4; g.font = `${px}px ${FONT}`; } return px; };
const outText = (g: G, t: string, x: number, y: number, fill: string, stroke: string, lw: number) => { g.lineJoin = 'round'; g.lineWidth = lw; g.strokeStyle = stroke; g.strokeText(t, x, y); g.fillStyle = fill; g.fillText(t, x, y); };

/** a level signboard: a big LEVEL n header on the zone colour, the zone name, the real depth range, a little depth ruler */
export function paintSign(l: Level) {
  const W = 2048, H = 1152, c = cv(W, H), g = c.getContext('2d')!;
  g.fillStyle = INK; rr(g, 0, 0, W, H, 70); g.fill();
  g.fillStyle = l.bg; rr(g, 26, 26, W - 52, H - 52, 52); g.fill();
  g.fillStyle = l.col; g.save(); rr(g, 26, 26, W - 52, 470, 52); g.clip(); g.fillRect(0, 0, W, 470); g.restore();
  g.fillStyle = 'rgba(255,255,255,.22)'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(120 + i * 230, 470, 70, Math.PI, 0); g.fill(); }
  g.fillStyle = INK; g.fillRect(26, 486, W - 52, 14);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `330px ${FONT}`; outText(g, 'LEVEL ' + l.n, W / 2, 270, '#ffffff', INK, 34);
  const px = fitText(g, l.title, W - 240, 210); g.font = `${px}px ${FONT}`; outText(g, l.title, W / 2, 680, l.ink, l.bg, 0);
  g.fillStyle = l.ink; g.fillText(l.title, W / 2, 680);
  g.fillStyle = l.col; rr(g, 330, 810, W - 660, 210, 44); g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke();
  g.font = `150px ${FONT}`; outText(g, l.range, W / 2, 918, '#ffffff', INK, 20);
  for (const x of [90, W - 90]) { g.fillStyle = INK; g.beginPath(); g.arc(x, 90, 26, 0, 7); g.fill(); g.beginPath(); g.arc(x, H - 90, 26, 0, 7); g.fill(); g.fillStyle = '#d9d9d9'; g.beginPath(); g.arc(x - 6, 84, 9, 0, 7); g.fill(); g.beginPath(); g.arc(x - 6, H - 96, 9, 0, 7); g.fill(); }
  return tex(c);
}
/** world label (leader-line tags in the water): rounded plate with a heavy outline */
export function paintLabel(text: string, sub?: string, tone: 'ink' | 'red' | 'blue' | 'gold' | 'teal' = 'ink') {
  const c = cv(1024, 256), g = c.getContext('2d')!, col = {ink: '#1d2230', red: '#c0312b', blue: '#2b5aa8', gold: '#e2b23c', teal: '#17909e'}[tone], fg = tone === 'gold' ? INK : '#ffffff';
  g.fillStyle = INK; rr(g, 4, 4, 1016, 248, 44); g.fill(); g.fillStyle = col; rr(g, 16, 16, 992, 224, 34); g.fill();
  g.textAlign = 'center'; g.textBaseline = 'middle'; const px = fitText(g, text, 900, sub ? 120 : 150); g.font = `${px}px ${FONT}`; g.fillStyle = fg; g.fillText(text, 512, sub ? 108 : 128);
  if (sub) { g.font = `64px ${FONT}`; g.fillStyle = fg; g.globalAlpha = 0.85; g.fillText(sub, 512, 196); g.globalAlpha = 1; }
  return tex(c);
}
/** the cup's face (transparent canvas, drawn on a plane in front of the cup): 8 expressions + stress creases */
export function paintFace(expr: Expr, creases = 0) {
  const S = 512, c = cv(S, S), g = c.getContext('2d')!; g.lineCap = g.lineJoin = 'round';
  const eye = (x: number, y: number, r: number, pr: number, dx = 0, dy = 0) => { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, y, r, r * 1.12, 0, 0, 7); g.fill(); g.lineWidth = 11; g.strokeStyle = INK; g.stroke();
    g.fillStyle = INK; g.beginPath(); g.ellipse(x + dx, y + dy, pr, pr * 1.1, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + dx - pr * 0.3, y + dy - pr * 0.35, pr * 0.3, 0, 7); g.fill(); };
  const ex = 128, ey = 190, lw = 13;
  const arcEye = (x: number, up: boolean) => { g.lineWidth = 17; g.strokeStyle = INK; g.beginPath(); g.arc(x, ey + (up ? 22 : -10), 44, up ? Math.PI * 1.1 : Math.PI * 0.1, up ? Math.PI * 1.9 : Math.PI * 0.9); g.stroke(); };
  const mouth = () => {
    if (expr === 'happy' || expr === 'wink') { g.beginPath(); g.moveTo(150, 312); g.quadraticCurveTo(256, 450, 362, 312); g.quadraticCurveTo(256, 336, 150, 312); g.closePath(); g.fillStyle = '#7a1c2a'; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.stroke();
      g.save(); g.clip(); g.fillStyle = '#ef6a7a'; g.beginPath(); g.ellipse(256, 410, 62, 40, 0, 0, 7); g.fill(); g.restore(); g.beginPath(); g.moveTo(150, 312); g.quadraticCurveTo(256, 450, 362, 312); g.quadraticCurveTo(256, 336, 150, 312); g.closePath(); g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); }
    else if (expr === 'grin') { rr(g, 140, 300, 232, 96, 36); g.fillStyle = '#fff'; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(256, 300); g.lineTo(256, 396); g.moveTo(198, 300); g.lineTo(198, 396); g.moveTo(314, 300); g.lineTo(314, 396); g.moveTo(140, 348); g.lineTo(372, 348); g.stroke(); }
    else if (expr === 'squint' || expr === 'strain') { rr(g, 160, 316, 192, 70, 22); g.fillStyle = '#fff'; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); g.lineWidth = 6; g.beginPath(); for (let x = 200; x < 340; x += 38) { g.moveTo(x, 316); g.lineTo(x, 386); } g.moveTo(160, 351); g.lineTo(352, 351); g.stroke(); }
    else if (expr === 'shock') { g.beginPath(); g.ellipse(256, 360, 44, 58, 0, 0, 7); g.fillStyle = '#7a1c2a'; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); }
    else if (expr === 'sweat') { g.lineWidth = lw; g.strokeStyle = INK; g.beginPath(); g.moveTo(168, 350); for (let i = 1; i <= 6; i++) g.lineTo(168 + i * 29, 350 + (i % 2 ? -14 : 12)); g.stroke(); }
    else { g.lineWidth = lw; g.strokeStyle = INK; g.beginPath(); g.moveTo(206, 340); g.quadraticCurveTo(256, 360, 306, 340); g.stroke(); }
  };
  if (expr === 'shock') { eye(ex + 8, ey, 58, 14); eye(S - ex - 8, ey, 58, 14); }
  else if (expr === 'squint') { g.lineWidth = 17; g.strokeStyle = INK; for (const x of [ex, S - ex]) { g.beginPath(); g.moveTo(x - 46, ey - 20); g.lineTo(x + 46, ey - 20); g.stroke(); g.beginPath(); g.moveTo(x - 46, ey + 14); g.quadraticCurveTo(x, ey - 22, x + 46, ey + 14); g.stroke(); } }
  else if (expr === 'strain') { g.lineWidth = 20; g.strokeStyle = INK; g.beginPath(); g.moveTo(ex - 46, ey - 34); g.lineTo(ex + 40, ey); g.lineTo(ex - 46, ey + 34); g.moveTo(S - ex + 46, ey - 34); g.lineTo(S - ex - 40, ey); g.lineTo(S - ex + 46, ey + 34); g.stroke(); }
  else if (expr === 'wink') { eye(ex, ey, 50, 24, 4, 2); arcEye(S - ex, true); }
  else if (expr === 'happy' || expr === 'grin') { eye(ex, ey, 50, 25, 6, 4); eye(S - ex, ey, 50, 25, 6, 4); }
  else if (expr === 'sweat') { eye(ex, ey + 4, 48, 22, 0, 8); eye(S - ex, ey + 4, 48, 22, 0, 8); g.lineWidth = 15; g.strokeStyle = INK; g.beginPath(); g.moveTo(ex - 50, ey - 66); g.lineTo(ex + 40, ey - 90); g.moveTo(S - ex + 50, ey - 66); g.lineTo(S - ex - 40, ey - 90); g.stroke(); }
  else { eye(ex, ey, 48, 22, 6, 2); eye(S - ex, ey, 48, 22, 6, 2); }
  mouth();
  if (expr === 'happy' || expr === 'grin' || expr === 'wink') for (const x of [78, S - 78]) { g.fillStyle = 'rgba(255,92,120,.5)'; g.beginPath(); g.ellipse(x, 290, 36, 22, 0, 0, 7); g.fill(); }
  if (expr === 'sweat' || expr === 'strain') { g.fillStyle = '#7fd4f2'; g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.moveTo(436, 120); g.quadraticCurveTo(404, 176, 436, 196); g.quadraticCurveTo(468, 176, 436, 120); g.fill(); g.stroke(); }
  if (creases > 0.02) { g.strokeStyle = 'rgba(20,26,38,.7)'; g.lineWidth = 7; const r = rnd(9), n = Math.round(3 + creases * 9);
    for (let i = 0; i < n; i++) { const y = 60 + r() * 400, x = r() < 0.5 ? 12 + r() * 40 : 400 + r() * 100, d = r() < 0.5 ? -1 : 1; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + d * 46, y + 24, x + d * 6, y + 80 + r() * 40); g.stroke(); } }
  return tex(c);
}
/** the cup body: white foam with a teal band and a wave line, vertical seam */
export function paintCupBody() {
  const c = cv(1024, 512), g = c.getContext('2d')!; g.fillStyle = '#fbfaf3'; g.fillRect(0, 0, 1024, 512);
  g.fillStyle = '#18b6c9'; g.fillRect(0, 96, 1024, 84); g.fillStyle = '#ff8a3d'; g.fillRect(0, 186, 1024, 20);
  g.strokeStyle = '#0d8ea0'; g.lineWidth = 6; g.beginPath(); for (let x = 0; x <= 1024; x += 8) { const y = 138 + Math.sin(x / 26) * 14; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  g.fillStyle = 'rgba(0,0,0,.06)'; const r = rnd(3); for (let i = 0; i < 900; i++) g.fillRect(r() * 1024, r() * 512, 3, 3);
  return tex(c, true);
}
/** the mesh bag: dark net on a transparent sphere (alpha-tested, HD lines) */
export function paintNet() {
  const c = cv(1024, 512), g = c.getContext('2d')!; g.strokeStyle = '#ff7a1a'; g.lineWidth = 7; g.lineCap = 'round';
  for (let i = -4; i <= 12; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128 + 512, 512); g.stroke(); g.beginPath(); g.moveTo(i * 128 + 512, 0); g.lineTo(i * 128, 512); g.stroke(); }
  const t = tex(c, true); t.repeat.set(2, 1); return t;
}
/** the pressure gauge: cream dial, red zone, tick marks, a face on the lower half and a number plate */
export function paintGauge(expr: Expr, text: string) {
  const S = 1024, c = cv(S, S), g = c.getContext('2d')!, cx = S / 2, cy = S / 2; g.lineCap = g.lineJoin = 'round';
  g.fillStyle = '#fbf3da'; g.beginPath(); g.arc(cx, cy, 470, 0, 7); g.fill();
  const a0 = Math.PI * 0.75, a1 = Math.PI * 2.25; g.lineWidth = 46; g.strokeStyle = '#3fb68a'; g.beginPath(); g.arc(cx, cy, 395, a0, a0 + (a1 - a0) * 0.4); g.stroke(); g.strokeStyle = '#f2c230'; g.beginPath(); g.arc(cx, cy, 395, a0 + (a1 - a0) * 0.4, a0 + (a1 - a0) * 0.72); g.stroke(); g.strokeStyle = '#e8504a'; g.beginPath(); g.arc(cx, cy, 395, a0 + (a1 - a0) * 0.72, a1); g.stroke();
  g.strokeStyle = INK; g.lineWidth = 12; for (let i = 0; i <= 20; i++) { const a = a0 + (a1 - a0) * i / 20, r0 = i % 5 ? 418 : 380, r1 = 448; g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); g.stroke(); }
  g.drawImage(faceCanvas(expr), cx - 190, cy - 10, 380, 380);
  g.fillStyle = INK; rr(g, cx - 250, 770, 500, 130, 30); g.fill(); g.fillStyle = '#17302f'; rr(g, cx - 238, 782, 476, 106, 22); g.fill(); g.textAlign = 'center'; g.textBaseline = 'middle'; const px = fitText(g, text, 440, 96); g.font = `${px}px ${FONT}`; g.fillStyle = '#7dffb8'; g.fillText(text, cx, 838);
  return tex(c);
}
const _fc = new Map<string, HTMLCanvasElement>();
const faceCanvas = (e: Expr) => { let c = _fc.get(e); if (!c) { c = (paintFace(e, 0) as any).image as HTMLCanvasElement; _fc.set(e, c); } return c; };
/** sea surface seen from above or below: turquoise with soft ripples and bright glints (tiles) */
export function paintWater(kind: 'top' | 'under') {
  const S = 1024, c = cv(S, S), g = c.getContext('2d')!, r = rnd(kind === 'top' ? 11 : 17);
  g.fillStyle = kind === 'top' ? '#1fa9bd' : '#9be8f2'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 70; i++) { const x = r() * S, y = r() * S, rx = 60 + r() * 150, ry = 12 + r() * 30; g.strokeStyle = kind === 'top' ? 'rgba(255,255,255,.35)' : 'rgba(255,255,255,.55)'; g.lineWidth = 6; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0.1, Math.PI - 0.1); g.stroke(); }
  for (let i = 0; i < 40; i++) { g.fillStyle = kind === 'top' ? 'rgba(10,110,140,.28)' : 'rgba(40,170,200,.4)'; g.beginPath(); g.ellipse(r() * S, r() * S, 40 + r() * 100, 16 + r() * 36, 0, 0, 7); g.fill(); }
  return tex(c, true);
}
export const paintShaft = () => { const c = cv(128, 512), g = c.getContext('2d')!; const v = g.createLinearGradient(0, 0, 0, 512); v.addColorStop(0, 'rgba(255,255,255,.9)'); v.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = v; g.fillRect(0, 0, 128, 512);
  g.globalCompositeOperation = 'destination-in'; const h = g.createLinearGradient(0, 0, 128, 0); h.addColorStop(0, 'rgba(0,0,0,0)'); h.addColorStop(0.5, 'rgba(0,0,0,1)'); h.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = h; g.fillRect(0, 0, 128, 512); return tex(c); };
export const paintGlow = () => { const c = cv(256, 256), g = c.getContext('2d')!; const r = g.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.3, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); return tex(c); };
export const paintDot = () => { const c = cv(64, 64), g = c.getContext('2d')!; g.fillStyle = '#fff'; g.beginPath(); g.arc(32, 32, 28, 0, 7); g.fill(); return tex(c); };
export function paintSkyAir() {
  const c = cv(2048, 512), g = c.getContext('2d')!, r = rnd(6), gr = g.createLinearGradient(0, 0, 0, 512);
  [[0, '#4aa8e8'], [0.45, '#8ecdf2'], [0.75, '#d6efff'], [1, '#e9f7ff']].forEach(([k, col]) => gr.addColorStop(k as number, col as string)); g.fillStyle = gr; g.fillRect(0, 0, 2048, 512);
  for (let i = 0; i < 16; i++) { const x = r() * 2048, y = 120 + r() * 220, s = 0.8 + r() * 1.2; g.fillStyle = 'rgba(255,255,255,.92)'; for (const [dx, dy, rr2] of [[0, 0, 46], [52, -14, 56], [108, 0, 44], [54, 14, 50]]) { g.beginPath(); g.arc(x + dx * s, y + dy * s, rr2 * s, 0, 7); g.fill(); } }
  return tex(c, true);
}
export function paintDeck() {
  const c = cv(512, 512), g = c.getContext('2d')!, r = rnd(2); g.fillStyle = '#8f9aa6'; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = 'rgba(30,40,52,.35)'; g.lineWidth = 4; for (let x = 0; x <= 512; x += 128) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); } for (let y = 0; y <= 512; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  g.fillStyle = 'rgba(30,40,52,.22)'; for (let i = 0; i < 420; i++) g.fillRect(r() * 512, r() * 512, 5, 5);
  return tex(c, true);
}
export function paintHull() {
  const c = cv(1024, 256), g = c.getContext('2d')!; g.fillStyle = '#23406b'; g.fillRect(0, 0, 1024, 256); g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, 1024, 64); g.fillStyle = '#ff6a1a'; g.fillRect(0, 64, 1024, 18);
  g.fillStyle = '#17294a'; for (let i = 0; i < 12; i++) g.fillRect(i * 88 + 20, 110, 5, 130); g.fillStyle = '#a82820'; g.fillRect(0, 226, 1024, 30);
  return tex(c, true);
}
export function paintRust(rows = true) {
  const c = cv(1024, 512), g = c.getContext('2d')!, r = rnd(31); g.fillStyle = '#8a5a3a'; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 140; i++) { g.fillStyle = ['rgba(176,96,48,.35)', 'rgba(70,44,30,.4)', 'rgba(222,150,80,.22)'][i % 3]; g.beginPath(); g.ellipse(r() * 1024, r() * 512, 20 + r() * 90, 10 + r() * 40, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 160; i++) { const x = r() * 1024; g.strokeStyle = 'rgba(176,84,36,.38)'; g.lineWidth = 3 + r() * 5; g.beginPath(); g.moveTo(x, r() * 100); g.lineTo(x + (r() - 0.5) * 16, 120 + r() * 380); g.stroke(); }
  if (rows) for (let row = 0; row < 3; row++) for (let i = 0; i < 18; i++) { const x = 40 + i * 56, y = 120 + row * 130; g.fillStyle = '#1a1612'; g.beginPath(); g.arc(x, y, 17, 0, 7); g.fill(); g.strokeStyle = '#c9a26a'; g.lineWidth = 5; g.stroke(); }
  return tex(c, true);
}
export function paintSeabed(col = '#4a5a60') {
  const c = cv(1024, 1024), g = c.getContext('2d')!, r = rnd(13); g.fillStyle = col; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 90; i++) { g.fillStyle = r() < 0.5 ? 'rgba(20,30,34,.28)' : 'rgba(150,170,172,.2)'; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 30 + r() * 140, 16 + r() * 70, r() * 3, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(210,225,225,.35)'; for (let i = 0; i < 700; i++) g.fillRect(r() * 1024, r() * 1024, 3 + r() * 3, 3);
  g.strokeStyle = 'rgba(20,30,34,.3)'; g.lineWidth = 5; for (let i = 0; i < 40; i++) { const y = r() * 1024; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 1024; x += 64) g.lineTo(x, y + Math.sin(x / 90 + i) * 12); g.stroke(); }
  return tex(c, true);
}
/** the steel of the cabin sphere: riveted plates (equirect: u around, v bottom -> top) */
export function paintSteel(tone: 'trieste' | 'dsc') {
  const W = 2048, H = 1024, c = cv(W, H), g = c.getContext('2d')!, base = tone === 'trieste' ? '#8d98a3' : '#4a5a52';
  g.fillStyle = base; g.fillRect(0, 0, W, H); const r = rnd(7);
  for (let i = 0; i < 260; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.09)'; g.beginPath(); g.ellipse(r() * W, r() * H, 30 + r() * 120, 12 + r() * 50, r() * 3, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(20,28,36,.7)'; g.lineWidth = 7; for (let x = 0; x <= W; x += 256) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y <= H; y += 256) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  g.fillStyle = 'rgba(30,38,46,.85)'; for (let x = 0; x < W; x += 256) for (let y = 0; y < H; y += 256) for (let k = 0; k < 8; k++) { for (const [dx, dy] of [[24 + k * 28, 22], [24 + k * 28, 234]]) { g.beginPath(); g.arc(x + dx, y + dy, 8, 0, 7); g.fill(); } for (const [dx, dy] of [[22, 24 + k * 26], [234, 24 + k * 26]]) { g.beginPath(); g.arc(x + dx, y + dy, 8, 0, 7); g.fill(); } }
  return tex(c, true);
}
/** what a porthole shows: murky water, the sea floor and (the 1960 view) the tiny cup sitting there, smiling */
export function paintPorthole(cup: boolean) {
  const S = 1024, c = cv(S, S), g = c.getContext('2d')!, r = rnd(19); const gr = g.createLinearGradient(0, 0, 0, S); gr.addColorStop(0, '#07202a'); gr.addColorStop(0.6, '#0e4a56'); gr.addColorStop(1, '#2d6a70'); g.fillStyle = gr; g.fillRect(0, 0, S, S);
  g.fillStyle = '#3a5a5c'; g.beginPath(); g.moveTo(0, 640); for (let x = 0; x <= S; x += 64) g.lineTo(x, 620 + Math.sin(x / 120) * 26); g.lineTo(S, S); g.lineTo(0, S); g.closePath(); g.fill();
  for (let i = 0; i < 120; i++) { g.fillStyle = 'rgba(220,240,240,.5)'; g.beginPath(); g.arc(r() * S, r() * 620, 2 + r() * 4, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(S * 0.5, 0); g.lineTo(S * 0.1, S); g.lineTo(0, S); g.closePath(); g.fill();
  if (cup) { const x = 640, y = 700; g.lineJoin = 'round'; g.fillStyle = '#fbfaf3'; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.moveTo(x - 62, y - 108); g.lineTo(x + 62, y - 108); g.lineTo(x + 44, y + 40); g.lineTo(x - 44, y + 40); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#18b6c9'; g.fillRect(x - 58, y - 82, 116, 22); g.fillStyle = INK; for (const dx of [-22, 22]) { g.beginPath(); g.arc(x + dx, y - 22, 7, 0, 7); g.fill(); } g.lineWidth = 6; g.strokeStyle = INK; g.beginPath(); g.arc(x, y - 10, 20, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); }
  return tex(c);
}
/** stopwatch dial for the cabin wall: 20 minutes round the face */
export function paintStopwatch() {
  const S = 1024, c = cv(S, S), g = c.getContext('2d')!, cx = S / 2; g.fillStyle = '#f7f3e4'; g.beginPath(); g.arc(cx, cx, 480, 0, 7); g.fill(); g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 0; i < 20; i++) { const a = -Math.PI / 2 + i / 20 * Math.PI * 2, l = i % 5 ? 36 : 70; g.strokeStyle = INK; g.lineWidth = i % 5 ? 8 : 14; g.beginPath(); g.moveTo(cx + Math.cos(a) * (440 - l), cx + Math.sin(a) * (440 - l)); g.lineTo(cx + Math.cos(a) * 440, cx + Math.sin(a) * 440); g.stroke(); }
  g.font = `110px ${FONT}`; g.fillStyle = INK; for (const [n, i] of [[20, 0], [5, 5], [10, 10], [15, 15]] as [number, number][]) { const a = -Math.PI / 2 + i / 20 * Math.PI * 2; g.fillText(String(n), cx + Math.cos(a) * 290, cx + Math.sin(a) * 290 + 6); }
  g.font = `70px ${FONT}`; g.fillStyle = '#c0312b'; g.fillText('MENIT', cx, cx + 170);
  return tex(c);
}
export function paintMarker() { const c = cv(64, 256), g = c.getContext('2d')!; g.fillStyle = '#f2c230'; g.fillRect(0, 0, 64, 256); g.fillStyle = INK; for (let i = -2; i < 8; i++) { g.beginPath(); g.moveTo(0, i * 64); g.lineTo(64, i * 64 - 32); g.lineTo(64, i * 64 + 4); g.lineTo(0, i * 64 + 36); g.closePath(); g.fill(); } const t = tex(c, true); return t; }
