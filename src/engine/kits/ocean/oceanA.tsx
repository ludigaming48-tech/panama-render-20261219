// ENGINE kit "ocean", part A (video 9: the depth levels): shared mesh helpers, the lazy material table, the research ship + A-frame, the sea surface, the sky, the level signboards + marker rope,
// the face-drawn cup (mesh bag, lamp, 8 expressions), the face-drawn pressure gauge, the diver's tank, world labels. Flat toon materials; texts are unlit painted canvases (HD, no blur).
import React from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import {charPts, viewOf} from '../../camera/camera';
import type {PersonP} from '../../chars/rig';
import {paintSign, paintLabel, paintFace, paintCupBody, paintNet, paintGauge, paintWater, paintShaft, paintGlow, paintSkyAir, paintDeck, paintHull, paintMarker} from './oceanTex';
import {SURF, SHIP, HEAD, MARK_X, LEVELS, SIGN, SEABED, STAGE, STAGE_Y, depthY, type V3, type CupP, type GaugeP, type Label, type Expr} from './oceanGeom';

export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ease = (x: number) => { x = cl(x); return x * x * (3 - 2 * x); };
export const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const cyl = new THREE.CylinderGeometry(1, 1, 1, 20), sph = new THREE.SphereGeometry(1, 20, 14), box = new THREE.BoxGeometry(1, 1, 1), pln = new THREE.PlaneGeometry(1, 1), circ = new THREE.CircleGeometry(1, 40);
export const cone = new THREE.ConeGeometry(1, 1, 20), cone8 = new THREE.ConeGeometry(1, 1, 8), ico = new THREE.IcosahedronGeometry(1, 1), tor = new THREE.TorusGeometry(1, 0.07, 10, 40), hemi = new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2);
export const cupG = new THREE.CylinderGeometry(0.25, 0.18, 0.5, 48, 1, true);
type MP = {g: THREE.BufferGeometry; m: any; p?: V3; s?: V3; r?: V3; c?: boolean; rc?: boolean; ro?: number};
export const P = ({g, m, p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0], c = true, rc = true, ro}: MP) => <mesh geometry={g} material={m} position={p} scale={s} rotation={r} castShadow={c} receiveShadow={rc} renderOrder={ro} />;
export const S3 = (v: number): V3 => [v, v, v];
/** a round bar between two points */
export const Seg: React.FC<{a: V3; b: V3; r: number; m: any; c?: boolean}> = ({a, b, r, m, c = true}) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), len = d.length() || 1e-3;
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); return <mesh geometry={cyl} material={m} position={A.clone().add(B).multiplyScalar(0.5)} quaternion={q} scale={[r, len, r]} castShadow={c} />; };

let _M: any = null;
export const M = () => { if (_M || typeof document === 'undefined') return _M; const T = lookToon, B = (color: string, o: any = {}) => new THREE.MeshBasicMaterial({color, ...o});
  const deckT = paintDeck(); deckT.repeat.set(10, 2); const hullT = paintHull(); hullT.repeat.set(8, 1); const markT = paintMarker(); markT.repeat.set(1, 40);
  const wTop = paintWater('top'); wTop.repeat.set(60, 60); const wUnder = paintWater('under'); wUnder.repeat.set(60, 60); const skyT = paintSkyAir(); skyT.repeat.set(2, 1);
  _M = {
    cup: T({color: '#ffffff', map: paintCupBody(), side: THREE.DoubleSide}), cupIn: T({color: '#c9d2d4', side: THREE.BackSide}), cupRim: T({color: '#fbfaf3'}),
    net: B('#ffffff', {map: paintNet(), transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, fog: true}),
    brass: T({color: '#d9a640', emissive: '#3a2808'}, 1.2), steel: T({color: '#aeb8c2'}, 1.0), steelD: T({color: '#5f6b78'}, 0.6), dark: T({color: '#252c38'}), black: B('#0c1018'),
    white: T({color: '#f4f1ea'}), orange: T({color: '#ff6a1a'}), yellow: T({color: '#f2c230'}), red: T({color: '#d1403a'}), blue: T({color: '#2b5aa8'}), teal: T({color: '#17909e'}), green: T({color: '#9be22a'}),
    hull: T({color: '#ffffff', map: hullT}), deck: T({color: '#ffffff', map: deckT}), wood: T({color: '#9b6a3c'}), woodD: T({color: '#6b4a2c'}),
    rope: T({color: '#ffffff', map: markT}), glass: B('#9fe8ff', {transparent: true, opacity: 0.45, depthWrite: false}), glassF: B('#7fe0ff'),
    waterTop: B('#ffffff', {map: wTop, transparent: true, opacity: 0.88, fog: false, depthWrite: false}), waterUnder: B('#ffffff', {map: wUnder, transparent: true, opacity: 0.92, fog: true, depthWrite: false}),
    sky: new THREE.MeshBasicMaterial({map: skyT, side: THREE.BackSide, fog: false}),
    shaft: B('#e8fbff', {map: paintShaft(), transparent: true, opacity: 0.2, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false}),
    glow: B('#ffffff', {map: paintGlow(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false}),
    foam: B('#ffffff', {transparent: true, opacity: 0.9, depthWrite: false}), bubble: B('#e6fbff', {transparent: true, opacity: 0.5, depthWrite: false}),
    signs: new Map<number, THREE.Material>(), faces: new Map<string, THREE.Material>(), gauges: new Map<string, THREE.Material>(), lab: new Map<string, THREE.Material>(),
  }; return _M; };
export const signMat = (m: any, n: number) => { let r = m.signs.get(n); if (!r) { const b = [1, 1, 0.9, 0.82, 0.82, 0.88][n] ?? 1; r = new THREE.MeshBasicMaterial({map: paintSign(LEVELS[n - 1]), toneMapped: false, fog: false, color: new THREE.Color(b, b, b)}); m.signs.set(n, r); } return r; };
export const faceMat = (m: any, e: Expr, cr = 0) => { const q = Math.round(cl(cr) * 4) / 4, key = e + q; let r = m.faces.get(key); if (!r) { r = new THREE.MeshBasicMaterial({map: paintFace(e, q), transparent: true, alphaTest: 0.2, toneMapped: false, fog: false, polygonOffset: true, polygonOffsetFactor: -2}); m.faces.set(key, r); } return r; };
export const gaugeMat = (m: any, e: Expr, text: string) => { const key = e + '|' + text; let r = m.gauges.get(key); if (!r) { r = new THREE.MeshBasicMaterial({map: paintGauge(e, text), toneMapped: false, fog: false}); m.gauges.set(key, r); } return r; };
export const labMat = (m: any, l: Label) => { const key = l.text + '|' + (l.sub ?? '') + '|' + (l.tone ?? 'ink'); let r = m.lab.get(key); if (!r) { r = new THREE.MeshBasicMaterial({map: paintLabel(l.text, l.sub, l.tone), transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false}); m.lab.set(key, r); } return r; };

// ---------- billboard label with optional leader line (always readable, drawn over the scene) ----------
export const Label3D: React.FC<{l: Label; cam: THREE.Vector3; m: any}> = ({l, cam, m}) => {
  const d = Math.max(0.5, Math.hypot(cam.x - l.p[0], cam.y - l.p[1], cam.z - l.p[2])), w = d * 0.2 * (l.s ?? 1), dx = cam.x - l.p[0], dy = cam.y - l.p[1], dz = cam.z - l.p[2], hz = Math.hypot(dx, dz);
  return (<group>
    <mesh geometry={pln} material={labMat(m, l)} position={l.p} rotation={new THREE.Euler(-Math.atan2(dy, hz), Math.atan2(dx, dz), 0, 'YXZ')} scale={[w, w / 4, 1]} renderOrder={30} />
    {l.to && <Seg a={l.p} b={l.to} r={Math.max(0.012, d * 0.0016)} m={m.white} c={false} />}
    {l.to && <mesh geometry={sph} material={m.white} position={l.to} scale={S3(Math.max(0.03, d * 0.006))} renderOrder={30} />}</group>);
};

// ---------- the face-drawn cup in its mesh bag ----------
export const Cup: React.FC<{c: CupP; cam: THREE.Vector3; f: number; m: any; cable?: boolean}> = ({c, cam, f, m, cable}) => {
  const s = c.s ?? 1, yaw = Math.atan2(cam.x - c.p[0], cam.z - c.p[2]) + (c.ry ?? 0), bob = c.bag ? Math.sin(f * 0.11) * 0.02 : 0, top = c.p[1] + bob + 0.62 * (c.bag ? 1 : s), lamp = c.lamp ?? 0;
  return (<>
    <group position={[c.p[0], c.p[1] + bob, c.p[2]]} rotation={[0, yaw, c.tilt ?? 0]}>
      {/* the cup (shrinks with s) */}
      <group scale={s}>
        <mesh geometry={cupG} material={m.cup} castShadow receiveShadow /><mesh geometry={cupG} material={m.cupIn} scale={[0.97, 1, 0.97]} />
        <P g={tor} m={m.cupRim} p={[0, 0.25, 0]} s={S3(0.25)} r={[Math.PI / 2, 0, 0]} /><P g={circ} m={m.cupIn} p={[0, -0.248, 0]} s={S3(0.18)} r={[-Math.PI / 2, 0, 0]} c={false} />
        <mesh geometry={pln} material={faceMat(m, c.expr ?? 'happy', c.creases ?? 0)} position={[0, -0.01, 0.238]} scale={[0.4, 0.4, 1]} renderOrder={6} />
      </group>
      {/* the net bag + the lamp keep their full size (the cup shrinks INSIDE the net) */}
      {c.bag && <P g={sph} m={m.net} s={[0.4, 0.44, 0.4]} p={[0, 0.02, 0]} c={false} rc={false} />}
      {c.bag && <P g={tor} m={m.orange} p={[0, 0.44, 0]} s={S3(0.07)} r={[Math.PI / 2, 0, 0]} c={false} />}
      {lamp > 0 && <group position={[0.3, 0.3, 0.05]}><P g={box} m={m.steel} s={[0.1, 0.1, 0.14]} /><P g={circ} m={m.glassF} p={[0, 0, 0.075]} s={S3(0.04)} c={false} />
        <mesh geometry={pln} material={m.glow} position={[0, 0, 0.12]} scale={S3(0.5 * lamp)} renderOrder={8} /></group>}
    </group>
    {lamp > 0 && <pointLight position={[c.p[0] + 0.2, c.p[1] + 0.3, c.p[2] + 1.2]} intensity={9 * lamp} distance={13} decay={1.7} color={'#fff0c8'} />}
    {cable && <Seg a={HEAD} b={[c.p[0], top, c.p[2]]} r={0.028} m={m.dark} c={false} />}
  </>);
};

// ---------- the face-drawn pressure gauge, clipped to the cup's net ----------
export const Gauge: React.FC<{g: GaugeP; cam: THREE.Vector3; f: number; m: any}> = ({g, cam, f, m}) => {
  const s = g.s ?? 1, yaw = Math.atan2(cam.x - g.p[0], cam.z - g.p[2]), sh = (g.shake ?? 0) * Math.sin(f * 2.6), ang = (135 - 270 * cl(g.val + (g.shake ? 0.02 * Math.sin(f * 1.9) : 0))) * Math.PI / 180;
  return (<group position={[g.p[0] + sh * 0.02, g.p[1], g.p[2]]} rotation={[0, yaw, sh * 0.04]} scale={s}>
    <P g={tor} m={m.brass} s={S3(0.225)} r={[0, 0, 0]} /><P g={cyl} m={m.brass} p={[0, 0, -0.03]} s={[0.225, 0.06, 0.225]} r={[Math.PI / 2, 0, 0]} />
    <mesh geometry={circ} material={gaugeMat(m, g.expr, g.text)} position={[0, 0, 0.012]} scale={S3(0.215)} />
    <group position={[0, 0, 0.03]} rotation={[0, 0, ang]}><P g={box} m={m.red} p={[0, 0.085, 0]} s={[0.022, 0.17, 0.01]} c={false} /><P g={box} m={m.red} p={[0, -0.03, 0]} s={[0.022, 0.06, 0.01]} c={false} /></group>
    <P g={sph} m={m.brass} p={[0, 0, 0.034]} s={S3(0.028)} c={false} />
    <P g={box} m={m.steelD} p={[-0.27, -0.12, -0.02]} s={[0.12, 0.05, 0.05]} r={[0, 0, 0.5]} c={false} />
  </group>);
};

// ---------- the research ship (stern part) with the A-frame, winch, deck table, crates ----------
export const Ship: React.FC<{m: any; f: number}> = ({m, f}) => { const {x0, x1, hw, draft} = SHIP, L = x1 - x0, cx = (x0 + x1) / 2, hy = -draft / 2;
  return (<group>
    <P g={box} m={m.hull} p={[cx, hy - 0.06, 0]} s={[L, draft - 0.12, hw * 2]} /><P g={box} m={m.deck} p={[cx, -0.04, 0]} s={[L - 0.2, 0.08, hw * 2 - 0.2]} rc />
    {/* bow taper (a wedge so the hull does not end in a flat slab) */}
    <P g={cone8} m={m.hull} p={[x0 - 3.0, hy, 0]} s={[hw * 0.95, 6, hw * 0.95]} r={[0, 0, Math.PI / 2]} />
    {[-1, 1].map((sd) => <group key={sd}><P g={box} m={m.white} p={[(-3 + -12) / 2, sd < 0 ? 0.6 : 0.27, sd * (hw - 0.3)]} s={[9, sd < 0 ? 1.2 : 0.55, 0.14]} />
      {sd < 0 && Array.from({length: 10}, (_, i) => <P key={i} g={box} m={m.steelD} p={[-3.4 - i * 0.95, 1.25, sd * (hw - 0.3)]} s={[0.08, 0.5, 0.08]} c={false} />)}
      {sd < 0 && <Seg a={[-3.4, 1.4, sd * (hw - 0.3)]} b={[-12.4, 1.4, sd * (hw - 0.3)]} r={0.035} m={m.steelD} c={false} />}</group>)}
    {/* bridge + funnel */}
    <P g={box} m={m.white} p={[-12, 3.0, 0]} s={[4, 6, 6.4]} /><P g={box} m={m.glassF} p={[-9.95, 4.6, 0]} s={[0.1, 1.2, 5.6]} c={false} /><P g={box} m={m.orange} p={[-12, 6.4, 0]} s={[4.4, 0.8, 6.8]} /><P g={cyl} m={m.orange} p={[-14.5, 4.5, 0]} s={[0.9, 5, 0.9]} />
    {/* A-frame: two legs, a cross beam, the head sheave */}
    {[-1, 1].map((sd) => <Seg key={sd} a={[-3.0, 0, sd * 3.0]} b={[HEAD[0] - 1.2, HEAD[1] - 0.4, sd * 0.4]} r={0.2} m={m.yellow} />)}
    <Seg a={[HEAD[0] - 1.2, HEAD[1] - 0.4, -0.5]} b={[HEAD[0] - 1.2, HEAD[1] - 0.4, 0.5]} r={0.2} m={m.yellow} />
    <Seg a={[-2.4, 3.4, -2.2]} b={[-2.4, 3.4, 2.2]} r={0.12} m={m.yellow} /><P g={cyl} m={m.steelD} p={[HEAD[0] - 0.3, HEAD[1], 0]} s={[0.42, 0.18, 0.42]} r={[Math.PI / 2, 0, 0]} /><P g={sph} m={m.red} p={[HEAD[0] - 1.2, HEAD[1] - 0.4, 0]} s={S3(0.22)} />
    {/* winch drum + deck table + crates + a lamp */}
    <P g={cyl} m={m.steel} p={[-6.4, 0.9, -2.5]} s={[0.9, 2.0, 0.9]} r={[Math.PI / 2, 0, 0]} /><P g={box} m={m.steelD} p={[-6.4, 0.45, -2.5]} s={[1.6, 0.9, 2.4]} />
    <P g={box} m={m.wood} p={[-8.5, 0.82, -1.8]} s={[2.4, 0.16, 1.6]} />{[[-1.0, -0.6], [1.0, -0.6], [-1.0, 0.6], [1.0, 0.6]].map(([x, z], i) => <P key={i} g={box} m={m.woodD} p={[-8.5 + x, 0.4, -1.8 + z]} s={[0.14, 0.8, 0.14]} />)}
    <P g={box} m={m.orange} p={[-5.0, 0.45, 3.6]} s={[1.0, 0.9, 1.0]} /><P g={box} m={m.blue} p={[-5.0, 1.3, 3.5]} s={[0.8, 0.7, 0.8]} /><P g={box} m={m.yellow} p={[-4.4, 0.4, -3.6]} s={[1.0, 0.8, 1.1]} />
    <P g={cyl} m={m.steelD} p={[-3.6, 0.6, 3.9]} s={[0.12, 1.2, 0.12]} /><P g={cyl} m={m.red} p={[-3.6, 1.0, 3.9]} s={[0.3, 0.22, 0.3]} c={false} />
    {/* a life ring on the bulwark */}
    <P g={tor} m={m.orange} p={[-10.4, 1.9, hw - 0.4]} s={S3(0.5)} r={[0, 0, 0]} c={false} />
  </group>); void f; };

// ---------- the sea surface (follows the camera so it never ends), the sky (deck shots) ----------
export const Sea: React.FC<{m: any; cam: THREE.Vector3; f: number}> = ({m, cam, f}) => { const fade = cl(1 - (SURF - cam.y - 14) / 16), under = React.useMemo(() => { const c = m.waterUnder.clone(); c.transparent = true; return c; }, [m]); under.opacity = 0.92 * fade;
  return (<group position={[cam.x, SURF, cam.z]}>
  <mesh geometry={pln} material={m.waterTop} rotation={[-Math.PI / 2, 0, 0]} scale={[600, 600, 1]} position={[0, 0.02 * Math.sin(f * 0.1), 0]} renderOrder={-2} />
  {fade > 0.01 && <mesh geometry={pln} material={under} rotation={[Math.PI / 2, 0, 0]} scale={[600, 600, 1]} position={[0, -0.02 * Math.sin(f * 0.1), 0]} renderOrder={-2} />}</group>); };
export const SkyAir: React.FC<{m: any; cam: THREE.Vector3}> = ({m, cam}) => <mesh position={[cam.x, 55, cam.z]} material={m.sky}><cylinderGeometry args={[220, 220, 160, 48, 1, true]} /></mesh>;

// ---------- the marker rope + the five level signboards (hung from the rope, facing the camera side +z) ----------
export const Signs: React.FC<{m: any}> = ({m}) => { const H = 0 - SEABED + 12, cy = (8 + SEABED) / 2;
  return (<group>
    <mesh geometry={cyl} material={m.rope} position={[MARK_X, cy, -0.3]} scale={[0.07, 8 - SEABED, 0.07]} />
    {LEVELS.map((l) => <group key={l.n} position={[SIGN.x, l.y, SIGN.z]}>
      <P g={box} m={m.dark} p={[0, 0, -0.08]} s={[SIGN.w + 0.2, SIGN.h + 0.2, 0.16]} />
      <mesh geometry={pln} material={signMat(m, l.n)} position={[0, 0, 0.012]} scale={[SIGN.w, SIGN.h, 1]} renderOrder={4} />
      <mesh geometry={pln} material={m.dark} position={[0, 0, -0.17]} rotation={[0, Math.PI, 0]} scale={[SIGN.w, SIGN.h, 1]} />
      {[-1, 1].map((sx) => <Seg key={sx} a={[sx * (SIGN.w / 2 - 0.3), SIGN.h / 2, -0.1]} b={[MARK_X - SIGN.x, SIGN.h / 2 + 0.7, -0.3]} r={0.03} m={m.steelD} c={false} />)}
    </group>)}
    <P g={sph} m={m.red} p={[MARK_X, SURF + 0.3, -0.3]} s={S3(0.34)} c={false} /><P g={sph} m={m.red} p={[MARK_X, SURF + 0.3, -0.3]} s={S3(0.1)} c={false} />
  </group>); void H; };

// ---------- the diver: tank + a dive stage on a rope at 50 m ----------
export const DiverGear: React.FC<{people: PersonP[]; cam: THREE.Vector3; f: number; m: any}> = ({people, cam, f, m}) => (<>{people.filter((p) => p.who === 'diver').map((p, i) => {
  const q = charPts(p, f, cam, null), v = viewOf(p, cam, null), tc = new THREE.Vector3(cam.x - p.p[0], 0, cam.z - p.p[2]).normalize(), right = new THREE.Vector3(Math.cos(v.yaw), 0, -Math.sin(v.yaw));
  const mid = q.shoulders.clone().lerp(q.hips, 0.42); let o = new THREE.Vector3();
  if (v.view === 'front') o = tc.clone().multiplyScalar(-0.17); else if (v.view === 'back') o = tc.clone().multiplyScalar(0.15); else o = right.clone().multiplyScalar(-v.dir * 0.17).addScaledVector(tc, -0.03);
  const c = mid.add(o).add(new THREE.Vector3(0, 0.05, 0)), sc = LOOKSCALE;
  return (<group key={i} position={[c.x, c.y, c.z]} scale={sc}>
    <P g={cyl} m={m.steel} s={[0.13, 0.62, 0.13]} /><P g={cyl} m={m.orange} p={[0, 0.12, 0]} s={[0.135, 0.12, 0.135]} c={false} /><P g={sph} m={m.steel} p={[0, 0.31, 0]} s={[0.13, 0.1, 0.13]} />
    <P g={cyl} m={m.brass} p={[0, 0.4, 0]} s={[0.035, 0.1, 0.035]} c={false} /><P g={box} m={m.black} p={[0, -0.32, 0]} s={[0.15, 0.04, 0.15]} c={false} /></group>); })}</>);
const LOOKSCALE = 1.0;
export const DiveStage: React.FC<{m: any}> = ({m}) => (<group position={STAGE}>
  <P g={box} m={m.steelD} p={[0, -0.04, 0]} s={[2.2, 0.08, 1.8]} />{[[-1.05, -0.85], [1.05, -0.85], [-1.05, 0.85], [1.05, 0.85]].map(([x, z], i) => <Seg key={i} a={[x, 0, z]} b={[x, 1.0, z]} r={0.025} m={m.yellow} />)}
  <Seg a={[-1.05, 1.0, -0.85]} b={[-1.05, 1.0, 0.85]} r={0.025} m={m.yellow} /><Seg a={[1.05, 1.0, -0.85]} b={[1.05, 1.0, 0.85]} r={0.025} m={m.yellow} />
  <Seg a={[-1.05, 0, 0.85]} b={[0, 6, 0]} r={0.02} m={m.dark} c={false} /><Seg a={[1.05, 0, 0.85]} b={[0, 6, 0]} r={0.02} m={m.dark} c={false} />
  </group>); void STAGE_Y; void depthY;
