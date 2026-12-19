// Canvas painters of the desert kit (video 7): sand ripples, wet-sand blob, skies, the three Egyptian mural panels, hieroglyph strips, the statue face,
// lab gauge dial, bar-chart screen, whiteboard, grain backdrop. Everything is vector-painted at high resolution (HD, no blur): the mural uses design
// units 0..1000 x 0..(1000*H/W) and scales to the canvas.
import * as THREE from 'three';
const INK = '#2a1a14';
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = (c: HTMLCanvasElement, rep = false) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; } return t; };
const rnd = (s: number) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
type G = CanvasRenderingContext2D;

export function paintSand(dry = true) {
  const c = cv(1024, 1024), g = c.getContext('2d')!, r = rnd(11);
  g.fillStyle = dry ? '#e6bb7e' : '#9a6a3c'; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 46; i++) { const y = r() * 1024, a = 6 + r() * 22; g.strokeStyle = dry ? (i % 2 ? 'rgba(255,236,190,.35)' : 'rgba(170,110,50,.22)') : 'rgba(40,20,5,.22)'; g.lineWidth = 2 + r() * 4; g.beginPath();
    for (let x = 0; x <= 1024; x += 32) { const yy = y + Math.sin(x / 1024 * Math.PI * 4 + i) * a; if (x === 0) g.moveTo(x, yy); else g.lineTo(x, yy); } g.stroke(); }
  for (let i = 0; i < 2600; i++) { g.fillStyle = r() < 0.5 ? 'rgba(120,70,20,.22)' : 'rgba(255,245,215,.3)'; g.fillRect(r() * 1024, r() * 1024, 2 + r() * 3, 2 + r() * 3); }
  return tex(c, true);
}
/** soft-edged rounded rectangle alpha: a wet strip on the sand */
export function paintWet() {
  const c = cv(256, 256), g = c.getContext('2d')!, r = rnd(5);
  const gr = g.createRadialGradient(128, 128, 20, 128, 128, 128); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.72, 'rgba(255,255,255,.96)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 140; i++) { g.fillStyle = 'rgba(0,0,0,.5)'; g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(r() * 256, r() * 256, 1 + r() * 2.5, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over'; }
  return tex(c);
}
export function paintSky(kind: 'egypt' | 'plain') {
  const c = cv(2048, 512), g = c.getContext('2d')!, r = rnd(kind === 'egypt' ? 3 : 8);
  const gr = g.createLinearGradient(0, 0, 0, 512); [[0, '#3f8fdc'], [0.42, '#7fc0ee'], [0.74, '#cfe6f2'], [0.88, '#fbe9cc'], [1, '#f8dcb0']].forEach(([k, col]) => gr.addColorStop(k as number, col as string)); g.fillStyle = gr; g.fillRect(0, 0, 2048, 512);
  const sg = g.createRadialGradient(1500, 360, 6, 1500, 360, 260); sg.addColorStop(0, 'rgba(255,248,214,.95)'); sg.addColorStop(0.2, 'rgba(255,236,170,.5)'); sg.addColorStop(1, 'rgba(255,230,160,0)'); g.fillStyle = sg; g.fillRect(1000, 100, 1000, 420);
  for (let i = 0; i < 16; i++) { const x = r() * 2048, y = 70 + r() * 200, s = 0.6 + r() * 1.1; g.fillStyle = 'rgba(255,255,255,.93)';
    for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(x + k * 32 * s, y - Math.sin(k / 4 * Math.PI) * 14 * s, 40 * s, 22 * s, 0, 0, 7); g.fill(); } g.fillStyle = 'rgba(190,205,230,.45)'; g.fillRect(x - 30 * s, y + 6 * s, 200 * s, 8 * s); }
  if (kind === 'egypt') { // distant limestone cliffs + a haze line of palms
    for (const [top, col] of [[330, 'rgba(236,208,166,.75)'], [352, 'rgba(226,190,140,.9)']] as [number, string][]) { g.fillStyle = col; g.beginPath(); g.moveTo(0, 512); let x = 0; const y0 = top;
      while (x < 2048) { const w = 70 + r() * 160, h = (r() * 26) + (r() < 0.25 ? 30 : 0); g.lineTo(x, y0 - h); g.lineTo(x + w, y0 - h); x += w; } g.lineTo(2048, 512); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(150,100,60,.25)'; g.lineWidth = 2; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(0, y0 + 6 + k * 7); g.lineTo(2048, y0 + 6 + k * 7); g.stroke(); } }
    g.fillStyle = 'rgba(96,140,86,.65)'; for (let x = 0; x < 2048; x += 14 + r() * 22) { const h = 6 + r() * 8; g.fillRect(x, 372 - h, 3, h); g.beginPath(); g.arc(x + 1, 372 - h, 6 + r() * 3, 0, 7); g.fill(); } }
  return tex(c, true);
}
export function paintFace() { // the colossus: flat painted limestone face
  const c = cv(512, 640), g = c.getContext('2d')!;
  g.fillStyle = '#f1e2bd'; g.beginPath(); g.ellipse(256, 330, 190, 250, 0, 0, 7); g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  for (const s of [-1, 1]) { g.fillStyle = '#f1e2bd'; g.beginPath(); g.ellipse(256 + s * 196, 330, 30, 62, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(256 + s * 40, 296); g.quadraticCurveTo(256 + s * 92, 262, 256 + s * 150, 292); g.quadraticCurveTo(256 + s * 92, 322, 256 + s * 40, 296); g.fill(); g.lineWidth = 7; g.stroke();
    g.fillStyle = INK; g.beginPath(); g.arc(256 + s * 96, 292, 17, 0, 7); g.fill(); g.lineWidth = 11; g.beginPath(); g.moveTo(256 + s * 150, 292); g.lineTo(256 + s * 196, 280); g.stroke();
    g.lineWidth = 15; g.beginPath(); g.moveTo(256 + s * 36, 250); g.quadraticCurveTo(256 + s * 96, 214, 256 + s * 156, 244); g.stroke(); }
  g.lineWidth = 9; g.beginPath(); g.moveTo(256, 300); g.lineTo(246, 396); g.quadraticCurveTo(256, 410, 270, 396); g.stroke();
  g.fillStyle = '#c4492f'; g.beginPath(); g.moveTo(192, 462); g.quadraticCurveTo(256, 440, 320, 462); g.quadraticCurveTo(256, 500, 192, 462); g.fill(); g.lineWidth = 6; g.stroke();
  return tex(c);
}
// ---------------- Egyptian figures (profile head, frontal torso, profile legs) ----------------
type Man = {dir?: 1 | -1; skin?: string; kilt?: string; wig?: boolean; cloth?: string; pose?: 'stand' | 'pull' | 'pour' | 'incense'; jar?: boolean; sash?: string; collar?: boolean};
const line = (g: G, pts: [number, number][], w: number, col: string) => { g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.lineWidth = w; g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); };
const limb = (g: G, pts: [number, number][], w: number, col: string) => { line(g, pts, w + 2.4, INK); line(g, pts, w, col); };
function man(g: G, x: number, gy: number, h: number, o: Man) {
  const d = o.dir ?? 1, u = h / 10, skin = o.skin ?? '#b5532f', hip = gy - 4.3 * u, sh = gy - 7.9 * u;
  limb(g, [[x, hip], [x + d * 0.9 * u, gy - 0.3 * u], [x + d * 1.7 * u, gy]], 0.95 * u, skin); limb(g, [[x, hip], [x - d * 0.7 * u, gy - 0.4 * u], [x - d * 1.3 * u, gy]], 0.95 * u, skin);
  // torso
  g.beginPath(); g.moveTo(x - 1.3 * u, sh); g.lineTo(x + 1.3 * u, sh); g.lineTo(x + 0.8 * u, hip); g.lineTo(x - 0.8 * u, hip); g.closePath(); g.fillStyle = skin; g.fill(); g.lineWidth = 2.4; g.strokeStyle = INK; g.stroke();
  if (o.collar) { g.beginPath(); g.ellipse(x, sh, 1.4 * u, 1.3 * u, 0, 0, Math.PI); g.fillStyle = '#e2b23c'; g.fill(); g.lineWidth = 2; g.stroke(); g.beginPath(); g.ellipse(x, sh, 0.95 * u, 0.85 * u, 0, 0, Math.PI); g.fillStyle = '#2bb3a6'; g.fill(); g.stroke(); }
  if (o.sash) { g.beginPath(); g.moveTo(x - 1.3 * u, sh); g.lineTo(x - 0.5 * u, sh); g.lineTo(x + 0.9 * u, hip); g.lineTo(x + 0.2 * u, hip); g.closePath(); g.fillStyle = o.sash; g.fill(); g.lineWidth = 2; g.stroke(); }
  // kilt
  g.beginPath(); g.moveTo(x - 0.95 * u, hip - 0.3 * u); g.lineTo(x + 0.95 * u, hip - 0.3 * u); g.lineTo(x + d * 1.9 * u, hip + 2.1 * u); g.lineTo(x - d * 0.4 * u, hip + 2.3 * u); g.closePath(); g.fillStyle = o.kilt ?? '#f6efe0'; g.fill(); g.lineWidth = 2.4; g.stroke();
  g.fillStyle = '#c4492f'; g.fillRect(x - 0.95 * u, hip - 0.35 * u, 1.9 * u, 0.4 * u); g.lineWidth = 2; g.strokeRect(x - 0.95 * u, hip - 0.35 * u, 1.9 * u, 0.4 * u);
  // arms
  const hand = o.pose === 'pull' ? [x + d * 3.2 * u, gy - 4.9 * u] : o.pose === 'pour' ? [x + d * 3.0 * u, gy - 6.9 * u] : o.pose === 'incense' ? [x + d * 2.6 * u, gy - 6.4 * u] : [x + d * 0.6 * u, gy - 4.4 * u];
  limb(g, [[x + d * 0.9 * u, sh + 0.2 * u], [x + d * 1.9 * u, (sh + hand[1]) / 2 + 0.2 * u], [hand[0], hand[1]]], 0.7 * u, skin);
  const back = o.pose === 'pull' ? [x - d * 0.4 * u, gy - 4.7 * u] : [x - d * 0.6 * u, gy - 4.6 * u]; limb(g, [[x - d * 0.9 * u, sh + 0.2 * u], [x - d * 1.6 * u, (sh + back[1]) / 2], [back[0] + d * 1.2 * u * (o.pose === 'pull' ? 3.3 : 0), back[1]]], 0.7 * u, skin);
  // head
  const hx = x + d * 0.15 * u, hy = gy - 9.15 * u, r = 0.95 * u;
  g.beginPath(); g.arc(hx, hy, r, 0, 7); g.fillStyle = skin; g.fill(); g.lineWidth = 2.4; g.stroke();
  g.beginPath(); g.moveTo(hx + d * r * 0.92, hy - 0.1 * u); g.lineTo(hx + d * r * 1.38, hy + 0.35 * u); g.lineTo(hx + d * r * 0.9, hy + 0.5 * u); g.fillStyle = skin; g.fill(); g.stroke();
  if (o.wig) { g.beginPath(); g.moveTo(hx - d * r * 1.1, hy + 1.3 * u); g.lineTo(hx - d * r * 1.15, hy - 0.4 * u); g.arc(hx, hy - 0.1 * u, r * 1.12, Math.PI * (d > 0 ? 1.05 : 1.95), Math.PI * (d > 0 ? 1.9 : 1.1), d < 0); g.lineTo(hx + d * r * 0.2, hy + 0.35 * u); g.lineTo(hx - d * r * 0.3, hy + 1.3 * u); g.closePath(); g.fillStyle = '#17141c'; g.fill(); g.lineWidth = 2.2; g.stroke(); }
  else if (o.cloth) { g.beginPath(); g.arc(hx, hy - 0.1 * u, r * 1.1, Math.PI, Math.PI * 2); g.lineTo(hx + d * r * 1.1, hy + 0.2 * u); g.lineTo(hx - d * r * 1.1, hy + 1.1 * u); g.closePath(); g.fillStyle = o.cloth; g.fill(); g.lineWidth = 2.2; g.stroke();
    g.save(); g.clip(); g.fillStyle = '#29a8e6'; for (let k = 0; k < 3; k++) g.fillRect(hx - 2 * u, hy - 1.2 * u + k * 0.45 * u, 4 * u, 0.2 * u); g.restore(); }
  else { g.beginPath(); g.arc(hx, hy - 0.05 * u, r * 1.02, Math.PI * 1.05, Math.PI * 1.95); g.fillStyle = '#17141c'; g.fill(); }
  g.beginPath(); g.ellipse(hx + d * r * 0.45, hy - 0.05 * u, 0.3 * u, 0.15 * u, 0, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 1.6; g.stroke(); g.beginPath(); g.arc(hx + d * r * 0.5, hy - 0.05 * u, 0.09 * u, 0, 7); g.fillStyle = INK; g.fill();
  line(g, [[hx + d * r * 0.2, hy - 0.4 * u], [hx + d * r * 0.8, hy - 0.45 * u]], 2.6, INK);
  if (o.pose === 'pour') { // jar tilted at the front hand, water falling to the ground
    const jx = hand[0] + d * 0.4 * u, jy = hand[1];
    g.save(); g.translate(jx, jy); g.rotate(d * 0.95); g.beginPath(); g.moveTo(-0.9 * u, -0.7 * u); g.quadraticCurveTo(-1.5 * u, 0.8 * u, -0.6 * u, 1.6 * u); g.lineTo(0.6 * u, 1.6 * u); g.quadraticCurveTo(1.5 * u, 0.8 * u, 0.9 * u, -0.7 * u); g.closePath(); g.fillStyle = '#c4492f'; g.fill(); g.lineWidth = 2.6; g.stroke();
    g.fillStyle = '#e2b23c'; g.fillRect(-1.2 * u, 0.2 * u, 2.4 * u, 0.3 * u); g.restore();
    const mx = jx + d * 1.2 * u, my = jy - 0.25 * u; const gx = mx + d * 0.8 * u;
    for (const [w, col] of [[0.5 * u, INK], [0.34 * u, '#29a8e6'], [0.1 * u, '#bfeafc']] as [number, string][]) { g.beginPath(); g.moveTo(mx, my); g.quadraticCurveTo(mx + d * 0.7 * u, my + 0.3 * u, gx, gy); g.lineWidth = w; g.strokeStyle = col; g.stroke(); }
    g.beginPath(); g.ellipse(gx, gy + 0.05 * u, 1.9 * u, 0.4 * u, 0, 0, 7); g.fillStyle = '#29a8e6'; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke();
  }
  if (o.pose === 'incense') { g.beginPath(); g.moveTo(hand[0] - 0.8 * u, hand[1]); g.lineTo(hand[0] + 0.8 * u, hand[1]); g.lineTo(hand[0] + 0.4 * u, hand[1] + 0.9 * u); g.lineTo(hand[0] - 0.4 * u, hand[1] + 0.9 * u); g.closePath(); g.fillStyle = '#e2b23c'; g.fill(); g.lineWidth = 2.2; g.strokeStyle = INK; g.stroke();
    g.strokeStyle = 'rgba(120,120,120,.55)'; g.lineWidth = 3; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(hand[0] + (k - 1) * 0.3 * u, hand[1]); g.bezierCurveTo(hand[0] + (k - 1) * u, hand[1] - 1.2 * u, hand[0] - (k - 1) * u, hand[1] - 2 * u, hand[0] + (k - 1) * 0.4 * u, hand[1] - 3.2 * u); g.stroke(); } }
}
const GLYPHS: ((g: G, x: number, y: number, s: number) => void)[] = [
  (g, x, y, s) => { g.beginPath(); g.ellipse(x, y, s * 0.5, s * 0.28, 0, 0, 7); g.stroke(); g.beginPath(); g.arc(x, y, s * 0.13, 0, 7); g.fill(); },                       // eye
  (g, x, y, s) => { g.beginPath(); g.moveTo(x - s * 0.5, y); for (let k = 1; k <= 4; k++) g.lineTo(x - s * 0.5 + k * s * 0.25, y + (k % 2 ? -1 : 1) * s * 0.14); g.stroke(); }, // water
  (g, x, y, s) => { g.beginPath(); g.ellipse(x, y - s * 0.22, s * 0.2, s * 0.26, 0, 0, 7); g.stroke(); g.beginPath(); g.moveTo(x, y + s * 0.04); g.lineTo(x, y + s * 0.5); g.moveTo(x - s * 0.3, y + s * 0.22); g.lineTo(x + s * 0.3, y + s * 0.22); g.stroke(); }, // ankh
  (g, x, y, s) => { g.beginPath(); g.arc(x, y, s * 0.34, 0, 7); g.stroke(); g.beginPath(); g.arc(x, y, s * 0.1, 0, 7); g.fill(); },                                    // sun
  (g, x, y, s) => { g.beginPath(); g.moveTo(x - s * 0.4, y + s * 0.3); g.quadraticCurveTo(x - s * 0.1, y - s * 0.5, x + s * 0.3, y - s * 0.1); g.lineTo(x + s * 0.45, y + s * 0.3); g.stroke(); g.beginPath(); g.arc(x + s * 0.3, y - s * 0.16, s * 0.07, 0, 7); g.fill(); }, // bird
  (g, x, y, s) => { g.beginPath(); g.moveTo(x, y + s * 0.4); g.lineTo(x, y - s * 0.3); g.moveTo(x - s * 0.25, y - s * 0.05); g.quadraticCurveTo(x, y - s * 0.55, x + s * 0.25, y - s * 0.05); g.stroke(); }, // reed
  (g, x, y, s) => { g.strokeRect(x - s * 0.3, y - s * 0.2, s * 0.6, s * 0.4); g.beginPath(); g.moveTo(x - s * 0.3, y); g.lineTo(x + s * 0.3, y); g.stroke(); },           // house
  (g, x, y, s) => { g.beginPath(); g.moveTo(x - s * 0.4, y + s * 0.4); g.lineTo(x, y - s * 0.4); g.lineTo(x + s * 0.4, y + s * 0.4); g.stroke(); },                      // pyramid
];
function hiero(g: G, x0: number, y0: number, cols: number, rows: number, s: number, seed: number) { const r = rnd(seed); g.strokeStyle = INK; g.fillStyle = INK; g.lineWidth = 2.6; g.lineCap = 'round';
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) GLYPHS[Math.floor(r() * GLYPHS.length)](g, x0 + i * s * 1.25, y0 + j * s * 1.25, s); }
function frame(g: G, W: number, H: number) {
  g.fillStyle = '#ecd6a8'; g.fillRect(0, 0, W, H); const r = rnd(2); for (let i = 0; i < 2200; i++) { g.fillStyle = r() < 0.5 ? 'rgba(150,110,60,.07)' : 'rgba(255,250,230,.1)'; g.fillRect(r() * W, r() * H, 4 + r() * 18, 3 + r() * 8); }
  const band = (y: number, h: number) => { g.fillStyle = '#1f4e9a'; g.fillRect(0, y, W, h); g.fillStyle = '#f6efe0'; g.fillRect(0, y + h * 0.16, W, h * 0.12); g.fillStyle = '#c4492f'; g.fillRect(0, y + h * 0.72, W, h * 0.12); g.fillStyle = '#e2b23c'; g.fillRect(0, y + h * 0.44, W, h * 0.12); g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(0, y, W, h); };
  band(0, 34); band(H - 34, 34);
}
/** panel 0: the colossus on its sledge + the water pourer; panel 1: rope and puller rows; panel 2: more pullers, the overseer, inscription */
export function paintMural(panel: 0 | 1 | 2) {
  const Wp = panel === 0 ? 4096 : 2560, Hp = Math.round(Wp * 1.9 / 2.7), c = cv(Wp, Hp), g = c.getContext('2d')!, s = Wp / 1000, H = 703;
  g.save(); g.scale(s, s); frame(g, 1000, H);
  const gy = 565;   // ground line
  g.fillStyle = '#d9a05b'; g.fillRect(0, gy, 1000, H - 34 - gy); g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(0, gy); g.lineTo(1000, gy); g.stroke();
  const rope = (y0: number, y1: number, x0 = 0, x1 = 1000) => { line(g, [[x0, y0], [(x0 + x1) / 2, (y0 + y1) / 2 + 6], [x1, y1]], 7.5, INK); line(g, [[x0, y0], [(x0 + x1) / 2, (y0 + y1) / 2 + 6], [x1, y1]], 4.6, '#d8c08a'); };
  if (panel === 0) {
    hiero(g, 520, 78, 18, 2, 20, 4);
    // sledge
    g.beginPath(); g.moveTo(40, 560); g.lineTo(440, 560); g.quadraticCurveTo(470, 556, 480, 528); g.lineTo(470, 580); g.lineTo(40, 580); g.closePath(); g.fillStyle = '#8a5d34'; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
    for (let x = 80; x < 430; x += 70) { g.fillStyle = '#6b4a2c'; g.fillRect(x, 540, 34, 22); g.strokeRect(x, 540, 34, 22); }
    // colossus: seat block, torso, nemes, arms, face
    g.fillStyle = '#f1e3c0'; g.strokeStyle = INK; g.lineWidth = 3.4;
    const poly = (pts: [number, number][], col: string) => { g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.closePath(); g.fillStyle = col; g.fill(); g.stroke(); };
    poly([[90, 540], [400, 540], [400, 420], [90, 420]], '#f1e3c0'); poly([[130, 420], [330, 420], [320, 250], [150, 250]], '#f1e3c0'); poly([[250, 420], [400, 420], [400, 380], [250, 380]], '#e8d7ae');
    poly([[140, 300], [160, 270], [330, 270], [335, 330], [330, 420], [300, 420]], '#e8d7ae'); poly([[158, 250], [330, 250], [320, 140], [168, 140]], '#f1e3c0');
    g.save(); g.beginPath(); g.moveTo(150, 250); g.lineTo(338, 250); g.lineTo(326, 120); g.quadraticCurveTo(245, 80, 156, 120); g.closePath(); g.fillStyle = '#e2b23c'; g.fill(); g.clip(); g.fillStyle = '#1f4e9a'; for (let y = 96; y < 260; y += 24) g.fillRect(140, y, 210, 11); g.restore(); g.beginPath(); g.moveTo(150, 250); g.lineTo(338, 250); g.lineTo(326, 120); g.quadraticCurveTo(245, 80, 156, 120); g.closePath(); g.stroke();
    poly([[300, 250], [345, 250], [345, 200], [330, 140], [300, 140]], '#f1e3c0');
    g.beginPath(); g.ellipse(322, 188, 15, 8, 0, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 2.6; g.stroke(); g.beginPath(); g.arc(325, 188, 4.5, 0, 7); g.fillStyle = INK; g.fill(); line(g, [[308, 170], [338, 168]], 4, INK); line(g, [[336, 205], [330, 226]], 3, INK);
    rope(556, 540, 470, 1000);
    man(g, 560, gy, 270, {dir: -1, pose: 'pour', wig: true, collar: true, skin: '#b5532f'}); // the pourer, in front of the sledge (faces left toward the sledge, pouring ahead of it)
    g.fillStyle = INK; g.font = 'bold 15px serif';
    man(g, 700, gy, 190, {dir: -1, pose: 'incense', cloth: '#f6efe0', skin: '#a9693d'});
    man(g, 850, gy, 160, {dir: -1, pose: 'stand', cloth: '#f6efe0', skin: '#b5532f', sash: '#c4492f'});
    hiero(g, 635, 330, 3, 5, 19, 9);
  } else {
    const regs = panel === 1 ? [[230, 8], [400, 8]] : [[230, 6], [400, 6]];
    hiero(g, 80, 72, 22, 1, 20, 20 + panel);
    regs.forEach(([y, n], k) => { const base = y + 140; line(g, [[0, base - 70], [1000, base - 70]], 2, INK); rope(base - 86, base - 82); line(g, [[0, base], [1000, base]], 1.5, 'rgba(60,30,10,.4)');
      for (let i = 0; i < n; i++) man(g, 60 + i * (panel === 1 ? 118 : 150) + (k % 2) * 40, base, 170, {dir: -1, pose: 'pull', skin: i % 2 ? '#b5532f' : '#a9693d', cloth: i % 3 === 0 ? '#e9dcc0' : undefined, kilt: i % 4 === 1 ? '#f1e3c0' : '#f6efe0'}); });
    if (panel === 2) { man(g, 880, gy, 230, {dir: -1, pose: 'stand', cloth: '#c4492f', sash: '#1f4e9a', collar: true, skin: '#a9693d'}); hiero(g, 640, 470, 3, 1, 18, 31); }
    else hiero(g, 520, 500, 6, 1, 18, 33);
  }
  g.restore();
  return tex(c);
}
export function paintHiero(w: number, h: number, seed: number) { const c = cv(w, h), g = c.getContext('2d')!; g.fillStyle = '#e4c88f'; g.fillRect(0, 0, w, h); const r = rnd(seed); for (let i = 0; i < 900; i++) { g.fillStyle = 'rgba(150,100,50,.08)'; g.fillRect(r() * w, r() * h, 6 + r() * 20, 4); }
  hiero(g, 28, 40, Math.floor(w / 46), Math.floor(h / 48), 30, seed); return tex(c, true); }
export function paintDial() { const c = cv(1024, 1024), g = c.getContext('2d')!;
  g.fillStyle = '#fbfdfd'; g.beginPath(); g.arc(512, 512, 500, 0, 7); g.fill(); g.lineWidth = 18; g.strokeStyle = '#4f5a66'; g.stroke();
  const arc = (a0: number, a1: number, col: string) => { g.beginPath(); g.arc(512, 512, 400, a0, a1); g.lineWidth = 46; g.strokeStyle = col; g.stroke(); };
  const A0 = Math.PI * 0.75, SPAN = Math.PI * 1.5; arc(A0, A0 + SPAN * 0.5, '#29a8e6'); arc(A0 + SPAN * 0.5, A0 + SPAN * 0.78, '#e2b23c'); arc(A0 + SPAN * 0.78, A0 + SPAN, '#c4492f');
  g.strokeStyle = '#2a2f36'; g.fillStyle = '#2a2f36'; g.lineCap = 'round'; for (let i = 0; i <= 20; i++) { const a = A0 + SPAN * i / 20, l = i % 5 === 0 ? 60 : 32; g.lineWidth = i % 5 === 0 ? 12 : 6; g.beginPath(); g.moveTo(512 + Math.cos(a) * 360, 512 + Math.sin(a) * 360); g.lineTo(512 + Math.cos(a) * (360 - l), 512 + Math.sin(a) * (360 - l)); g.stroke(); }
  g.font = 'bold 110px sans-serif'; g.textAlign = 'center'; g.fillText('GAYA', 512, 760); g.font = 'bold 70px sans-serif'; g.fillText('TARIK', 512, 850); return tex(c); }
export function paintChart(t: number) { const c = cv(2048, 1152), g = c.getContext('2d')!, k = Math.max(0, Math.min(1, t));
  g.fillStyle = '#0f2a3a'; g.fillRect(0, 0, 2048, 1152); g.fillStyle = '#e8f6fb'; g.font = 'bold 96px sans-serif'; g.textAlign = 'center'; g.fillText('GAYA TARIK KERETA LUNCUR', 1024, 130);
  g.strokeStyle = 'rgba(232,246,251,.5)'; g.lineWidth = 6; g.beginPath(); g.moveTo(240, 220); g.lineTo(240, 960); g.lineTo(1900, 960); g.stroke();
  g.font = 'bold 52px sans-serif'; g.textAlign = 'right'; for (const [v, y] of [[100, 260], [50, 610], [0, 960]] as [number, number][]) { g.fillStyle = '#e8f6fb'; g.fillText(v + '%', 210, y + 18); g.strokeStyle = 'rgba(232,246,251,.22)'; g.lineWidth = 3; g.beginPath(); g.moveTo(240, y); g.lineTo(1900, y); g.stroke(); }
  const bar = (x: number, h: number, col: string, label: string, val: string) => { const hh = 700 * h; g.fillStyle = col; g.fillRect(x, 960 - hh, 520, hh); g.lineWidth = 8; g.strokeStyle = '#fff'; g.strokeRect(x, 960 - hh, 520, hh);
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = 'bold 64px sans-serif'; g.fillText(label, x + 260, 1050); if (h > 0.05) { g.font = 'bold 110px sans-serif'; g.fillText(val, x + 260, 960 - hh - 26); } };
  bar(520, Math.min(1, k * 2.0), '#e0a03c', 'PASIR KERING', '100%'); bar(1260, Math.max(0, Math.min(0.5, (k - 0.45) * 1.8)), '#29a8e6', 'PASIR BASAH', '±50%');
  return tex(c); }
export function paintBoard() { const c = cv(1536, 1024), g = c.getContext('2d')!; g.fillStyle = '#fbfdfd'; g.fillRect(0, 0, 1536, 1024); g.lineWidth = 16; g.strokeStyle = '#9aa7b3'; g.strokeRect(8, 8, 1520, 1008);
  g.strokeStyle = '#1f4e9a'; g.fillStyle = '#1f4e9a'; g.lineWidth = 12; g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeRect(300, 560, 360, 120); g.beginPath(); g.arc(380, 710, 34, 0, 7); g.arc(580, 710, 34, 0, 7); g.stroke(); g.beginPath(); g.moveTo(660, 590); g.lineTo(1100, 590); g.stroke(); g.beginPath(); g.moveTo(1100, 590); g.lineTo(1060, 560); g.moveTo(1100, 590); g.lineTo(1060, 620); g.stroke();
  g.strokeStyle = '#d9a05b'; g.lineWidth = 14; g.beginPath(); for (let x = 140; x < 1400; x += 40) g.lineTo(x, 775 + (x % 80 ? 10 : -10)); g.stroke();
  g.strokeStyle = '#29a8e6'; g.lineWidth = 12; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(780 + i * 90, 300); g.quadraticCurveTo(770 + i * 90, 370, 790 + i * 90, 420); g.stroke(); }
  g.fillStyle = '#c4492f'; g.font = 'bold 130px sans-serif'; g.textAlign = 'center'; g.fillText('μ ↓ ?', 520, 400); g.fillStyle = '#1f4e9a'; g.font = 'bold 100px sans-serif'; g.fillText('PASIR + AIR', 1050, 200); return tex(c); }
export function paintBackdrop() { const c = cv(1024, 512), g = c.getContext('2d')!; const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#0e3a52'); gr.addColorStop(0.55, '#145a78'); gr.addColorStop(1, '#0b2c40'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
  const r = rnd(4); for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(160,225,245,${0.05 + r() * 0.1})`; g.beginPath(); g.arc(r() * 1024, r() * 512, 3 + r() * 14, 0, 7); g.fill(); } return tex(c); }
