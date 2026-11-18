# tools/build_c6_screenplay_assets.py
# High-Resolution Layered Visual Asset Generator for Cutscene 6 Screenplay:
# "The Bakery Sanctuary: Rescue Mission"

import os
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT_DIR, "assets", "cutscenes", "cutscene_bakery")
RAW_DIR = os.path.join(ROOT_DIR, "tools", "cutscene6_raw")
INTRO_BURGER_PATH = os.path.join(ROOT_DIR, "assets", "intro", "intro_burger.png")

os.makedirs(OUT_DIR, exist_ok=True)

# ══════════════════════════════════════════════════════════════════════════════
# 1. LAYERED BAKERY FAÇADE & WINDOW ASSETS
# ══════════════════════════════════════════════════════════════════════════════

def build_window_assets():
    print("Building Window & Façade layered assets...")
    WW, WH = 280, 430

    # A. Window Interior View (280 x 430)
    # Warm cozy bakery interior visible behind the window
    int_view = Image.new("RGBA", (WW, WH), (0, 0, 0, 0))
    draw = ImageDraw.Draw(int_view)

    # Arched mask
    arch_mask = Image.new("L", (WW, WH), 0)
    m_draw = ImageDraw.Draw(arch_mask)
    # Arched top polygon/ellipse + rectangle bottom
    m_draw.ellipse([10, 10, WW - 10, 220], fill=255)
    m_draw.rectangle([10, 110, WW - 10, WH - 10], fill=255)

    # Base warm bakery room gradient: amber / orange glow
    for y in range(WH):
        t = y / WH
        r = int(60 + 195 * (1 - t * 0.4))
        g = int(35 + 120 * (1 - t * 0.4))
        b = int(18 + 30 * (1 - t * 0.4))
        draw.line([(0, y), (WW, y)], fill=(r, g, b, 255))

    # Stone hearth fireplace glow in center
    draw.ellipse([WW // 2 - 80, WH // 2 - 40, WW // 2 + 80, WH // 2 + 80], fill=(255, 160, 40, 160))
    draw.ellipse([WW // 2 - 50, WH // 2 - 20, WW // 2 + 50, WH // 2 + 60], fill=(255, 220, 100, 220))

    # Wooden bread shelves
    shelf_col = (75, 42, 25, 255)
    shelf_top = (110, 65, 40, 255)
    # Shelf 1 (y: 190)
    draw.rectangle([20, 190, WW - 20, 202], fill=shelf_col)
    draw.line([(20, 190), (WW - 20, 190)], fill=shelf_top, width=2)
    # Shelf 2 (y: 285)
    draw.rectangle([20, 285, WW - 20, 297], fill=shelf_col)
    draw.line([(20, 285), (WW - 20, 285)], fill=shelf_top, width=2)

    # Fresh golden bread loaves on shelf 1
    # Loaf 1
    draw.ellipse([45, 172, 95, 192], fill=(215, 110, 35, 255), outline=(40, 18, 10, 255), width=2)
    draw.arc([52, 170, 88, 186], 190, 350, fill=(245, 200, 90, 255), width=2)
    # Loaf 2
    draw.ellipse([115, 168, 175, 192], fill=(230, 135, 45, 255), outline=(40, 18, 10, 255), width=2)
    draw.arc([122, 166, 168, 186], 190, 350, fill=(255, 225, 120, 255), width=2)
    # Loaf 3
    draw.ellipse([195, 172, 245, 192], fill=(200, 100, 30, 255), outline=(40, 18, 10, 255), width=2)
    draw.arc([202, 170, 238, 186], 190, 350, fill=(245, 200, 90, 255), width=2)

    # Baguettes in wooden basket on shelf 2
    for bx, by, rot in [(55, 240, -15), (75, 235, -5), (95, 238, 10)]:
        draw.polygon([(bx, by + 48), (bx + 12, by), (bx + 20, by + 4), (bx + 8, by + 50)], fill=(225, 160, 45, 255), outline=(45, 20, 10, 255))

    # White flour sacks on the floor (bottom left & right)
    sack_col = (235, 230, 215, 255)
    sack_d = (185, 175, 155, 255)
    draw.ellipse([30, 340, 115, 415], fill=sack_col, outline=(35, 25, 18, 255), width=2)
    draw.rectangle([50, 375, 95, 395], fill=(210, 195, 170, 255))
    draw.ellipse([160, 340, 245, 415], fill=sack_col, outline=(35, 25, 18, 255), width=2)
    draw.rectangle([180, 375, 225, 395], fill=(210, 195, 170, 255))

    # Apply arch mask
    int_view.putalpha(arch_mask)
    int_view.save(os.path.join(OUT_DIR, "c6_window_interior_view.png"))
    print("  -> c6_window_interior_view.png (280x430)")

    # B. Window Intact (280 x 430)
    # Frame with intact glass pane, reflections & rain trickles
    win_intact = Image.new("RGBA", (WW, WH), (0, 0, 0, 0))
    w_draw = ImageDraw.Draw(win_intact)

    # Frame outline
    frame_col = (27, 33, 40, 255)
    # Outer arch
    w_draw.ellipse([4, 4, WW - 4, 220], outline=frame_col, width=12)
    w_draw.rectangle([4, 110, WW - 4, WH - 4], outline=frame_col, width=12)

    # Translucent glass tint with warm reflection
    glass_tint = Image.new("RGBA", (WW, WH), (0, 0, 0, 0))
    gt_draw = ImageDraw.Draw(glass_tint)
    gt_draw.ellipse([10, 10, WW - 10, 220], fill=(245, 175, 45, 60))
    gt_draw.rectangle([10, 110, WW - 10, WH - 10], fill=(245, 175, 45, 60))
    # Diagonal glass reflection shine
    gt_draw.polygon([(40, 360), (160, 40), (200, 40), (80, 360)], fill=(255, 255, 255, 45))
    # Rain trickles on outside glass
    for rx, ry, rlen in [(60, 80, 120), (110, 150, 160), (170, 90, 180), (220, 130, 140)]:
        gt_draw.line([(rx, ry), (rx + 2, ry + rlen)], fill=(200, 230, 255, 130), width=2)
    win_intact.alpha_composite(glass_tint)

    # Mullions (window bars)
    w_draw.line([(WW // 2, 20), (WW // 2, WH - 10)], fill=frame_col, width=6)
    w_draw.line([(10, 195), (WW - 10, 195)], fill=frame_col, width=5)
    w_draw.line([(10, 290), (WW - 10, 290)], fill=frame_col, width=5)

    win_intact.save(os.path.join(OUT_DIR, "c6_window_intact.png"))
    print("  -> c6_window_intact.png (280x430)")

    # C. Window Shattered (280 x 430)
    # Heavy buttstock impact: center & lower mullions snapped, sharp jagged glass teeth along frame
    win_shattered = Image.new("RGBA", (WW, WH), (0, 0, 0, 0))
    s_draw = ImageDraw.Draw(win_shattered)

    # Outer frame remains intact
    s_draw.ellipse([4, 4, WW - 4, 220], outline=frame_col, width=12)
    s_draw.rectangle([4, 110, WW - 4, WH - 4], outline=frame_col, width=12)

    # Upper arch glass partly intact with spiderweb cracks
    upper_tint = Image.new("RGBA", (WW, WH), (0, 0, 0, 0))
    ut_draw = ImageDraw.Draw(upper_tint)
    ut_draw.ellipse([10, 10, WW - 10, 220], fill=(245, 175, 45, 50))
    # Big broken hole polygon in lower 70%
    hole = [(35, 180), (70, 140), (140, 160), (210, 130), (245, 175),
            (250, 395), (205, 385), (140, 405), (75, 380), (30, 395)]
    ut_draw.polygon(hole, fill=(0, 0, 0, 0))
    win_shattered.alpha_composite(upper_tint)

    # Snapped wooden mullions (jagged splintered ends)
    # Top vertical bar snapped at y=160
    s_draw.line([(WW // 2, 20), (WW // 2, 160)], fill=frame_col, width=6)
    s_draw.polygon([(WW // 2 - 3, 160), (WW // 2 + 3, 155), (WW // 2, 168)], fill=frame_col)
    # Horizontal bar 1 snapped
    s_draw.line([(10, 195), (45, 195)], fill=frame_col, width=5)
    s_draw.line([(WW - 45, 195), (WW - 10, 195)], fill=frame_col, width=5)

    # Sharp jagged glass shards lining the broken perimeter
    shard_col = (255, 255, 255, 190)
    shard_outline = (30, 40, 50, 255)
    for pts in [
        [(15, 180), (45, 195), (20, 230)],
        [(25, 270), (55, 290), (18, 320)],
        [(255, 180), (225, 200), (258, 230)],
        [(250, 280), (220, 305), (255, 335)],
        [(40, 410), (70, 385), (95, 410)],
        [(185, 410), (215, 380), (240, 410)],
        [(115, 150), (140, 175), (165, 150)],
    ]:
        s_draw.polygon(pts, fill=shard_col, outline=shard_outline)

    # Crack lines radiating from impact point (cx=140, cy=240)
    cx, cy = 140, 240
    for ex, ey in [(25, 150), (70, 70), (210, 65), (255, 160), (20, 350), (250, 360)]:
        s_draw.line([(cx, cy), (ex, ey)], fill=(255, 255, 255, 140), width=2)

    win_shattered.save(os.path.join(OUT_DIR, "c6_window_shattered.png"))
    print("  -> c6_window_shattered.png (280x430)")

    # D. Glass Burst Kinetic FX (360 x 360)
    # Explosive radial shower of flying sharp glass shards from buttstock strike
    burst_fx = Image.new("RGBA", (360, 360), (0, 0, 0, 0))
    b_draw = ImageDraw.Draw(burst_fx)
    fcx, fcy = 180, 180

    # Impact shockwave rings
    for r, col in [(140, (255, 255, 255, 40)), (95, (255, 240, 200, 90)), (50, (255, 255, 255, 180)), (20, (255, 255, 255, 240))]:
        b_draw.ellipse([fcx - r, fcy - r, fcx + r, fcy + r], outline=col, width=3)

    # Flying glass shards (triangles and polygons flying outward)
    np.random.seed(42)
    for _ in range(32):
        angle = np.random.uniform(0, 2 * np.pi)
        dist = np.random.uniform(30, 160)
        sx = fcx + int(np.cos(angle) * dist)
        sy = fcy + int(np.sin(angle) * dist)
        sz = np.random.randint(6, 20)
        # Random triangle
        p1 = (sx, sy - sz)
        p2 = (sx - sz // 2, sy + sz // 2)
        p3 = (sx + sz // 2, sy + sz // 3)
        b_draw.polygon([p1, p2, p3], fill=(240, 248, 255, 230), outline=(20, 30, 45, 255))
        # Highlight sparkle
        b_draw.line([(sx - 3, sy), (sx + 3, sy)], fill=(255, 255, 255, 255), width=2)
        b_draw.line([(sx, sy - 3), (sx, sy + 3)], fill=(255, 255, 255, 255), width=2)

    burst_fx.save(os.path.join(OUT_DIR, "c6_glass_burst_fx.png"))
    print("  -> c6_glass_burst_fx.png (360x360)")

# ══════════════════════════════════════════════════════════════════════════════
# 2. BOB ACTION SPRITES
# ══════════════════════════════════════════════════════════════════════════════

def build_bob_action_sprites():
    print("Building Bob screenplay action sprites...")

    # Load high-res transparent sources
    run_raw = Image.open(os.path.join(RAW_DIR, "bob_run_raw.png"))
    shotgun_raw = Image.open(os.path.join(RAW_DIR, "bob_shotgun_raw.png"))
    bolting_raw = Image.open(os.path.join(RAW_DIR, "bob_bolting_raw.png"))

    # Helper: fit into canvas with margin
    def fit_canvas(im, tw, th, pad_x=10, pad_bottom=10):
        bbox = im.getbbox()
        if bbox:
            im = im.crop(bbox)
        scale = min((tw - 2 * pad_x) / im.width, (th - pad_bottom - 10) / im.height)
        nw, nh = int(im.width * scale), int(im.height * scale)
        scaled = im.resize((nw, nh), Image.Resampling.LANCZOS)
        out = Image.new("RGBA", (tw, th), (0, 0, 0, 0))
        out.paste(scaled, ((tw - nw) // 2, th - nh - pad_bottom), scaled)
        return out

    # 1. c6_bob_run.png (340 x 480) - already saved & verified
    bob_run = fit_canvas(run_raw, 340, 480, pad_x=15, pad_bottom=10)
    bob_run.save(os.path.join(OUT_DIR, "c6_bob_run.png"))
    print("  -> c6_bob_run.png (340x480)")

    # 2. c6_bob_door_rattle.png (340 x 480)
    # Bob at the locked door, right hand straining against door handle, left hand bracing shotgun
    rattle_crop = bolting_raw.crop((0, 0, 770, bolting_raw.height))
    bob_rattle = fit_canvas(rattle_crop, 340, 480, pad_x=10, pad_bottom=10)
    bob_rattle.save(os.path.join(OUT_DIR, "c6_bob_door_rattle.png"))
    print("  -> c6_bob_door_rattle.png (340x480)")

    # 3. c6_bob_smash.png (380 x 480)
    # Bob turned to face left towards the window, two hands gripping the barrels, swinging heavy buttstock into glass!
    # Mirror shotgun_raw horizontally to face the window (facing left)
    smash_base = shotgun_raw.transpose(Image.FLIP_LEFT_RIGHT)
    # Add dynamic kinetic strike lines radiating from the swinging wooden stock
    smash_canvas = fit_canvas(smash_base, 380, 480, pad_x=10, pad_bottom=10)
    s_draw = ImageDraw.Draw(smash_canvas)
    # White/yellow comic swing arc lines behind the stock
    s_draw.arc([20, 80, 160, 220], 120, 250, fill=(255, 240, 160, 180), width=4)
    s_draw.arc([10, 60, 180, 240], 130, 240, fill=(255, 255, 255, 140), width=2)
    smash_canvas.save(os.path.join(OUT_DIR, "c6_bob_smash.png"))
    print("  -> c6_bob_smash.png (380x480)")

    # 4. c6_bob_dive.png (440 x 320)
    # Bob airborne in horizontal flight dive, arms leading forward into the window opening!
    # Rotate running Bob forward into horizontal flight
    dive_base = run_raw.transpose(Image.FLIP_LEFT_RIGHT)  # Diving into window on left
    dive_rot = dive_base.rotate(-25, expand=True, resample=Image.Resampling.BICUBIC)
    bob_dive = fit_canvas(dive_rot, 440, 320, pad_x=15, pad_bottom=10)
    bob_dive.save(os.path.join(OUT_DIR, "c6_bob_dive.png"))
    print("  -> c6_bob_dive.png (440x320)")

# ══════════════════════════════════════════════════════════════════════════════
# 3. CLIFFHANGER MONSTER BURGER HORDE
# ══════════════════════════════════════════════════════════════════════════════

def build_burger_horde_asset():
    print("Building Burger Horde cliffhanger asset...")
    head_orig = Image.open(INTRO_BURGER_PATH)
    head = head_orig.crop(head_orig.getbbox())
    hw, hh = head.size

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

        # Legs
        lx1, ly1 = cx - int(bw * 0.18), hip_y
        lx2 = lx1 + int(np.cos(np.radians(leg_angle_l)) * (bh * 0.48))
        ly2 = ly1 + int(np.sin(np.radians(leg_angle_l)) * (bh * 0.48))
        fx1 = lx2 + int(np.cos(np.radians(leg_angle_l + 35)) * (bh * 0.22))
        fy1 = ly2 + int(np.sin(np.radians(leg_angle_l + 35)) * (bh * 0.16))

        rx1, ry1 = cx + int(bw * 0.18), hip_y
        rx2 = rx1 + int(np.cos(np.radians(leg_angle_r)) * (bh * 0.48))
        ly2_r = ry1 + int(np.sin(np.radians(leg_angle_r)) * (bh * 0.48))
        fx2 = rx2 + int(np.cos(np.radians(leg_angle_r + 35)) * (bh * 0.22))
        fy2 = ly2_r + int(np.sin(np.radians(leg_angle_r + 35)) * (bh * 0.16))

        draw.ellipse([cx - int(bw * 0.45), tot_h - 18, cx + int(bw * 0.45), tot_h - 2], fill=(10, 14, 22, 120))

        draw.line([(lx1, ly1), (lx2, ly2)], fill=(15, 18, 24, 255), width=thigh_w + 4)
        draw.line([(lx2, ly2), (fx1, fy1)], fill=(15, 18, 24, 255), width=calf_w + 4)
        draw.line([(rx1, ry1), (rx2, ly2_r)], fill=(15, 18, 24, 255), width=thigh_w + 4)
        draw.line([(rx2, ly2_r), (fx2, fy2)], fill=(15, 18, 24, 255), width=calf_w + 4)

        draw.line([(lx1, ly1), (lx2, ly2)], fill=(32, 38, 52, 255), width=thigh_w)
        draw.line([(lx2, ly2), (fx1, fy1)], fill=(40, 48, 64, 255), width=calf_w)
        draw.line([(rx1, ry1), (rx2, ly2_r)], fill=(32, 38, 52, 255), width=thigh_w)
        draw.line([(rx2, ly2_r), (fx2, fy2)], fill=(40, 48, 64, 255), width=calf_w)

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

    # Pack of 3 evil burgers charging right toward the broken bakery window
    b1 = make_running_burger(0.34, 75, 115, 0.75)
    horde_canvas.paste(b1, (230, 20), b1)
    b2 = make_running_burger(0.38, 115, 65, 0.88)
    horde_canvas.paste(b2, (120, 30), b2)
    b3 = make_running_burger(0.46, 60, 130, 1.0)
    horde_canvas.paste(b3, (0, 15), b3)

    horde_canvas.save(os.path.join(OUT_DIR, "c6_burger_horde.png"))
    print("  -> c6_burger_horde.png (440x300)")

def main():
    print("=== Generating Screenplay Assets for Cutscene 6 ===")
    build_window_assets()
    build_bob_action_sprites()
    build_burger_horde_asset()
    print("=== All Cutscene 6 Screenplay Assets Generated! ===")

if __name__ == "__main__":
    main()
