# -*- coding: utf-8 -*-
import os, sys

CABIN_JS = r'C:\Users\Agate\Documents\tennis-vs-burgers\tools\render_level2_cabin.js'

with open(CABIN_JS, 'r', encoding='utf-8') as f:
    orig = f.read()

m1 = '// 2. INTERIOR CUTSCENE ART'
m2 = '// 6. EXTERIOR SIDE-VIEW STAGE'

p1 = orig.find(m1)
p2 = orig.find(m2)

if p1 == -1 or p2 == -1:
    raise RuntimeError(f"Markers not found: p1={p1}, p2={p2}")

# Find start of section 2 comment header
sec2_start = orig.rfind('// ═', 0, p1)
if sec2_start == -1:
    sec2_start = orig.rfind('\n', 0, p1) + 1

# Find start of section 6 comment header
sec6_start = orig.rfind('// ═', 0, p2)
if sec6_start == -1:
    sec6_start = orig.rfind('\n', 0, p2) + 1

print(f"Found section 2 from {sec2_start} to {sec6_start}")
