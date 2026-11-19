#!/usr/bin/env python3
"""
Build Level 5 ("Bakery Defense") Art Assets.
Generates:
1. Environment: l5_street_bg, l5_bakery_frame (with transparent window breach), l5_windowsill_broken
2. Bob Rear-View & 1:1 Scrubbed Reload:
   - l5_bob_aim_center, l5_bob_aim_left, l5_bob_aim_right, l5_bob_shoot
   - l5_bob_reload_01 .. 05 (scrubbed with finger drag)
   - l5_bob_reload_snap (0.7s lock & clack)
   - l5_bob_disarmed
3. Enemies (Front-view facing camera):
   - Burger: run 01..04, slowed, splat, grab
   - Fries: run 01..03, slowed, splat
   - Pizza: walk 01..03, splat
   - Cola: rush 01..02, burst
4. HUD & Combat FX:
   - l5_reload_track, l5_reload_slider, l5_shell_hud, l5_muzzle_flash
5. Defeat Sequence:
   - l5_defeat_claws, l5_defeat_triumph
"""

import os
import sys
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT_DIR, "assets", "level_bakery")
TOOLS_DIR = os.path.join(ROOT_DIR, "tools")
os.makedirs(OUT_DIR, exist_ok=True)

INK = (28, 31, 46, 255)       # Canonical navy ink outline #1c1f2e
SKIN = (241, 195, 157, 255)   # Bob skin #f1c39d
SKIN_SH = (195, 140, 105, 255)
SKIN_HL = (255, 222, 195, 255)
HAIR = (91, 58, 32, 255)      # Brown curls #5b3a20
HAIR_HL = (120, 80, 48, 255)
HEADBAND = (91, 184, 238, 255)# Cyan-blue #5bb8ee
SHIRT_W = (243, 241, 236, 255)
SHIRT_SH = (201, 195, 184, 255)
BLUE_COLLAR = (46, 90, 159, 255) # Shorts/collar #2e5a9f
STEEL = (110, 125, 145, 255)
STEEL_DK = (60, 72, 88, 255)
STEEL_HL = (210, 225, 245, 255)
WOOD = (130, 80, 45, 255)
WOOD_DK = (85, 50, 28, 255)
WOOD_HL = (175, 115, 65, 255)
SHELL_RED = (225, 42, 35, 255)
SHELL_BRASS = (235, 195, 55, 255)


# ── 1. ENVIRONMENT BACKGROUNDS ──────────────────────────────────────────────────
def build_environment():
    print("Building Environment: Street BG, Bakery Frame, Broken Windowsill...")

    # A. Street Background through window (720 x 1280)
    street = Image.new("RGBA", (720, 1280), (16, 22, 36, 255))
    sd = ImageDraw.Draw(street)

    # Sky gradient (dark navy to misty rainy streetlight glow)
    for y in range(800):
        t = y / 800.0
        r = int(12 + 18 * t)
        g = int(16 + 26 * t)
        b = int(28 + 42 * t)
        sd.line([(0, y), (720, y)], fill=(r, g, b, 255))

    # Distant brick buildings / rooftops with glowing warm windows
    building_blocks = [
        (40, 280, 190, 580, (26, 34, 52, 255)),
        (170, 220, 340, 580, (20, 28, 44, 255)),
        (320, 250, 490, 580, (24, 32, 50, 255)),
        (470, 210, 680, 580, (18, 24, 40, 255)),
    ]
    for x0, y0, x1, y1, col in building_blocks:
        sd.rectangle([x0, y0, x1, y1], fill=col)
        # Windows
        for wx in range(x0 + 18, x1 - 18, 32):
            for wy in range(y0 + 25, y1 - 30, 45):
                win_col = (255, 220, 120, 180) if (wx * wy) % 7 > 2 else (45, 55, 75, 180)
                sd.rectangle([wx, wy, wx + 18, wy + 26], fill=win_col)

    # Road & Sidewalk in perspective
    # Sidewalk curb line at y = 580 to y = 840
    sd.polygon([(0, 580), (720, 580), (720, 1280), (0, 1280)], fill=(32, 40, 58, 255))
    # Wet asphalt sheen and reflections
    sd.polygon([(60, 580), (660, 580), (720, 1280), (0, 1280)], fill=(24, 30, 46, 255))

    # Street lamp warm pool of light on right (center 560, 540)
    lamp_halo = Image.new("RGBA", (720, 1280), (0, 0, 0, 0))
    ld = ImageDraw.Draw(lamp_halo)
    ld.ellipse([430, 400, 690, 680], fill=(255, 215, 110, 85))
    ld.ellipse([480, 440, 640, 620], fill=(255, 235, 150, 110))
    lamp_halo = lamp_halo.filter(ImageFilter.GaussianBlur(32))
    street.alpha_composite(lamp_halo)

    street.save(os.path.join(OUT_DIR, "l5_street_bg.png"))
    print("  -> l5_street_bg.png (720x1280)")

    # B. Bakery Interior Frame (720 x 1280) with transparent central window opening!
    # Arched window cutout bounds: x in 60..340, y in 435..845 (matches Cutscene 6!)
    # Actually, in Level 5 POV we look through the center window: x in 120..600, y in 260..860!
    # Let's make the grand bakery showcase window centered in the frame:
    frame = Image.new("RGBA", (720, 1280), (0, 0, 0, 0))
    fd = ImageDraw.Draw(frame)

    # Warm bakery interior walls surrounding the arched window
    # Left wall (0..95), Right wall (625..720), Top arch ceiling (0..220), Bottom wall (860..1280)
    fd.rectangle([0, 0, 720, 1280], fill=(42, 28, 20, 255)) # Dark cozy timber/brick

    # Arched window opening mask: ellipse on top, rectangle below
    # Arch center: x = 360, y = 320, width = 520, height = 560
    wx0, wx1 = 100, 620
    wy0, wy1 = 220, 860
    arch_h = 160

    # Carve out transparent window breach
    arr_frame = np.array(frame)
    Y, X = np.ogrid[:1280, :720]
    # Inside rectangle:
    in_rect = (X >= wx0) & (X <= wx1) & (Y >= wy0 + arch_h) & (Y <= wy1)
    # Inside top arch:
    dx = (X - 360) / ((wx1 - wx0) / 2.0)
    dy = (Y - (wy0 + arch_h)) / float(arch_h)
    in_arch = (dy <= 0) & (Y >= wy0) & (dx * dx + dy * dy <= 1.0)
    window_cutout = in_rect | in_arch

    arr_frame[window_cutout] = 0
    frame = Image.fromarray(arr_frame, mode="RGBA")
    fd = ImageDraw.Draw(frame)

    # Heavy wooden arch border trim around the window
    fd.arc([wx0 - 12, wy0 - 12, wx1 + 12, wy0 + 2 * arch_h + 12], 180, 360, fill=(75, 48, 30, 255), width=24)
    fd.line([(wx0 - 12, wy0 + arch_h), (wx0 - 12, wy1)], fill=(75, 48, 30, 255), width=24)
    fd.line([(wx1 + 12, wy0 + arch_h), (wx1 + 12, wy1)], fill=(75, 48, 30, 255), width=24)
    # Ink outlines
    fd.arc([wx0, wy0, wx1, wy0 + 2 * arch_h], 180, 360, fill=INK, width=4)
    fd.line([(wx0, wy0 + arch_h), (wx0, wy1)], fill=INK, width=4)
    fd.line([(wx1, wy0 + arch_h), (wx1, wy1)], fill=INK, width=4)

    # Warm bakery details: flour sack on left, bread baskets on right
    fd.ellipse([10, 820, 110, 960], fill=(225, 218, 195, 255), outline=INK, width=4) # Flour sack
    fd.text((36, 880), "FLOUR", fill=(60, 48, 38, 255))
    fd.rectangle([615, 810, 715, 940], fill=WOOD, outline=INK, width=4) # Bread crate

    frame.save(os.path.join(OUT_DIR, "l5_bakery_frame.png"))
    print("  -> l5_bakery_frame.png (720x1280)")

    # C. Broken Windowsill (720 x 240) with sharp glass teeth sticking up
    sill = Image.new("RGBA", (720, 240), (0, 0, 0, 0))
    sld = ImageDraw.Draw(sill)

    # Solid wooden beam sill across the bottom (y: 60..240)
    sld.rectangle([0, 70, 720, 240], fill=(85, 54, 34, 255), outline=INK, width=4)
    sld.rectangle([0, 70, 720, 95], fill=(115, 75, 48, 255)) # Top highlight plane of sill
    sld.line([(0, 95), (720, 95)], fill=INK, width=3)

    # Sharp jagged glass teeth protruding UPWARDS from the sill (y: 10..70)
    np.random.seed(2026)
    cur_x = 85
    while cur_x < 635:
        next_x = min(635, cur_x + np.random.randint(22, 45))
        mid_x = (cur_x + next_x) // 2 + np.random.randint(-4, 5)
        tip_y = 70 - np.random.randint(22, 58)
        poly = [(cur_x, 70), (mid_x, tip_y), (next_x, 70)]
        sld.polygon(poly, fill=(200, 240, 255, 185), outline=INK)
        sld.line([(mid_x, tip_y), (cur_x, 70)], fill=(255, 255, 255, 250), width=3)
        cur_x = next_x

    sill.save(os.path.join(OUT_DIR, "l5_windowsill_broken.png"))
    print("  -> l5_windowsill_broken.png (720x240)")


# ── 2. BOB REAR-VIEW & SYNCHRONOUS RELOAD ───────────────────────────────────────
def build_bob_sprites():
    print("Building Bob Rear-View & 1:1 Scrubbed Reload Cycle...")

    W, H = 340, 480

    def draw_base_bob(draw, tilt_deg=0, recoil_y=0, arms_down=False):
        """Draw Bob's athletic back (white #7 shirt, blue collar, blue headband, curly hair)."""
        cx = W // 2 + int(tilt_deg * 2.2)
        cy = H - 120 + recoil_y

        # Broad athletic back & shoulders
        # Shoulders span x in [cx - 105, cx + 105], waist at [cx - 65, cx + 65]
        torso_pts = [
            (cx - 102, cy - 130),
            (cx - 106, cy - 40),
            (cx - 72, cy + 90),
            (cx + 72, cy + 90),
            (cx + 106, cy - 40),
            (cx + 102, cy - 130),
        ]
        draw.polygon(torso_pts, fill=SHIRT_W, outline=INK)

        # Toon shadow on right side of shirt
        sh_pts = [(cx + 25, cy - 128), (cx + 102, cy - 130), (cx + 106, cy - 40), (cx + 72, cy + 90), (cx + 38, cy + 90)]
        draw.polygon(sh_pts, fill=SHIRT_SH)
        draw.polygon(torso_pts, outline=INK)

        # Big Blue Number "7" on Bob's back!
        num_pts = [
            (cx - 28, cy - 85),
            (cx + 24, cy - 85),
            (cx + 24, cy - 65),
            (cx - 6, cy + 25),
            (cx - 26, cy + 25),
            (cx + 2, cy - 67),
            (cx - 28, cy - 67)
        ]
        draw.polygon(num_pts, fill=BLUE_COLLAR, outline=INK)

        # Blue athletic collar (V-shape around neck base)
        collar_pts = [(cx - 42, cy - 130), (cx, cy - 110), (cx + 42, cy - 130), (cx, cy - 142)]
        draw.polygon(collar_pts, fill=BLUE_COLLAR, outline=INK)

        # Neck
        draw.rectangle([cx - 26, cy - 165, cx + 26, cy - 132], fill=SKIN, outline=INK)

        # Head & Curly Brown Hair (seen from behind)
        draw.ellipse([cx - 52, cy - 245, cx + 52, cy - 145], fill=HAIR, outline=INK)
        # Hair curl clumps for depth
        for ox, oy, r in [(-30, -215, 24), (0, -235, 26), (32, -215, 24), (-22, -170, 20), (24, -170, 20)]:
            draw.circle((cx + ox, cy + oy), r, fill=HAIR, outline=INK)
            draw.circle((cx + ox - 3, cy + oy - 4), r - 5, fill=HAIR_HL)

        # Cyan-blue Headband wrapping around the back of head
        hb_pts = [(cx - 50, cy - 195), (cx + 50, cy - 195), (cx + 48, cy - 175), (cx - 48, cy - 175)]
        draw.polygon(hb_pts, fill=HEADBAND, outline=INK)
        # Headband knot / tails on left side
        draw.polygon([(cx - 46, cy - 185), (cx - 68, cy - 170), (cx - 56, cy - 155)], fill=HEADBAND, outline=INK)

        # Blue shorts at bottom
        draw.rectangle([cx - 72, cy + 90, cx + 72, cy + 130], fill=BLUE_COLLAR, outline=INK)

        return cx, cy

    # 1. Aim Center
    im_center = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im_center)
    cx, cy = draw_base_bob(d, tilt_deg=0)
    # Muscular arms holding shotgun forward towards window center
    # Left arm (supporting forend):
    d.polygon([(cx - 98, cy - 90), (cx - 60, cy - 110), (cx - 40, cy - 160), (cx - 70, cy - 150)], fill=SKIN, outline=INK)
    # Right arm (at trigger/stock):
    d.polygon([(cx + 98, cy - 90), (cx + 60, cy - 100), (cx + 45, cy - 145), (cx + 75, cy - 135)], fill=SKIN, outline=INK)
    # Double-barrel shotgun pointing straight out window:
    # Stock
    d.polygon([(cx + 35, cy - 120), (cx + 10, cy - 145), (cx - 5, cy - 135)], fill=WOOD, outline=INK)
    # Receiver & Twin steel barrels side-by-side
    d.polygon([(cx - 15, cy - 140), (cx - 18, cy - 250), (cx + 6, cy - 250), (cx + 15, cy - 140)], fill=STEEL, outline=INK)
    d.line([(cx - 6, cy - 140), (cx - 6, cy - 250)], fill=STEEL_DK, width=3) # Rib between twin barrels
    # Wooden forend
    d.rectangle([cx - 18, cy - 180, cx + 6, cy - 150], fill=WOOD, outline=INK)
    im_center.save(os.path.join(OUT_DIR, "l5_bob_aim_center.png"))
    print("  -> l5_bob_aim_center.png")

    # 2. Aim Left
    im_left = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im_left)
    cx, cy = draw_base_bob(d, tilt_deg=-8)
    # Arms angled left
    d.polygon([(cx - 95, cy - 90), (cx - 75, cy - 115), (cx - 70, cy - 165), (cx - 95, cy - 150)], fill=SKIN, outline=INK)
    d.polygon([(cx + 95, cy - 90), (cx + 50, cy - 105), (cx + 25, cy - 145), (cx + 60, cy - 135)], fill=SKIN, outline=INK)
    # Barrels angled left (-18 deg)
    d.polygon([(cx + 15, cy - 125), (cx - 65, cy - 235), (cx - 45, cy - 245), (cx + 35, cy - 135)], fill=STEEL, outline=INK)
    im_left.save(os.path.join(OUT_DIR, "l5_bob_aim_left.png"))
    print("  -> l5_bob_aim_left.png")

    # 3. Aim Right
    im_right = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im_right)
    cx, cy = draw_base_bob(d, tilt_deg=8)
    # Arms angled right
    d.polygon([(cx - 95, cy - 90), (cx - 45, cy - 105), (cx - 20, cy - 145), (cx - 60, cy - 135)], fill=SKIN, outline=INK)
    d.polygon([(cx + 95, cy - 90), (cx + 75, cy - 115), (cx + 70, cy - 165), (cx + 95, cy - 150)], fill=SKIN, outline=INK)
    # Barrels angled right (+18 deg)
    d.polygon([(cx - 35, cy - 135), (cx + 45, cy - 245), (cx + 65, cy - 235), (cx - 15, cy - 125)], fill=STEEL, outline=INK)
    im_right.save(os.path.join(OUT_DIR, "l5_bob_aim_right.png"))
    print("  -> l5_bob_aim_right.png")

    # 4. Shoot (Recoil & Smoke)
    im_shoot = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im_shoot)
    cx, cy = draw_base_bob(d, tilt_deg=0, recoil_y=16) # Shoulders kicked down/back
    # Shotgun recoiling upward
    d.polygon([(cx - 16, cy - 135), (cx - 22, cy - 235), (cx + 8, cy - 235), (cx + 16, cy - 135)], fill=STEEL, outline=INK)
    d.rectangle([cx - 20, cy - 175, cx + 8, cy - 145], fill=WOOD, outline=INK)
    # Twin muzzle flash sparks & smoke puffs
    for fx in [cx - 14, cx]:
        d.ellipse([fx - 18, cy - 275, fx + 18, cy - 235], fill=(255, 240, 150, 240))
        d.ellipse([fx - 10, cy - 265, fx + 10, cy - 245], fill=(255, 255, 255, 255))
    im_shoot.save(os.path.join(OUT_DIR, "l5_bob_shoot.png"))
    print("  -> l5_bob_shoot.png")

    # ── 1:1 SCRUBBED RELOAD FRAMES (01 .. 05) ──────────────────────────────────
    # Frame 01 (P = 0.0): Lowering to waist, thumb on lever
    im_r1 = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im_r1)
    cx, cy = draw_base_bob(d)
    # Arms brought down to waist level
    d.polygon([(cx - 95, cy - 85), (cx - 45, cy - 40), (cx - 20, cy - 70), (cx - 65, cy - 100)], fill=SKIN, outline=INK)
    d.polygon([(cx + 95, cy - 85), (cx + 45, cy - 40), (cx + 20, cy - 70), (cx + 65, cy - 100)], fill=SKIN, outline=INK)
    # Gun held horizontally near waist
    d.rectangle([cx - 70, cy - 75, cx + 70, cy - 50], fill=STEEL, outline=INK)
    d.rectangle([cx - 110, cy - 75, cx - 70, cy - 45], fill=WOOD, outline=INK) # Stock
    im_r1.save(os.path.join(OUT_DIR, "l5_bob_reload_01.png"))
    print("  -> l5_bob_reload_01.png (P = 0.0)")

    # Frame 02 (P = 0.25): Barrels cracking open
    im_r2 = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im_r2)
    cx, cy = draw_base_bob(d)
    d.polygon([(cx - 95, cy - 85), (cx - 45, cy - 40), (cx - 20, cy - 70), (cx - 65, cy - 100)], fill=SKIN, outline=INK)
    d.polygon([(cx + 95, cy - 85), (cx + 45, cy - 40), (cx + 20, cy - 70), (cx + 65, cy - 100)], fill=SKIN, outline=INK)
    # Stock straight, barrels tilted down 18 deg
    d.rectangle([cx - 110, cy - 75, cx - 40, cy - 45], fill=WOOD, outline=INK)
    d.polygon([(cx - 40, cy - 75), (cx + 55, cy - 45), (cx + 50, cy - 25), (cx - 40, cy - 52)], fill=STEEL, outline=INK)
    im_r2.save(os.path.join(OUT_DIR, "l5_bob_reload_02.png"))
    print("  -> l5_bob_reload_02.png (P = 0.25)")

    # Frame 03 (P = 0.50): Barrels fully break open downwards, 2 hulls ejecting!
    im_r3 = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im_r3)
    cx, cy = draw_base_bob(d)
    d.polygon([(cx - 95, cy - 85), (cx - 45, cy - 40), (cx - 20, cy - 70), (cx - 65, cy - 100)], fill=SKIN, outline=INK)
    d.polygon([(cx + 95, cy - 85), (cx + 55, cy - 35), (cx + 35, cy - 65), (cx + 70, cy - 95)], fill=SKIN, outline=INK)
    # Break-action 45 degrees
    d.rectangle([cx - 110, cy - 75, cx - 40, cy - 45], fill=WOOD, outline=INK)
    d.polygon([(cx - 40, cy - 75), (cx + 30, cy - 15), (cx + 15, cy + 5), (cx - 40, cy - 52)], fill=STEEL, outline=INK)
    # 2 empty smoking hulls popping backwards through the air!
    for hy, hrot in [(cy - 105, 35), (cy - 125, -20)]:
        d.rectangle([cx - 15, hy, cx + 5, hy + 24], fill=(185, 35, 30, 240), outline=INK) # Red hull
        d.rectangle([cx - 15, hy, cx + 5, hy + 6], fill=SHELL_BRASS, outline=INK) # Brass rim
    im_r3.save(os.path.join(OUT_DIR, "l5_bob_reload_03.png"))
    print("  -> l5_bob_reload_03.png (P = 0.50)")

    # Frame 04 (P = 0.75): Right hand inserting two fresh red shells into breech!
    im_r4 = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im_r4)
    cx, cy = draw_base_bob(d)
    d.polygon([(cx - 95, cy - 85), (cx - 45, cy - 40), (cx - 20, cy - 70), (cx - 65, cy - 100)], fill=SKIN, outline=INK)
    # Right arm reaching into breech with 2 shells:
    d.polygon([(cx + 95, cy - 85), (cx + 25, cy - 45), (cx - 10, cy - 65), (cx + 50, cy - 95)], fill=SKIN, outline=INK)
    d.rectangle([cx - 110, cy - 75, cx - 40, cy - 45], fill=WOOD, outline=INK)
    d.polygon([(cx - 40, cy - 75), (cx + 30, cy - 15), (cx + 15, cy + 5), (cx - 40, cy - 52)], fill=STEEL, outline=INK)
    # 2 fresh red shells entering the twin chambers:
    d.rectangle([cx - 36, cy - 70, cx - 22, cy - 52], fill=SHELL_RED, outline=INK)
    d.rectangle([cx - 20, cy - 70, cx - 6, cy - 52], fill=SHELL_RED, outline=INK)
    im_r4.save(os.path.join(OUT_DIR, "l5_bob_reload_04.png"))
    print("  -> l5_bob_reload_04.png (P = 0.75)")

    # Frame 05 (P = 1.00): Fresh shells seated flush, hand ready to snap
    im_r5 = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im_r5)
    cx, cy = draw_base_bob(d)
    d.polygon([(cx - 95, cy - 85), (cx - 45, cy - 40), (cx - 20, cy - 70), (cx - 65, cy - 100)], fill=SKIN, outline=INK)
    d.polygon([(cx + 95, cy - 85), (cx + 35, cy - 35), (cx + 5, cy - 55), (cx + 60, cy - 90)], fill=SKIN, outline=INK)
    d.rectangle([cx - 110, cy - 75, cx - 40, cy - 45], fill=WOOD, outline=INK)
    d.polygon([(cx - 40, cy - 75), (cx + 30, cy - 15), (cx + 15, cy + 5), (cx - 40, cy - 52)], fill=STEEL, outline=INK)
    # Brass rims seated flush with a gleaming highlight!
    d.rectangle([cx - 36, cy - 65, cx - 22, cy - 55], fill=SHELL_BRASS, outline=INK)
    d.rectangle([cx - 20, cy - 65, cx - 6, cy - 55], fill=SHELL_BRASS, outline=INK)
    im_r5.save(os.path.join(OUT_DIR, "l5_bob_reload_05.png"))
    print("  -> l5_bob_reload_05.png (P = 1.00)")

    # Snap-shut frame (during 0.7s return)
    im_snap = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im_snap)
    cx, cy = draw_base_bob(d)
    # Flicking upward with dynamic motion lines
    d.polygon([(cx - 95, cy - 90), (cx - 55, cy - 95), (cx - 30, cy - 135), (cx - 65, cy - 130)], fill=SKIN, outline=INK)
    d.polygon([(cx + 95, cy - 90), (cx + 55, cy - 85), (cx + 30, cy - 125), (cx + 65, cy - 120)], fill=SKIN, outline=INK)
    d.rectangle([cx - 60, cy - 110, cx + 60, cy - 85], fill=STEEL, outline=INK)
    d.rectangle([cx - 100, cy - 110, cx - 60, cy - 80], fill=WOOD, outline=INK)
    # White metallic snap lines
    d.line([(cx + 65, cy - 115), (cx + 85, cy - 125)], fill=(255, 255, 255, 240), width=3)
    d.line([(cx + 65, cy - 80), (cx + 85, cy - 70)], fill=(255, 255, 255, 240), width=3)
    im_snap.save(os.path.join(OUT_DIR, "l5_bob_reload_snap.png"))
    print("  -> l5_bob_reload_snap.png (Lock & Clack)")

    # Disarmed frame (Defeat): Hands empty in shock, stumbling back
    im_dis = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im_dis)
    cx, cy = draw_base_bob(d, recoil_y=35)
    # Hands thrown up in surrender/shock (open palms, NO shotgun!)
    d.polygon([(cx - 95, cy - 90), (cx - 125, cy - 145), (cx - 95, cy - 165), (cx - 70, cy - 110)], fill=SKIN, outline=INK)
    d.polygon([(cx + 95, cy - 90), (cx + 125, cy - 145), (cx + 95, cy - 165), (cx + 70, cy - 110)], fill=SKIN, outline=INK)
    # Open hands
    d.ellipse([cx - 135, cy - 180, cx - 90, cy - 140], fill=SKIN, outline=INK)
    d.ellipse([cx + 90, cy - 180, cx + 135, cy - 140], fill=SKIN, outline=INK)
    im_dis.save(os.path.join(OUT_DIR, "l5_bob_disarmed.png"))
    print("  -> l5_bob_disarmed.png (Disarmed Shock)")


# ── 3. ENEMIES FACING CAMERA (FRONT-VIEW PERSPECTIVE) ───────────────────────────
def build_enemy_sprites():
    print("Building Enemies: Burger, Fries, Pizza, Cola (Front-Facing Perspective)...")

    # A. BURGER (160 x 140)
    def draw_burger(leg_phase=0, slowed=False, splat=False):
        im = Image.new("RGBA", (160, 140), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        if splat:
            # Burger burst into buns, patty, cheese, ketchup
            d.ellipse([10, 20, 80, 70], fill=(232, 149, 46, 255), outline=INK, width=3) # Top bun
            d.ellipse([85, 30, 155, 75], fill=(225, 154, 66, 255), outline=INK, width=3) # Bottom bun
            d.ellipse([45, 60, 125, 105], fill=(110, 59, 31, 255), outline=INK, width=3) # Patty
            d.polygon([(30, 85), (55, 125), (80, 85)], fill=(255, 198, 50, 255), outline=INK) # Cheese
            # Ketchup splash droplets
            for sx, sy in [(25, 10), (135, 15), (75, 115), (140, 95)]:
                d.circle((sx, sy), 8, fill=(215, 35, 30, 240), outline=INK)
            return im

        # Running athletic burger facing camera
        # Legs
        leg_l_y = max(94, 105 + int(math.sin(leg_phase) * 12))
        leg_r_y = max(94, 105 - int(math.sin(leg_phase) * 12))
        d.rectangle([48, 90, 64, leg_l_y], fill=(122, 74, 38, 255), outline=INK, width=3)
        d.ellipse([42, leg_l_y - 4, 70, leg_l_y + 14], fill=(85, 48, 26, 255), outline=INK, width=3) # Left shoe
        d.rectangle([96, 90, 112, leg_r_y], fill=(122, 74, 38, 255), outline=INK, width=3)
        d.ellipse([90, leg_r_y - 4, 118, leg_r_y + 14], fill=(85, 48, 26, 255), outline=INK, width=3) # Right shoe

        # Bun Body Layers
        # Bottom bun
        d.ellipse([20, 70, 140, 105], fill=(225, 154, 66, 255), outline=INK, width=3)
        # Meat patty
        d.ellipse([15, 55, 145, 85], fill=(110, 59, 31, 255), outline=INK, width=3)
        # Cheese corners
        d.polygon([(28, 68), (42, 84), (58, 68)], fill=(255, 198, 50, 255), outline=INK)
        d.polygon([(102, 68), (118, 84), (132, 68)], fill=(255, 198, 50, 255), outline=INK)
        # Lettuce wavy layer
        d.ellipse([18, 48, 142, 72], fill=(79, 179, 60, 255), outline=INK, width=3)
        # Top Bun (dome)
        d.ellipse([20, 15, 140, 68], fill=(232, 149, 46, 255), outline=INK, width=3)
        # Sesame seeds
        for sx, sy in [(50, 30), (75, 24), (105, 30), (60, 42), (92, 40)]:
            d.ellipse([sx - 4, sy - 2, sx + 4, sy + 2], fill=(251, 240, 210, 255), outline=INK)

        # Big cartoon eyes staring at player!
        d.ellipse([50, 36, 74, 64], fill=(255, 255, 255, 255), outline=INK, width=3)
        d.circle((65, 50), 6, fill=INK) # Pupil
        d.ellipse([86, 36, 110, 64], fill=(255, 255, 255, 255), outline=INK, width=3)
        d.circle((95, 50), 6, fill=INK) # Pupil

        # Angry eyebrow slant
        d.line([(48, 38), (74, 46)], fill=INK, width=3)
        d.line([(112, 38), (86, 46)], fill=INK, width=3)

        if slowed:
            # Covered in sticky brown fizzing cola droplets!
            for cx, cy, cr in [(35, 30, 7), (125, 45, 6), (80, 80, 9), (50, 75, 8), (110, 75, 7)]:
                d.circle((cx, cy), cr, fill=(80, 35, 20, 220), outline=INK)
                d.circle((cx - 2, cy - 2), max(1, cr - 4), fill=(180, 110, 70, 255))
        return im

    for i in range(1, 5):
        fr = draw_burger(leg_phase=i * (math.pi / 2))
        fr.save(os.path.join(OUT_DIR, f"l5_burger_run_0{i}.png"))
    draw_burger(slowed=True).save(os.path.join(OUT_DIR, "l5_burger_slowed.png"))
    draw_burger(splat=True).save(os.path.join(OUT_DIR, "l5_burger_splat.png"))
    # Burger Grab frame: arms reaching forward to snatch the gun
    im_grab = draw_burger()
    gd = ImageDraw.Draw(im_grab)
    # Long burger arms reaching forward
    gd.rectangle([8, 35, 32, 60], fill=(122, 74, 38, 255), outline=INK, width=3)
    gd.rectangle([128, 35, 152, 60], fill=(122, 74, 38, 255), outline=INK, width=3)
    im_grab.save(os.path.join(OUT_DIR, "l5_burger_grab.png"))
    print("  -> Burger frames (run 01..04, slowed, splat, grab)")

    # B. FRIES (130 x 160)
    def draw_fries(leg_phase=0, slowed=False, splat=False):
        im = Image.new("RGBA", (130, 160), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        if splat:
            # Broken box with golden fries flying
            d.polygon([(20, 60), (50, 140), (80, 60)], fill=(216, 48, 42, 255), outline=INK, width=3)
            for fx0, fy0, fx1, fy1 in [(10, 20, 40, 50), (45, 10, 65, 45), (80, 15, 110, 40), (25, 90, 65, 120)]:
                d.rectangle([fx0, fy0, fx1, fy0 + 12], fill=(238, 178, 58, 255), outline=INK, width=2)
            return im

        # Running fast
        leg_l = max(112, 125 + int(math.sin(leg_phase) * 14))
        leg_r = max(112, 125 - int(math.sin(leg_phase) * 14))
        d.rectangle([35, 110, 48, leg_l], fill=(122, 74, 38, 255), outline=INK, width=3)
        d.ellipse([30, leg_l - 4, 54, leg_l + 12], fill=(85, 48, 26, 255), outline=INK, width=3)
        d.rectangle([82, 110, 95, leg_r], fill=(122, 74, 38, 255), outline=INK, width=3)
        d.ellipse([77, leg_r - 4, 101, leg_r + 12], fill=(85, 48, 26, 255), outline=INK, width=3)

        # Golden French Fries protruding out of top
        for fx, fh in [(28, 48), (44, 62), (60, 68), (76, 58), (92, 45)]:
            d.rectangle([fx, 50 - fh, fx + 12, 60], fill=(238, 178, 58, 255), outline=INK, width=2)
            d.rectangle([fx + 2, 50 - fh, fx + 6, 60], fill=(255, 220, 114, 255)) # highlight

        # Red Carton Box (trapezoid)
        box_pts = [(20, 50), (110, 50), (98, 120), (32, 120)]
        d.polygon(box_pts, fill=(216, 48, 42, 255), outline=INK, width=3)
        # Yellow arc emblem on box
        d.arc([42, 70, 88, 105], 180, 360, fill=(255, 207, 58, 255), width=6)

        # Nimble sneaky eyes
        d.ellipse([42, 62, 58, 80], fill=(255, 255, 255, 255), outline=INK, width=2)
        d.circle((52, 72), 4, fill=INK)
        d.ellipse([72, 62, 88, 80], fill=(255, 255, 255, 255), outline=INK, width=2)
        d.circle((78, 72), 4, fill=INK)

        if slowed:
            for cx, cy in [(30, 80), (85, 95), (65, 55)]:
                d.circle((cx, cy), 6, fill=(80, 35, 20, 220), outline=INK)
        return im

    for i in range(1, 4):
        draw_fries(leg_phase=i * (2 * math.pi / 3)).save(os.path.join(OUT_DIR, f"l5_fries_run_0{i}.png"))
    draw_fries(slowed=True).save(os.path.join(OUT_DIR, "l5_fries_slowed.png"))
    draw_fries(splat=True).save(os.path.join(OUT_DIR, "l5_fries_splat.png"))
    print("  -> Fries frames (run 01..03, slowed, splat)")

    # C. PIZZA (170 x 160) - Heavy Armored Tank Slice
    def draw_pizza(leg_phase=0, splat=False):
        im = Image.new("RGBA", (170, 160), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        if splat:
            # Splatter into pizza sauce & cheese chunks
            d.ellipse([30, 40, 140, 120], fill=(195, 35, 25, 240), outline=INK, width=3)
            for cx, cy in [(50, 60), (105, 50), (80, 95)]:
                d.circle((cx, cy), 16, fill=(255, 210, 60, 255), outline=INK)
            return im

        # Heavy stomping legs
        leg_l = 125 + int(math.sin(leg_phase) * 8)
        leg_r = 125 - int(math.sin(leg_phase) * 8)
        d.rectangle([52, 115, 68, leg_l], fill=(185, 130, 75, 255), outline=INK, width=3)
        d.rectangle([102, 115, 118, leg_r], fill=(185, 130, 75, 255), outline=INK, width=3)

        # Pizza Triangle Slice (tip facing down)
        slice_pts = [(20, 35), (150, 35), (85, 130)]
        d.polygon(slice_pts, fill=(245, 195, 60, 255), outline=INK, width=3)

        # Bready Crust Bar at top
        d.rectangle([15, 22, 155, 42], fill=(205, 145, 75, 255), outline=INK, width=3)

        # Pepperoni slices
        for px, py in [(60, 60), (110, 65), (85, 95)]:
            d.circle((px, py), 14, fill=(180, 42, 28, 255), outline=INK, width=2)
            d.circle((px - 3, py - 3), 4, fill=(215, 70, 50, 255))

        # Heavy glaring eyes
        d.ellipse([60, 45, 80, 62], fill=(255, 255, 255, 255), outline=INK, width=2)
        d.circle((72, 54), 5, fill=INK)
        d.ellipse([90, 45, 110, 62], fill=(255, 255, 255, 255), outline=INK, width=2)
        d.circle((98, 54), 5, fill=INK)
        return im

    for i in range(1, 4):
        draw_pizza(leg_phase=i * (2 * math.pi / 3)).save(os.path.join(OUT_DIR, f"l5_pizza_walk_0{i}.png"))
    draw_pizza(splat=True).save(os.path.join(OUT_DIR, "l5_pizza_splat.png"))
    print("  -> Pizza frames (walk 01..03, splat)")

    # D. COLA (110 x 170) - Rushing Fizzing Bottle & Grand Explosive Burst
    def draw_cola(leg_phase=0):
        im = Image.new("RGBA", (110, 170), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)

        leg_l = max(127, 135 + int(math.sin(leg_phase) * 12))
        leg_r = max(127, 135 - int(math.sin(leg_phase) * 12))
        d.rectangle([34, 125, 46, leg_l], fill=(122, 74, 38, 255), outline=INK, width=3)
        d.rectangle([64, 125, 76, leg_r], fill=(122, 74, 38, 255), outline=INK, width=3)

        # Can body
        d.rectangle([25, 40, 85, 130], fill=(215, 30, 30, 255), outline=INK, width=3)
        # Silver top rim
        d.ellipse([25, 32, 85, 48], fill=(210, 218, 225, 255), outline=INK, width=3)
        # White wave dynamic logo
        d.arc([25, 65, 85, 105], 0, 180, fill=(255, 255, 255, 255), width=6)

        # Angry foaming fizz coming out of pop-tab!
        for fx, fy, fr in [(45, 24, 7), (60, 18, 9), (50, 12, 6), (68, 8, 5)]:
            d.circle((fx, fy), fr, fill=(255, 255, 255, 240), outline=INK, width=2)

        # Crazy fast eyes
        d.ellipse([38, 52, 54, 70], fill=(255, 255, 255, 255), outline=INK, width=2)
        d.circle((48, 62), 4, fill=INK)
        d.ellipse([58, 52, 74, 70], fill=(255, 255, 255, 255), outline=INK, width=2)
        d.circle((64, 62), 4, fill=INK)
        return im

    draw_cola(0).save(os.path.join(OUT_DIR, "l5_cola_rush_01.png"))
    draw_cola(math.pi).save(os.path.join(OUT_DIR, "l5_cola_rush_02.png"))

    # Cola Burst (260 x 260) - Huge fizzy sticky radial splash that slows enemies!
    burst = Image.new("RGBA", (260, 260), (0, 0, 0, 0))
    bd = ImageDraw.Draw(burst)
    bcx, bcy = 130, 130
    # Central explosion of dark sweet soda
    bd.ellipse([bcx - 65, bcy - 65, bcx + 65, bcy + 65], fill=(70, 30, 18, 235), outline=INK, width=3)
    # White fizzy froth crown
    for a in range(0, 360, 30):
        rad = math.radians(a)
        ox = int(math.cos(rad) * 85)
        oy = int(math.sin(rad) * 85)
        bd.circle((bcx + ox, bcy + oy), 16, fill=(255, 255, 255, 245), outline=INK, width=2)
        bd.circle((bcx + int(ox * 1.3), bcy + int(oy * 1.3)), 10, fill=(90, 42, 24, 210))
    burst.save(os.path.join(OUT_DIR, "l5_cola_burst.png"))
    print("  -> Cola frames (rush 01..02, burst 260x260)")


# ── 4. HUD & COMBAT FX ──────────────────────────────────────────────────────────
def build_hud_and_fx():
    print("Building HUD Elements & Combat FX...")

    # A. Reload Track (520 x 64)
    track = Image.new("RGBA", (520, 64), (0, 0, 0, 0))
    td = ImageDraw.Draw(track)
    # Heavy brushed dark steel track
    td.rounded_rectangle([0, 12, 520, 52], radius=18, fill=(40, 48, 64, 245), outline=INK, width=3)
    # Inner metallic rail groove
    td.rounded_rectangle([18, 26, 502, 38], radius=6, fill=(22, 26, 36, 255), outline=INK, width=2)
    # Direction arrows (swipe left -> right >>>)
    for ax in [140, 200, 260, 320, 380]:
        td.polygon([(ax, 23), (ax + 14, 32), (ax, 41)], fill=(120, 175, 240, 200))
    track.save(os.path.join(OUT_DIR, "l5_reload_track.png"))
    print("  -> l5_reload_track.png (520x64)")

    # B. Reload Slider Knob (88 x 64)
    slider = Image.new("RGBA", (88, 64), (0, 0, 0, 0))
    sd = ImageDraw.Draw(slider)
    # Sturdy metal handle with tactile grip grooves
    sd.rounded_rectangle([4, 4, 84, 60], radius=14, fill=(180, 195, 215, 255), outline=INK, width=3)
    # 2 Red Shell icons engraved on the handle
    sd.rectangle([26, 16, 38, 48], fill=SHELL_RED, outline=INK, width=2)
    sd.rectangle([26, 16, 38, 24], fill=SHELL_BRASS, outline=INK, width=2)
    sd.rectangle([48, 16, 60, 48], fill=SHELL_RED, outline=INK, width=2)
    sd.rectangle([48, 16, 60, 24], fill=SHELL_BRASS, outline=INK, width=2)
    slider.save(os.path.join(OUT_DIR, "l5_reload_slider.png"))
    print("  -> l5_reload_slider.png (88x64)")

    # C. Shell HUD Icon (36 x 72)
    shell = Image.new("RGBA", (36, 72), (0, 0, 0, 0))
    shd = ImageDraw.Draw(shell)
    shd.rectangle([4, 18, 32, 68], fill=SHELL_RED, outline=INK, width=3)
    shd.rectangle([4, 4, 32, 22], fill=SHELL_BRASS, outline=INK, width=3) # Golden brass base
    shd.circle((18, 13), 4, fill=INK) # Primer pocket
    shell.save(os.path.join(OUT_DIR, "l5_shell_hud.png"))
    print("  -> l5_shell_hud.png (36x72)")

    # D. Muzzle Flash Starburst (180 x 180)
    flash = Image.new("RGBA", (180, 180), (0, 0, 0, 0))
    fd = ImageDraw.Draw(flash)
    cx, cy = 90, 90
    points = []
    for i in range(16):
        a = i * (math.pi / 8)
        r = 85 if i % 2 == 0 else 32
        points.append((cx + int(math.cos(a) * r), cy + int(math.sin(a) * r)))
    fd.polygon(points, fill=(255, 235, 110, 245), outline=INK, width=3)
    # Inner white hot core
    inner = []
    for i in range(16):
        a = i * (math.pi / 8)
        r = 45 if i % 2 == 0 else 18
        inner.append((cx + int(math.cos(a) * r), cy + int(math.sin(a) * r)))
    fd.polygon(inner, fill=(255, 255, 255, 255))
    flash.save(os.path.join(OUT_DIR, "l5_muzzle_flash.png"))
    print("  -> l5_muzzle_flash.png (180x180)")


# ── 5. DEFEAT SEQUENCE VIGNETTES ───────────────────────────────────────────────
def build_defeat_vignettes():
    print("Building Defeat Vignettes: Monster Paws Snatching Shotgun & Triumph...")

    # A. Defeat Claws (340 x 220): Monster paws grabbing the shotgun barrels!
    claws = Image.new("RGBA", (340, 220), (0, 0, 0, 0))
    cd = ImageDraw.Draw(claws)
    # Shotgun twin barrels in center
    cd.rectangle([60, 90, 280, 125], fill=STEEL, outline=INK, width=4)
    cd.line([(60, 107), (280, 107)], fill=STEEL_DK, width=3)
    # Claws grabbing tightly from above and below
    # Burger brown paw:
    cd.ellipse([100, 55, 145, 110], fill=(122, 74, 38, 255), outline=INK, width=3)
    cd.ellipse([105, 100, 140, 135], fill=(85, 48, 26, 255), outline=INK, width=3)
    # Fries paw:
    cd.ellipse([195, 60, 235, 110], fill=(216, 48, 42, 255), outline=INK, width=3)
    cd.ellipse([200, 100, 230, 135], fill=(238, 178, 58, 255), outline=INK, width=3)
    # Violent tug lines & impact spark
    cd.line([(40, 80), (15, 65)], fill=(255, 255, 255, 250), width=3)
    cd.line([(40, 130), (15, 145)], fill=(255, 255, 255, 250), width=3)
    claws.save(os.path.join(OUT_DIR, "l5_defeat_claws.png"))
    print("  -> l5_defeat_claws.png (340x220)")

    # B. Defeat Triumph (420 x 340): Burger raising shotgun triumphantly on windowsill
    tri = Image.new("RGBA", (420, 340), (0, 0, 0, 0))
    td = ImageDraw.Draw(tri)
    # Windowsill at bottom
    td.rectangle([0, 260, 420, 340], fill=(85, 54, 34, 255), outline=INK, width=4)

    # Victorious Burger standing on sill (center 210, 190)
    # Bun & body
    td.ellipse([140, 160, 280, 245], fill=(232, 149, 46, 255), outline=INK, width=4)
    td.ellipse([155, 130, 265, 185], fill=(232, 149, 46, 255), outline=INK, width=4)
    # Evil grinning face with fangs!
    td.ellipse([175, 150, 195, 172], fill=(255, 255, 255, 255), outline=INK, width=2)
    td.circle((185, 160), 5, fill=INK)
    td.ellipse([225, 150, 245, 172], fill=(255, 255, 255, 255), outline=INK, width=2)
    td.circle((235, 160), 5, fill=INK)
    td.arc([185, 175, 235, 205], 0, 180, fill=INK, width=4) # Big grin

    # Claws holding the shotgun horizontally high above its head!
    td.line([(160, 150), (140, 80)], fill=(122, 74, 38, 255), width=14)
    td.line([(260, 150), (280, 80)], fill=(122, 74, 38, 255), width=14)
    # Shotgun held high
    td.rectangle([70, 65, 350, 88], fill=STEEL, outline=INK, width=4)
    td.rectangle([30, 62, 85, 92], fill=WOOD, outline=INK, width=4)
    # Comic victory stars
    for star_x, star_y in [(60, 40), (360, 45), (210, 30)]:
        td.polygon([(star_x, star_y - 12), (star_x + 4, star_y - 4), (star_x + 12, star_y),
                    (star_x + 4, star_y + 4), (star_x, star_y + 12), (star_x - 4, star_y + 4),
                    (star_x - 12, star_y), (star_x - 4, star_y - 4)], fill=(255, 235, 110, 255), outline=INK)
    tri.save(os.path.join(OUT_DIR, "l5_defeat_triumph.png"))
    print("  -> l5_defeat_triumph.png (420x340)")


def main():
    print("=== Generating Level 5 (Bakery Defense) Vector Cartoon Sprites ===")
    build_environment()
    build_bob_sprites()
    build_enemy_sprites()
    build_hud_and_fx()
    build_defeat_vignettes()
    print("=== All Level 5 Sprites Generated Successfully! ===")


if __name__ == "__main__":
    main()
