// Dynamic atmosphere for "Pintu Air Kanal Panama" (10_canal):
// Airy bright sky + blue receding atmospheric haze (morning/midday -> cutaway cyan -> golden sunset finale)
import type {Tod, Atmos} from '../../engine/look/look';
import {SHOT_REAL} from './timeline';
import {shotAt} from '../../engine/core/clock';

export const TOD: [number, Tod][] = Object.entries(SHOT_REAL as Record<string, number>)
  .sort((a, b) => a[1] - b[1])
  .map(([, t]) => [t, 'workshop'] as [number, Tod]);

export const INTERIOR = {
  shots: [] as string[],
  centre: [0, 0] as [number, number],
  pool: [0, 0, 1] as [number, number, number],
  lamp: [0, 3, 1] as [number, number, number],
  lampPt: [0, 3, 1] as [number, number, number],
  cool: [0, 2, 5] as [number, number, number],
  warm: [0, 3, 1] as [number, number, number],
};

export const MOOD = (_f: number) => 0;
export const OPTS = {noStreetFx: true, sunX: [-300, 350] as [number, number], sunZ: [-200, 200] as [number, number]};

export function ATMOS(f: number): Atmos {
  const s = shotAt(f).name;
  // Golden hour finale on Lake Gatun & hero sunset (takes m, o)
  if (s === 'm' || s === 'o') {
    return {
      bg: '#6e8ec8',
      fog: {color: '#e8c29e', near: 75, far: 260},
      sun: 0.78, sky: 0.74, amb: 0.68, rim: 0.95,
      sunCol: '#ffd08e', skyCol: '#9a96c8', groundCol: '#a67658', ambCol: '#d4b4a8', rimCol: '#ffe2aa',
      tint: '#fff6ec',
    };
  }
  // Cutaway / technical diagram shots (g, h, i, j, k): crisp high clarity, balanced warm-cool contrast
  if (s === 'g' || s === 'h' || s === 'i' || s === 'j' || s === 'k') {
    return {
      bg: '#5caae8',
      fog: {color: '#b4e0f6', near: 72, far: 250},
      sun: 0.76, sky: 0.76, amb: 0.72, rim: 0.85,
      sunCol: '#fff6e0', skyCol: '#a2cef2', groundCol: '#968870', ambCol: '#c6d8ec', rimCol: '#d6f0ff',
      tint: '#fdfeff',
    };
  }
  // Bright airy tropical morning/midday (a..f, l, n): crisp cobalt sky & warm rich concrete vs cool shadows
  return {
    bg: '#4fa2e6',
    fog: {color: '#b2dcf4', near: 72, far: 250},
    sun: 0.78, sky: 0.72, amb: 0.66, rim: 0.85,
    sunCol: '#fff4da', skyCol: '#9ec8ee', groundCol: '#98886e', ambCol: '#c4d6ea', rimCol: '#dff0ff',
    tint: '#fffdf9',
  };
}
