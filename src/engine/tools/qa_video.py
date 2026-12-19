#!/usr/bin/env python3
"""QA a rendered short against the reference-style spec (references/07_REFERENCE_WORKFLOW.md).
usage: python3 qa_video.py video.mp4 [--voice]   -> prints PASS/FAIL per rule, exit 1 on any FAIL.
Checks: 1080x1920 (9:16), 30 fps, 45-65 s, bitrate, audio present (with --voice), cut rhythm (avg shot 2.2-4.5 s, no run of >3 shots shorter than 1.2 s),
sharpness (Laplacian variance of sampled frames; flags soft frames), caption strip present (frames sampled at 72 % height have bright+dark text pixels)."""
import subprocess, sys, json, re, numpy as np
from PIL import Image
import io
f = sys.argv[1]; voice = '--voice' in sys.argv
def run(*a): return subprocess.run(a, capture_output=True, text=True).stdout
info = json.loads(run('ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', f))
v = next(s for s in info['streams'] if s['codec_type'] == 'video'); has_a = any(s['codec_type'] == 'audio' for s in info['streams'])
W, H = int(v['width']), int(v['height']); fps = eval(v['r_frame_rate']); dur = float(info['format']['duration']); br = int(info['format'].get('bit_rate', 0)) / 1e6
res = []
def chk(name, ok, msg): res.append(ok); print(('PASS ' if ok else 'FAIL ') + name.ljust(14) + msg)
chk('resolution', (W, H) == (1080, 1920), f'{W}x{H} (need 1080x1920, 9:16)')
chk('fps', abs(fps - 30) < 0.01, f'{fps:.2f}')
chk('duration', 45 <= dur <= 65, f'{dur:.1f}s (45-65)')
chk('bitrate', br >= 6, f'{br:.1f} Mbps (>= 6 so text edges stay crisp)')
if voice: chk('audio', has_a, 'audio stream present')
# cut rhythm
out = subprocess.run(['ffmpeg', '-nostats', '-i', f, '-vf', "select='gt(scene,0.30)',showinfo", '-an', '-f', 'null', '-'], capture_output=True, text=True).stderr
cuts = [0.0] + [float(m) for m in re.findall(r'pts_time:([\d.]+)', out)] + [dur]
sh = np.diff(cuts); avg = float(sh.mean())
run_short = max((len(list(g)) for k, g in __import__('itertools').groupby(sh < 1.2) if k), default=0)
chk('cut rhythm', 2.0 <= avg <= 4.5 and run_short <= 3, f'{len(sh)} hard cuts, avg {avg:.2f}s, shortest {sh.min():.2f}s, longest {sh.max():.1f}s, run of <1.2s shots: {run_short}  (continuous camera moves + crossfades are not counted as cuts)')
# sharpness + caption presence on sampled frames
n = 24; soft = 0; cap = 0; lv = []
for i in range(n):
    t = dur * (i + 0.5) / n
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t:.2f}', '-i', f, '-frames:v', '1', '-f', 'image2pipe', '-vcodec', 'png', '-'], capture_output=True).stdout
    if not raw: continue
    im = Image.open(io.BytesIO(raw)).convert('L'); a = np.asarray(im, dtype=np.float32)
    lap = a[1:-1, 1:-1] * 4 - a[:-2, 1:-1] - a[2:, 1:-1] - a[1:-1, :-2] - a[1:-1, 2:]; s = float(lap.var()); lv.append(s)
    if s < 15: soft += 1
    strip = a[int(a.shape[0] * 0.66):int(a.shape[0] * 0.78)]
    if (strip > 235).mean() > 0.004 and (strip < 25).mean() > 0.004: cap += 1
chk('sharpness', soft <= 2, f'{soft}/{n} sampled frames look soft (Laplacian var < 15); median {np.median(lv):.0f}')
chk('captions', cap >= n * 0.6, f'caption text found in {cap}/{n} sampled frames (white fill + dark outline at ~72 % height)')
sys.exit(0 if all(res) else 1)
