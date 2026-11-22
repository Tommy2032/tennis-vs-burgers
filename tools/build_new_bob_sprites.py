# tools/build_new_bob_sprites.py
# Generates the 5 OTS Bob shooter sprites for Level 5: Bakery Defense
# from the newly generated v2 comic-noir sprite sheet.

import os
import sys
import numpy as np
from PIL import Image, ImageFilter, ImageDraw

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS_DIR = os.path.join(ROOT_DIR, "assets", "level_bakery")
BRAIN_DIR = r"C:\Users\MadKalmar\.gemini\antigravity\brain\c446df0b-cd19-410c-b3dc-93c8394b88a3"
SOURCE_SHEET = os.path.join(BRAIN_DIR, "bob_shotgun_spritesheet_v2_1795186488091.jpg")

def chroma_key_green(img: Image.Image) -> Image.Image:
    """Extract clean RGBA from green screen with despill and soft edge anti-aliasing."""
    arr = np.array(img.convert("RGB"))
    r = arr[:, :, 0].astype(np.float32)
    g = arr[:, :, 1].astype(np.float32)
    b = arr[:, :, 2].astype(np.float32)

    max_rb = np.maximum(r, b)
    g_excess = g - max_rb

    lo, hi = 15.0, 70.0
    alpha = np.clip((hi - g_excess) / (hi - lo), 0.0, 1.0) * 255.0

    # Despill green channel
    g_despilled = np.where(g_excess > 2.0, max_rb, g)

    edge_mask = (alpha > 0.0) & (alpha < 245.0)
    edge_factor = np.clip(alpha / 255.0, 0.25, 1.0)
    r_out = np.where(edge_mask, np.clip(r * edge_factor, 0, 255), r)
    g_out = np.where(edge_mask, np.clip(g_despilled * edge_factor, 0, 255), g_despilled)
    b_out = np.where(edge_mask, np.clip(b * edge_factor, 0, 255), b)

    zero_mask = alpha < 10.0
    alpha = np.where(zero_mask, 0.0, alpha)
    r_out = np.where(zero_mask, 0.0, r_out)
    g_out = np.where(zero_mask, 0.0, g_out)
    b_out = np.where(zero_mask, 0.0, b_out)

    rgba = np.stack([r_out, g_out, b_out, alpha], axis=-1).astype(np.uint8)
    return Image.fromarray(rgba, mode="RGBA")


def process_sprites():
    print(f"Loading source sprite sheet from: {SOURCE_SHEET}")
    if not os.path.exists(SOURCE_SHEET):
        raise FileNotFoundError(f"Source sheet not found: {SOURCE_SHEET}")

    sheet = Image.open(SOURCE_SHEET)
    w, h = sheet.size
    print(f"Sheet dimensions: {w}x{h}")

    # Crop the 4 figures
    f1_crop = chroma_key_green(sheet.crop((20, 0, 360, h)))
    f1_tight = f1_crop.crop(f1_crop.getbbox())

    f2_crop = chroma_key_green(sheet.crop((380, 0, 690, h)))
    f2_tight = f2_crop.crop(f2_crop.getbbox())

    f3_crop = chroma_key_green(sheet.crop((710, 0, 1025, h)))
    f3_tight = f3_crop.crop(f3_crop.getbbox())

    f4_crop = chroma_key_green(sheet.crop((1050, 0, 1355, h)))
    f4_tight = f4_crop.crop(f4_crop.getbbox())

    # Target character height in 360x360 canvas is 265 (top at Y=95, bottom at Y=359)
    target_h = 265
    scale_aim = target_h / float(f1_tight.height)
    print(f"Scale for aiming frames: {scale_aim:.4f}")

    # 1. l5_bob_aim_center.png
    nw1 = int(round(f1_tight.width * scale_aim))
    nh1 = target_h
    s1 = f1_tight.resize((nw1, nh1), Image.Resampling.LANCZOS)
    arr1 = np.array(s1)
    
    # Locate barrel tip in scaled F1
    tip_cols1 = np.where(arr1[0:5, :, 3] > 50)[1]
    barrel_x_s1 = (tip_cols1.min() + tip_cols1.max()) / 2.0
    px1 = int(round(180.0 - barrel_x_s1)) # Place barrel tip dead center at X=180.0
    py1 = 360 - nh1

    im_center = Image.new("RGBA", (360, 360), (0, 0, 0, 0))
    im_center.paste(s1, (px1, py1), s1)
    arr_c = np.array(im_center)
    arr_c[359] = arr_c[358] # Solid bottom row
    im_center = Image.fromarray(arr_c)
    dest_center = os.path.join(ASSETS_DIR, "l5_bob_aim_center.png")
    im_center.save(dest_center)
    print(f"Saved: {dest_center} (barrel_x={barrel_x_s1 + px1:.1f})")

    # Base center of im_center
    b_cols1 = np.where(arr_c[350:360, :, 3] > 50)[1]
    target_base_cx = (b_cols1.min() + b_cols1.max()) / 2.0
    print(f"Target baseline center: {target_base_cx:.1f}")

    # 2. l5_bob_aim_right.png (F2)
    nw2 = int(round(f2_tight.width * scale_aim))
    nh2 = int(round(f2_tight.height * scale_aim))
    s2 = f2_tight.resize((nw2, nh2), Image.Resampling.LANCZOS)
    arr2 = np.array(s2)
    b_cols2 = np.where(arr2[-15:, :, 3] > 50)[1]
    base_cx2 = (b_cols2.min() + b_cols2.max()) / 2.0
    px2 = int(round(target_base_cx - base_cx2))
    py2 = 360 - nh2

    im_right = Image.new("RGBA", (360, 360), (0, 0, 0, 0))
    im_right.paste(s2, (px2, py2), s2)
    arr_r = np.array(im_right)
    arr_r[359] = arr_r[358]
    im_right = Image.fromarray(arr_r)
    dest_right = os.path.join(ASSETS_DIR, "l5_bob_aim_right.png")
    im_right.save(dest_right)
    print(f"Saved: {dest_right}")

    # 3. l5_bob_aim_left.png (F3)
    nw3 = int(round(f3_tight.width * scale_aim))
    nh3 = int(round(f3_tight.height * scale_aim))
    s3 = f3_tight.resize((nw3, nh3), Image.Resampling.LANCZOS)
    arr3 = np.array(s3)
    b_cols3 = np.where(arr3[-15:, :, 3] > 50)[1]
    base_cx3 = (b_cols3.min() + b_cols3.max()) / 2.0
    px3 = int(round(target_base_cx - base_cx3))
    py3 = 360 - nh3

    im_left = Image.new("RGBA", (360, 360), (0, 0, 0, 0))
    im_left.paste(s3, (px3, py3), s3)
    arr_l = np.array(im_left)
    arr_l[359] = arr_l[358]
    im_left = Image.fromarray(arr_l)
    dest_left = os.path.join(ASSETS_DIR, "l5_bob_aim_left.png")
    im_left.save(dest_left)
    print(f"Saved: {dest_left}")

    # 4. l5_bob_shoot.png (F4)
    # Recoil blast fitted to fit inside canvas with top at Y=4
    target_shoot_h = 356
    scale_shoot = target_shoot_h / float(f4_tight.height)
    nw4 = int(round(f4_tight.width * scale_shoot))
    nh4 = target_shoot_h
    s4 = f4_tight.resize((nw4, nh4), Image.Resampling.LANCZOS)
    arr4 = np.array(s4)
    b_cols4 = np.where(arr4[-15:, :, 3] > 50)[1]
    base_cx4 = (b_cols4.min() + b_cols4.max()) / 2.0
    px4 = int(round(target_base_cx - base_cx4))
    py4 = 360 - nh4

    im_shoot = Image.new("RGBA", (360, 360), (0, 0, 0, 0))
    im_shoot.paste(s4, (px4, py4), s4)
    arr_s = np.array(im_shoot)
    arr_s[359] = arr_s[358]
    im_shoot = Image.fromarray(arr_s)
    dest_shoot = os.path.join(ASSETS_DIR, "l5_bob_shoot.png")
    im_shoot.save(dest_shoot)
    print(f"Saved: {dest_shoot}")

    # 5. l5_bob_aim_smoke.png
    # Aim center with stylized curling smoke rising from the twin barrels at (180, 95)
    im_smoke = im_center.copy()
    smoke_layer = Image.new("RGBA", (360, 360), (0, 0, 0, 0))
    draw = ImageDraw.Draw(smoke_layer)
    bx = 180.0
    by = 95.0

    # Twin curling plumes
    draw.ellipse([bx - 14, by - 24, bx - 2, by - 4], fill=(230, 240, 252, 130))
    draw.ellipse([bx - 22, by - 45, bx - 6, by - 18], fill=(215, 228, 245, 95))
    draw.ellipse([bx - 28, by - 68, bx - 10, by - 36], fill=(200, 218, 238, 60))

    draw.ellipse([bx + 2, by - 22, bx + 14, by - 4], fill=(230, 240, 252, 130))
    draw.ellipse([bx + 6, by - 44, bx + 22, by - 16], fill=(215, 228, 245, 95))
    draw.ellipse([bx + 10, by - 66, bx + 28, by - 34], fill=(200, 218, 238, 60))

    smoke_layer = smoke_layer.filter(ImageFilter.GaussianBlur(3.2))
    im_smoke.paste(smoke_layer, (0, 0), smoke_layer)
    dest_smoke = os.path.join(ASSETS_DIR, "l5_bob_aim_smoke.png")
    im_smoke.save(dest_smoke)
    print(f"Saved: {dest_smoke}")

    print("=== All 5 Bob OTS sprites successfully generated and saved! ===")

if __name__ == "__main__":
    process_sprites()
