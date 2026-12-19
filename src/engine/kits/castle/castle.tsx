// ENGINE kit "castle" (video 8, Stirling 1304 / the Warwolf): an overcast Scottish siege world - the castle (curtain wall with merlons, gatehouse, towers, inner wall, keep, crag),
// the English camp (striped tents, lion banners, fires, four small mangonels), the Warwolf trebuchet (assembles, swings, throws), a church whose lead roof is stripped, and one
// interior zone dressed as the war tent (plan / route map) or the scriptorium (manuscripts). Flat toon materials; every moving part is a pure function of the story's stage.
// Texts (labels, map, plan, manuscripts) are vector-painted canvases (HD, unlit = no blur).
import React from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import {charPts} from '../../camera/camera';
import type {PersonP} from '../../chars/rig';
import {paintGround, paintMud, paintSky, paintStone, paintSlate, paintLead, paintCanvas, paintPlanks, paintBanner, paintPennant, paintLabel, paintParchment, paintDocs, paintPlan, paintMap, paintStripes, MAP_NODES} from './castleTex';
import {WB, WALL_Z, INNER_Z, HIT_X, WALL_H, INNER_H, CHURCH_C, ROOM_C, ROOM_W, ROOM_Z0, ROOM_Z1, ROOM_H, PIV_Y, ARM_L, ARM_S, SLING, HANG, wwPt, armPhi, tipUY, shortUY, slingPsi, stoneAt, mangAt, mangDustPt, MANG, RAIL, HOLE1, HOLE2, type CThings, type Item, type Label, type V3} from './castleGeom';
export {staticSolids, wwSolids} from './castleGeom';

const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (x: number) => { x = cl(x); return x * x * (3 - 2 * x); };
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const cyl = new THREE.CylinderGeometry(1, 1, 1, 16), sph = new THREE.SphereGeometry(1, 14, 10), box = new THREE.BoxGeometry(1, 1, 1), pln = new THREE.PlaneGeometry(1, 1), circ = new THREE.CircleGeometry(1, 28);
const cone = new THREE.ConeGeometry(1, 1, 16), pyr = new THREE.ConeGeometry(1, 1, 4), ico = new THREE.IcosahedronGeometry(1, 1), tor = new THREE.TorusGeometry(1, 0.06, 8, 32), cone8 = new THREE.ConeGeometry(1, 1, 8);
type MP = {g: THREE.BufferGeometry; m: any; p?: V3; s?: V3; r?: V3; c?: boolean; rc?: boolean};
const P = ({g, m, p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0], c = true, rc = true}: MP) => <mesh geometry={g} material={m} position={p} scale={s} rotation={r} castShadow={c} receiveShadow={rc} />;
const S3 = (v: number): V3 => [v, v, v];
/** a round bar between two points */
const Seg: React.FC<{a: V3; b: V3; r: number; m: any; c?: boolean}> = ({a, b, r, m, c = true}) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), len = d.length() || 1e-3;
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); return <mesh geometry={cyl} material={m} position={A.clone().add(B).multiplyScalar(0.5)} quaternion={q} scale={[r, len, r]} castShadow={c} />; };
/** a square-section beam between two points (grows from a to b by k) */
const Bm: React.FC<{a: V3; b: V3; w: number; m: any; k?: number; h?: number}> = ({a, b, w, m, k = 1, h}) => { if (k <= 0.001) return null;
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A).multiplyScalar(k), len = d.length() || 1e-3;
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); return <mesh geometry={box} material={m} position={A.clone().add(d.clone().multiplyScalar(0.5))} quaternion={q} scale={[w, len, h ?? w]} castShadow receiveShadow />; };
/** box with UVs in stone-tile units (tile = 4 m x 2 m) so one stone texture fits every wall */
const _bg = new Map<string, THREE.BoxGeometry>();
const ashlar = (w: number, h: number, d: number) => { const key = [w, h, d].map((v) => v.toFixed(2)).join('/'); let g = _bg.get(key); if (g) return g; g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv, f = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const k = i * 4 + j; uv.setXY(k, uv.getX(k) * f[i][0] / 4, uv.getY(k) * f[i][1] / 2); } _bg.set(key, g); return g; };
const SB: React.FC<{m: any; p: V3; s: V3; c?: boolean}> = ({m, p, s, c = true}) => <mesh geometry={ashlar(s[0], s[1], s[2])} material={m} position={p} castShadow={c} receiveShadow />;   // stone block (s = real size)
const _cg = new Map<string, THREE.CylinderGeometry>();
const stoneCyl = (r: number, h: number) => { const key = r.toFixed(2) + '/' + h.toFixed(2); let g = _cg.get(key); if (g) return g; g = new THREE.CylinderGeometry(r, r, h, 24, 1); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2 * Math.PI * r / 4, uv.getY(i) * h / 2); _cg.set(key, g); return g; };

let _M: any = null;
const M = () => { if (_M || typeof document === 'undefined') return _M; const T = lookToon, B = (color: string, o: any = {}) => new THREE.MeshBasicMaterial({color, ...o});
  const groundT = paintGround(); groundT.repeat.set(120, 120); const mudT = paintMud(); mudT.repeat.set(1, 1);
  const stoneT = paintStone('#a9adb5', '#6c707a', 3), stoneW = paintStone('#b8b2a2', '#7a7466', 7), stoneK = paintStone('#9a948a', '#5d5a54', 11), slateT = paintSlate(); slateT.repeat.set(5, 2);
  const planksT = paintPlanks(); const floorT = paintPlanks('#7a5a3a'); floorT.repeat.set(5, 4);
  const cvT = paintCanvas('#e3d4b0'); cvT.repeat.set(6, 1.4); const cvT2 = paintCanvas('#d9c9a6');
  _M = {
    ground: T({color: '#ffffff', map: groundT}), mud: T({color: '#ffffff', map: mudT}), ridge: T({color: '#7b9655'}), grassD: T({color: '#58773c'}),
    stone: T({color: '#ffffff', map: stoneT}), stoneW: T({color: '#ffffff', map: stoneW}), stoneK: T({color: '#ffffff', map: stoneK}), rock: T({color: '#8b8f92'}), rockD: T({color: '#6d7276'}), rockL: T({color: '#a2a6a6'}),
    slate: T({color: '#ffffff', map: slateT}), leadF: T({color: '#8a97a6'}), leadS: T({color: '#ffffff', map: paintLead()}, 1.0), leadRoll: T({color: '#93a0af'}, 1.0),
    wood: T({color: '#9b6a3c'}), woodD: T({color: '#6b4a2c'}), woodL: T({color: '#b98a54'}), planks: T({color: '#ffffff', map: planksT}), floor: T({color: '#ffffff', map: floorT}),
    iron: T({color: '#4a4f58'}, 1.0), steel: T({color: '#c9d0d8'}, 1.2), dark: T({color: '#2a2624'}), black: B('#15110f'),
    red: T({color: '#b8312f'}), gold: T({color: '#e2b23c', emissive: '#4a3408'}, 1.2), blue: T({color: '#2b5aa8'}), white: T({color: '#f4f1ea'}), cream: T({color: '#e3d4b0'}), straw: T({color: '#d8b863'}),
    canvas: T({color: '#ffffff', map: cvT}, 0), canvasW: T({color: '#ffffff', map: cvT2}), skin: T({color: '#d9a679'}), green: T({color: '#4f7a3e'}), greenD: T({color: '#38602f'}), trunk: T({color: '#5a4030'}),
    flame: B('#ff9a2e'), flameY: B('#ffd65a'), glow: B('#ffb35e', {transparent: true, opacity: 0.35, depthWrite: false}), smoke: B('#9a9a9a', {transparent: true, opacity: 0.32, depthWrite: false}),
    dust: B('#c9c2b0', {transparent: true, opacity: 0.55, depthWrite: false}), win: B('#ffe9b0'), winSky: B('#e9f0f4'), shaft: B('#fff3c8', {transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide}),
    lions: T({color: '#ffffff', map: paintBanner('lions'), side: THREE.DoubleSide}), saltire: T({color: '#ffffff', map: paintBanner('saltire'), side: THREE.DoubleSide}),
    whiteF: T({color: '#ffffff', map: paintBanner('white'), side: THREE.DoubleSide}), wolfB: T({color: '#ffffff', map: paintBanner('wolf'), side: THREE.DoubleSide}),
    plan: new THREE.MeshBasicMaterial({map: paintPlan(), toneMapped: false}), map: new THREE.MeshBasicMaterial({map: paintMap(), toneMapped: false}), parch: T({color: '#e8d6a8'}),
    docB: new THREE.MeshBasicMaterial({map: paintDocs('before'), toneMapped: false, side: THREE.DoubleSide}), docA: new THREE.MeshBasicMaterial({map: paintDocs('after'), toneMapped: false, side: THREE.DoubleSide}),
    route: B('#b8312f'), pin: T({color: '#b8312f'}, 1.2), stoneBall: T({color: '#8d9096'}), shadowB: B('#000', {transparent: true, opacity: 0.25, depthWrite: false}),
    skyO: new THREE.MeshBasicMaterial({map: paintSky('overcast'), side: THREE.BackSide, fog: false}), skyD: new THREE.MeshBasicMaterial({map: paintSky('dawn'), side: THREE.BackSide, fog: false}),
    stripe: new Map<string, THREE.Material>(), pen: new Map<string, THREE.Material>(), lab: new Map<string, THREE.Material>(), parchT: new Map<number, THREE.Material>(),
  }; _M.skyO.map.repeat.set(2, 1); _M.skyD.map.repeat.set(2, 1); return _M; };
const stripeMat = (m: any, a: string, b: string) => { const key = a + b; let r = m.stripe.get(key); if (!r) { r = lookToon({color: '#ffffff', map: paintStripes(a, b, 12)}); m.stripe.set(key, r); } return r; };
const penMat = (m: any, text: string, col: string) => { const key = text + col; let r = m.pen.get(key); if (!r) { r = new THREE.MeshBasicMaterial({map: paintPennant(text, col), transparent: true, side: THREE.DoubleSide, toneMapped: false}); m.pen.set(key, r); } return r; };
const labMat = (m: any, l: Label) => { const key = l.text + '|' + (l.sub ?? '') + '|' + (l.tone ?? 'ink'); let r = m.lab.get(key); if (!r) { r = new THREE.MeshBasicMaterial({map: paintLabel(l.text, l.sub, l.tone), transparent: true, depthTest: false, depthWrite: false, toneMapped: false}); m.lab.set(key, r); } return r; };
const parchMat = (m: any, ink: number) => { const q = Math.round(cl(ink) * 24); let r = m.parchT.get(q); if (!r) { r = new THREE.MeshBasicMaterial({map: paintParchment(q / 24), toneMapped: false}); m.parchT.set(q, r); } return r; };

// ---------- cloth: a flag / banner waving from its left edge (geometry updated per frame) ----------
const Cloth: React.FC<{p: V3; w: number; h: number; m: any; f: number; amp?: number; ry?: number; seed?: number}> = ({p, w, h, m, f, amp = 1, ry = 0, seed = 0}) => {
  const geo = React.useMemo(() => new THREE.PlaneGeometry(1, 1, 14, 6), []), base = React.useMemo(() => Array.from(geo.attributes.position.array as Float32Array), [geo]);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) { const bx = base[i * 3] + 0.5, by = base[i * 3 + 1];
    const wave = Math.sin(bx * 7.5 - f * 0.28 + seed) * 0.12 * bx * amp + Math.sin(bx * 3.1 - f * 0.17 + seed * 2 + by * 2) * 0.05 * bx * amp;
    pos.setXYZ(i, bx * w, by * h - bx * h * 0.05 * amp, wave * w); }
  pos.needsUpdate = true; geo.computeVertexNormals();
  return <mesh geometry={geo} material={m} position={p} rotation={[0, ry, 0]} frustumCulled={false} castShadow />;
};
/** pole + cloth */
const FlagPole: React.FC<{p: V3; h: number; w: number; m: any; mat: any; f: number; ry?: number; seed?: number; ch?: number}> = ({p, h, w, m, mat, f, ry = 0, seed = 0, ch}) => (<group position={p}>
  <P g={cyl} m={m.woodD} p={[0, h / 2, 0]} s={[0.06, h, 0.06]} /><P g={sph} m={m.gold} p={[0, h + 0.05, 0]} s={S3(0.1)} />
  <Cloth p={[0.03, h - (ch ?? w * 0.75) / 2 - 0.12, 0]} w={w} h={ch ?? w * 0.75} m={mat} f={f} ry={ry} seed={seed} /></group>);

// ---------- billboard label with optional leader line (always readable, drawn over the scene) ----------
const Label3D: React.FC<{l: Label; cam: THREE.Vector3; m: any}> = ({l, cam, m}) => {
  const d = Math.max(0.5, Math.hypot(cam.x - l.p[0], cam.y - l.p[1], cam.z - l.p[2])), w = d * 0.2 * (l.s ?? 1), dx = cam.x - l.p[0], dy = cam.y - l.p[1], dz = cam.z - l.p[2], hz = Math.hypot(dx, dz);
  return (<group>
    <mesh geometry={pln} material={labMat(m, l)} position={l.p} rotation={new THREE.Euler(-Math.atan2(dy, hz), Math.atan2(dx, dz), 0, 'YXZ')} scale={[w, w / 4, 1]} renderOrder={30} />
    {l.to && <Seg a={l.p} b={l.to} r={Math.max(0.012, d * 0.0016)} m={m.white} c={false} />}
    {l.to && <mesh geometry={sph} material={m.white} position={l.to} scale={S3(Math.max(0.03, d * 0.006))} renderOrder={30} />}</group>);
};

// ---------- trees, rocks, tents, fires ----------
const Tree: React.FC<{p: V3; s?: number; m: any; seed?: number; pine?: boolean}> = ({p, s = 1, m, seed = 0, pine}) => (<group position={p} scale={s} rotation={[0, seed * 2.1, 0]}>
  <P g={cyl} m={m.trunk} p={[0, 1.2, 0]} s={[0.22, 2.4, 0.22]} />
  {pine ? [0, 1, 2].map((i) => <P key={i} g={cone8} m={m.greenD} p={[0, 2.8 + i * 1.3, 0]} s={[1.7 - i * 0.4, 2.2, 1.7 - i * 0.4]} />)
    : [[0, 3.6, 0, 1.9], [0.9, 3.0, 0.3, 1.3], [-0.8, 3.1, -0.3, 1.4], [0.1, 4.6, 0.1, 1.2]].map(([x, y, z, r], i) => <P key={i} g={ico} m={i % 2 ? m.green : m.greenD} p={[x, y, z]} s={S3(r)} />)}</group>);
const Rock: React.FC<{p: V3; s: V3; m: any; r?: number}> = ({p, s, m, r = 0}) => <P g={ico} m={m} p={p} s={s} r={[0, r, 0]} />;
const Tent: React.FC<{p: V3; r: number; h: number; a: string; b: string; m: any; flag?: boolean; f: number; seed?: number; ry?: number}> = ({p, r, h, a, b, m, flag, f, seed = 0, ry = 0}) => (<group position={p} rotation={[0, ry, 0]}>
  <P g={cyl} m={stripeMat(m, a, b)} p={[0, 0.9, 0]} s={[r, 1.8, r]} /><mesh geometry={cone} material={stripeMat(m, a, b)} position={[0, 1.8 + h / 2, 0]} scale={[r * 1.12, h, r * 1.12]} castShadow />
  <P g={box} m={m.dark} p={[0, 0.75, r - 0.01]} s={[0.9, 1.5, 0.06]} c={false} /><P g={cyl} m={m.woodD} p={[0, 1.8 + h + 0.3, 0]} s={[0.04, 0.9, 0.04]} />
  {flag && <Cloth p={[0.03, 1.8 + h + 0.55, 0]} w={0.9} h={0.55} m={m.lions} f={f} seed={seed} />}</group>);
const Fire: React.FC<{p: V3; f: number; m: any; seed?: number}> = ({p, f, m, seed = 0}) => { const fl = 0.8 + 0.25 * Math.sin(f * 0.7 + seed) + 0.15 * Math.sin(f * 1.9 + seed * 3);
  return (<group position={p}>{[0, 1, 2, 3, 4].map((i) => <P key={i} g={cyl} m={m.woodD} p={[Math.cos(i * 1.26) * 0.28, 0.1, Math.sin(i * 1.26) * 0.28]} s={[0.06, 0.6, 0.06]} r={[Math.PI / 2, 0, i * 1.26]} c={false} />)}
    <P g={cone8} m={m.flame} p={[0, 0.4 * fl, 0]} s={[0.26, 0.8 * fl, 0.26]} c={false} rc={false} /><P g={cone8} m={m.flameY} p={[0, 0.3 * fl, 0]} s={[0.14, 0.5 * fl, 0.14]} c={false} rc={false} />
    <P g={circ} m={m.glow} p={[0, 0.03, 0]} s={S3(1.6)} r={[-Math.PI / 2, 0, 0]} c={false} rc={false} />
    {[0, 1, 2].map((i) => { const u = ((f * 0.012) + i / 3) % 1; return <P key={i} g={sph} m={m.smoke} p={[0.2 * Math.sin(u * 6 + i), 0.8 + 2.4 * u, 0.2 * Math.cos(u * 5 + i)]} s={S3(0.14 + 0.4 * u)} c={false} rc={false} />; })}</group>); };
const Barrel: React.FC<{p: V3; m: any}> = ({p, m}) => (<group position={p}><P g={cyl} m={m.wood} p={[0, 0.4, 0]} s={[0.34, 0.8, 0.34]} />{[0.15, 0.65].map((y) => <P key={y} g={cyl} m={m.iron} p={[0, y, 0]} s={[0.355, 0.06, 0.355]} c={false} />)}</group>);
const Crate: React.FC<{p: V3; m: any; s?: number; r?: number}> = ({p, m, s = 1, r = 0}) => <P g={box} m={m.woodL} p={[p[0], 0.3 * s + p[1], p[2]]} s={[0.6 * s, 0.6 * s, 0.6 * s]} r={[0, r, 0]} />;
const SpearRack: React.FC<{p: V3; m: any}> = ({p, m}) => (<group position={p}><P g={box} m={m.woodD} p={[0, 0.45, 0]} s={[2.2, 0.08, 0.5]} /><P g={box} m={m.woodD} p={[0, 0.9, 0.25]} s={[2.2, 0.08, 0.06]} />
  {Array.from({length: 7}, (_, i) => <group key={i}><P g={cyl} m={m.woodL} p={[-0.9 + i * 0.3, 1.5, 0.05 * (i % 2)]} s={[0.025, 2.9, 0.025]} r={[0.06 * (i % 3 - 1), 0, 0.05]} c={false} /><P g={cone8} m={m.steel} p={[-0.9 + i * 0.3 - 0.07, 3.02, 0.05 * (i % 2)]} s={[0.05, 0.22, 0.05]} c={false} /></group>)}</group>);

const Ground: React.FC<{m: any}> = ({m}) => (<group>
  <mesh geometry={pln} material={m.ground} position={[0, 0, -30]} scale={[900, 900, 1]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />
  <P g={pln} m={m.mud} p={[0, 0.012, -30]} s={[7, 38, 1]} r={[-Math.PI / 2, 0, 0]} c={false} />      {/* road from the camp to the gate */}
  {[[-26, -16, 18, 12], [24, -18, 16, 10], [-12, -6, 12, 9], [0, -34, 30, 6]].map(([x, z, w, d], i) => <P key={i} g={pln} m={m.mud} p={[x, 0.014, z]} s={[w, d, 1]} r={[-Math.PI / 2, 0, i]} c={false} />)}
  {Array.from({length: 40}, (_, i) => { const x = -90 + hash(i) * 190, z = 20 - hash(i + 40) * 120, near = Math.abs(x) < 50 && z < -4 && z > -56; if (near) return null; return <Rock key={i} p={[x, 0.2, z]} s={[0.5 + hash(i + 3) * 1.1, 0.3 + hash(i + 5) * 0.6, 0.5 + hash(i + 7) * 1.0]} m={i % 2 ? m.rock : m.rockL} r={hash(i) * 5} />; })}
  {/* the low ridge the camera hides behind in the opening crane shot */}
  <P g={sph} m={m.ridge} p={[0, -3.5, 12]} s={[70, 7, 8]} c={false} />
  {/* far hills + trees */}
  {[[-120, -120, 90, 26], [-40, -150, 110, 34], [70, -140, 100, 28], [150, -110, 80, 24], [-170, -60, 70, 20]].map(([x, z, w, h], i) => <P key={i} g={sph} m={i % 2 ? m.grassD : m.ridge} p={[x, -h * 0.35, z]} s={[w, h, w * 0.7]} c={false} />)}
  {Array.from({length: 22}, (_, i) => { const side = i % 2 ? 1 : -1, x = side * (46 + hash(i) * 40), z = -4 - hash(i + 9) * 52; return <Tree key={i} p={[x, 0, z]} s={0.9 + hash(i + 4) * 0.7} m={m} seed={i} pine={i % 3 === 0} />; })}
</group>);

// ---------- the castle ----------
const Merlons: React.FC<{m: any; x0: number; x1: number; y: number; z: number; step?: number; skip?: [number, number]}> = ({m, x0, x1, y, z, step = 1.8, skip}) => (<>
  {Array.from({length: Math.floor((x1 - x0) / step) + 1}, (_, i) => { const x = x0 + i * step; if (skip && x > skip[0] && x < skip[1]) return null; return <SB key={i} m={m.stone} p={[x, y + 0.45, z]} s={[0.95, 0.9, 0.6]} />; })}</>);
const Tower: React.FC<{m: any; p: V3; r: number; h: number; f: number; seed: number; roofH?: number}> = ({m, p, r, h, f, seed, roofH = 4.6}) => (<group position={p}>
  <mesh geometry={stoneCyl(r, h)} material={m.stone} position={[0, h / 2, 0]} castShadow receiveShadow />
  <P g={cyl} m={m.stone} p={[0, h + 0.18, 0]} s={[r + 0.3, 0.36, r + 0.3]} />
  <mesh geometry={cone} material={m.slate} position={[0, h + 0.36 + roofH / 2, 0]} scale={[r + 0.7, roofH, r + 0.7]} castShadow />
  {[3.5, 7.5].map((y) => <P key={y} g={box} m={m.dark} p={[0, y, r + 0.01]} s={[0.28, 0.9, 0.1]} c={false} />)}
  <FlagPole p={[0, h + 0.36 + roofH - 0.2, 0]} h={2.2} w={1.2} m={m} mat={m.saltire} f={f} seed={seed} /></group>);
const Castle: React.FC<{m: any; f: number; t: CThings}> = ({m, f, t}) => { const z = WALL_Z, hit1 = (t.hit?.n ?? 0) >= 1, hit2 = (t.hit?.n ?? 0) >= 2, open = cl(t.gate ?? 0), hx = HIT_X;
  return (<group>
    {/* front curtain wall with the open hole slot */}
    <SB m={m.stone} p={[-10.25, WALL_H / 2, z]} s={[11.5, WALL_H, 2]} /><SB m={m.stone} p={[(4.5 + hx - 1) / 2, WALL_H / 2, z]} s={[hx - 1 - 4.5, WALL_H, 2]} /><SB m={m.stone} p={[(hx + 1 + 16) / 2, WALL_H / 2, z]} s={[16 - hx - 1, WALL_H, 2]} />
    <SB m={m.stone} p={[hx, (HOLE1[1] - 1) / 2, z]} s={[2, HOLE1[1] - 1, 2]} /><SB m={m.stone} p={[hx, (HOLE1[1] + 1 + WALL_H) / 2, z]} s={[2, WALL_H - HOLE1[1] - 1, 2]} />
    {!hit1 && <SB m={m.stone} p={[hx, HOLE1[1], z]} s={[2, 2, 2]} />}
    <Merlons m={m} x0={-15.5} x1={15.5} y={WALL_H} z={z + 0.7} skip={[-5, 5]} />
    {/* gatehouse */}
    <SB m={m.stone} p={[-3, 5.25, z]} s={[3, 10.5, 5]} /><SB m={m.stone} p={[3, 5.25, z]} s={[3, 10.5, 5]} /><SB m={m.stone} p={[0, 7.35, z]} s={[3, 6.3, 5]} />
    <P g={box} m={m.stoneK} p={[0, 4.35, z + 2.52]} s={[3.6, 0.3, 0.12]} c={false} />
    <Merlons m={m} x0={-4} x1={4} y={10.5} z={z + 2.2} step={1.6} /><Merlons m={m} x0={-4} x1={4} y={10.5} z={z - 2.2} step={1.6} />
    {[-4.1, 4.1].map((x) => <P key={x} g={box} m={m.stone} p={[x, 10.95, z]} s={[0.6, 0.9, 1.6]} />)}
    {[-1, 1].map((s) => <group key={s} position={[s * 1.5, 0, z + 2.3]} rotation={[0, -s * open * 1.65, 0]}>
      <P g={box} m={m.woodD} p={[-s * 0.75, 2.1, 0]} s={[1.5, 4.2, 0.2]} />{[0.8, 2.1, 3.4].map((y) => <P key={y} g={box} m={m.iron} p={[-s * 0.75, y, 0.12]} s={[1.46, 0.16, 0.05]} c={false} />)}</group>)}
    <P g={box} m={m.black} p={[0, 2.1, z - 0.2]} s={[3, 4.2, 0.1]} c={false} rc={false} />
    <Cloth p={[-0.9, 9.2, z + 2.55]} w={1.8} h={1.3} m={m.lions} f={f} amp={0.35} seed={2} />
    <FlagPole p={[0, 10.9, z]} h={3} w={1.5} m={m} mat={m.saltire} f={f} seed={1} />
    {/* towers + inner wall + keep + crag */}
    <Tower m={m} p={[-16.5, 0, z]} r={3.2} h={11.5} f={f} seed={3} /><Tower m={m} p={[16.5, 0, z]} r={3.2} h={11.5} f={f} seed={4} />
    <SB m={m.stone} p={[(-16 + (hx - 1)) / 2, INNER_H / 2, INNER_Z]} s={[hx - 1 + 16, INNER_H, 2]} /><SB m={m.stone} p={[(hx + 1 + 16) / 2, INNER_H / 2, INNER_Z]} s={[16 - hx - 1, INNER_H, 2]} />
    <SB m={m.stone} p={[hx, (HOLE2[1] - 1) / 2, INNER_Z]} s={[2, HOLE2[1] - 1, 2]} /><SB m={m.stone} p={[hx, (HOLE2[1] + 1 + INNER_H) / 2, INNER_Z]} s={[2, INNER_H - HOLE2[1] - 1, 2]} />
    {!hit2 && <SB m={m.stone} p={[hx, HOLE2[1], INNER_Z]} s={[2, 2, 2]} />}
    <Merlons m={m} x0={-15.5} x1={15.5} y={INNER_H} z={INNER_Z + 0.7} />
    <SB m={m.stone} p={[0, 9.5, -64]} s={[14, 19, 8]} /><mesh geometry={pyr} material={m.slate} position={[0, 19 + 2.8, -64]} scale={[10.2, 5.6, 6.2]} rotation={[0, Math.PI / 4, 0]} castShadow />
    {[[-7, -60], [7, -60], [-7, -68], [7, -68]].map(([x, zz], i) => <group key={i}><P g={cyl} m={m.stone} p={[x, 20, zz]} s={[1.1, 4, 1.1]} /><P g={cone8} m={m.slate} p={[x, 23.3, zz]} s={[1.5, 2.6, 1.5]} /></group>)}
    {[[-4, 12], [0, 12], [4, 12], [-4, 15], [4, 15]].map(([x, y], i) => <P key={i} g={box} m={i === 1 ? m.win : m.dark} p={[x, y, -59.95]} s={[0.7, 1.4, 0.1]} c={false} />)}
    <FlagPole p={[0, 24.4, -64]} h={3.2} w={1.8} m={m} mat={m.saltire} f={f} seed={6} />
    {[[-14, -75, 20, 12, 12], [8, -78, 26, 16, 14], [30, -66, 14, 11, 10], [-34, -62, 14, 10, 9], [-48, -52, 12, 9, 8], [46, -55, 14, 9, 9]].map(([x, zz, a, b, c], i) => <Rock key={i} p={[x, b * 0.2, zz]} s={[a, b, c]} m={i % 3 ? m.rock : m.rockD} r={i} />)}
    {[[-24, -49], [24, -49], [-28, -44], [28, -44]].map(([x, zz], i) => <Rock key={i} p={[x, 1.2, zz]} s={[4 + i, 3, 3.5]} m={m.rockL} r={i * 2} />)}
    {/* the impact: rubble at the foot of the wall, flying chips, dust */}
    {hit1 && <group>{Array.from({length: 9}, (_, i) => <SB key={i} m={m.stone} p={[hx + (hash(i) - 0.5) * 3.6, 0.2 + 0.1 * hash(i + 2), z + 1.4 + hash(i + 4) * 1.6]} s={[0.4 + hash(i + 1) * 0.5, 0.3 + hash(i + 6) * 0.4, 0.4 + hash(i + 8) * 0.4]} />)}</group>}
    {t.hit && t.hit.n >= 1 && t.hit.t >= 0 && t.hit.t < 1.6 && (() => { const tt = t.hit!.t, hy = t.hit!.n === 1 ? HOLE1[1] : HOLE2[1], hz = t.hit!.n === 1 ? z + 1 : INNER_Z + 1;
      return <group>
        {Array.from({length: 10}, (_, i) => { const a = hash(i) * 6.28, v = 3 + hash(i + 3) * 5; return <SB key={i} m={m.stone} p={[hx + Math.cos(a) * v * tt * 0.5, Math.max(0.1, hy + 3 * tt * (0.4 + hash(i + 5)) - 9.8 * tt * tt), hz + 0.6 + Math.abs(Math.sin(a)) * v * tt * 0.9]} s={S3(0.22 + 0.18 * hash(i + 1))} />; })}
        {Array.from({length: 7}, (_, i) => <P key={i} g={sph} m={m.dust} p={[hx + (hash(i) - 0.5) * 3 * (0.4 + tt), hy + (hash(i + 3) - 0.3) * 1.8 + tt * 1.2, hz + 0.8 + hash(i + 7) * 2.2 * tt]} s={S3((0.5 + 1.8 * tt + hash(i + 2)) * (1 - 0.4 * cl(tt / 1.6)))} c={false} rc={false} />)}</group>; })()}
    {t.white?.map((p, i) => <FlagPole key={i} p={p} h={2.6} w={1.6} m={m} mat={m.whiteF} f={f} seed={i + 5} />)}
  </group>); };

// ---------- the English camp ----------
const TENTS: [number, number, number, number, string, string, number][] = [[-38, -5, 2.7, 3.0, '#b8312f', '#e8d9b0', 0.3], [-35, -17, 2.4, 2.8, '#e2b23c', '#e8d9b0', 1.1], [-30, -25, 2.6, 2.9, '#b8312f', '#e2b23c', 2.0], [-44, -13, 2.4, 2.7, '#e8d9b0', '#b8312f', 0.4], [-21, -24, 2.7, 3.0, '#b8312f', '#e8d9b0', 0.9],
  [36, -10, 2.7, 3.0, '#e2b23c', '#b8312f', 0.5], [28, -17, 2.4, 2.8, '#b8312f', '#e8d9b0', 1.7], [41, -20, 2.6, 2.9, '#e8d9b0', '#e2b23c', 0.2], [25, -25, 2.4, 2.7, '#b8312f', '#e2b23c', 1.3], [34, -27, 2.7, 3.0, '#e2b23c', '#e8d9b0', 2.4]];
const Camp: React.FC<{m: any; f: number}> = ({m, f}) => (<group>
  {TENTS.map(([x, z, r, h, a, b, ry], i) => <Tent key={i} p={[x, 0, z]} r={r} h={h} a={a} b={b} m={m} f={f} seed={i} ry={ry} flag={i % 2 === 0} />)}
  {/* Edward's pavilion: the biggest tent, red carpet, a lion banner, two spear racks */}
  <Tent p={[-24, 0, -12]} r={3.8} h={4.4} a="#b8312f" b="#e2b23c" m={m} f={f} seed={9} flag />
  <P g={pln} m={m.red} p={[-22, 0.025, -6.6]} s={[3.6, 2.4, 1]} r={[-Math.PI / 2, 0, 0]} c={false} /><P g={pln} m={m.gold} p={[-22, 0.03, -6.6]} s={[3.8, 0.12, 1]} r={[-Math.PI / 2, 0, 0]} c={false} />
  <FlagPole p={[-26, 0, -6]} h={5.6} w={2.6} m={m} mat={m.lions} f={f} seed={4} ch={1.95} /><FlagPole p={[-17, 0, -6.2]} h={5.6} w={2.6} m={m} mat={m.lions} f={f} seed={5} ch={1.95} />
  <SpearRack p={[-14, 0, -10]} m={m} /><SpearRack p={[-29, 0, -13]} m={m} />
  {[[-30, -8], [-34, -21], [31, -21]].map(([x, z], i) => <Fire key={i} p={[x, 0, z]} f={f} m={m} seed={i * 3} />)}
  {[[-32, -13], [-26, -20], [30, -12], [38, -24], [-38, -22], [23, -20]].map(([x, z], i) => <group key={i}><Barrel p={[x, 0, z]} m={m} /><Barrel p={[x + 0.8, 0, z + 0.2]} m={m} /><Crate p={[x + 0.3, 0, z + 1.0]} m={m} s={1.1} r={i} /></group>)}
  {[[-19, -26], [16, -30], [-5, -34], [3, -29]].map(([x, z], i) => <group key={i}><P g={cyl} m={m.straw} p={[x, 0.4, z]} s={[0.55, 0.9, 0.55]} r={[0, 0, Math.PI / 2]} /><P g={cyl} m={m.straw} p={[x + 0.2, 0.9, z + 0.1]} s={[0.55, 0.9, 0.55]} r={[0, 0, Math.PI / 2]} /></group>)}
  {/* pallisade of pointed stakes in front of the engines */}
  {Array.from({length: 26}, (_, i) => <P key={i} g={cone8} m={m.woodL} p={[-34 + i * 2.6, 0.7, -37.5]} s={[0.12, 1.4, 0.12]} c={false} />)}
</group>);
const RailView: React.FC<{m: any; n: number; f: number}> = ({m, n, f}) => { const NAMES = ['APR', 'MEI', 'JUN', 'JUL'], COLS = ['#b8312f', '#2b5aa8', '#c99a1e', '#b8312f'];
  return (<group>{RAIL.map((p, i) => <group key={i}>
    <P g={cyl} m={m.woodD} p={[p[0], 1.7, p[2]]} s={[0.08, 3.4, 0.08]} /><P g={sph} m={m.gold} p={[p[0], 3.45, p[2]]} s={S3(0.1)} />
    {i > 0 && <><Seg a={[RAIL[i - 1][0], 3.1, p[2]]} b={[(RAIL[i - 1][0] + p[0]) / 2, 2.98, p[2]]} r={0.025} m={m.woodD} /><Seg a={[(RAIL[i - 1][0] + p[0]) / 2, 2.98, p[2]]} b={[p[0], 3.1, p[2]]} r={0.025} m={m.woodD} /></>}
    {n > i && (() => { const k = ease((n - i) * 1.2); return <group position={[p[0] + 0.04, 3.1 - 0.45 * k, p[2]]} scale={[k, k, 1]}><Cloth p={[0, 0, 0]} w={2.4} h={1.2} m={penMat(m, NAMES[i], COLS[i])} f={f} amp={0.5} seed={i} /></group>; })()}</group>)}</group>); };

// ---------- the Warwolf ----------
const D2R = Math.PI / 180;
const Warwolf: React.FC<{m: any; t: NonNullable<CThings['ww']>; f: number}> = ({m, t, f}) => {
  const b = cl(t.build), k = (a: number, c: number) => ease((b - a) / (c - a)), kb = k(0, 0.2), kl = k(0.2, 0.5), kx = k(0.5, 0.65), ka = k(0.65, 0.82), kw = k(0.82, 0.93), ks = k(0.93, 1);
  const W = wwPt, phi = armPhi(t.fire), [tu, ty] = tipUY(phi), [su, sy] = shortUY(phi), psi = slingPsi(t.fire) * D2R, st = stoneAt(t.fire);
  const pouchU = tu + SLING * Math.cos(psi), pouchY = Math.max(0.3, ty + SLING * Math.sin(psi));
  if (b <= 0.001) return null;
  const sling = ks > 0.01;
  return (<group>
    {[-1.9, 1.9].map((lat) => <Bm key={lat} a={W(lat, -5, 0.25)} b={W(lat, 5, 0.25)} w={0.5} m={m.woodD} k={kb} />)}
    {[-4.5, 4.5].map((u) => <Bm key={u} a={W(-2.35, u, 0.25)} b={W(2.35, u, 0.25)} w={0.5} m={m.wood} k={kb} />)}
    {[-1.9, 1.9].flatMap((lat) => [-3.6, 3.6].map((u) => <Bm key={lat + '/' + u} a={W(lat, u, 0.4)} b={W(lat, 0, PIV_Y)} w={0.46} m={m.wood} k={kl} />))}
    <Bm a={W(-2.5, 0, PIV_Y)} b={W(2.5, 0, PIV_Y)} w={0.36} m={m.iron} k={kx} /><Bm a={W(-1.9, 1.96, 3.4)} b={W(1.9, 1.96, 3.4)} w={0.3} m={m.woodD} k={kx} />
    {[-1.9, 1.9].map((lat) => <Bm key={lat} a={W(lat, -3.0, 1.3)} b={W(lat, -0.9, 0.3)} w={0.26} m={m.woodD} k={kx} />)}
    {/* the arm: long end up to ARM_L, short end ARM_S, iron bands, hub */}
    {ka > 0.01 && <group position={W(0, 0, PIV_Y)} rotation={[(phi - 90) * D2R, 0, 0]}>
      <P g={box} m={m.wood} p={[0, ARM_L * ka / 2, 0]} s={[0.5, ARM_L * ka, 0.62]} /><P g={box} m={m.woodD} p={[0, -ARM_S * ka / 2, 0]} s={[0.66, ARM_S * ka, 0.78]} />
      {[2, 4, 6.2, 8.4].filter((y) => y < ARM_L * ka - 0.2).map((y) => <P key={y} g={box} m={m.iron} p={[0, y, 0]} s={[0.56, 0.14, 0.68]} c={false} />)}
      <P g={cyl} m={m.iron} p={[0, 0, 0]} s={[0.5, 1.4, 0.5]} r={[0, 0, Math.PI / 2]} c={false} />
      {ka > 0.9 && <P g={sph} m={m.iron} p={[0, ARM_L + 0.1, 0]} s={S3(0.22)} c={false} />}</group>}
    {/* hinged counterweight: planked box heavy with stone, iron straps, two hanger rods */}
    {kw > 0.01 && <group>
      <Seg a={W(-1.1, su, sy)} b={W(-1.1, su, sy - HANG + 0.8)} r={0.07} m={m.iron} /><Seg a={W(1.1, su, sy)} b={W(1.1, su, sy - HANG + 0.8)} r={0.07} m={m.iron} />
      <group position={W(0, su, sy - HANG)} scale={[1, kw, 1]}>
        <P g={box} m={m.planks} s={[3.0, 1.6, 1.8]} />{[-1.0, 0, 1.0].map((x) => <P key={x} g={box} m={m.iron} p={[x, 0, 0]} s={[0.14, 1.66, 1.86]} c={false} />)}
        <P g={box} m={m.rock} p={[0, 0.78, 0]} s={[2.8, 0.24, 1.6]} c={false} />{[-0.9, 0, 0.9].map((x, i) => <P key={x} g={ico} m={m.rockL} p={[x, 1.0, (i - 1) * 0.3]} s={[0.55, 0.38, 0.55]} c={false} />)}</group></group>}
    {/* sling + stone */}
    {sling && <group>
      {[-0.28, 0.28].map((lat) => <Seg key={lat} a={W(lat, tu, ty)} b={W(0, pouchU, pouchY)} r={0.04} m={m.woodD} />)}
      <P g={box} m={m.woodD} p={W(0, pouchU, pouchY)} s={[0.7, 0.14, 0.7]} c={false} />
      <P g={sph} m={m.stoneBall} p={st.p} s={S3(0.55)} /></group>}
    {/* ladder, timber pile and wolf banner while it is being finished */}
    {b < 0.97 && <group><Seg a={W(2.9, 0.9, 0)} b={W(2.9, 0, 6.4)} r={0.05} m={m.woodL} /><Seg a={W(3.4, 0.9, 0)} b={W(3.4, 0, 6.4)} r={0.05} m={m.woodL} />
      {Array.from({length: 8}, (_, i) => { const y = 0.6 + i * 0.75, u = 0.9 * (1 - y / 6.4); return <Seg key={i} a={W(2.9, u, y)} b={W(3.4, u, y)} r={0.035} m={m.woodL} />; })}
      {[0, 1, 2].map((i) => <Bm key={i} a={W(6 + i * 0.2, -4, 0.3 + i * 0.4)} b={W(6 + i * 0.2, 2, 0.3 + i * 0.4)} w={0.42} m={m.woodL} />)}</group>}
    {kw > 0.6 && <FlagPole p={W(0, 0, PIV_Y + 0.2)} h={2.6} w={2.2} m={m} mat={m.wolfB} f={f} seed={7} ch={1.65} />}
  </group>); };

// ---------- the four small mangonels ----------
const Mangonel: React.FC<{m: any; p: V3; t: number; off: number; f: number}> = ({m, p, t, off}) => { const a = mangAt(t, off, p), pu = 1.8;
  const bucketU = 2.8 * Math.cos(a.phi * D2R), bucketY = 1.8 + 2.8 * Math.sin(a.phi * D2R);
  return (<group position={p}>
    {[-0.75, 0.75].map((lat) => <group key={lat}><P g={box} m={m.woodD} p={[lat, 0.12, 0]} s={[0.22, 0.22, 3.6]} /><Bm a={[lat, 0.1, -1.4]} b={[lat, pu, 0]} w={0.18} m={m.wood} /><Bm a={[lat, 0.1, 1.4]} b={[lat, pu, 0]} w={0.18} m={m.wood} /></group>)}
    <Bm a={[-0.95, pu, 0]} b={[0.95, pu, 0]} w={0.16} m={m.iron} />
    <group position={[0, pu, 0]} rotation={[(a.phi - 90) * D2R, 0, 0]}><P g={box} m={m.wood} p={[0, 1.4, 0]} s={[0.2, 2.8, 0.22]} /><P g={box} m={m.woodD} p={[0, -0.4, 0]} s={[0.26, 0.9, 0.3]} /><P g={box} m={m.iron} p={[0, 2.85, 0]} s={[0.4, 0.14, 0.4]} /><P g={box} m={m.dark} p={[0, -0.88, 0]} s={[0.5, 0.4, 0.5]} /></group>
    {!a.ball && a.phi > 150 && <P g={sph} m={m.stoneBall} p={[0, bucketY + 0.15, -bucketU]} s={S3(0.2)} c={false} />}
    {a.ball && <P g={sph} m={m.stoneBall} p={[a.ball[0] - p[0], a.ball[1], a.ball[2] - p[2]]} s={S3(0.2)} c={false} />}
    {a.dust !== undefined && (() => { const d = mangDustPt(p), u = a.dust; return <group>{[0, 1, 2, 3].map((i) => <P key={i} g={sph} m={m.dust} p={[d[0] - p[0] + (hash(i) - 0.5) * 1.6, d[1] - 0.4 + u * 1.2, d[2] - p[2] + 0.4 + hash(i + 3) * 1.4 * u]} s={S3((0.4 + 1.1 * u) * (1 - 0.5 * u))} c={false} rc={false} />)}</group>; })()}
  </group>); };

// ---------- the church: stone nave, tower, lead roof that gets peeled strip by strip ----------
const Church: React.FC<{m: any; t?: {lead: number; rolls: number}; cart?: {x: number}}> = ({m, t, cart}) => { const [cx, , cz] = CHURCH_C, lead = cl(t?.lead ?? 0), rolls = Math.round(t?.rolls ?? 0), ang = Math.atan2(3.4, 3.7), sl = Math.hypot(3.4, 3.7);
  return (<group position={[cx, 0, cz]}>
    <SB m={m.stoneW} p={[0, 2.6, 0]} s={[12.4, 5.2, 7.4]} />
    {[[7.4, 5.8], [5.4, 7.0], [3.4, 8.0], [1.6, 8.7]].map(([w, y], i) => <group key={i}>{[-6.1, 6.1].map((x) => <SB key={x} m={m.stoneW} p={[x, y - 0.35, 0]} s={[0.3, 1.1 + (i === 3 ? 0.2 : 0), w]} />)}</group>)}
    <SB m={m.stoneW} p={[7.9, 5.25, 0]} s={[3.4, 10.5, 3.4]} /><mesh geometry={pyr} material={m.slate} position={[7.9, 13.0, 0]} scale={[2.9, 5, 2.9]} rotation={[0, Math.PI / 4, 0]} castShadow />
    <P g={box} m={m.gold} p={[7.9, 15.9, 0]} s={[0.12, 0.9, 0.12]} /><P g={box} m={m.gold} p={[7.9, 16.0, 0]} s={[0.6, 0.12, 0.12]} />{[[7.9, 8.4], [7.9, 4.5]].map(([x, y], i) => <P key={i} g={box} m={m.dark} p={[x, y, 1.72]} s={[0.7, 1.6, 0.1]} c={false} />)}
    {[-4.5, -1.5, 1.5, 4.5].map((x) => <P key={x} g={box} m={m.dark} p={[x, 3.0, 3.71]} s={[0.7, 2.0, 0.1]} c={false} />)}{[-3, 0, 3].map((x) => <SB key={x} m={m.stoneW} p={[x + 0.0, 1.8, 3.9]} s={[0.6, 3.6, 0.6]} />)}
    <P g={box} m={m.woodD} p={[-6, 1.3, 3.72]} s={[1.3, 2.6, 0.12]} c={false} />
    {/* roof: north slope whole; south slope = rafters + 8 lead strips peeled one after the other */}
    <group position={[0, 8.6, 0]} rotation={[-ang, 0, 0]}><P g={box} m={m.leadF} p={[0, 0.07, -sl / 2]} s={[12.8, 0.14, sl]} /></group>
    <P g={box} m={m.leadF} p={[0, 8.68, 0]} s={[12.8, 0.18, 0.4]} />
    <group position={[0, 8.6, 0]} rotation={[ang, 0, 0]}>
      {Array.from({length: 9}, (_, j) => <P key={j} g={box} m={m.wood} p={[-6.2 + j * 1.55, -0.04, sl / 2]} s={[0.17, 0.17, sl]} c={false} />)}{[0.12, 0.3, 0.5, 0.7, 0.9].map((u) => <P key={u} g={box} m={m.woodD} p={[0, 0.06, sl * u]} s={[12.4, 0.1, 0.16]} c={false} />)}</group>
    {Array.from({length: 8}, (_, i) => { const pk = cl(lead * 8 - i); if (pk >= 1) return null; return <group key={i} position={[-5.425 + i * 1.55, 8.6, 0]} rotation={[ang - pk * (ang + 0.8), 0, 0]}><P g={box} m={m.leadS} p={[0, 0.1, sl / 2]} s={[1.5, 0.14, sl]} /></group>; })}
    {/* scaffold (carpenter's deck) + roof ladder */}
    {[[-4.3, 4.3], [-1.0, 4.3], [-4.3, 5.4], [-1.0, 5.4]].map(([x, z], i) => <Seg key={i} a={[x, 0, z]} b={[x, 3.0, z]} r={0.07} m={m.woodD} />)}
    <P g={box} m={m.planks} p={[-2.65, 3.0, 4.85]} s={[3.6, 0.14, 1.4]} /><Seg a={[-4.3, 1.2, 5.4]} b={[-4.3, 3.0, 4.3]} r={0.05} m={m.woodL} c={false} />
    <Seg a={[3.0, 0, 5.4]} b={[3.0, 5.3, 3.9]} r={0.05} m={m.woodL} /><Seg a={[3.5, 0, 5.4]} b={[3.5, 5.3, 3.9]} r={0.05} m={m.woodL} />
    {Array.from({length: 7}, (_, i) => { const y = 0.7 + i * 0.7, z = 5.4 - 1.5 * (y / 5.3); return <Seg key={i} a={[3.0, y, z]} b={[3.5, y, z]} r={0.035} m={m.woodL} />; })}
    {/* lead rolls: a pile on the ground, the rest on the cart */}
    {Array.from({length: Math.min(rolls, 6)}, (_, i) => <P key={i} g={cyl} m={m.leadRoll} p={[5.3 + ((i % 3) - 1) * 0.62, 0.28 + Math.floor(i / 3) * 0.5, 6.4]} s={[0.28, 1.4, 0.28]} r={[0, 0, Math.PI / 2]} />)}
    {Array.from({length: Math.max(0, Math.min(rolls - 6, 8))}, (_, i) => cart ? <P key={i} g={cyl} m={m.leadRoll} p={[cart.x - cx + ((i % 4) - 1.5) * 0.7, 1.2 + Math.floor(i / 4) * 0.5, 8.0]} s={[0.28, 1.3, 0.28]} r={[Math.PI / 2, 0, 0]} /> : null)}
    {cart && <group position={[cart.x - cx, 0, 8.0]}>
      <P g={box} m={m.woodL} p={[0, 0.85, 0]} s={[3.4, 0.22, 1.7]} />{[-1.7, 1.7].map((x) => <P key={x} g={box} m={m.woodD} p={[x, 1.1, 0]} s={[0.08, 0.5, 1.7]} />)}{[-0.85, 0.85].map((z) => <P key={z} g={box} m={m.woodD} p={[0, 1.1, z]} s={[3.4, 0.5, 0.08]} />)}
      {[-0.95, 0.95].map((z) => <group key={z}><P g={cyl} m={m.wood} p={[0, 0.6, z]} s={[0.6, 0.12, 0.6]} r={[Math.PI / 2, 0, 0]} /><P g={cyl} m={m.iron} p={[0, 0.6, z]} s={[0.62, 0.05, 0.62]} r={[Math.PI / 2, 0, 0]} c={false} /></group>)}
      <Seg a={[-1.6, 0.9, 0.5]} b={[-4.2, 0.7, 0.5]} r={0.06} m={m.woodD} /><Seg a={[-1.6, 0.9, -0.5]} b={[-4.2, 0.7, -0.5]} r={0.06} m={m.woodD} /></group>}
    {[[-9, 7], [11, 6], [-10, -6], [14, -5]].map(([x, z], i) => <Tree key={i} p={[x, 0, z]} s={1.0 + i * 0.1} m={m} seed={i + 20} />)}
    {[[-3, 8.4], [-1.4, 9], [0.6, 8.6]].map(([x, z], i) => <P key={i} g={box} m={m.stoneK} p={[x, 0.45, z]} s={[0.5, 0.9, 0.14]} r={[0, 0.2 * i, 0]} />)}
  </group>); };

// ---------- the interior zone: war tent (plan / route map) or scriptorium ----------
const MAP_W = 3.1, MAP_D = 1.94, TZ = 0.9;
const mapPt = (u: number, v: number): V3 => [(u - 0.5) * MAP_W, 0.985, TZ + (v - 0.5) * MAP_D];
const ROUTES: {k: string; from: [number, number]; via: [number, number]; n: string}[] = [{k: 'brechin', from: MAP_NODES.brechin, via: [0.5, 0.3], n: '5'}, {k: 'dunfermline', from: MAP_NODES.dunfermline, via: [0.42, 0.68], n: '12'}, {k: 'standrews', from: MAP_NODES.standrews, via: [0.55, 0.56], n: '22'}];
const Route: React.FC<{m: any; r: typeof ROUTES[number]; k: number; pin: number}> = ({m, r, k, pin}) => { const a = mapPt(...r.from), v = mapPt(...r.via), e = mapPt(...MAP_NODES.stirling);
  const pts: V3[] = [a, v, e], lens = [Math.hypot(v[0] - a[0], v[2] - a[2]), Math.hypot(e[0] - v[0], e[2] - v[2])], tot = lens[0] + lens[1];
  const segs: [V3, V3][] = []; let run = k * tot;
  for (let i = 0; i < 2; i++) { const d = Math.min(run, lens[i]); if (d <= 0) break; const A = pts[i], B = pts[i + 1], q = d / lens[i]; segs.push([A, [A[0] + (B[0] - A[0]) * q, A[1], A[2] + (B[2] - A[2]) * q]]); run -= d; }
  const head = segs.length ? segs[segs.length - 1][1] : a, hd = segs.length ? Math.atan2(segs[segs.length - 1][1][0] - segs[segs.length - 1][0][0], segs[segs.length - 1][1][2] - segs[segs.length - 1][0][2]) : 0;
  return (<group>
    {segs.map(([A, B], i) => { const dx = B[0] - A[0], dz = B[2] - A[2], L = Math.hypot(dx, dz); return <mesh key={i} geometry={box} material={m.route} position={[(A[0] + B[0]) / 2, A[1], (A[2] + B[2]) / 2]} rotation={[0, Math.atan2(dx, dz), 0]} scale={[0.034, 0.01, L + 0.034]} />; })}
    {k > 0.02 && <mesh geometry={cone8} material={m.route} position={[head[0], head[1] + 0.01, head[2]]} rotation={[Math.PI / 2, 0, hd]} scale={[0.075, 0.13, 0.02]} />}
    {pin > 0.01 && <group position={[a[0], a[1], a[2]]}><P g={sph} m={m.pin} p={[0, 0.12 * (1 + 3 * (1 - ease(pin)) * Math.abs(Math.cos(pin * 9))), 0]} s={S3(0.05)} c={false} /><P g={cyl} m={m.steel} p={[0, 0.04, 0]} s={[0.008, 0.08, 0.008]} c={false} /></group>}
  </group>); };
const Room: React.FC<{m: any; t: NonNullable<CThings['room']>; f: number; cam: THREE.Vector3}> = ({m, t, f, cam}) => { const [rx, rz] = ROOM_C, W = ROOM_W, D = ROOM_Z1 - ROOM_Z0, zc = (ROOM_Z0 + ROOM_Z1) / 2, war = t.kind === 'war'; void cam;
  const wall = war ? m.canvasW : m.stoneK;
  return (<group position={[rx, 0, rz]}>
    <SB m={war ? m.floor : m.stoneK} p={[0, -0.03, zc]} s={[W, 0.1, D]} c={false} />
    {war ? <><P g={box} m={wall} p={[0, ROOM_H / 2, ROOM_Z0]} s={[W, ROOM_H, 0.12]} c={false} /><P g={box} m={wall} p={[-W / 2, ROOM_H / 2, zc]} s={[0.12, ROOM_H, D]} c={false} /><P g={box} m={wall} p={[W / 2, ROOM_H / 2, zc]} s={[0.12, ROOM_H, D]} c={false} />
      <P g={box} m={m.red} p={[0, 0.45, ROOM_Z0 + 0.08]} s={[W, 0.9, 0.06]} c={false} /><P g={box} m={m.red} p={[-W / 2 + 0.08, 0.45, zc]} s={[0.06, 0.9, D]} c={false} /><P g={box} m={m.red} p={[W / 2 - 0.08, 0.45, zc]} s={[0.06, 0.9, D]} c={false} />
      <P g={box} m={m.gold} p={[0, 0.92, ROOM_Z0 + 0.1]} s={[W, 0.07, 0.04]} c={false} /><P g={box} m={m.gold} p={[0, ROOM_H - 0.2, ROOM_Z0 + 0.1]} s={[W, 0.12, 0.04]} c={false} /></>
      : <><SB m={wall} p={[0, ROOM_H / 2, ROOM_Z0]} s={[W, ROOM_H, 0.3]} c={false} /><SB m={wall} p={[-W / 2, ROOM_H / 2, zc]} s={[0.3, ROOM_H, D]} c={false} /><SB m={wall} p={[W / 2, ROOM_H / 2, zc]} s={[0.3, ROOM_H, D]} c={false} /></>}
    {t.table !== 'map' && <><P g={box} m={m.cream} p={[0, ROOM_H, zc]} s={[W, 0.1, D]} c={false} />
    {[-3, 3].map((x) => <P key={x} g={box} m={m.win} p={[x, ROOM_H - 0.08, 1.2]} s={[1.5, 0.05, 0.4]} c={false} />)}</>}
    {war ? <group>
      {/* the table: plan or route map on top */}
      <P g={box} m={m.planks} p={[0, 0.93, TZ]} s={[3.5, 0.08, 2.0]} />{[[-1.55, 0.2], [1.55, 0.2], [-1.55, 1.6], [1.55, 1.6]].map(([x, z], i) => <P key={i} g={box} m={m.woodD} p={[x, 0.45, z]} s={[0.16, 0.9, 0.16]} />)}
      <mesh geometry={pln} material={t.table === 'map' ? m.map : m.plan} position={[0, 0.975, TZ]} rotation={[-Math.PI / 2, 0, 0]} scale={[MAP_W, MAP_D, 1]} />
      {t.table !== 'map' && [[0.234, 0.594], [0.30, 0.62], [0.65, 0.60], [0.73, 0.58], [0.566, 0.5625]].map(([u, v], i) => { const k = ease(((t.plan ?? 1) * 5.4) - i); if (k <= 0) return null; const p = mapPt(u, v); return <group key={i} position={[p[0], p[1], p[2]]} scale={k}><P g={box} m={i === 4 ? m.gold : m.woodL} p={[0, 0.06, 0]} s={i === 4 ? [0.2, 0.12, 0.2] : [0.12, 0.1, 0.12]} /><P g={cone8} m={m.red} p={[0, 0.2, 0]} s={[0.04, 0.16, 0.04]} /></group>; })}
      {t.table === 'map' && ROUTES.map((r, i) => <Route key={r.k} m={m} r={r} k={ease(cl(((t.route ?? 0) * 3.2 - i * 0.95) / 1.1))} pin={cl((t.pins ?? 0) - i)} />)}
      {t.table === 'map' && <group><P g={cyl} m={m.red} p={[mapPt(...MAP_NODES.stirling)[0], 1.06, mapPt(...MAP_NODES.stirling)[2]]} s={[0.05, 0.15, 0.05]} /></group>}
      {/* brazier, chest, stools, banner, pole */}
      <group position={[4.6, 0, 0.6]}><P g={cyl} m={m.iron} p={[0, 0.5, 0]} s={[0.06, 1.0, 0.06]} /><P g={cyl} m={m.iron} p={[0, 1.0, 0]} s={[0.42, 0.2, 0.42]} /><P g={cone8} m={m.flame} p={[0, 1.3 + 0.05 * Math.sin(f * 0.6), 0]} s={[0.24, 0.5 + 0.1 * Math.sin(f * 0.8), 0.24]} c={false} /><P g={cone8} m={m.flameY} p={[0, 1.22, 0]} s={[0.13, 0.34, 0.13]} c={false} /><P g={circ} m={m.glow} p={[0, 0.02, 0]} s={S3(1.5)} r={[-Math.PI / 2, 0, 0]} c={false} /></group>
      <P g={box} m={m.woodD} p={[-4.6, 0.3, -3.4]} s={[1.1, 0.6, 0.65]} />{[-0.3, 0.3].map((x) => <P key={x} g={box} m={m.iron} p={[-4.6 + x, 0.3, -3.4]} s={[0.1, 0.64, 0.68]} c={false} />)}
      {[[-3.0, 3.6], [3.0, 3.4]].map(([x, z], i) => <P key={i} g={cyl} m={m.woodL} p={[x, 0.3, z]} s={[0.3, 0.6, 0.3]} />)}
      <mesh geometry={pln} material={m.lions} position={[0, 2.5, ROOM_Z0 + 0.1]} scale={[2.4, 1.8, 1]} /><P g={box} m={m.gold} p={[0, 3.45, ROOM_Z0 + 0.1]} s={[2.6, 0.08, 0.06]} c={false} />
    </group> : <group>
      {/* scriptorium: arched window with a light shaft, two writing desks, shelves of scrolls, candles */}
      <P g={box} m={m.winSky} p={[-W / 2 + 0.2, 2.5, 2.4]} s={[0.05, 2.5, 1.6]} c={false} rc={false} /><P g={cyl} m={m.winSky} p={[-W / 2 + 0.2, 3.75, 2.4]} s={[0.8, 0.05, 0.8]} r={[0, 0, Math.PI / 2]} c={false} rc={false} />
      <P g={box} m={m.shaft} p={[-W / 2 + 1.8, 1.7, 2.7]} s={[3.0, 0.04, 1.5]} r={[0, 0, -0.62]} c={false} rc={false} />
      {[[-1.4, 0.9], [1.5, 0.9]].map(([x, z], i) => <group key={i} position={[x, 0, z]}>{[[-0.75, -0.4], [0.75, -0.4], [-0.75, 0.4], [0.75, 0.4]].map(([lx, lz], j) => <P key={j} g={box} m={m.woodD} p={[lx, 0.45, lz]} s={[0.12, 0.9, 0.12]} />)}
        <P g={box} m={m.planks} p={[0, 0.95, 0]} s={[1.8, 0.08, 1.0]} r={[0.22, 0, 0]} /><P g={cyl} m={m.dark} p={[0.62, 1.04, -0.3]} s={[0.05, 0.1, 0.05]} /><P g={cyl} m={m.cream} p={[-0.7, 1.08, -0.3]} s={[0.035, 0.2, 0.035]} /><P g={cone8} m={m.flame} p={[-0.7, 1.22 + 0.02 * Math.sin(f * 0.9 + i), -0.3]} s={[0.03, 0.09, 0.03]} c={false} /><P g={circ} m={m.glow} p={[-0.7, 1.2, -0.3]} s={S3(0.35)} c={false} rc={false} />
        <mesh geometry={pln} material={i === 0 ? parchMat(m, t.ink ?? 0) : m.parch} position={[0.05, 1.0, 0.02]} rotation={[-Math.PI / 2 + 0.22, 0, 0]} scale={[0.95, 0.85, 1]} /></group>)}
      {[0, 1, 2].map((r) => <group key={r}><P g={box} m={m.woodD} p={[0, 0.9 + r * 0.9, ROOM_Z0 + 0.45]} s={[8.6, 0.07, 0.6]} />{Array.from({length: 16}, (_, i) => <P key={i} g={cyl} m={i % 3 === 0 ? m.cream : i % 3 === 1 ? m.parch : m.straw} p={[-3.9 + i * 0.52, 1.04 + r * 0.9, ROOM_Z0 + 0.45]} s={[0.07, 0.4, 0.07]} r={[0, 0, Math.PI / 2]} c={false} />)}</group>)}
      {t.docs && [[-1.15, m.docB], [1.15, m.docA]].map(([x, mt], i) => <group key={i}><mesh geometry={pln} material={mt as any} position={[x as number, 1.75, 0.55]} scale={[1.5, 1.5, 1]} /><P g={box} m={m.woodD} p={[x as number, 0.9, 0.5]} s={[0.1, 1.8, 0.1]} /><P g={box} m={m.woodD} p={[x as number, 1.75, 0.5]} s={[1.6, 1.6, 0.05]} c={false} /></group>)}
    </group>}
  </group>); };

// ---------- hand-held items ----------
const ItemView: React.FC<{it: Item; f: number; cam: THREE.Vector3; people: PersonP[]; m: any}> = ({it, f, cam, people, m}) => {
  let p: V3 = it.p ?? [0, 0, 0];
  if (it.hold) { const who = people.find((q) => q.who === it.hold!.who); if (!who) return null; const q = charPts(who, f, cam, null); const h = it.hold.h === 'L' ? q.handL : q.handR; p = [h.x, h.y, h.z]; }
  const s = it.s ?? 1, t = it.t ?? 0, face = Math.atan2(cam.x - p[0], cam.z - p[2]) + (it.ry ?? 0), rz = it.rz ?? 0;
  switch (it.k) {
    case 'flag': return <group position={p} rotation={[0, face, rz]} scale={s}><P g={cyl} m={m.woodL} p={[0, 0.3, 0]} s={[0.022, 1.7, 0.022]} /><P g={sph} m={m.gold} p={[0, 1.17, 0]} s={S3(0.04)} /><Cloth p={[0.012, 0.95, 0]} w={0.95} h={0.62} m={m.whiteF} f={f} amp={0.7 + t} seed={3} /></group>;
    case 'scroll': return <group position={p} rotation={[0, face, rz]} scale={s}><P g={cyl} m={m.cream} p={[0, 0, 0]} s={[0.045, 0.34, 0.045]} r={[0, 0, Math.PI / 2]} /><P g={cyl} m={m.red} p={[0, 0, 0]} s={[0.05, 0.04, 0.05]} r={[0, 0, Math.PI / 2]} c={false} /></group>;
    case 'quill': return <group position={p} rotation={[0, face, rz]} scale={s}><P g={cyl} m={m.cream} p={[0, 0.07, 0]} s={[0.006, 0.16, 0.006]} /><P g={cone} m={m.white} p={[0.015, 0.2, 0]} s={[0.04, 0.2, 0.01]} r={[0, 0, -0.25]} c={false} /></group>;
    case 'hammer': return <group position={p} rotation={[0, face, rz]} scale={s}><P g={cyl} m={m.woodL} p={[0, 0.0, 0]} s={[0.02, 0.36, 0.02]} /><P g={box} m={m.iron} p={[0, 0.2, 0]} s={[0.2, 0.08, 0.08]} /></group>;
    case 'sword': return <group position={p} rotation={[0, face, rz]} scale={s}><P g={box} m={m.steel} p={[0, 0.42, 0]} s={[0.04, 0.8, 0.012]} /><P g={box} m={m.gold} p={[0, 0.02, 0]} s={[0.26, 0.04, 0.04]} /><P g={cyl} m={m.woodD} p={[0, -0.1, 0]} s={[0.02, 0.2, 0.02]} /></group>;
    case 'beam': return <group position={p} rotation={[0, face, rz]} scale={s}><P g={box} m={m.woodL} p={[0, 0, 0]} s={[0.14, 0.12, 1.9]} /></group>;
    case 'plank': return <group position={p} rotation={[0, face, rz]} scale={s}><P g={box} m={m.planks} p={[0, 0, 0]} s={[0.3, 0.05, 1.2]} /></group>;
    case 'roll': return <group position={p} rotation={[0, face, rz]} scale={s}><P g={cyl} m={m.leadRoll} p={[0, 0, 0]} s={[0.13, 0.5, 0.13]} r={[0, 0, Math.PI / 2]} /></group>;
    case 'torch': return <group position={p} rotation={[0, face, rz]} scale={s}><P g={cyl} m={m.woodD} p={[0, 0.1, 0]} s={[0.025, 0.5, 0.025]} /><P g={cone8} m={m.flame} p={[0, 0.42 + 0.03 * Math.sin(f * 0.8), 0]} s={[0.07, 0.2, 0.07]} c={false} /></group>;
  }
  return null; };

const Sky: React.FC<{kind: 'overcast' | 'dawn'; cam: THREE.Vector3; m: any}> = ({kind, cam, m}) => <mesh position={[cam.x, 55, cam.z]} material={kind === 'dawn' ? m.skyD : m.skyO}><cylinderGeometry args={[190, 190, 150, 48, 1, true]} /></mesh>;

/** the whole kit: the static world is always present (zones are far apart); the stage only supplies what moves */
export const CastleView: React.FC<{t: CThings; f?: number; cam?: THREE.Vector3; people?: PersonP[]}> = ({t, f = 0, cam, people = []}) => { const m = M(); if (!m) return null; const c = cam ?? new THREE.Vector3(0, 1.5, 10);
  return (<>
    <Sky kind={t.sky ?? 'overcast'} cam={c} m={m} />
    <Ground m={m} /><Castle m={m} f={f} t={t} /><Camp m={m} f={f} />
    <Warwolf m={m} t={t.ww ?? {build: 1, fire: -1}} f={f} />
    {MANG.map((q, i) => <Mangonel key={i} m={m} p={q.p} t={t.mang?.t ?? -1} off={q.off} f={f} />)}
    <Church m={m} t={t.church} cart={t.cart} />
    <RailView m={m} n={t.rail ?? 0} f={f} />
    {t.room && <Room m={m} t={t.room} f={f} cam={c} />}
    {t.items?.map((it, i) => <ItemView key={i} it={it} f={f} cam={c} people={people} m={m} />)}
    {t.labels?.map((l, i) => <Label3D key={i} l={l} cam={c} m={m} />)}
  </>); };
