r"""
generate_arcade_burger.py
Senior 2D Game Artist - Arcade-style Angry Burger Generator for Defold.

Design Specifications:
1. Balanced Arcade Art Style:
   - ZERO horror: No floating disconnected eyes, no blood drips, no needle fangs.
   - Colors: Appetizing fast-food palette (golden-brown brioche buns, emerald ruffled lettuce,
     gooey melted cheddar cheese, grilled beef patty, ripe ruby tomato).
   - Expression: Grumpy Goomba-like brow curving downward in the center (\ /),
     determined cartoon eyes with shiny glints, charming cartoon enemy personality.
2. The 4-Frame Bite Animation:
   - Frame 1 (Idle Rest): Plump, appetizing burger, grumpy determined grin with blunt teeth.
   - Frame 2 (Idle Bounce): Comical squash bounce (squats slightly wider and lower), lively idle breathing.
   - Frame 3 (Open Maw): Top bun hinges wide open, dark clean cartoon mouth cavity,
     large blunt stylized dinosaur teeth (chiclets) on top & bottom, cute rounded pink tongue.
   - Frame 4 (Comical Chomp): Violent yet squishy squash-and-stretch chomp! Bun flattens down,
     stretches wide, teeth clench shut, eyes squeeze in comical chomp (> <), cartoon pop stars burst.

Outputs:
  - assets/burger_spritesheet.png (128x512 px vertical sprite sheet)
  - assets/arcade_burger_1.png .. assets/arcade_burger_4.png
  - assets/evil_burger_1.png .. assets/evil_burger_4.png (drop-in hot reload)
"""

import math
from PIL import Image, ImageDraw

# 2x Supersampling for clean anti-aliasing
SCALE = 2
W = 128 * SCALE
H = 128 * SCALE
FINAL_W = 128
FINAL_H = 128
NUM_FRAMES = 4

# ── Appetizing Fast-Food Color Palette ───────────────────────────────────────
# Golden Brioche Buns
BUN_TOP_MAIN       = (238, 154, 46, 255)    # Rich warm golden-brown brioche
BUN_TOP_SHADOW     = (182, 96, 22, 255)     # Deep baked crust
BUN_TOP_GLAZE      = (255, 210, 118, 255)   # Glossy butter glaze
BUN_OUTLINE        = (120, 56, 14, 255)     # Crisp dark outline
BUN_BOT_MAIN       = (226, 140, 38, 255)    # Bottom bun base
BUN_BOT_SHADOW     = (172, 88, 20, 255)

SESAME_COLOR       = (255, 250, 230, 255)
SESAME_SHADOW      = (198, 126, 48, 255)

# Emerald Wavy Lettuce
LETTUCE_LIGHT      = (80, 208, 72, 255)     # Bright fresh green
LETTUCE_DARK       = (44, 152, 40, 255)     # Shadowed leaf fold
LETTUCE_OUTLINE    = (28, 102, 26, 255)

# Melted Cheddar Cheese
CHEESE_MAIN        = (255, 204, 24, 255)    # Gooey cheddar yellow
CHEESE_SHADOW      = (225, 152, 10, 255)
CHEESE_OUTLINE     = (180, 110, 8, 255)

# Grilled Beef Patty
PATTY_MAIN         = (96, 50, 30, 255)      # Rich grilled beef
PATTY_DARK         = (62, 30, 16, 255)      # Char marks & outline
PATTY_LIGHT        = (130, 72, 46, 255)

# Fresh Red Tomato
TOMATO_MAIN        = (236, 56, 50, 255)     # Vibrant ruby tomato
TOMATO_DARK        = (180, 34, 30, 255)

# Friendly Cartoon Mouth & Dino Teeth
MOUTH_BG           = (42, 18, 30, 255)      # Clean dark plum cavity (NOT blood)
TONGUE_MAIN        = (255, 110, 138, 255)   # Rounded strawberry pink
TONGUE_SHADOW      = (215, 65, 92, 255)
TOOTH_WHITE        = (255, 255, 255, 255)   # Blunt cartoon dinosaur teeth
TOOTH_SHADOW       = (205, 212, 222, 255)   # Soft tooth shading
TOOTH_OUTLINE      = (85, 55, 65, 255)

# Expressive Goomba Cartoon Eyes
EYE_WHITE          = (255, 255, 255, 255)
EYE_PUPIL          = (32, 26, 36, 255)
EYE_GLINT          = (255, 255, 255, 255)

# Comical Chomp Pop Stars (Frame 4)
POP_YELLOW         = (255, 238, 70, 255)
POP_ORANGE         = (255, 145, 26, 255)
GROUND_SHADOW      = (22, 16, 26, 75)


def draw_frame_highres(frame_idx: int) -> Image.Image:
    """Renders one 256x256 frame with high visual fidelity."""
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    cx = W // 2
    # Baseline floor position
    base_floor_y = int(108 * SCALE)

    # Frame animation parameters
    if frame_idx == 0:
        # Frame 1: Resting Idle Pose
        dy = 0
        w_mod = 0
        h_mod = 0
        open_lift = 0
        is_chomp = False
        is_open = False
    elif frame_idx == 1:
        # Frame 2: Idle Bounce (comical rhythmic squat: lower by 4px, wider by 4px)
        dy = int(4 * SCALE)
        w_mod = int(4 * SCALE)
        h_mod = -int(4 * SCALE)
        open_lift = 0
        is_chomp = False
        is_open = False
    elif frame_idx == 2:
        # Frame 3: Open Maw (mouth hinges open wide!)
        dy = 0
        w_mod = int(1 * SCALE)
        h_mod = 0
        open_lift = int(28 * SCALE)
        is_chomp = False
        is_open = True
    else:
        # Frame 4: Comical Squishy Chomp (violent squash & stretch snap shut!)
        dy = int(6 * SCALE)
        w_mod = int(14 * SCALE)   # Comical wide horizontal stretch
        h_mod = -int(12 * SCALE)  # Flat squishy vertical compression
        open_lift = 0
        is_chomp = True
        is_open = False

    # Vertical layers layout
    bot_y = base_floor_y + dy + h_mod
    patty_y = bot_y - int(14 * SCALE)
    tomato_y = patty_y - int(8 * SCALE)
    # The top bun lifts when opening
    top_bun_base_y = tomato_y - int(8 * SCALE) - open_lift

    # ── 1. Soft Ambient Ground Shadow ────────────────────────────────────────
    shadow_rx = int(46 * SCALE) + w_mod // 2
    shadow_ry = int(9 * SCALE) + (int(2 * SCALE) if is_chomp else 0)
    shadow_cy = base_floor_y + int(11 * SCALE)
    draw.ellipse([cx - shadow_rx, shadow_cy - shadow_ry, cx + shadow_rx, shadow_cy + shadow_ry],
                 fill=GROUND_SHADOW)

    # ── 2. Bottom Toasted Brioche Bun ────────────────────────────────────────
    bw = int(44 * SCALE) + w_mod
    bh = int(15 * SCALE) + (h_mod // 3)
    draw.rounded_rectangle([cx - bw, bot_y - int(6 * SCALE), cx + bw, bot_y + bh],
                           radius=int(8 * SCALE), fill=BUN_BOT_MAIN, outline=BUN_OUTLINE, width=int(2 * SCALE))
    # Bottom crust crease shadow
    draw.line([cx - bw + int(8 * SCALE), bot_y + bh - int(4 * SCALE),
               cx + bw - int(8 * SCALE), bot_y + bh - int(4 * SCALE)],
              fill=BUN_BOT_SHADOW, width=int(2 * SCALE))

    # ── 3. Grilled Beef Patty ────────────────────────────────────────────────
    pw = int(46 * SCALE) + w_mod
    ph = int(14 * SCALE) + (h_mod // 4)
    draw.rounded_rectangle([cx - pw, patty_y - ph // 2, cx + pw, patty_y + ph // 2],
                           radius=int(6 * SCALE), fill=PATTY_MAIN, outline=PATTY_DARK, width=int(2 * SCALE))
    # Juicy patty highlight
    draw.line([cx - pw + int(6 * SCALE), patty_y - ph // 2 + int(2 * SCALE),
               cx + pw - int(6 * SCALE), patty_y - ph // 2 + int(2 * SCALE)],
              fill=PATTY_LIGHT, width=int(2 * SCALE))
    # Savory grill score marks
    for gx in range(cx - pw + int(10 * SCALE), cx + pw - int(6 * SCALE), int(13 * SCALE)):
        draw.line([gx, patty_y - ph // 2 + int(3 * SCALE), gx + int(6 * SCALE), patty_y + ph // 2 - int(3 * SCALE)],
                  fill=PATTY_DARK, width=int(2 * SCALE))

    # ── 4. Melted Cheddar Cheese Drips ───────────────────────────────────────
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
    # Cheese drip glossy spots
    for dx, dy_drip in [(cx - int(34 * SCALE), patty_y + int(10 * SCALE)),
                        (cx - int(6 * SCALE),  patty_y + int(13 * SCALE)),
                        (cx + int(24 * SCALE), patty_y + int(11 * SCALE))]:
        draw.ellipse([dx - int(3 * SCALE), dy_drip - int(3 * SCALE), dx + int(3 * SCALE), dy_drip + int(3 * SCALE)],
                     fill=(255, 235, 120, 255))

    # ── 5. Fresh Ruby Tomato Slice ───────────────────────────────────────────
    tw = int(42 * SCALE) + w_mod
    draw.rounded_rectangle([cx - tw, tomato_y - int(4 * SCALE), cx + tw, tomato_y + int(4 * SCALE)],
                           radius=int(3 * SCALE), fill=TOMATO_MAIN, outline=TOMATO_DARK, width=int(1.5 * SCALE))

    # ── 6. Mouth Interior, Dino Teeth & Tongue (When Open) ───────────────────
    if is_open:
        # Dark clean cartoon mouth cavity behind teeth
        mouth_top = top_bun_base_y + int(4 * SCALE)
        mouth_bot = tomato_y - int(2 * SCALE)
        mw = int(42 * SCALE)
        draw.ellipse([cx - mw, mouth_top - int(6 * SCALE), cx + mw, mouth_bot + int(8 * SCALE)],
                     fill=MOUTH_BG, outline=BUN_OUTLINE, width=int(2 * SCALE))

        # Cute rounded pink tongue resting on the bottom
        tongue_w = int(24 * SCALE)
        tongue_top = mouth_bot - int(12 * SCALE)
        tongue_bot = mouth_bot + int(4 * SCALE)
        draw.chord([cx - tongue_w, tongue_top, cx + tongue_w, tongue_bot],
                   0, 180, fill=TONGUE_MAIN, outline=TONGUE_SHADOW, width=int(2 * SCALE))
        # Center crease
        draw.line([cx, tongue_top + int(3 * SCALE), cx, tongue_bot - int(2 * SCALE)],
                  fill=TONGUE_SHADOW, width=int(2 * SCALE))

        # Lower blunt cartoon dinosaur teeth (chiclets pointing UP from bottom jaw)
        lower_teeth_xs = [cx - int(26 * SCALE), cx - int(13 * SCALE), cx, cx + int(13 * SCALE), cx + int(26 * SCALE)]
        for tx in lower_teeth_xs:
            tw_t = int(5.5 * SCALE)
            th_t = int(9 * SCALE)
            # Rounded top chiclet
            draw.rounded_rectangle([tx - tw_t, mouth_bot - th_t, tx + tw_t, mouth_bot + int(2 * SCALE)],
                                   radius=int(2.5 * SCALE), fill=TOOTH_WHITE, outline=TOOTH_OUTLINE, width=int(1.5 * SCALE))
            draw.line([tx - tw_t + int(1 * SCALE), mouth_bot - int(1 * SCALE), tx + tw_t - int(1 * SCALE), mouth_bot - int(1 * SCALE)],
                      fill=TOOTH_SHADOW, width=int(2 * SCALE))

        # Upper blunt cartoon dinosaur teeth (chiclets pointing DOWN from top bun)
        upper_teeth_xs = [cx - int(22 * SCALE), cx - int(7 * SCALE), cx + int(7 * SCALE), cx + int(22 * SCALE)]
        for tx in upper_teeth_xs:
            tw_t = int(6 * SCALE)
            th_t = int(10 * SCALE)
            ty_top = top_bun_base_y + int(2 * SCALE)
            draw.rounded_rectangle([tx - tw_t, ty_top, tx + tw_t, ty_top + th_t],
                                   radius=int(2.5 * SCALE), fill=TOOTH_WHITE, outline=TOOTH_OUTLINE, width=int(1.5 * SCALE))
            draw.line([tx - tw_t + int(1 * SCALE), ty_top + th_t - int(2 * SCALE), tx + tw_t - int(1 * SCALE), ty_top + th_t - int(2 * SCALE)],
                      fill=TOOTH_SHADOW, width=int(2 * SCALE))

    # ── 7. Closed Grumpy Grin Blunt Teeth (Frames 1, 2, 4) ───────────────────
    if not is_open:
        seam_y = tomato_y - int(4 * SCALE) + (int(2 * SCALE) if is_chomp else 0)
        teeth_xs = [cx - int(26 * SCALE), cx - int(13 * SCALE), cx, cx + int(13 * SCALE), cx + int(26 * SCALE)]
        tooth_h = int(6 * SCALE) if not is_chomp else int(7 * SCALE)
        for tx in teeth_xs:
            tw_t = int(5 * SCALE)
            # Upper chiclet
            draw.rounded_rectangle([tx - tw_t, seam_y - tooth_h, tx + tw_t, seam_y],
                                   radius=int(2 * SCALE), fill=TOOTH_WHITE, outline=TOOTH_OUTLINE, width=int(1.5 * SCALE))
            # Lower chiclet (meeting upper tooth)
            draw.rounded_rectangle([tx - tw_t, seam_y, tx + tw_t, seam_y + tooth_h],
                                   radius=int(2 * SCALE), fill=TOOTH_WHITE, outline=TOOTH_OUTLINE, width=int(1.5 * SCALE))
        # Crisp mouth seam line
        draw.line([cx - int(34 * SCALE) - w_mod // 2, seam_y, cx + int(34 * SCALE) + w_mod // 2, seam_y],
                  fill=MOUTH_BG, width=int(2 * SCALE))

    # ── 8. Crisp Wavy Green Lettuce ──────────────────────────────────────────
    # Fresh emerald lettuce folds cascading beneath the top bun rim
    lw = int(48 * SCALE) + w_mod
    lettuce_y = top_bun_base_y + int(2 * SCALE)
    for lx in range(cx - lw + int(2 * SCALE), cx + lw + int(4 * SCALE), int(11 * SCALE)):
        # Ruffled green leaf lobes
        draw.ellipse([lx - int(7 * SCALE), lettuce_y - int(4 * SCALE),
                      lx + int(9 * SCALE), lettuce_y + int(8 * SCALE)],
                     fill=LETTUCE_LIGHT, outline=LETTUCE_OUTLINE, width=int(1.5 * SCALE))
        # Inner wavy rib fold
        draw.arc([lx - int(4 * SCALE), lettuce_y - int(1 * SCALE),
                  lx + int(6 * SCALE), lettuce_y + int(5 * SCALE)],
                 0, 180, fill=LETTUCE_DARK, width=int(2 * SCALE))

    # ── 9. Top Brioche Bun with Grumpy Goomba Downward Brow Center Dip ───────
    uw = int(47 * SCALE) + w_mod
    top_dome_y = top_bun_base_y - int(24 * SCALE)
    dome_h = int(30 * SCALE) + (h_mod // 3)

    # We sculpt the top bun polygon:
    # Upper half: Smooth dome from right to left
    # Lower half: Distinct DOWNWARD CURVE in the center (Goomba brow dip \ _ /)
    bun_points = []
    # 1. Top curved dome
    num_dome_steps = 28
    for i in range(num_dome_steps + 1):
        angle = math.pi * (1.0 - i / num_dome_steps)  # pi down to 0
        px = cx + int(uw * math.cos(angle))
        py = top_dome_y - int(dome_h * math.sin(angle))
        bun_points.append((px, py))

    # 2. Lower brow rim with distinct downward center curve
    # The center (cx) dips down by 7px (scaled) compared to the outer corners
    brow_center_dip = int(7 * SCALE)
    num_brow_steps = 20
    for i in range(num_brow_steps + 1):
        t = i / num_brow_steps  # 0 to 1 (from right to left)
        px = cx + int(uw * (1.0 - 2.0 * t))
        # Sine wave dip: 0 at corners, 1 at center
        dip = math.sin(math.pi * t)
        py = top_bun_base_y + int(brow_center_dip * dip)
        bun_points.append((px, py))

    # Fill and outline sculpted bun
    draw.polygon(bun_points, fill=BUN_TOP_MAIN, outline=BUN_OUTLINE)

    # Crust top outline
    draw.arc([cx - uw, top_dome_y - dome_h, cx + uw, top_dome_y + dome_h],
             195, 345, fill=BUN_OUTLINE, width=int(2.5 * SCALE))

    # Brioche glaze highlight arc
    draw.arc([cx - uw + int(7 * SCALE), top_dome_y - dome_h + int(5 * SCALE),
              cx + uw - int(7 * SCALE), top_dome_y + int(8 * SCALE)],
             205, 290, fill=BUN_TOP_GLAZE, width=int(3.5 * SCALE))

    # Toasted Sesame Seeds sprinkled across the golden dome
    sesame_coords = [
        (cx - int(26 * SCALE), top_dome_y - int(12 * SCALE)),
        (cx - int(12 * SCALE), top_dome_y - int(19 * SCALE)),
        (cx + int(4 * SCALE),  top_dome_y - int(21 * SCALE)),
        (cx + int(19 * SCALE), top_dome_y - int(17 * SCALE)),
        (cx + int(31 * SCALE), top_dome_y - int(10 * SCALE)),
        (cx - int(18 * SCALE), top_dome_y - int(4 * SCALE)),
        (cx + int(21 * SCALE), top_dome_y - int(3 * SCALE)),
        (cx - int(3 * SCALE),  top_dome_y - int(11 * SCALE)),
    ]
    for sx, sy in sesame_coords:
        draw.ellipse([sx - int(3 * SCALE), sy - int(1.5 * SCALE),
                      sx + int(3 * SCALE), sy + int(1.5 * SCALE)],
                     fill=SESAME_COLOR, outline=SESAME_SHADOW, width=int(1 * SCALE))

    # ── 10. Grumpy Goomba Cartoon Expression (Anchored on Top Bun) ───────────
    eye_y = top_bun_base_y - int(9 * SCALE)
    eye_spacing = int(18 * SCALE)

    if is_chomp:
        # Frame 4 Chomp: Comical squishy eye squint (> <) in bite satisfaction!
        # Left eye `>`
        lex = cx - eye_spacing
        draw.line([lex - int(8 * SCALE), eye_y - int(6 * SCALE), lex + int(4 * SCALE), eye_y],
                  fill=BUN_OUTLINE, width=int(3.5 * SCALE))
        draw.line([lex + int(4 * SCALE), eye_y, lex - int(8 * SCALE), eye_y + int(6 * SCALE)],
                  fill=BUN_OUTLINE, width=int(3.5 * SCALE))

        # Right eye `<`
        rex = cx + eye_spacing
        draw.line([rex + int(8 * SCALE), eye_y - int(6 * SCALE), rex - int(4 * SCALE), eye_y],
                  fill=BUN_OUTLINE, width=int(3.5 * SCALE))
        draw.line([rex - int(4 * SCALE), eye_y, rex + int(8 * SCALE), eye_y + int(6 * SCALE)],
                  fill=BUN_OUTLINE, width=int(3.5 * SCALE))

        # Comical furrow line
        draw.line([cx - int(3 * SCALE), eye_y - int(10 * SCALE), cx, eye_y - int(5 * SCALE)],
                  fill=BUN_OUTLINE, width=int(2 * SCALE))
        draw.line([cx + int(3 * SCALE), eye_y - int(10 * SCALE), cx, eye_y - int(5 * SCALE)],
                  fill=BUN_OUTLINE, width=int(2 * SCALE))

    else:
        # Frames 1, 2, 3: Determined, Grumpy Goomba Eyes
        for side in (-1, 1):
            ex = cx + side * eye_spacing

            # White sclera
            ew = int(10 * SCALE)
            eh = int(9 * SCALE)
            draw.ellipse([ex - ew, eye_y - eh, ex + ew, eye_y + eh],
                         fill=EYE_WHITE, outline=BUN_OUTLINE, width=int(2 * SCALE))

            # Black pupil looking down towards player
            pupil_y = eye_y + (int(2 * SCALE) if not is_open else -int(1 * SCALE))
            draw.ellipse([ex - int(5 * SCALE), pupil_y - int(5 * SCALE),
                          ex + int(5 * SCALE), pupil_y + int(5 * SCALE)],
                         fill=EYE_PUPIL)
            # Cute glossy glint
            draw.ellipse([ex - int(3 * SCALE), pupil_y - int(4 * SCALE),
                          ex - int(1 * SCALE), pupil_y - int(2 * SCALE)],
                         fill=EYE_GLINT)

            # ANGRY GOOMBA EYEBROW: \   /
            # Inner end (near center cx) MUST be LOWER!
            # Outer end (near outside) MUST be HIGHER!
            # For side == -1 (left eye): outer is (ex - 11), inner is (ex + 10)
            # Outer should be HIGHER (brow_y - 5), inner LOWER (brow_y + 4) -> Slope \
            # For side == 1 (right eye): inner is (ex - 10), outer is (ex + 11)
            # Inner should be LOWER (brow_y + 4), outer HIGHER (brow_y - 5) -> Slope /
            brow_y = eye_y - int(8 * SCALE)
            outer_x = ex + side * int(11 * SCALE)
            outer_y = brow_y - int(5 * SCALE)
            inner_x = ex - side * int(10 * SCALE)
            inner_y = brow_y + int(4 * SCALE)
            draw.line([outer_x, outer_y, inner_x, inner_y], fill=BUN_OUTLINE, width=int(3.5 * SCALE))

        # Goomba furrow V-crease in the center
        draw.line([cx - int(4 * SCALE), eye_y - int(11 * SCALE), cx, eye_y - int(5 * SCALE)],
                  fill=BUN_OUTLINE, width=int(2.5 * SCALE))
        draw.line([cx + int(4 * SCALE), eye_y - int(11 * SCALE), cx, eye_y - int(5 * SCALE)],
                  fill=BUN_OUTLINE, width=int(2.5 * SCALE))

    # ── 11. Frame 4: Comical Bite Impact Pop Stars ───────────────────────────
    if is_chomp:
        # Yellow & orange 4-point cartoon pop stars radiating from bite impact
        star_positions = [
            (cx - uw - int(8 * SCALE), patty_y - int(4 * SCALE), int(8 * SCALE)),
            (cx + uw + int(8 * SCALE), patty_y - int(4 * SCALE), int(8 * SCALE)),
            (cx - int(32 * SCALE), top_bun_base_y - int(18 * SCALE), int(6 * SCALE)),
            (cx + int(32 * SCALE), top_bun_base_y - int(18 * SCALE), int(6 * SCALE)),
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

    # Downscale with Lanczos for smooth anti-aliased edges
    return img.resize((FINAL_W, FINAL_H), resample=Image.Resampling.LANCZOS)


def generate_all():
    spritesheet = Image.new("RGBA", (FINAL_W, FINAL_H * NUM_FRAMES), (0, 0, 0, 0))

    print("Generating Balanced Arcade Angry Burger Sprites...")
    for i in range(NUM_FRAMES):
        frame = draw_frame_highres(i)

        # 1. Save new arcade burger individual frames
        arcade_path = f"assets/arcade_burger_{i + 1}.png"
        frame.save(arcade_path)
        print(f"  [OK] Saved: {arcade_path}")

        # 2. Overwrite evil_burger_*.png for instant zero-breakage hot-reload in Defold Atlas
        evil_path = f"assets/evil_burger_{i + 1}.png"
        frame.save(evil_path)
        print(f"  [OK] Updated drop-in texture: {evil_path}")

        # Paste into vertical spritesheet
        spritesheet.paste(frame, (0, i * FINAL_H))

    # 3. Save standard vertical spritesheet
    sheet_path = "assets/burger_spritesheet.png"
    spritesheet.save(sheet_path)
    print(f"  [OK] Saved vertical spritesheet: {sheet_path} ({FINAL_W}x{FINAL_H * NUM_FRAMES} px)")


if __name__ == "__main__":
    generate_all()
