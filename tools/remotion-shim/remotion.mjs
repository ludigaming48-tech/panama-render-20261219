#!/usr/bin/env node
// Local shim: satisfies `npx remotion render src/index.ts Video out/seg-N.mp4 --frames=A-B ...`
// by rendering our canvas/Three.js frames (render.mjs, 4 parallel workers) and encoding with ffmpeg.
import { spawn, execFileSync } from 'child_process';
import fs from 'fs';
import path from 'path';

const TOTAL = 1632;
const args = process.argv.slice(2);
if (args[0] !== 'render') { console.error('shim only supports render'); process.exit(1); }
const framesArg = args.find(a => a.startsWith('--frames='));
if (!framesArg) { console.error('no --frames'); process.exit(1); }
let [start, end] = framesArg.slice(9).split('-').map(Number);
end = Math.min(end, TOTAL - 1);
const out = args.find(a => a.endsWith('.mp4'));
if (!out) { console.error('no output mp4'); process.exit(1); }
console.log(`emu shim: frames ${start}-${end} -> ${out}`);

// Ensure a Chromium binary
let chrome = process.env.CHROME_PATH;
if (!chrome || !fs.existsSync(chrome)) {
  const res = execFileSync('npx', ['--yes', '@puppeteer/browsers', 'install', 'chrome-headless-shell@stable', '--path', '.browsers'], { encoding: 'utf8' });
  console.log(res);
  chrome = res.trim().split(/\s+/).pop();
}
console.log('chrome:', chrome);

const framesDir = path.join('frames-tmp', path.basename(out, '.mp4'));
fs.mkdirSync(framesDir, { recursive: true });
fs.mkdirSync(path.dirname(out), { recursive: true });

const count = end - start + 1;
const WORKERS = Math.min(4, count);
const chunks = [];
for (let w = 0; w < WORKERS; w++) {
  const a = start + Math.floor(count * w / WORKERS);
  const b = start + Math.floor(count * (w + 1) / WORKERS) - 1;
  if (b >= a) chunks.push([a, b]);
}
await Promise.all(chunks.map(([a, b]) => new Promise((resolve, reject) => {
  const p = spawn('node', ['render.mjs', framesDir, `${a}-${b}`], {
    env: { ...process.env, CHROME_PATH: chrome }, stdio: 'inherit'
  });
  p.on('exit', code => code === 0 ? resolve() : reject(new Error(`worker ${a}-${b} exit ${code}`)));
})));

// verify completeness
for (let f = start; f <= end; f++) {
  const p = path.join(framesDir, `f${String(f).padStart(4, '0')}.jpg`);
  if (!fs.existsSync(p) || fs.statSync(p).size < 2000) { console.error('missing/small frame', p); process.exit(1); }
}
try { execFileSync('ffmpeg', ['-version'], { stdio: 'pipe' }); }
catch { console.log('ffmpeg missing, installing'); execFileSync('sudo', ['apt-get', 'update', '-qq'], { stdio: 'inherit' }); execFileSync('sudo', ['apt-get', 'install', '-y', '-qq', 'ffmpeg'], { stdio: 'inherit' }); }
execFileSync('ffmpeg', ['-y', '-v', 'error', '-framerate', '30', '-start_number', String(start),
  '-i', path.join(framesDir, 'f%04d.jpg'), '-frames:v', String(count),
  '-c:v', 'libx264', '-crf', '14', '-pix_fmt', 'yuv420p', '-r', '30', out], { stdio: 'inherit' });
console.log('done', out, fs.statSync(out).size, 'bytes');

// Publish segment to its own branch so it can be fetched via raw.githubusercontent
// (nightly.link artifact proxy is returning 500).
try {
  const segName = path.basename(out, '.mp4');
  const branch = `emu-${segName}`;
  const git = (a) => execFileSync('git', a, { stdio: 'inherit' });
  git(['config', 'user.email', 'render@local']);
  git(['config', 'user.name', 'render']);
  git(['checkout', '--orphan', branch]);
  git(['rm', '-rf', '--cached', '.']);
  fs.copyFileSync(out, `${segName}.mp4`);
  git(['add', '-f', `${segName}.mp4`]);
  git(['commit', '-m', `emu segment ${segName}`]);
  git(['push', '-f', 'origin', branch]);
  console.log('published branch', branch);
} catch (e) { console.error('publish failed', e.message); process.exit(1); }
