#!/usr/bin/env python3
"""LITE and FULL tiers use different rig files (REMOTION_LOOK=full swaps engine/chars/rig for engine/chars_full/rig).
Every act / PersonP field added to one MUST exist in the other, or the Full render crashes on the first frame that uses it.
Run:  python3 src/engine/tools/check_rig_parity.py   (exit 0 = identical)"""
import re, sys, pathlib
root = pathlib.Path(__file__).resolve().parents[1]
def read(p): return (root / p).read_text()
def acts(s):
    i = s.index('const ACTS'); j = s.index('function blendArm', i)
    return set(a or b for a, b in re.findall(r"^  (\w+): \(c\)|^  (idle),", s[i:j], re.M))
def union(s):
    m = re.search(r"export type ActName = ([^;]*);", s, re.S); return set(re.findall(r"'(\w+)'", m.group(1)))
def fields(s):
    m = re.search(r"export type PersonP = \{(.*?)\n\};", s, re.S); return set(re.findall(r"^\s+(\w+)\??:", m.group(1), re.M)) | set(re.findall(r"[;{]\s*(\w+)\??:", m.group(1).split('\n')[1] if '\n' in m.group(1) else ''))
L, F = read('chars/rig.tsx'), read('chars_full/rig.tsx'); bad = 0
for name, fn in (('ACTS keys', acts), ('ActName union', union), ('PersonP fields', fields)):
    a, b = fn(L), fn(F)
    if a != b: bad += 1; print(f'MISMATCH {name}: only in LITE {sorted(a - b)} | only in FULL {sorted(b - a)}')
    else: print(f'ok  {name}: {len(a)}')
for sym in ('slamFrames', 'applyGrab', 'applyGrip', 'computePose'):
    if (sym in L) != (sym in F): bad += 1; print('MISMATCH symbol', sym)
sys.exit(1 if bad else 0)
