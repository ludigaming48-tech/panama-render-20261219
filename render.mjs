// One command for every system (no shell quirks with environment variables):
//   npm run render -- 05_traffic full hd        -> out/05_traffic_full_hd.mp4   (1080x1920, Full light)
//   npm run render -- 05_traffic lite preview   -> out/05_traffic_lite_preview.mp4 (540x960, quick look)
// args: <video folder> <lite|full> <preview|hd>.  The checks (gates) run first; the render only starts when they PASS. Old files are never overwritten.
import {spawnSync} from 'node:child_process';
import {existsSync, mkdirSync} from 'node:fs';
const [video = '05_traffic', look = 'full', size = 'hd'] = process.argv.slice(2);
if (!existsSync(`src/videos/${video}`)) { console.error(`No such video folder: src/videos/${video}`); process.exit(1); }
if (!['lite', 'full'].includes(look) || !['preview', 'hd'].includes(size)) { console.error('usage: npm run render -- <video> <lite|full> <preview|hd>'); process.exit(1); }
const env = {...process.env, VIDEO: video, REMOTION_LOOK: look}, sh = process.platform === 'win32';
const run = (cmd, args) => spawnSync(cmd, args, {stdio: 'inherit', env, shell: sh}).status;
console.log(`== checks for ${video} ==`);
if (run('npx', ['tsx', '--tsconfig', `src/videos/${video}/tsconfig.json`, 'src/engine/check/gates.ts']) !== 0) { console.error('CHECKS FAILED: not rendering. Send this window to Claude.'); process.exit(1); }
mkdirSync('out', {recursive: true});
let out = `out/${video}_${look}_${size}.mp4`; for (const x of 'bcdefghijk') { if (!existsSync(out)) break; out = `out/${video}_${look}_${size}_${x}.mp4`; }
console.log(`== rendering ${out} (${size === 'hd' ? '1080x1920' : '540x960'}, ${look} light) ==`);
process.exit(run('npx', ['remotion', 'render', 'src/index.ts', size === 'hd' ? 'Video' : 'Preview', out, '--codec', 'h264', '--concurrency=2', '--timeout=300000']) ?? 1);
