// Set wrapper for "Pintu Air Kanal Panama" (10_canal)
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {CanalView} from '../../engine/kits/canal/canal';
import type {Stage} from './stage';

export const AUDIO: {voice: string | null; bed: string | null} = {voice: null, bed: null};
export const useSetData = () => React.useMemo(() => ({}), []);
type P = {d: any; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({f, st, cam}) => <CanalView t={st.canal} f={f} cam={cam} />;
export const SetAfter: React.FC<P> = () => null;
