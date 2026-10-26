r"""
generate_running_burger.py
Senior Defold Programmer & Technical Artist

Generates the Burger monster on two stubby legs, seen from behind (it chases the player up the screen).
- burger_walk_1..8: run cycle (alternating steps, body bob, landing squash, waddle tilt).
- Frames 5-6: The devour action (mouth hinges wide, then snaps shut violently with squishy chomp).

Outputs:
  - assets/burger_walk_1.png .. assets/burger_walk_8.png (used by the "burger_run" atlas animation)
  - assets/running_burger_1.png .. assets/running_burger_6.png
  - assets/burger_spritesheet.png (128x768 px vertical sprite sheet)
  - assets/running_burger_spritesheet.png (128x768 px)
  - assets/evil_burger_1.png .. assets/evil_burger_4.png (drop-in compatibility)
"""

import math
from PIL import Image, ImageDraw

SCALE = 2
W = 128 * SCALE
H = 128 * SCALE
FINAL_W = 128
FINAL_H = 128
NUM_FRAMES = 6

# ── Palette ──────────────────────────────────────────────────────────────────
BUN_TOP_MAIN       = (238, 154, 46, 255)
BUN_TOP_SHADOW     = (182, 96, 22, 255)
BUN_TOP_GLAZE      = (255, 210, 118, 255)
BUN_OUTLINE        = (120, 56, 14, 255)
BUN_BOT_MAIN       = (226, 140, 38, 255)
BUN_BOT_SHADOW     = (172, 88, 20, 255)

SESAME_COLOR       = (255, 250, 230, 255)
SESAME_SHADOW      = (198, 126, 48, 255)

# Scurrying Legs
LEG_COLOR          = (155, 78, 24, 255)     # Deep roasted crust tone
LEG_SHADOW         = (108, 48, 14, 255)
LEG_TIP            = (220, 130, 38, 255)
SOLE_COLOR         = (128, 62, 20, 255)

LETTUCE_LIGHT      = (80, 208, 72, 255)
LETTUCE_DARK       = (44, 152, 40, 255)
LETTUCE_OUTLINE    = (28, 102, 26, 255)

CHEESE_MAIN        = (255, 204, 24, 255)
CHEESE_SHADOW      = (225, 152, 10, 255)
CHEESE_OUTLINE     = (180, 110, 8, 255)

PATTY_MAIN         = (96, 50, 30, 255)
PATTY_DARK         = (62, 30, 16, 255)
PATTY_LIGHT        = (130, 72, 46, 255)

TOMATO_MAIN        = (236, 56, 50, 255)
TOMATO_DARK        = (180, 34, 30, 255)

MOUTH_BG           = (42, 18, 30, 255)
TONGUE_MAIN        = (255, 110, 138, 255)
TONGUE_SHADOW      = (215, 65, 92, 255)
TOOTH_WHITE        = (255, 255, 255, 255)
TOOTH_SHADOW       = (205, 212, 222, 255)
TOOTH_OUTLINE      = (85, 55, 65, 255)

EYE_WHITE          = (255, 255, 255, 255)
EYE_PUPIL          = (32, 26, 36, 255)
EYE_GLINT          = (255, 255, 255, 255)

POP_YELLOW         = (255, 238, 70, 255)
POP_ORANGE         = (255, 145, 26, 255)
GROUND_SHADOW      = (22, 16, 26, 75)


def draw_walk_leg(draw: ImageDraw.ImageDraw, hip_x: float, hip_y: float, foot_x: float, foot_y: float,
                  side: int, lift: float):
    """Back-view stubby leg: thigh + shin with the knee bending outward.
    A planted foot shows only its heel (toes point away from the camera); a lifted foot
    kicks back toward the camera and shows its sole."""
    knee_x = (hip_x + foot_x) / 2 + side * (2.5 + 4.0 * lift) * SCALE
    knee_y = (hip_y + foot_y) / 2 - 1.5 * lift * SCALE
    for (x0, y0, x1, y1) in ((hip_x, hip_y, knee_x, knee_y), (knee_x, knee_y, foot_x, foot_y)):
        draw.line([x0, y0, x1, y1], fill=LEG_SHADOW, width=int(7 * SCALE))
    for (x0, y0, x1, y1) in ((hip_x, hip_y, knee_x, knee_y), (knee_x, knee_y, foot_x, foot_y)):
        draw.line([x0, y0, x1, y1], fill=LEG_COLOR, width=int(4.5 * SCALE))
    draw.ellipse([knee_x - 3.2 * SCALE, knee_y - 3.2 * SCALE, knee_x + 3.2 * SCALE, knee_y + 3.2 * SCALE],
                 fill=LEG_COLOR)
    if lift < 0.35:
        # Heel: small, wide oval
        fw, fh = 5.5 * SCALE, 3.5 * SCALE
        draw.ellipse([foot_x - fw, foot_y - fh, foot_x + fw, foot_y + fh],
                     fill=LEG_TIP, outline=LEG_SHADOW, width=int(1.5 * SCALE))
    else:
        # Sole: taller oval (foot tipped up toward us) with a darker tread and heel line
        fw = 5.5 * SCALE
        fh = (3.5 + 4.0 * lift) * SCALE
        draw.ellipse([foot_x - fw, foot_y - fh, foot_x + fw, foot_y + fh],
                     fill=SOLE_COLOR, outline=LEG_SHADOW, width=int(1.5 * SCALE))
        draw.line([foot_x - fw * 0.6, foot_y + fh * 0.35, foot_x + fw * 0.6, foot_y + fh * 0.35],
                  fill=LEG_SHADOW, width=int(1.5 * SCALE))


RUN_FRAMES = 8
BODY_SCALE = 0.86


def draw_frame_highres(frame_idx: int, run_phase: float = None) -> Image.Image:
    """Renders one 256x256 frame with supersampled anti-aliasing.
    run_phase (0..1) renders a frame of the run cycle; otherwise frame_idx 4/5 = devour open/chomp."""
    # Body is drawn on its own layer so it can tilt over the legs; shadow + legs go underneath.
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    under = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    under_draw = ImageDraw.Draw(under)

    cx = W // 2
    # Body sits higher than before so the legs are actually visible below the bottom bun
    base_floor_y = int(90 * SCALE)
    ground_y = int(123 * SCALE)

    # ── Animation Phase Logic ────────────────────────────────────────────────
    # run_phase: 8-frame run cycle, two steps per cycle
    # Frame 4 (5): Devour Open (mouth wide open, bracing legs)
    # Frame 5 (6): Devour Chomp (squash and stretch bite slam!)

    is_run = run_phase is not None
    is_open = (not is_run) and frame_idx == 4
    is_chomp = (not is_run) and frame_idx == 5
    tilt = 0.0

    if is_run:
        s = math.sin(2 * math.pi * run_phase)
        stride = abs(s)          # 0 = both feet planted (impact), 1 = mid-stride
        impact = 1.0 - stride
        # Body rises mid-stride and squashes on landing
        dy = -int(round(5 * SCALE * stride)) + int(round(1 * SCALE * impact))
        w_mod = int(round(2.5 * SCALE * impact))
        h_mod = -int(round(3 * SCALE * impact))
        open_lift = 0
        # Waddle: the side of the lifted leg rises (positive s = left foot up -> clockwise)
        tilt = -5.0 * s
    elif is_open:
        # Frame 5: Open Maw
        dy = -int(2 * SCALE)
        w_mod = int(1 * SCALE)
        h_mod = 0
        open_lift = int(20 * SCALE)
    else:
        # Frame 6: Comical Squishy Chomp
        dy = int(6 * SCALE)
        w_mod = int(14 * SCALE)   # Wide comical horizontal stretch
        h_mod = -int(12 * SCALE)  # Heavy squash compression
        open_lift = 0

    bot_y = base_floor_y + dy + h_mod
    patty_y = bot_y - int(14 * SCALE)
    tomato_y = patty_y - int(8 * SCALE)
    top_bun_base_y = tomato_y - int(8 * SCALE) - open_lift

    # ── 1. Soft Ambient Ground Shadow ────────────────────────────────────────
    shadow_rx = int(42 * SCALE) + w_mod // 2
    shadow_ry = int(9 * SCALE) + (int(2 * SCALE) if is_chomp else 0)
    shadow_cy = ground_y + int(2 * SCALE)
    if is_run:
        # Shadow tightens when the body is up in the air
        shadow_rx -= int(4 * SCALE * stride)
    under_draw.ellipse([cx - shadow_rx, shadow_cy - shadow_ry, cx + shadow_rx, shadow_cy + shadow_ry],
                       fill=GROUND_SHADOW)

    # ── 2. Legs (Drawn beneath bottom bun) ───────────────────────────────────
    # Two stubby legs. Hips are attached to the body layer, so they follow its scale and tilt.
    if is_run:
        legs = ((-1, max(0.0, s)), (1, max(0.0, -s)))   # alternate steps
        stance = 21
    else:
        legs = ((-1, 0.0), (1, 0.0))                    # both feet planted, braced wide for the bite
        stance = 25 if is_open else 28
    rad = math.radians(tilt)
    for side, lift in legs:
        hx0, hy0 = side * 20 * SCALE * BODY_SCALE, 6 * SCALE * BODY_SCALE
        # PIL rotates counter-clockwise for positive angles (y axis down)
        hx = cx + hx0 * math.cos(rad) + hy0 * math.sin(rad)
        hy = bot_y - hx0 * math.sin(rad) + hy0 * math.cos(rad)
        foot_x = cx + side * (stance + 2 * lift) * SCALE
        foot_y = ground_y - 4 * SCALE - 11 * SCALE * lift
        draw_walk_leg(under_draw, hx, hy, foot_x, foot_y, side, lift)

    # ── 3. Bottom Toasted Brioche Bun ────────────────────────────────────────
    bw = int(44 * SCALE) + w_mod
    bh = int(15 * SCALE) + (h_mod // 3)
    draw.rounded_rectangle([cx - bw, bot_y - int(6 * SCALE), cx + bw, bot_y + bh],
                           radius=int(8 * SCALE), fill=BUN_BOT_MAIN, outline=BUN_OUTLINE, width=int(2 * SCALE))
    draw.line([cx - bw + int(8 * SCALE), bot_y + bh - int(4 * SCALE),
               cx + bw - int(8 * SCALE), bot_y + bh - int(4 * SCALE)],
              fill=BUN_BOT_SHADOW, width=int(2 * SCALE))

    # ── 4. Grilled Beef Patty ────────────────────────────────────────────────
    pw = int(46 * SCALE) + w_mod
    ph = int(14 * SCALE) + (h_mod // 4)
    draw.rounded_rectangle([cx - pw, patty_y - ph // 2, cx + pw, patty_y + ph // 2],
                           radius=int(6 * SCALE), fill=PATTY_MAIN, outline=PATTY_DARK, width=int(2 * SCALE))
    draw.line([cx - pw + int(6 * SCALE), patty_y - ph // 2 + int(2 * SCALE),
               cx + pw - int(6 * SCALE), patty_y - ph // 2 + int(2 * SCALE)],
              fill=PATTY_LIGHT, width=int(2 * SCALE))
    for gx in range(cx - pw + int(10 * SCALE), cx + pw - int(6 * SCALE), int(13 * SCALE)):
        draw.line([gx, patty_y - ph // 2 + int(3 * SCALE), gx + int(6 * SCALE), patty_y + ph // 2 - int(3 * SCALE)],
                  fill=PATTY_DARK, width=int(2 * SCALE))

    # ── 5. Melted Cheddar Cheese Drips ───────────────────────────────────────
    cw = int(45 * SCALE) + w_mod
    cheese_pts = [
        (cx - cw, patty_y - int(1 * SCALE)),
        (cx - int(34 * SCALE), patty_y + int(14 * SCALE) + (h_mod // 4)),
        (cx - int(22 * SCALE), patty_y + int(3 * SCALE)),
        (cx - int(6 * SCALE),  patty_y + int(17 * SCALE) + (h_mod // 4)),
        (cx + int(8 * SCALE),  patty_y + int(4 * SCALE)),
        (cx + int(24 * SCALE), patty_y + int(15 * SCALE) + (h_mod // 4)),
        (cx + int(36 * SCALE), patty_y + int(3 * SCALE)),
        (cx + cw, patty_y - int(1 * SCALE)),
    ]
    draw.polygon(cheese_pts + [(cx + cw, patty_y - int(4 * SCALE)), (cx - cw, patty_y - int(4 * SCALE))],
                 fill=CHEESE_MAIN, outline=CHEESE_OUTLINE)
    for dx, dy_drip in [(cx - int(34 * SCALE), patty_y + int(10 * SCALE)),
                        (cx - int(6 * SCALE),  patty_y + int(13 * SCALE)),
                        (cx + int(24 * SCALE), patty_y + int(11 * SCALE))]:
        draw.ellipse([dx - int(3 * SCALE), dy_drip - int(3 * SCALE), dx + int(3 * SCALE), dy_drip + int(3 * SCALE)],
                     fill=(255, 235, 120, 255))

    # ── 6. Fresh Ruby Tomato Slice ───────────────────────────────────────────
    tw = int(42 * SCALE) + w_mod
    draw.rounded_rectangle([cx - tw, tomato_y - int(4 * SCALE), cx + tw, tomato_y + int(4 * SCALE)],
                           radius=int(3 * SCALE), fill=TOMATO_MAIN, outline=TOMATO_DARK, width=int(1.5 * SCALE))

    # ── 7. Bite seen from behind: the top bun hinges up, leaving a dark gap ──
    # The mouth faces away from the camera, so only the back of the upper teeth shows.
    if is_open:
        gap_top = top_bun_base_y - int(2 * SCALE)
        gap_bot = tomato_y + int(2 * SCALE)
        gw = int(40 * SCALE)
        draw.rounded_rectangle([cx - gw, gap_top, cx + gw, gap_bot],
                               radius=int(8 * SCALE), fill=MOUTH_BG)
        for tx in (cx - int(24 * SCALE), cx - int(8 * SCALE), cx + int(8 * SCALE), cx + int(24 * SCALE)):
            tw_t = int(6 * SCALE)
            draw.rounded_rectangle([tx - tw_t, top_bun_base_y + int(4 * SCALE), tx + tw_t, top_bun_base_y + int(17 * SCALE)],
                                   radius=int(2.5 * SCALE), fill=TOOTH_SHADOW, outline=TOOTH_OUTLINE, width=int(1.5 * SCALE))

    # ── 9. Crisp Wavy Green Lettuce ──────────────────────────────────────────
    lw = int(48 * SCALE) + w_mod
    lettuce_y = top_bun_base_y + int(2 * SCALE)
    for lx in range(cx - lw + int(2 * SCALE), cx + lw + int(4 * SCALE), int(11 * SCALE)):
        draw.ellipse([lx - int(7 * SCALE), lettuce_y - int(4 * SCALE),
                      lx + int(9 * SCALE), lettuce_y + int(8 * SCALE)],
                     fill=LETTUCE_LIGHT, outline=LETTUCE_OUTLINE, width=int(1.5 * SCALE))
        draw.arc([lx - int(4 * SCALE), lettuce_y - int(1 * SCALE),
                  lx + int(6 * SCALE), lettuce_y + int(5 * SCALE)],
                 0, 180, fill=LETTUCE_DARK, width=int(2 * SCALE))

    # ── 10. Top Brioche Bun (back side: smooth rounded rim, no brow) ─────────
    uw = int(47 * SCALE) + w_mod
    top_dome_y = top_bun_base_y - int(24 * SCALE)
    dome_h = int(30 * SCALE) + (h_mod // 3)

    bun_points = []
    num_dome_steps = 28
    for i in range(num_dome_steps + 1):
        angle = math.pi * (1.0 - i / num_dome_steps)
        px = cx + int(uw * math.cos(angle))
        py = top_dome_y - int(dome_h * math.sin(angle))
        bun_points.append((px, py))

    # Lower rim: a gentle elliptical curve (the round bun seen from slightly above)
    rim_sag = int(4 * SCALE)
    num_rim_steps = 20
    for i in range(num_rim_steps + 1):
        t = i / num_rim_steps
        px = cx + int(uw * (1.0 - 2.0 * t))
        py = top_bun_base_y + int(rim_sag * math.sin(math.pi * t))
        bun_points.append((px, py))

    draw.polygon(bun_points, fill=BUN_TOP_MAIN, outline=BUN_OUTLINE)

    draw.arc([cx - uw, top_dome_y - dome_h, cx + uw, top_dome_y + dome_h],
             195, 345, fill=BUN_OUTLINE, width=int(2.5 * SCALE))
    draw.arc([cx - uw + int(7 * SCALE), top_dome_y - dome_h + int(5 * SCALE),
              cx + uw - int(7 * SCALE), top_dome_y + int(8 * SCALE)],
             205, 290, fill=BUN_TOP_GLAZE, width=int(3.5 * SCALE))

    sesame_coords = [
        (cx - int(26 * SCALE), top_dome_y - int(12 * SCALE)),
        (cx - int(12 * SCALE), top_dome_y - int(19 * SCALE)),
        (cx + int(4 * SCALE),  top_dome_y - int(21 * SCALE)),
        (cx + int(19 * SCALE), top_dome_y - int(17 * SCALE)),
        (cx + int(31 * SCALE), top_dome_y - int(10 * SCALE)),
        (cx - int(18 * SCALE), top_dome_y - int(4 * SCALE)),
        (cx + int(21 * SCALE), top_dome_y - int(3 * SCALE)),
        (cx - int(3 * SCALE),  top_dome_y - int(11 * SCALE)),
        # Back of the bun has no face, so seeds cover its lower half too
        (cx - int(33 * SCALE), top_dome_y + int(5 * SCALE)),
        (cx - int(8 * SCALE),  top_dome_y + int(4 * SCALE)),
        (cx + int(9 * SCALE),  top_dome_y + int(9 * SCALE)),
        (cx + int(35 * SCALE), top_dome_y + int(6 * SCALE)),
        (cx - int(22 * SCALE), top_dome_y + int(14 * SCALE)),
        (cx + int(24 * SCALE), top_dome_y + int(15 * SCALE)),
    ]
    for sx, sy in sesame_coords:
        draw.ellipse([sx - int(3 * SCALE), sy - int(1.5 * SCALE),
                      sx + int(3 * SCALE), sy + int(1.5 * SCALE)],
                     fill=SESAME_COLOR, outline=SESAME_SHADOW, width=int(1 * SCALE))

    # ── 11. Frame 6: Comical Bite Impact Pop Stars ───────────────────────────
    if is_chomp:
        star_positions = [
            (cx - uw - int(8 * SCALE), patty_y - int(4 * SCALE), int(8 * SCALE)),
            (cx + uw + int(8 * SCALE), patty_y - int(4 * SCALE), int(8 * SCALE)),
            (cx - uw - int(3 * SCALE), top_bun_base_y - int(6 * SCALE), int(5 * SCALE)),
            (cx + uw + int(3 * SCALE), top_bun_base_y - int(6 * SCALE), int(5 * SCALE)),
        ]
        for sx, sy, rad in star_positions:
            r_in = rad // 3
            pts = [
                (sx, sy - rad),
                (sx + r_in, sy - r_in),
                (sx + rad, sy),
                (sx + r_in, sy + r_in),
                (sx, sy + rad),
                (sx - r_in, sy + r_in),
                (sx - rad, sy),
                (sx - r_in, sy - r_in)
            ]
            draw.polygon(pts, fill=POP_YELLOW, outline=POP_ORANGE)

    # Shrink the body around the bottom-bun pivot to leave room for the legs, then tilt it
    k = BODY_SCALE
    img = img.transform((W, H), Image.Transform.AFFINE,
                        (1 / k, 0, cx - cx / k, 0, 1 / k, bot_y - bot_y / k),
                        resample=Image.Resampling.BICUBIC)
    if tilt:
        img = img.rotate(tilt, resample=Image.Resampling.BICUBIC, center=(cx, bot_y))
    under.alpha_composite(img)
    return under.resize((FINAL_W, FINAL_H), resample=Image.Resampling.LANCZOS)


def generate_all():
    print(f"Generating Burger run cycle ({RUN_FRAMES} frames)...")
    for i in range(RUN_FRAMES):
        path = f"assets/burger_walk_{i + 1}.png"
        draw_frame_highres(0, run_phase=i / RUN_FRAMES).save(path)
        print(f"  [OK] Saved: {path}")

    sheet_h = FINAL_H * NUM_FRAMES
    spritesheet = Image.new("RGBA", (FINAL_W, sheet_h), (0, 0, 0, 0))

    print("Generating Running Burger (6 frames: 4 run + 2 devour)...")
    for i in range(NUM_FRAMES):
        # Legacy frames 1-4 sample every other frame of the run cycle
        frame = draw_frame_highres(i, run_phase=(i * 2 / RUN_FRAMES) if i < 4 else None)

        # 1. Save running burger frames
        run_frame_path = f"assets/running_burger_{i + 1}.png"
        frame.save(run_frame_path)
        print(f"  [OK] Saved: {run_frame_path}")

        # 2. Overwrite evil_burger_*.png for instant hot-reload
        # Frame 1 -> evil_burger_1 (Run 1)
        # Frame 2 -> evil_burger_2 (Run 2)
        # Frame 5 -> evil_burger_3 (Devour Open)
        # Frame 6 -> evil_burger_4 (Devour Chomp)
        if i == 0:
            frame.save("assets/evil_burger_1.png")
        elif i == 1:
            frame.save("assets/evil_burger_2.png")
        elif i == 4:
            frame.save("assets/evil_burger_3.png")
        elif i == 5:
            frame.save("assets/evil_burger_4.png")

        spritesheet.paste(frame, (0, i * FINAL_H))

    # 3. Save spritesheet outputs
    sheet_path_1 = "assets/running_burger_spritesheet.png"
    spritesheet.save(sheet_path_1)
    sheet_path_2 = "assets/burger_spritesheet.png"
    spritesheet.save(sheet_path_2)
    print(f"  [OK] Saved 6-frame spritesheet: {sheet_path_1} and {sheet_path_2} ({FINAL_W}x{sheet_h} px)")


if __name__ == "__main__":
    generate_all()
