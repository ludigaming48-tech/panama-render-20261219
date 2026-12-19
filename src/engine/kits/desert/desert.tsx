// ENGINE kit "desert" (video 7, wet sand): an open Egyptian valley (sand, dunes, palms, mud-brick houses, Nile, pyramids), a quarry with the colossus, a painted tomb
// courtyard, a bright physics lab, an "inside the sand" grain world and a beach. Flat toon materials like the other kits; every moving prop is a pure
// function of the story's stage (state in, picture out). Murals / dials / charts are vector-painted canvases (HD, unlit = no blur).
import React from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import {charPts} from '../../camera/camera';
import type {PersonP} from '../../chars/rig';
import {paintSand, paintWet, paintSky, paintFace, paintMural, paintHiero, paintDial, paintChart, paintBoard, paintBackdrop} from './desertTex';
import {QUARRY_C, TOMB_C, LAB_C, GRAIN_C, BEACH_C, PANEL_W, PANEL_H, PANEL_Y, TOMB_BACK_Z, PANEL_X, LAB_W, LAB_Z0, LAB_Z1, LAB_H, SLEDGE_L, type DThings, type Item, type V3} from './desertGeom';
export {desertSolids, staticSolids} from './desertGeom';

const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const cyl = new THREE.CylinderGeometry(1, 1, 1, 16), sph = new THREE.SphereGeometry(1, 14, 10), box = new THREE.BoxGeometry(1, 1, 1), pln = new THREE.PlaneGeometry(1, 1), circ = new THREE.CircleGeometry(1, 28);
const cone = new THREE.ConeGeometry(1, 1, 16), pyr = new THREE.ConeGeometry(1, 1, 4), taper = new THREE.CylinderGeometry(0.62, 1, 1, 16), ico = new THREE.IcosahedronGeometry(1, 1), tor = new THREE.TorusGeometry(1, 0.06, 8, 32);
type MP = {g: THREE.BufferGeometry; m: any; p?: V3; s?: V3; r?: V3; c?: boolean; rc?: boolean};
const P = ({g, m, p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0], c = true, rc = true}: MP) => <mesh geometry={g} material={m} position={p} scale={s} rotation={r} castShadow={c} receiveShadow={rc} />;
const S3 = (v: number): V3 => [v, v, v];
const Seg: React.FC<{a: V3; b: V3; r: number; m: any}> = ({a, b, r, m}) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), len = d.length() || 1e-3;
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); const mid = A.clone().add(B).multiplyScalar(0.5);
  return <mesh geometry={cyl} material={m} position={mid} quaternion={q} scale={[r, len, r]} castShadow />; };
let _M: any = null;
const M = () => { if (_M || typeof document === 'undefined') return _M; const T = lookToon, B = (color: string, o: any = {}) => new THREE.MeshBasicMaterial({color, ...o});
  const sandT = paintSand(true); sandT.repeat.set(70, 70);
  _M = {
    sand: T({color: '#ffffff', map: sandT}), sandL: T({color: '#e9c07f'}), sandD: T({color: '#d9a863'}), sandP: T({color: '#f1d79a'}), wetS: T({color: '#8a5d34'}), cliff: T({color: '#ecd0a2'}), cliffD: T({color: '#d6b583'}),
    stone: T({color: '#efe2c2'}), stoneD: T({color: '#d9c79c'}), gold: T({color: '#e2b23c', emissive: '#4a3408'}, 1.2), blue: T({color: '#1f4e9a'}), turq: T({color: '#2bb3a6'}), red: T({color: '#c4492f'}), linen: T({color: '#f6efe0'}),
    wood: T({color: '#9a6a3a'}), woodD: T({color: '#6b4a2c'}), rope: T({color: '#5a3b22'}), mud: T({color: '#d2a878'}), mudD: T({color: '#9a7048'}), green: T({color: '#5da05a'}), greenD: T({color: '#3f7a45'}), reed: T({color: '#8fb85a'}),
    water: T({color: '#3aa6c8', emissive: '#0d4458'}, 1.2), nile: B('#4fb0cc'), foam: B('#ffffff', {transparent: true, opacity: 0.8}), blob: B('#000', {transparent: true, opacity: 0.28, depthWrite: false}), dust: B('#e8cfa0', {transparent: true, opacity: 0.4, depthWrite: false}),
    jet: B('#29a8e6'), drop: B('#8fd8f6'), smoke: B('#9a9590', {transparent: true, opacity: 0.35, depthWrite: false}), chip: T({color: '#efe2c2'}),
    wetBlob: new THREE.MeshBasicMaterial({color: '#7a5028', map: paintWet(), transparent: true, opacity: 0.82, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2}),
    face: new THREE.MeshBasicMaterial({map: paintFace(), transparent: true}), mural: [0, 1, 2].map((i) => new THREE.MeshBasicMaterial({map: paintMural(i as 0 | 1 | 2), toneMapped: false})),
    hieroT: T({map: paintHiero(512, 128, 3)}), hieroW: new THREE.MeshBasicMaterial({map: paintHiero(1024, 128, 7)}),
    slab: T({color: '#d6bd8f'}), slabD: T({color: '#bfa273'}), steelL: T({color: '#dfe6ee', emissive: '#1b2430'}, 1.1), steelD: T({color: '#8b97a3'}), dark: T({color: '#33302f'}), white: T({color: '#fbfdfd', emissive: '#262a2a'}), labWall: T({color: '#b9e3de'}), labDado: T({color: '#2b8f8a'}),
    labFloor: T({color: '#5d7a90'}), glass: B('#bfe3ee', {transparent: true, opacity: 0.28, depthWrite: false}), orange: T({color: '#e2762f'}), lamp: B('#ffffff'), tealM: T({color: '#3aa6a0'}), yellow: T({color: '#f2c230'}),
    dial: new THREE.MeshBasicMaterial({map: paintDial()}), board: new THREE.MeshBasicMaterial({map: paintBoard()}), backdrop: new THREE.MeshBasicMaterial({map: paintBackdrop(), side: THREE.BackSide, fog: false}),
    grain: [0, 1, 2, 3].map((i) => T({color: ['#e6b86e', '#dba55a', '#efc884', '#d19a50'][i]})), bridge: B('#1f9ee6', {transparent: true, opacity: 0.95}), backFloor: T({color: '#0a2f44'}),
    beachSand: T({color: '#f4dea4'}), beachWet: T({color: '#d3b27a'}), sea: T({color: '#2fb6c9', emissive: '#0a4650'}, 1.1), seaD: T({color: '#1f9ab5'}),
    skyE: new THREE.MeshBasicMaterial({map: paintSky('egypt'), side: THREE.BackSide, fog: false}), skyP: new THREE.MeshBasicMaterial({map: paintSky('plain'), side: THREE.BackSide, fog: false}),
    chart: new Map<number, THREE.Material>(),
  }; _M.skyE.map.repeat.set(2, 1); _M.skyP.map.repeat.set(2, 1); return _M; };
const chartMat = (m: any, t: number) => { const q = Math.round(cl(t) * 40); let r = m.chart.get(q); if (!r) { r = new THREE.MeshBasicMaterial({map: paintChart(q / 40), toneMapped: false}); m.chart.set(q, r); } return r; };

// ---------- the colossus (4.4 m seated figure facing +x) ----------
const Statue: React.FC<{m: any; k?: number}> = ({m, k = 1}) => (<group scale={k}>
  <P g={box} m={m.stoneD} p={[0, 0.15, 0]} s={[1.9, 0.3, 2.2]} /><P g={box} m={m.stone} p={[-0.1, 0.75, 0]} s={[1.5, 0.9, 1.5]} />
  <P g={box} m={m.stone} p={[0.4, 1.35, 0.0]} s={[0.9, 0.3, 1.5]} /><P g={box} m={m.stone} p={[-0.2, 1.95, 0]} s={[0.95, 1.5, 1.45]} />
  <P g={box} m={m.stoneD} p={[0.45, 1.75, 0.68]} s={[0.35, 0.3, 0.42]} /><P g={box} m={m.stoneD} p={[0.45, 1.75, -0.68]} s={[0.35, 0.3, 0.42]} />
  {[-1, 1].map((s) => <P key={s} g={box} m={m.stoneD} p={[0.25, 1.55, s * 0.78]} s={[0.4, 0.28, 0.3]} />)}
  <P g={box} m={m.red} p={[0.28, 1.25, 0]} s={[0.4, 0.1, 1.4]} c={false} />
  <P g={box} m={m.stone} p={[-0.2, 3.0, 0]} s={[0.55, 0.3, 0.5]} />
  <group position={[-0.15, 3.55, 0]}>
    <P g={sph} m={m.stone} p={[0.05, 0, 0]} s={[0.55, 0.6, 0.52]} />
    <P g={box} m={m.gold} p={[-0.05, 0.35, 0]} s={[0.95, 0.5, 1.12]} /><P g={box} m={m.blue} p={[-0.04, 0.35, 0]} s={[0.97, 0.12, 1.14]} c={false} /><P g={box} m={m.blue} p={[-0.04, 0.58, 0]} s={[0.97, 0.1, 1.14]} c={false} />
    {[-1, 1].map((s) => <group key={s}><P g={box} m={m.gold} p={[0.2, -0.45, s * 0.62]} s={[0.45, 0.95, 0.2]} /><P g={box} m={m.blue} p={[0.2, -0.3, s * 0.62]} s={[0.47, 0.1, 0.22]} c={false} /><P g={box} m={m.blue} p={[0.2, -0.62, s * 0.62]} s={[0.47, 0.1, 0.22]} c={false} /></group>)}
    <mesh material={m.face} geometry={pln} position={[0.585, -0.02, 0]} rotation={[0, Math.PI / 2, 0]} scale={[0.82, 1.02, 1]} />
  </group></group>);
const Sledge: React.FC<{m: any; x: number; z: number; statue: boolean; slip: number}> = ({m, x, z, statue, slip}) => (<group position={[x, 0, z]}>
  {[-0.72, 0.72].map((s) => <group key={s}><P g={box} m={m.wood} p={[0, 0.16, s]} s={[SLEDGE_L, 0.3, 0.34]} /><P g={box} m={m.wood} p={[SLEDGE_L / 2 + 0.12, 0.3, s]} s={[0.42, 0.2, 0.34]} r={[0, 0, 0.55]} /></group>)}
  {[-2, -1, 0, 1, 2].map((i) => <P key={i} g={box} m={m.woodD} p={[i * 0.9, 0.4, 0]} s={[0.3, 0.2, 1.95]} />)}
  <P g={box} m={m.wood} p={[0, 0.54, 0]} s={[4.3, 0.1, 1.7]} />
  {[-1, 1].map((s) => <P key={s} g={box} m={m.woodD} p={[SLEDGE_L / 2 - 0.1, 0.62, s * 0.3]} s={[0.16, 0.5, 0.16]} />)}
  <Seg a={[SLEDGE_L / 2 - 0.1, 0.8, -0.3]} b={[SLEDGE_L / 2 - 0.1, 0.8, 0.3]} r={0.045} m={m.rope} />
  {statue && <group position={[0, 0.59, 0]}><Statue m={m} />{[0.4, 1.2].map((y) => <mesh key={y} geometry={tor} material={m.rope} position={[-0.1, y, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.0, 1.0, 5]} castShadow />)}</group>}
  {slip > 0 && [0, 1, 2].map((i) => <P key={i} g={sph} m={m.dust} p={[SLEDGE_L / 2 + 0.2 + i * 0.35, 0.18 + i * 0.12, (i - 1) * 0.5]} s={S3(0.35 + 0.2 * slip)} c={false} />)}
</group>);
const Heap: React.FC<{m: any; x: number; z: number; k: number}> = ({m, x, z, k}) => (<group position={[x, 0, z]}>
  <P g={sph} m={m.sandL} p={[0, 0, 0]} s={[0.2 + 0.95 * k, 0.1 + 1.25 * k, 1.1 + 0.55 * k]} />
  <P g={sph} m={m.sandP} p={[0.12 * k, 0.1 * k, 0]} s={[0.12 + 0.65 * k, 0.1 + 0.95 * k, 0.8 + 0.4 * k]} c={false} />
  {k > 0.3 && [0, 1, 2, 3, 4].map((i) => <P key={i} g={sph} m={m.sandL} p={[(hash(i) - 0.5) * 1.6 * k, 0.04, (hash(i + 5) - 0.5) * 2.2]} s={S3(0.09 + 0.05 * hash(i + 2))} c={false} />)}
</group>);
const Palm: React.FC<{p: V3; s?: number; m: any; seed?: number}> = ({p, s = 1, m, seed = 0}) => (<group position={p} scale={s} rotation={[0, seed * 2.4, 0]}>
  <mesh geometry={taper} material={m.mudD} position={[0.2, 2.4, 0]} scale={[0.18, 4.8, 0.18]} rotation={[0, 0, -0.07]} castShadow />
  <group position={[0.5, 4.8, 0]}>{[0, 1, 2, 3, 4, 5, 6].map((i) => { const a = i * 0.9 + seed; return <group key={i} rotation={[0, a, 0]}><mesh geometry={cone} material={m.green} position={[1.0, -0.1, 0]} rotation={[0, 0, -1.35]} scale={[0.22, 2.2, 0.05]} castShadow /></group>; })}
    <P g={sph} m={m.greenD} s={S3(0.2)} /></group></group>);
const House: React.FC<{p: V3; w: number; h: number; d: number; m: any}> = ({p, w, h, d, m}) => (<group position={p}>
  <P g={box} m={m.mud} p={[0, h / 2, 0]} s={[w, h, d]} /><P g={box} m={m.mudD} p={[0, h + 0.1, 0]} s={[w + 0.2, 0.2, d + 0.2]} /><P g={box} m={m.dark} p={[0, h * 0.35, d / 2 + 0.01]} s={[0.7, h * 0.7, 0.04]} c={false} />
  <P g={box} m={m.linen} p={[w * 0.28, h * 0.7, d / 2 + 0.01]} s={[0.45, 0.4, 0.04]} c={false} /></group>);

const Valley: React.FC<{m: any}> = ({m}) => (<group>
  {/* ground + dunes */}
  <mesh geometry={pln} material={m.sand} position={[100, 0, 0]} scale={[900, 900, 1]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow />
  {Array.from({length: 46}, (_, i) => { const x = -140 + hash(i) * 420, z = (hash(i + 50) < 0.55 ? -1 : 1) * (22 + hash(i + 9) * 110);
    const nearZone = [QUARRY_C[0], TOMB_C[0], LAB_C[0], GRAIN_C[0], BEACH_C[0]].some((zx) => Math.abs(x - zx) < 22 && Math.abs(z) < 30); if (nearZone || (z < 0 && z > -100 && x > -50 && x < 80)) return null;
    return <P key={i} g={sph} m={i % 2 ? m.sandL : m.sandD} p={[x, -0.5, z]} s={[10 + hash(i + 3) * 18, 2.0 + hash(i + 7) * 2.4, 6 + hash(i + 11) * 9]} r={[0, hash(i + 13) * 3, 0]} c={false} />; })}
  {Array.from({length: 40}, (_, i) => { const x = -60 + hash(i + 100) * 170, z = (hash(i + 140) - 0.5) * 50; if (Math.abs(z) < 4 && x > -30 && x < 45) return null; return i % 3 ? <P key={i} g={ico} m={m.cliffD} p={[x, 0.1, z]} s={[0.4 + hash(i) * 0.7, 0.3 + hash(i + 3) * 0.4, 0.4 + hash(i + 5) * 0.6]} /> : <P key={i} g={cone} m={m.reed} p={[x, 0.2, z]} s={[0.12, 0.45, 0.12]} c={false} />; })}
  {/* Nile valley: river, banks, reeds, palms, mud-brick houses */}
  <P g={pln} m={m.nile} p={[60, 0.03, -78]} s={[420, 30, 1]} r={[-Math.PI / 2, 0, 0]} c={false} />
  {[-30, 0, 30, 60].map((x, i) => <P key={i} g={pln} m={m.foam} p={[x, 0.05, -72 + i % 2 * 12]} s={[12, 0.3, 1]} r={[-Math.PI / 2, 0, 0]} c={false} rc={false} />)}
  {Array.from({length: 26}, (_, i) => <Palm key={i} p={[-70 + i * 9 + hash(i) * 4, 0, -58 - hash(i + 4) * 8]} s={0.9 + hash(i + 8) * 0.5} m={m} seed={i} />)}
  {[[-20, -48], [4, -52], [30, -46], [-45, -50], [52, -49]].map(([x, z], i) => <House key={i} p={[x, 0, z]} w={4 + (i % 2)} h={2.6} d={3.4} m={m} />)}
  {Array.from({length: 24}, (_, i) => <P key={i} g={cone} m={m.reed} p={[-60 + i * 6 + hash(i) * 3, 0.5, -64 + hash(i + 2) * 2]} s={[0.1, 1.2, 0.1]} c={false} />)}
  {/* pyramids on the far horizon */}
  {[[-45, -190, 62, 52], [18, -215, 80, 68], [92, -200, 46, 38]].map(([x, z, w, h], i) => <P key={i} g={pyr} m={m.cliff} p={[x, h / 2, z]} s={[w, h, w]} r={[0, Math.PI / 4, 0]} c={false} />)}
  <P g={box} m={m.cliffD} p={[40, 18, -260]} s={[600, 36, 20]} c={false} />
</group>);
const Quarry: React.FC<{m: any; statue: boolean}> = ({m, statue}) => { const [qx] = QUARRY_C; return (<group position={[qx, 0, 0]}>
  <P g={box} m={m.cliff} p={[0, 3.2, -9.0]} s={[30, 6.4, 1.6]} />{[0, 1, 2, 3].map((i) => <P key={i} g={box} m={m.cliffD} p={[-12 + i * 8, 4.3 + (i % 2) * 0.6, -8.1]} s={[7.8, 0.14, 0.2]} c={false} />)}
  {[[-3.5, -2.8], [3.7, -3.0], [-5.5, 3.0], [5.8, 2.2]].map(([x, z], i) => <P key={i} g={box} m={i % 2 ? m.stone : m.stoneD} p={[x, 0.5, z]} s={[1.5, 1.0, 1.1]} r={[0, 0.3 * i, 0]} />)}
  {[-2.8, 2.8].map((x) => <group key={x}>{[0, 1].map((i) => <P key={i} g={cyl} m={m.wood} p={[x, 1.6, -2.2 + i * 2.2]} s={[0.07, 3.2, 0.07]} />)}<P g={box} m={m.wood} p={[x, 2.2, 0.0]} s={[0.1, 0.1, 5]} /><P g={box} m={m.wood} p={[x, 3.0, 0.0]} s={[0.1, 0.1, 5]} /></group>)}
  <P g={box} m={m.wood} p={[0, 3.1, -2.2]} s={[5.8, 0.1, 0.4]} c={false} />
  {statue && <group position={[0, 0, 0.2]} rotation={[0, -Math.PI / 2, 0]}><Statue m={m} /></group>}
</group>); };

// ---------- tomb courtyard ----------
const Tomb: React.FC<{m: any; f: number}> = ({m, f}) => { const [cx] = TOMB_C;
  return (<group position={[cx, 0, 0]}>
    <P g={pln} m={m.slab} p={[0, 0.003, 1.4]} s={[10.4, 10, 1]} r={[-Math.PI / 2, 0, 0]} rc c={false} />{[-1.6, 1.6].map((x) => <P key={x} g={pln} m={m.slabD} p={[x, 0.006, 1.4]} s={[0.05, 10, 1]} r={[-Math.PI / 2, 0, 0]} c={false} />)}{[0.9, 3.4, 5.9].map((z) => <P key={z} g={pln} m={m.slabD} p={[0, 0.006, z]} s={[10.4, 0.05, 1]} r={[-Math.PI / 2, 0, 0]} c={false} />)}
    <P g={box} m={m.cliff} p={[0, 1.45, TOMB_BACK_Z - 0.15]} s={[10.4, 2.9, 0.3]} /><P g={box} m={m.cliff} p={[-5.1, 1.45, 1.4]} s={[0.2, 2.9, 9.6]} /><P g={box} m={m.cliff} p={[5.1, 1.45, 1.4]} s={[0.2, 2.9, 9.6]} />
    <P g={box} m={m.gold} p={[0, 2.68, TOMB_BACK_Z + 0.04]} s={[10.2, 0.08, 0.1]} c={false} /><P g={pln} m={m.hieroW} p={[0, 2.46, TOMB_BACK_Z + 0.025]} s={[10.1, 0.36, 1]} c={false} /><P g={pln} m={m.hieroW} p={[0, 0.25, TOMB_BACK_Z + 0.025]} s={[10.1, 0.36, 1]} c={false} />
    {PANEL_X.map((x, i) => <group key={i}><P g={box} m={m.gold} p={[x, PANEL_Y, TOMB_BACK_Z + 0.012]} s={[PANEL_W + 0.14, PANEL_H + 0.14, 0.02]} c={false} /><mesh geometry={pln} material={m.mural[i]} position={[x, PANEL_Y, TOMB_BACK_Z + 0.03]} scale={[PANEL_W, PANEL_H, 1]} /></group>)}
    {[-3.6, 3.6].map((x) => <group key={x}><P g={cyl} m={m.stone} p={[x, 1.3, 1.8]} s={[0.34, 2.6, 0.34]} />{[0.3, 1.2, 2.3].map((y) => <P key={y} g={cyl} m={m.turq} p={[x, y, 1.8]} s={[0.37, 0.12, 0.37]} c={false} />)}<P g={cyl} m={m.red} p={[x, 2.55, 1.8]} s={[0.46, 0.12, 0.46]} /></group>)}
    <P g={cyl} m={m.gold} p={[-2.6, 0.5, -2.4]} s={[0.07, 1.0, 0.07]} /><P g={cyl} m={m.gold} p={[-2.6, 1.0, -2.4]} s={[0.3, 0.12, 0.3]} />
    {[0, 1, 2, 3].map((i) => { const u = ((f * 0.011) + i / 4) % 1; return <P key={i} g={sph} m={m.smoke} p={[-2.6 + 0.25 * Math.sin(u * 7 + i), 1.1 + 1.6 * u, -2.4 + 0.2 * Math.cos(u * 6 + i)]} s={S3(0.12 + 0.35 * u)} c={false} rc={false} />; })}
    <P g={box} m={m.wood} p={[3.1, 0.35, -2.5]} s={[1.5, 0.7, 0.7]} />{[0, 1, 2].map((i) => <P key={i} g={taper} m={i % 2 ? m.red : m.stoneD} p={[2.7 + i * 0.4, 0.95, -2.5]} s={[0.14, 0.5, 0.14]} />)}
  </group>); };

// ---------- lab ----------
const Lab: React.FC<{m: any; t: NonNullable<DThings['lab']>; f: number}> = ({m, t, f}) => { const [lx] = LAB_C, W = LAB_W, zc = (LAB_Z0 + LAB_Z1) / 2, D = LAB_Z1 - LAB_Z0, bz = 1.8, by = 0.92, w = cl(t.wet);
  const sandCol = new THREE.Color('#e3b676').lerp(new THREE.Color('#8f6035'), w); const gA = Math.PI * 0.75 + Math.PI * 1.5 * cl(t.gauge), tx = (t.sx ?? 0);
  const sandM = React.useMemo(() => lookToon({color: '#e3b676'}), []); sandM.color.copy(sandCol);
  return (<group position={[lx, 0, 0]}>
    <P g={pln} m={m.labFloor} p={[0, 0.01, zc]} s={[W, D, 1]} r={[-Math.PI / 2, 0, 0]} rc c={false} />
    <P g={box} m={m.labWall} p={[0, LAB_H / 2, LAB_Z0]} s={[W, LAB_H, 0.12]} c={false} /><P g={box} m={m.labWall} p={[-W / 2, LAB_H / 2, zc]} s={[0.12, LAB_H, D]} c={false} /><P g={box} m={m.labWall} p={[W / 2, LAB_H / 2, zc]} s={[0.12, LAB_H, D]} c={false} />
    <P g={box} m={m.labWall} p={[0, LAB_H, zc]} s={[W, 0.1, D]} c={false} /><P g={box} m={m.labDado} p={[0, 0.55, LAB_Z0 + 0.08]} s={[W, 1.1, 0.06]} c={false} />
    {[-3.4, 0, 3.4].map((x) => <P key={x} g={box} m={m.lamp} p={[x, LAB_H - 0.07, 1.8]} s={[1.6, 0.05, 0.4]} c={false} />)}
    <P g={box} m={m.steelD} p={[3.5, 2.0, LAB_Z0 + 0.1]} s={[2.0, 1.4, 0.08]} c={false} /><mesh geometry={pln} material={m.skyP} position={[3.5, 2.0, LAB_Z0 + 0.15]} scale={[1.85, 1.25, 1]} />
    <mesh geometry={pln} material={m.board} position={[-3.3, 2.0, LAB_Z0 + 0.12]} scale={[2.6, 1.7, 1]} /><P g={box} m={m.steelD} p={[-3.3, 2.0, LAB_Z0 + 0.08]} s={[2.7, 1.8, 0.05]} c={false} />
    <P g={box} m={m.white} p={[0.0, 2.55, LAB_Z0 + 0.1]} s={[2.8, 0.5, 0.05]} c={false} />
    {/* shelves with beakers */}
    <P g={box} m={m.steelD} p={[-0.2, 1.7, LAB_Z0 + 0.3]} s={[2.6, 0.05, 0.4]} />{[0, 1, 2, 3, 4, 5].map((i) => <P key={i} g={cyl} m={i % 2 ? m.glass : m.tealM} p={[-1.3 + i * 0.45, 1.88, LAB_Z0 + 0.3]} s={[0.09, 0.32, 0.09]} c={false} />)}
    <P g={box} m={m.white} p={[-3.7, 0.5, 0.6]} s={[0.9, 1.0, 2.2]} /><P g={box} m={m.steelD} p={[-3.7, 1.02, 0.6]} s={[1.0, 0.04, 2.3]} />
    {/* bench */}
    <P g={box} m={m.white} p={[0, 0.45, bz]} s={[3.8, 0.9, 0.9]} /><P g={box} m={m.dark} p={[0, 0.91, bz]} s={[3.9, 0.05, 1.0]} /><P g={box} m={m.steelD} p={[0, 0.08, bz + 0.46]} s={[3.7, 0.16, 0.02]} c={false} />
    {/* glass tray of sand, mini sledge, string, gauge, motor */}
    <group position={[-0.2, by, bz + 0.05]}>
      <P g={box} m={m.glass} p={[0, 0.08, 0]} s={[1.7, 0.16, 0.6]} c={false} /><P g={box} m={sandM} p={[0, 0.055, 0]} s={[1.64, 0.1, 0.54]} />
      {t.pile > 0.02 && <P g={sph} m={sandM} p={[tx + 0.2, 0.11, 0]} s={[0.04 + 0.2 * t.pile, 0.02 + 0.14 * t.pile, 0.2]} />}
      <group position={[tx, 0.14, 0]}><P g={box} m={m.wood} p={[0, 0, 0]} s={[0.3, 0.05, 0.22]} /><P g={box} m={m.stone} p={[0, 0.07, 0]} s={[0.14, 0.1, 0.14]} /><P g={sph} m={m.stone} p={[0, 0.15, 0]} s={[0.05, 0.06, 0.05]} /><P g={box} m={m.gold} p={[0, 0.17, 0]} s={[0.09, 0.03, 0.1]} c={false} /></group>
      <Seg a={[tx + 0.15, 0.15, 0]} b={[0.86, 0.15, 0]} r={0.006} m={m.dark} />
    </group>
    <group position={[0.72, by, bz + 0.05]}><P g={cyl} m={m.steelD} p={[0, 0.2, 0]} s={[0.03, 0.4, 0.03]} /><P g={box} m={m.steelL} p={[0, 0.06, 0]} s={[0.26, 0.12, 0.2]} />
      <group position={[0, 0.62, 0.0]}><P g={cyl} m={m.steelL} p={[0, 0, -0.03]} s={[0.25, 0.06, 0.25]} r={[Math.PI / 2, 0, 0]} /><mesh geometry={circ} material={m.dial} position={[0, 0, 0.005]} scale={[0.24, 0.24, 1]} />
        <group position={[0, 0, 0.012]} rotation={[0, 0, -gA - Math.PI * 0.5]}><P g={box} m={m.red} p={[0, 0.1, 0]} s={[0.012, 0.21, 0.006]} c={false} /><P g={cyl} m={m.dark} p={[0, 0, 0]} s={[0.022, 0.01, 0.022]} r={[Math.PI / 2, 0, 0]} c={false} /></group></group></group>
    <group position={[1.18, by, bz + 0.05]}><P g={box} m={m.steelD} p={[0, 0.14, 0]} s={[0.34, 0.28, 0.3]} /><group position={[-0.1, 0.15, 0.16]} rotation={[0, 0, f * 0.25 * (t.motor ?? 0)]}><P g={cyl} m={m.steelL} s={[0.11, 0.04, 0.11]} r={[Math.PI / 2, 0, 0]} /><P g={box} m={m.red} p={[0.06, 0, 0.02]} s={[0.05, 0.02, 0.02]} c={false} /></group>
      <Seg a={[-0.32, 0.1, 0]} b={[-0.1, 0.15, 0.1]} r={0.006} m={m.dark} /><P g={sph} m={m.red} p={[0.1, 0.3, 0.12]} s={S3(0.02)} c={false} /></group>
    {/* chart monitor */}
    <group position={[-1.45, by, bz]}><P g={box} m={m.dark} p={[0, 0.12, 0]} s={[0.4, 0.05, 0.3]} /><P g={cyl} m={m.dark} p={[0, 0.3, 0]} s={[0.03, 0.4, 0.03]} /><P g={box} m={m.dark} p={[0, 0.78, 0]} s={[1.2, 0.7, 0.05]} />
      <mesh geometry={pln} material={chartMat(m, t.chart)} position={[0, 0.78, 0.03]} scale={[1.12, 0.63, 1]} /></group>
    {(t.mist ?? 0) > 0.02 && [0, 1, 2, 3, 4, 5].map((i) => { const u = ((f * 0.05) + i / 6) % 1; return <P key={i} g={sph} m={m.drop} p={[-0.4 - 0.5 * u + (hash(i) - 0.5) * 0.2, by + 0.45 - 0.3 * u, bz + 0.05 + (hash(i + 3) - 0.5) * 0.4]} s={S3(0.012 + 0.012 * (1 - u))} c={false} rc={false} />; })}
    {[-2.2, 2.4].map((x) => <group key={x}><P g={cyl} m={m.dark} p={[x, 0.3, 3.9]} s={[0.22, 0.04, 0.22]} /><P g={cyl} m={m.steelD} p={[x, 0.15, 3.9]} s={[0.03, 0.3, 0.03]} /></group>)}
  </group>); };

// ---------- grains world ----------
const GRAINS: {p: V3; r: number}[] = (() => { const out: {p: V3; r: number}[] = []; let i = 0; for (let y = 0; y < 3; y++) for (let x = -2; x <= 2; x++) for (let z = -1; z <= 1; z++) { if (hash(i++) < 0.18) continue; const r = 0.3 + 0.08 * hash(i + 40); out.push({p: [x * 0.8 + (y % 2) * 0.4 + (hash(i + 9) - 0.5) * 0.1, 0.35 + y * 0.7, z * 0.8 + (y % 2) * 0.4 + (hash(i + 17) - 0.5) * 0.1], r}); } return out; })();
const PAIRS: [number, number][] = (() => { const o: [number, number][] = []; GRAINS.forEach((a, i) => GRAINS.forEach((b, j) => { if (j > i && Math.hypot(a.p[0] - b.p[0], a.p[1] - b.p[1], a.p[2] - b.p[2]) < 1.0) o.push([i, j]); })); return o; })();
const Grains: React.FC<{m: any; t: NonNullable<DThings['grains']>; f: number}> = ({m, t, f}) => { const [gx] = GRAIN_C, w = cl(t.wet), tt = Math.max(0, t.t);
  return (<group position={[gx, 0, 0]}>
    <mesh geometry={sph} material={m.backdrop} position={[0, 2, 2]} scale={14} /><P g={cyl} m={m.backFloor} p={[0, 0.02, 0]} s={[9, 0.03, 9]} c={false} />
    {GRAINS.map((g, i) => { const roll = (1 - w) * Math.min(1, tt * 0.5); const dx = roll * (hash(i + 3) - 0.3) * 1.6 * (g.p[1] / 1.2), dz = roll * (hash(i + 8) - 0.5) * 1.2; const y = Math.max(g.r * 0.8, g.p[1] - roll * 0.5 * g.p[1] * 0.4);
      return <P key={i} g={sph} m={m.grain[i % 4]} p={[g.p[0] + dx, y, g.p[2] + dz]} s={[g.r, g.r * 0.92, g.r]} />; })}
    {w > 0.02 && PAIRS.map(([a, b], i) => { const A = GRAINS[a].p, B = GRAINS[b].p, k = cl(w * 1.6 - hash(i) * 0.6); if (k <= 0.01) return null; const mid: V3 = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2]; const d = new THREE.Vector3(B[0] - A[0], B[1] - A[1], B[2] - A[2]), len = d.length();
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return <group key={i} position={mid} quaternion={q} scale={k}><mesh geometry={cone} material={m.bridge} position={[0, len * 0.15, 0]} scale={[0.19, len * 0.34, 0.19]} rotation={[Math.PI, 0, 0]} /><mesh geometry={cone} material={m.bridge} position={[0, -len * 0.15, 0]} scale={[0.19, len * 0.34, 0.19]} /></group>; })}
    {w > 0.02 && w < 0.98 && [0, 1, 2, 3, 4, 5].map((i) => { const u = (tt * 0.8 + i / 6) % 1; return <P key={i} g={sph} m={m.drop} p={[(hash(i) - 0.5) * 2.2, 3.4 - 3.1 * u, (hash(i + 4) - 0.5) * 1.4]} s={[0.07, 0.11, 0.07]} c={false} />; })}
  </group>); };

// ---------- beach ----------
const Beach: React.FC<{m: any; t: NonNullable<DThings['beach']>; f: number}> = ({m, t, f}) => { const [bx] = BEACH_C, c = cl(t.castle), d = cl(t.dryPile), pop = c < 1 ? 1 - Math.pow(1 - c, 3) : 1;
  return (<group position={[bx, 0, 0]}>
    <P g={pln} m={m.beachSand} p={[0, 0.02, 4]} s={[44, 22, 1]} r={[-Math.PI / 2, 0, 0]} c={false} /><P g={pln} m={m.beachWet} p={[0, 0.03, -5.4]} s={[44, 2.4, 1]} r={[-Math.PI / 2, 0, 0]} c={false} rc={false} />
    <P g={pln} m={m.sea} p={[0, 0.0, -34]} s={[120, 60, 1]} r={[-Math.PI / 2, 0, 0]} c={false} />{[0, 1, 2, 3].map((i) => { const u = ((f * 0.006) + i / 4) % 1; return <P key={i} g={pln} m={m.foam} p={[0, 0.05, -6.2 - u * 20]} s={[60, 0.28 * (1 - u * 0.6), 1]} r={[-Math.PI / 2, 0, 0]} c={false} rc={false} />; })}
    <group position={[-1.1, 0, 1.5]} scale={pop}>
      <P g={cyl} m={m.sandP} p={[0, 0.18, 0]} s={[1.0, 0.36, 1.0]} />{[[-0.7, -0.6], [0.7, -0.6], [-0.7, 0.6], [0.7, 0.6]].map(([x, z], i) => <group key={i}><P g={cyl} m={m.sandP} p={[x, 0.55, z]} s={[0.26, 0.55, 0.26]} /><P g={cone} m={m.red} p={[x, 1.2, z]} s={[0.32, 0.4, 0.32]} /></group>)}
      <P g={cyl} m={m.sandP} p={[0, 0.7, 0]} s={[0.6, 0.7, 0.6]} /><P g={cone} m={m.red} p={[0, 1.55, 0]} s={[0.55, 0.6, 0.55]} /><P g={box} m={m.dark} p={[0, 0.4, 1.0]} s={[0.22, 0.4, 0.04]} c={false} />
      <P g={cyl} m={m.woodD} p={[0, 2.0, 0]} s={[0.02, 0.5, 0.02]} /><P g={box} m={m.yellow} p={[0.14, 2.14, 0]} s={[0.26, 0.15, 0.02]} c={false} /></group>
    <group position={[2.0, 0, 1.6]}><P g={sph} m={m.sandD} p={[0, 0.0, 0]} s={[0.7 + 0.9 * d, 0.62 * (1 - d) + 0.1, 0.7 + 0.9 * d]} />{d > 0.05 && [0, 1, 2, 3, 4, 5].map((i) => <P key={i} g={sph} m={m.sandD} p={[(hash(i) - 0.5) * 2.4 * d, 0.04, (hash(i + 3) - 0.5) * 2.4 * d]} s={S3(0.06 + 0.04 * hash(i + 1))} c={false} />)}</group>
    {(t.splash ?? 0) > 0.02 && [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const u = (f * 0.06 + i / 8) % 1; return <P key={i} g={sph} m={m.drop} p={[-1.3 + (hash(i) - 0.5) * 0.7, 0.9 - 0.7 * u, 2.4 + (hash(i + 5) - 0.5) * 0.5]} s={S3(0.025)} c={false} rc={false} />; })}
    <group position={[-4.5, 0, 0.5]}><P g={cyl} m={m.woodD} p={[0, 1.2, 0]} s={[0.04, 2.4, 0.04]} /><P g={cone} m={m.red} p={[0, 2.35, 0]} s={[1.5, 0.5, 1.5]} /><P g={cone} m={m.linen} p={[0, 2.3, 0]} s={[1.52, 0.3, 1.52]} r={[0, 0.4, 0]} c={false} /></group>
    {[[-9, -1], [7, 0.5], [10, 1.5]].map(([x, z], i) => <Palm key={i} p={[x, 0, z]} s={1.0} m={m} seed={i + 3} />)}
    <group position={[4.2, 0.03, 3.2]}><P g={box} m={m.turq} s={[1.2, 0.04, 0.7]} r={[0, 0.3, 0]} c={false} /><P g={box} m={m.linen} p={[0.2, 0.02, 0.1]} s={[0.3, 0.03, 0.5]} r={[0, 0.3, 0]} c={false} /></group>
  </group>); };

// ---------- dynamic props ----------
const ItemView: React.FC<{it: Item; f: number; cam: THREE.Vector3; people: PersonP[]; m: any}> = ({it, f, cam, people, m}) => {
  let p: V3 = it.p ?? [0, 0, 0];
  if (it.hold) { const who = people.find((q) => q.who === it.hold!.who); if (!who) return null; const q = charPts(who, f, cam, null); const h = it.hold.h === 'L' ? q.handL : q.handR; p = [h.x, h.y, h.z]; }
  const s = it.s ?? 1, t = it.t ?? 0, face = Math.atan2(cam.x - p[0], cam.z - p[2]) + (it.ry ?? 0), rz = it.rz ?? 0;
  switch (it.k) {
    case 'jar': return <group position={p} rotation={[0, face, rz + t * 1.0]} scale={1.35 * s}>
      <P g={sph} m={m.red} p={[0, 0.1, 0]} s={[0.1, 0.12, 0.1]} /><P g={cyl} m={m.red} p={[0, 0.23, 0]} s={[0.05, 0.05, 0.05]} /><P g={tor} m={m.gold} p={[0, 0.27, 0]} s={[0.065, 0.065, 0.065]} r={[Math.PI / 2, 0, 0]} /><P g={cyl} m={m.gold} p={[0, 0.12, 0]} s={[0.102, 0.018, 0.102]} c={false} /></group>;
    case 'chisel': return <group position={p} rotation={[0, face, rz]} scale={s}><P g={cyl} m={m.steelL} p={[0, 0, 0.1]} s={[0.012, 0.012, 0.18]} r={[Math.PI / 2, 0, 0]} /><P g={cyl} m={m.woodD} p={[0, 0, -0.04]} s={[0.02, 0.02, 0.1]} r={[Math.PI / 2, 0, 0]} /></group>;
    case 'incense': return <group position={p} rotation={[0, face, 0]} scale={s}><P g={taper} m={m.gold} p={[0, 0, 0]} s={[0.09, 0.07, 0.09]} />{[0, 1, 2].map((i) => { const u = ((f * 0.03) + i / 3) % 1; return <P key={i} g={sph} m={m.smoke} p={[0.04 * Math.sin(u * 6 + i), 0.08 + 0.5 * u, 0.04 * Math.cos(u * 5 + i)]} s={S3(0.04 + 0.1 * u)} c={false} rc={false} />; })}</group>;
    case 'spray': { const mist = t; return <group position={p} rotation={[0, face, rz]} scale={1.3 * s}><P g={cyl} m={m.blue} p={[0, 0.09, 0]} s={[0.04, 0.09, 0.04]} /><P g={box} m={m.white} p={[0, 0.2, 0.0]} s={[0.05, 0.04, 0.05]} /><P g={box} m={m.white} p={[0, 0.22, 0.05]} s={[0.03, 0.03, 0.06]} />
      {mist > 0.02 && [0, 1, 2, 3, 4, 5, 6].map((i) => { const u = ((f * 0.09) + i / 7) % 1; return <P key={i} g={sph} m={m.drop} p={[(hash(i) - 0.5) * 0.04 * u * 6, 0.22 - 0.05 * u, 0.1 + 0.5 * u]} s={S3(0.01 + 0.012 * (1 - u))} c={false} rc={false} />; })}</group>; }
    case 'bucket': return <group position={p} rotation={[0, face, rz + t * 1.9]} scale={1.5 * s}><P g={taper} m={m.red} p={[0, 0.08, 0]} s={[0.1, 0.16, 0.1]} r={[Math.PI, 0, 0]} /><P g={tor} m={m.steelL} p={[0, 0.17, 0]} s={[0.1, 0.1, 0.1]} r={[Math.PI / 2, 0, 0]} /></group>;
    case 'shovel': return <group position={p} rotation={[0, face, rz]} scale={1.4 * s}><P g={cyl} m={m.woodD} p={[0, 0, 0]} s={[0.012, 0.2, 0.012]} /><P g={box} m={m.yellow} p={[0, -0.22, 0]} s={[0.07, 0.08, 0.012]} /></group>;
    case 'brush': return <group position={p} rotation={[0, face, rz]} scale={s}><P g={cyl} m={m.woodD} p={[0, 0.0, 0]} s={[0.012, 0.1, 0.012]} /><P g={cone} m={m.reed} p={[0, 0.12, 0]} s={[0.03, 0.06, 0.03]} /></group>;
    case 'staff': return <group position={p} rotation={[0, face, rz]} scale={s}><P g={cyl} m={m.wood} p={[0, 0.0, 0]} s={[0.016, 0.7, 0.016]} /><P g={sph} m={m.gold} p={[0, 0.72, 0]} s={S3(0.04)} /></group>;
    case 'fan': return <group position={p} rotation={[0, face, rz]} scale={s}><P g={cyl} m={m.woodD} p={[0, 0, 0]} s={[0.01, 0.3, 0.01]} /><P g={circ} m={m.linen} p={[0, 0.34, 0]} s={[0.12, 0.12, 1]} c={false} /></group>;
  }
  return null; };

const Sky: React.FC<{kind: 'egypt' | 'plain'; cam: THREE.Vector3; m: any}> = ({kind, cam, m}) => <mesh position={[cam.x, 55, cam.z]} material={kind === 'egypt' ? m.skyE : m.skyP}><cylinderGeometry args={[190, 190, 150, 48, 1, true]} /></mesh>;

/** the whole kit: the static world is always present (zones are far apart); the stage only supplies what moves */
export const DesertView: React.FC<{t: DThings; f?: number; cam?: THREE.Vector3; people?: PersonP[]}> = ({t, f = 0, cam, people = []}) => { const m = M(); if (!m) return null; const c = cam ?? new THREE.Vector3(0, 1.5, 10);
  const stripes = t.wet ?? [];
  return (<>
    <Sky kind={t.sky ?? 'egypt'} cam={c} m={m} />
    <Valley m={m} /><Quarry m={m} statue={!!t.quarryStatue} /><Tomb m={m} f={f} /><Lab m={m} f={f} t={t.lab ?? {gauge: 0, sx: -0.7, wet: 0, pile: 0, chart: 0}} />
    <Grains m={m} f={f} t={t.grains ?? {wet: 0, t: 0}} /><Beach m={m} f={f} t={t.beach ?? {castle: 0, dryPile: 0}} />
    {t.haul && <><Sledge m={m} x={t.haul.x} z={t.haul.z ?? 0} statue={t.haul.statue !== false} slip={t.haul.slip ?? 0} />
      {(t.haul.pile ?? 0) > 0.02 && <Heap m={m} x={t.haul.x + SLEDGE_L / 2 + 0.55} z={t.haul.z ?? 0} k={t.haul.pile!} />}
      {(t.haul.dust ?? 0) > 0.02 && [0, 1, 2, 3, 4, 5].map((i) => { const u = ((f * 0.02) + i / 6) % 1; return <P key={i} g={sph} m={m.dust} p={[t.haul!.x + 1.8 + 1.2 * u + hash(i), 0.2 + 0.9 * u, (t.haul!.z ?? 0) + (hash(i + 3) - 0.5) * 2.4]} s={S3((0.3 + 0.7 * u) * t.haul!.dust!)} c={false} rc={false} />; })}
      {t.haul.ropes?.map((r, i) => { const mid: V3 = [(r.a[0] + r.b[0]) / 2, (r.a[1] + r.b[1]) / 2 - (r.sag ?? 0.1), (r.a[2] + r.b[2]) / 2]; return <group key={i}><Seg a={r.a} b={mid} r={0.05} m={m.rope} /><Seg a={mid} b={r.b} r={0.05} m={m.rope} /></group>; })}</>}
    {stripes.map((s, i) => <mesh key={i} geometry={pln} material={m.wetBlob} position={[(s.x0 + s.x1) / 2, 0.012, s.z]} rotation={[-Math.PI / 2, 0, 0]} scale={[Math.max(0.05, Math.abs(s.x1 - s.x0)), s.w, 1]} renderOrder={1} />)}
    {t.pour && t.pour.on > 0.02 && (() => { const a = t.pour!.from, b = t.pour!.to, on = t.pour!.on; return <group>
      <Seg a={a} b={[a[0] + (b[0] - a[0]) * 0.55, (a[1] + b[1]) * 0.4, a[2] + (b[2] - a[2]) * 0.55]} r={0.02 * on} m={m.jet} /><Seg a={[a[0] + (b[0] - a[0]) * 0.55, (a[1] + b[1]) * 0.4, a[2] + (b[2] - a[2]) * 0.55]} b={b} r={0.018 * on} m={m.jet} />
      {[0, 1, 2, 3, 4, 5].map((i) => { const u = ((f * 0.12) + i / 6) % 1; return <P key={i} g={sph} m={m.drop} p={[b[0] + (hash(i) - 0.5) * 0.4 * u, b[1] + 0.1 * Math.sin(u * 3.1) + 0.03, b[2] + (hash(i + 2) - 0.5) * 0.4 * u]} s={S3(0.02 * (1 - u * 0.4))} c={false} rc={false} />; })}</group>; })()}
    {t.chips && t.chips.t >= 0 && t.chips.t < 1.2 && [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const tt = t.chips!.t, a = hash(i) * 6.28, v = 0.8 + hash(i + 3) * 1.2, y = t.chips!.p[1] + 1.8 * tt * (0.4 + hash(i + 5)) - 4.9 * tt * tt;
      return <P key={i} g={box} m={m.chip} p={[t.chips!.p[0] + Math.cos(a) * v * tt * 0.6, Math.max(0.02, y), t.chips!.p[2] + Math.abs(Math.sin(a)) * v * tt * 0.6]} s={S3(0.03 + 0.02 * hash(i + 1))} r={[tt * 9, tt * 7, 0]} c={false} />; })}
    {t.items?.map((it, i) => <ItemView key={i} it={it} f={f} cam={c} people={people} m={m} />)}
  </>); };
