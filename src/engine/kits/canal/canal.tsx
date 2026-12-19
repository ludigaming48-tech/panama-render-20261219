// Painterly 3D world kit for "Pintu Air Kanal Panama" (10_canal)
// 4 cleanly separated zones on X:
//   Zone A (x=0):    3-chamber concrete lock staircase stepping UP (Ocean 0m -> L1 -> L2 -> Lake Gatun 26m)
//   Zone B (x=120):  Architectural cross-section cutaway of underground 5.5m culvert tunnel + red spoked valve wheel
//   Zone C (x=220):  Giant V-shaped miter gate + animated water pressure arrows diagram
//   Zone D (x=-120): Vast golden-hour Lake Gatun panorama + glowing sun disk + distant layered blue hills
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {lookToon} from '../../look/look';
import {paintConcrete, paintSteelGate, paintWater, paintJungle, paintSky, paintRuler, paintSign, paintHull} from './canalTex';
import {
  Y_OCEAN, Y_L1, Y_L2, Y_GATUN, LOCK_W, LOCK_HW, WALL_W, DECK_1, DECK_2, DECK_3,
  Z_OCEAN_GATE, Z_GATE_12, Z_GATE_23, Z_GATUN_GATE,
  ZONE_B_X, ZONE_C_X, ZONE_D_X, rng, type CanalState, type V3,
} from './canalGeom';

const boxG = new THREE.BoxGeometry(1, 1, 1);
const cylG = new THREE.CylinderGeometry(1, 1, 1, 16);
const coneG = new THREE.ConeGeometry(1, 1, 12);
const sphG = new THREE.SphereGeometry(1, 14, 10);
const torG = new THREE.TorusGeometry(1, 0.11, 10, 24);
const plnG = new THREE.PlaneGeometry(1, 1);
const skyG = new THREE.SphereGeometry(190, 24, 16);

const useMats = (mood: CanalState['mood']) => useMemo(() => {
  const concW = paintConcrete('wall'); concW.repeat.set(2, 1);
  const concD = paintConcrete('deck'); concD.repeat.set(1.5, 4);
  const steel = paintSteelGate();
  const water = paintWater(false); water.repeat.set(3, 5);
  const waterDeep = paintWater(true); waterDeep.repeat.set(3, 5);
  const jungle = paintJungle(); jungle.repeat.set(6, 6);
  const hullR = paintHull('#a04a3e', true);
  const hullB = paintHull('#263242', false);
  const T = lookToon;
  const B = (c: string, o: any = {}) => new THREE.MeshBasicMaterial({color: c, ...o});
  return {
    concW: T({color: '#ffffff', map: concW}),
    concD: T({color: '#ffffff', map: concD}),
    concDark: T({color: '#8f8470'}),
    concCut: T({color: '#c9b796'}),
    steel: T({color: '#ffffff', map: steel, side: THREE.DoubleSide}),
    steelDark: T({color: '#202d3a'}),
    water: B('#93a8ac', {map: water, fog: true}),
    waterDeep: B('#84989e', {map: waterDeep, fog: true}),
    foam: B('#f2fcff', {transparent: true, opacity: 0.92, fog: false}),
    flowArrow: B('#fff6c4', {fog: false}),
    cyanGlow: B('#9fc4c8', {transparent: true, opacity: 0.94, fog: false}),
    jungle: T({color: '#9a9484', map: jungle}),
    hill1: T({color: '#66755a'}),
    hill2: B('#71867c', {fog: false}),
    hill3: B('#8ba3b4', {fog: false}),
    hill4: B('#b6c3c9', {fog: false}),
    goldHill2: B('#6e82ab', {fog: false}),
    goldHill3: B('#949fc8', {fog: false}),
    goldHill4: B('#bdb2d4', {fog: false}),
    trunk: T({color: '#7c5334'}),
    leaf: T({color: '#3c5a38'}),
    leafL: T({color: '#5d7a4a'}),
    hullRed: T({color: '#ffffff', map: hullR}),
    hullDark: T({color: '#ffffff', map: hullB}),
    cabin: T({color: '#faf4e6'}),
    funnel: T({color: '#c99a4a'}),
    rail: T({color: '#2a3038'}),
    yellow: T({color: '#c8a24e'}),
    redValve: T({color: '#b04a3c'}),
    brass: T({color: '#d8a638'}),
    cargo1: T({color: '#b06644'}),
    cargo2: T({color: '#4a7d8a'}),
    cargo3: T({color: '#c09a52'}),
    winGlass: T({color: '#285e78'}),
    sunDisk: B('#fff4be', {fog: false}),
    sunHalo: B('#ffde8c', {transparent: true, opacity: 0.32, fog: false}),
    skyM: B('#ffffff', {map: paintSky(mood), side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false}),
    ruler: B('#ffffff', {map: paintRuler(), fog: false}),
    signPanama: B('#ffffff', {map: paintSign('KANAL PANAMA', 'AKTIF SEJAK 1914', '#faf4e6', '#1c335c', '#d65a2c'), fog: false}),
    signNoPump: B('#ffffff', {map: paintSign('POMPA?', '0 MESIN POMPA!', '#faf4e6', '#1b2632', '#d23f32', true), fog: false}),
    sign55m: B('#ffffff', {map: paintSign('5,5 METER', 'MURNI GRAVITASI', '#1c335c', '#fffdf7', '#9fc4c8'), fog: false}),
    signGatun: B('#ffffff', {map: paintSign('DANAU GATUN', 'TINGGI 26 METER', '#faf4e6', '#1c335c', '#1f8a96'), fog: false}),
    signOcean: B('#ffffff', {map: paintSign('SAMUDRA', 'TINGGI 0 METER', '#1c335c', '#fffdf7', '#c8a24e'), fog: false}),
    signRata: B('#ffffff', {map: paintSign('TERANGKAT RATA', 'TANPA MIRING!', '#1f8a96', '#fffdf7', '#c8a24e'), fog: false}),
    signV: B('#ffffff', {map: paintSign('PINTU HURUF V', 'TEKANAN MENGUNCI', '#faf4e6', '#1c335c', '#d65a2c'), fog: false}),
  };
}, [mood]);

/** Stylized Ricks-Clips palm tree */
const Palm: React.FC<{m: any; p: V3; s?: number; rot?: number}> = ({m, p, s = 1, rot = 0}) => (
  <group position={p} rotation={[0, rot, 0]} scale={s}>
    <mesh geometry={cylG} material={m.trunk} position={[0, 1.5, 0]} scale={[0.14, 3.0, 0.14]} rotation={[0, 0, 0.08]} castShadow />
    <mesh geometry={cylG} material={m.trunk} position={[-0.22, 3.8, 0]} scale={[0.11, 2.0, 0.11]} rotation={[0, 0, 0.16]} castShadow />
    <group position={[-0.36, 4.7, 0]}>
      {/* Palm fronds (darker rich tropical greens) */}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i / 6) * Math.PI * 2;
        return (
          <group key={i} rotation={[0, a, 0]}>
            <mesh geometry={sphG} material={i % 2 ? m.leaf : m.leafL} position={[1.15, -0.1, 0]} rotation={[0, 0, -0.45]} scale={[1.25, 0.13, 0.34]} castShadow />
          </group>
        );
      })}
    </group>
  </group>
);

/** Crisp 3D parallax layered mountain silhouettes (smooth rounded ridges receding lighter & bluer!) */
const MountainLayers: React.FC<{m: any; origin: V3; golden?: boolean}> = ({m, origin, golden}) => {
  const c2 = golden ? m.goldHill2 : m.hill2;
  const c3 = golden ? m.goldHill3 : m.hill3;
  const c4 = golden ? m.goldHill4 : m.hill4;
  return (
    <group position={origin}>
      {/* Layer 1 (closest muted teal-green rounded ridges) */}
      {[[-50, -2, -74, 34, 15, 16], [46, -2, -76, 36, 17, 16], [-10, -2, -84, 30, 12, 14]].map(([x, y, z, sx, sy, sz], i) => (
        <mesh key={'l1' + i} geometry={sphG} material={c2} position={[x, y + sy * 0.25, z]} scale={[sx, sy, sz]} />
      ))}
      {/* Layer 2 (mid hazy blue mountains) */}
      {[[-68, -2, -106, 46, 23, 18], [4, -2, -114, 50, 25, 18], [68, -2, -104, 44, 21, 18]].map(([x, y, z, sx, sy, sz], i) => (
        <mesh key={'l2' + i} geometry={sphG} material={c3} position={[x, y + sy * 0.28, z]} scale={[sx, sy, sz]} />
      ))}
      {/* Layer 3 (farthest pale sky-blue misty peaks) */}
      {[[-90, -2, -142, 58, 30, 20], [-14, -2, -150, 56, 28, 20], [64, -2, -144, 62, 32, 20]].map(([x, y, z, sx, sy, sz], i) => (
        <mesh key={'l3' + i} geometry={sphG} material={c4} position={[x, y + sy * 0.3, z]} scale={[sx, sy, sz]} />
      ))}
    </group>
  );
};

/** Giant stylized cargo steamship SS PANAMA */
export const SteamShip: React.FC<{m: any; p: V3; f: number; scale?: number; roll?: number; yaw?: number}> = ({m, p, f, scale = 1, roll = 0, yaw = 0}) => {
  const bob = Math.sin(f * 0.08) * 0.06;
  return (
    <group position={[p[0], p[1] + bob, p[2]]} rotation={[0, yaw, roll]} scale={scale}>
      {/* Red-oxide lower hull + dark upper hull */}
      <mesh geometry={boxG} material={m.hullRed} position={[0, 0.35, 0]} scale={[4.4, 1.3, 9.6]} castShadow receiveShadow />
      <mesh geometry={boxG} material={m.hullDark} position={[0, 1.65, 0]} scale={[4.7, 1.4, 10.2]} castShadow receiveShadow />
      {/* Pointed bow facing -Z (climbing upstream toward Gatun) */}
      <mesh geometry={coneG} material={m.hullDark} position={[0, 1.65, -6.4]} rotation={[-Math.PI / 2, Math.PI / 4, 0]} scale={[3.32, 3.0, 1.4]} castShadow />
      <mesh geometry={coneG} material={m.hullRed} position={[0, 0.35, -6.0]} rotation={[-Math.PI / 2, Math.PI / 4, 0]} scale={[3.1, 2.7, 1.25]} castShadow />
      {/* Deck top & white rim */}
      <mesh geometry={boxG} material={m.cabin} position={[0, 2.4, -0.1]} scale={[4.9, 0.16, 10.6]} receiveShadow />
      {/* Colorful cargo containers on front deck */}
      <mesh geometry={boxG} material={m.cargo1} position={[-1.05, 3.0, -2.8]} scale={[1.8, 1.1, 2.8]} castShadow />
      <mesh geometry={boxG} material={m.cargo2} position={[1.05, 3.0, -2.8]} scale={[1.8, 1.1, 2.8]} castShadow />
      <mesh geometry={boxG} material={m.cargo3} position={[0, 4.05, -2.6]} scale={[3.6, 1.0, 2.4]} castShadow />
      {/* Bridge cabin superstructure */}
      <mesh geometry={boxG} material={m.cabin} position={[0, 3.65, 2.0]} scale={[3.8, 2.4, 3.4]} castShadow receiveShadow />
      <mesh geometry={boxG} material={m.hullDark} position={[0, 4.95, 2.0]} scale={[4.1, 0.22, 3.7]} />
      {/* Bridge windows */}
      {[-1.2, -0.4, 0.4, 1.2].map((wx, i) => (
        <mesh key={i} geometry={boxG} material={m.winGlass} position={[wx, 4.1, 0.28]} scale={[0.56, 0.48, 0.08]} />
      ))}
      {/* Iconic yellow-and-black funnel smokestack */}
      <group position={[0, 5.9, 2.6]}>
        <mesh geometry={cylG} material={m.funnel} scale={[0.68, 2.2, 0.68]} castShadow />
        <mesh geometry={cylG} material={m.hullDark} position={[0, 0.85, 0]} scale={[0.71, 0.55, 0.71]} />
        {/* Cartoon steam puffs */}
        {[0, 1, 2].map((i) => {
          const u = ((f * 0.025 + i * 0.33) % 1);
          return <mesh key={i} geometry={sphG} material={m.foam} position={[u * 1.4, 1.4 + u * 2.2, u * 1.8]} scale={[0.5 + u * 0.7, 0.4 + u * 0.5, 0.5 + u * 0.7]} />;
        })}
      </group>
      {/* Front mast & crossbar */}
      <mesh geometry={cylG} material={m.rail} position={[0, 4.2, -5.0]} scale={[0.09, 3.6, 0.09]} />
      <mesh geometry={boxG} material={m.rail} position={[0, 5.4, -5.0]} scale={[1.6, 0.1, 0.1]} />
    </group>
  );
};

/** Twin V-shaped riveted steel miter gate (hinged at ±LOCK_HW, points upstream toward -Z) */
const MiterGate: React.FC<{m: any; z: number; baseY: number; h: number; open: number; width?: number}> = ({m, z, baseY, h, open, width = LOCK_W}) => {
  const hw = width / 2;
  const leafW = hw * 1.12;
  const closedAng = 0.42; // angled upstream into a strong V pointing toward -Z
  const openAng = -1.48;
  const ang = closedAng + (openAng - closedAng) * open;
  return (
    <group position={[0, baseY, z]}>
      {[-1, 1].map((sd) => (
        <group key={sd} position={[sd * hw, 0, 0]} rotation={[0, sd * ang, 0]}>
          <mesh geometry={boxG} material={m.steel} position={[-sd * leafW / 2, h / 2, 0]} scale={[leafW, h, 0.58]} castShadow receiveShadow />
          {/* Top yellow walkway bridge edge */}
          <mesh geometry={boxG} material={m.yellow} position={[-sd * leafW / 2, h + 0.08, 0]} scale={[leafW, 0.16, 0.66]} />
          {/* Vertical hinge pin */}
          <mesh geometry={cylG} material={m.steelDark} position={[0, h / 2, 0]} scale={[0.38, h + 0.4, 0.38]} />
        </group>
      ))}
    </group>
  );
};

/** Yellow-red electric towing locomotive ("mule") running on cog rails along lock wall */
const Mule: React.FC<{m: any; x: number; y: number; z: number; side: number}> = ({m, x, y, z, side}) => (
  <group position={[x, y, z]}>
    {/* Steel rail track */}
    <mesh geometry={boxG} material={m.rail} position={[0, 0.06, 0]} scale={[0.95, 0.12, 6.2]} />
    {/* Body */}
    <mesh geometry={boxG} material={m.yellow} position={[0, 0.65, 0]} scale={[1.35, 0.85, 2.7]} castShadow receiveShadow />
    <mesh geometry={boxG} material={m.hullRed} position={[0, 1.35, 0]} scale={[1.15, 0.72, 1.5]} castShadow />
    <mesh geometry={boxG} material={m.cyanGlow} position={[0, 1.4, -0.76]} scale={[0.85, 0.4, 0.05]} />
    {/* Wheels */}
    {[-0.85, 0.85].map((dz, i) => (
      <mesh key={i} geometry={cylG} material={m.rail} position={[0, 0.25, dz]} rotation={[0, 0, Math.PI / 2]} scale={[0.26, 1.48, 0.26]} />
    ))}
    {/* Taut steel tow cable angled down to ship */}
    <mesh geometry={cylG} material={m.rail} position={[-side * 2.1, 0.55, -0.9]} rotation={[0.18, 0, side * 1.15]} scale={[0.045, 4.6, 0.045]} />
  </group>
);

/** Bold 3D force arrow (for water flow & miter-gate pressure diagrams) */
const Arrow3D: React.FC<{m: any; p: V3; rot?: V3; len?: number; col?: any}> = ({m, p, rot = [0, 0, 0], len = 1.4, col}) => (
  <group position={p} rotation={rot}>
    <mesh geometry={boxG} material={col ?? m.flowArrow} position={[0, 0, -len * 0.2]} scale={[0.28, 0.28, len * 0.8]} />
    <mesh geometry={coneG} material={col ?? m.flowArrow} position={[0, 0, len * 0.42]} rotation={[Math.PI / 2, 0, 0]} scale={[0.52, len * 0.65, 0.52]} />
  </group>
);

/** Zone A: 3-chamber concrete lock staircase + lush jungle valley + 3 hazy blue mountain layers */
const ZoneA: React.FC<{m: any; s: CanalState; f: number}> = ({m, s, f}) => {
  const deckSegs: {z0: number; z1: number; h: number}[] = [
    {z0: Z_GATE_12, z1: Z_OCEAN_GATE + 8, h: DECK_1},
    {z0: Z_GATE_23, z1: Z_GATE_12, h: DECK_2},
    {z0: Z_GATUN_GATE - 10, z1: Z_GATE_23, h: DECK_3},
  ];
  const muleZ = s.muleZ ?? s.shipZ;
  const muleY = muleZ > Z_GATE_12 ? DECK_1 : muleZ > Z_GATE_23 ? DECK_2 : DECK_3;
  return (
    <group>
      {/* Distant sky-blue mountain silhouettes behind Lake Gatun (-Z) */}
      <MountainLayers m={m} origin={[0, 0, -10]} golden={s.mood === 'golden'} />
      {/* Sun disk when golden */}
      {s.mood === 'golden' && (
        <group position={[-12, 26, -135]}>
          <mesh geometry={sphG} material={m.sunHalo} scale={[22, 22, 2]} />
          <mesh geometry={sphG} material={m.sunDisk} scale={[12, 12, 2]} />
        </group>
      )}

      {/* Surrounding lush green valley terraces */}
      <mesh geometry={boxG} material={m.jungle} position={[0, -0.5, 4]} scale={[190, 1.0, 180]} receiveShadow />
      {/* Elevated tropical banks sloping up beside upper locks */}
      {[-1, 1].map((sd) => (
        <group key={'bank' + sd}>
          <mesh geometry={sphG} material={m.hill1} position={[sd * 34, 4.5, -18]} scale={[26, 9, 28]} />
          <mesh geometry={sphG} material={m.hill1} position={[sd * 26, 2.2, 12]} scale={[16, 4.8, 22]} />
          <Palm m={m} p={[sd * 11.4, DECK_1, 17]} s={1.15} rot={sd * 0.8} />
          <Palm m={m} p={[sd * 12.2, DECK_2, 1]} s={1.3} rot={sd * 2.1} />
          <Palm m={m} p={[sd * 11.8, DECK_3, -15]} s={1.25} rot={sd * 1.4} />
          <Palm m={m} p={[sd * 16.5, 5.2, -6]} s={1.5} rot={sd * 3.1} />
        </group>
      ))}

      {/* Ocean apron (+Z front quay) */}
      <mesh geometry={boxG} material={m.waterDeep} position={[0, Y_OCEAN - 0.15, 36]} scale={[42, 0.3, 30]} />
      {/* High Lake Gatun behind Chamber 3 (-Z) */}
      <mesh geometry={boxG} material={m.water} position={[0, Y_GATUN - 0.15, -42]} scale={[76, 0.3, 44]} />

      {/* Three terraced concrete chamber walls */}
      {deckSegs.map((seg, idx) => {
        const len = seg.z1 - seg.z0, cz = (seg.z0 + seg.z1) / 2;
        return (
          <group key={'seg' + idx}>
            {[-1, 1].map((sd) => {
              const wx = sd * (LOCK_HW + WALL_W / 2);
              return (
                <group key={sd}>
                  <mesh geometry={boxG} material={m.concW} position={[wx, seg.h / 2, cz]} scale={[WALL_W, seg.h, len]} castShadow receiveShadow />
                  <mesh geometry={boxG} material={m.concD} position={[wx, seg.h + 0.03, cz]} scale={[WALL_W + 0.14, 0.08, len + 0.08]} receiveShadow />
                  {/* Crisp yellow safety stripe along inner lock curb */}
                  <mesh geometry={boxG} material={m.yellow} position={[sd * (LOCK_HW + 0.25), seg.h + 0.075, cz]} scale={[0.45, 0.05, len]} />
                  {/* Dark iron bollards every 7m */}
                  <mesh geometry={cylG} material={m.rail} position={[sd * (LOCK_HW + 0.6), seg.h + 0.36, cz - 3.0]} scale={[0.2, 0.6, 0.2]} castShadow />
                  <mesh geometry={cylG} material={m.rail} position={[sd * (LOCK_HW + 0.6), seg.h + 0.36, cz + 3.0]} scale={[0.2, 0.6, 0.2]} castShadow />
                </group>
              );
            })}
          </group>
        );
      })}

      {/* 3 chambers' shimmering turquoise water planes (independent heights!) */}
      <mesh geometry={boxG} material={m.water} position={[0, s.w1 / 2, (Z_OCEAN_GATE + Z_GATE_12) / 2]} scale={[LOCK_W, Math.max(0.2, s.w1), Z_OCEAN_GATE - Z_GATE_12]} receiveShadow />
      <mesh geometry={boxG} material={m.water} position={[0, s.w2 / 2, (Z_GATE_12 + Z_GATE_23) / 2]} scale={[LOCK_W, Math.max(0.2, s.w2), Z_GATE_12 - Z_GATE_23]} receiveShadow />
      <mesh geometry={boxG} material={m.water} position={[0, s.w3 / 2, (Z_GATE_23 + Z_GATUN_GATE) / 2]} scale={[LOCK_W, Math.max(0.2, s.w3), Z_GATE_23 - Z_GATUN_GATE]} receiveShadow />

      {/* Giant crisp 0M..26M elevation ruler mounted on inner Lock 1 & Lock 3 walls */}

      {/* 4 animated V-shaped steel miter gates */}
      <MiterGate m={m} z={Z_OCEAN_GATE} baseY={-0.2} h={DECK_1 + 0.3} open={s.gOcean} />
      <MiterGate m={m} z={Z_GATE_12} baseY={Y_L1 - 0.8} h={DECK_2 - Y_L1 + 1.0} open={s.g12} />
      <MiterGate m={m} z={Z_GATE_23} baseY={Y_L2 - 0.8} h={DECK_3 - Y_L2 + 1.0} open={s.g23} />
      <MiterGate m={m} z={Z_GATUN_GATE} baseY={Y_GATUN - 1.2} h={DECK_3 - Y_GATUN + 1.5} open={s.gGatun} />

      {/* Drain foam plumes when emptying water down to ocean */}
      {s.showDrainFoam && (
        <group position={[0, Y_OCEAN + 0.45, Z_OCEAN_GATE + 2.8]}>
          {[-2.2, -0.8, 0.8, 2.2].map((fx, i) => (
            <mesh key={i} geometry={sphG} material={m.foam} position={[fx, Math.sin(f * 0.25 + i) * 0.25, (i % 2) * 0.9]} scale={[1.15, 0.55, 1.35]} />
          ))}
        </group>
      )}

      {/* Optional big 3D signboard props */}

      {/* Towing mules on wall tracks */}
      {s.muleOn && (
        <>
          <Mule m={m} x={-LOCK_HW - 1.9} y={muleY} z={muleZ} side={-1} />
          <Mule m={m} x={LOCK_HW + 1.9} y={muleY} z={muleZ} side={1} />
        </>
      )}

      {/* SS PANAMA */}
      {s.showShipA !== false && <SteamShip m={m} p={[0, s.shipY, s.shipZ]} f={f} roll={s.shipRoll ?? 0} />}
    </group>
  );
};

/** Zone B (x=120): Dramatic architectural cutaway of underground 5.5m culvert + red spoked valve wheel */
const ZoneB: React.FC<{m: any; s: CanalState; f: number}> = ({m, s, f}) => {
  const R = rng(909);
  return (
    <group position={[ZONE_B_X, 0, 0]}>
      <MountainLayers m={m} origin={[0, 0, -18]} />
      <mesh geometry={boxG} material={m.jungle} position={[0, -0.6, -2]} scale={[140, 1.0, 120]} />

      {/* Left: High Lake Gatun Reservoir block */}
      <mesh geometry={boxG} material={m.concCut} position={[-10.2, 2.2, 0]} scale={[7.0, 4.4, 6.2]} receiveShadow />
      <mesh geometry={boxG} material={m.water} position={[-10.2, 4.45, 0]} scale={[6.8, 0.7, 6.0]} />

      {/* Massive cross-section concrete dividing wall */}
      <mesh geometry={boxG} material={m.concW} position={[-2.4, 2.45, -1.6]} scale={[9.0, 4.9, 3.0]} castShadow receiveShadow />
      <mesh geometry={boxG} material={m.concD} position={[-2.4, 4.92, 0.2]} scale={[9.4, 0.14, 6.4]} receiveShadow />
      {/* Exposed cross-section frame border */}
      <mesh geometry={boxG} material={m.steelDark} position={[-2.4, 4.92, 3.35]} scale={[9.4, 0.22, 0.2]} />

      {/* GIANT 5.5 m Underground Concrete Culvert Tunnel (dark hollow interior + glowing cyan water stream!) */}
      <mesh geometry={boxG} material={m.steelDark} position={[-0.6, 1.35, 0.1]} scale={[11.8, 1.9, 2.5]} />
      {/* Vertical intake drop shaft from Lake Gatun */}
      <mesh geometry={boxG} material={m.steelDark} position={[-6.0, 2.95, 0.1]} scale={[1.85, 3.1, 2.5]} />
      {/* Flowing cyan water inside intake & culvert */}
      <mesh geometry={boxG} material={m.cyanGlow} position={[-6.0, 2.85, 0.85]} scale={[1.45, 2.8 * (0.2 + 0.8 * s.valveOpen), 1.3]} />
      <mesh geometry={boxG} material={m.cyanGlow} position={[-0.6, 1.15, 0.9]} scale={[11.4, 1.25 * (0.25 + 0.75 * s.cutFlow), 1.2]} />


      {/* Sliding Red Steel Valve Gate & Vertical Control Shaft */}
      <group position={[-2.0, 1.5 + s.valveOpen * 1.4, 0.4]}>
        <mesh geometry={boxG} material={m.redValve} scale={[0.45, 2.0, 2.3]} castShadow />
        <mesh geometry={cylG} material={m.brass} position={[0, 2.5, 0]} scale={[0.14, 3.8, 0.14]} />
      </group>

      {/* Red Spoked Handwheel Stand on top deck (where Operator grips & turns!) */}
      <group position={[-2.0, 4.9, 1.2]}>
        <mesh geometry={cylG} material={m.steelDark} position={[0, 0.55, 0]} scale={[0.18, 1.1, 0.18]} />
        <mesh geometry={cylG} material={m.brass} position={[0, 1.15, 0]} scale={[0.26, 0.18, 0.26]} />
        <group position={[0, 1.18, 0.35]} rotation={[0, 0, s.wheelRot]}>
          <mesh geometry={torG} material={m.redValve} scale={[0.62, 0.62, 0.62]} castShadow />
          {[0, 1, 2, 3].map((i) => (
            <mesh key={i} geometry={boxG} material={m.redValve} rotation={[0, 0, i * Math.PI / 4]} scale={[0.09, 1.2, 0.09]} />
          ))}
          <mesh geometry={cylG} material={m.brass} rotation={[Math.PI / 2, 0, 0]} scale={[0.14, 0.2, 0.14]} />
        </group>
      </group>

      {/* Right: Cutaway Lock Chamber with floor water jets lifting the hull evenly */}
      <mesh geometry={boxG} material={m.concW} position={[6.2, 0.25, 0]} scale={[8.8, 0.5, 6.2]} />
      <mesh geometry={boxG} material={m.concW} position={[10.8, 2.5, 0]} scale={[1.2, 5.0, 6.2]} />
      <mesh geometry={boxG} material={m.water} position={[6.2, s.cutWater / 2 + 0.3, 0]} scale={[8.2, Math.max(0.4, s.cutWater), 5.6]} />
      {/* Floor upward water jets! */}
      {s.cutJets > 0.05 && [-2.2, 0, 2.2].map((dx, i) => {
        const jh = (1.1 + Math.sin(f * 0.24 + i * 1.4) * 0.35) * s.cutJets;
        return (
          <group key={'jet' + i} position={[6.2 + dx, 0.6 + jh * 0.5, 1.9]}>
            <mesh geometry={cylG} material={m.foam} scale={[0.38, jh, 0.38]} />
            <mesh geometry={sphG} material={m.foam} position={[0, jh * 0.52, 0]} scale={[0.62, 0.36, 0.52]} />
          </group>
        );
      })}
      {/* Cross-section stylized cargo ship lifting evenly */}
      <SteamShip m={m} p={[6.2, s.cutShipY, -0.3]} f={f} scale={0.58} yaw={Math.PI / 2} />

      {/* Crisp architectural plaques */}
      {/* Decorative palms on far ridge */}
      <Palm m={m} p={[-14.5, 4.4, -3.5]} s={1.15} rot={R() * 3} />
    </group>
  );
};

/** Zone C (x=220): Hero V-shaped miter gate + water pressure arrows pushing leaves shut tighter */
const ZoneC: React.FC<{m: any; s: CanalState; f: number}> = ({m, s, f}) => {
  const pulse = 0.85 + 0.25 * Math.sin(f * 0.22);
  return (
    <group position={[ZONE_C_X, 0, 0]}>
      <MountainLayers m={m} origin={[0, 0, -20]} />
      <mesh geometry={boxG} material={m.jungle} position={[0, -0.6, 0]} scale={[140, 1.0, 120]} />
      {/* High upstream turquoise water (-Z) vs low downstream deep blue water (+Z) */}
      <mesh geometry={boxG} material={m.water} position={[0, 3.55, -14]} scale={[8.8, 0.5, 24]} />
      <mesh geometry={boxG} material={m.waterDeep} position={[0, 0.9, 14]} scale={[8.8, 0.5, 24]} />
      {/* Tall concrete side channel walls */}
      {[-1, 1].map((sd) => (
        <group key={sd}>
          <mesh geometry={boxG} material={m.concW} position={[sd * 6.8, 2.1, 0]} scale={[5.2, 4.2, 32]} castShadow receiveShadow />
          <mesh geometry={boxG} material={m.concD} position={[sd * 6.8, 4.24, 0]} scale={[5.3, 0.08, 32]} receiveShadow />
          <mesh geometry={boxG} material={m.yellow} position={[sd * 4.45, 4.28, 0]} scale={[0.45, 0.06, 32]} />
          <Palm m={m} p={[sd * 10.6, 0, -6]} s={1.3} rot={sd * 1.4} />
        </group>
      ))}
      {/* Giant V-shaped miter gate pointing upstream (-Z) */}
      <MiterGate m={m} z={0.0} baseY={-0.1} h={4.65} open={0.04 * (1 - s.gateCClose)} width={8.6} />

    </group>
  );
};

/** Zone D (x=-120): Vast golden-hour Lake Gatun panorama! */
const ZoneD: React.FC<{m: any; s: CanalState; f: number}> = ({m, s, f}) => (
  <group position={[ZONE_D_X, 0, 0]}>
    <MountainLayers m={m} origin={[0, 0, -14]} golden />
    {/* Glowing golden sun disk over distant blue mountain horizon */}
    <group position={[4, 24, -125]}>
      <mesh geometry={sphG} material={m.sunHalo} scale={[26, 26, 2]} />
      <mesh geometry={sphG} material={m.sunDisk} scale={[14, 14, 2]} />
    </group>
    {/* Expansive bright lake surface */}
    <mesh geometry={boxG} material={m.water} position={[0, -0.25, -25]} scale={[190, 0.5, 160]} receiveShadow />
    {/* Golden sun reflection path */}
    <mesh geometry={plnG} material={m.sunHalo} position={[4, 0.04, -55]} rotation={[-Math.PI / 2, 0, 0]} scale={[18, 95, 1]} />
    {/* Distant tropical jungle islands */}
    <mesh geometry={sphG} material={m.hill1} position={[-28, 0.8, -32]} scale={[16, 4.2, 11]} />
    <mesh geometry={sphG} material={m.hill1} position={[30, 1.0, -40]} scale={[18, 5.0, 13]} />
    {/* Wooden viewing pier in foreground */}
    <mesh geometry={boxG} material={m.concD} position={[0, 0.7, 13]} scale={[24, 1.4, 10]} receiveShadow />
    <Palm m={m} p={[-10.2, 1.4, 10.5]} s={1.25} rot={0.6} />
    <Palm m={m} p={[10.4, 1.4, 11.2]} s={1.35} rot={2.4} />
    {/* Ship cruising proudly across high Lake Gatun */}
    <SteamShip m={m} p={[s.lakeShipX, 0.0, s.lakeShipZ]} f={f} yaw={-Math.PI / 2 + 0.15} scale={1.15} />
  </group>
);

export const CanalView: React.FC<{t: CanalState; f: number; cam: THREE.Vector3}> = ({t, f, cam}) => {
  const m = useMats(t.mood);
  return (
    <group>
      {/* Sky dome centered right around camera so upper hemisphere stays rich luminous sky blue */}
      <mesh geometry={skyG} material={m.skyM} position={[cam.x, cam.y, cam.z]} renderOrder={-10} />
      {t.zone === 'A' && <ZoneA m={m} s={t} f={f} />}
      {t.zone === 'B' && <ZoneB m={m} s={t} f={f} />}
      {t.zone === 'C' && <ZoneC m={m} s={t} f={f} />}
      {t.zone === 'D' && <ZoneD m={m} s={t} f={f} />}
    </group>
  );
};
