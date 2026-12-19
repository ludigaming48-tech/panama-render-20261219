// Prints the sound cues of the active story as JSON: hard cuts, kicks (impacts), flashes, overlays (pop / bursts), and the first-footstep-free "ambience" length.
//   VIDEO=05_traffic npx tsx --tsconfig src/videos/05_traffic/tsconfig.json src/engine/tools/cues.ts > out/cues.json
import {CUTS, KICKS, FLASHES} from '../camera/camera';
import {TOTAL} from '../core/clock';
import * as TK from '@story/takes';
const OV: any[] = ((TK as any).OVERLAYS as any[] | undefined) ?? [];
const r = (x: number) => +x.toFixed(3);
const cues = [
  ...CUTS.map((t) => ({t: r(t), kind: 'cut'})),
  ...KICKS.map((k) => ({t: r(k.t), kind: 'boom', a: k.a})),
  ...FLASHES.map((k) => ({t: r(k.t), kind: 'flash', a: k.a})),
  ...OV.map((o) => ({t: r(o.t), kind: o.kind === 'burst' ? 'burst' : o.kind === 'tag' ? 'tag' : 'pop', d: r(o.d), text: o.text ?? ''})),
];
cues.sort((a, b) => a.t - b.t);
console.log(JSON.stringify({duration: r(TOTAL / 30), cues}, null, 1));
