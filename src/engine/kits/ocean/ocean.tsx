// ENGINE kit "ocean", part B (video 9: the depth levels): the whole water column. Static world (always present, zones far apart): ship, sea, level signboards, fish shoals and jellyfish,
// the Titanic bow on its ledge, the trench with the sea floor, tube worms, a snailfish. Stage-driven: the face-drawn cups + gauge, anglerfish, Cuvier's whale, splash, sediment puff,
// the Trieste / Deepsea Challenger (outside), the crew-sphere cabin and the foam interior (two interior zones), snow / bubbles / speed lines / pressure rings, labels.
import React from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import type {PersonP} from '../../chars/rig';
import {paintRust, paintSeabed, paintSteel, paintPorthole, paintStopwatch, paintDot} from './oceanTex';
import {M, P, Seg, S3, cyl, sph, box, pln, circ, cone, cone8, ico, tor, hemi, cl, ease, hash, Cup, Gauge, Ship, Sea, SkyAir, Signs, DiverGear, DiveStage, Label3D, gaugeMat} from './oceanA';
import {SURF, SEABED, TIT_C, TIT_Y, TIT_SEC, TRENCH_X, OFFC, OFFF, CAB_R, CAB_Y, depthY, type V3, type OThings} from './oceanGeom';
export {staticSolids, standOn} from './oceanGeom';

let _B: any = null;
/** ocean-only materials (built lazily next to the shared table) */
const MB = () => { const m = M(); if (!m) return null; if (_B) return _B; const T = lookToon, B = (c: string, o: any = {}) => new THREE.MeshBasicMaterial({color: c, ...o});
  const rustT = paintRust(true); const seaT = paintSeabed('#4a5a60'); seaT.repeat.set(30, 30); const rockT = paintSeabed('#3d4a54'); rockT.repeat.set(3, 3); const steelT = paintSteel('trieste'), steelG = paintSteel('dsc'); steelT.repeat.set(2, 1); steelG.repeat.set(2, 1);
  _B = {
    rust: T({color: '#c9a085', map: rustT, side: THREE.DoubleSide}), rustD: T({color: '#6a4630'}), ledge: T({color: '#6f6a5c'}), sea: T({color: '#ffffff', map: seaT}), rock: T({color: '#ffffff', map: rockT}), rockL: T({color: '#586873'}),
    fishY: T({color: '#f2c230'}), fishB: T({color: '#3f8fe0'}), fishS: T({color: '#cfe3ea'}), fishD: T({color: '#2a3a5c'}), dotC: B('#7ff3ff'), dotY: B('#ffe27a'),
    jelly: B('#ffd1f0', {transparent: true, opacity: 0.55, depthWrite: false}), jellyC: B('#9ff6ff', {transparent: true, opacity: 0.6, depthWrite: false}), jellyP: B('#e8d8ff', {transparent: true, opacity: 0.5, depthWrite: false}),
    glowD: (() => { const c = m.glow.clone(); c.side = THREE.DoubleSide; return c; })(), ang: T({color: '#43364a'}), angL: T({color: '#6a566c'}), tooth: T({color: '#f4f1ea'}), lure: B('#fff2a8'), whale: T({color: '#7f7a72'}), whaleL: T({color: '#b9b3a6'}), pink: T({color: '#f2b3b8'}), pinkD: T({color: '#d98a96'}), worm: T({color: '#e8e2d0'}), wormR: T({color: '#d1403a'}),
    cuke: T({color: '#c97a86'}), lime: T({color: '#9be22a'}), limeD: T({color: '#6fb01a'}), cone: B('#fff4c2', {transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false}),
    steelIn: T({color: '#ffffff', map: steelT, side: THREE.BackSide}), steelInG: T({color: '#ffffff', map: steelG, side: THREE.BackSide}), grate: T({color: '#4a5560'}),
    portC: new THREE.MeshBasicMaterial({map: paintPorthole(true), toneMapped: false, fog: false}), portN: new THREE.MeshBasicMaterial({map: paintPorthole(false), toneMapped: false, fog: false}),
    stop: new THREE.MeshBasicMaterial({map: paintStopwatch(), toneMapped: false, fog: false}), dot: new THREE.PointsMaterial({color: '#e8f6ff', size: 0.1, map: paintDot(), transparent: true, depthWrite: false, alphaTest: 0.1, opacity: 0.85}),
    ring: B('#7fe8ff', {transparent: true, opacity: 0.7, depthWrite: false}), streak: B('#ffffff', {transparent: true, opacity: 0.5, depthWrite: false, fog: false}), droplet: B('#f2fdff'), puff: B('#566058', {transparent: true, opacity: 0.4, depthWrite: false}),
    cell: B('#9fe8ff'), cellE: B('#2a7f98'), wall: T({color: '#fbfaf3'}), arrow: T({color: '#e8504a'}),
  }; return _B; };

// ---------- fish shoal (orbiting school), jellyfish ----------
const Shoal: React.FC<{b: any; f: number; c: V3; n: number; r: number; w: number; a: any; z: any}> = ({b, f, c, n, r, w, a, z}) => (<group>
  {Array.from({length: n}, (_, i) => { const ph = hash(i + c[0]) * 6.28, om = w * (0.9 + 0.2 * hash(i + 3)), an = ph + f * om, rr = r * (0.55 + 0.45 * hash(i + 9));
    const x = c[0] + rr * Math.cos(an), zz = c[2] + rr * 0.55 * Math.sin(an), y = c[1] + Math.sin(an * 1.7 + i) * 1.1 + (hash(i + 1) - 0.5) * 1.4, dx = -Math.sin(an) * rr, dz = 0.55 * Math.cos(an) * rr, wag = Math.sin(f * 0.55 + i) * 0.45;
    return <group key={i} position={[x, y, zz]} rotation={[0, -Math.atan2(dz, dx), 0]} scale={0.8 + 0.5 * hash(i + 5)}>
      <P g={sph} m={i % 3 ? a : z} s={[0.3, 0.15, 0.08]} c={false} /><group position={[-0.28, 0, 0]} rotation={[0, wag, 0]}><P g={cone8} m={i % 3 ? a : z} p={[-0.1, 0, 0]} s={[0.12, 0.16, 0.03]} r={[0, 0, Math.PI / 2]} c={false} /></group></group>; })}</group>);
const Jelly: React.FC<{b: any; f: number; p: V3; s: number; mat: any; seed?: number}> = ({b, f, p, s, mat, seed = 0}) => { const pu = 1 + 0.1 * Math.sin(f * 0.16 + seed), y = p[1] + Math.sin(f * 0.05 + seed) * 0.35; void b;
  return (<group position={[p[0] + Math.sin(f * 0.03 + seed) * 0.3, y, p[2]]} scale={s}>
    <mesh geometry={hemi} material={mat} scale={[1.0 * pu, 0.75 / pu, 1.0 * pu]} />
    {Array.from({length: 7}, (_, i) => { const a = i / 7 * 6.28; return <Seg key={i} a={[Math.cos(a) * 0.8, 0, Math.sin(a) * 0.8]} b={[Math.cos(a) * 0.7 + Math.sin(f * 0.1 + i) * 0.22, -1.5 - 0.3 * hash(i + seed), Math.sin(a) * 0.7]} r={0.035} m={mat} c={false} />; })}</group>); };

// ---------- the Titanic bow ----------
const loftGeo = (() => { let g: THREE.BufferGeometry | null = null; return () => { if (g) return g; const S = TIT_SEC, pos: number[] = [], uv: number[] = [];
  const V = (i: number, k: number): V3 => { const s = S[i]; return ([[s.u, s.y0, -s.w], [s.u, s.y0, s.w], [s.u, s.y1, s.w], [s.u, s.y1, -s.w]] as V3[])[k]; };
  const quad = (a: V3, b: V3, c: V3, d: V3) => { for (const p of [a, b, c, a, c, d]) { pos.push(...p); uv.push(p[0] / 12 + p[2] * 0.02, p[1] / 9); } };
  for (let i = 0; i < S.length - 1; i++) { quad(V(i, 0), V(i + 1, 0), V(i + 1, 3), V(i, 3)); quad(V(i, 1), V(i, 2), V(i + 1, 2), V(i + 1, 1)); quad(V(i, 3), V(i + 1, 3), V(i + 1, 2), V(i, 2)); quad(V(i, 0), V(i, 1), V(i + 1, 1), V(i + 1, 0)); }
  g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g; }; })();
const Titanic: React.FC<{m: any; b: any}> = ({m, b}) => { const last = TIT_SEC[TIT_SEC.length - 1], rail = (sd: number) => TIT_SEC.map((s) => [s.u, s.y1 + 0.95, sd * s.w * 0.93] as V3);
  return (<group position={[TIT_C[0], TIT_Y, TIT_C[2]]}>
    <mesh geometry={loftGeo()} material={b.rust} castShadow receiveShadow />
    <P g={box} m={m.black} p={[last.u + 0.05, (last.y0 + last.y1) / 2, 0]} s={[0.1, last.y1 - last.y0, last.w * 2]} c={false} />
    {[-1, 1].map((sd) => <group key={sd}>{rail(sd).slice(0, -1).map((a, i) => <Seg key={i} a={a} b={rail(sd)[i + 1]} r={0.06} m={b.rustD} c={false} />)}
      {rail(sd).map((a, i) => i > 0 && <Seg key={'p' + i} a={[a[0], a[1] - 0.95, a[2]]} b={a} r={0.05} m={b.rustD} c={false} />)}</group>)}
    {Array.from({length: 7}, (_, i) => <P key={i} g={box} m={b.rustD} p={[last.u + 0.4 + hash(i) * 1.2, 2 + i * 1.5, (i % 2 ? 1 : -1) * (last.w * (0.2 + 0.6 * hash(i + 2)))]} s={[1.6 + hash(i + 3), 0.22, 0.22]} r={[0, 0, (hash(i) - 0.5) * 0.6]} c={false} />)}
    {Array.from({length: 14}, (_, i) => { const u = 3 + (i % 7) * 2.3, sd = i < 7 ? -1 : 1, w = 2.6 + (6.2 - 2.6) * cl((u - 2.4) / 4.6); return <P key={'r' + i} g={cone8} m={b.rust} p={[u, 0.2, sd * (Math.min(w, 8.4) + 0.05)]} s={[0.14, 0.8 + hash(i) * 0.6, 0.14]} r={[Math.PI, 0, 0]} c={false} />; })}
    {/* forecastle details: winch, anchor, a fallen mast */}
    <P g={cyl} m={b.rustD} p={[9, 13.4, 0]} s={[0.7, 0.8, 0.7]} /><P g={box} m={b.rustD} p={[7.6, 13.4, 0]} s={[1.6, 0.5, 1.2]} />
    <P g={tor} m={b.rustD} p={[5.2, 6.0, 3.5]} s={S3(0.8)} r={[0, 1.2, 0]} /><P g={box} m={b.rustD} p={[5.2, 5.0, 3.5]} s={[0.2, 1.4, 0.2]} />
    <Seg a={[13, 13.2, 1.5]} b={[23, 10.5, 5.5]} r={0.3} m={b.rustD} />
  </group>); };

// ---------- trench, sea floor, boulders, tube worms, cucumbers, snailfish ----------
const Floor: React.FC<{m: any; b: any; f: number}> = ({m, b, f}) => (<group>
  <mesh geometry={pln} material={b.sea} rotation={[-Math.PI / 2, 0, 0]} position={[0, SEABED, 0]} scale={[360, 360, 1]} receiveShadow />
  {/* the ledge the Titanic bow rests on */}
  <mesh geometry={ico} material={b.ledge} position={[TIT_C[0] + 10, TIT_Y - 1.6, TIT_C[2]]} scale={[13, 2.4, 10]} receiveShadow />
  {/* trench walls: huge slabs leaning back, boulder outcrops */}
  {[-1, 1].map((sd) => <group key={sd}>
    <mesh geometry={box} material={b.rock} position={[sd * (TRENCH_X + 22), SEABED + 30, 0]} rotation={[0, 0, sd * 0.22]} scale={[40, 80, 240]} />
    {Array.from({length: 22}, (_, i) => <mesh key={i} geometry={ico} material={i % 3 ? b.rock : b.rockL} position={[sd * (TRENCH_X - 0.5 - hash(i) * 4), SEABED + 3 + hash(i + 7) * 40, -45 + hash(i + 3) * 90]} scale={[2 + 4 * hash(i + 9), 2 + 5 * hash(i + 11), 3 + 5 * hash(i + 13)]} rotation={[hash(i) * 3, hash(i + 2) * 3, 0]} />)}</group>)}
  {Array.from({length: 26}, (_, i) => { const a = hash(i) * 6.28, r = 5 + hash(i + 4) * 30; let px = Math.cos(a) * r, pz = Math.sin(a) * r - 6; if (Math.hypot(px, pz - 1) < 12) { px *= 2.3; pz = (pz - 1) * 2.3 + 1; }   // keep the landing area clear
    return <mesh key={'b' + i} geometry={ico} material={i % 2 ? b.rock : b.rockL} position={[px, SEABED + 0.2, pz]} scale={[0.6 + 1.6 * hash(i + 2), 0.4 + 1.0 * hash(i + 6), 0.6 + 1.6 * hash(i + 8)]} rotation={[0, a, 0]} castShadow receiveShadow />; })}
  {/* tube worm clusters (white tubes, red tips) */}
  {[[-4.5, SEABED, -3.2], [5.6, SEABED, -5], [-7.5, SEABED, 2.5], [3.6, SEABED, 3.8]].map((c, k) => <group key={k} position={c as V3}>{Array.from({length: 9}, (_, i) => { const a = i * 0.7 + k, r = 0.12 + 0.28 * hash(i + k * 5), h = 0.5 + 0.7 * hash(i + k * 3), sw = Math.sin(f * 0.04 + i) * 0.06;
    return <group key={i} position={[Math.cos(a) * r * 2, 0, Math.sin(a) * r * 2]} rotation={[sw, 0, sw]}><P g={cyl} m={b.worm} p={[0, h / 2, 0]} s={[0.04, h, 0.04]} c={false} /><P g={sph} m={b.wormR} p={[0, h, 0]} s={[0.06, 0.1, 0.06]} c={false} /></group>; })}</group>)}
  {[[-2.4, SEABED + 0.12, 1.6, 0.4], [2.2, SEABED + 0.12, -1.4, -0.6], [6.4, SEABED + 0.12, 2.4, 1.1]].map(([x, y, z, r], i) => <P key={i} g={sph} m={b.cuke} p={[x, y, z]} s={[0.42, 0.14, 0.15]} r={[0, r, 0]} />)}
  {/* snailfish: a pale tadpole with big eyes, drifting over the floor */}
  <group position={[-2.6 + Math.sin(f * 0.03) * 0.4, SEABED + 0.9 + Math.sin(f * 0.06) * 0.08, -0.6]} rotation={[0, 2.6, 0]}>
    <P g={sph} m={b.pink} s={[0.42, 0.26, 0.26]} /><P g={cone8} m={b.pinkD} p={[-0.62, 0, 0]} s={[0.1, 0.5, 0.025]} r={[0, 0, Math.PI / 2]} c={false} /><group rotation={[0, Math.sin(f * 0.3) * 0.5, 0]}><P g={cone8} m={b.pinkD} p={[-0.8, 0, 0]} s={[0.22, 0.3, 0.02]} r={[0, 0, Math.PI / 2]} c={false} /></group>
    {[-1, 1].map((sd) => <group key={sd} position={[0.26, 0.08, sd * 0.17]}><P g={sph} m={m.white} s={S3(0.1)} c={false} /><P g={sph} m={m.black} p={[0.05, 0, sd * 0.02]} s={S3(0.055)} c={false} /></group>)}</group>
</group>);

// ---------- anglerfish (lure glow), Cuvier's whale ----------
const Angler: React.FC<{b: any; m: any; a: NonNullable<OThings['angler']>; f: number}> = ({b, m, a, f}) => { const bite = a.bite ?? 0, wag = Math.sin(f * 0.18) * 0.06;
  return (<><group position={a.p} rotation={[0, Math.PI + wag, 0]} scale={1.25}>
    <P g={sph} m={b.ang} s={[1.5, 1.2, 1.05]} /><P g={sph} m={b.angL} p={[0.3, -0.7, 0]} s={[1.1, 0.5, 0.9]} c={false} />
    <group position={[0.75, -0.55, 0]} rotation={[0, 0, -0.25 * bite]}><P g={box} m={b.ang} p={[0.45, -0.1, 0]} s={[1.1, 0.22, 1.2]} />{Array.from({length: 6}, (_, i) => <P key={i} g={cone8} m={b.tooth} p={[0.1 + i * 0.17, 0.08, i % 2 ? 0.5 : -0.5]} s={[0.05, 0.28, 0.05]} c={false} />)}{Array.from({length: 5}, (_, i) => <P key={'c' + i} g={cone8} m={b.tooth} p={[0.15 + i * 0.2, 0.1, 0.0]} s={[0.045, 0.24, 0.045]} c={false} />)}</group>
    <group position={[0.7, 0.05, 0]}>{Array.from({length: 6}, (_, i) => <P key={i} g={cone8} m={b.tooth} p={[0.5 + i * 0.1, -0.12 - (i % 2) * 0.03, (i - 2.5) * 0.14]} s={[0.04, 0.26, 0.04]} r={[Math.PI, 0, 0]} c={false} />)}</group>
    {[-1, 1].map((sd) => <group key={sd} position={[0.55, 0.45, sd * 0.78]}><P g={sph} m={m.white} s={S3(0.26)} c={false} /><P g={sph} m={m.black} p={[0.1, 0, sd * 0.04]} s={S3(0.13)} c={false} /></group>)}
    <P g={cone8} m={b.angL} p={[-1.95, 0.05, 0]} s={[0.55, 1.2, 0.08]} r={[0, 0, Math.PI / 2]} /><group rotation={[0, 0, 0]}><P g={cone8} m={b.ang} p={[0.1, 1.2, 0]} s={[0.35, 0.7, 0.06]} c={false} /></group><P g={cone8} m={b.ang} p={[-0.2, -0.3, 1.0]} s={[0.4, 0.8, 0.06]} r={[0, 0, 1.2]} c={false} />
    {/* the esca: a stalk bending forward and a glowing lure */}
    <Seg a={[0.9, 0.95, 0]} b={[1.4, 1.75, 0]} r={0.04} m={b.ang} c={false} /><Seg a={[1.4, 1.75, 0]} b={[2.0, 1.9, 0]} r={0.035} m={b.ang} c={false} />
    <P g={sph} m={b.lure} p={[2.05, 1.85, 0]} s={S3(0.12 + 0.1 * a.glow)} c={false} /><mesh geometry={pln} material={b.glowD} rotation={[0, Math.PI, 0]} position={[2.05, 1.85, 0.02]} scale={S3(0.35 + 2.4 * a.glow)} renderOrder={8} />
  </group>{a.glow > 0.02 && <pointLight position={[a.p[0] - 2.5 * 1.25, a.p[1] + 2.3, a.p[2] + 0.3]} intensity={40 * a.glow} distance={22} decay={1.4} color={'#cfeeff'} />}</>); };
const Whale: React.FC<{b: any; m: any; w: NonNullable<OThings['whale']>; f: number}> = ({b, m, w, f}) => { const tail = Math.sin(f * 0.16) * 0.22;
  return (<group position={w.p} rotation={[0, 0, -w.pitch]} scale={1.1}>
    <P g={sph} m={b.whale} s={[3.5, 1.05, 1.0]} /><P g={sph} m={b.whaleL} p={[2.9, -0.15, 0]} s={[1.0, 0.75, 0.8]} c={false} /><P g={cone8} m={b.whaleL} p={[4.15, -0.22, 0]} s={[0.3, 0.9, 0.3]} r={[0, 0, -Math.PI / 2]} />
    <group position={[-3.2, 0, 0]} rotation={[0, 0, tail]}><P g={cone8} m={b.whale} p={[-1.1, 0, 0]} s={[0.8, 2.4, 0.7]} r={[0, 0, Math.PI / 2]} /><group position={[-2.3, 0, 0]} rotation={[0, 0, tail * 0.8]}>{[-1, 1].map((sd) => <P key={sd} g={sph} m={b.whale} p={[-0.2, 0, sd * 0.85]} s={[0.55, 0.09, 1.0]} r={[0, sd * 0.35, 0]} />)}</group></group>
    <P g={cone8} m={b.whale} p={[-1.0, 1.15, 0]} s={[0.35, 0.8, 0.08]} r={[0, 0, 0.5]} c={false} /><P g={sph} m={b.whale} p={[1.4, -0.7, 0.85]} s={[0.55, 0.1, 0.28]} r={[0, 0.3, -0.6]} c={false} />
    <group position={[3.0, 0.12, 0.84]}><P g={sph} m={m.white} s={S3(0.13)} c={false} /><P g={sph} m={m.black} p={[0.04, 0, 0.04]} s={S3(0.07)} c={false} /></group>
    {Array.from({length: 9}, (_, i) => <P key={i} g={sph} m={b.whaleL} p={[-1.5 + hash(i) * 3.6, -0.15 + hash(i + 3) * 0.7, 0.93 * (1 - 0.04 * hash(i + 1))]} s={[0.22, 0.03, 0.03]} r={[0, 0, hash(i + 5) * 1.5]} c={false} />)}
  </group>); };

// ---------- the two submersibles seen from outside ----------
const Sub: React.FC<{m: any; b: any; s: NonNullable<OThings['sub']>; f: number}> = ({m, b, s, f}) => { const L = s.lights;
  const beam = (p: V3, tilt: number, w: number, h: number, k: string) => <group key={k} position={p} rotation={[tilt, 0, 0]}>{[0, Math.PI / 2].map((ry, i) => <mesh key={i} geometry={pln} material={m.shaft} rotation={[0, ry, 0]} position={[0, -h / 2, 0]} scale={[w, h, 1]} renderOrder={7} />)}</group>;
  return (<group position={s.p} rotation={[0, s.ry ?? 0, 0]}>{s.kind === 'trieste' ? <group>
    <P g={sph} m={m.white} s={[7.5, 2.0, 2.0]} /><P g={tor} m={m.red} p={[-2.4, 0, 0]} s={S3(1.9)} r={[0, Math.PI / 2, 0]} /><P g={tor} m={m.red} p={[2.0, 0, 0]} s={S3(1.9)} r={[0, Math.PI / 2, 0]} />
    <P g={cyl} m={m.steelD} p={[0, -2.1, 0]} s={[0.35, 1.2, 0.35]} /><P g={sph} m={m.steel} p={[0, -3.0, 0]} s={S3(1.1)} /><P g={circ} m={m.glassF} p={[0.78, -2.85, 0.75]} s={S3(0.2)} r={[0, 0.7, 0]} c={false} />
    {[-1, 1].map((sd) => <group key={sd}><P g={cyl} m={m.steelD} p={[-5.2, -0.4, sd * 1.7]} s={[0.32, 1.0, 0.32]} r={[0, 0, Math.PI / 2]} /><P g={tor} m={m.steelD} p={[-5.8, -0.4, sd * 1.7]} s={S3(0.45)} r={[0, Math.PI / 2, 0]} c={false} /></group>)}
    <P g={sph} m={b.lure} p={[1.0, -3.5, 0.5]} s={S3(0.14)} c={false} /><P g={sph} m={b.lure} p={[1.0, -3.5, -0.5]} s={S3(0.14)} c={false} />
    {L > 0.02 && beam([1.0, -3.6, 0], 0, 3.2 * L, 7, 'bt')}
  </group> : <group rotation={[0, 0, 0]}>
    <P g={cyl} m={b.lime} s={[0.8, 6.4, 0.8]} /><P g={hemi} m={m.white} p={[0, 3.2, 0]} s={S3(0.8)} /><P g={cone8} m={b.limeD} p={[0, -3.5, 0]} s={[0.7, 0.8, 0.7]} r={[Math.PI, 0, 0]} />
    {[0, 2.1, 4.2].map((a, i) => <P key={i} g={box} m={b.limeD} p={[Math.sin(a) * 1.05, -2.9, Math.cos(a) * 1.05]} s={[0.12, 1.2, 0.9]} r={[0, a, 0]} />)}
    <P g={circ} m={m.glassF} p={[0, 1.2, 0.81]} s={S3(0.26)} c={false} /><P g={box} m={m.dark} p={[0, -0.6, 0.85]} s={[0.9, 0.22, 0.2]} />{[-0.3, 0, 0.3].map((x, i) => <P key={i} g={sph} m={b.lure} p={[x, -0.6, 0.97]} s={S3(0.07)} c={false} />)}
    <Seg a={[0.5, -1.6, 0.6]} b={[0.9, -2.5, 1.5]} r={0.05} m={m.steelD} /><Seg a={[0.9, -2.5, 1.5]} b={[1.4, -2.3, 1.9]} r={0.04} m={m.steelD} />
    {[-1, 1].map((sd) => <P key={sd} g={cyl} m={m.steelD} p={[sd * 1.0, 0.6, 0]} s={[0.25, 0.9, 0.25]} />)}
    {L > 0.02 && beam([0, -0.6, 1.1], 0.25, 3.0 * L, 7, 'bd')}
  </group>}{L > 0.02 && <pointLight position={[0, -4.6, 3.6]} intensity={16 * L} distance={22} decay={1.6} color={'#fff4d0'} />}{void f}</group>); };

// ---------- the crew-sphere cabin (zone OFFC): steel sphere, floor grate, portholes, a console of gauges with faces, the 20-minute stopwatch ----------
const wall = (dir: V3, r = CAB_R - 0.04): V3 => [OFFC[0] + dir[0] * r, CAB_Y + dir[1] * r, OFFC[2] + dir[2] * r];
const Porthole: React.FC<{dir: V3; r: number; mat: any; m: any}> = ({dir, r, mat, m}) => { const n = new THREE.Vector3(...dir).normalize(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n.clone().negate()), p = wall(n.toArray() as V3, CAB_R - 0.05);
  return (<group position={p} quaternion={q}><mesh geometry={circ} material={mat} scale={S3(r)} position={[0, 0, -0.03]} /><P g={tor} m={m.brass} s={S3(r * 1.05)} c={false} /><P g={cyl} m={m.steelD} p={[0, 0, 0.05]} s={[r * 1.22, 0.14, r * 1.22]} r={[Math.PI / 2, 0, 0]} c={false} /></group>); };
const Cabin: React.FC<{c: NonNullable<OThings['cabin']>; m: any; b: any; f: number; stop?: number}> = ({c, m, b, f, stop = 0}) => { const dsc = c.kind === 'dsc', O = OFFC, ang = -stop / 20 * Math.PI * 2;
  const dial = (x: number, y: number, e: any, txt: string, s = 0.3) => <mesh key={txt} geometry={circ} material={gaugeMat(m, e, txt)} position={[O[0] + x, y, O[2] - 2.56]} scale={S3(s)} />;
  return (<group>
    <mesh geometry={sph} material={dsc ? b.steelInG : b.steelIn} position={[O[0], CAB_Y, O[2]]} scale={S3(CAB_R)} />
    <P g={cyl} m={b.grate} p={[O[0], -0.04, O[2]]} s={[3.2, 0.08, 3.2]} />{[0.7, 1.4, 2.1, 2.8].map((r, i) => <P key={i} g={tor} m={m.steelD} p={[O[0], 0.01, O[2]]} s={S3(r)} r={[Math.PI / 2, 0, 0]} c={false} />)}
    <Porthole dir={[0, 0.3, -1]} r={0.62} mat={dsc ? b.portN : b.portC} m={m} /><Porthole dir={[-0.85, 0.3, -0.5]} r={0.5} mat={b.portN} m={m} /><Porthole dir={[0.85, 0.3, -0.5]} r={0.5} mat={b.portN} m={m} />
    {/* console under the front porthole: a box with three gauges that have faces */}
    <P g={box} m={m.steelD} p={[O[0], 0.72, O[2] - 2.9]} s={[3.2, 1.45, 1.0]} /><P g={box} m={m.dark} p={[O[0], 1.46, O[2] - 2.58]} s={[3.0, 0.1, 0.12]} c={false} />
    {dial(-0.95, 1.12, 'neutral', '10.9 KM', 0.34)}{dial(0, 1.12, dsc ? 'happy' : 'sweat', dsc ? 'O2 OK' : '1000X', 0.34)}{dial(0.95, 1.12, 'shock', '−1°C', 0.34)}
    {[-1.3, -0.5, 0.5, 1.3].map((x, i) => <P key={i} g={cyl} m={i % 2 ? m.red : m.yellow} p={[O[0] + x, 1.6, O[2] - 2.6]} s={[0.07, 0.2, 0.07]} c={false} />)}
    {/* pipes, valve wheels, a lamp, the hatch ring */}
    <Seg a={[O[0] + 2.2, 0.2, O[2] - 1.4]} b={[O[0] + 2.2, 4.4, O[2] - 1.4]} r={0.09} m={m.steel} /><Seg a={[O[0] - 2.3, 0.2, O[2] - 1.2]} b={[O[0] - 2.3, 3.6, O[2] - 1.2]} r={0.09} m={m.steel} />
    <P g={tor} m={m.red} p={[O[0] + 2.9, 1.6, O[2] - 0.6]} s={S3(0.34)} r={[0, Math.PI / 2, 0]} /><P g={tor} m={m.brass} p={[O[0], 3.4, O[2]]} s={S3(0.9)} r={[Math.PI / 2, 0, 0]} c={false} /><P g={sph} m={m.glassF} p={[O[0], 3.1, O[2] + 1.2]} s={S3(0.14)} c={false} />
    {!dsc && <group position={[O[0] + 1.75, 2.55, O[2] - 2.7]}><P g={cyl} m={m.brass} s={[0.58, 0.12, 0.58]} r={[Math.PI / 2, 0, 0]} /><mesh geometry={circ} material={b.stop} position={[0, 0, 0.065]} scale={S3(0.52)} />
      <group position={[0, 0, 0.08]} rotation={[0, 0, ang]}><P g={box} m={m.red} p={[0, 0.2, 0]} s={[0.035, 0.4, 0.015]} c={false} /></group><P g={sph} m={m.red} p={[0, 0, 0.09]} s={S3(0.04)} c={false} /></group>}
    {!dsc && [[-1.6, 1.2], [1.8, 1.4]].map(([x, z], i) => <P key={i} g={cyl} m={m.steelD} p={[O[0] + x, 0.28, O[2] + z]} s={[0.4, 0.56, 0.4]} />)}
    {dsc && <group><P g={box} m={b.limeD} p={[O[0] - 2.0, 1.2, O[2] - 1.2]} s={[0.5, 0.35, 0.7]} /><P g={box} m={m.dark} p={[O[0] + 2.0, 2.6, O[2] - 1.4]} s={[0.9, 0.5, 0.5]} /><P g={circ} m={m.glassF} p={[O[0] + 2.0, 2.6, O[2] - 1.14]} s={S3(0.16)} c={false} />
      <Seg a={[O[0] - 1.0, 0.1, O[2] + 0.4]} b={[O[0] - 1.0, 0.7, O[2] + 0.4]} r={0.05} m={m.steelD} /><P g={sph} m={m.red} p={[O[0] - 1.0, 0.78, O[2] + 0.4]} s={S3(0.09)} c={false} /></group>}
    <pointLight position={[O[0], 3.3, O[2] + 0.3]} intensity={12} distance={11} decay={1.3} color={'#ffd9a0'} /><pointLight position={[O[0] + 0.5, 1.4, O[2] + 3.0]} intensity={4} distance={8} decay={1.5} color={'#9fd0ff'} />
    {void f}</group>); };

// ---------- the foam interior (zone OFFF): a lattice of air cells that shrink under pressure, red arrows squeezing them ----------
const Foam: React.FC<{s: number; m: any; b: any; f: number}> = ({s, m, b, f}) => { const O = OFFF, pitch = 0.74, zf = O[2] - 1.58;
  return (<group>
    <P g={box} m={b.wall} p={[O[0], 1.3, O[2] - 1.8]} s={[9, 6.4, 0.4]} />
    {Array.from({length: 8 * 9}, (_, i) => { const cx = i % 9 - 4, cy = Math.floor(i / 9) - 3, x = (cx + (cy % 2 ? 0.5 : 0)) * pitch, y = 1.3 + cy * pitch * 0.87, r = pitch * 0.4 * (1 - 0.72 * s) * (0.88 + 0.12 * hash(i));
      return <group key={i} position={[O[0] + x, y, zf]}><mesh geometry={circ} material={b.cell} scale={S3(r)} /><mesh geometry={torThin} material={b.cellE} position={[0, 0, 0.002]} scale={S3(r)} /></group>; })}
    {[[-3.6, 1.3, 1.57], [3.6, 1.3, -1.57], [0, 4.6, 3.14], [0, -2.0, 0]].map(([x, y, a], i) => { const k = 0.5 + 0.5 * Math.sin(f * 0.3 + i), pushIn = s * 0.9 * k;
      return <group key={i} position={[O[0] + x * (1 - 0.1 * pushIn), y, zf + 0.5]} rotation={[0, 0, a as number]}><P g={cone} m={b.arrow} s={[0.5, 1.0, 0.5]} r={[Math.PI, 0, 0]} /><P g={box} m={b.arrow} p={[0, 0.9, 0]} s={[0.26, 1.2, 0.26]} /></group>; })}
    <pointLight position={[O[0], 3.2, O[2] + 2.4]} intensity={24} distance={14} decay={1.3} color={'#fff2d8'} />{void m}</group>); };

// ---------- effects: marine snow, bubbles, speed lines, pressure rings, splash, sediment puff ----------
const SNOW = Array.from({length: 260}, (_, i) => [hash(i * 3 + 1), hash(i * 3 + 2), hash(i * 3 + 3)] as V3);
const Snow: React.FC<{cam: THREE.Vector3; f: number; k: number; b: any}> = ({cam, f, k, b}) => { const arr = React.useMemo(() => new Float32Array(SNOW.length * 3), []), geo = React.useMemo(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(arr, 3)); return g; }, [arr]), BX = 26, BY = 16;
  SNOW.forEach((s, i) => { const x = s[0] * BX, y = s[1] * BY - f * 0.012 * (0.6 + s[2]), z = s[2] * BX, w = (v: number, S: number, c: number) => ((v - c + S / 2) % S + S) % S - S / 2 + c;
    arr[i * 3] = w(x, BX, cam.x); arr[i * 3 + 1] = w(y, BY, cam.y); arr[i * 3 + 2] = w(z, BX, cam.z); });
  (geo.attributes.position as THREE.BufferAttribute).needsUpdate = true; geo.computeBoundingSphere(); const mat = b.dot.clone(); mat.opacity = 0.85 * k; mat.size = 0.07 + 0.05 * k;
  return <points geometry={geo} material={mat} frustumCulled={false} />; };
const Bubbles: React.FC<{c: NonNullable<OThings['cups']>[0]; f: number; k: number; m: any}> = ({c, f, k, m}) => { const v = c.v ?? [0, 0, 0], s = c.s ?? 1;
  return (<group>{Array.from({length: 22}, (_, i) => { const age = ((f / 30 * 0.7 + i / 22) % 1) * 1.8, a = i * 2.4 + age * 3, r = (0.1 + 0.18 * hash(i)) * (0.5 + age * 0.5), sz = (0.025 + 0.06 * hash(i + 4)) * k;
    return <mesh key={i} geometry={sph} material={m.bubble} position={[c.p[0] - v[0] * age * 0.6 + Math.cos(a) * r, c.p[1] + 0.25 * s - v[1] * age * 0.6 + age * 0.9, c.p[2] - v[2] * age * 0.6 + Math.sin(a) * r]} scale={S3(sz)} />; })}</group>); };
const Streaks: React.FC<{cam: THREE.Vector3; f: number; k: number; b: any; dirY: number}> = ({cam, f, k, b, dirY}) => (<group>{Array.from({length: 40}, (_, i) => { const ang = hash(i) * 6.28, r = 2.2 + hash(i + 2) * 5, hgt = 1.0 + hash(i + 5) * 1.8, sp = 30 * dirY, y = ((hash(i + 7) * 18 - f * sp / 30 * 0.5) % 18 + 18) % 18 - 9, x = cam.x + Math.cos(ang) * r, z = cam.z + Math.sin(ang) * r;
  return <mesh key={i} geometry={pln} material={b.streak} position={[x, cam.y + y, z]} rotation={[0, Math.atan2(cam.x - x, cam.z - z), 0]} scale={[0.012 + 0.02 * k, hgt * k, 1]} />; })}</group>);
const torThin = new THREE.TorusGeometry(1, 0.03, 8, 56);
const Rings: React.FC<{p: V3; cam: THREE.Vector3; f: number; k: number; b: any; s: number}> = ({p, cam, f, k, b, s}) => (<group>{[0, 1, 2].map((i) => { const u = (f / 26 + i / 3) % 1, r = (1.3 - 0.95 * u) * s, a = Math.sin(Math.PI * u);
  return <mesh key={i} geometry={torThin} material={b.ring} position={p} rotation={[0, Math.atan2(cam.x - p[0], cam.z - p[2]), 0]} scale={S3(r)} renderOrder={9} />; })}{void k}</group>);
const Splash: React.FC<{s: NonNullable<OThings['splash']>; b: any; m: any}> = ({s, b, m}) => { const t = s.t, big = s.big ?? 1;
  return (<group position={[s.p[0], SURF, s.p[2]]}>
    {[0, 1].map((i) => { const r = (0.35 + 3.8 * (t - i * 0.14)) * big, a = cl(1 - (t - i * 0.14) / 1.4); return t - i * 0.14 > 0 && <mesh key={i} geometry={tor} material={b.ring} rotation={[Math.PI / 2, 0, 0]} scale={[r, r, r * 0.9]} />; })}
    {t < 1.3 && Array.from({length: 18}, (_, i) => { const a = i / 18 * 6.28 + hash(i) * 0.4, v = (1.1 + 1.4 * hash(i + 2)) * big, vy = (3.4 + 3.2 * hash(i + 4)) * big, x = Math.cos(a) * v * t, z = Math.sin(a) * v * t, y = vy * t - 4.9 * t * t, sz = (0.07 + 0.09 * hash(i + 6)) * big * cl(1.4 - t);
      return y > -0.2 && <mesh key={i} geometry={sph} material={b.droplet} position={[x, y, z]} scale={S3(sz)} />; })}
    {t < 0.9 && Array.from({length: 8}, (_, i) => { const a = i / 8 * 6.28 + hash(i) * 0.3, u = Math.sin(Math.PI * cl(t / 0.9)), h = (0.55 + 0.5 * hash(i + 7)) * big * u + 0.01, r = (0.3 + 0.9 * cl(t / 0.9)) * big;
      return <group key={i} rotation={[0, a, 0]}><group position={[r, h / 2, 0]} rotation={[0, 0, -0.45]}><P g={cone8} m={m.white} s={[0.2 * big, h, 0.2 * big]} c={false} /><P g={sph} m={m.white} p={[0, h / 2, 0]} s={S3(0.13 * big)} c={false} /></group></group>; })}</group>); };
const Puff: React.FC<{p: NonNullable<OThings['puff']>; b: any}> = ({p, b}) => (<group position={p.p}>{Array.from({length: 11}, (_, i) => { const a = i / 11 * 6.28, tt = Math.min(p.t, 1.4), r = (0.25 + 0.9 * tt) * (0.7 + 0.5 * hash(i)), y = 0.08 + 0.35 * tt * hash(i + 3), sz = (0.2 + 0.28 * tt) * (0.8 + 0.4 * hash(i + 1)) * cl(1 - (p.t - 1.4) / 1.0);
  return p.t < 2.4 && <mesh key={i} geometry={sph} material={b.puff} position={[Math.cos(a) * r, y, Math.sin(a) * r]} scale={S3(sz)} />; })}</group>);
const Shafts: React.FC<{m: any; f: number; k: number}> = ({m, f, k}) => (<group>{Array.from({length: 9}, (_, i) => <mesh key={i} geometry={pln} material={m.shaft} position={[-14 + i * 4.2 + Math.sin(f * 0.012 + i) * 0.8, SURF - 17, -6 - hash(i) * 5]} rotation={[0, 0, 0.32]} scale={[1.6 + hash(i + 3) * 1.8, 34, 1]} renderOrder={-1} />)}{void k}</group>);

// ---------- the whole kit ----------
export const OceanView: React.FC<{t: OThings; f?: number; cam?: THREE.Vector3; people?: PersonP[]}> = ({t, f = 0, cam, people = []}) => { const m = M(), b = MB(); if (!m || !b) return null; const c = cam ?? new THREE.Vector3(0, 1.5, 10), fx = t.fx ?? {}, cup0 = t.cups?.[0], inside = !!(t.foam || t.cabin), bsrc = t.bubbleSrc ?? cup0;
  return (<>
    {t.air && <SkyAir m={m} cam={c} />}
    {!inside && <Sea m={m} cam={c} f={f} />}<Ship m={m} f={f} /><Signs m={m} />
    {t.diver && <DiveStage m={m} />}
    <Shoal b={b} f={f} c={[-5, -10.5, -6]} n={16} r={4} w={0.022} a={b.fishY} z={b.fishB} /><Shoal b={b} f={f} c={[8, -16, -9]} n={14} r={5} w={-0.018} a={b.fishB} z={b.fishS} /><Shoal b={b} f={f} c={[-3, -21.5, -4]} n={12} r={3} w={0.027} a={b.fishS} z={b.fishY} />
    <Shoal b={b} f={f} c={[6, -38, -7]} n={12} r={4} w={0.02} a={b.fishD} z={b.fishD} />{Array.from({length: 14}, (_, i) => <mesh key={i} geometry={sph} material={b.dotC} position={[-4 + hash(i) * 14, -34 - hash(i + 2) * 12, -8 + hash(i + 4) * 6]} scale={S3(0.05)} />)}
    <Jelly b={b} f={f} p={[-6.5, -18, -4]} s={1.1} mat={b.jelly} seed={1} /><Jelly b={b} f={f} p={[7, -38, -6]} s={1.3} mat={b.jellyC} seed={3} /><Jelly b={b} f={f} p={[4.5, -74, -8]} s={1.6} mat={b.jellyC} seed={5} /><Jelly b={b} f={f} p={[-6.5, -112, -6]} s={2.0} mat={b.jellyP} seed={7} />
    <Titanic m={m} b={b} /><Floor m={m} b={b} f={f} />
    {t.cups?.map((q, i) => <Cup key={i} c={q} cam={c} f={f} m={m} cable={i === 0 && t.cable} />)}
    {t.gauge && <Gauge g={t.gauge} cam={c} f={f} m={m} />}
    {t.angler && <Angler b={b} m={m} a={t.angler} f={f} />}{t.whale && <Whale b={b} m={m} w={t.whale} f={f} />}
    {t.sub && <Sub m={m} b={b} s={t.sub} f={f} />}{t.cabin && <Cabin c={t.cabin} m={m} b={b} f={f} stop={t.stopwatch} />}{t.foam && <Foam s={t.foam.squeeze} m={m} b={b} f={f} />}
    {t.wreck && <pointLight position={[TIT_C[0] - 5, TIT_Y + 10, TIT_C[2] + 15]} intensity={150 * t.wreck} distance={70} decay={1.2} color={'#ffe2b0'} />}
    {t.splash && <Splash s={t.splash} b={b} m={m} />}{t.puff && <Puff p={t.puff} b={b} />}
    {(fx.snow ?? 0) > 0 && <Snow cam={c} f={f} k={fx.snow!} b={b} />}{(fx.shafts ?? 0) > 0 && <Shafts m={m} f={f} k={fx.shafts!} />}
    {(fx.bubbles ?? 0) > 0 && bsrc && !inside && <Bubbles c={bsrc} f={f} k={fx.bubbles!} m={m} />}{Math.abs(fx.streak ?? 0) > 0.01 && <Streaks cam={c} f={f} k={Math.abs(fx.streak!)} b={b} dirY={Math.sign(fx.streak!)} />}
    {(fx.rings ?? 0) > 0 && cup0 && <Rings p={cup0.p} cam={c} f={f} k={fx.rings!} b={b} s={(cup0.s ?? 1) * 1.1} />}
    <DiverGear people={people} cam={c} f={f} m={m} />
    {t.labels?.map((l, i) => <Label3D key={i} l={l} cam={c} m={m} />)}
  </>); };
void depthY; void ease; void OFFF; void CAB_R; void TRENCH_X;
