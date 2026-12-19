// Staging for "Pintu Air Kanal Panama" (10_canal): 15 distinct takes, 4 zones, custom cast & hand props.
import {shotAt, ease, cl, type V3} from '../../engine/core/clock';
import type {PersonP} from '../../engine/chars/rig';
import {
  Y_OCEAN, Y_L1, Y_L2, Y_GATUN, LOCK_HW, DECK_1, DECK_2, DECK_3,
  ZONE_B_X, ZONE_C_X, ZONE_D_X, type CanalState,
} from '../../engine/kits/canal/canalGeom';

export type Stage = {
  people: PersonP[];
  carts: any[];
  cars: any[];
  meters: any[];
  extra: string[];
  things: Record<string, any>;
  canal: CanalState;
};

const baseCanal = (): CanalState => ({
  zone: 'A',
  mood: 'midday',
  shipZ: 14,
  shipY: Y_OCEAN + 0.1,
  w1: Y_OCEAN + 0.4,
  w2: Y_L1 + 0.4,
  w3: Y_L2 + 0.4,
  gOcean: 0,
  g12: 0,
  g23: 0,
  gGatun: 0,
  muleZ: 14,
  muleOn: false,
  wheelRot: 0,
  valveOpen: 0,
  cutFlow: 0,
  cutWater: 1.0,
  cutShipY: 1.1,
  cutJets: 0,
  gateCClose: 0.6,
  arrowPulse: 0.8,
  lakeShipX: -4,
  lakeShipZ: -12,
  showShipA: true,
});

export function stage(f: number): Stage {
  const {name, t, lf} = shotAt(f);
  const c = baseCanal();
  const people: PersonP[] = [];

  if (name === 'a') {
    // [a] Hook: Giant ship climbing 26m hill without pumps! Low hero angle past ship bow & 26M ruler
    c.mood = 'morning';
    c.shipZ = 15.0 - ease(t) * 1.4;
    c.shipY = Y_L1 + 0.1 + ease(t) * 0.4;
    c.w1 = Y_L1 + 0.2;
    c.gOcean = 0;
    c.showLevels = true;
    people.push(
      {who: 'kapten', p: [LOCK_HW + 1.5, DECK_1, 18.8], act: 'point', expr: 'shock', pointUp: true, lf, gaze: [0, 8, 12], propL: 'megaphone'},
      {who: 'insinyur', p: [LOCK_HW + 3.1, DECK_1, 19.6], act: 'proud', expr: 'smug', lf, gaze: 'cam', propR: 'blueprint'},
    );
  } else if (name === 'b') {
    // [b] Wide panorama: 3-tier concrete Panama Canal locks, 3 hazy blue mountain layers, half frame sky
    c.mood = 'morning';
    c.shipZ = 25.0 - ease(t) * 4.0;
    c.shipY = Y_OCEAN + 0.1;
    c.w1 = Y_OCEAN + 0.5;
    c.gOcean = 0.88;
    c.showLevels = true;
    people.push(
      {who: 'insinyur', p: [LOCK_HW + 1.6, DECK_1, 18.2], act: 'wave', expr: 'happy', lf, gaze: 'cam', propR: 'blueprint'},
      {who: 'buruh1', p: [-LOCK_HW - 1.6, DECK_1, 17.5], act: 'point', expr: 'happy', lf, gaze: [0, 2, 22], propR: 'wrench'},
    );
  } else if (name === 'c') {
    // [c] High Lake Gatun sits far above sea level! Elevation profile side shot
    c.mood = 'midday';
    c.shipZ = 14.0;
    c.shipY = Y_OCEAN + 0.1;
    c.w1 = Y_OCEAN + 0.4;
    c.w2 = Y_L1 + 0.6;
    c.w3 = Y_GATUN - 0.1;
    c.showLevels = true;
    people.push(
      {who: 'insinyur', p: [LOCK_HW + 1.8, DECK_2, 2.8], act: 'point', expr: 'proud', pointUp: true, lf, gaze: [0, 9, -22], propL: 'blueprint'},
    );
  } else if (name === 'd') {
    // [d] People assume giant electric pumps are needed! Skeptis sweats beside crossed-out "POMPA?" sign
    c.mood = 'midday';
    c.shipZ = 14.5;
    c.shipY = Y_OCEAN + 0.2;
    c.w1 = Y_OCEAN + 0.5;
    c.showPumpSign = true;
    people.push(
      {who: 'skeptis', p: [LOCK_HW + 1.5, DECK_1, 14.4], act: 'shrug', expr: 'worried', sweat: true, lf, gaze: 'cam', propL: 'clipboard'},
    );
  } else if (name === 'e') {
    // [e] Engineers built 3 terraced concrete chambers like a giant water staircase
    c.mood = 'midday';
    c.shipZ = 13.5;
    c.shipY = Y_L1 * 0.5;
    c.w1 = Y_L1 * 0.65;
    c.w2 = Y_L1 + 0.5;
    c.w3 = Y_L2 + 0.6;
    c.showLevels = true;
    people.push(
      {who: 'insinyur', p: [LOCK_HW + 1.8, DECK_2, 0.8], act: 'present', expr: 'happy', lf, gaze: 'cam', propR: 'blueprint'},
      {who: 'buruh1', p: [-LOCK_HW - 1.8, DECK_2, -0.5], act: 'wave', expr: 'grin', lf, gaze: [0, 6, -12], propR: 'wrench'},
    );
  } else if (name === 'f') {
    // [f] Ship enters Chamber 1, massive steel rear miter gates swing shut tight!
    c.mood = 'midday';
    c.shipZ = 14.0 - ease(t) * 1.0;
    c.shipY = Y_OCEAN + 0.2;
    c.w1 = Y_OCEAN + 0.5;
    c.gOcean = 0.65 * (1 - cl(t * 1.4));
    people.push(
      {who: 'operator', p: [LOCK_HW + 1.4, DECK_1, 19.6], act: 'point', expr: 'grin', lf, gaze: [0, 2, 20], propL: 'wrench'},
      {who: 'kapten', p: [-LOCK_HW - 1.4, DECK_1, 15.2], act: 'wave', expr: 'proud', lf, gaze: [0, 2, 14], propR: 'megaphone'},
    );
  } else if (name === 'g') {
    // [g] Cutaway Zone B: Operator grips & spins red spoked valve wheel opening underground culvert!
    c.zone = 'B';
    c.mood = 'cutaway';
    c.wheelRot = -t * Math.PI * 2.5;
    c.valveOpen = ease(t);
    c.cutFlow = ease(cl(t * 1.2));
    c.cutWater = 1.0 + 0.8 * ease(t);
    c.cutShipY = 1.1 + 0.8 * ease(t);
    c.cutJets = ease(cl((t - 0.3) * 1.6));
    const wx = ZONE_B_X - 2.0, wy = 4.9 + 1.18;
    const kr = 0.55;
    const grabL: V3 = [wx + Math.cos(c.wheelRot + Math.PI) * kr, wy + Math.sin(c.wheelRot + Math.PI) * kr, 1.55];
    const grabR: V3 = [wx + Math.cos(c.wheelRot) * kr, wy + Math.sin(c.wheelRot) * kr, 1.55];
    people.push(
      {who: 'operator', p: [wx - 0.9, 4.9, 1.6], act: 'lever', expr: 'angry', eff: ease(t), sweat: true, lf, grab: {p: grabL, q: grabR, k: 0.92}, propL: 'wrench'},
    );
  } else if (name === 'h') {
    // [h] Cutaway Zone B: Hero wide of giant 5.5m underground culvert, glowing cyan water rushing by pure gravity
    c.zone = 'B';
    c.mood = 'cutaway';
    c.wheelRot = -Math.PI * 2.5;
    c.valveOpen = 1.0;
    c.cutFlow = 1.0;
    c.cutWater = 1.8 + ease(t) * 1.1;
    c.cutShipY = 1.9 + ease(t) * 1.1;
    c.cutJets = 0.85;
    people.push(
      {who: 'insinyur', p: [ZONE_B_X - 0.2, 4.9, 1.6], act: 'point', expr: 'proud', lf, gaze: [ZONE_B_X - 1.5, 1.5, 1.5], propL: 'blueprint'},
    );
  } else if (name === 'i') {
    // [i] Cutaway Zone B: Water shoots UP from floor ports, lifting ship evenly without tipping!
    c.zone = 'B';
    c.mood = 'cutaway';
    c.valveOpen = 1.0;
    c.cutFlow = 1.0;
    c.cutWater = 1.6 + ease(t) * 2.1;
    c.cutShipY = 1.7 + ease(t) * 2.1;
    c.cutJets = 1.0;
    people.push(
      {who: 'operator', p: [ZONE_B_X - 1.6, 4.9, 1.5], act: 'cheer', expr: 'happy', lf, gaze: [ZONE_B_X + 6.2, 3.0, 0], propR: 'wrench'},
    );
  } else if (name === 'j') {
    // [j] Zone C: Low dramatic angle on towering riveted V-shaped steel miter gate pointing upstream
    c.zone = 'C';
    c.mood = 'midday';
    c.gateCClose = 0.95;
    c.arrowPulse = 0.4;
    people.push(
      {who: 'insinyur', p: [ZONE_C_X - 5.2, 4.2, 4.2], act: 'point', expr: 'smug', pointUp: true, lf, gaze: [ZONE_C_X, 3.5, 0], propL: 'blueprint'},
    );
  } else if (name === 'k') {
    // [k] Zone C: Top-down physics diagram! Stronger water pressure wedges both steel leaves tighter!
    c.zone = 'C';
    c.mood = 'cutaway';
    c.gateCClose = 1.0;
    c.arrowPulse = 1.0;
    people.push(
      {who: 'insinyur', p: [ZONE_C_X - 5.4, 4.2, 2.2], act: 'present', expr: 'proud', lf, gaze: [ZONE_C_X, 4.2, -1.5], propR: 'blueprint'},
      {who: 'skeptis', p: [ZONE_C_X + 5.4, 4.2, 2.2], act: 'eureka', expr: 'shock', lf, gaze: [ZONE_C_X, 4.2, -1.5], propL: 'clipboard'},
    );
  } else if (name === 'l') {
    // [l] Zone A: Electric towing locomotives ("mules") pull ship straight up through Lock 2 & 3!
    c.mood = 'midday';
    c.shipZ = 3.0 - ease(t) * 6.5;
    c.shipY = Y_L2 + 0.1;
    c.w1 = Y_L1 + 0.2;
    c.w2 = Y_L2 + 0.2;
    c.w3 = Y_L2 + 0.6;
    c.g12 = 0.92;
    c.g23 = 0.9;
    c.muleOn = true;
    c.muleZ = c.shipZ - 0.5;
    people.push(
      {who: 'buruh1', p: [LOCK_HW + 2.6, DECK_2, 2.5], act: 'wave', expr: 'happy', lf, gaze: [0, 5.5, c.shipZ], propR: 'wrench'},
      {who: 'buruh2', p: [-LOCK_HW - 2.6, DECK_2, -1.2], act: 'point', expr: 'grin', lf, gaze: [0, 5.5, c.shipZ]},
    );
  } else if (name === 'm') {
    // [m] Zone D: Golden-hour wide reveal! 200M liters later, ship cruises proudly on Lake Gatun!
    c.zone = 'D';
    c.mood = 'golden';
    c.lakeShipX = -8.0 + ease(t) * 14.0;
    c.lakeShipZ = -18.0;
    people.push(
      {who: 'kapten', p: [ZONE_D_X - 2.4, 1.4, 12.2], act: 'cheer', expr: 'happy', lf, gaze: 'cam', propR: 'binoculars'},
      {who: 'insinyur', p: [ZONE_D_X + 2.4, 1.4, 12.4], act: 'proud', expr: 'grin', lf, gaze: 'cam', propL: 'blueprint'},
    );
  } else if (name === 'n') {
    // [n] Zone A: Descending back to the ocean! Drain valve opens, white foam pours out Ocean gate!
    c.mood = 'morning';
    c.shipZ = 14.5 + ease(t) * 1.0;
    c.shipY = Y_L1 - ease(t) * 2.0;
    c.w1 = Y_L1 + 0.1 - ease(t) * 2.0;
    c.gOcean = 0.15;
    c.showDrainFoam = true;
    people.push(
      {who: 'operator', p: [LOCK_HW + 1.5, DECK_1, 18.2], act: 'pull', expr: 'grin', lf, gaze: [0, 0.5, 22], propR: 'wrench'},
      {who: 'buruh2', p: [LOCK_HW + 3.0, DECK_1, 18.9], act: 'point', expr: 'happy', lf, gaze: [0, 0.5, 22]},
    );
  } else {
    // [o] Closing Golden Hero Finale: Zero pumps, one mountain defeated by pure gravity!
    c.mood = 'golden';
    c.shipZ = -14.0;
    c.shipY = Y_GATUN + 0.15;
    c.w3 = Y_GATUN + 0.15;
    c.gGatun = 0.9;
    people.push(
      {who: 'insinyur', p: [LOCK_HW + 1.6, DECK_3, -10.5], act: 'cheer', expr: 'proud', lf, gaze: 'cam', propR: 'blueprint'},
      {who: 'kapten', p: [LOCK_HW + 3.2, DECK_3, -10.9], act: 'cheer', expr: 'happy', lf, gaze: 'cam', propL: 'megaphone'},
    );
  }

  return {people, carts: [], cars: [], meters: [], extra: [], things: {}, canal: c};
}
