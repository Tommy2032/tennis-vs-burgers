"""
generate_burger_v2.py
Generates a realistic, menacing gourmet burger sprite sheet with a 6-frame devour animation.
NO cartoon eyes. High quality appetizing textures + terrifying toothy maw on devour.

Frames:
  1-2: Idle (subtle breathing/hovering)
  3-6: Devour (top bun hinges wide open revealing sharp teeth/throat, then violently snaps shut)

Outputs:
  - assets/burger_spritesheet_v2.png (128x768 px vertical sprite sheet)
  - assets/burger_v2_1.png .. assets/burger_v2_6.png
"""

import math
from PIL import Image, ImageDraw

FRAME_W = 128
FRAME_H = 128
NUM_FRAMES = 6
TOTAL_H = FRAME_H * NUM_FRAMES

# Realistic Palette
BUN_CRUST = (168, 86, 26, 255)
BUN_BODY = (218, 136, 54, 255)
BUN_HIGHLIGHT = (250, 188, 102, 255)
SESAME = (255, 246, 222, 255)
SESAME_SHADOW = (185, 125, 60, 255)

LETTUCE_LIGHT = (72, 172, 60, 255)
LETTUCE_DARK = (42, 120, 36, 255)

TOMATO_RED = (218, 44, 38, 255)
TOMATO_DARK = (165, 28, 24, 255)

CHEESE_MAIN = (255, 188, 20, 255)
CHEESE_SHADOW = (220, 140, 10, 255)

PATTY_MAIN = (82, 44, 26, 255)
PATTY_CHAR = (50, 24, 14, 255)
PATTY_CRUST = (112, 64, 40, 255)

BUN_BOTTOM = (205, 124, 48, 255)
BUN_BOTTOM_SHADOW = (152, 78, 24, 255)

MOUTH_DEEP = (38, 10, 14, 255)
MOUTH_RED = (145, 24, 32, 255)
TEETH_IVORY = (252, 250, 240, 255)
TEETH_SHADOW = (185, 180, 170, 255)
BLOOD_SPEC = (180, 20, 30, 220)


def draw_burger_v2(frame_idx: int) -> Image.Image:
    """Draws one 128x128 frame of realistic menacing burger."""
    img = Image.new("RGBA", (FRAME_W, FRAME_H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    cx = FRAME_W // 2
    # Base layout
    base_y = 104
    patty_y = base_y - 14

    # Animation stages
    # Frame 0: Idle 1 (rest)
    # Frame 1: Idle 2 (slight 2px breath lift)
    # Frame 2: Devour 1 (bun lifts slightly, dark mouth slit + sharp teeth peek)
    # Frame 3: Devour 2 (wide open maw, full predatory teeth rows, gaping throat)
    # Frame 4: Devour 3 (slam shut impact, compressed buns, teeth interlocked)
    # Frame 5: Devour 4 (settle / chew, teeth locked, slight squash)

    open_deg = [0.0, 0.0, 16.0, 36.0, 1.0, 4.0][frame_idx]
    breath_offset = [0, -2, 0, 0, 2, 0][frame_idx]
    is_snap = (frame_idx == 4)

    # Calculate top bun displacement
    hinge_y = patty_y - 4 + breath_offset
    jaw_open_px = int(open_deg * 0.95)
    top_bun_y = hinge_y - jaw_open_px

    # ── 1. Bottom Bun ────────────────────────────────────────────────────────
    draw.rounded_rectangle(
        [cx - 46, base_y - 8, cx + 46, base_y + 14],
        radius=7,
        fill=BUN_BOTTOM,
        outline=BUN_BOTTOM_SHADOW,
        width=2,
    )
    # Bottom crust shadow gradient
    draw.line([cx - 42, base_y + 8, cx + 42, base_y + 8], fill=BUN_BOTTOM_SHADOW, width=1)

    # ── 2. Lower Teeth & Mouth Interior (if open) ────────────────────────────
    if open_deg > 3:
        mouth_top = top_bun_y
        mouth_bottom = patty_y + 6
        # Dark bloody gullet
        draw.ellipse([cx - 42, mouth_top - 4, cx + 42, mouth_bottom + 6], fill=MOUTH_DEEP)
        draw.chord([cx - 30, mouth_bottom - 16, cx + 30, mouth_bottom + 4], 0, 180, fill=MOUTH_RED)

        # Bottom predator teeth
        bottom_tooth_xs = [cx - 32, cx - 20, cx - 8, cx + 6, cx + 18, cx + 30]
        for tx in bottom_tooth_xs:
            th = 9 if open_deg > 20 else 6
            draw.polygon([
                (tx - 4, mouth_bottom - 2),
                (tx + 4, mouth_bottom - 2),
                (tx, mouth_bottom - 2 - th)
            ], fill=TEETH_IVORY, outline=TEETH_SHADOW)

    # ── 3. Lower Beef Patty ──────────────────────────────────────────────────
    draw.rounded_rectangle(
        [cx - 48, patty_y - 7, cx + 48, patty_y + 9],
        radius=5,
        fill=PATTY_MAIN,
        outline=PATTY_CHAR,
        width=2,
    )
    # Patty char grill texture
    for gx in range(cx - 38, cx + 38, 14):
        draw.line([gx, patty_y - 4, gx + 8, patty_y + 6], fill=PATTY_CHAR, width=2)
        draw.line([gx + 2, patty_y - 5, gx + 9, patty_y + 5], fill=PATTY_CRUST, width=1)

    # ── 4. Melted Cheddar Cheese Layer ───────────────────────────────────────
    cheese_pts = [
        (cx - 47, patty_y + 1),
        (cx - 36, patty_y + 14),
        (cx - 26, patty_y + 3),
        (cx - 12, patty_y + 16),
        (cx + 4, patty_y + 3),
        (cx + 20, patty_y + 15),
        (cx + 34, patty_y + 4),
        (cx + 47, patty_y + 1),
    ]
    draw.polygon(cheese_pts + [(cx + 47, patty_y - 3), (cx - 47, patty_y - 3)],
                 fill=CHEESE_MAIN, outline=CHEESE_SHADOW)

    # ── 5. Ripe Tomato Layer ─────────────────────────────────────────────────
    draw.rounded_rectangle(
        [cx - 44, patty_y - 9, cx + 44, patty_y - 2],
        radius=3,
        fill=TOMATO_RED,
        outline=TOMATO_DARK,
        width=1,
    )

    # ── 6. Upper Teeth (if open) ─────────────────────────────────────────────
    if open_deg > 3:
        upper_tooth_xs = [cx - 36, cx - 24, cx - 12, cx, cx + 12, cx + 24, cx + 36]
        for tx in upper_tooth_xs:
            th = 12 if open_deg > 20 else 7
            draw.polygon([
                (tx - 4, top_bun_y + 1),
                (tx + 4, top_bun_y + 1),
                (tx, top_bun_y + 1 + th)
            ], fill=TEETH_IVORY, outline=TEETH_SHADOW)

    # ── 7. Wavy Green Lettuce ────────────────────────────────────────────────
    lettuce_y = top_bun_y - 2
    for lx in range(cx - 46, cx + 46, 11):
        draw.ellipse([lx - 5, lettuce_y - 5, lx + 11, lettuce_y + 6],
                     fill=LETTUCE_LIGHT, outline=LETTUCE_DARK)

    # ── 8. Upper Brioche Bun (Realistic curved dome, NO cartoon eyes) ─────────
    top_dome_y = top_bun_y - 26
    squash_factor = 2 if is_snap else 0

    draw.chord(
        [cx - 50, top_dome_y - 26 + squash_factor, cx + 50, top_dome_y + 28],
        180,
        360,
        fill=BUN_BODY,
        outline=BUN_CRUST,
        width=2,
    )
    # Glossy brioche curve highlight
    draw.arc(
        [cx - 42, top_dome_y - 22 + squash_factor, cx + 42, top_dome_y + 14],
        205,
        285,
        fill=BUN_HIGHLIGHT,
        width=3,
    )

    # Realistic scattered sesame seeds
    sesame_coords = [
        (cx - 32, top_dome_y - 12),
        (cx - 18, top_dome_y - 18),
        (cx - 4, top_dome_y - 22),
        (cx + 12, top_dome_y - 21),
        (cx + 28, top_dome_y - 15),
        (cx - 24, top_dome_y - 4),
        (cx - 8, top_dome_y - 10),
        (cx + 10, top_dome_y - 9),
        (cx + 24, top_dome_y - 3),
        (cx - 38, top_dome_y - 2),
        (cx + 36, top_dome_y - 1),
    ]
    for sx, sy in sesame_coords:
        draw.ellipse([sx - 2, sy - 1, sx + 2, sy + 1], fill=SESAME, outline=SESAME_SHADOW)

    # ── 9. Chomp Snap Shockwaves (Frame 4) ────────────────────────────────────
    if is_snap:
        # Menacing impact shockwave lines
        shock_coords = [
            (cx - 52, patty_y, cx - 62, patty_y - 6),
            (cx + 52, patty_y, cx + 62, patty_y - 6),
            (cx - 48, patty_y - 12, cx - 58, patty_y - 20),
            (cx + 48, patty_y - 12, cx + 58, patty_y - 20),
            (cx - 20, patty_y + 12, cx - 26, patty_y + 20),
            (cx + 20, patty_y + 12, cx + 26, patty_y + 20),
        ]
        for x1, y1, x2, y2 in shock_coords:
            draw.line([x1, y1, x2, y2], fill=(255, 230, 110, 255), width=2)

    return img


def generate_all():
    spritesheet = Image.new("RGBA", (FRAME_W, TOTAL_H), (0, 0, 0, 0))

    for i in range(NUM_FRAMES):
        frame = draw_burger_v2(i)
        frame_path = f"assets/burger_v2_{i + 1}.png"
        frame.save(frame_path)
        print(f"Saved: {frame_path}")
        spritesheet.paste(frame, (0, i * FRAME_H))

    spritesheet_path = "assets/burger_spritesheet_v2.png"
    spritesheet.save(spritesheet_path)
    print(f"Saved spritesheet: {spritesheet_path} ({FRAME_W}x{TOTAL_H} px)")


if __name__ == "__main__":
    generate_all()
