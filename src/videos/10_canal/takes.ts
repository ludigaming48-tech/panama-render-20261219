// Camera takes & comic overlays for "Pintu Air Kanal Panama" (10_canal).
// 15 takes with dynamic variety: low-angle hero, wide panorama, side elevation, MCU reaction,
// high staircase overview, gate closeup, valve wheel grab, culvert cutaway, floor jets lift,
// V-gate hero, top-down physics arrows, mule tracking, golden lake reveal, drain reverse, sunset hero finale.
import {K, type Take, type Kick, type Whip, type Flash, type Props, type Setup, type Size} from '../../engine/camera/takes_api';
import {SHOT_REAL as R, END_REAL} from './timeline';
import {LOCK_HW, DECK_1, DECK_2, DECK_3, ZONE_B_X, ZONE_C_X, ZONE_D_X} from '../../engine/kits/canal/canalGeom';

const k = (at: number, sub: string | string[], size: Size, az: number, el: number, fov: number, o: Partial<Setup> = {}) =>
  K(at, sub, size, az, el, fov, {dof: 0, smooth: 0, track: 0, ...o});

export const PROPS: Props = {
  lockHero: [[3.6, DECK_1 + 2.2, 16.5], [4.8, 3.8, 4.4]],
  valleyAll: [[0, 5.2, 2.0], [8.0, 6.0, 14.0]],
  elevSide: [[0, 5.0, 0.0], [5.4, 5.2, 9.5]],
  staircase: [[0, 5.0, 2.0], [6.4, 5.0, 12.0]],
  gateOcean: [[2.4, 2.6, 18.6], [2.6, 2.2, 2.6]],
  cutWheel: [[ZONE_B_X - 2.3, 6.0, 1.4], [1.4, 1.4, 1.2]],
  cutCulvert: [[ZONE_B_X - 1.2, 2.8, 0.4], [5.0, 2.6, 2.0]],
  cutJets: [[ZONE_B_X + 6.0, 3.4, 0.2], [3.0, 2.4, 2.2]],
  gateVHero: [[ZONE_C_X - 1.6, 3.8, 1.6], [3.0, 2.6, 2.6]],
  gateVTop: [[ZONE_C_X, 3.8, -1.6], [4.2, 2.6, 4.0]],
  muleTrack: [[1.8, DECK_2 + 1.4, -0.5], [4.6, 2.8, 3.8]],
  lakeGatun: [[ZONE_D_X, 2.6, -4.0], [9.5, 4.5, 11.0]],
  drainGate: [[1.6, 2.2, 18.6], [3.4, 2.6, 3.2]],
  finaleDeck: [[LOCK_HW + 2.2, DECK_3 + 1.8, -10.8], [4.2, 3.2, 4.0]],
};

const HARD = {lead: 0.001, dur: 0.001};

export const TAKES: Take[] = [
  {name: 'a', why: 'hook: hero shot looking up past Kapten & Insinyur with giant ship behind into bright airy sky', keys: [
    k(R.a, ['kapten', 'insinyur'], 'MCU', 30, 8, 46, {sy: 0.02, push: 1.04}),
  ]},
  {name: 'b', why: 'wide panorama: 3-chamber concrete staircase + 3 hazy blue mountain layers + open sky', keys: [
    k(R.b, 'prop:valleyAll', 'WS', 22, 20, 56, {sy: 0.02, push: 1.03, ...HARD}),
  ]},
  {name: 'c', why: 'side elevation: Lake Gatun 26M high above sea level 0M', keys: [
    k(R.c, 'prop:elevSide', 'WS', 48, 16, 58, {sy: 0.0, push: 1.02, ...HARD}),
  ]},
  {name: 'd', why: 'MCU reaction: Skeptis sweating beside crossed-out POMPA? sign', keys: [
    k(R.d, 'skeptis', 'MCU', 20, 2, 40, {sx: -0.05, sy: -0.04, push: 1.05, ...HARD}),
  ]},
  {name: 'e', why: 'high 3/4 staircase overview: 3 terraced concrete chambers', keys: [
    k(R.e, 'prop:staircase', 'WS', -24, 28, 54, {sy: 0.02, push: 1.03, ...HARD}),
  ]},
  {name: 'f', why: 'gate closes tight behind ship entering Chamber 1', keys: [
    k(R.f, 'operator', 'MS', 32, 12, 44, {sy: 0.04, push: 1.04, ...HARD}),
  ]},
  {name: 'g', why: 'cutaway: Operator grips & spins red spoked valve wheel', keys: [
    k(R.g, 'operator', 'MS', 8, 6, 42, {sy: 0.04, push: 1.05, ...HARD}),
  ]},
  {name: 'h', why: 'cutaway: giant 5.5m underground culvert, water rushes by gravity', keys: [
    k(R.h, 'insinyur', 'MS', 4, 8, 48, {sy: 0.02, push: 1.04, ...HARD}),
  ]},
  {name: 'i', why: 'cutaway: floor water jets lift ship evenly without tipping', keys: [
    k(R.i, 'prop:cutJets', 'MCU', -6, 10, 44, {sy: 0.04, push: 1.04, ...HARD}),
  ]},
  {name: 'j', why: 'hero angle on towering riveted V-shaped steel miter gate', keys: [
    k(R.j, 'insinyur', 'MS', 24, 9, 46, {sy: 0.04, push: 1.04, ...HARD}),
  ]},
  {name: 'k', why: 'top-down physics diagram: water pressure arrows wedge V-gate tighter', keys: [
    k(R.k, 'prop:gateVTop', 'MCU', 8, 44, 46, {sy: 0.02, push: 1.03, ...HARD}),
  ]},
  {name: 'l', why: 'electric towing mules pull ship straight up Lock 2 & 3', keys: [
    k(R.l, 'buruh1', 'MS', 44, 14, 44, {sy: 0.04, push: 1.04, ...HARD}),
  ]},
  {name: 'm', why: 'golden-hour Lake Gatun wide reveal! 200M liters later', keys: [
    k(R.m, ['kapten', 'insinyur'], 'MS', 6, 8, 44, {sy: -0.02, push: 1.04, ...HARD}),
  ]},
  {name: 'n', why: 'reverse drain down to ocean with white foam plumes', keys: [
    k(R.n, 'operator', 'MS', -28, 14, 44, {sy: 0.04, push: 1.04, ...HARD}),
  ]},
  {name: 'o', why: 'golden sunset hero finale: Insinyur & Kapten cheer side-by-side', keys: [
    k(R.o, ['insinyur', 'kapten'], 'MCU', 14, 4, 44, {sy: 0.02, push: 1.04, ...HARD}),
  ]},
];

// Crisp punchy comic tags & bursts matched to narration beats
export const OVERLAYS: any[] = []; // Ricks: no floating text banners, caption only

export const KICKS: Kick[] = [{t: R.f + 1.45, a: 0.22, z: 0.08}];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [{t: R.m, a: 0.2}];
void END_REAL;
