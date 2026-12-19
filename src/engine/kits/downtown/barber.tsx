// ENGINE kit "barber" (video 3, tiang barber): spiral barber pole, brass basin, hand-held props (razor, scroll, staff, pliers, stamp,
// bandage, tooth, blood drops, signs) and two open-front interiors (barber room, guild hall). Same flat-toon style as the other kits.
// Pure props: the story's stage.ts decides what, where and when. Held items follow a character's hand via charPts().
import React from 'react';
import * as THREE from 'three';
import {LOOK_RAMP as ramp, lookToon} from '../../look/look';
import {drawSign, drawWood, drawWallpaper, drawBrick, drawTiles, drawDay} from '../../look/draw';
import {charPts} from '../../camera/camera';
import type {PersonP} from '../../chars/rig';

type V3 = [number, number, number];
export type Item = {
  k: 'razor' | 'scroll' | 'staff' | 'pliers' | 'tooth' | 'bandage' | 'drop' | 'stamp' | 'sign' | 'cup' | 'bag';
  p?: V3; hold?: {who: string; h?: 'R' | 'L'}; ry?: number; rz?: number; s?: number; pop?: number;
  text?: string[]; w?: number; h?: number; bg?: string; fg?: string; face?: boolean; seal?: number;
};
export type BarberThings = {
  pole?: {p: V3; k?: number; spin?: number; h?: number};
  basin?: {p: V3; fill?: number; k?: number};
  staff?: {p: V3; tilt?: number; k?: number};
  items?: Item[];
  room?: 'barber' | 'hall';
  chair?: {p: V3; ry?: number}; chairs?: V3[];
  chart?: {text: string[]};
};
export const ROOM_C: [number, number] = [160, 0];   // both interiors share one world spot (only one is built per shot)
const INK = '#241726';
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const poleTex = () => { const c = cv(128, 256), g = c.getContext('2d')!;
  g.fillStyle = '#fbf3e0'; g.fillRect(0, 0, 128, 256);
  g.fillStyle = '#c8432a';
  for (let i = -2; i < 5; i++) { const y = i * 128; g.beginPath(); g.moveTo(0, y); g.lineTo(128, y - 64); g.lineTo(128, y - 32); g.lineTo(0, y + 32); g.closePath(); g.fill(); g.beginPath(); g.moveTo(0, y + 64); g.lineTo(128, y); g.lineTo(128, y + 32); g.lineTo(0, y + 96); g.closePath(); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 3); t.anisotropy = 4; return t; };
const tx = (t: THREE.Texture, rx: number, ry: number) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; };
let _M: any = null;
const M = () => { if (_M || typeof document === 'undefined') return _M; const tex = poleTex(); _M = {
  tex, glass: new THREE.MeshToonMaterial({gradientMap: ramp, map: tex}),
  brass: lookToon({color: '#d9a640', emissive: '#3a2a08'}, 1.2), brassIn: lookToon({color: '#b8862e', emissive: '#2a1c06', side: THREE.DoubleSide}, 0.6),
  wood: lookToon({color: '#9a6a3a'}), woodD: lookToon({color: '#6b4a2c'}), dark: lookToon({color: '#3a2a22'}), steel: lookToon({color: '#dfe6ee', emissive: '#1b2430'}, 1.1),
  red: lookToon({color: '#b3322a'}), white: lookToon({color: '#fbf6ec', emissive: '#2a2a28'}), cream: lookToon({color: '#efe3c4'}), blue: lookToon({color: '#2f6f9a'}),
  blood: new THREE.MeshBasicMaterial({color: '#b3261e'}), blob: new THREE.MeshBasicMaterial({color: '#000', transparent: true, opacity: 0.3, depthWrite: false}),
  glassMir: new THREE.MeshBasicMaterial({color: '#bcd6e2'}), leather: lookToon({color: '#a8322a'}), green: lookToon({color: '#3f8a60'}), stone: lookToon({color: '#9a958c'}),
  floorB: lookToon({map: tx(drawWood('#a87a48', {planks: 5, seed: 8}), 3, 4)}), wallB: lookToon({map: tx(drawWallpaper(1.333), 5, 1)}), wallBs: lookToon({map: tx(drawWallpaper(2), 9, 1)}),
  floorH: lookToon({map: tx(drawWood('#5d4a3c', {planks: 6, seed: 3}), 3, 4)}), wallH: lookToon({map: tx(drawBrick('#8d8a94', '#cfc8b8'), 7, 3.4)}), wallHs: lookToon({map: tx(drawBrick('#8d8a94', '#cfc8b8'), 12, 3.4)}),
  ceil: lookToon({color: '#5a3f2a', side: THREE.DoubleSide}), day: new THREE.MeshBasicMaterial({map: drawDay()}),
  tcache: new Map<string, THREE.Material>(),
}; return _M; };
const signMat = (m: any, text: string[], w: number, h: number, bg?: string, fg?: string) => {
  const key = text.join('|') + '|' + bg + '|' + fg; let r = m.tcache.get(key);
  if (!r) { r = new THREE.MeshBasicMaterial({map: drawSign(text, {w: 512, h: Math.round(512 * h / w), bg, fg}), side: THREE.DoubleSide}); m.tcache.set(key, r); } return r; };
const cyl = new THREE.CylinderGeometry(1, 1, 1, 20), sph = new THREE.SphereGeometry(1, 18, 12), circ = new THREE.CircleGeometry(1, 24), box = new THREE.BoxGeometry(1, 1, 1), pln = new THREE.PlaneGeometry(1, 1);
const rim = new THREE.TorusGeometry(0.245, 0.014, 8, 28);
const bowl = new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
type MP = {g: THREE.BufferGeometry; m: any; p?: V3; s?: V3; r?: V3; c?: boolean};
const P = ({g, m, p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0], c = true}: MP) => <mesh geometry={g} material={m} position={p} scale={s} rotation={r} castShadow={c} />;

const ItemView: React.FC<{it: Item; f: number; cam: THREE.Vector3; people: PersonP[]; m: any}> = ({it, f, cam, people, m}) => {
  let p: V3 = it.p ?? [0, 0, 0];
  if (it.hold) { const who = people.find((q) => q.who === it.hold!.who); if (!who) return null; const q = charPts(who, f, cam, null); const h = it.hold.h === 'L' ? q.handL : q.handR; p = [h.x, h.y, h.z]; }
  const face = it.face === false ? (it.ry ?? 0) : Math.atan2(cam.x - p[0], cam.z - p[2]) + (it.ry ?? 0);
  const k = (it.pop ?? 1) * (it.s ?? 1);
  if (k <= 0.001) return null;
  const rz = it.rz ?? 0;
  switch (it.k) {
    case 'razor': return <group position={p} rotation={[0, face, rz]} scale={k * 1.7}>
      <P g={box} m={m.woodD} p={[0, 0, 0]} s={[0.03, 0.15, 0.034]} /><P g={box} m={m.steel} p={[0.006, 0.145, 0]} s={[0.012, 0.15, 0.05]} r={[0, 0, -0.05]} />
      <P g={sph} m={m.brass} p={[0, 0.07, 0]} s={[0.02, 0.02, 0.02]} /></group>;
    case 'pliers': return <group position={p} rotation={[0, face, rz]} scale={k * 1.7}>
      <P g={box} m={m.red} p={[-0.025, -0.07, 0]} s={[0.026, 0.14, 0.03]} r={[0, 0, -0.18]} /><P g={box} m={m.red} p={[0.025, -0.07, 0]} s={[0.026, 0.14, 0.03]} r={[0, 0, 0.18]} />
      <P g={box} m={m.steel} p={[-0.012, 0.05, 0]} s={[0.026, 0.1, 0.03]} r={[0, 0, 0.14]} /><P g={box} m={m.steel} p={[0.012, 0.05, 0]} s={[0.026, 0.1, 0.03]} r={[0, 0, -0.14]} /></group>;
    case 'tooth': return <group position={p} rotation={[0, face, rz]} scale={k}>
      <P g={sph} m={m.white} p={[0, 0.03, 0]} s={[0.05, 0.06, 0.045]} /><P g={cyl} m={m.white} p={[-0.02, -0.03, 0]} s={[0.014, 0.05, 0.014]} /><P g={cyl} m={m.white} p={[0.02, -0.03, 0]} s={[0.014, 0.05, 0.014]} /></group>;
    case 'drop': return <group position={p} scale={k * 2.4}><P g={sph} m={m.blood} p={[0, 0, 0]} s={[0.035, 0.05, 0.035]} c={false} /><P g={cyl} m={m.blood} p={[0, 0.045, 0]} s={[0.012, 0.05, 0.012]} c={false} /></group>;
    case 'bandage': return <group position={p} rotation={[0, face, Math.PI / 2 + rz]} scale={k}><P g={cyl} m={m.white} p={[0, 0, 0]} s={[0.075, 0.16, 0.075]} /><P g={cyl} m={m.red} p={[0, 0.03, 0]} s={[0.078, 0.025, 0.078]} c={false} /></group>;
    case 'stamp': return <group position={p} rotation={[0, face, rz]} scale={k * 1.6}>
      <P g={cyl} m={m.woodD} p={[0, 0.07, 0]} s={[0.035, 0.12, 0.035]} /><P g={sph} m={m.woodD} p={[0, 0.14, 0]} s={[0.05, 0.04, 0.05]} /><P g={cyl} m={m.brass} p={[0, 0, 0]} s={[0.06, 0.03, 0.06]} /></group>;
    case 'cup': return <group position={p} rotation={[0, face, rz]} scale={k}><P g={cyl} m={m.brass} p={[0, 0, 0]} s={[0.05, 0.11, 0.05]} /><P g={cyl} m={m.blood} p={[0, 0.045, 0]} s={[0.044, 0.01, 0.044]} c={false} /></group>;
    case 'bag': return <group position={p} rotation={[0, face, rz]} scale={k}><P g={box} m={m.woodD} p={[0, 0, 0]} s={[0.34, 0.24, 0.14]} /><P g={box} m={m.brass} p={[0, 0.02, 0.075]} s={[0.06, 0.05, 0.01]} /><P g={box} m={m.woodD} p={[0, 0.15, 0]} s={[0.2, 0.04, 0.05]} /></group>;
    case 'staff': return <group position={p} rotation={[0, face, rz]} scale={k}>
      <P g={cyl} m={m.wood} p={[0, 0.1, 0]} s={[0.034, 1.12, 0.034]} /><P g={sph} m={m.wood} p={[0, 0.66, 0]} s={[0.055, 0.055, 0.055]} /></group>;
    case 'scroll': { const w = it.w ?? 0.5, h = it.h ?? 0.62; return <group position={p} rotation={[0, face, rz]} scale={k}>
      <P g={pln} m={signMat(m, it.text ?? [''], w, h, it.bg ?? '#efe3c4', it.fg)} s={[w, h, 1]} c={false} />
      <P g={cyl} m={m.woodD} p={[0, h / 2, 0]} s={[0.022, w * 1.08, 0.022]} r={[0, 0, Math.PI / 2]} /><P g={cyl} m={m.woodD} p={[0, -h / 2, 0]} s={[0.022, w * 1.08, 0.022]} r={[0, 0, Math.PI / 2]} />
      {(it.seal ?? 0) > 0 && <P g={sph} m={m.red} p={[w * 0.3, -h * 0.34, 0.012]} s={[0.11 * it.seal!, 0.11 * it.seal!, 0.014]} c={false} />}</group>; }
    case 'sign': { const w = it.w ?? 1.2, h = it.h ?? 0.5; return <group position={p} rotation={[0, face, rz]} scale={k}>
      <P g={box} m={m.woodD} p={[0, 0, -0.03]} s={[w + 0.08, h + 0.08, 0.04]} /><P g={pln} m={signMat(m, it.text ?? [''], w, h, it.bg, it.fg)} p={[0, 0, 0]} s={[w, h, 1]} c={false} /></group>; }
  }
  return null;
};

const Chair: React.FC<{m: any; p: V3; ry?: number}> = ({m, p, ry = 0}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <P g={cyl} m={m.dark} p={[0, 0.04, 0]} s={[0.3, 0.08, 0.3]} /><P g={cyl} m={m.brass} p={[0, 0.25, 0]} s={[0.07, 0.4, 0.07]} />
    <P g={box} m={m.leather} p={[0, 0.46, 0]} s={[0.66, 0.1, 0.62]} /><P g={box} m={m.leather} p={[0, 0.92, -0.3]} s={[0.62, 0.82, 0.1]} r={[-0.1, 0, 0]} />
    <P g={box} m={m.woodD} p={[-0.36, 0.64, 0]} s={[0.07, 0.07, 0.56]} /><P g={box} m={m.woodD} p={[0.36, 0.64, 0]} s={[0.07, 0.07, 0.56]} />
    <P g={box} m={m.brass} p={[0, 0.2, 0.42]} s={[0.46, 0.05, 0.26]} r={[0.25, 0, 0]} /></group>);
const Bottle: React.FC<{m: any; p: V3; c: string}> = ({m, p, c}) => <group position={p}><mesh geometry={cyl} position={[0, 0.1, 0]} scale={[0.04, 0.2, 0.04]} castShadow><meshToonMaterial gradientMap={ramp} color={c} /></mesh><P g={cyl} m={m.cream} p={[0, 0.23, 0]} s={[0.018, 0.06, 0.018]} /></group>;

const Room: React.FC<{kind: 'barber' | 'hall'; m: any; chart?: BarberThings['chart']}> = ({kind, m, chart}) => {
  const [cx, cz] = ROOM_C, W = 7, Z0 = -3.2, Z1 = 10, H = 3.4, zc = (Z0 + Z1) / 2, D = Z1 - Z0, bar = kind === 'barber';
  return <group position={[cx, 0, cz]}>
    <mesh geometry={pln} material={bar ? m.floorB : m.floorH} position={[0, 0, zc]} scale={[W, D, 1]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />
    <P g={box} m={bar ? m.wallB : m.wallH} p={[0, H / 2, Z0]} s={[W, H, 0.12]} c={false} />
    <P g={box} m={bar ? m.wallBs : m.wallHs} p={[-W / 2, H / 2, zc]} s={[0.12, H, D]} c={false} /><P g={box} m={bar ? m.wallBs : m.wallHs} p={[W / 2, H / 2, zc]} s={[0.12, H, D]} c={false} />
    <P g={box} m={m.ceil} p={[0, H, zc]} s={[W, 0.1, D]} c={false} />
    <P g={box} m={m.woodD} p={[0, 0.07, Z0 + 0.1]} s={[W, 0.14, 0.1]} c={false} />
    {bar ? <>
      {/* back wall: window, mirror, counter with bottles */}
      <P g={box} m={m.woodD} p={[1.7, 1.75, Z0 + 0.08]} s={[1.5, 1.3, 0.08]} c={false} /><P g={pln} m={m.day} p={[1.7, 1.75, Z0 + 0.14]} s={[1.3, 1.1, 1]} c={false} />
      <P g={box} m={m.brass} p={[-1.5, 1.7, Z0 + 0.08]} s={[1.3, 1.6, 0.08]} c={false} /><P g={pln} m={m.glassMir} p={[-1.5, 1.7, Z0 + 0.14]} s={[1.14, 1.44, 1]} c={false} />
      <P g={box} m={m.wood} p={[-1.5, 0.45, Z0 + 0.45]} s={[2.0, 0.9, 0.6]} /><P g={box} m={m.woodD} p={[-1.5, 0.92, Z0 + 0.45]} s={[2.1, 0.05, 0.7]} />
      {[0, 1, 2, 3, 4].map((i) => <Bottle key={i} m={m} p={[-2.2 + i * 0.28, 0.95, Z0 + 0.35]} c={['#3f8a60', '#2f6f9a', '#b3322a', '#d9a640', '#8a5aa8'][i]} />)}
      <P g={box} m={m.white} p={[-0.65, 1.0, Z0 + 0.5]} s={[0.3, 0.1, 0.2]} />
      {/* side wall: shelf of jars, hooks */}
      <P g={box} m={m.woodD} p={[W / 2 - 0.2, 1.7, -0.6]} s={[0.3, 0.06, 2.4]} />{[0, 1, 2, 3, 4, 5].map((i) => <Bottle key={'s' + i} m={m} p={[W / 2 - 0.2, 1.73, -1.6 + i * 0.4]} c={['#8a5aa8', '#d9a640', '#3f8a60', '#b3322a', '#2f6f9a', '#d9a640'][i]} />)}
      {/* dressing: rug, pendant lamp, pennants, frames, clock, plant, coat rack, waiting bench */}
      <P g={box} m={m.red} p={[0, 0.012, 0.6]} s={[5.4, 0.02, 2.8]} c={false} /><P g={box} m={m.cream} p={[0, 0.016, 0.6]} s={[5.0, 0.02, 2.4]} c={false} /><P g={box} m={m.red} p={[0, 0.02, 0.6]} s={[4.6, 0.02, 2.0]} c={false} />
      {[-3, -2, -1, 0, 1, 2, 3].map((i) => <P key={'pn' + i} g={box} m={[m.red, m.cream, m.blue][((i % 3) + 3) % 3]} p={[i * 0.45, 2.95 - Math.abs(i) * 0.03, Z0 + 0.12]} s={[0.3, 0.3, 0.02]} r={[0, 0, Math.PI / 4]} c={false} />)}
      {[[-3.4, 2.1], [-3.4, 1.55], [3.4, 2.35]].map(([x, y], i) => <P key={'fr' + i} g={box} m={m.woodD} p={[x * 0.97, y, -2.4 + i * 0.8]} s={[0.04, 0.5, 0.4]} c={false} />)}
      <P g={cyl} m={m.cream} p={[0.2, 2.75, Z0 + 0.12]} s={[0.34, 0.06, 0.34]} r={[Math.PI / 2, 0, 0]} c={false} /><P g={cyl} m={m.brass} p={[0.2, 2.75, Z0 + 0.16]} s={[0.4, 0.03, 0.4]} r={[Math.PI / 2, 0, 0]} c={false} />
      <P g={cyl} m={m.brass} p={[0, 3.1, 0.3]} s={[0.02, 0.6, 0.02]} /><P g={sph} m={m.cream} p={[0, 2.72, 0.3]} s={[0.3, 0.26, 0.3]} c={false} />
      <P g={cyl} m={m.woodD} p={[-3.1, 0.12, -2.7]} s={[0.26, 0.24, 0.26]} /><P g={sph} m={m.green ?? m.leather} p={[-3.1, 0.5, -2.7]} s={[0.4, 0.5, 0.4]} /><P g={sph} m={m.green ?? m.leather} p={[-3.0, 0.8, -2.65]} s={[0.3, 0.35, 0.3]} />
      <P g={cyl} m={m.woodD} p={[3.1, 0.9, -2.8]} s={[0.04, 1.8, 0.04]} /><P g={box} m={m.woodD} p={[3.1, 1.75, -2.8]} s={[0.4, 0.04, 0.04]} />
      <P g={box} m={m.wood} p={[3.0, 0.25, 1.9]} s={[0.4, 0.5, 1.6]} /><P g={box} m={m.leather} p={[3.0, 0.55, 1.9]} s={[0.46, 0.08, 1.7]} />
      {chart && <group position={[-W / 2 + 0.1, 1.7, 0.2]} rotation={[0, Math.PI / 2, 0]}><P g={box} m={m.woodD} p={[0, 0, -0.03]} s={[1.5, 1.1, 0.05]} /><P g={pln} m={signMat(m, chart.text, 1.4, 1.0, '#efe3c4')} s={[1.4, 1.0, 1]} c={false} /></group>}
    </> : <>
      {/* guild hall: arched window, banners, long table */}
      <P g={box} m={m.woodD} p={[0, 1.9, Z0 + 0.08]} s={[1.4, 1.9, 0.08]} c={false} /><P g={pln} m={m.day} p={[0, 1.9, Z0 + 0.14]} s={[1.2, 1.7, 1]} c={false} />
      {[-2.3, 2.3].map((x) => <group key={x}><P g={box} m={m.red} p={[x, 1.9, Z0 + 0.1]} s={[0.8, 1.9, 0.05]} c={false} /><P g={sph} m={m.brass} p={[x, 1.9, Z0 + 0.14]} s={[0.22, 0.22, 0.04]} c={false} /></group>)}
      <P g={box} m={m.red} p={[0, 0.012, 0.8]} s={[2.6, 0.02, 9]} c={false} />
      {[-2.9, 2.9].map((x) => [-2.2, 0.6, 3.4].map((z) => <group key={x + '_' + z}><P g={cyl} m={m.stone} p={[x, 1.7, z]} s={[0.32, 3.4, 0.32]} /><P g={box} m={m.woodD} p={[x, 0.1, z]} s={[0.5, 0.2, 0.5]} /><P g={box} m={m.woodD} p={[x, 3.3, z]} s={[0.5, 0.15, 0.5]} />
        <P g={cyl} m={m.brass} p={[x * 0.84, 1.9, z]} s={[0.03, 0.3, 0.03]} /><P g={sph} m={m.cream} p={[x * 0.84, 2.1, z]} s={[0.09, 0.14, 0.09]} c={false} /></group>))}
      {[-1.2, 1.2].map((x) => <P key={'tp' + x} g={box} m={m.red} p={[x, 1.6, Z0 + 0.12]} s={[0.35, 1.8, 0.03]} c={false} />)}
      <P g={cyl} m={m.brass} p={[0, 3.0, 0.2]} s={[1.0, 0.04, 1.0]} /><P g={cyl} m={m.brass} p={[0, 3.2, 0.2]} s={[0.02, 0.4, 0.02]} />{[0, 1, 2, 3, 4, 5].map((i) => <P key={'ch' + i} g={sph} m={m.cream} p={[0.5 * Math.cos(i * 1.047), 3.0, 0.2 + 0.5 * Math.sin(i * 1.047)]} s={[0.08, 0.14, 0.08]} c={false} />)}
      <P g={box} m={m.wood} p={[0, 0.78, -0.4]} s={[3.2, 0.1, 1.1]} />{[-1.4, 1.4].map((x) => <P key={x} g={box} m={m.woodD} p={[x, 0.37, -0.4]} s={[0.12, 0.74, 0.9]} />)}
    </>}
  </group>;
};

export const BarberView: React.FC<{t: BarberThings; f?: number; cam?: THREE.Vector3; people?: PersonP[]}> = ({t, f = 0, cam, people = []}) => { const m = M(); if (!m) return null; const c = cam ?? new THREE.Vector3(0, 1.5, 10); return (<>
  {t.pole && t.pole.k !== 0 && (() => { const k = t.pole.k ?? 1, H = t.pole.h ?? 1.9; m.tex.offset.y = -(t.pole.spin ?? 0);
    return <group position={t.pole.p} scale={k}>
      <P g={circ} m={m.blob} p={[0, 0.01, 0]} s={[0.3, 0.3, 0.3]} r={[-Math.PI / 2, 0, 0]} c={false} />
      <P g={cyl} m={m.brass} p={[0, 0.1, 0]} s={[0.16, 0.2, 0.16]} /><P g={cyl} m={m.glass} p={[0, 0.2 + (H - 0.4) / 2, 0]} s={[0.1, H - 0.4, 0.1]} />
      <P g={cyl} m={m.brass} p={[0, H - 0.15, 0]} s={[0.15, 0.1, 0.15]} /><P g={sph} m={m.brass} p={[0, H, 0]} s={[0.14, 0.14, 0.14]} />
    </group>; })()}
  {t.staff && <group position={t.staff.p} rotation={[0, 0, -(t.staff.tilt ?? 0)]} scale={t.staff.k ?? 1}>
    <P g={cyl} m={m.wood} p={[0, 0.55, 0]} s={[0.032, 1.1, 0.032]} /><P g={sph} m={m.wood} p={[0, 1.1, 0]} s={[0.05, 0.05, 0.05]} /></group>}
  {t.basin && t.basin.k !== 0 && <group position={t.basin.p} scale={t.basin.k ?? 1}>
    <P g={circ} m={m.blob} p={[0, 0.01, 0]} s={[0.28, 0.28, 0.28]} r={[-Math.PI / 2, 0, 0]} c={false} />
    <P g={bowl} m={m.brassIn} p={[0, 0.2, 0]} s={[0.24, 0.18, 0.24]} /><P g={rim} m={m.brass} p={[0, 0.2, 0]} r={[Math.PI / 2, 0, 0]} />
    {(t.basin.fill ?? 0) > 0.01 && <mesh geometry={circ} material={m.blood} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.2 - 0.17 * (1 - (t.basin.fill ?? 0)) + 0.002, 0]} scale={0.24 * Math.sqrt(1 - Math.pow(1 - 0.9 * (t.basin.fill ?? 0) - 0.1, 2) + 1e-3)} />}
  </group>}
  {t.room && <Room kind={t.room} m={m} chart={t.chart} />}
  {t.chair && <Chair m={m} p={t.chair.p} ry={t.chair.ry} />}
  {t.chairs?.map((p, i) => <Chair key={'c' + i} m={m} p={p} />)}
  {t.items?.map((it, i) => <ItemView key={i} it={it} f={f} cam={c} people={people} m={m} />)}
</>); };
export const barberSolids = (t: BarberThings): [number, number, number, number, number, number, string][] => t.pole ? [[t.pole.p[0] - 0.1, t.pole.p[0] + 0.1, 0, 1.9, t.pole.p[2] - 0.1, t.pole.p[2] + 0.1, 'barber pole']] : [];
