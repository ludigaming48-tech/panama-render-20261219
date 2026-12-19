#!/usr/bin/env python3
"""SFX skeleton: builds a sound-effect track from cues.json (see cues.ts) and, optionally, mixes it under a narration file and muxes it into the mp4.

  python3 sfx_mix.py cues.json out/sfx.wav                       -> synthesized placeholder SFX only (whoosh on cuts, boom on kicks, pop on tags, hit on bursts)
  python3 sfx_mix.py cues.json out/mix.wav --voice narasi.wav    -> narration + SFX (SFX ducked 6 dB under speech), loudness-normalised to about -16 LUFS
  python3 sfx_mix.py cues.json out/mix.wav --voice narasi.wav --video out/video.mp4 --mux out/video_audio.mp4

These sounds are SYNTHESIZED PLACEHOLDERS (noise sweeps and sine thumps), good enough to hear the timing. Replace them with real sample files by putting
whoosh.wav / boom.wav / pop.wav / hit.wav in a folder and passing --samples that-folder (mono or stereo, any rate)."""
import argparse, json, os, subprocess, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, resample_poly

SR = 44100
rng = np.random.default_rng(7)

def env(n, a=0.005, d=0.3, shape=3.0):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-shape * t / max(d, 1e-3))

def whoosh(dur=0.32):
    n = int(SR * dur); x = rng.standard_normal(n)
    out = np.zeros(n); mid = int(n * 0.45)
    for lo, hi, seg in ((400, 3200, slice(0, n)),):
        pass
    sweep = np.linspace(500, 5000, n)
    # band-limited noise whose centre frequency rises then falls: cheap sweep by blending three fixed bands
    bands = [(300, 900), (900, 2400), (2400, 6000)]
    w = [np.exp(-((np.arange(n) / n - c) ** 2) / 0.05) for c in (0.2, 0.45, 0.7)]
    for (lo, hi), ww in zip(bands, w):
        sos = butter(2, [lo, hi], 'band', fs=SR, output='sos'); out += sosfilt(sos, x) * ww
    e = np.sin(np.linspace(0, np.pi, n)) ** 1.5
    return 0.5 * out / (np.abs(out).max() + 1e-9) * e

def boom(dur=1.1):
    n = int(SR * dur); t = np.arange(n) / SR
    f = 55 + 70 * np.exp(-t * 14); ph = 2 * np.pi * np.cumsum(f) / SR
    low = np.sin(ph) * env(n, 0.002, 0.45, 3.0)
    sos = butter(2, 2200, 'low', fs=SR, output='sos'); crack = sosfilt(sos, rng.standard_normal(n)) * env(n, 0.001, 0.25, 4.0)
    return 0.9 * (0.8 * low + 0.45 * crack) / 1.2

def pop(dur=0.14):
    n = int(SR * dur); t = np.arange(n) / SR
    return 0.55 * np.sin(2 * np.pi * (420 + 900 * np.exp(-t * 40)) * t) * env(n, 0.001, 0.06, 5.0)

def hit(dur=0.45):
    n = int(SR * dur); t = np.arange(n) / SR
    body = np.sin(2 * np.pi * (140 * np.exp(-t * 9) + 60) * t) * env(n, 0.001, 0.2, 4.0)
    sos = butter(2, [1200, 5000], 'band', fs=SR, output='sos'); tick = sosfilt(sos, rng.standard_normal(n)) * env(n, 0.001, 0.05, 6.0)
    return 0.75 * body + 0.35 * tick

def load_sample(folder, name):
    p = os.path.join(folder, name + '.wav')
    if not folder or not os.path.exists(p): return None
    sr, x = wavfile.read(p); x = x.astype(np.float32); x = x.mean(axis=1) if x.ndim > 1 else x
    if x.dtype.kind != 'f' or np.abs(x).max() > 1.5: x = x / 32768.0
    return resample_poly(x, SR, sr) if sr != SR else x

def place(track, snd, t, gain=1.0):
    i = int(t * SR); j = min(len(track), i + len(snd))
    if i < len(track) and j > i: track[i:j] += snd[: j - i] * gain

def build(cues, dur, samples):
    n = int((dur + 1.0) * SR); tr = np.zeros(n)
    S = {k: load_sample(samples, k) for k in ('whoosh', 'boom', 'pop', 'hit')}
    S = {k: (v if v is not None else {'whoosh': whoosh, 'boom': boom, 'pop': pop, 'hit': hit}[k]()) for k, v in S.items()}
    for c in cues:
        k, t = c['kind'], c['t']
        if k == 'cut': place(tr, S['whoosh'], max(0, t - 0.12), 0.45)
        elif k == 'boom': place(tr, S['boom'], t, min(1.2, 0.7 * c.get('a', 1)))
        elif k == 'tag': place(tr, S['pop'], t, 0.5)
        elif k == 'pop': place(tr, S['pop'], t, 0.5)
        elif k == 'burst': place(tr, S['hit'], t, 0.7)
    return tr[: int(dur * SR)]

def duck(sfx, voice, db=-6.0):
    """lower the SFX while the voice is speaking (simple RMS gate, 80 ms smoothing)"""
    w = int(0.08 * SR); rms = np.sqrt(np.convolve(voice ** 2, np.ones(w) / w, 'same')); g = np.where(rms > 0.02, 10 ** (db / 20), 1.0)
    g = np.convolve(g, np.ones(w) / w, 'same'); return sfx * g[: len(sfx)]

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('cues'); ap.add_argument('out'); ap.add_argument('--voice'); ap.add_argument('--samples', default='')
    ap.add_argument('--video'); ap.add_argument('--mux'); a = ap.parse_args()
    d = json.load(open(a.cues)); dur = d['duration']; sfx = build(d['cues'], dur, a.samples)
    mix = sfx
    if a.voice:
        sr, v = wavfile.read(a.voice); v = v.astype(np.float32); v = v.mean(axis=1) if v.ndim > 1 else v
        if np.abs(v).max() > 1.5: v = v / 32768.0
        if sr != SR: v = resample_poly(v, SR, sr)
        n = max(len(v), len(sfx)); v = np.pad(v, (0, n - len(v))); s = np.pad(sfx, (0, n - len(sfx)))
        mix = v + duck(s, v) * 0.8
    pk = np.abs(mix).max() + 1e-9
    if pk > 0.89: mix = mix * (0.89 / pk)                       # peak <= -1 dBFS
    wavfile.write(a.out, SR, (mix * 32767).astype(np.int16))
    print(f'wrote {a.out}: {len(mix) / SR:.2f} s, peak {20 * np.log10(np.abs(mix).max() + 1e-9):.1f} dBFS, {len(d["cues"])} cues')
    if a.mux and a.video:
        subprocess.check_call(['ffmpeg', '-y', '-loglevel', 'error', '-i', a.video, '-i', a.out, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-shortest', a.mux])
        print('muxed', a.mux)

if __name__ == '__main__': main()
