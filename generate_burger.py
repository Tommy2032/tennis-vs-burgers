"""
generate_burger.py
Generates a stylized, menacing pixel-art / cartoon fast-food Burger with a 4-frame biting animation.
Frames:
  Frame 1: Menacing Grin (teeth peeking between juicy bun, cheese, patty)
  Frame 2: Mouth opening, top bun tilting up, teeth bared
  Frame 3: Wide ravenous chomp mouth cavity, sharp predatory fangs
  Frame 4: Heavy SNAP bite! Teeth locked shut with cartoon impact sparks

Outputs:
  - assets/burger_spritesheet.png (128x512 vertical sprite sheet)
  - assets/burger_bite_1.png .. assets/burger_bite_4.png
"""

import math
from PIL import Image, ImageDraw

FRAME_W = 128
FRAME_H = 128
NUM_FRAMES = 4
TOTAL_H = FRAME_H * NUM_FRAMES

# Color Palette
BUN_TOP = (228, 148, 62, 255)
BUN_HIGHLIGHT = (252, 192, 108, 255)
BUN_SHADOW = (175, 98, 32, 255)
SESAME = (255, 245, 210, 255)

LETTUCE = (76, 185, 68, 255)
LETTUCE_DARK = (45, 135, 40, 255)

CHEESE = (255, 198, 25, 255)
CHEESE_SHADOW = (220, 150, 10, 255)

PATTY = (108, 54, 32, 255)
PATTY_DARK = (75, 34, 18, 255)

BUN_BOTTOM = (212, 134, 52, 255)
BUN_BOTTOM_SHADOW = (158, 85, 26, 255)

MOUTH_BG = (45, 12, 18, 255)
TEETH = (250, 250, 250, 255)
TEETH_SHADOW = (200, 205, 215, 255)
TONGUE = (235, 65, 85, 255)

EYE_WHITE = (255, 255, 255, 255)
PUPIL = (25, 20, 30, 255)
PUPIL_RED = (220, 30, 40, 255)

SPARK_YELLOW = (255, 240, 80, 255)
SPARK_ORANGE = (255, 120, 30, 255)


def draw_burger_frame(frame_idx: int) -> Image.Image:
    """Draws a single 128x128 frame of the biting burger."""
    img = Image.new("RGBA", (FRAME_W, FRAME_H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # Frame animation parameters:
    # 0 = Idle / Grin
    # 1 = Open mid
    # 2 = Wide open
    # 3 = Snap shut with impact
    open_amount = [0.0, 16.0, 32.0, 2.0][frame_idx]
    is_snap = (frame_idx == 3)

    cx = FRAME_W // 2
    # Base vertical anchors
    base_bottom_y = 100
    patty_y = base_bottom_y - 12
    jaw_y = patty_y - int(open_amount * 0.25)
    top_y = patty_y - int(open_amount * 0.85)

    # ── 1. Lower Bun & Shadow ────────────────────────────────────────────────
    draw.rounded_rectangle(
        [cx - 44, base_bottom_y - 8, cx + 44, base_bottom_y + 16],
        radius=8,
        fill=BUN_BOTTOM,
        outline=BUN_BOTTOM_SHADOW,
        width=2,
    )
    # Bottom bun highlight
    draw.line([cx - 36, base_bottom_y + 8, cx + 36, base_bottom_y + 8], fill=BUN_BOTTOM_SHADOW, width=1)

    # ── 2. Lower Teeth & Mouth Cavity (if open) ──────────────────────────────
    if open_amount > 4:
        # Mouth cavity dark backdrop
        mouth_top = top_y - 6
        mouth_bottom = jaw_y + 12
        draw.ellipse([cx - 40, mouth_top, cx + 40, mouth_bottom + 6], fill=MOUTH_BG)

        # Menacing Tongue
        draw.chord([cx - 22, mouth_bottom - 14, cx + 22, mouth_bottom + 8], 0, 180, fill=TONGUE)

        # Bottom sharp teeth
        tooth_xs = [cx - 30, cx - 18, cx - 6, cx + 6, cx + 18, cx + 30]
        for tx in tooth_xs:
            h = 8 if open_amount > 20 else 6
            draw.polygon([
                (tx - 4, mouth_bottom - 2),
                (tx + 4, mouth_bottom - 2),
                (tx, mouth_bottom - 2 - h)
            ], fill=TEETH, outline=TEETH_SHADOW)

    # ── 3. Lower Patty ───────────────────────────────────────────────────────
    draw.rounded_rectangle(
        [cx - 46, patty_y - 6, cx + 46, patty_y + 10],
        radius=6,
        fill=PATTY,
        outline=PATTY_DARK,
        width=2,
    )

    # Melted Cheese Drips
    cheese_pts = [
        (cx - 45, patty_y + 2),
        (cx - 32, patty_y + 15),
        (cx - 22, patty_y + 4),
        (cx - 8, patty_y + 18),
        (cx + 6, patty_y + 3),
        (cx + 25, patty_y + 16),
        (cx + 38, patty_y + 5),
        (cx + 45, patty_y + 2),
    ]
    draw.polygon(cheese_pts + [(cx + 45, patty_y - 2), (cx - 45, patty_y - 2)], fill=CHEESE, outline=CHEESE_SHADOW)

    # ── 4. Upper Bun with Eyes, Upper Teeth, and Lettuce ─────────────────────
    top_bun_center_y = top_y - 24

    # Upper sharp teeth hanging down from top bun
    upper_tooth_xs = [cx - 34, cx - 22, cx - 10, cx + 2, cx + 14, cx + 26]
    for tx in upper_tooth_xs:
        h = 10 if open_amount > 15 else (7 if open_amount > 2 else 5)
        ty = top_y - 4
        draw.polygon([
            (tx - 4, ty),
            (tx + 4, ty),
            (tx, ty + h)
        ], fill=TEETH, outline=TEETH_SHADOW)

    # Wavy green lettuce along top bun bottom
    for lx in range(cx - 46, cx + 46, 12):
        draw.ellipse([lx - 6, top_y - 12, lx + 10, top_y + 2], fill=LETTUCE, outline=LETTUCE_DARK)

    # Upper Bun Dome
    draw.chord(
        [cx - 48, top_bun_center_y - 28, cx + 48, top_bun_center_y + 30],
        180,
        360,
        fill=BUN_TOP,
        outline=BUN_SHADOW,
        width=3,
    )
    # Shiny dome highlight
    draw.arc(
        [cx - 40, top_bun_center_y - 24, cx + 40, top_bun_center_y + 14],
        200,
        280,
        fill=BUN_HIGHLIGHT,
        width=4,
    )

    # Sesame seeds on top bun
    sesame_coords = [
        (cx - 26, top_bun_center_y - 18),
        (cx - 12, top_bun_center_y - 22),
        (cx + 8, top_bun_center_y - 24),
        (cx + 24, top_bun_center_y - 17),
        (cx - 34, top_bun_center_y - 8),
        (cx + 32, top_bun_center_y - 7),
        (cx - 6, top_bun_center_y - 12),
        (cx + 14, top_bun_center_y - 13),
    ]
    for sx, sy in sesame_coords:
        draw.ellipse([sx - 2, sy - 1, sx + 2, sy + 1], fill=SESAME)

    # ── 5. Menacing Monster Eyes on Upper Bun ────────────────────────────────
    eye_y = top_bun_center_y - 6
    for side in (-1, 1):
        ex = cx + side * 18
        # Angry brow tilt
        draw.ellipse([ex - 10, eye_y - 9, ex + 10, eye_y + 9], fill=EYE_WHITE, outline=(40, 20, 10, 255), width=2)
        # Red-tinted angry pupil staring straight forward/down
        pupil_y = eye_y + (1 if open_amount > 10 else 0)
        draw.ellipse([ex - 5, pupil_y - 5, ex + 5, pupil_y + 5], fill=PUPIL_RED)
        draw.ellipse([ex - 3, pupil_y - 3, ex + 3, pupil_y + 3], fill=PUPIL)
        draw.ellipse([ex + 1, pupil_y - 3, ex + 3, pupil_y - 1], fill=(255, 255, 255, 255))  # glint
        # Angry slanted brow
        brow_y = eye_y - 8
        draw.line([ex - side * 11, brow_y - 3, ex + side * 10, brow_y + 3], fill=(80, 30, 10, 255), width=3)

    # ── 6. Bite Snap Impact Effects (Frame 4) ────────────────────────────────
    if is_snap:
        # Cartoon bite sparks around the mouth seam
        snap_sparks = [
            (cx - 44, patty_y - 2),
            (cx + 44, patty_y - 2),
            (cx - 20, patty_y - 8),
            (cx + 20, patty_y - 8),
            (cx, patty_y - 14),
        ]
        for sx, sy in snap_sparks:
            # 4-point spark star
            draw.line([sx - 6, sy, sx + 6, sy], fill=SPARK_YELLOW, width=2)
            draw.line([sx, sy - 6, sx, sy + 6], fill=SPARK_YELLOW, width=2)
            draw.ellipse([sx - 2, sy - 2, sx + 2, sy + 2], fill=SPARK_ORANGE)

    return img


def generate_all():
    spritesheet = Image.new("RGBA", (FRAME_W, TOTAL_H), (0, 0, 0, 0))

    for i in range(NUM_FRAMES):
        frame = draw_burger_frame(i)
        # Save individual frame
        frame_path = f"assets/burger_bite_{i + 1}.png"
        frame.save(frame_path)
        print(f"Saved: {frame_path}")

        # Paste into vertical spritesheet
        spritesheet.paste(frame, (0, i * FRAME_H))

    spritesheet_path = "assets/burger_spritesheet.png"
    spritesheet.save(spritesheet_path)
    print(f"Saved spritesheet: {spritesheet_path} ({FRAME_W}x{TOTAL_H} px)")


if __name__ == "__main__":
    generate_all()
