#!/usr/bin/env python3
"""tools/icons_to_bw.py - black-and-white app icons.

Takes the colour icons from assets/icons/color/icon_<size>.png (copied there from assets/app_icons/ on the first run, so the
originals are never lost), converts them by luminance (Rec. 709 on the sRGB values) with a slight S-curve for contrast
and writes the result over assets/app_icons/icon_<size>.png - the paths game.project points at. Alpha is kept.
Also writes tools/preview_icon_bw.png (contact sheet of every size on light and dark backgrounds).

Run from the project root after tools/render_icon.js:  python tools/icons_to_bw.py
(render_icon.js overwrites assets/app_icons with colour: delete assets/icons/color/ first to take the new colour set.)
"""
import os, shutil, glob
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ICONS = os.path.join(ROOT, "assets", "app_icons")
COLOR = os.path.join(ROOT, "assets", "icons", "color")
CONTRAST = 1.18   # slope of the curve around mid-grey; 1.0 = plain luminance


def bw(img):
    img = img.convert("RGBA")
    r, g, b, a = img.split()
    lum = Image.merge("RGB", (r, g, b)).convert("L", matrix=(0.2126, 0.7152, 0.0722, 0))   # Rec. 709 weights
    lut = [max(0, min(255, int(round(((i / 255.0 - 0.5) * CONTRAST + 0.5) * 255)))) for i in range(256)]
    lum = lum.point(lut)
    return Image.merge("RGBA", (lum, lum, lum, a))


def main():
    os.makedirs(COLOR, exist_ok=True)
    for f in sorted(glob.glob(os.path.join(ICONS, "icon_*.png"))):
        c = os.path.join(COLOR, os.path.basename(f))
        if not os.path.exists(c):
            shutil.copy2(f, c)
    changed = []
    for c in sorted(glob.glob(os.path.join(COLOR, "icon_*.png")), key=lambda p: int(os.path.basename(p)[5:-4])):
        out = os.path.join(ICONS, os.path.basename(c))
        bw(Image.open(c)).save(out)
        changed.append(out)
    # contact sheet
    sizes = [(int(os.path.basename(p)[5:-4]), p) for p in changed]
    sizes.sort()
    small = [s for s in sizes if s[0] <= 192]
    W = sum(s[0] + 16 for s in small) + 16
    sheet = Image.new("RGBA", (W, 2 * 208 + 24), (0, 0, 0, 0))
    for row, bg in enumerate(((235, 235, 235, 255), (24, 26, 30, 255))):
        sheet.paste(Image.new("RGBA", (W, 208 + 12), bg), (0, row * (208 + 12)))
        x = 16
        for size, p in small:
            im = Image.open(p).convert("RGBA")
            sheet.alpha_composite(im, (x, row * (208 + 12) + 8))
            x += size + 16
    sheet.save(os.path.join(ROOT, "tools", "preview_icon_bw.png"))
    print("\n".join(os.path.relpath(p, ROOT) for p in changed))


main()
