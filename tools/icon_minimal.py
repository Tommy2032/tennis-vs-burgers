#!/usr/bin/env python3
"""tools/icon_minimal.py - minimalist app icon: white burger with black sesame seeds, yellow tennis ball, black background.
Draws a flat master (1024, supersampled) and downsizes it to every size game.project uses.
Colour originals live in assets/icons/color/. Run from the project root: python tools/icon_minimal.py"""
import math
import os
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "assets", "app_icons")
SIZES = [36, 48, 57, 72, 76, 96, 114, 120, 144, 152, 167, 180, 192, 512, 1024]
S = 4096
W, K, Y = (245, 245, 245, 255), (14, 14, 14, 255), (255, 214, 0, 255)

img = Image.new("RGBA", (S, S), K)
d = ImageDraw.Draw(img)
u = S / 1024
def R(x0, y0, x1, y1): return [x0 * u, y0 * u, x1 * u, y1 * u]

# top bun (dome), patty, bottom bun
d.pieslice(R(192, 250, 832, 770), 180, 360, fill=W)
d.rounded_rectangle(R(160, 560, 864, 650), radius=45 * u, fill=W)
d.rounded_rectangle(R(192, 690, 832, 790), radius=50 * u, fill=W)
d.rectangle(R(150, 535, 874, 560), fill=K)
d.rectangle(R(150, 650, 874, 690), fill=K)

# sesame seeds: black tilted ovals on the dome (x, y, angle)
SEEDS = ((300, 465, -25), (370, 420, 25), (450, 485, 70), (520, 380, -15), (570, 460, 35),
         (630, 490, -40), (330, 360 + 60, 80), (700, 430, 50), (235, 490, 10), (380, 500, -60))
for cx, cy, a in SEEDS:
    r = math.radians(a)
    pts = []
    for i in range(28):
        th = 2 * math.pi * i / 28
        x, y = 28 * math.cos(th), 13 * math.sin(th)
        pts.append(((cx + x * math.cos(r) - y * math.sin(r)) * u, (cy + x * math.sin(r) + y * math.cos(r)) * u))
    d.polygon(pts, fill=K)

# tennis ball (yellow) in the corner with seams
d.ellipse(R(640, 130, 900, 390), fill=Y)
d.arc(R(600, 130, 760, 390), -60, 60, fill=K, width=int(14 * u))
d.arc(R(780, 130, 940, 390), 120, 240, fill=K, width=int(14 * u))

master = img.resize((1024, 1024), Image.LANCZOS)
for s in SIZES:
    master.resize((s, s), Image.LANCZOS).save(os.path.join(OUT, f"icon_{s}.png"))
print("ok")

