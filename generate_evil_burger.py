"""
generate_evil_burger.py
Generates a 4-frame sprite sheet of a realistic, monstrous Evil Burger with 3D volumetric shading.
Visuals:
  - Dark toasted mahogany buns with smooth spherical lighting and charred crust
  - Dripping viscous blood-red sauce with glossy specular highlights
  - Sinister glowing amber/crimson predatory eyes with radiant eye glow
  - Dual rows of razor-sharp jagged fangs replacing standard fillings
  - 3D depth with gradients and soft shadow occlusions

Frames:
  Frame 1: Idle (menacing, sinister eyes glowing, fangs grinning, dripping sauce)
  Frame 2: Bun lifts, jaw unhinging, glowing eyes squinting in hunger, teeth bared
  Frame 3: Wide gaping monstrous maw, dripping viscera, terrifying predator throat
  Frame 4: Violent chomp/snap shut, interlocked fangs, lateral blood splatter and impact lines

Outputs:
  - assets/evil_burger_spritesheet.png (140x560 px vertical sprite sheet)
  - assets/evil_burger_1.png .. assets/evil_burger_4.png
"""

import math
from PIL import Image, ImageDraw, ImageFilter

FRAME_W = 140
FRAME_H = 140
NUM_FRAMES = 4
TOTAL_H = FRAME_H * NUM_FRAMES

# Color Palette with 3D Volumetric Shading
BUN_TOP_BASE = (138, 62, 22, 255)
BUN_TOP_DARK = (85, 32, 12, 255)
BUN_TOP_SHADOW = (45, 16, 8, 255)
BUN_TOP_LIGHT = (195, 108, 48, 255)
BUN_TOP_SPECULAR = (235, 160, 95, 255)

SESAME_COL = (240, 225, 195, 255)
SESAME_SHADOW = (110, 50, 20, 255)

BUN_BOT_BASE = (120, 54, 20, 255)
BUN_BOT_DARK = (65, 22, 8, 255)

PATTY_DARK = (48, 20, 14, 255)
PATTY_CHAR = (26, 10, 6, 255)
PATTY_LIGHT = (82, 38, 26, 255)

BLOOD_DARK = (95, 8, 14, 255)
BLOOD_MID = (185, 18, 28, 255)
BLOOD_BRIGHT = (230, 35, 45, 255)
BLOOD_SPEC = (255, 200, 205, 255)

MOUTH_VOID = (18, 4, 6, 255)
GUM_RED = (115, 16, 24, 255)

TOOTH_IVORY = (250, 248, 235, 255)
TOOTH_SHADOW = (160, 150, 135, 255)
TOOTH_TIP = (255, 255, 250, 255)

EYE_GLOW = (255, 140, 0, 180)
EYE_AMBER = (255, 190, 20, 255)
EYE_PUPIL = (30, 4, 4, 255)
EYE_SPEC = (255, 255, 220, 255)


def draw_evil_burger(frame_idx: int) -> Image.Image:
    """Renders one 140x140 frame of the monstrous evil burger."""
    img = Image.new("RGBA", (FRAME_W, FRAME_H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    cx = FRAME_W // 2
    base_bottom_y = 112
    patty_y = base_bottom_y - 16

    # Animation stages
    # 0 = Idle
    # 1 = Unhinging (+16px lift)
    # 2 = Wide Gape (+36px lift)
    # 3 = Snap Slam (+2px compression)
    lift_px = [0, 16, 36, -2][frame_idx]
    is_snap = (frame_idx == 3)
    is_wide = (frame_idx == 2)

    top_bun_y = patty_y - 8 - lift_px

    # ── 1. Ground Ambient Shadow ─────────────────────────────────────────────
    draw.ellipse([cx - 48, base_bottom_y + 8, cx + 48, base_bottom_y + 20], fill=(12, 4, 6, 120))

    # ── 2. Bottom Bun (3D Shaded Pill Dome) ──────────────────────────────────
    # Outer dark rim
    draw.rounded_rectangle([cx - 50, base_bottom_y - 10, cx + 50, base_bottom_y + 16],
                           radius=9, fill=BUN_BOT_DARK)
    # Inner volumetric body
    draw.rounded_rectangle([cx - 48, base_bottom_y - 8, cx + 48, base_bottom_y + 13],
                           radius=8, fill=BUN_BOT_BASE)
    # Ambient crevice shadow
    draw.line([cx - 44, base_bottom_y + 10, cx + 44, base_bottom_y + 10], fill=BUN_TOP_SHADOW, width=2)

    # ── 3. Mouth Cavity & Serrated Teeth (Interior) ──────────────────────────
    if lift_px > 4:
        mouth_top = top_bun_y + 2
        mouth_bot = patty_y + 10

        # Deep black/crimson throat abyss
        draw.ellipse([cx - 44, mouth_top - 6, cx + 44, mouth_bot + 8], fill=MOUTH_VOID)
        # Fleshy bloody gum throat lining
        draw.chord([cx - 32, mouth_bot - 18, cx + 32, mouth_bot + 6], 0, 180, fill=GUM_RED)

        # Lower row of jagged predator fangs
        lower_teeth = [
            (cx - 36, 10), (cx - 25, 14), (cx - 14, 11),
            (cx - 3, 15), (cx + 8, 12), (cx + 20, 15), (cx + 31, 10)
        ]
        for tx, th in lower_teeth:
            h = th if is_wide else int(th * 0.75)
            pts = [(tx - 4, mouth_bot), (tx + 4, mouth_bot), (tx, mouth_bot - h)]
            draw.polygon(pts, fill=TOOTH_IVORY, outline=TOOTH_SHADOW)
            draw.line([(tx, mouth_bot - h), (tx, mouth_bot - 2)], fill=TOOTH_TIP, width=1)

    # ── 4. Charred Dark Patty & Raw Meat Core ────────────────────────────────
    draw.rounded_rectangle([cx - 52, patty_y - 8, cx + 52, patty_y + 10],
                           radius=6, fill=PATTY_CHAR)
    draw.rounded_rectangle([cx - 50, patty_y - 6, cx + 50, patty_y + 8],
                           radius=5, fill=PATTY_DARK)
    # Volumetric meat highlights
    for px in range(cx - 40, cx + 40, 12):
        draw.line([px, patty_y - 3, px + 7, patty_y + 5], fill=PATTY_LIGHT, width=2)
        draw.line([px + 1, patty_y - 4, px + 8, patty_y + 4], fill=PATTY_CHAR, width=1)

    # ── 5. Dripping Viscous Blood Sauce (Lower Layer) ────────────────────────
    drips = [
        (cx - 44, patty_y + 4, 14),
        (cx - 30, patty_y + 6, 22),
        (cx - 15, patty_y + 5, 16),
        (cx + 2,  patty_y + 6, 26),
        (cx + 18, patty_y + 5, 18),
        (cx + 34, patty_y + 6, 24),
        (cx + 46, patty_y + 4, 12)
    ]
    for dx, dy, dlen in drips:
        extra_stretch = 12 if is_wide else (0 if not is_snap else -4)
        total_len = dlen + extra_stretch
        # Dark blood shadow
        draw.line([dx, dy, dx, dy + total_len], fill=BLOOD_DARK, width=6)
        # Saturated blood core
        draw.line([dx, dy, dx, dy + total_len - 1], fill=BLOOD_MID, width=4)
        # Crimson droplet bulb
        draw.ellipse([dx - 3, dy + total_len - 5, dx + 3, dy + total_len + 3], fill=BLOOD_BRIGHT)
        # Wet specular shine glint
        draw.line([dx - 1, dy + 2, dx - 1, dy + total_len - 3], fill=BLOOD_SPEC, width=1)

    # ── 6. Upper Teeth Rows (Hanging from Top Bun) ───────────────────────────
    if lift_px > 4:
        upper_teeth = [
            (cx - 40, 12), (cx - 28, 17), (cx - 16, 14),
            (cx - 4, 18), (cx + 8, 15), (cx + 22, 18), (cx + 34, 13)
        ]
        for tx, th in upper_teeth:
            h = th if is_wide else int(th * 0.75)
            ty = top_bun_y + 2
            pts = [(tx - 4, ty), (tx + 4, ty), (tx, ty + h)]
            draw.polygon(pts, fill=TOOTH_IVORY, outline=TOOTH_SHADOW)
            draw.line([(tx, ty + h), (tx, ty + 2)], fill=TOOTH_TIP, width=1)

    # ── 7. Idle Grinning Teeth (Visible in frame 0 & 3 in the jaw slit) ──────
    if lift_px <= 4:
        # Menacing grin peeking out between the buns
        slit_y = patty_y - 2
        draw.line([cx - 42, slit_y, cx + 42, slit_y], fill=MOUTH_VOID, width=5)
        for gx in range(cx - 36, cx + 38, 9):
            # Interlocked fangs
            draw.polygon([(gx - 3, slit_y - 4), (gx + 3, slit_y - 4), (gx, slit_y + 3)],
                         fill=TOOTH_IVORY, outline=TOOTH_SHADOW)
            draw.polygon([(gx + 1, slit_y + 4), (gx + 7, slit_y + 4), (gx + 4, slit_y - 3)],
                         fill=TOOTH_IVORY, outline=TOOTH_SHADOW)

    # ── 8. Upper Brioche Bun with 3D Spherical Volume Shading ────────────────
    dome_center_y = top_bun_y - 28
    # Outer dark shadow shell
    draw.chord([cx - 54, dome_center_y - 28, cx + 54, dome_center_y + 30],
               180, 360, fill=BUN_TOP_DARK)
    # Midtone warm brioche dome
    draw.chord([cx - 52, dome_center_y - 26, cx + 52, dome_center_y + 28],
               180, 360, fill=BUN_TOP_BASE)
    # Top diffuse light rim
    draw.arc([cx - 46, dome_center_y - 24, cx + 46, dome_center_y + 18],
             195, 290, fill=BUN_TOP_LIGHT, width=6)
    # High-intensity glossy specular curve
    draw.arc([cx - 38, dome_center_y - 21, cx + 38, dome_center_y + 12],
             205, 280, fill=BUN_TOP_SPECULAR, width=3)

    # Scattered charred sesame seeds
    sesames = [
        (cx - 34, dome_center_y - 12),
        (cx - 20, dome_center_y - 18),
        (cx - 4,  dome_center_y - 22),
        (cx + 14, dome_center_y - 20),
        (cx + 30, dome_center_y - 14),
        (cx - 24, dome_center_y - 4),
        (cx - 8,  dome_center_y - 10),
        (cx + 10, dome_center_y - 9),
        (cx + 26, dome_center_y - 3),
        (cx - 40, dome_center_y - 2),
        (cx + 38, dome_center_y - 2)
    ]
    for sx, sy in sesames:
        draw.ellipse([sx - 2, sy - 1, sx + 2, sy + 1], fill=SESAME_COL, outline=SESAME_SHADOW)

    # ── 9. Sinister Glowing Eyes (Demonic, glowing amber/fire slits) ──────────
    eye_y = dome_center_y - 3
    glow_radius = 16 if frame_idx == 0 else (12 if is_wide else 14)

    for side in (-1, 1):
        ex = cx + side * 22
        # Radiant soft sulfur/orange ambient glow
        draw.ellipse([ex - glow_radius, eye_y - glow_radius + 2,
                      ex + glow_radius, eye_y + glow_radius - 2], fill=EYE_GLOW)

        # Angled demonic eye shape (narrow predatory cat slit)
        eye_poly = [
            (ex - side * 12, eye_y + 2),
            (ex, eye_y - 6),
            (ex + side * 12, eye_y),
            (ex, eye_y + 4)
        ]
        draw.polygon(eye_poly, fill=(40, 10, 8, 255), outline=(15, 2, 4, 255))
        draw.polygon([(p[0], p[1] - 1) for p in eye_poly], fill=EYE_AMBER)

        # Vertical demonic slit pupil
        pupil_w = 2 if is_wide else 3
        draw.ellipse([ex - pupil_w, eye_y - 4, ex + pupil_w, eye_y + 3], fill=EYE_PUPIL)
        # Intense demonic glint
        draw.ellipse([ex - 1, eye_y - 3, ex + 1, eye_y - 1], fill=EYE_SPEC)

        # Heavy angled brow crease
        draw.line([ex - side * 14, eye_y - 7, ex + side * 12, eye_y - 4], fill=BUN_TOP_SHADOW, width=3)

    # ── 10. Frame 4 Violent Snap Shockwaves & Blood Splatter ─────────────────
    if is_snap:
        # Vicious lateral blood splatter
        splatters = [
            (cx - 56, patty_y - 4), (cx - 64, patty_y + 2), (cx - 70, patty_y - 8),
            (cx + 56, patty_y - 4), (cx + 64, patty_y + 2), (cx + 70, patty_y - 8),
            (cx - 48, patty_y + 16), (cx + 48, patty_y + 16)
        ]
        for sx, sy in splatters:
            draw.ellipse([sx - 3, sy - 2, sx + 3, sy + 2], fill=BLOOD_BRIGHT)
            draw.ellipse([sx - 1, sy - 1, sx + 1, sy + 1], fill=BLOOD_SPEC)

        # Sharp impact shockwave lines
        impact_lines = [
            (cx - 54, patty_y - 6, cx - 68, patty_y - 14),
            (cx + 54, patty_y - 6, cx + 68, patty_y - 14),
            (cx - 52, patty_y + 6, cx - 66, patty_y + 14),
            (cx + 52, patty_y + 6, cx + 66, patty_y + 14),
        ]
        for x1, y1, x2, y2 in impact_lines:
            draw.line([x1, y1, x2, y2], fill=(255, 235, 120, 255), width=2)

    return img


def generate_all():
    spritesheet = Image.new("RGBA", (FRAME_W, TOTAL_H), (0, 0, 0, 0))

    for i in range(NUM_FRAMES):
        frame = draw_evil_burger(i)
        frame_path = f"assets/evil_burger_{i + 1}.png"
        frame.save(frame_path)
        print(f"Saved frame: {frame_path}")
        spritesheet.paste(frame, (0, i * FRAME_H))

    sheet_path = "assets/evil_burger_spritesheet.png"
    spritesheet.save(sheet_path)
    print(f"Saved evil burger spritesheet: {sheet_path} ({FRAME_W}x{TOTAL_H} px)")


if __name__ == "__main__":
    generate_all()
