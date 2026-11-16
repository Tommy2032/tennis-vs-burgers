# tools/build_c6_hd_pngs.py
# High-Resolution Raster Character & Monster Burger Sprite Generator for Cutscene 6 ("The Bakery Sanctuary")
# Generates detailed, beautifully illustrated PNG sprites matching Bob's canonical look and the official evil burger.

import os
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW_DIR = os.path.join(ROOT_DIR, "tools", "cutscene6_raw")
OUT_DIR = os.path.join(ROOT_DIR, "assets", "cutscenes", "cutscene_bakery")
INTRO_BURGER_PATH = os.path.join(ROOT_DIR, "assets", "intro", "intro_burger.png")

os.makedirs(OUT_DIR, exist_ok=True)

def fit_into_canvas(src_img, target_w, target_h, pad_x=10, pad_bottom=10):
    bbox = src_img.getbbox()
    if bbox:
        src_img = src_img.crop(bbox)
    scale = min((target_w - 2 * pad_x) / src_img.width, (target_h - pad_bottom - 10) / src_img.height)
    new_w, new_h = int(src_img.width * scale), int(src_img.height * scale)
    scaled = src_img.resize((new_w, new_h), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (target_w, target_h), (0, 0, 0, 0))
    pos_x = (target_w - new_w) // 2
    pos_y = target_h - new_h - pad_bottom
    canvas.paste(scaled, (pos_x, pos_y), scaled)
    return canvas

def build_bob_sprites():
    print("Building Bob HD sprites...")

    # 1. Bob Run (340 x 480)
    run_raw = Image.open(os.path.join(RAW_DIR, "bob_run_raw.png"))
    c6_bob_run = fit_into_canvas(run_raw, 340, 480, pad_x=15, pad_bottom=10)
    c6_bob_run.save(os.path.join(OUT_DIR, "c6_bob_run.png"))
    print("  -> c6_bob_run.png (340x480)")

    # 2. Bob Shotgun Aim/Fire (420 x 480)
    shotgun_raw = Image.open(os.path.join(RAW_DIR, "bob_shotgun_raw.png"))
    c6_bob_shotgun = fit_into_canvas(shotgun_raw, 420, 480, pad_x=10, pad_bottom=10)
    c6_bob_shotgun.save(os.path.join(OUT_DIR, "c6_bob_shotgun.png"))
    print("  -> c6_bob_shotgun.png (420x480)")

    # 3. Bob Bolting Door (340 x 480)
    bolting_raw = Image.open(os.path.join(RAW_DIR, "bob_bolting_raw.png"))
    bolting_crop = bolting_raw.crop((0, 0, 770, bolting_raw.height))
    c6_bob_bolting = fit_into_canvas(bolting_crop, 340, 480, pad_x=10, pad_bottom=10)
    c6_bob_bolting.save(os.path.join(OUT_DIR, "c6_bob_bolting.png"))
    print("  -> c6_bob_bolting.png (340x480)")

    # 4. Bob Relief / Victory in Bakery (340 x 480)
    relief_raw = Image.open(os.path.join(RAW_DIR, "bob_relief_raw.png"))
    c6_bob_relief = fit_into_canvas(relief_raw, 340, 480, pad_x=15, pad_bottom=10)
    c6_bob_relief.save(os.path.join(OUT_DIR, "c6_bob_relief.png"))
    print("  -> c6_bob_relief.png (340x480)")

def build_burger_sprites():
    print("Building Burger HD sprites from canonical intro_burger...")
    if not os.path.exists(INTRO_BURGER_PATH):
        raise FileNotFoundError(f"Missing intro burger: {INTRO_BURGER_PATH}")

    head_orig = Image.open(INTRO_BURGER_PATH)
    head_bbox = head_orig.getbbox()
    head = head_orig.crop(head_bbox)
    hw, hh = head.size

    # 5. Burger Horde (440 x 300)
    horde_canvas = Image.new("RGBA", (440, 300), (0, 0, 0, 0))

    def make_running_burger(scale, leg_angle_l, leg_angle_r, brightness=1.0):
        bw = int(hw * scale)
        bh = int(hh * scale)
        b_scaled = head.resize((bw, bh), Image.Resampling.LANCZOS)
        if brightness != 1.0:
            b_scaled = ImageEnhance.Brightness(b_scaled).enhance(brightness)

        tot_h = int(bh * 1.55)
        b_img = Image.new("RGBA", (bw + 80, tot_h), (0, 0, 0, 0))
        draw = ImageDraw.Draw(b_img)

        cx = (bw + 80) // 2
        hip_y = int(bh * 0.86)

        thigh_w = max(10, int(22 * scale))
        calf_w = max(8, int(18 * scale))

        # Left leg
        lx1, ly1 = cx - int(bw * 0.18), hip_y
        lx2 = lx1 + int(np.cos(np.radians(leg_angle_l)) * (bh * 0.48))
        ly2 = ly1 + int(np.sin(np.radians(leg_angle_l)) * (bh * 0.48))
        fx1 = lx2 + int(np.cos(np.radians(leg_angle_l + 35)) * (bh * 0.22))
        fy1 = ly2 + int(np.sin(np.radians(leg_angle_l + 35)) * (bh * 0.16))

        # Right leg
        rx1, ry1 = cx + int(bw * 0.18), hip_y
        rx2 = rx1 + int(np.cos(np.radians(leg_angle_r)) * (bh * 0.48))
        ly2_r = ry1 + int(np.sin(np.radians(leg_angle_r)) * (bh * 0.48))
        fx2 = rx2 + int(np.cos(np.radians(leg_angle_r + 35)) * (bh * 0.22))
        fy2 = ly2_r + int(np.sin(np.radians(leg_angle_r + 35)) * (bh * 0.16))

        # Ground shadow
        draw.ellipse([cx - int(bw * 0.45), tot_h - 18, cx + int(bw * 0.45), tot_h - 2], fill=(10, 14, 22, 120))

        # Dark comic limbs with muscle tone
        draw.line([(lx1, ly1), (lx2, ly2)], fill=(15, 18, 24, 255), width=thigh_w + 4)
        draw.line([(lx2, ly2), (fx1, fy1)], fill=(15, 18, 24, 255), width=calf_w + 4)
        draw.line([(rx1, ry1), (rx2, ly2_r)], fill=(15, 18, 24, 255), width=thigh_w + 4)
        draw.line([(rx2, ly2_r), (fx2, fy2)], fill=(15, 18, 24, 255), width=calf_w + 4)

        draw.line([(lx1, ly1), (lx2, ly2)], fill=(32, 38, 52, 255), width=thigh_w)
        draw.line([(lx2, ly2), (fx1, fy1)], fill=(40, 48, 64, 255), width=calf_w)
        draw.line([(rx1, ry1), (rx2, ly2_r)], fill=(32, 38, 52, 255), width=thigh_w)
        draw.line([(rx2, ly2_r), (fx2, fy2)], fill=(40, 48, 64, 255), width=calf_w)

        # Athletic sneakers
        def draw_pro_sneaker(kx, ky, toe_x, toe_y):
            foot_len = max(20, int(42 * scale))
            foot_h = max(10, int(20 * scale))
            sx0, sx1 = min(kx, toe_x) - foot_len // 2, max(kx, toe_x) + foot_len // 2
            sy0, sy1 = min(ky, toe_y) - foot_h // 2, max(ky, toe_y) + foot_h // 2
            draw.ellipse([sx0, sy0, sx1, sy1], fill=(245, 245, 245, 255), outline=(15, 18, 24, 255), width=2)
            mid_y = (sy0 + sy1) // 2
            draw.line([(sx0 + 4, mid_y), (sx1 - 4, mid_y)], fill=(225, 42, 38, 255), width=max(2, int(4 * scale)))
            draw.line([(sx0 + 2, sy1 - 2), (sx1 - 2, sy1 - 2)], fill=(25, 28, 35, 255), width=max(2, int(3 * scale)))

        draw_pro_sneaker(lx2, ly2, fx1, fy1)
        draw_pro_sneaker(rx2, ly2_r, fx2, fy2)

        b_img.paste(b_scaled, (40, 0), b_scaled)
        return b_img

    # Far right
    b1 = make_running_burger(0.34, 75, 115, 0.75)
    horde_canvas.paste(b1, (230, 20), b1)
    # Mid
    b2 = make_running_burger(0.38, 115, 65, 0.88)
    horde_canvas.paste(b2, (120, 30), b2)
    # Front Alpha
    b3 = make_running_burger(0.46, 60, 130, 1.0)
    horde_canvas.paste(b3, (0, 15), b3)

    horde_canvas.save(os.path.join(OUT_DIR, "c6_burger_horde.png"))
    print("  -> c6_burger_horde.png (440x300)")

    # 6. Burger Blast (460 x 340) - Visceral Point-Blank Shotgun Detonation
    blast_canvas = Image.new("RGBA", (460, 340), (0, 0, 0, 0))
    b_draw = ImageDraw.Draw(blast_canvas)

    trailing = head.resize((int(hw * 0.38), int(hh * 0.38)), Image.Resampling.LANCZOS).rotate(25, expand=True)
    trailing = ImageEnhance.Brightness(trailing).enhance(0.65)
    blast_canvas.paste(trailing, (270, 75), trailing)

    cx, cy = 185, 160
    for r, col in [
        (145, (231, 76, 60, 45)),
        (110, (230, 126, 34, 100)),
        (80, (241, 196, 15, 180)),
        (48, (255, 242, 204, 240)),
        (26, (255, 255, 255, 255)),
    ]:
        b_draw.ellipse([cx - r, cy - int(r * 0.8), cx + r, cy + int(r * 0.8)], fill=col)

    for angle in range(0, 360, 20):
        rad = np.radians(angle)
        length = np.random.RandomState(angle).randint(75, 160)
        x2 = cx + int(np.cos(rad) * length)
        y2 = cy + int(np.sin(rad) * length * 0.8)
        b_draw.line([(cx, cy), (x2, y2)], fill=(255, 240, 160, 210), width=3)

    def make_torn_chunk(crop_box, target_size, angle):
        sub = head.crop(crop_box)
        scaled = sub.resize(target_size, Image.Resampling.LANCZOS)
        mask = Image.new("L", scaled.size, 255)
        m_draw = ImageDraw.Draw(mask)
        mw, mh = scaled.size
        pts = [(0, int(mh * 0.2)), (int(mw * 0.15), int(mh * 0.5)), (0, int(mh * 0.8))]
        m_draw.polygon(pts, fill=0)
        pts_r = [(mw, int(mh * 0.3)), (int(mw * 0.85), int(mh * 0.6)), (mw, int(mh * 0.9))]
        m_draw.polygon(pts_r, fill=0)
        scaled.putalpha(Image.fromarray(np.minimum(np.array(scaled.getchannel("A")), np.array(mask))))
        return scaled.rotate(angle, expand=True, resample=Image.Resampling.BICUBIC)

    c1 = make_torn_chunk((0, 0, int(hw * 0.55), int(hh * 0.38)), (140, 80), 38)
    blast_canvas.paste(c1, (35, 25), c1)

    c2 = make_torn_chunk((int(hw * 0.45), 0, hw, int(hh * 0.38)), (130, 75), -30)
    blast_canvas.paste(c2, (205, 15), c2)

    cj = make_torn_chunk((int(hw * 0.15), int(hh * 0.28), int(hw * 0.75), int(hh * 0.6)), (125, 70), -45)
    blast_canvas.paste(cj, (60, 125), cj)

    cp1 = make_torn_chunk((0, int(hh * 0.5), int(hw * 0.55), int(hh * 0.78)), (130, 60), 48)
    blast_canvas.paste(cp1, (25, 215), cp1)

    cp2 = make_torn_chunk((int(hw * 0.4), int(hh * 0.5), hw, int(hh * 0.78)), (135, 60), -38)
    blast_canvas.paste(cp2, (225, 235), cp2)

    cb = make_torn_chunk((0, int(hh * 0.7), hw, hh), (145, 55), -12)
    blast_canvas.paste(cb, (115, 268), cb)

    for sx, sy, sr, scol in [
        (85, 95, 13, (225, 42, 32, 255)),
        (285, 175, 11, (225, 42, 32, 255)),
        (135, 75, 9, (248, 196, 32, 255)),
        (245, 215, 10, (248, 196, 32, 255)),
        (155, 235, 8, (46, 204, 113, 240)),
        (75, 185, 7, (46, 204, 113, 240)),
        (190, 45, 4, (255, 250, 230, 255)),
        (110, 140, 4, (255, 250, 230, 255)),
        (230, 150, 5, (255, 250, 230, 255)),
    ]:
        b_draw.ellipse([sx - sr, sy - sr, sx + sr, sy + sr], fill=scol, outline=(24, 10, 5, 255), width=2)

    blast_canvas.save(os.path.join(OUT_DIR, "c6_burger_blast.png"))
    print("  -> c6_burger_blast.png (460x340)")

    # 7. Burger Window (300 x 360) - Menacing Monster Peering from Rainy Night
    win_canvas = Image.new("RGBA", (300, 360), (0, 0, 0, 0))
    bw, bh = 240, 240
    b_scaled = head.resize((bw, bh), Image.Resampling.LANCZOS)
    arr = np.array(b_scaled)
    is_eye = (arr[:, :, 0] > 180) & (arr[:, :, 1] > 90) & (arr[:, :, 2] < 90)
    non_eye = ~is_eye & (arr[:, :, 3] > 0)
    arr[non_eye, 0] = (arr[non_eye, 0] * 0.74).astype(np.uint8)
    arr[non_eye, 1] = (arr[non_eye, 1] * 0.74).astype(np.uint8)
    arr[non_eye, 2] = (arr[non_eye, 2] * 0.80).astype(np.uint8)
    burger_dimmed = Image.fromarray(arr)

    px = (300 - bw) // 2
    py = (360 - bh) // 2
    win_canvas.paste(burger_dimmed, (px, py), burger_dimmed)

    w_draw = ImageDraw.Draw(win_canvas)
    for rx, ry, rlen in [
        (45, 30, 140),
        (85, 20, 180),
        (130, 50, 200),
        (175, 25, 220),
        (220, 45, 170),
        (260, 60, 130),
        (70, 190, 110),
        (205, 180, 120),
    ]:
        w_draw.line([(rx, ry), (rx + 3, ry + rlen)], fill=(190, 220, 255, 120), width=2)
        w_draw.ellipse([rx + 1, ry + rlen - 2, rx + 5, ry + rlen + 3], fill=(220, 240, 255, 160))

    win_canvas.save(os.path.join(OUT_DIR, "c6_burger_window.png"))
    print("  -> c6_burger_window.png (300x360)")

def main():
    print("=== Cutscene 6 HD Raster Sprite Generator ===")
    build_bob_sprites()
    build_burger_sprites()
    print("=== All 7 Cutscene 6 HD sprites built successfully! ===")

if __name__ == "__main__":
    main()
