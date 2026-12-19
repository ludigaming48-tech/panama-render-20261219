// ENGINE kit "micro" (video 6, oven microwave): six open-front interiors (radar lab, spool mill, magnetron factory, patent office, restaurant kitchen,
// 1960s home kitchen / modern kitchen), a radar test stand that throws visible waves, the first Radarange (1.8 m, water pipes, dolly) and a 1967 counter oven,
// plus small props that act out the story (melting chocolate bar, popping corn, kettle + egg that bursts, rice bowl, magnetron tubes).
// Flat toon materials like the other kits; every prop is a pure function of the story's stage (state in, picture out).
import React from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import {drawSign, drawWood, drawBrick, drawTiles, drawDay, drawDial, drawClock, drawChalk, drawBurlap} from '../../look/draw';
import {charPts} from '../../camera/camera';
import type {PersonP} from '../../chars/rig';
import {ROOM_C, ROOM_W, ROOM_Z0, ROOM_Z1, ROOM_H, type MicroThings, type MItem, type RoomKind, type V3} from './microGeom';
export {microSolids} from './microGeom';

const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const tx = (t: THREE.Texture, rx: number, ry: number) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; };
const cyl = new THREE.CylinderGeometry(1, 1, 1, 20), sph = new THREE.SphereGeometry(1, 14, 10), circ = new THREE.CircleGeometry(1, 24), box = new THREE.BoxGeometry(1, 1, 1), pln = new THREE.PlaneGeometry(1, 1);
const tor = new THREE.TorusGeometry(1, 0.07, 8, 40), cone4 = new THREE.ConeGeometry(1, 1, 4), bowl = new THREE.SphereGeometry(1, 18, 9, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
type MP = {g: THREE.BufferGeometry; m: any; p?: V3; s?: V3; r?: V3; c?: boolean};
const P = ({g, m, p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0], c = true}: MP) => <mesh geometry={g} material={m} position={p} scale={s} rotation={r} castShadow={c} />;
const S3 = (v: number): V3 => [v, v, v];
let _M: any = null;
const signMat = (m: any, text: string[], w: number, h: number, bg?: string, fg?: string) => { const key = text.join('|') + bg + fg; let r = m.tc.get(key);
  if (!r) { r = new THREE.MeshBasicMaterial({map: drawSign(text, {w: 512, h: Math.round(512 * h / w), bg, fg}), side: THREE.DoubleSide}); m.tc.set(key, r); } return r; };
const M = () => { if (_M || typeof document === 'undefined') return _M; const T = lookToon, B = (color: string, o: any = {}) => new THREE.MeshBasicMaterial({color, ...o}); _M = {
  tc: new Map<string, THREE.Material>(),
  blob: B('#000', {transparent: true, opacity: 0.3, depthWrite: false}),
  white: T({color: '#fbf6ec', emissive: '#2a2a28'}), cream: T({color: '#ece3cb'}), dark: T({color: '#33302f'}), steel: T({color: '#dfe6ee', emissive: '#1b2430'}, 1.1), steelD: T({color: '#8b97a3'}),
  copper: T({color: '#cf7a3c', emissive: '#3a1a08'}, 1.2), brass: T({color: '#d9a640', emissive: '#3a2a08'}, 1.2), red: T({color: '#b3322a'}), blue: T({color: '#2f6f9a'}), green: T({color: '#3f8a60'}),
  wood: T({color: '#9a6a3a'}), woodD: T({color: '#6b4a2c'}), choc: T({color: '#2a130c'}, 0.8), chocW: T({color: '#8a2420'}), foil: T({color: '#cfd3d8'}, 1.2), yolk: B('#f2b81e'), shell: T({color: '#f4efe6'}),
  corn: T({color: '#fdf6e0', emissive: '#4a4638'}), cornY: T({color: '#e8b83a'}), glass: B('#bcd6e2'), inner: B('#e9dcc0'), innerD: B('#c9bb9e'), pane: B('#aacbd8', {transparent: true, opacity: 0.28, depthWrite: false}), glow: B('#ffe9a0'), screen: B('#47e08a'), water: B('#6cc8ff'), black: B('#16141a'),
  day: new THREE.MeshBasicMaterial({map: drawDay()}), dial: new THREE.MeshBasicMaterial({map: drawDial()}), clock: new THREE.MeshBasicMaterial({map: drawClock()}), chalk: new THREE.MeshBasicMaterial({map: drawChalk()}),
  labFloor: T({color: '#b3a893'}), labWall: T({color: '#6c9aa0'}), labWallD: T({color: '#4f7a80'}),
  millWall: T({map: tx(drawWood('#8a6038', {vertical: true, planks: 10, seed: 5}), 4, 1.5)}), millFloor: T({map: tx(drawWood('#6d4a2a', {planks: 8, seed: 9}), 3, 4)}),
  facWall: T({map: tx(drawBrick('#a8472b', '#cdbb98'), 6, 3.4)}), facFloor: T({color: '#9b8e7c'}), yellow: T({color: '#e8b923'}),
  offWall: T({color: '#3f6b54'}), offWain: T({map: tx(drawWood('#5a3a22', {vertical: true, planks: 12, seed: 2}), 6, 1)}), offFloor: T({map: tx(drawWood('#7a5230', {planks: 6, seed: 7}), 3, 4)}),
  tileWall: T({map: tx(drawTiles(), 7, 3.4)}), tileFloor: T({map: tx(drawTiles(), 7, 13.2)}), homeWall: T({color: '#bfe3cf'}), homeDado: T({color: '#e7d98f'}), modWall: T({color: '#f0efe9'}), modFloor: T({map: tx(drawWood('#b98a55', {planks: 7, seed: 12}), 3, 4)}),
  mint: T({color: '#9fd3b6'}), pastel: T({color: '#f1d87a'}), ceil: T({color: '#e9e3d4', side: THREE.DoubleSide}), ceilD: T({color: '#5a3f2a', side: THREE.DoubleSide}),
  burlap: T({map: drawBurlap()}), thread: ['#c8432a', '#2f6f9a', '#e8b923', '#3f8a60', '#8a5aa8', '#f4ead6'].map((c) => T({color: c})),
}; return _M; };

// ---------- radar test stand with visible waves ----------
const Radar: React.FC<{t: NonNullable<MicroThings['radar']>; f: number; m: any}> = ({t, f, m}) => { const on = t.on ?? 0, k = t.k ?? 1;
  return <group position={t.p} rotation={[0, t.ry ?? 0, 0]} scale={k}>
    <P g={circ} m={m.blob} p={[0, 0.01, 0]} s={[0.7, 0.5, 1]} r={[-Math.PI / 2, 0, 0]} c={false} />
    <P g={box} m={m.steelD} p={[0, 0.55, 0]} s={[0.9, 1.1, 0.6]} /><P g={box} m={m.dark} p={[0, 0.55, 0.31]} s={[0.78, 0.9, 0.03]} />
    {[[-0.24, 0.9], [0, 0.9], [0.24, 0.9], [-0.24, 0.62], [0.24, 0.62]].map(([x, y], i) => <P key={i} g={circ} m={m.dial} p={[x, y, 0.33]} s={[0.085, 0.085, 1]} c={false} />)}
    <P g={box} m={m.screen} p={[0, 0.58, 0.33]} s={[0.26, 0.17, 0.01]} c={false} />
    {[0, 1, 2].map((i) => <P key={'sw' + i} g={cyl} m={m.steel} p={[-0.24 + i * 0.24, 0.3, 0.34]} s={[0.014, 0.07, 0.014]} r={[Math.PI / 2, 0, 0]} />)}
    <P g={cyl} m={m.copper} p={[0, 1.24, 0]} s={[0.1, 0.26, 0.1]} />{[0, 1, 2, 3, 4].map((i) => <P key={'fin' + i} g={cyl} m={m.copper} p={[0, 1.14 + i * 0.055, 0]} s={[0.15, 0.012, 0.15]} />)}
    <P g={cone4} m={m.brass} p={[0, 1.3, 0.2]} s={[0.15, 0.3, 0.15]} r={[Math.PI / 2, Math.PI / 4, 0]} />
    <P g={sph} m={m.glow} p={[0, 1.24, 0]} s={S3(0.045 + 0.03 * on)} c={false} />
    <P g={box} m={m.steel} p={[-0.3, 1.2, -0.1]} s={[0.04, 0.6, 0.04]} /><group position={[-0.3, 1.5, -0.1]} rotation={[0, f * 0.09 * (0.3 + on), 0]}><P g={bowl} m={m.steel} p={[0, 0, 0.04]} s={[0.22, 0.1, 0.22]} r={[-Math.PI / 2, 0, 0]} c={false} /></group>
    {on > 0.02 && [0, 1, 2, 3].map((i) => { const u = ((f * 0.028) + i / 4) % 1, r = 0.12 + 0.9 * u; return <mesh key={'w' + i} geometry={tor} position={[0, 1.3, 0.38 + 2.6 * u]} scale={[r, r, 1]}><meshBasicMaterial color="#8af4ff" transparent opacity={(1 - u) * on * 0.5} depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>; })}
  </group>; };

// ---------- ovens ----------
const Oven: React.FC<{t: NonNullable<MicroThings['oven']>; f: number; m: any}> = ({t, f, m}) => { const k = t.k ?? 1, door = t.door ?? 0, glow = t.glow ?? 0, big = t.kind === 'big', yb = t.cart ? 0.2 : 0, fl = 0.8 + 0.2 * Math.sin(f * 1.7);
  if (big) return <group position={t.p} rotation={[0, t.ry ?? 0, 0]} scale={k}>
    <P g={circ} m={m.blob} p={[0, 0.01, 0]} s={[0.8, 0.6, 1]} r={[-Math.PI / 2, 0, 0]} c={false} />
    {t.cart && <group>
      <P g={box} m={m.wood} p={[0, 0.17, 0]} s={[1.0, 0.07, 0.85]} />{[[-0.42, -0.34], [0.42, -0.34], [-0.42, 0.34], [0.42, 0.34]].map(([x, z], i) => <P key={i} g={cyl} m={m.dark} p={[x, 0.09, z]} s={[0.09, 0.07, 0.09]} r={[0, 0, Math.PI / 2]} />)}
      <P g={cyl} m={m.steel} p={[-0.42, 0.62, -0.46]} s={[0.02, 0.9, 0.02]} /><P g={cyl} m={m.steel} p={[0.42, 0.62, -0.46]} s={[0.02, 0.9, 0.02]} /><P g={box} m={m.steel} p={[0, 1.08, -0.46]} s={[0.9, 0.03, 0.04]} /></group>}
    <group position={[0, yb, 0]}>
      <P g={box} m={m.dark} p={[0, 0.06, 0]} s={[0.8, 0.12, 0.64]} /><P g={box} m={m.cream} p={[0, 0.895, 0]} s={[0.85, 1.55, 0.7]} /><P g={box} m={m.steelD} p={[0, 1.7, 0]} s={[0.9, 0.07, 0.75]} />
      <P g={box} m={m.dark} p={[0, 1.52, 0.36]} s={[0.78, 0.3, 0.03]} />{[-0.25, 0, 0.25].map((x, i) => <P key={i} g={circ} m={m.dial} p={[x, 1.52, 0.38]} s={[0.1, 0.1, 1]} c={false} />)}<P g={sph} m={m.red} p={[0.33, 1.6, 0.38]} s={S3(0.025)} c={false} />
      <P g={box} m={m.black} p={[0, 0.82, 0.355]} s={[0.66, 0.9, 0.02]} c={false} />
      <group position={[-0.36, 0.82, 0.36]} rotation={[0, door * 1.9, 0]}>
        <P g={box} m={m.cream} p={[0.36, 0, 0.02]} s={[0.72, 0.9, 0.05]} /><P g={box} m={glow > 0.05 ? m.glow : m.glass} p={[0.36, 0.1, 0.05]} s={[0.5, 0.5 * (glow > 0.05 ? fl : 1) * 0.6 + 0.2, 0.01]} c={false} /><P g={box} m={m.steel} p={[0.66, 0, 0.07]} s={[0.025, 0.4, 0.03]} />
        <P g={pln} m={signMat(m, ['RADARANGE'], 0.5, 0.12, '#2f5a46', '#f4ead6')} p={[0.36, -0.33, 0.05]} s={[0.5, 0.12, 1]} c={false} /></group>
      <P g={cyl} m={m.copper} p={[0.47, 0.95, 0.1]} s={[0.024, 1.6, 0.024]} /><P g={cyl} m={m.copper} p={[0.04, 1.78, 0.1]} s={[0.024, 0.86, 0.024]} r={[0, 0, Math.PI / 2]} /><P g={cyl} m={m.copper} p={[-0.4, 1.76, 0.1]} s={[0.024, 0.1, 0.024]} />
      <P g={box} m={m.steelD} p={[0.62, 0.25, 0.1]} s={[0.2, 0.3, 0.3]} /><P g={cyl} m={m.copper} p={[0.5, 0.2, 0.1]} s={[0.022, 0.16, 0.022]} r={[0, 0, Math.PI / 2]} />
      {(t.water ?? 0) > 0.02 && [0, 1, 2, 3, 4, 5].map((i) => { const u = ((f * 0.025) + i / 6) % 1; return <P key={'d' + i} g={sph} m={m.water} p={[0.47, 0.25 + 1.5 * u, 0.13]} s={S3(0.03)} c={false} />; })}
    </group></group>;
  const inside = t.inside ?? 'none', lit = glow > 0.05, mel = t.melt ?? 0;
  // counter oven: a hollow cabinet (cavity x -0.30..0.12, y 0.06..0.34) seen through a see-through door pane; the control strip is on the right
  return <group position={t.p} rotation={[0, t.ry ?? 0, 0]} scale={k}>
    <P g={circ} m={m.blob} p={[0, 0.01, 0]} s={[0.4, 0.3, 1]} r={[-Math.PI / 2, 0, 0]} c={false} />
    <P g={box} m={m.woodD} p={[0, 0.02, 0]} s={[0.62, 0.04, 0.42]} /><P g={box} m={m.woodD} p={[0, 0.37, 0]} s={[0.62, 0.04, 0.42]} />
    <P g={box} m={m.woodD} p={[-0.3, 0.2, 0]} s={[0.02, 0.32, 0.42]} /><P g={box} m={m.woodD} p={[0, 0.2, -0.2]} s={[0.62, 0.32, 0.02]} />
    <P g={box} m={m.woodD} p={[0.215, 0.2, 0]} s={[0.19, 0.32, 0.42]} />
    <P g={box} m={lit ? m.glow : m.inner} p={[-0.09, 0.2, 0.213]} s={[0.4, 0.3, 0.004]} c={false} /><P g={box} m={lit ? m.glow : m.innerD} p={[-0.09, 0.062, 0.215]} s={[0.4, 0.05, 0.004]} c={false} />
    <P g={box} m={m.steel} p={[0, 0.375, 0.2]} s={[0.62, 0.05, 0.03]} /><P g={box} m={m.steel} p={[0, 0.03, 0.2]} s={[0.62, 0.05, 0.03]} />
    <P g={box} m={m.steel} p={[0.215, 0.2, 0.215]} s={[0.19, 0.32, 0.01]} /><P g={box} m={m.steel} p={[-0.3, 0.2, 0.215]} s={[0.02, 0.32, 0.01]} />
    <P g={circ} m={m.dial} p={[0.235, 0.29, 0.222]} s={[0.05, 0.05, 1]} c={false} /><P g={circ} m={m.dial} p={[0.235, 0.17, 0.222]} s={[0.035, 0.035, 1]} c={false} /><P g={box} m={m.red} p={[0.235, 0.08, 0.222]} s={[0.07, 0.02, 0.006]} c={false} />
    <P g={circ} m={m.steelD} p={[-0.09, 0.075, 0.218]} s={[0.15, 0.02, 1]} c={false} />
    {inside === 'rice' && <group position={[-0.09, 0.075, 0.222]} scale={[1, 1, 0.3]}><P g={bowl} m={m.white} p={[0, 0.05, 0]} s={[0.1, 0.07, 0.1]} /><P g={sph} m={m.corn} p={[0, 0.09, 0]} s={[0.085, 0.045, 0.085]} c={false} /></group>}
    {inside === 'choc' && <group position={[-0.09, 0.083, 0.222]} scale={[1, 1, 0.35]}>
      <P g={circ} m={m.choc} p={[0, -0.002, 0]} s={[0.05 + 0.14 * mel, 0.05 + 0.14 * mel, 1]} r={[-Math.PI / 2, 0, 0]} c={false} />
      <group scale={[1 + 0.35 * mel, 1 - 0.6 * mel, 1 + 0.3 * mel]} position={[0, 0.03 * (1 - mel), 0]}><P g={box} m={m.choc} s={[0.17, 0.056, 0.08]} /><P g={box} m={m.chocW} p={[-0.075, 0, 0]} s={[0.05, 0.062, 0.086]} /><P g={box} m={m.foil} p={[-0.047, 0, 0]} s={[0.008, 0.064, 0.088]} />
        {[0.0, 0.035, 0.07].map((x) => <P key={x} g={box} m={m.dark} p={[x, 0, 0.0]} s={[0.004, 0.058, 0.082]} c={false} />)}</group></group>}
    <group position={[-0.3, 0.2, 0.228]} rotation={[0, -door * 1.9, 0]}>
      <P g={box} m={m.pane} p={[0.21, 0, 0]} s={[0.4, 0.3, 0.008]} c={false} /><P g={box} m={m.steel} p={[0.21, 0.155, 0]} s={[0.42, 0.016, 0.02]} /><P g={box} m={m.steel} p={[0.21, -0.155, 0]} s={[0.42, 0.016, 0.02]} /><P g={box} m={m.steel} p={[0.41, 0, 0]} s={[0.016, 0.3, 0.02]} />
      <P g={box} m={m.steel} p={[0.01, 0, 0]} s={[0.016, 0.3, 0.02]} /><P g={cyl} m={m.dark} p={[0.37, 0, 0.03]} s={[0.012, 0.12, 0.012]} /></group>
  </group>; };

// ---------- story props ----------
const ItemView: React.FC<{it: MItem; f: number; cam: THREE.Vector3; people: PersonP[]; m: any}> = ({it, f, cam, people, m}) => {
  let p: V3 = it.p ?? [0, 0, 0];
  if (it.hold) { const who = people.find((q) => q.who === it.hold!.who); if (!who) return null; const q = charPts(who, f, cam, null), yw = Math.atan2(cam.x - who.p[0], cam.z - who.p[2]);
    if (it.hold.h === 'P') p = [q.hips.x + 0.15 * Math.cos(yw) + 0.12 * Math.sin(yw), q.hips.y + 0.0, q.hips.z - 0.15 * Math.sin(yw) + 0.12 * Math.cos(yw)];   // the jacket pocket: beside the hip, a little toward the camera
    else { const h = it.hold.h === 'L' ? q.handL : q.handR; p = [h.x, h.y, h.z]; } }
  const s = it.s ?? 1, rz = it.rz ?? 0, face = Math.atan2(cam.x - p[0], cam.z - p[2]) + (it.ry ?? 0), t = it.t ?? 0;
  switch (it.k) {
    case 'choc': { const mt = cl(t), bot = -0.085 * (1 - 0.5 * mt); return <group position={p} rotation={[0, face, rz]} scale={1.5 * s}>
      {!it.hold && it.pud !== 0 && mt > 0.05 && <P g={circ} m={m.choc} p={[0, bot - 0.004, 0]} s={[0.05 + 0.2 * mt, 0.05 + 0.2 * mt, 1]} r={[-Math.PI / 2, 0, 0]} c={false} />}
      <group scale={[1 + 0.3 * mt, 1 - 0.5 * mt, 1 + 0.2 * mt]}>
        <P g={box} m={m.choc} s={[0.11, 0.17, 0.03]} />
        {[-0.01, -0.04, -0.07].map((y) => <P key={y} g={box} m={m.dark} p={[0, y, 0.0]} s={[0.112, 0.004, 0.032]} c={false} />)}
        <P g={box} m={m.chocW} p={[0, 0.055, 0]} s={[0.118, 0.075, 0.036]} /><P g={box} m={m.foil} p={[0, 0.014, 0]} s={[0.12, 0.012, 0.038]} />
      </group>
      {mt > 0.1 && [[-0.04, 0.5], [0.0, 0.8], [0.04, 0.4]].map(([x, d], i) => { const len = 0.02 + mt * d * 0.12; return <P key={i} g={cyl} m={m.choc} p={[x, bot - len / 2, 0]} s={[0.011, len, 0.011]} c={false} />; })}
    </group>; }
    case 'corn': { const n = 20, dish: V3 = [0, 0, 0]; void dish; return <group position={p} rotation={[0, it.ry ?? 0, 0]} scale={1.3 * s}>
      <P g={bowl} m={m.steel} p={[0, 0.07, 0]} s={[0.15, 0.07, 0.15]} />
      {Array.from({length: n}, (_, i) => { const ti = 0.25 + 0.09 * i + 0.05 * hash(i), a = hash(i + 9) * 6.28, rr = 0.04 * hash(i + 3), tau = t - ti;
        if (t < 0 || tau < 0) return <P key={i} g={sph} m={m.cornY} p={[Math.cos(a) * rr + (t > -1.2 ? 0.006 * Math.sin(f * 3 + i) : 0), 0.085, Math.sin(a) * rr]} s={[0.014, 0.018, 0.014]} c={false} />;
        const ang = hash(i + 21) * 6.28, v = 0.35 + 0.35 * hash(i + 5), vy = 2.3 + 1.5 * hash(i + 7), y = 0.1 + vy * tau - 4.9 * tau * tau, land = y < 0.012, ty = cl(tau / 0.45), rx = Math.cos(ang) * (0.14 + 0.5 * hash(i + 2));
        const x = land ? rx : Math.cos(ang) * v * tau * 1.1, z = land ? Math.sin(ang) * (0.14 + 0.5 * hash(i + 4)) : Math.sin(ang) * v * tau * 1.1;
        return <group key={i} position={[x, land ? 0.02 : y, z]} scale={0.9 + 1.0 * Math.min(1, tau * 6)}><P g={sph} m={m.corn} s={[0.05, 0.042, 0.045]} /><P g={sph} m={m.corn} p={[0.03, 0.012, 0.012]} s={[0.035, 0.035, 0.035]} /><P g={sph} m={m.cornY} p={[-0.012, -0.012, 0.02]} s={[0.02, 0.02, 0.02]} /></group>; void ty; })}
    </group>; }
    case 'kettle': return <group position={p} rotation={[0, it.ry ?? 0, rz]} scale={1.5 * s}>
      <P g={cyl} m={m.red} p={[0, 0.12, 0]} s={[0.15, 0.12, 0.15]} /><P g={cyl} m={m.dark} p={[0, 0.235, 0]} s={[0.12, 0.012, 0.12]} c={false} />
      <P g={tor} m={m.steelD} p={[0, 0.24, 0]} s={[0.15, 0.15, 0.15]} r={[Math.PI / 2, 0, 0]} /><P g={tor} m={m.dark} p={[0, 0.3, 0]} s={[0.1, 0.1, 0.1]} r={[0, 0, 0]} />
      <P g={cyl} m={m.red} p={[0.17, 0.2, 0]} s={[0.02, 0.1, 0.03]} r={[0, 0, -0.9]} /><P g={circ} m={m.black} p={[-0.151, 0.14, 0]} s={[0.045, 0.045, 1]} r={[0, -Math.PI / 2, 0]} c={false} /></group>;
    case 'egg': { const b = it.boom; const sh = (it.t ?? 0) * 0.012 * Math.sin(f * 2.3);
      if (b === undefined || b < 0) return <group position={[p[0] + sh, p[1], p[2]]} rotation={[0, it.ry ?? 0, rz + (it.t ?? 0) * 0.25 * Math.sin(f * 1.9)]} scale={2.1 * s}><P g={sph} m={m.shell} s={[0.045, 0.06, 0.045]} /></group>;
      return <group position={p} rotation={[0, it.ry ?? 0, 0]} scale={s}>
        <P g={sph} m={m.white} p={[0, 0.12 + 0.5 * b, 0]} s={S3(Math.max(0.01, 0.16 * (1 - b * 2.2)))} c={false} />
        {Array.from({length: 9}, (_, i) => { const a = (i / 9) * 6.28 + 0.5, sp = 0.5 + hash(i) * 0.7, y = 0.18 + (1.3 + hash(i + 4)) * b - 3.2 * b * b;
          return <group key={i} position={[Math.cos(a) * 0.35 * sp * b * 2, Math.max(0.02, y), 0.25 + Math.abs(Math.sin(a)) * 0.9 * sp * b * 2.4]} rotation={[b * 8 * sp, b * 6, 0]}>
            {i % 3 === 0 ? <P g={box} m={m.shell} s={[0.045, 0.012, 0.035]} c={false} /> : <P g={sph} m={m.yolk} s={[0.03 + 0.025 * hash(i + 2), 0.03, 0.03]} c={false} />}</group>; })}
      </group>; }
    case 'bowl': return <group position={p} rotation={[0, it.ry ?? 0, rz]} scale={1.5 * s}><P g={bowl} m={m.white} p={[0, 0.07, 0]} s={[0.11, 0.07, 0.11]} /><P g={sph} m={m.corn} p={[0, 0.075, 0]} s={[0.095, 0.05, 0.095]} c={false} />
      {t > 0.05 && [0, 1, 2].map((i) => { const u = (f * 0.03 + i / 3) % 1; return <P key={i} g={sph} m={m.white} p={[0.03 * Math.sin(u * 9 + i), 0.12 + 0.2 * u, 0.02 * i - 0.02]} s={S3(0.02 + 0.03 * u)} c={false} />; })}</group>;
    case 'mag': return <group position={p} rotation={[0, it.ry ?? 0, rz]} scale={1.6 * s}><P g={cyl} m={m.copper} p={[0, 0.045, 0]} s={[0.05, 0.045, 0.05]} />{[0, 1, 2, 3].map((i) => <P key={i} g={cyl} m={m.copper} p={[0, 0.02 + i * 0.022, 0]} s={[0.075, 0.006, 0.075]} />)}
      <P g={cyl} m={m.steel} p={[0, 0.12, 0]} s={[0.012, 0.04, 0.012]} /><P g={box} m={m.steelD} p={[0.07, 0.05, 0]} s={[0.03, 0.06, 0.05]} /><P g={box} m={m.steelD} p={[-0.07, 0.05, 0]} s={[0.03, 0.06, 0.05]} /></group>;
    case 'stool': return <group position={p} rotation={[0, it.ry ?? 0, 0]} scale={s}><P g={cyl} m={m.wood} p={[0, -0.03, 0]} s={[0.3, 0.05, 0.3]} />{[0, 1, 2, 3].map((i) => <P key={i} g={cyl} m={m.woodD} p={[0.2 * Math.cos(i * 1.57 + 0.78), -0.5 * p[1] - 0.05, 0.2 * Math.sin(i * 1.57 + 0.78)]} s={[0.025, p[1] - 0.05, 0.025]} />)}</group>;
    case 'steam': return <group position={p} scale={s}>{[0, 1, 2, 3].map((i) => { const u = (t * 0.7 + f * 0.02 + i / 4) % 1; return <P key={i} g={sph} m={m.white} p={[0.04 * Math.sin(u * 7 + i * 2), 0.05 + 0.4 * u, 0.04 * Math.cos(u * 6 + i)]} s={S3((0.03 + 0.07 * u) * (1 - u * 0.6))} c={false} />; })}</group>;
  }
  return null; };

// ---------- rooms ----------
const Room: React.FC<{kind: RoomKind; f: number; spin: number; belt?: MicroThings['belt']; m: any}> = ({kind, spin, belt, m}) => {
  const [cx, cz] = ROOM_C, W = ROOM_W, Z0 = ROOM_Z0, Z1 = ROOM_Z1, H = ROOM_H, zc = (Z0 + Z1) / 2, D = Z1 - Z0;
  const kit = kind === 'kitchen' || kind === 'home' || kind === 'modern';
  const wall = { lab: m.labWall, mill: m.millWall, factory: m.facWall, office: m.offWall, kitchen: m.tileWall, home: m.homeWall, modern: m.modWall }[kind], floor = { lab: m.labFloor, mill: m.millFloor, factory: m.facFloor, office: m.offFloor, kitchen: m.tileFloor, home: m.tileFloor, modern: m.modFloor }[kind];
  return <group position={[cx, 0, cz]}>
    <mesh geometry={pln} material={floor} position={[0, 0, zc]} scale={[W, D, 1]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />
    <P g={box} m={wall} p={[0, H / 2, Z0]} s={[W, H, 0.12]} c={false} /><P g={box} m={wall} p={[-W / 2, H / 2, zc]} s={[0.12, H, D]} c={false} /><P g={box} m={wall} p={[W / 2, H / 2, zc]} s={[0.12, H, D]} c={false} />
    <P g={box} m={kind === 'mill' || kind === 'office' ? m.ceilD : m.ceil} p={[0, H, zc]} s={[W, 0.1, D]} c={false} /><P g={box} m={m.woodD} p={[0, 0.07, Z0 + 0.1]} s={[W, 0.14, 0.1]} c={false} />
    {kind === 'lab' && <>
      <P g={box} m={m.labWallD} p={[0, 0.55, Z0 + 0.08]} s={[W, 1.1, 0.06]} c={false} />
      <P g={box} m={m.woodD} p={[-1.4, 0.45, Z0 + 0.5]} s={[4.4, 0.9, 0.8]} /><P g={box} m={m.steelD} p={[-1.4, 0.93, Z0 + 0.5]} s={[4.5, 0.05, 0.9]} />
      {[0, 1, 2, 3].map((i) => <group key={i} position={[-3.0 + i * 0.95, 1.2, Z0 + 0.45]}><P g={box} m={m.dark} s={[0.6, 0.45, 0.4]} /><P g={box} m={i % 2 ? m.screen : m.glass} p={[-0.1, 0.05, 0.21]} s={[0.26, 0.2, 0.01]} c={false} /><P g={circ} m={m.dial} p={[0.17, 0.0, 0.21]} s={[0.07, 0.07, 1]} c={false} /></group>)}
      <P g={box} m={m.woodD} p={[-W / 2 + 0.1, 1.75, 0.4]} s={[0.04, 1.2, 1.9]} c={false} /><P g={pln} m={signMat(m, ['RADAR LAB', 'UJI 1945'], 1.7, 1.0, '#2d4036', '#f4ead6')} p={[-W / 2 + 0.13, 1.75, 0.4]} s={[1.7, 1.0, 1]} r={[0, Math.PI / 2, 0]} c={false} />
      <P g={box} m={m.woodD} p={[W / 2 - 0.08, 1.9, -0.8]} s={[0.08, 1.2, 1.5]} c={false} /><P g={pln} m={m.day} p={[W / 2 - 0.13, 1.9, -0.8]} s={[1.3, 1.0, 1]} r={[0, -Math.PI / 2, 0]} c={false} />
      <P g={circ} m={m.clock} p={[1.7, 2.6, Z0 + 0.15]} s={[0.3, 0.3, 1]} c={false} />
      {[-1.5, 1.5].map((x) => <group key={x}><P g={cyl} m={m.dark} p={[x, 3.05, 0.2]} s={[0.012, 0.7, 0.012]} /><P g={bowl} m={m.steelD} p={[x, 2.72, 0.2]} s={[0.22, 0.12, 0.22]} r={[Math.PI, 0, 0]} /></group>)}
    </>}
    {kind === 'mill' && <>
      {[0, 1, 2].map((r) => <group key={r}><P g={box} m={m.woodD} p={[0, 0.7 + r * 0.8, Z0 + 0.3]} s={[W - 0.4, 0.06, 0.5]} />{Array.from({length: 17}, (_, i) => <P key={i} g={cyl} m={m.thread[(i + r * 2) % 6]} p={[-3.0 + i * 0.37, 0.88 + r * 0.8, Z0 + 0.3]} s={[0.11, 0.12, 0.11]} />)}</group>)}
      <P g={box} m={m.woodD} p={[0.4, 0.55, 0.9]} s={[3.2, 0.5, 0.8]} />{Array.from({length: 8}, (_, i) => <group key={i} position={[-0.9 + i * 0.4, 0.9, 0.9]}><P g={cyl} m={m.steel} p={[0, 0.1, 0]} s={[0.01, 0.5, 0.01]} /><group rotation={[0, spin * 4 + i, 0]}><P g={cyl} m={m.thread[i % 6]} p={[0, 0.02, 0]} s={[0.07, 0.12, 0.07]} /></group></group>)}
      <P g={cyl} m={m.steelD} p={[0, 3.05, 0.5]} s={[0.05, 6.6, 0.05]} r={[0, 0, Math.PI / 2]} />{[-2, 1.5].map((x) => <group key={x} position={[x, 3.05, 0.5]} rotation={[0, 0, spin * 3]}><P g={cyl} m={m.dark} s={[0.4, 0.06, 0.4]} r={[Math.PI / 2, 0, 0]} /><P g={box} m={m.dark} p={[0.4, 0, 0]} s={[0.8, 0.02, 0.03]} /></group>)}
      <P g={box} m={m.day} p={[W / 2 - 0.1, 1.8, -1.0]} s={[0.04, 1.1, 1.5]} c={false} /><P g={pln} m={m.day} p={[W / 2 - 0.14, 1.8, -1.0]} s={[1.4, 1.0, 1]} r={[0, -Math.PI / 2, 0]} c={false} />
    </>}
    {kind === 'factory' && <>
      <P g={pln} m={m.day} p={[0, 2.1, Z0 + 0.1]} s={[4.2, 1.5, 1]} c={false} /><P g={box} m={m.dark} p={[0, 2.1, Z0 + 0.07]} s={[4.4, 1.7, 0.05]} c={false} />
      {[-1.4, 1.4].map((x) => <P key={x} g={box} m={m.yellow} p={[x, 0.012, 1.4]} s={[0.12, 0.02, 9]} c={false} />)}
      {[1.6].map((z, i) => <group key={i}><P g={box} m={m.wood} p={[0, 0.8, z]} s={[6.0, 0.08, 0.9]} />{[-2.8, 0, 2.8].map((x) => <P key={x} g={box} m={m.woodD} p={[x, 0.4, z]} s={[0.1, 0.8, 0.8]} />)}</group>)}
      {[-2.2, 0, 2.2].map((x) => <P key={x} g={box} m={m.glow} p={[x, 3.2, 2.5]} s={[1.4, 0.06, 0.3]} c={false} />)}
      <P g={pln} m={signMat(m, ['VICTORY', 'RADAR'], 1.6, 0.9, '#2f5a46', '#f4ead6')} p={[2.4, 2.2, Z0 + 0.14]} s={[1.6, 0.9, 1]} c={false} />
      {belt && Array.from({length: 7}, (_, i) => { const u = (belt.phase + i / 7) % 1; return <group key={i} position={[-2.9 + u * 5.8, 0.9, belt.z]} scale={1.8}><P g={box} m={m.steelD} p={[0, -0.04, 0]} s={[0.22, 0.02, 0.25]} /><P g={cyl} m={m.copper} p={[0, 0.04, 0]} s={[0.07, 0.07, 0.07]} />{[0, 1, 2].map((q) => <P key={q} g={cyl} m={m.copper} p={[0, 0.0 + q * 0.03, 0]} s={[0.1, 0.008, 0.1]} />)}</group>; })}
    </>}
    {kind === 'office' && <>
      <P g={box} m={m.offWain} p={[0, 0.6, Z0 + 0.08]} s={[W, 1.2, 0.06]} c={false} />
      <P g={box} m={m.woodD} p={[0, 0.45, -1.4]} s={[2.4, 0.9, 1.1]} /><P g={box} m={m.wood} p={[0, 0.93, -1.4]} s={[2.5, 0.06, 1.2]} /><P g={box} m={m.green} p={[0, 0.97, -1.3]} s={[0.9, 0.02, 0.6]} c={false} />
      <P g={cyl} m={m.brass} p={[-0.9, 1.1, -1.5]} s={[0.025, 0.3, 0.025]} /><P g={bowl} m={m.green} p={[-0.9, 1.38, -1.5]} s={[0.17, 0.1, 0.17]} r={[Math.PI, 0, 0]} />
      <P g={box} m={m.woodD} p={[-1.9, 1.85, Z0 + 0.1]} s={[1.4, 1.5, 0.08]} c={false} /><P g={pln} m={m.day} p={[-1.9, 1.85, Z0 + 0.15]} s={[1.2, 1.3, 1]} c={false} />
      {[0, 1, 2].map((i) => <P key={i} g={box} m={m.steelD} p={[2.9, 0.65, -2.2 + i * 0.75]} s={[0.5, 1.3, 0.65]} />)}
      {[0, 1, 2].map((i) => <P key={'fr' + i} g={box} m={m.cream} p={[0.4 + i * 0.9, 2.0, Z0 + 0.14]} s={[0.6, 0.8, 0.03]} c={false} />)}
      <P g={box} m={m.red} p={[2.0, 2.4, Z0 + 0.12]} s={[1.0, 0.6, 0.03]} c={false} /><P g={circ} m={m.clock} p={[-0.1, 2.9, Z0 + 0.14]} s={[0.28, 0.28, 1]} c={false} />
    </>}
    {kit && <>
      <P g={box} m={kind === 'kitchen' ? m.steelD : kind === 'home' ? m.homeDado : m.woodD} p={[0, 0.55, Z0 + 0.1]} s={[W, 1.1, 0.04]} c={false} />
      <P g={box} m={kind === 'kitchen' ? m.steel : kind === 'home' ? m.mint : m.cream} p={[kind === 'kitchen' ? -0.5 : 0.3, 0.45, Z0 + 0.5]} s={[kind === 'kitchen' ? 5.0 : 4.0, 0.9, 0.7]} /><P g={box} m={kind === 'modern' ? m.dark : m.cream} p={[kind === 'kitchen' ? -0.5 : 0.3, 0.92, Z0 + 0.5]} s={[kind === 'kitchen' ? 5.1 : 4.1, 0.05, 0.78]} />
      {kind !== 'kitchen' && [0, 1, 2].map((i) => <P key={i} g={box} m={kind === 'home' ? m.pastel : m.cream} p={[-1.0 + i * 1.3, 2.35, Z0 + 0.3]} s={[1.2, 0.8, 0.4]} />)}
      {kind === 'kitchen' && <>
        <P g={box} m={m.dark} p={[-1.8, 1.05, Z0 + 0.5]} s={[1.3, 0.2, 0.7]} />{[-0.35, 0.35].map((x) => [-0.12, 0.12].map((z) => <P key={x + '_' + z} g={circ} m={m.black} p={[-1.8 + x, 1.16, Z0 + 0.5 + z]} s={[0.12, 0.12, 1]} r={[-Math.PI / 2, 0, 0]} c={false} />))}
        <P g={cyl} m={m.steelD} p={[-1.5, 1.28, Z0 + 0.4]} s={[0.15, 0.2, 0.15]} /><P g={cyl} m={m.steel} p={[-2.1, 1.25, Z0 + 0.55]} s={[0.18, 0.14, 0.18]} />
        <P g={box} m={m.steelD} p={[-1.8, 2.45, Z0 + 0.45]} s={[2.0, 0.7, 0.8]} />{[0, 1, 2, 3].map((i) => <P key={i} g={cyl} m={m.steel} p={[-2.5 + i * 0.5, 2.0, Z0 + 0.2]} s={[0.1, 0.1, 0.02]} r={[Math.PI / 2, 0, 0]} />)}
        <P g={box} m={m.steel} p={[2.4, 1.0, Z0 + 0.5]} s={[0.9, 2.0, 0.7]} /><P g={box} m={m.dark} p={[2.4, 1.0, Z0 + 0.86]} s={[0.04, 1.6, 0.02]} c={false} />
      </>}
      {kind !== 'kitchen' && <><P g={box} m={kind === 'home' ? m.cream : m.steel} p={[-3.0, 0.95, Z0 + 0.6]} s={[0.8, 1.9, 0.7]} /><P g={box} m={m.steelD} p={[-2.62, 1.2, Z0 + 0.97]} s={[0.04, 0.5, 0.03]} c={false} />
        <P g={box} m={m.woodD} p={[2.1, 1.85, Z0 + 0.1]} s={[1.4, 1.3, 0.08]} c={false} /><P g={pln} m={m.day} p={[2.1, 1.85, Z0 + 0.15]} s={[1.2, 1.1, 1]} c={false} /><P g={circ} m={m.clock} p={[0.4, 2.95, Z0 + 0.14]} s={[0.28, 0.28, 1]} c={false} />
        <P g={box} m={m.wood} p={[2.3, 0.7, 2.2]} s={[1.2, 0.08, 0.9]} />{[[1.8, 1.9], [2.8, 1.9], [1.8, 2.6], [2.8, 2.6]].map(([x, z], i) => <P key={i} g={cyl} m={m.woodD} p={[x + 0.0, 0.35, z - 0.0]} s={[0.04, 0.7, 0.04]} />)}</>}
    </>}
  </group>; };

export const MicroView: React.FC<{t: MicroThings; f?: number; cam?: THREE.Vector3; people?: PersonP[]}> = ({t, f = 0, cam, people = []}) => { const m = M(); if (!m) return null; const c = cam ?? new THREE.Vector3(0, 1.5, 10); return (<>
  {t.room && <Room kind={t.room} f={f} spin={t.spin ?? 0} belt={t.belt} m={m} />}
  {t.radar && <Radar t={t.radar} f={f} m={m} />}
  {t.oven && <Oven t={t.oven} f={f} m={m} />}
  {t.items?.map((it, i) => <ItemView key={i} it={it} f={f} cam={c} people={people} m={m} />)}
</>); };
