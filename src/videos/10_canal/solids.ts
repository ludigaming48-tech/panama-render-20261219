// Solids & walkable decks for "Pintu Air Kanal Panama" (10_canal)
import {staticSolids, standOn} from '../../engine/kits/canal/canalGeom';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [...staticSolids()];
/** Characters walk ON TOP of the concrete canal walls, so only ground-level obstacles block them */
export const LOGIC_SOLIDS: Box[] = [];
export const DYN_SOLIDS = (_st: any): Box[] => [];
export const STAND_ON: Box[] = [...standOn];
export const CAM_FLOOR = (_x: number, _y: number, _z: number) => 0.1;
export const GATE_WAIVERS: {kind: string; key: string; why: string}[] = [];
