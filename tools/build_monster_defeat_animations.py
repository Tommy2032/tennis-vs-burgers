# tools/build_monster_defeat_animations.py
# Generates authentic 4-frame looped triumph animations for all 4 Level 5 monsters:
# Burger, Pizza, Fries, Cola.
# Uses original body textures, triumphant facial expressions, authentic hands,
# and the new high-resolution detailed double-barrel shotgun.

import os
import math
from PIL import Image, ImageDraw, ImageFilter

OUT_DIR = os.path.abspath('assets/level_bakery')
BRAIN_DIR = 'C:/Users/MadKalmar/.gemini/antigravity/brain/7fd65260-c38b-46ae-95a1-75d5add19831'

CANVAS_W = 320
CANVAS_H = 360
INK = (21, 25, 34, 255)
WHITE = (255, 255, 255, 255)
TEETH_COL = (248, 250, 252, 255)
MOUTH_DARK = (40, 15, 15, 255)
TONGUE_COL = (239, 68, 68, 255)

def draw_star(draw, cx, cy, r_outer, r_inner, color):
    points = []
    for i in range(8):
        angle = i * math.pi / 4 - math.pi / 2
        r = r_outer if i % 2 == 0 else r_inner
        points.append((cx + r * math.cos(angle), cy + r * math.sin(angle)))
    draw.polygon(points, fill=color)

def draw_glove_fingers(draw, x, y, width, height, color, outline=INK):
    # Cartoon curved gripping fingers wrapping over gun
    # 3-4 fingers
    f_w = width / 3.0
    for i in range(3):
        fx = x + i * f_w
        draw.ellipse([fx, y, fx + f_w + 2, y + height], fill=color, outline=outline, width=3)

# Load detailed shotgun
raw_shotgun = Image.open(os.path.join(OUT_DIR, 'l5_detailed_shotgun.png')).convert('RGBA')

# ── 1. BURGER TRIUMPH ANIMATION ──────────────────────────────────────────────
def generate_burger_frames():
    base_src = Image.open(os.path.join(OUT_DIR, 'l5_burger_run_01.png')).convert('RGBA')
    # Bbox of burger: (21, 45, 236, 232) -> center roughly (128, 140)
    # Burger skin yellow: (245, 158, 11), shadow (180, 83, 9)
    skin_yellow = (245, 158, 11, 255)
    bun_top_col = (220, 130, 20, 255)

    frames = []
    for f_idx in range(4):
        im = Image.new('RGBA', (CANVAS_W, CANVAS_H), (0, 0, 0, 0))
        draw = ImageDraw.Draw(im)

        # Animation offsets
        # Frame 0: base, 1: pump up, 2: apex + sparkles, 3: settle
        y_bob = [-2, -14, -18, -8][f_idx]
        gun_tilt = [-4, -8, -10, -5][f_idx] # degrees
        mouth_open = [14, 22, 20, 16][f_idx]

        # 1. Place Burger Body (crop out old low arms by taking central body & legs)
        # Scale body slightly to fit 320x360 canvas
        body = base_src.copy()
        b_draw = ImageDraw.Draw(body)

        # Mask out old clenched mouth with bun/cheese drape
        # Old mouth is around x: 75..175, y: 130..170
        b_draw.ellipse([70, 125, 180, 165], fill=(217, 119, 6, 255))
        # Redraw melting cheese layer over the covered mouth
        b_draw.polygon([(70, 145), (100, 158), (130, 150), (160, 160), (180, 145), 
                        (180, 135), (70, 135)], fill=(250, 204, 21, 255), outline=INK)

        # Draw new TRIUMPHANT FACE on burger!
        # Eyes wide with glee (x: 82, 108 and 142, 108)
        b_draw.ellipse([78, 92, 112, 128], fill=WHITE, outline=INK, width=4)
        b_draw.ellipse([140, 92, 174, 128], fill=WHITE, outline=INK, width=4)
        # Pupils looking up at the stolen gun!
        pupil_y = 98 if f_idx in [1, 2] else 102
        b_draw.ellipse([90, pupil_y, 106, pupil_y + 16], fill=INK)
        b_draw.ellipse([148, pupil_y, 164, pupil_y + 16], fill=INK)
        b_draw.ellipse([93, pupil_y + 2, 98, pupil_y + 7], fill=WHITE)
        b_draw.ellipse([151, pupil_y + 2, 156, pupil_y + 7], fill=WHITE)

        # Triumphant arched evil eyebrows
        b_draw.line([(76, 92), (95, 84), (114, 94)], fill=INK, width=4)
        b_draw.line([(138, 94), (157, 84), (176, 92)], fill=INK, width=4)

        # Big wicked villain open grin!
        m_top = 136
        m_bot = m_top + mouth_open
        b_draw.chord([80, m_top, 172, m_bot + 10], start=0, end=180, fill=MOUTH_DARK, outline=INK, width=4)
        # Tongue
        b_draw.chord([105, m_bot - 6, 148, m_bot + 8], start=0, end=180, fill=TONGUE_COL)
        # Sharp pointy cartoon teeth
        b_draw.polygon([(88, m_top), (95, m_top + 7), (102, m_top)], fill=TEETH_COL, outline=INK)
        b_draw.polygon([(102, m_top), (110, m_top + 8), (118, m_top)], fill=TEETH_COL, outline=INK)
        b_draw.polygon([(134, m_top), (142, m_top + 8), (150, m_top)], fill=TEETH_COL, outline=INK)
        b_draw.polygon([(150, m_top), (157, m_top + 7), (164, m_top)], fill=TEETH_COL, outline=INK)

        # Paste body onto canvas
        body_x = 32
        body_y = 115 + y_bob
        im.paste(body, (body_x, body_y), body)

        # 2. Draw Raised Cartoon Arms (connecting shoulders to shotgun)
        # Shoulders at (75, body_y + 130) and (245, body_y + 130)
        # Left arm reaches up to walnut stock (x: 105, gun_y + 40)
        # Right arm reaches up to forend (x: 215, gun_y + 35)
        gun_base_y = 70 + y_bob

        # Arm limbs
        draw.line([(75, body_y + 135), (85, body_y + 80), (105, gun_base_y + 35)], fill=INK, width=16)
        draw.line([(75, body_y + 135), (85, body_y + 80), (105, gun_base_y + 35)], fill=skin_yellow, width=10)

        draw.line([(240, body_y + 135), (230, body_y + 80), (210, gun_base_y + 35)], fill=INK, width=16)
        draw.line([(240, body_y + 135), (230, body_y + 80), (210, gun_base_y + 35)], fill=skin_yellow, width=10)

        # 3. Paste Shotgun
        sg_w = 270
        sg_h = int(sg_w * (raw_shotgun.height / raw_shotgun.width))
        sg_scaled = raw_shotgun.resize((sg_w, sg_h), Image.Resampling.LANCZOS)
        sg_rot = sg_scaled.rotate(gun_tilt, resample=Image.Resampling.BICUBIC, expand=True)

        gun_pos_x = 25
        gun_pos_y = gun_base_y - 20
        im.paste(sg_rot, (gun_pos_x, gun_pos_y), sg_rot)

        # 4. Draw Hands / Fingers Wrapping Over Gun
        # Left hand over stock
        draw_glove_fingers(draw, 100, gun_base_y + 22, 22, 14, skin_yellow)
        # Right hand over forend
        draw_glove_fingers(draw, 195, gun_base_y + 18, 24, 14, skin_yellow)

        # 5. Victory Sparkles on Apex (Frames 2 & 3)
        if f_idx in [1, 2]:
            draw_star(draw, 275, gun_base_y - 5, 12, 4, (254, 240, 138, 255))
            draw_star(draw, 145, gun_base_y + 5, 8, 3, (254, 240, 138, 255))

        frames.append(im)
    return frames

# ── 2. PIZZA TRIUMPH ANIMATION ───────────────────────────────────────────────
def generate_pizza_frames():
    base_src = Image.open(os.path.join(OUT_DIR, 'l5_pizza_walk_01.png')).convert('RGBA')
    skin_yellow = (245, 158, 11, 255)
    crust_col = (217, 119, 6, 255)

    frames = []
    for f_idx in range(4):
        im = Image.new('RGBA', (CANVAS_W, CANVAS_H), (0, 0, 0, 0))
        draw = ImageDraw.Draw(im)

        y_bob = [-2, -12, -16, -6][f_idx]
        gun_tilt = [12, 18, 22, 15][f_idx] # Pizza slants gun diagonally up!

        body = base_src.copy()
        b_draw = ImageDraw.Draw(body)

        # Cover old mouth (around x: 110..150, y: 110..135) with cheese yellow
        b_draw.ellipse([100, 105, 160, 140], fill=(250, 204, 21, 255))

        # New smirk / laughing mouth on Pizza
        m_w = 42
        m_h = [14, 22, 18, 15][f_idx]
        b_draw.chord([105, 112, 105 + m_w, 112 + m_h], start=0, end=180, fill=MOUTH_DARK, outline=INK, width=4)
        b_draw.polygon([(112, 112), (120, 118), (128, 112)], fill=TEETH_COL, outline=INK)
        b_draw.line([(102, 110), (107, 114)], fill=INK, width=3) # Smug smirk corner
        b_draw.line([(145, 108), (150, 104)], fill=INK, width=3)

        # Eye expression: one eyebrow cocked high in mockery!
        b_draw.ellipse([88, 80, 116, 108], fill=WHITE, outline=INK, width=4)
        b_draw.ellipse([140, 80, 168, 108], fill=WHITE, outline=INK, width=4)
        # Left pupil looking right at player, right pupil squinting
        b_draw.ellipse([98, 86, 112, 100], fill=INK)
        b_draw.ellipse([148, 86, 162, 100], fill=INK)
        b_draw.ellipse([100, 88, 104, 92], fill=WHITE)
        # Cocked raised eyebrow on right!
        b_draw.line([(86, 80), (102, 74), (118, 82)], fill=INK, width=4)
        b_draw.line([(138, 80), (154, 68), (170, 72)], fill=INK, width=5)

        body_x = 32
        body_y = 110 + y_bob
        im.paste(body, (body_x, body_y), body)

        # Shotgun hoisted diagonally upward!
        gun_base_y = 55 + y_bob
        sg_w = 265
        sg_h = int(sg_w * (raw_shotgun.height / raw_shotgun.width))
        sg_scaled = raw_shotgun.resize((sg_w, sg_h), Image.Resampling.LANCZOS)
        sg_rot = sg_scaled.rotate(gun_tilt, resample=Image.Resampling.BICUBIC, expand=True)

        # Draw muscular arms reaching to shotgun
        # Left arm grips receiver
        draw.line([(70, body_y + 110), (95, gun_base_y + 60)], fill=INK, width=18)
        draw.line([(70, body_y + 110), (95, gun_base_y + 60)], fill=skin_yellow, width=12)
        # Right arm pushes barrels up high
        draw.line([(240, body_y + 105), (200, gun_base_y + 45)], fill=INK, width=18)
        draw.line([(240, body_y + 105), (200, gun_base_y + 45)], fill=skin_yellow, width=12)

        im.paste(sg_rot, (30, gun_base_y - 25), sg_rot)

        # Glove fingers over gun
        draw_glove_fingers(draw, 100, gun_base_y + 55, 24, 15, skin_yellow)
        draw_glove_fingers(draw, 190, gun_base_y + 35, 24, 15, skin_yellow)

        if f_idx in [1, 2]:
            draw_star(draw, 270, gun_base_y - 15, 14, 5, (254, 240, 138, 255))
            draw_star(draw, 80, gun_base_y + 40, 9, 3, (254, 240, 138, 255))

        frames.append(im)
    return frames

# ── 3. FRIES TRIUMPH ANIMATION ───────────────────────────────────────────────
def generate_fries_frames():
    base_src = Image.open(os.path.join(OUT_DIR, 'l5_fries_run_01.png')).convert('RGBA')
    skin_yellow = (245, 158, 11, 255)
    carton_red = (220, 38, 38, 255)

    frames = []
    for f_idx in range(4):
        im = Image.new('RGBA', (CANVAS_W, CANVAS_H), (0, 0, 0, 0))
        draw = ImageDraw.Draw(im)

        y_bob = [-2, -15, -20, -8][f_idx]
        gun_tilt = [-2, 4, 8, 2][f_idx]

        body = base_src.copy()
        b_draw = ImageDraw.Draw(body)

        # Cover old grimace (x: 100..160, y: 130..170) with carton red
        b_draw.rectangle([95, 130, 165, 175], fill=carton_red)

        # Manic evil laughing mouth!
        m_open = [16, 26, 24, 18][f_idx]
        b_draw.chord([96, 132, 164, 132 + m_open], start=0, end=180, fill=MOUTH_DARK, outline=INK, width=4)
        b_draw.polygon([(105, 132), (113, 140), (121, 132)], fill=TEETH_COL, outline=INK)
        b_draw.polygon([(139, 132), (147, 140), (155, 132)], fill=TEETH_COL, outline=INK)
        b_draw.chord([115, 132 + m_open - 8, 145, 132 + m_open + 4], start=0, end=180, fill=TONGUE_COL)

        # Crazy wide celebratory eyes
        b_draw.ellipse([88, 100, 118, 130], fill=WHITE, outline=INK, width=4)
        b_draw.ellipse([138, 100, 168, 130], fill=WHITE, outline=INK, width=4)
        b_draw.ellipse([98, 108, 114, 124], fill=INK)
        b_draw.ellipse([142, 108, 158, 124], fill=INK)
        b_draw.ellipse([102, 110, 106, 114], fill=WHITE)
        b_draw.ellipse([146, 110, 150, 114], fill=WHITE)

        # Eyebrows
        b_draw.line([(86, 100), (103, 90), (120, 102)], fill=INK, width=4)
        b_draw.line([(136, 102), (153, 90), (170, 100)], fill=INK, width=4)

        body_x = 32
        body_y = 100 + y_bob
        im.paste(body, (body_x, body_y), body)

        gun_base_y = 50 + y_bob
        sg_w = 265
        sg_h = int(sg_w * (raw_shotgun.height / raw_shotgun.width))
        sg_scaled = raw_shotgun.resize((sg_w, sg_h), Image.Resampling.LANCZOS)
        sg_rot = sg_scaled.rotate(gun_tilt, resample=Image.Resampling.BICUBIC, expand=True)

        # Slender cartoon arms hoisting shotgun
        draw.line([(70, body_y + 140), (90, gun_base_y + 35)], fill=INK, width=14)
        draw.line([(70, body_y + 140), (90, gun_base_y + 35)], fill=skin_yellow, width=8)

        draw.line([(240, body_y + 140), (210, gun_base_y + 35)], fill=INK, width=14)
        draw.line([(240, body_y + 140), (210, gun_base_y + 35)], fill=skin_yellow, width=8)

        im.paste(sg_rot, (28, gun_base_y - 20), sg_rot)

        draw_glove_fingers(draw, 85, gun_base_y + 22, 22, 13, skin_yellow)
        draw_glove_fingers(draw, 198, gun_base_y + 20, 22, 13, skin_yellow)

        if f_idx in [1, 2]:
            draw_star(draw, 275, gun_base_y - 8, 12, 4, (254, 240, 138, 255))
            draw_star(draw, 150, gun_base_y + 10, 8, 3, (254, 240, 138, 255))

        frames.append(im)
    return frames

# ── 4. COLA TRIUMPH ANIMATION ────────────────────────────────────────────────
def generate_cola_frames():
    base_src = Image.open(os.path.join(OUT_DIR, 'l5_cola_rush_01.png')).convert('RGBA')
    cola_brown = (69, 26, 3, 255)
    cola_label_red = (220, 38, 38, 255)

    frames = []
    for f_idx in range(4):
        im = Image.new('RGBA', (CANVAS_W, CANVAS_H), (0, 0, 0, 0))
        draw = ImageDraw.Draw(im)

        y_bob = [-2, -14, -18, -6][f_idx]
        gun_tilt = [-6, -12, -15, -8][f_idx]

        body = base_src.copy()
        b_draw = ImageDraw.Draw(body)

        # Cover old mouth on label with red label color
        b_draw.ellipse([95, 125, 165, 155], fill=cola_label_red)

        # Cunning villain grin on bottle label
        m_w = 40
        m_h = [12, 18, 16, 14][f_idx]
        b_draw.chord([108, 130, 108 + m_w, 130 + m_h], start=0, end=180, fill=MOUTH_DARK, outline=INK, width=4)
        b_draw.polygon([(115, 130), (121, 135), (127, 130)], fill=TEETH_COL, outline=INK)
        b_draw.polygon([(135, 130), (141, 135), (147, 130)], fill=TEETH_COL, outline=INK)

        # Expressive eyes
        b_draw.ellipse([88, 102, 116, 128], fill=WHITE, outline=INK, width=4)
        b_draw.ellipse([140, 102, 168, 128], fill=WHITE, outline=INK, width=4)
        b_draw.ellipse([98, 108, 112, 122], fill=INK)
        b_draw.ellipse([144, 108, 158, 122], fill=INK)
        b_draw.ellipse([102, 110, 106, 114], fill=WHITE)
        b_draw.ellipse([148, 110, 152, 114], fill=WHITE)

        # Eyebrows
        b_draw.line([(86, 102), (102, 94), (118, 104)], fill=INK, width=4)
        b_draw.line([(138, 104), (154, 94), (170, 102)], fill=INK, width=4)

        # Extra fizzy foam bubbles bursting on top in victory!
        foam_y = 12 if f_idx in [1, 2] else 18
        b_draw.ellipse([110, foam_y - 10, 128, foam_y + 8], fill=WHITE, outline=INK, width=3)
        b_draw.ellipse([132, foam_y - 14, 154, foam_y + 6], fill=WHITE, outline=INK, width=3)
        b_draw.ellipse([98, foam_y - 4, 114, foam_y + 12], fill=WHITE, outline=INK, width=2)

        body_x = 32
        body_y = 105 + y_bob
        im.paste(body, (body_x, body_y), body)

        gun_base_y = 48 + y_bob
        sg_w = 265
        sg_h = int(sg_w * (raw_shotgun.height / raw_shotgun.width))
        sg_scaled = raw_shotgun.resize((sg_w, sg_h), Image.Resampling.LANCZOS)
        sg_rot = sg_scaled.rotate(gun_tilt, resample=Image.Resampling.BICUBIC, expand=True)

        # Fizzy splash arms holding shotgun above the cap!
        draw.line([(85, body_y + 115), (100, gun_base_y + 35)], fill=INK, width=16)
        draw.line([(85, body_y + 115), (100, gun_base_y + 35)], fill=cola_brown, width=10)

        draw.line([(225, body_y + 115), (200, gun_base_y + 35)], fill=INK, width=16)
        draw.line([(225, body_y + 115), (200, gun_base_y + 35)], fill=cola_brown, width=10)

        im.paste(sg_rot, (26, gun_base_y - 22), sg_rot)

        draw_glove_fingers(draw, 95, gun_base_y + 22, 22, 14, cola_brown)
        draw_glove_fingers(draw, 190, gun_base_y + 18, 22, 14, cola_brown)

        if f_idx in [1, 2]:
            draw_star(draw, 275, gun_base_y - 8, 12, 4, (254, 240, 138, 255))
            draw_star(draw, 135, gun_base_y + 5, 8, 3, (254, 240, 138, 255))

        frames.append(im)
    return frames

def main():
    generators = {
        'burger': generate_burger_frames,
        'pizza': generate_pizza_frames,
        'fries': generate_fries_frames,
        'cola': generate_cola_frames
    }

    all_frames = {}
    for name, gen in generators.items():
        frames = gen()
        all_frames[name] = frames
        for idx, f in enumerate(frames, 1):
            fn = f'l5_defeat_triumph_{name}_{idx:02d}.png'
            dest = os.path.join(OUT_DIR, fn)
            f.save(dest)
            print(f'[Triumph Frame OK] {fn}')

        # Also overwrite the single static image with frame 01 (or best triumph frame)
        f01 = os.path.join(OUT_DIR, f'l5_defeat_triumph_{name}.png')
        frames[0].save(f01)
        print(f'[Static Fallback OK] l5_defeat_triumph_{name}.png')

    # Create 4x4 Contact Sheet Preview
    sheet = Image.new('RGBA', (CANVAS_W * 4, CANVAS_H * 4), (28, 31, 42, 255))
    row = 0
    for name in ['burger', 'pizza', 'fries', 'cola']:
        frames = all_frames[name]
        for col in range(4):
            sheet.paste(frames[col], (col * CANVAS_W, row * CANVAS_H), frames[col])
        row += 1

    preview_path = os.path.join(BRAIN_DIR, 'defeat_animations_contact_sheet.png')
    sheet.save(preview_path)
    print(f'[Contact Sheet OK] {preview_path}')

if __name__ == '__main__':
    main()
