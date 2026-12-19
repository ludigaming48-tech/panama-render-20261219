// Painterly Canvas2D procedural textures for "Pintu Air Kanal Panama" (10_canal).
// 100% deterministic (seeded RNG), zero external assets or fetches.
// Tuned for rich Ricks Clips contrast: warm sunlit ochre/concrete blocks vs cool slate-blue shadows,
// lush painterly foliage, vivid luminous sky dome & soft hazy layered mountain bands.
import * as THREE from 'three';
import {rng} from './canalGeom';

const cache = new Map<string, THREE.CanvasTexture>();
function mkTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, repeat = false): THREE.CanvasTexture {
  const hit = cache.get(key); if (hit) return hit;
  if (typeof document === 'undefined') {
    const t = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
    t.needsUpdate = true; return t as unknown as THREE.CanvasTexture;
  }
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d')!; draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  cache.set(key, t); return t;
}

/** Rich warm cream-ochre sunlit concrete wall with distinct mortar lines, brushwork & moss base */
export function paintConcrete(variant: 'wall' | 'deck' = 'wall') {
  return mkTex(`conc2:${variant}`, 512, 512, (g, w, h) => {
    const R = rng(variant === 'wall' ? 101 : 202);
    const gr = g.createLinearGradient(0, 0, 0, h);
    if (variant === 'wall') {
      gr.addColorStop(0, '#d8c5a0'); gr.addColorStop(0.55, '#c2ad86'); gr.addColorStop(0.82, '#a39376'); gr.addColorStop(1, '#667562');
    } else {
      gr.addColorStop(0, '#d8c7a6'); gr.addColorStop(1, '#c4b08b');
    }
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    // Broad painterly brush dabs
    for (let i = 0; i < 280; i++) {
      const x = R() * w, y = R() * h, rw = 28 + R() * 72, rh = 9 + R() * 22;
      g.fillStyle = R() > 0.48 ? `rgba(248,236,208,${0.09 + R() * 0.14})` : `rgba(92,74,54,${0.08 + R() * 0.12})`;
      g.beginPath(); g.ellipse(x, y, rw / 2, rh / 2, (R() - 0.5) * 0.22, 0, 7); g.fill();
    }
    // Crisp dark stone/formwork seams (visible in medium & wide shots!)
    const rows = variant === 'wall' ? 5 : 4, rh = h / rows;
    for (let r = 0; r < rows; r++) {
      const y = r * rh;
      g.fillStyle = 'rgba(50,40,30,0.42)'; g.fillRect(0, y, w, 5);
      g.fillStyle = 'rgba(255,244,218,0.22)'; g.fillRect(0, y + 5, w, 3);
      const cols = 4, cw = w / cols, off = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const x = c * cw + off;
        g.fillStyle = 'rgba(50,40,30,0.34)'; g.fillRect(x, y, 5, rh);
        if (R() > 0.35) {
          g.fillStyle = R() > 0.5 ? 'rgba(255,246,220,0.08)' : 'rgba(84,68,50,0.12)';
          g.fillRect(x + 5, y + 5, cw - 5, rh - 5);
        }
      }
    }
    if (variant === 'wall') {
      // Rain streaks & weathering drips
      for (let i = 0; i < 48; i++) {
        const x = R() * w, y = R() * (h * 0.65), len = 30 + R() * 110;
        g.fillStyle = `rgba(74,60,44,${0.1 + R() * 0.12})`; g.fillRect(x, y, 4 + R() * 7, len);
      }
      // Subtle algae band near waterline
      for (let i = 0; i < 180; i++) {
        const x = R() * w, y = h * (0.76 + R() * 0.24);
        g.fillStyle = `rgba(38,72,60,${0.16 + R() * 0.18})`;
        g.beginPath(); g.ellipse(x, y, 10 + R() * 22, 5 + R() * 11, 0, 0, 7); g.fill();
      }
    }
    // Ink stipple specks
    for (let i = 0; i < 200; i++) {
      g.fillStyle = R() > 0.5 ? 'rgba(42,32,22,0.22)' : 'rgba(255,248,228,0.18)';
      g.fillRect(R() * w, R() * h, 2 + R() * 4, 2 + R() * 3);
    }
  }, true);
}

/** Heavy riveted steel miter gate with weathered slate-blue paint, cross braces & warm rust */
export function paintSteelGate() {
  return mkTex('gate2:steel', 512, 512, (g, w, h) => {
    const R = rng(303);
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#49637a'); gr.addColorStop(0.5, '#31475c'); gr.addColorStop(1, '#1c2b3a');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 180; i++) {
      g.fillStyle = R() > 0.5 ? 'rgba(135,178,215,0.11)' : 'rgba(16,24,34,0.16)';
      g.fillRect(R() * w, R() * h, 24 + R() * 84, 7 + R() * 16);
    }
    // Horizontal steel girders & rivets
    for (let y = 0; y < h; y += 85) {
      g.fillStyle = '#1b2633'; g.fillRect(0, y, w, 14);
      g.fillStyle = 'rgba(175,205,232,0.28)'; g.fillRect(0, y + 14, w, 4);
      for (let x = 22; x < w; x += 36) {
        if (R() > 0.55) {
          const d = 18 + R() * 38;
          const rg = g.createLinearGradient(0, y + 14, 0, y + 14 + d);
          rg.addColorStop(0, 'rgba(172,82,38,0.52)'); rg.addColorStop(1, 'rgba(172,82,38,0)');
          g.fillStyle = rg; g.fillRect(x - 3, y + 14, 6, d);
        }
        g.beginPath(); g.arc(x, y + 7, 4.5, 0, 7); g.fillStyle = '#6c87a2'; g.fill();
        g.lineWidth = 2; g.strokeStyle = '#121a22'; g.stroke();
      }
    }
    for (const x of [0, w * 0.5 - 7, w - 14]) {
      g.fillStyle = '#182430'; g.fillRect(x, 0, 14, h);
    }
    // Bold yellow-black hazard stripe near top edge
    g.save(); g.beginPath(); g.rect(0, 0, w, 28); g.clip();
    g.fillStyle = '#f0ba2e'; g.fillRect(0, 0, w, 28);
    g.fillStyle = '#1e1c18';
    for (let x = -40; x < w + 40; x += 34) {
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 16, 0); g.lineTo(x + 2, 28); g.lineTo(x - 14, 28); g.closePath(); g.fill();
    }
    g.restore();
    g.lineWidth = 8; g.strokeStyle = '#141c24'; g.strokeRect(4, 4, w - 8, h - 8);
  }, false);
}

/** Sparkling turquoise-cyan painterly water with swirling light ripples & foam */
export function paintWater(deep = false) {
  return mkTex(`water2:${deep}`, 512, 512, (g, w, h) => {
    const R = rng(deep ? 404 : 505);
    g.fillStyle = deep ? '#466878' : '#5d8694'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 200; i++) {
      const x = R() * w, y = R() * h, rw = 42 + R() * 110, rh = 9 + R() * 18;
      g.fillStyle = R() > 0.45
        ? (deep ? `rgba(68,166,198,${0.2 + R() * 0.16})` : `rgba(130,228,242,${0.22 + R() * 0.2})`)
        : (deep ? `rgba(12,56,82,${0.22 + R() * 0.16})` : `rgba(18,112,144,${0.18 + R() * 0.15})`);
      g.beginPath(); g.ellipse(x, y, rw / 2, rh / 2, (R() - 0.5) * 0.2, 0, 7); g.fill();
    }
    for (let i = 0; i < 80; i++) {
      const x = R() * w, y = R() * h, l = 20 + R() * 54;
      g.strokeStyle = `rgba(238,252,255,${0.32 + R() * 0.42})`;
      g.lineWidth = 2.2 + R() * 2.5; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l * 0.5, y + (R() - 0.5) * 8, x + l, y); g.stroke();
    }
  }, true);
}

/** Lush tropical jungle grass / hillside with rich painterly foliage clusters */
export function paintJungle() {
  return mkTex('jungle2:grass', 512, 512, (g, w, h) => {
    const R = rng(606);
    g.fillStyle = '#55663f'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 360; i++) {
      const x = R() * w, y = R() * h, r = 10 + R() * 34;
      const cols = ['#66754c', '#46563a', '#7d8a58', '#3a4c34', '#5f7048'];
      g.fillStyle = cols[Math.floor(R() * cols.length)];
      g.globalAlpha = 0.55 + R() * 0.35;
      g.beginPath(); g.ellipse(x, y, r * 1.3, r * 0.72, (R() - 0.5) * 0.8, 0, 7); g.fill();
    }
    g.globalAlpha = 1;
    for (let i = 0; i < 45; i++) {
      g.fillStyle = 'rgba(182,208,94,0.16)';
      g.beginPath(); g.ellipse(R() * w, R() * h, 36 + R() * 48, 16 + R() * 22, 0.2, 0, 7); g.fill();
    }
  }, true);
}

/** Luminous Ricks-Clips sky dome: rich sky blue filling upper sphere + puffy cel clouds + 3 soft wavy mountain layers! */
export function paintSky(mood: 'morning' | 'midday' | 'cutaway' | 'golden') {
  return mkTex(`sky2:${mood}`, 1024, 512, (g, w, h) => {
    const R = rng(mood === 'golden' ? 777 : mood === 'cutaway' ? 707 : 701);
    const gr = g.createLinearGradient(0, 0, 0, h);
    if (mood === 'golden') {
      gr.addColorStop(0.0, '#3a5cb0');
      gr.addColorStop(0.28, '#6688cc');
      gr.addColorStop(0.45, '#e8a882');
      gr.addColorStop(0.56, '#ffd28e');
      gr.addColorStop(0.75, '#f4ba82');
      gr.addColorStop(1.0, '#d89c72');
    } else if (mood === 'cutaway') {
      gr.addColorStop(0.0, '#7d97a8');
      gr.addColorStop(0.32, '#aebfc2');
      gr.addColorStop(0.48, '#c3d4d8');
      gr.addColorStop(0.62, '#e6e4d8');
      gr.addColorStop(1.0, '#d8dcd2');
    } else {
      gr.addColorStop(0.0, '#7d97a8');
      gr.addColorStop(0.30, '#aebfc2');
      gr.addColorStop(0.47, '#c3d4d8');
      gr.addColorStop(0.62, '#e6e4d8');
      gr.addColorStop(1.0, '#d8dcd2');
    }
    g.fillStyle = gr; g.fillRect(0, 0, w, h);

    // Puffy Ricks-style cel clouds placed along the visible sky belt (y = 0.25 .. 0.44 of equirect sphere!)
    const cloudCol = mood === 'golden' ? '#ffe5c4' : '#ffffff';
    const shadeCol = mood === 'golden' ? 'rgba(186,118,128,0.48)' : 'rgba(128,176,226,0.48)';
    for (let i = 0; i < 20; i++) {
      const cx = (i / 20) * w + (R() - 0.5) * 32, cy = h * (0.27 + R() * 0.16), sc = 0.6 + R() * 0.72;
      g.save(); g.translate(cx, cy); g.scale(sc, sc);
      const puffs = [[-46, 8, 26], [-18, -8, 34], [20, -4, 30], [48, 10, 22]];
      g.fillStyle = shadeCol;
      for (const [px, py, pr] of puffs) { g.beginPath(); g.arc(px, py + 7, pr, 0, 7); g.fill(); }
      g.fillStyle = cloudCol;
      for (const [px, py, pr] of puffs) { g.beginPath(); g.arc(px, py, pr, 0, 7); g.fill(); }
      g.fillRect(-48, 8, 96, 20);
      g.restore();
    }

    // 3 soft rolling mountain ridge bands near horizon equator (y = 0.48 .. 0.58) fading bluer/lighter!
    const layers = mood === 'golden'
      ? [
          {y: 0.49, amp: 24, col: '#b0a2cc', freq: 0.012, ph: 0.4},
          {y: 0.525, amp: 20, col: '#8a8fb8', freq: 0.017, ph: 2.0},
          {y: 0.56, amp: 15, col: '#60749c', freq: 0.022, ph: 3.8},
        ]
      : [
          {y: 0.485, amp: 26, col: '#9ccbe8', freq: 0.012, ph: 0.7},
          {y: 0.52, amp: 22, col: '#74aac8', freq: 0.016, ph: 2.2},
          {y: 0.555, amp: 16, col: '#4e888d', freq: 0.022, ph: 4.1},
        ];
    for (const L of layers) {
      g.beginPath(); g.moveTo(0, h);
      for (let x = 0; x <= w; x += 8) {
        const y = h * L.y - (0.5 + 0.5 * Math.sin(x * L.freq + L.ph)) * L.amp - (0.5 + 0.5 * Math.sin(x * L.freq * 2.3 + L.ph * 1.6)) * (L.amp * 0.45);
        g.lineTo(x, y);
      }
      g.lineTo(w, h); g.closePath();
      g.fillStyle = L.col; g.fill();
    }
  }, false);
}

/** Crisp bold vertical height ruler painted onto inner lock walls (0M .. 26M) */
export function paintRuler() {
  return mkTex('canal2:ruler', 256, 1024, (g, w, h) => {
    g.fillStyle = '#faf2dd'; g.fillRect(0, 0, w, h);
    g.lineWidth = 12; g.strokeStyle = '#1e1b18'; g.strokeRect(6, 6, w - 12, h - 12);
    const steps = 12;
    for (let i = 0; i < steps; i++) {
      const y = (i / steps) * h, sh = h / steps;
      g.fillStyle = i % 2 === 0 ? '#cc382b' : '#faf2dd';
      g.fillRect(12, y, 42, sh);
      g.fillStyle = '#1e1b18'; g.fillRect(12, y, 68, 6);
    }
    const labels: [string, number][] = [['26M', 0.09], ['18M', 0.36], ['9M', 0.64], ['0M', 0.91]];
    g.font = 'bold 58px "Archivo Black", Impact, sans-serif';
    g.textAlign = 'left'; g.textBaseline = 'middle';
    for (const [txt, u] of labels) {
      g.fillStyle = '#18222e'; g.fillText(txt, 74, h * u);
    }
  }, false);
}

/** Bold crisp signboard / plaque texture (zero blur, dark ink border) */
export function paintSign(title: string, sub: string, bg: string, fg: string, accent: string, slash = false) {
  return mkTex(`sign2:${title}:${sub}:${bg}:${slash}`, 512, 256, (g, w, h) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.lineWidth = 20; g.strokeStyle = '#181512'; g.strokeRect(10, 10, w - 20, h - 20);
    g.lineWidth = 7; g.strokeStyle = accent; g.strokeRect(26, 26, w - 52, h - 52);
    g.fillStyle = fg;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `bold ${title.length > 10 ? 54 : 78}px "Archivo Black", Impact, sans-serif`;
    g.fillText(title, w / 2, sub ? h * 0.42 : h * 0.52);
    if (sub) {
      g.fillStyle = accent;
      g.font = 'bold 36px "Archivo Black", Impact, sans-serif';
      g.fillText(sub, w / 2, h * 0.76);
    }
    if (slash) {
      g.strokeStyle = '#d62822'; g.lineWidth = 24; g.lineCap = 'round';
      g.beginPath(); g.moveTo(58, 42); g.lineTo(w - 58, h - 42); g.stroke();
      g.beginPath(); g.moveTo(w - 58, 42); g.lineTo(58, h - 42); g.stroke();
    }
  }, false);
}

/** Painterly ship hull texture */
export function paintHull(col: string, rust = false) {
  return mkTex(`hull2:${col}:${rust}`, 256, 256, (g, w, h) => {
    const R = rng(rust ? 808 : 809);
    g.fillStyle = col; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 65; i++) {
      g.fillStyle = R() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.09)';
      g.fillRect(R() * w, R() * h, 40 + R() * 80, 6 + R() * 14);
    }
    for (let y = 0; y < h; y += 42) {
      g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(0, y, w, 4);
    }
    if (rust) {
      for (let i = 0; i < 16; i++) {
        g.fillStyle = 'rgba(116,44,20,0.26)'; g.fillRect(R() * w, R() * h, 5 + R() * 9, 24 + R() * 46);
      }
    }
  }, true);
}
