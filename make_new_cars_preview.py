"""Builds preview_new_cars.png: old and new cars on the asphalt colour, at 1:1 and 4x."""
import os
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(HERE, 'assets')
ASPHALT = (70, 72, 78, 255)
OLD = ['sedan', 'hatchback', 'truck']
NEW = ['ignis_khaki', 'ignis_brown', 'lancer', 'gazelle']
NAMES = OLD + NEW


def row(suffix, scale):
    w, h = 96 * scale, 200 * scale
    img = Image.new('RGBA', (w * len(NAMES), h), ASPHALT)
    for i, n in enumerate(NAMES):
        c = Image.open(os.path.join(ASSETS, '{}_{}.png'.format(n, suffix)))
        if scale != 1:
            c = c.resize((w, h), Image.LANCZOS)
        img.alpha_composite(c, (i * w, 0))
    return img


rows = [row('normal', 1), row('oncoming', 1), row('normal', 4), row('oncoming', 4)]
W = max(r.width for r in rows)
H = sum(r.height for r in rows)
out = Image.new('RGBA', (W, H), ASPHALT)
y = 0
for r in rows:
    out.alpha_composite(r, (0, y))
    y += r.height
out.convert('RGB').save(os.path.join(HERE, 'preview_new_cars.png'))
# 4x crop of just the new ones for quick review
new4 = Image.new('RGBA', (96 * 4 * len(NEW) * 2, 800), ASPHALT)
for i, n in enumerate(NEW):
    for j, suf in enumerate(('normal', 'oncoming')):
        c = Image.open(os.path.join(ASSETS, '{}_{}.png'.format(n, suf))).resize((384, 800), Image.LANCZOS)
        new4.alpha_composite(c, ((i * 2 + j) * 384, 0))
new4.convert('RGB').save(os.path.join(HERE, 'tools', 'preview_new_cars_4x.png') if os.path.isdir(os.path.join(HERE, 'tools')) else os.path.join(HERE, 'preview_new_cars_4x.png'))
print('ok', out.size)
