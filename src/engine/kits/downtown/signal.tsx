// ENGINE kit "signal" (video 5, the first traffic lights): London 1868 gas semaphore tower (red arms, lever, red/green lantern, gas leak, blast, topple),
// Cleveland 1914 electric corner signals + control booth, a Victorian carriage, a Big-Ben style clock tower. Flat toon materials like the other kits;
// every prop is a pure function of the story's stage (state in, picture out). The blast is built from OPAQUE puffs, cones and boxes kept within ~2.5 m
// of the lantern (translucent giant spheres swallow the camera and clip against the near plane).
import React from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';

type V3 = [number, number, number];
export type Carriage = {p: V3; ry?: number; col?: string; spin?: number; trot?: number; horse?: boolean};   // spin = wheel angle (rad), trot 0..1 = how hard the horse's legs swing
export type GasT = {
  p: V3; arms?: number; lamp?: 'r' | 'g' | 'off'; boom?: number; leak?: number; k?: number;
  lever?: number;   // 0 = lever up (stop, arms raised) .. 1 = pulled down (go, arms lowered); drawn on the +z face, pointing to -x (the policeman stands at screen-left)
  tilt?: number;    // 0 = upright .. 1 = lying on the ground (toppled toward +x)
  fill?: number;    // 0..1 gas filling the hollow pole (a translucent green skin rising up the shaft)
};
export type SignalThings = {
  gas?: GasT;
  elec?: {p: V3; ry?: number; lamp: 'r' | 'g' | 'off'; k?: number}[];
  booth?: {p: V3; ry?: number; lever?: number; k?: number};   // lever drawn on the +z face, pointing to +x (the operator stands at screen-right)
  carriages?: Carriage[];
  landmark?: {p: V3; k?: number};                              // Big-Ben style clock tower, faces on all four sides
  wires?: {a: V3; b: V3[]; t: number};                         // live wires from a to every b with sparks running along them (t = phase 0..1)
};
let _M: any = null;
const cyl = new THREE.CylinderGeometry(1, 1, 1, 20), sph = new THREE.SphereGeometry(1, 16, 12), circ = new THREE.CircleGeometry(1, 28), box = new THREE.BoxGeometry(1, 1, 1);
const cone = new THREE.ConeGeometry(1, 1, 6), pyr = new THREE.ConeGeometry(1, 1, 4), ring = new THREE.RingGeometry(0.8, 1, 44);
const M = () => { if (_M || typeof document === 'undefined') return _M; const basic = (color: string, o: any = {}) => new THREE.MeshBasicMaterial({color, ...o}); _M = {
  iron: lookToon({color: '#2f4a3f'}), ironL: lookToon({color: '#4f7a66'}), gold: lookToon({color: '#d9a640', emissive: '#3a2a08'}, 1.2),
  red: lookToon({color: '#c8332a', emissive: '#3a0c0a'}), white: lookToon({color: '#fbf6ec', emissive: '#2a2a28'}), wood: lookToon({color: '#9a6a3a'}), woodD: lookToon({color: '#5a3a24'}),
  dark: lookToon({color: '#2a2024'}), char: basic('#1d1719'), glass: basic('#bcd6e2', {transparent: true, opacity: 0.55}),
  lampR: basic('#ff3a2a'), lampG: basic('#3dff7a'), lampOffR: basic('#4a1512'), lampOffG: basic('#0f2e19'),
  haloR: basic('#ff3a2a', {transparent: true, opacity: 0.33, depthWrite: false, blending: THREE.AdditiveBlending}),
  haloG: basic('#3dff7a', {transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending}),
  // blast: every volume is opaque and flat (the ink pass outlines it like the rest of the toon world)
  core: basic('#fff4c2'), fireY: basic('#ffd23a'), fireO: basic('#ff8a1c'), fireR: basic('#f2441d'), smokeD: basic('#4d4954'), smokeL: basic('#726e7a'),
  dust: basic('#ffe9b0', {transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide}),
  gasFill: basic('#c6ff8a', {transparent: true, opacity: 0.5, depthWrite: false}), gas: basic('#c8e8a8', {transparent: true, opacity: 0.4, depthWrite: false}),
  blob: basic('#000', {transparent: true, opacity: 0.3, depthWrite: false}), spark: basic('#ffe45a'), pipe: lookToon({color: '#a8743a'}),
  horseB: lookToon({color: '#8a5a34'}), horseD: lookToon({color: '#3a2418'}), horseW: lookToon({color: '#f1e6d2'}),
  stone: lookToon({color: '#cdb98e'}), stoneD: lookToon({color: '#b09a6c'}), slate: lookToon({color: '#46607a'}), face: basic('#fbf6e6'), rim: lookToon({color: '#d9a640', emissive: '#3a2a08'}, 1.2), hand: basic('#1d1719'), arch: basic('#2a2428'),
}; return _M; };
type MP = {g: THREE.BufferGeometry; m: any; p?: V3; s?: V3; r?: V3; c?: boolean};
const P = ({g, m, p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0], c = true}: MP) => <mesh geometry={g} material={m} position={p} scale={s} rotation={r} castShadow={c} />;
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const norm = (v: V3): V3 => { const l = Math.hypot(...v); return [v[0] / l, v[1] / l, v[2] / l]; };
const UP = new THREE.Vector3(0, 1, 0);
const eo = (x: number) => { x = cl(x); return 1 + 2.1 * Math.pow(x - 1, 3) + 1.1 * Math.pow(x - 1, 2); };   // ease-out with a little overshoot
const S3 = (v: number): V3 => [v, v, v];

// ---------- the gas semaphore ----------
// blast cloud: [dx, dy, dz, radius, material 0 yellow / 1 orange / 2 red, delay, life]  - same-hue orange body with a yellow heart and red edges reads as one
// cauliflower fireball (ink lines at the overlaps) instead of a bunch of coloured balloons
const FIRE: [number, number, number, number, number, number, number][] = [
  [0, 0.1, 0, 0.62, 0, 0, 0.5], [0.3, 0.45, 0.15, 0.5, 0, 0.02, 0.48], [-0.3, 0.4, -0.1, 0.5, 0, 0.03, 0.46], [0.05, 0.85, 0.1, 0.42, 0, 0.05, 0.42],
  [0.75, 0.2, 0.2, 0.7, 1, 0.02, 0.7], [-0.8, 0.25, 0.1, 0.68, 1, 0.03, 0.68], [0.2, 0.3, 0.9, 0.62, 1, 0.04, 0.66], [-0.25, 0.3, -0.9, 0.62, 1, 0.04, 0.66],
  [0.6, 0.95, -0.2, 0.62, 1, 0.06, 0.64], [-0.6, 1.0, 0.2, 0.6, 1, 0.07, 0.62], [0.1, 1.35, 0, 0.58, 1, 0.08, 0.6], [0.95, 0.65, -0.5, 0.5, 1, 0.09, 0.58],
  [1.3, 0.1, 0.1, 0.46, 2, 0.05, 0.55], [-1.35, 0.15, -0.1, 0.46, 2, 0.06, 0.55], [0.4, 0.2, 1.35, 0.42, 2, 0.07, 0.52], [-0.5, 0.15, -1.3, 0.42, 2, 0.08, 0.52], [1.0, 1.2, 0.3, 0.4, 2, 0.1, 0.5], [-1.0, 1.25, -0.2, 0.4, 2, 0.1, 0.5]];
const DEB: [number, number, number, number, number, number, string, number][] = [   // vx, vy, vz, w, h, d, material, spin
  [3.4, 4.4, 1.3, 0.55, 0.13, 0.04, 'red', 7], [-3.6, 3.8, -0.8, 0.55, 0.13, 0.04, 'red', -6], [1.7, 5.2, -1.5, 0.3, 0.3, 0.3, 'dark', 5],
  [-1.9, 4.8, 1.6, 0.22, 0.1, 0.22, 'gold', -8], [0.9, 3.6, 2.5, 0.25, 0.25, 0.25, 'iron', 6], [-0.7, 4.1, -2.3, 0.2, 0.2, 0.2, 'iron', -5], [2.6, 3.2, -2.0, 0.18, 0.18, 0.18, 'gold', 9]];
const Blast: React.FC<{u: number; m: any}> = ({u, m}) => {
  const T = u * 1.3, C = 5.6, fireM = [m.fireY, m.fireO, m.fireR];
  const coreS = 0.8 * eo(u / 0.08) * (1 - cl((u - 0.08) / 0.2));
  return <group position={[0, C, 0]}>
    {coreS > 0.02 && <P g={sph} m={m.core} s={S3(coreS)} c={false} />}
    {/* fireball: bumpy cloud of flat puffs, swelling out, drifting up and burning out between u = .45 and .75 */}
    {FIRE.map(([dx, dy, dz, r, mi, dl, life], i) => { const ui = cl((u - dl) / 0.34), e = eo(ui), out = 1 - cl((u - life) / 0.28), R = r * e * out; if (R < 0.03) return null;
      return <P key={'f' + i} g={sph} m={fireM[mi]} p={[dx * (0.3 + 0.7 * e), dy * (0.3 + 0.7 * e) + 1.0 * u, dz * (0.3 + 0.7 * e)]} s={S3(R)} c={false} />; })}
    {/* smoke: big opaque grey puffs piling up above the fire, thinning out at the end */}
    {u > 0.1 && [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => { const w = cl((u - 0.1) / 0.9), R = (0.45 + 0.55 * Math.sqrt(cl(w / 0.55)) + (i % 3) * 0.08) * (1 - cl((w - 0.8) / 0.2));
      return <P key={'k' + i} g={sph} m={i % 2 ? m.smokeL : m.smokeD} p={[(hash(i) - 0.5) * 1.5, 0.9 + w * (1.6 + (i % 4) * 0.55) + (i % 3) * 0.25, (hash(i + 5) - 0.5) * 1.2]} s={S3(R)} c={false} />; })}
    {/* debris: ballistic, spinning until it lands */}
    {DEB.map(([vx, vy, vz, w, h, d, mat, sp], i) => { const tl = (vy + Math.sqrt(vy * vy + 2 * 9.8 * (C - 0.12))) / 9.8, t = Math.min(T, tl);
      return <P key={'d' + i} g={box} m={(m as any)[mat]} p={[vx * t, Math.max(0.12 - C, vy * t - 4.9 * t * t), vz * t]} s={[w, h, d]} r={[sp * t * 0.8, sp * t, sp * t * 0.5]} />; })}
    {/* dust ring on the ground */}
    {u < 0.45 && (() => { m.dust.opacity = 0.5 * (1 - u / 0.45); return <mesh geometry={ring} material={m.dust} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.07 - C, 0]} scale={S3(0.6 + 4.2 * eo(u / 0.4))} />; })()}
  </group>;
};
const Gas: React.FC<{t: GasT; m: any; f: number}> = ({t, m, f}) => {
  const H = 6, arms = t.arms ?? 1, boom = t.boom ?? 0, lamp = t.lamp ?? 'off', a = -0.85 * (1 - arms), tilt = cl(t.tilt ?? 0);
  const gone = boom > 0.04, lv = cl(t.lever ?? 0), ph = 0.6 - 1.2 * lv, LL = 0.42;
  return <group position={[t.p[0], t.p[1] + 0.28 * tilt, t.p[2]]} rotation={[0, 0, -tilt * 1.5]} scale={t.k ?? 1}>
    <P g={circ} m={m.blob} p={[0, 0.01 - 0.28 * tilt, 0]} s={[0.9, 0.9, 1]} r={[-Math.PI / 2, 0, 0]} c={false} />
    <P g={box} m={m.iron} p={[0, 0.25, 0]} s={[0.85, 0.5, 0.85]} /><P g={box} m={m.ironL} p={[0, 0.55, 0]} s={[0.95, 0.12, 0.95]} />
    <P g={box} m={m.iron} p={[0, H / 2, 0]} s={[0.5, H - 0.4, 0.5]} />
    <P g={box} m={m.gold} p={[0, 1.6, 0]} s={[0.56, 0.1, 0.56]} /><P g={box} m={m.gold} p={[0, 3.4, 0]} s={[0.56, 0.1, 0.56]} />
    {/* mechanism door + the lever the policeman works (pivot on the +z face, bar points to -x) */}
    <P g={box} m={m.dark} p={[0, 0.8, 0.26]} s={[0.34, 0.5, 0.03]} />
    <group position={[0, 0.8, 0.31]} rotation={[0, 0, Math.PI - ph]}>
      <P g={box} m={m.gold} p={[LL / 2, 0, 0]} s={[LL, 0.055, 0.05]} /><P g={sph} m={m.red} p={[LL, 0, 0]} s={S3(0.075)} />
    </group>
    <P g={cyl} m={m.gold} p={[0, 0.8, 0.3]} s={[0.07, 0.05, 0.07]} r={[Math.PI / 2, 0, 0]} />
    {(t.fill ?? 0) > 0.02 && <P g={box} m={m.gasFill} p={[0, 0.62 + 2.6 * cl(t.fill!), 0]} s={[0.56, 5.2 * cl(t.fill!), 0.56]} c={false} />}
    {!gone && <>
      <P g={box} m={m.iron} p={[0, 4.6, 0]} s={[0.4, 0.5, 0.4]} /><P g={box} m={m.gold} p={[0, 4.9, 0]} s={[0.44, 0.08, 0.44]} />
      {[-1, 1].map((s) => <group key={s} position={[s * 0.25, 5.2, 0]} rotation={[0, 0, s > 0 ? a : -a]}>
        <P g={box} m={m.red} p={[s * 0.55, 0, 0]} s={[1.1, 0.26, 0.06]} /><P g={box} m={m.white} p={[s * 0.95, 0, 0.035]} s={[0.12, 0.26, 0.02]} />
        <P g={cyl} m={m.gold} p={[0, 0, 0]} s={[0.07, 0.1, 0.07]} r={[Math.PI / 2, 0, 0]} /></group>)}
      <P g={box} m={m.iron} p={[0, 5.85, 0]} s={[0.46, 0.5, 0.46]} />
      <P g={box} m={lamp === 'g' ? m.lampG : lamp === 'r' ? m.lampR : m.glass} p={[0, 5.85, 0]} s={[0.52, 0.42, 0.52]} c={false} /><P g={cyl} m={m.gold} p={[0, 6.2, 0]} s={[0.05, 0.12, 0.05]} />
      {lamp !== 'off' && <P g={sph} m={lamp === 'g' ? m.haloG : m.haloR} p={[0, 5.85, 0]} s={S3(0.62)} c={false} />}
    </>}
    {gone && <>{/* charred stump: the lantern and both arms are gone */}
      <P g={box} m={m.char} p={[0, 5.78, 0]} s={[0.54, 0.22, 0.54]} /><P g={box} m={m.char} p={[-0.17, 6.0, 0.08]} s={[0.13, 0.34, 0.13]} r={[0, 0, 0.28]} /><P g={box} m={m.char} p={[0.15, 5.98, -0.1]} s={[0.12, 0.26, 0.12]} r={[0, 0, -0.35]} />
      {boom > 0.4 && [0, 1, 2].map((i) => { const v = ((f / 46 + i / 3) % 1); return <P key={'sm' + i} g={sph} m={i % 2 ? m.smokeL : m.smokeD} p={[Math.sin(f * 0.05 + i * 2) * 0.15 * v, 6.1 + v * 1.7, Math.cos(f * 0.04 + i) * 0.1 * v]} s={S3((0.14 + 0.22 * v) * (1 - v * 0.6))} c={false} />; })}
    </>}
    {t.leak !== undefined && <>{/* the cracked gas main under the pavement: pipe, clamp, a dark crack, and the wisps pouring out of it */}
      <P g={cyl} m={m.pipe} p={[0.1, 0.07, 1.5]} s={[0.07, 2.2, 0.07]} r={[Math.PI / 2, 0, 0]} /><P g={cyl} m={m.gold} p={[0.1, 0.07, 1.1]} s={[0.095, 0.1, 0.095]} r={[Math.PI / 2, 0, 0]} />
      <P g={box} m={m.char} p={[0.1, 0.015, 1.1]} s={[0.7, 0.02, 0.1]} r={[0, 0.25, 0]} c={false} /><P g={box} m={m.char} p={[-0.2, 0.015, 1.3]} s={[0.4, 0.02, 0.07]} r={[0, -0.5, 0]} c={false} /></>}
    {(t.leak ?? 0) > 0.02 && [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const u = ((f / 34 + i / 8) % 1), k = t.leak!; return <P key={i} g={sph} m={m.gas} p={[0.1 + (hash(i) - 0.5) * 0.35 + Math.sin(f * 0.08 + i) * 0.12 * u, 0.1 + u * 1.7 * k, 1.1 + (hash(i + 9) - 0.5) * 0.25 - u * 0.5]} s={[0.13 + 0.24 * u, 0.1 + 0.2 * u, 0.13 + 0.24 * u].map((v) => v * k) as V3} c={false} />; })}
    {boom > 0.001 && <Blast u={cl(boom)} m={m} />}
  </group>;
};
export {gasLeverTip, boothLeverTip} from './signalGeom';

// ---------- electric corner signal (Cleveland 1914) ----------
const Elec: React.FC<{t: NonNullable<SignalThings['elec']>[number]; m: any}> = ({t, m}) => {
  const lamp = t.lamp;
  return <group position={t.p} rotation={[0, t.ry ?? 0, 0]} scale={t.k ?? 1}>
    <P g={circ} m={m.blob} p={[0, 0.01, 0]} s={[0.4, 0.4, 1]} r={[-Math.PI / 2, 0, 0]} c={false} />
    <P g={cyl} m={m.iron} p={[0, 1.25, 0]} s={[0.07, 2.5, 0.07]} /><P g={cyl} m={m.iron} p={[0, 0.12, 0]} s={[0.16, 0.24, 0.16]} />
    <P g={box} m={m.dark} p={[0, 2.85, 0]} s={[0.56, 0.95, 0.4]} /><P g={box} m={m.gold} p={[0, 3.36, 0]} s={[0.6, 0.06, 0.44]} />
    {[[0.22, 'r'], [-0.22, 'g']].map(([y, c]) => { const on = lamp === c; return <group key={c as string}>
      <P g={circ} m={on ? (c === 'r' ? m.lampR : m.lampG) : (c === 'r' ? m.lampOffR : m.lampOffG)} p={[0, 2.85 + (y as number), 0.205]} s={[0.17, 0.17, 1]} c={false} />
      <P g={circ} m={m.dark} p={[0, 2.85 + (y as number), 0.202]} s={[0.21, 0.21, 1]} c={false} />
      {on && <P g={sph} m={c === 'r' ? m.haloR : m.haloG} p={[0, 2.85 + (y as number), 0.25]} s={S3(0.34)} c={false} />}</group>; })}
  </group>;
};

// ---------- control booth ----------
const Booth: React.FC<{t: NonNullable<SignalThings['booth']>; m: any}> = ({t, m}) => { const ph = 0.6 - 1.2 * cl(t.lever ?? 0), LL = 0.42; return <group position={t.p} rotation={[0, t.ry ?? 0, 0]} scale={t.k ?? 1}>
  <P g={circ} m={m.blob} p={[0, 0.01, 0]} s={[1.1, 1.1, 1]} r={[-Math.PI / 2, 0, 0]} c={false} />
  <P g={box} m={m.woodD} p={[0, 0.9, 0]} s={[1.2, 1.8, 1.2]} /><P g={box} m={m.iron} p={[0, 1.95, 0]} s={[1.5, 0.22, 1.5]} /><P g={box} m={m.gold} p={[0, 2.1, 0]} s={[0.5, 0.1, 0.5]} />
  <P g={box} m={m.glass} p={[-0.2, 1.4, 0.61]} s={[0.6, 0.5, 0.03]} c={false} /><P g={box} m={m.gold} p={[-0.2, 1.4, 0.63]} s={[0.66, 0.56, 0.02]} c={false} />
  <P g={box} m={m.dark} p={[0.3, 0.95, 0.62]} s={[0.5, 0.34, 0.04]} />
  <group position={[0.3, 0.95, 0.66]} rotation={[0, 0, ph]}><P g={box} m={m.gold} p={[LL / 2, 0, 0]} s={[LL, 0.055, 0.05]} /><P g={sph} m={m.red} p={[LL, 0, 0]} s={S3(0.075)} /></group>
  <P g={cyl} m={m.gold} p={[0.3, 0.95, 0.65]} s={[0.07, 0.05, 0.07]} r={[Math.PI / 2, 0, 0]} />
</group>; };


// ---------- boxy toon horse (it pulls every carriage; legs swing with the wheel angle while the carriage is moving) ----------
const Horse: React.FC<{sp: number; tr: number; m: any}> = ({sp, tr, m}) => {
  const bob = 0.035 * tr * Math.abs(Math.sin(sp * 2)), leg = (x: number, z: number, ph: number) => <group key={x + '_' + z} position={[x, 0.68, z]} rotation={[0, 0, tr * 0.5 * Math.sin(sp * 2 + ph)]}>
    <P g={box} m={m.horseB} p={[0, -0.33, 0]} s={[0.11, 0.66, 0.11]} /><P g={box} m={m.horseD} p={[0, -0.64, 0]} s={[0.13, 0.08, 0.13]} /></group>;
  return <group>
    <group position={[0, bob, 0]}>
      <P g={box} m={m.horseB} p={[0, 0.98, 0]} s={[1.25, 0.54, 0.46]} /><P g={box} m={m.horseB} p={[0.62, 1.3, 0]} s={[0.3, 0.66, 0.28]} r={[0, 0, -0.45]} />
      <P g={box} m={m.horseB} p={[0.97, 1.58, 0]} s={[0.54, 0.25, 0.25]} r={[0, 0, -0.45]} /><P g={box} m={m.horseW} p={[1.2, 1.5, 0]} s={[0.14, 0.2, 0.26]} r={[0, 0, -0.45]} />
      <P g={box} m={m.horseD} p={[0.76, 1.74, 0.08]} s={[0.07, 0.16, 0.05]} /><P g={box} m={m.horseD} p={[0.76, 1.74, -0.08]} s={[0.07, 0.16, 0.05]} />
      <P g={box} m={m.horseD} p={[0.5, 1.46, 0]} s={[0.1, 0.62, 0.07]} r={[0, 0, -0.45]} /><P g={box} m={m.horseD} p={[-0.66, 0.9, 0]} s={[0.09, 0.55, 0.09]} r={[0, 0, 0.3 + 0.12 * tr * Math.sin(sp * 2)]} />
      <P g={box} m={m.dark} p={[0.2, 1.0, 0]} s={[0.07, 0.56, 0.5]} /></group>
    {leg(0.45, 0.14, 0)}{leg(0.45, -0.14, Math.PI)}{leg(-0.45, 0.14, Math.PI)}{leg(-0.45, -0.14, 0)}
    <P g={box} m={m.woodD} p={[-1.0, 0.82, 0.27]} s={[1.8, 0.06, 0.06]} /><P g={box} m={m.woodD} p={[-1.0, 0.82, -0.27]} s={[1.8, 0.06, 0.06]} />
  </group>;
};
const Wire: React.FC<{a: V3; b: V3; t: number; m: any}> = ({a, b, t, m}) => {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(), q = new THREE.Quaternion().setFromUnitVectors(UP, d.clone().normalize());
  return <group>
    <mesh geometry={cyl} material={m.dark} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} quaternion={q} scale={[0.035, L, 0.035]} />
    {[0, 1, 2, 3].map((i) => { const u = (t + i / 4) % 1; return <P key={i} g={sph} m={m.spark} p={[a[0] + d.x * u, a[1] + d.y * u, a[2] + d.z * u]} s={S3(0.1)} c={false} />; })}
  </group>;
};

// ---------- Victorian carriage ----------
const Carr: React.FC<{c: Carriage; m: any}> = ({c, m}) => {
  const col = c.col ?? '#7a2f2a', body = lookToon({color: col}); const sp = c.spin ?? 0, tr = c.trot ?? 0;
  return <group position={c.p} rotation={[0, c.ry ?? 0, 0]}>
    <P g={circ} m={m.blob} p={[0, 0.01, 0]} s={[1.5, 0.8, 1]} r={[-Math.PI / 2, 0, 0]} c={false} />
    <P g={box} m={body} p={[0, 0.95, 0]} s={[1.7, 0.9, 0.95]} /><P g={box} m={m.dark} p={[0, 1.5, 0]} s={[1.8, 0.1, 1.05]} /><P g={box} m={m.glass} p={[0, 1.1, 0.49]} s={[0.7, 0.45, 0.02]} c={false} /><P g={box} m={m.glass} p={[0, 1.1, -0.49]} s={[0.7, 0.45, 0.02]} c={false} />
    <P g={box} m={m.woodD} p={[1.05, 1.15, 0]} s={[0.5, 0.2, 0.8]} />
    {[-0.9, 0.9].map((x) => [-0.55, 0.55].map((z) => <group key={x + '_' + z} position={[x, x < 0 ? 0.5 : 0.36, z]} rotation={[Math.PI / 2, sp, 0]}><P g={cyl} m={m.woodD} s={[x < 0 ? 0.5 : 0.36, 0.08, x < 0 ? 0.5 : 0.36]} /><P g={box} m={m.gold} s={[0.04, 0.09, x < 0 ? 0.95 : 0.68]} /><P g={box} m={m.gold} s={[x < 0 ? 0.95 : 0.68, 0.09, 0.04]} /></group>))}
    {c.horse !== false && <group position={[2.65, 0, 0]}><Horse sp={sp} tr={tr} m={m} /></group>}
  </group>;
};

// ---------- clock tower (London) ----------
const Tower: React.FC<{t: NonNullable<SignalThings['landmark']>; m: any}> = ({t, m}) => <group position={t.p} scale={t.k ?? 1}>
  <P g={box} m={m.stoneD} p={[0, 0.6, 0]} s={[7, 1.2, 7]} /><P g={box} m={m.stone} p={[0, 8.2, 0]} s={[4.8, 14, 4.8]} />
  {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z], i) => <P key={'p' + i} g={box} m={m.stoneD} p={[x * 2.5, 8.2, z * 2.5]} s={[0.5, 14, 0.5]} />)}
  {[3, 6, 9, 12].map((y) => [0, 1, 2, 3].map((k) => { const an = k * Math.PI / 2; return <P key={y + '_' + k} g={box} m={m.arch} p={[Math.sin(an) * 2.42, y + 1, Math.cos(an) * 2.42]} s={[k % 2 ? 0.06 : 0.5, 1.4, k % 2 ? 0.5 : 0.06]} c={false} />; }))}
  <P g={box} m={m.stoneD} p={[0, 15.4, 0]} s={[6.4, 0.8, 6.4]} /><P g={box} m={m.stone} p={[0, 18.2, 0]} s={[5.8, 5.2, 5.8]} />
  {[0, 1, 2, 3].map((k) => { const an = k * Math.PI / 2, sn = Math.sin(an), cs = Math.cos(an); return <group key={'c' + k} position={[sn * 2.93, 18.2, cs * 2.93]} rotation={[0, an, 0]}>
    <P g={circ} m={m.rim} p={[0, 0, 0.01]} s={[2.3, 2.3, 1]} c={false} /><P g={circ} m={m.face} p={[0, 0, 0.03]} s={[2.0, 2.0, 1]} c={false} />
    {Array.from({length: 12}, (_, h) => { const b = h * Math.PI / 6; return <P key={h} g={box} m={m.hand} p={[Math.sin(b) * 1.68, Math.cos(b) * 1.68, 0.05]} s={[0.12, 0.34, 0.02]} r={[0, 0, -b]} c={false} />; })}
    <P g={box} m={m.hand} p={[0.28, 0.46, 0.06]} s={[0.12, 1.0, 0.03]} r={[0, 0, -0.55]} c={false} /><P g={box} m={m.hand} p={[-0.1, 0.78, 0.065]} s={[0.08, 1.5, 0.03]} r={[0, 0, 0.1]} c={false} /></group>; })}
  <P g={box} m={m.stoneD} p={[0, 21.1, 0]} s={[6.4, 0.7, 6.4]} /><P g={box} m={m.stone} p={[0, 23.2, 0]} s={[5.2, 3.5, 5.2]} />
  {[0, 1, 2, 3].map((k) => { const an = k * Math.PI / 2; return <P key={'a' + k} g={box} m={m.arch} p={[Math.sin(an) * 2.62, 23.1, Math.cos(an) * 2.62]} s={[k % 2 ? 0.06 : 1.5, 2.4, k % 2 ? 1.5 : 0.06]} c={false} />; })}
  {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z], i) => <P key={'t' + i} g={pyr} m={m.rim} p={[x * 2.9, 21.9, z * 2.9]} s={[0.55, 1.6, 0.55]} r={[0, Math.PI / 4, 0]} />)}
  <P g={pyr} m={m.slate} p={[0, 28.2, 0]} s={[4.3, 6.6, 4.3]} r={[0, Math.PI / 4, 0]} /><P g={cyl} m={m.rim} p={[0, 31.9, 0]} s={[0.12, 1.8, 0.12]} /><P g={sph} m={m.rim} p={[0, 30.9, 0]} s={S3(0.28)} />
</group>;

export const SignalView: React.FC<{t: SignalThings; f?: number}> = ({t, f = 0}) => { const m = M(); if (!m) return null; return <>
  {t.gas && <Gas t={t.gas} m={m} f={f} />}
  {t.elec?.map((e, i) => <Elec key={i} t={e} m={m} />)}
  {t.booth && <Booth t={t.booth} m={m} />}
  {t.carriages?.map((c, i) => <Carr key={i} c={c} m={m} />)}
  {t.landmark && <Tower t={t.landmark} m={m} />}
  {t.wires && t.wires.b.map((b, i) => <Wire key={i} a={t.wires!.a} b={b} t={t.wires!.t + i * 0.13} m={m} />)}
</>; };
export {signalSolids} from './signalGeom';
