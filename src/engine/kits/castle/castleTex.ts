// Canvas painters of the castle kit (video 8: Stirling 1304 / Warwolf): ground, overcast sky with hills, ashlar stone, slate and lead, heraldic banners
// (lions, saltire, white flag, wolf), month pennants, world labels, the war-table plan, the schematic route map, parchments (writing progress, BEFORE / AFTER),
// tent canvas, planks. All vector-painted at high resolution (HD, no blur); text canvases are >= 1024 wide.
import * as THREE from 'three';
const INK = '#2a1d1a';
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = (c: HTMLCanvasElement, rep = false) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const rnd = (s: number) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
type G = CanvasRenderingContext2D;
const SANS = 'Arial, Helvetica, sans-serif', SERIF = 'Georgia, "Times New Roman", serif';

export function paintGround() {
  const c = cv(1024, 1024), g = c.getContext('2d')!, r = rnd(21);
  g.fillStyle = '#6f8a4a'; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 34; i++) { const x = r() * 1024, y = r() * 1024, rx = 40 + r() * 130, ry = 30 + r() * 90; g.fillStyle = r() < 0.5 ? 'rgba(104,128,64,.40)' : 'rgba(86,108,52,.34)'; g.beginPath(); g.ellipse(x, y, rx, ry, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 12; i++) { const x = r() * 1024, y = r() * 1024; g.fillStyle = 'rgba(107,79,54,.30)'; g.beginPath(); g.ellipse(x, y, 30 + r() * 60, 18 + r() * 30, r() * 3, 0, 7); g.fill(); }
  g.lineWidth = 2; for (let i = 0; i < 1700; i++) { const x = r() * 1024, y = r() * 1024, h = 6 + r() * 12; g.strokeStyle = r() < 0.5 ? 'rgba(168,190,96,.55)' : 'rgba(58,84,38,.5)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 6, y - h); g.stroke(); }
  for (let i = 0; i < 90; i++) { g.fillStyle = r() < 0.5 ? 'rgba(150,150,150,.55)' : 'rgba(90,76,60,.5)'; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 2 + r() * 4, 1.5 + r() * 3, 0, 0, 7); g.fill(); }
  return tex(c, true);
}
export function paintMud() {
  const c = cv(512, 512), g = c.getContext('2d')!, r = rnd(5); g.fillStyle = '#6b4f36'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 60; i++) { g.fillStyle = r() < 0.5 ? 'rgba(46,32,22,.35)' : 'rgba(150,116,80,.3)'; g.beginPath(); g.ellipse(r() * 512, r() * 512, 10 + r() * 40, 6 + r() * 20, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 260; i++) { g.fillStyle = 'rgba(30,20,12,.45)'; g.fillRect(r() * 512, r() * 512, 2 + r() * 3, 2 + r() * 3); }
  return tex(c, true);
}
export function paintSky(kind: 'overcast' | 'dawn') {
  const c = cv(2048, 512), g = c.getContext('2d')!, r = rnd(kind === 'dawn' ? 9 : 4);
  const gr = g.createLinearGradient(0, 0, 0, 512);
  (kind === 'dawn' ? [[0, '#8996aa'], [0.45, '#b9c3cf'], [0.72, '#e9d3bd'], [0.9, '#f0dcc4'], [1, '#e9dcc9']] : [[0, '#8f9fac'], [0.4, '#b3c0c9'], [0.7, '#d4dde1'], [0.9, '#e3e8e8'], [1, '#dfe4e6']]).forEach(([k, col]) => gr.addColorStop(k as number, col as string));
  g.fillStyle = gr; g.fillRect(0, 0, 2048, 512);
  if (kind === 'dawn') { const sg = g.createRadialGradient(1500, 390, 6, 1500, 390, 300); sg.addColorStop(0, 'rgba(255,238,200,.95)'); sg.addColorStop(0.25, 'rgba(255,214,160,.45)'); sg.addColorStop(1, 'rgba(255,214,160,0)'); g.fillStyle = sg; g.fillRect(900, 60, 1200, 452); }
  for (let i = 0; i < 26; i++) { const x = r() * 2048, y = 40 + r() * 230, s = 0.9 + r() * 1.6; g.fillStyle = i % 3 ? 'rgba(236,240,243,.55)' : 'rgba(150,164,176,.38)';
    for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(x + k * 46 * s, y - Math.sin(k / 5 * Math.PI) * 20 * s, 64 * s, 24 * s, 0, 0, 7); g.fill(); } }
  for (const [top, col, amp] of [[372, 'rgba(150,164,178,.8)', 38], [396, 'rgba(118,134,146,.9)', 30], [420, 'rgba(92,110,104,.95)', 22]] as [number, string, number][]) {
    g.fillStyle = col; g.beginPath(); g.moveTo(0, 512); for (let x = 0; x <= 2048; x += 16) g.lineTo(x, top - amp * (0.5 + 0.5 * Math.sin(x / 2048 * Math.PI * 6 + top) * Math.sin(x / 180 + top * 0.3)) - amp * 0.3 * Math.sin(x / 61)); g.lineTo(2048, 512); g.closePath(); g.fill(); }
  const mist = g.createLinearGradient(0, 330, 0, 512); mist.addColorStop(0, 'rgba(226,232,233,0)'); mist.addColorStop(1, 'rgba(226,232,233,.85)'); g.fillStyle = mist; g.fillRect(0, 330, 2048, 182);
  return tex(c, true);
}
/** ashlar courses: one tile = 4 m wide x 2 m high (8 courses); tint shifts the whole wall */
export function paintStone(base = '#a9adb5', mortar = '#6c707a', seed = 3) {
  const c = cv(1024, 512), g = c.getContext('2d')!, r = rnd(seed); g.fillStyle = mortar; g.fillRect(0, 0, 1024, 512);
  const col = new THREE.Color(base);
  for (let row = 0; row < 8; row++) { let x = -((row * 71) % 120);
    while (x < 1024) { const w = 96 + r() * 100, k = 0.9 + r() * 0.2, cc = col.clone().multiplyScalar(k); g.fillStyle = '#' + cc.getHexString(); g.fillRect(x + 3, row * 64 + 3, w - 6, 58);
      g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(x + 3, row * 64 + 3, w - 6, 5); g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(x + 3, row * 64 + 55, w - 6, 6);
      for (let i = 0; i < 6; i++) { g.fillStyle = r() < 0.5 ? 'rgba(60,60,60,.16)' : 'rgba(255,255,255,.12)'; g.fillRect(x + 6 + r() * (w - 16), row * 64 + 8 + r() * 46, 3 + r() * 6, 2 + r() * 4); }
      x += w; } }
  return tex(c, true);
}
export function paintSlate() {
  const c = cv(512, 512), g = c.getContext('2d')!, r = rnd(8); g.fillStyle = '#30384a'; g.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 10; row++) for (let x = -(row % 2) * 26; x < 512; x += 52) { const k = 0.85 + r() * 0.3; g.fillStyle = `rgb(${Math.round(70 * k)},${Math.round(82 * k)},${Math.round(104 * k)})`; g.fillRect(x + 2, row * 51 + 2, 48, 47); g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(x + 2, row * 51 + 2, 48, 4); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + 2, row * 51 + 44, 48, 5); }
  return tex(c, true);
}
/** a strip of lead roofing: blue-grey sheet with a raised rib on each side and a sheen */
export function paintLead() {
  const c = cv(256, 512), g = c.getContext('2d')!, r = rnd(13); g.fillStyle = '#8a97a6'; g.fillRect(0, 0, 256, 512);
  const sh = g.createLinearGradient(0, 0, 256, 0); sh.addColorStop(0, 'rgba(255,255,255,.32)'); sh.addColorStop(0.5, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(0,0,0,.2)'); g.fillStyle = sh; g.fillRect(0, 0, 256, 512);
  g.fillStyle = '#6f7b89'; g.fillRect(0, 0, 14, 512); g.fillRect(242, 0, 14, 512); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(14, 0, 3, 512);
  for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(70,80,92,.28)'; g.fillRect(0, 60 + i * 96 + r() * 8, 256, 4); }
  for (let i = 0; i < 70; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.14)' : 'rgba(40,50,60,.14)'; g.fillRect(20 + r() * 216, r() * 512, 4 + r() * 12, 2 + r() * 3); }
  return tex(c, true);
}
export function paintCanvas(tint = '#e3d4b0') {
  const c = cv(512, 512), g = c.getContext('2d')!, r = rnd(17); g.fillStyle = tint; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(90,70,40,.18)'; g.fillRect(i * 64, 0, 3, 512); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(i * 64 + 3, 0, 2, 512); }
  for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(110,80,40,.10)'; g.beginPath(); g.ellipse(r() * 512, r() * 512, 10 + r() * 40, 6 + r() * 16, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 700; i++) { g.fillStyle = 'rgba(80,60,30,.1)'; g.fillRect(r() * 512, r() * 512, 2, 1 + r() * 4); }
  return tex(c, true);
}
export function paintPlanks(tint = '#8a6240') {
  const c = cv(512, 512), g = c.getContext('2d')!, r = rnd(23), col = new THREE.Color(tint);
  for (let i = 0; i < 8; i++) { const k = 0.86 + r() * 0.28, cc = col.clone().multiplyScalar(k); g.fillStyle = '#' + cc.getHexString(); g.fillRect(0, i * 64, 512, 62); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, i * 64 + 62, 512, 2);
    for (let j = 0; j < 7; j++) { g.strokeStyle = 'rgba(40,24,12,.18)'; g.lineWidth = 2; g.beginPath(); const y = i * 64 + 8 + r() * 46; g.moveTo(0, y); g.bezierCurveTo(150, y + (r() - 0.5) * 8, 330, y + (r() - 0.5) * 8, 512, y); g.stroke(); } }
  return tex(c, true);
}
// ---------------- heraldry ----------------
function lion(g: G, cx: number, cy: number, k: number, col: string) {
  g.save(); g.translate(cx, cy); g.scale(k, k); g.lineJoin = g.lineCap = 'round';
  const st = (w: number, c: string) => { g.lineWidth = w; g.strokeStyle = c; };
  const limb = (pts: [number, number][]) => { for (const [w, c] of [[17, INK], [10, col]] as [number, string][]) { st(w, c); g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.stroke(); } };
  limb([[-62, -4], [-98, -20], [-84, -58], [-100, -74]]);                       // tail curl
  limb([[-40, 14], [-46, 58]]); limb([[-20, 18], [-14, 60]]); limb([[34, 16], [50, 56]]); limb([[54, 6], [86, 34]]);   // legs
  g.beginPath(); g.ellipse(0, 0, 70, 36, 0, 0, 7); g.fillStyle = col; g.fill(); st(6, INK); g.stroke();
  g.beginPath(); g.arc(64, -32, 36, 0, 7); g.fillStyle = col; g.fill(); st(6, INK); g.stroke();                 // mane ring + head
  g.beginPath(); g.arc(72, -30, 24, 0, 7); g.fillStyle = col; g.fill(); st(5, INK); g.stroke();
  g.beginPath(); g.arc(82, -36, 5, 0, 7); g.fillStyle = INK; g.fill();
  limb([[96, -22], [110, -16]]);
  g.restore();
}
function wolf(g: G, cx: number, cy: number, k: number, col: string) {
  g.save(); g.translate(cx, cy); g.scale(k, k); g.lineJoin = 'round';
  g.beginPath(); g.moveTo(-90, -70); g.lineTo(-58, -132); g.lineTo(-24, -76); g.lineTo(24, -76); g.lineTo(58, -132); g.lineTo(90, -70); g.lineTo(96, -10); g.lineTo(54, 56); g.lineTo(18, 70); g.lineTo(22, 112); g.lineTo(-22, 112); g.lineTo(-18, 70); g.lineTo(-54, 56); g.lineTo(-96, -10); g.closePath();
  g.fillStyle = col; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
  g.fillStyle = INK; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 20, -20); g.lineTo(s * 62, -34); g.lineTo(s * 52, -6); g.closePath(); g.fill(); }
  g.beginPath(); g.moveTo(-18, 100); g.lineTo(18, 100); g.lineTo(0, 118); g.closePath(); g.fill(); g.lineWidth = 6; g.beginPath(); g.moveTo(0, 70); g.lineTo(0, 100); g.stroke();
  g.restore();
}
export function paintBanner(kind: 'lions' | 'saltire' | 'white' | 'wolf' | 'gold') {
  const W = 1024, H = 768, c = cv(W, H), g = c.getContext('2d')!;
  if (kind === 'lions') { g.fillStyle = '#b8312f'; g.fillRect(0, 0, W, H); for (const y of [150, 384, 618]) lion(g, W / 2, y, 1.12, '#e2b23c'); g.lineWidth = 22; g.strokeStyle = '#e2b23c'; g.strokeRect(11, 11, W - 22, H - 22); }
  else if (kind === 'saltire') { g.fillStyle = '#2b5aa8'; g.fillRect(0, 0, W, H); for (const [w, col] of [[120, '#f4f1ea']] as [number, string][]) { g.lineWidth = w; g.strokeStyle = col; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, H); g.moveTo(W, 0); g.lineTo(0, H); g.stroke(); } }
  else if (kind === 'white') { g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, W, H); for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? 'rgba(120,120,130,.10)' : 'rgba(255,255,255,.35)'; g.fillRect(i * 170, 0, 170, H); } g.lineWidth = 6; g.strokeStyle = 'rgba(80,80,90,.35)'; g.strokeRect(3, 3, W - 6, H - 6); }
  else if (kind === 'wolf') { g.fillStyle = '#5a1d22'; g.fillRect(0, 0, W, H); wolf(g, W / 2, H / 2 - 20, 2.4, '#f1ece0'); g.lineWidth = 24; g.strokeStyle = '#e2b23c'; g.strokeRect(12, 12, W - 24, H - 24); }
  else { g.fillStyle = '#e2b23c'; g.fillRect(0, 0, W, H); g.fillStyle = '#b8312f'; g.fillRect(0, H * 0.3, W, H * 0.4); }
  return tex(c);
}
/** swallow-tail pennant with a month: alpha cut-out */
export function paintPennant(text: string, col: string, fg = '#ffffff') {
  const c = cv(1024, 512), g = c.getContext('2d')!; g.clearRect(0, 0, 1024, 512);
  g.beginPath(); g.moveTo(0, 0); g.lineTo(1024, 0); g.lineTo(880, 256); g.lineTo(1024, 512); g.lineTo(0, 512); g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = 14; g.strokeStyle = '#2a1d1a'; g.stroke();
  g.fillStyle = fg; g.font = `bold 210px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 470, 270);
  return tex(c);
}
const TONE: Record<string, string> = {ink: '#2a1d1a', red: '#b8312f', blue: '#2b5aa8', gold: '#c99a1e'};
/** world label: white card, coloured tab, bold text + optional light second line (alpha background, 4:1) */
export function paintLabel(text: string, sub?: string, tone: 'ink' | 'red' | 'blue' | 'gold' = 'ink') {
  const c = cv(1024, 256), g = c.getContext('2d')!; g.clearRect(0, 0, 1024, 256);
  const rr = (x: number, y: number, w: number, h: number, r: number) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  rr(6, 6, 1012, 244, 36); g.fillStyle = 'rgba(255,255,255,.96)'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#2a1d1a'; g.stroke();
  rr(6, 6, 44, 244, 28); g.fillStyle = TONE[tone]; g.fill();
  g.fillStyle = '#2a1d1a'; g.textAlign = 'center'; g.textBaseline = 'middle'; const fs = (t: string, base: number) => { let s = base; g.font = `bold ${s}px ${SANS}`; while (g.measureText(t).width > 880 && s > 40) { s -= 4; g.font = `bold ${s}px ${SANS}`; } return s; };
  if (sub) { fs(text, 112); g.fillText(text, 540, 96); g.fillStyle = '#4a4036'; g.font = `500 ${Math.min(64, fs(sub, 64))}px ${SANS}`; g.fillText(sub, 540, 190); }
  else { fs(text, 128); g.fillText(text, 540, 132); }
  return tex(c);
}
// ---------------- parchments ----------------
const parch = (g: G, W: number, H: number, seed: number) => { const r = rnd(seed); g.fillStyle = '#e8d6a8'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 26; i++) { g.fillStyle = 'rgba(150,110,50,.10)'; g.beginPath(); g.ellipse(r() * W, r() * H, 40 + r() * 160, 30 + r() * 100, r() * 3, 0, 7); g.fill(); }
  const e = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.72); e.addColorStop(0, 'rgba(120,80,30,0)'); e.addColorStop(1, 'rgba(120,80,30,.45)'); g.fillStyle = e; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 500; i++) { g.fillStyle = 'rgba(110,80,40,.12)'; g.fillRect(r() * W, r() * H, 2, 2); } };
function scribble(g: G, x: number, y: number, w: number, r: () => number, col: string) {
  g.strokeStyle = col; g.lineWidth = 3.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); let cx = x;
  while (cx < x + w) { const ww = 16 + r() * 44; const h = 8 + r() * 12; g.moveTo(cx, y); g.bezierCurveTo(cx + ww * 0.2, y - h, cx + ww * 0.5, y + h * 0.6, cx + ww * 0.8, y - h * 0.4); if (r() < 0.3) g.lineTo(cx + ww * 0.85, y - h * 1.4); cx += ww + 8 + r() * 10; }
  g.stroke();
}
/** a manuscript page: `ink` = how much of the text is written (0..1), a red initial, the last line partly written */
export function paintParchment(ink: number, seed = 31) {
  const W = 1024, H = 1024, c = cv(W, H), g = c.getContext('2d')!, r = rnd(seed); parch(g, W, H, seed);
  g.strokeStyle = 'rgba(90,60,30,.3)'; g.lineWidth = 3; g.strokeRect(54, 54, W - 108, H - 108);
  const lines = 15, shown = ink * lines;
  g.fillStyle = '#b8312f'; g.fillRect(80, 90, 96, 96); g.fillStyle = '#e2b23c'; g.font = `bold 76px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('E', 128, 140);
  for (let i = 0; i < lines; i++) { const k = Math.max(0, Math.min(1, shown - i)); if (k <= 0) break; const y = 120 + i * 58, x0 = i < 3 ? 200 : 90, w = (W - 90 - x0) * (i === lines - 1 ? 0.6 : 0.92 + 0.08 * r()) * k; scribble(g, x0, y, w, r, '#2a1d1a'); }
  return tex(c);
}
/** the two claims of video 8: BEFORE / AFTER the surrender */
export function paintDocs(kind: 'before' | 'after') {
  const W = 1024, H = 1024, c = cv(W, H), g = c.getContext('2d')!, r = rnd(kind === 'before' ? 41 : 43); parch(g, W, H, kind === 'before' ? 41 : 43);
  g.strokeStyle = 'rgba(90,60,30,.35)'; g.lineWidth = 4; g.strokeRect(46, 46, W - 92, H - 92);
  g.fillStyle = '#2a1d1a'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `600 64px ${SANS}`; g.fillStyle = '#6a5438'; g.fillText(kind === 'before' ? 'KATA SATU KRONIK' : 'KATA SUMBER LAIN', W / 2, 140);
  g.font = `bold 190px ${SERIF}`; g.fillStyle = kind === 'before' ? '#2b5aa8' : '#b8312f'; g.fillText(kind === 'before' ? 'SEBELUM' : 'SETELAH', W / 2, 430);
  g.font = `italic 700 96px ${SERIF}`; g.fillStyle = '#2a1d1a'; g.fillText('mereka menyerah?', W / 2, 600);
  g.lineWidth = 8; g.strokeStyle = '#2a1d1a'; g.beginPath(); g.moveTo(180, 690); g.lineTo(W - 180, 690); g.stroke();
  for (let i = 0; i < 3; i++) scribble(g, 160, 780 + i * 58, 700 - i * 80, r, '#2a1d1a');
  g.beginPath(); g.arc(W - 170, H - 150, 70, 0, 7); g.fillStyle = '#9b2c2c'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#5a1515'; g.stroke(); g.fillStyle = '#e8b4a8'; g.font = `bold 70px ${SERIF}`; g.fillText('E', W - 170, H - 148);
  return tex(c);
}
/** the war-table plan of Stirling seen from above (north up) with the siege engines marked */
export function paintPlan() {
  const W = 2048, H = 1280, c = cv(W, H), g = c.getContext('2d')!, r = rnd(55); parch(g, W, H, 55);
  g.strokeStyle = 'rgba(90,60,30,.4)'; g.lineWidth = 5; g.strokeRect(60, 60, W - 120, H - 120);
  g.fillStyle = '#4a3a28'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `italic 700 92px ${SERIF}`; g.fillText('Kastil Stirling', W / 2, 148);
  const ink = (w: number, col = '#2a1d1a') => { g.lineWidth = w; g.strokeStyle = col; g.lineJoin = 'round'; };
  // castle: outer wall, inner wall, gatehouse, towers, keep (top-down schematic)
  g.fillStyle = '#c9c1a8'; g.fillRect(560, 330, 930, 160); ink(8); g.strokeRect(560, 330, 930, 160);
  g.fillStyle = '#b4ab92'; g.fillRect(660, 250, 730, 80); ink(8); g.strokeRect(660, 250, 730, 80);
  g.fillStyle = '#9a9078'; g.fillRect(920, 180, 210, 150); ink(8); g.strokeRect(920, 180, 210, 150);
  for (const [x, y] of [[560, 330], [1490, 330], [660, 250], [1390, 250]]) { g.beginPath(); g.arc(x, y, 44, 0, 7); g.fillStyle = '#8c8470'; g.fill(); ink(8); g.stroke(); }
  g.fillStyle = '#2a1d1a'; g.fillRect(980, 484, 90, 22);
  // the camp, the engines (red X marks), the Warwolf star
  g.fillStyle = '#4a3a28'; g.font = `700 60px ${SANS}`; g.fillText('KAMP INGGRIS', 760, 1130);
  const X = (x: number, y: number, s: number, col: string) => { ink(14, col); g.beginPath(); g.moveTo(x - s, y - s); g.lineTo(x + s, y + s); g.moveTo(x + s, y - s); g.lineTo(x - s, y + s); g.stroke(); };
  for (const [x, y] of [[480, 760], [620, 790], [1330, 770], [1500, 740]]) X(x, y, 26, '#b8312f');
  for (let i = 0; i < 9; i++) { const x = 420 + i * 160 + r() * 20, y = 930 + (i % 2) * 60; g.fillStyle = i % 2 ? '#b8312f' : '#e2b23c'; g.beginPath(); g.moveTo(x, y - 34); g.lineTo(x + 32, y + 22); g.lineTo(x - 32, y + 22); g.closePath(); g.fill(); ink(5); g.stroke(); }
  const sx = 1160, sy = 720; g.fillStyle = '#e2b23c'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 34 : 78; g.lineTo(sx + rr * Math.cos(a), sy + rr * Math.sin(a)); } g.closePath(); g.fill(); ink(7); g.stroke();
  g.fillStyle = '#7a1f1f'; g.font = `800 56px ${SANS}`; g.fillText('WARWOLF', sx, sy + 130);
  ink(9, '#b8312f'); g.setLineDash([26, 22]); g.beginPath(); g.moveTo(sx, sy - 90); g.lineTo(sx, 520); g.stroke(); g.setLineDash([]);
  return tex(c);
}
export const MAP_NODES: Record<string, [number, number]> = {stirling: [0.27, 0.62], dunfermline: [0.55, 0.7], standrews: [0.83, 0.5], brechin: [0.74, 0.17]};
/** schematic map of the lead supply (NOT to scale, no coastline): four towns and a compass */
export function paintMap() {
  const W = 2048, H = 1280, c = cv(W, H), g = c.getContext('2d')!, r = rnd(61); parch(g, W, H, 61);
  g.strokeStyle = 'rgba(90,60,30,.4)'; g.lineWidth = 5; g.strokeRect(60, 60, W - 120, H - 120);
  g.strokeStyle = 'rgba(120,90,50,.16)'; g.lineWidth = 2; for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(60 + i * 240, 60); g.lineTo(60 + i * 240, H - 60); g.stroke(); } for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(60, 60 + i * 232); g.lineTo(W - 60, 60 + i * 232); g.stroke(); }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#4a3a28'; g.font = `italic 700 84px ${SERIF}`; g.fillText('Jalur timbal ke Stirling', W / 2, 150);
  const names: Record<string, string> = {stirling: 'STIRLING', dunfermline: 'DUNFERMLINE', standrews: 'ST ANDREWS', brechin: 'BRECHIN'};
  for (const [k, [u, v]] of Object.entries(MAP_NODES)) { const x = u * W, y = v * H; g.fillStyle = k === 'stirling' ? '#b8312f' : '#2a1d1a'; g.beginPath(); g.arc(x, y, k === 'stirling' ? 30 : 22, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = '#e8d6a8'; g.stroke();
    g.fillStyle = '#2a1d1a'; g.font = `800 58px ${SANS}`; g.fillText(names[k], x, y + (k === 'brechin' ? -62 : 70)); }
  g.save(); g.translate(1780, 1010); g.fillStyle = '#2a1d1a'; g.beginPath(); g.moveTo(0, -90); g.lineTo(22, 0); g.lineTo(0, 90); g.lineTo(-22, 0); g.closePath(); g.fill(); g.beginPath(); g.moveTo(-90, 0); g.lineTo(0, 22); g.lineTo(90, 0); g.lineTo(0, -22); g.closePath(); g.fillStyle = 'rgba(42,29,26,.55)'; g.fill(); g.fillStyle = '#2a1d1a'; g.font = `800 56px ${SANS}`; g.fillText('U', 0, -128); g.restore();
  g.fillStyle = '#7a1f1f'; g.font = `700 52px ${SANS}`; g.fillText('PETA SKEMA, BUKAN SKALA', 560, 1170);
  void r; return tex(c);
}

/** vertical stripes for tents (u runs round the cone): n stripes of colours a / b */
export function paintStripes(a: string, b: string, n = 10) {
  const c = cv(1024, 64), g = c.getContext('2d')!, w = 1024 / n;
  for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(i * w, 0, w + 1, 64); }
  g.fillStyle = 'rgba(0,0,0,.12)'; for (let i = 0; i < n; i++) g.fillRect(i * w, 0, 3, 64);
  const t = tex(c, true); t.wrapT = THREE.ClampToEdgeWrapping; return t;
}
