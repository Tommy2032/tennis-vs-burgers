import os
import math
import random
from PIL import Image, ImageDraw, ImageFilter

def noise_tex(w, h, base, amt=20):
    img = Image.new("RGBA", (w, h), base)
    px = img.load()
    r, g, b, a = base
    for y in range(h):
        for x in range(w):
            n = random.randint(-amt, amt)
            px[x, y] = (max(0,min(255,r+n)), max(0,min(255,g+n)), max(0,min(255,b+n)), 255)
    return img

def main():
    W, H = 720, 1280

    sea_w   = int(W * 0.06)   # 43
    beach_w = int(W * 0.22)   # 158
    side_w  = int(W * 0.22)   # 159
    road_w  = int(W * 0.44)   # 317
    
    x_sea   = 0
    x_beach = x_sea   + sea_w
    x_side  = x_beach + beach_w
    x_road  = x_side  + side_w
    x_bldg  = int(W * 0.94)   # 676 px to W (720 px)

    # 1. Start with a solid, 100% opaque base image filled with dark concrete #2A2A2A
    img  = Image.new("RGBA", (W, H), (42, 42, 42, 255))
    draw = ImageDraw.Draw(img)

    # ── 1. OCEAN ─────────────────────────────────────────────────────────────────
    sea_img = Image.new("RGBA", (sea_w, H), (0, 0, 0, 255))
    sea_px  = sea_img.load()
    deep  = (0,  119, 182)
    light = (72, 202, 228)
    for x in range(sea_w):
        t = x / max(1, sea_w - 1)
        rc = int(deep[0] + (light[0]-deep[0]) * t)
        gc = int(deep[1] + (light[1]-deep[1]) * t)
        bc = int(deep[2] + (light[2]-deep[2]) * t)
        for y in range(H):
            sea_px[x, y] = (rc, gc, bc, 255)
    img.paste(sea_img, (x_sea, 0))

    # ── 2. BEACH ─────────────────────────────────────────────────────────────────
    beach_img = noise_tex(beach_w, H, (230, 200, 148, 255), amt=12)
    img.paste(beach_img, (x_beach, 0))

    # Wet shoreline blend at ocean/beach boundary (opaque)
    damp_w = 24
    damp_px = img.load()
    for x in range(damp_w):
        t = x / float(damp_w)
        target_x = x_beach - 6 + x
        if 0 <= target_x < W:
            wet = (0, 160, 190)
            dry = (194, 155, 99)
            rc = int(wet[0] + (dry[0]-wet[0]) * t)
            gc = int(wet[1] + (dry[1]-wet[1]) * t)
            bc = int(wet[2] + (dry[2]-wet[2]) * t)
            for y in range(H):
                old = damp_px[target_x, y]
                blend_r = int(old[0] * (1 - (1-t)*0.7) + rc * (1-t)*0.7)
                blend_g = int(old[1] * (1 - (1-t)*0.7) + gc * (1-t)*0.7)
                blend_b = int(old[2] * (1 - (1-t)*0.7) + bc * (1-t)*0.7)
                damp_px[target_x, y] = (blend_r, blend_g, blend_b, 255)

    # ── 3. SIDEWALK ──────────────────────────────────────────────────────────────
    side_img = noise_tex(side_w, H, (178, 174, 174, 255), amt=8)
    sd = ImageDraw.Draw(side_img)
    TILE = 64
    for y in range(0, H, TILE):
        sd.line([(0, y), (side_w, y)], fill=(138,134,134,255), width=2)
        for x in range(0, side_w, 48):
            off = 24 if (y // TILE) % 2 == 0 else 0
            sd.line([(x+off, y), (x+off, y+TILE)], fill=(138,134,134,255), width=2)
    sd.rectangle([0, 0, 7, H], fill=(115, 76, 44, 255))
    sd.line([(7, 0), (7, H)], fill=(80, 46, 20, 255), width=1)
    img.paste(side_img, (x_side, 0))

    # ── 4. ROAD (Explicitly up to x_bldg) ─────────────────────────────────────────
    actual_road_w = x_bldg - x_road
    road_img = noise_tex(actual_road_w, H, (44, 46, 50, 255), amt=5)
    rd = ImageDraw.Draw(road_img)
    rd.line([(4, 0), (4, H)], fill=(210,210,210,255), width=4)
    rd.line([(actual_road_w-5, 0), (actual_road_w-5, H)], fill=(210,210,210,255), width=4)
    cx = actual_road_w // 2
    DL, GL = 80, 80
    for y in range(0, H, DL+GL):
        rd.line([(cx, y), (cx, y+DL)], fill=(240,240,230,255), width=6)
    img.paste(road_img, (x_road, 0))

    # ── 5. BUILDING FOUNDATION (94% to 100% width area = 676px to 720px) ─────────
    # Explicitly filled with 100% solid, fully opaque dark concrete #2A2A2A (42, 42, 42, 255)
    draw.rectangle([x_bldg, 0, W, H], fill=(42, 42, 42, 255))
    
    bldg_w = W - x_bldg
    pavement_overlay = noise_tex(bldg_w, H, (42, 42, 42, 255), amt=3)
    img.paste(pavement_overlay, (x_bldg, 0))

    # Curb boundary highlight
    draw.line([(x_bldg, 0), (x_bldg, H)], fill=(96, 96, 96, 255), width=3)

    # ── 6. Enforce 100% opacity across all pixels — absolutely zero transparency ─
    img.putalpha(255)

    out = r"c:\Users\MadKalmar\Scroll to Fit\assets\coastal_bg.png"
    os.makedirs(os.path.dirname(out), exist_ok=True)
    img.save(out)
    print(f"Saved: {out} successfully! Alpha is guaranteed 255 everywhere.")

if __name__ == "__main__":
    main()
