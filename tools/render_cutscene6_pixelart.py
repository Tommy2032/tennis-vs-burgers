#!/usr/bin/env python3
"""
tools/render_cutscene6_pixelart.py
Renders polished 16-bit pixel-art sprites for Cutscene 6 ("The Bakery Escape").
Updated with full-screen centered portrait framing:
- Ground baseline at y = -180 (centered in lower half of screen)
- Bakery facade: 660 x 840 px (covers center & right of screen)
- Door centered at x = -70, window at x = +115
- Street pavement and asphalt filling from y = -180 down to y = -660
- Characters (Bob, enemies) centered vertically around y = -90 (heads at y = 0, screen center)
- Sky and rooftops in upper half (y > +100)
"""

import os
from PIL import Image, ImageDraw

OUT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "assets", "cutscenes", "cutscene_bakery"))
os.makedirs(OUT_DIR, exist_ok=True)

SCALE = 3  # 3x nearest-neighbor scaling for authentic 16-bit arcade look

def create_sprite(w, h, draw_fn, scale=SCALE):
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    draw_fn(d, w, h)
    if scale > 1:
        img = img.resize((w * scale, h * scale), Image.Resampling.NEAREST)
    return img

def save_sprite(name, sprite):
    dest = os.path.join(OUT_DIR, f"{name}.png")
    sprite.save(dest, "PNG")
    print(f"Saved: {name}.png ({sprite.size[0]}x{sprite.size[1]})")

CLR = {
    # Outlines / ink
    "ink": (24, 28, 44, 255),
    "ink_soft": (40, 48, 70, 255),
    "white": (255, 255, 255, 255),
    "trans": (0, 0, 0, 0),

    # Fat Bob
    "bob_skin": (241, 195, 157, 255),
    "bob_skin_dark": (212, 155, 112, 255),
    "bob_skin_light": (255, 227, 198, 255),
    "bob_hair": (91, 58, 32, 255),
    "bob_hair_dark": (61, 38, 21, 255),
    "bob_band": (72, 166, 230, 255),
    "bob_band_dark": (38, 114, 168, 255),
    "bob_shirt": (245, 243, 236, 255),
    "bob_shirt_dark": (184, 178, 165, 255),
    "bob_shorts": (39, 75, 135, 255),
    "bob_shorts_dark": (23, 47, 87, 255),
    "bob_shorts_light": (60, 107, 181, 255),
    "bob_shoe": (250, 250, 250, 255),
    "bob_shoe_stripe": (39, 75, 135, 255),
    "bob_shoe_sole": (50, 50, 55, 255),

    # Burger Enemy
    "bun": (224, 140, 50, 255),
    "bun_dark": (168, 90, 28, 255),
    "bun_light": (245, 175, 80, 255),
    "sesame": (250, 240, 205, 255),
    "patty": (95, 48, 24, 255),
    "patty_dark": (65, 30, 14, 255),
    "cheese": (255, 204, 36, 255),
    "lettuce": (68, 179, 59, 255),
    "limb": (128, 64, 24, 255),
    "limb_dark": (85, 40, 15, 255),
    "enemy_red": (214, 48, 49, 255),

    # Pizza Enemy
    "pizza_crust": (217, 138, 59, 255),
    "pizza_crust_dark": (165, 95, 35, 255),
    "pizza_sauce": (192, 57, 43, 255),
    "pizza_cheese": (241, 196, 15, 255),
    "pepperoni": (169, 50, 38, 255),
    "pepperoni_dark": (120, 30, 22, 255),

    # Cola Bottle
    "cola_glass": (28, 38, 45, 255),
    "cola_glass_light": (60, 80, 95, 255),
    "cola_liquid": (59, 29, 17, 255),
    "cola_cap": (214, 48, 49, 255),
    "cola_cap_dark": (150, 30, 30, 255),
    "cola_label": (214, 48, 49, 255),
    "cola_white": (245, 245, 250, 255),
    "cola_eye": (241, 196, 15, 255),
    "cola_pupil": (20, 20, 25, 255),

    # Bakery Storefront
    "brick_base": (64, 36, 28, 255),
    "brick_dark": (44, 22, 18, 255),
    "brick_light": (92, 53, 42, 255),
    "mortar": (36, 26, 30, 255),
    "wood_door": (85, 45, 25, 255),
    "wood_dark": (50, 25, 14, 255),
    "wood_light": (120, 70, 40, 255),
    "iron_bolt": (140, 145, 155, 255),
    "iron_dark": (70, 75, 85, 255),
    "brass_handle": (220, 175, 50, 255),
    "brass_dark": (150, 110, 25, 255),
    "glass_intact": (90, 150, 180, 180),
    "glass_reflection": (180, 230, 255, 220),
    "frame_wood": (65, 35, 20, 255),

    # Bakery Sanctuary
    "amber_bg": (230, 126, 34, 255),
    "amber_glow": (255, 190, 59, 255),
    "amber_hot": (255, 235, 170, 255),
    "bread_crust": (139, 69, 19, 255),
    "bread_gold": (212, 136, 59, 255),

    # Night Urban Scenery
    "sky_dark": (11, 15, 25, 255),
    "sky_mid": (20, 29, 51, 255),
    "sky_light": (35, 48, 80, 255),
    "city_silh": (16, 23, 40, 255),
    "window_yellow": (255, 215, 75, 255),
    "street_pavement": (36, 40, 51, 255),
    "street_curb": (70, 77, 95, 255),
    "street_asphalt": (24, 27, 34, 255),

    # FX
    "shard_cyan": (128, 222, 234, 255),
    "shard_blue": (0, 151, 167, 255),
    "dust_puff": (140, 145, 160, 220),
    "dust_dark": (90, 95, 110, 200),
}

# ── 1. FAT BOB PIXEL ART ───────────────────────────────────────────────────────
def draw_bob_base(d, ox, oy, leg_l, leg_r, arm_l, arm_r, head_tilt=0, belly_squash=0, eye_mode="normal"):
    ink = CLR["ink"]
    skin = CLR["bob_skin"]
    skin_d = CLR["bob_skin_dark"]
    hair = CLR["bob_hair"]
    band = CLR["bob_band"]
    band_d = CLR["bob_band_dark"]
    shirt = CLR["bob_shirt"]
    shirt_d = CLR["bob_shirt_dark"]
    shorts = CLR["bob_shorts"]
    shorts_d = CLR["bob_shorts_dark"]
    shoe = CLR["bob_shoe"]
    shoe_s = CLR["bob_shoe_stripe"]
    shoe_b = CLR["bob_shoe_sole"]

    # Back leg
    lx, ly = ox + leg_l[0], oy + 42 + leg_l[1]
    d.rectangle([lx, ly, lx + 7, ly + 9], fill=shorts_d, outline=ink)
    d.rectangle([lx + 1, ly + 10, lx + 6, ly + 13], fill=skin_d)
    d.rectangle([lx - 1, ly + 14, lx + 8, ly + 17], fill=shoe, outline=ink)
    d.rectangle([lx + 2, ly + 14, lx + 5, ly + 15], fill=shoe_s)
    d.line([(lx - 1, ly + 17), (lx + 8, ly + 17)], fill=shoe_b)

    # Back arm
    ax, ay = ox + arm_l[0], oy + 22 + arm_l[1]
    d.rectangle([ax, ay, ax + 7, ay + 6], fill=shirt_d, outline=ink)
    d.rectangle([ax + 1, ay + 7, ax + 6, ay + 12], fill=skin_d, outline=ink)

    # Torso & Heavy Belly
    bx, by = ox + 14, oy + 20
    bs = belly_squash
    d.rectangle([bx + 4, by, bx + 22, by + 18 + bs], fill=shirt)
    d.rectangle([bx + 18, by + 5, bx + 26, by + 18 + bs], fill=shirt)
    d.rectangle([bx + 20, by + 8, bx + 27, by + 16 + bs], fill=shirt)
    d.rectangle([bx + 4, by + 17 + bs, bx + 26, by + 19 + bs], fill=shirt_d)
    d.line([(bx + 4, by), (bx + 22, by)], fill=ink)
    d.line([(bx + 22, by), (bx + 26, by + 5)], fill=ink)
    d.line([(bx + 27, by + 8), (bx + 27, by + 16 + bs)], fill=ink)
    d.line([(bx + 27, by + 16 + bs), (bx + 24, by + 19 + bs)], fill=ink)
    d.line([(bx + 4, by + 19 + bs), (bx + 24, by + 19 + bs)], fill=ink)
    d.line([(bx + 4, by), (bx + 4, by + 19 + bs)], fill=ink)

    # Athletic shorts
    sx, sy = bx + 4, by + 19 + bs
    d.rectangle([sx, sy, sx + 21, sy + 7], fill=shorts, outline=ink)
    d.line([(sx + 1, sy + 7), (sx + 20, sy + 7)], fill=shorts_d)
    d.line([(sx + 3, sy), (sx + 3, sy + 7)], fill=CLR["white"])

    # Front leg
    rx, ry = ox + leg_r[0], oy + 42 + leg_r[1]
    d.rectangle([rx, ry, rx + 7, ry + 10], fill=shorts, outline=ink)
    d.rectangle([rx + 1, ry + 11, rx + 6, ry + 14], fill=skin)
    d.rectangle([rx - 1, ry + 15, rx + 8, ry + 18], fill=shoe, outline=ink)
    d.rectangle([rx + 2, ry + 15, rx + 5, ry + 16], fill=shoe_s)
    d.line([(rx - 1, ry + 18), (rx + 8, ry + 18)], fill=shoe_b)

    # Head & Face
    hx, hy = ox + 18 + head_tilt, oy + 5
    d.rectangle([hx, hy, hx + 16, hy + 15], fill=hair, outline=ink)
    d.rectangle([hx + 4, hy + 5, hx + 18, hy + 17], fill=skin)
    d.rectangle([hx + 10, hy + 16, hx + 19, hy + 18], fill=skin)
    d.line([(hx + 6, hy + 18), (hx + 19, hy + 18)], fill=skin_d)
    d.rectangle([hx + 3, hy + 3, hx + 18, hy + 6], fill=band, outline=ink)
    d.line([(hx + 4, hy + 6), (hx + 17, hy + 6)], fill=band_d)

    if eye_mode == "normal":
        d.rectangle([hx + 12, hy + 8, hx + 14, hy + 11], fill=CLR["white"])
        d.point((hx + 14, hy + 10), fill=ink)
        d.line([(hx + 11, hy + 7), (hx + 15, hy + 8)], fill=ink)
        d.rectangle([hx + 14, hy + 14, hx + 17, hy + 16], fill=(180, 50, 50, 255), outline=ink)
    elif eye_mode == "shock":
        d.rectangle([hx + 11, hy + 7, hx + 16, hy + 12], fill=CLR["white"], outline=ink)
        d.point((hx + 14, hy + 9), fill=ink)
        d.rectangle([hx + 14, hy + 14, hx + 17, hy + 17], fill=(80, 20, 20, 255), outline=ink)
    elif eye_mode == "determined":
        d.line([(hx + 11, hy + 9), (hx + 15, hy + 10)], fill=ink)
        d.rectangle([hx + 13, hy + 14, hx + 18, hy + 16], fill=CLR["white"], outline=ink)

    # Front arm
    fx, fy = ox + arm_r[0], oy + 22 + arm_r[1]
    d.rectangle([fx, fy, fx + 8, fy + 7], fill=shirt, outline=ink)
    d.rectangle([fx + 1, fy + 8, fx + 7, fy + 14], fill=skin, outline=ink)
    d.rectangle([fx, fy + 14, fx + 8, fy + 17], fill=skin, outline=ink)

def render_bob_run(frame_idx):
    bounces = [0, -2, -3, -1, 0, 1]
    squashes = [1, 2, 0, -1, 1, 2]
    legs_l = [(12, -4), (18, 0), (22, 2), (18, 0), (12, -2), (8, -4)]
    legs_r = [(22, 2), (16, 0), (8, -4), (12, -4), (18, 0), (24, 2)]
    arms_l = [(8, 4), (12, 6), (16, 8), (20, 4), (14, 2), (8, 0)]
    arms_r = [(24, 4), (20, 2), (14, 0), (8, 4), (14, 6), (22, 8)]

    def draw(d, w, h):
        by = 2 + bounces[frame_idx]
        draw_bob_base(d, 4, by, legs_l[frame_idx], legs_r[frame_idx], arms_l[frame_idx], arms_r[frame_idx],
                      head_tilt=1, belly_squash=squashes[frame_idx], eye_mode="normal")
    return create_sprite(54, 64, draw)

def render_bob_skid():
    def draw(d, w, h):
        ink = CLR["ink"]
        skin = CLR["bob_skin"]
        shirt = CLR["bob_shirt"]
        shorts = CLR["bob_shorts"]
        shoe = CLR["bob_shoe"]
        band = CLR["bob_band"]
        d.rectangle([34, 52, 46, 59], fill=shoe, outline=ink)
        d.rectangle([24, 50, 36, 57], fill=shoe, outline=ink)
        d.line([(28, 50), (18, 38)], fill=shorts, width=6)
        d.line([(38, 52), (24, 38)], fill=shorts, width=6)
        d.rectangle([8, 18, 28, 38], fill=shirt, outline=ink)
        d.rectangle([16, 22, 30, 36], fill=shirt)
        d.rectangle([10, 4, 25, 18], fill=skin, outline=ink)
        d.rectangle([9, 2, 26, 6], fill=band, outline=ink)
        d.line([(18, 10), (23, 10)], fill=ink)
        d.rectangle([18, 13, 24, 16], fill=CLR["white"], outline=ink)
        d.line([(12, 22), (2, 14)], fill=shirt, width=6)
        d.line([(2, 14), (0, 8)], fill=skin, width=5)
        d.line([(20, 24), (32, 18)], fill=shirt, width=6)
        d.line([(32, 18), (38, 14)], fill=skin, width=5)
    return create_sprite(54, 64, draw)

def render_bob_tug(phase):
    def draw(d, w, h):
        ink = CLR["ink"]
        skin = CLR["bob_skin"]
        shirt = CLR["bob_shirt"]
        shorts = CLR["bob_shorts"]
        shoe = CLR["bob_shoe"]
        band = CLR["bob_band"]
        oy = 2 if phase == 1 else 0
        d.rectangle([12, 54, 22, 60], fill=shoe, outline=ink)
        d.rectangle([22, 53, 32, 59], fill=shoe, outline=ink)
        d.rectangle([14, 40, 21, 54], fill=shorts, outline=ink)
        d.rectangle([22, 39, 29, 53], fill=shorts, outline=ink)
        d.rectangle([10, 18 + oy, 28, 39 + oy], fill=shirt, outline=ink)
        d.rectangle([16, 22 + oy, 30, 36 + oy], fill=shirt)
        d.rectangle([12, 4 + oy, 27, 18 + oy], fill=skin, outline=ink)
        d.rectangle([11, 2 + oy, 28, 6 + oy], fill=band, outline=ink)
        d.rectangle([19, 13 + oy, 25, 17 + oy], fill=(160, 40, 40, 255), outline=ink)
        d.line([(24, 24 + oy), (42, 28 + oy)], fill=shirt, width=6)
        d.line([(42, 28 + oy), (46, 29 + oy)], fill=skin, width=6)
    return create_sprite(54, 64, draw)

def render_bob_shock():
    def draw(d, w, h):
        draw_bob_base(d, 4, 2, (14, 0), (22, 0), (6, -2), (24, -2), head_tilt=0, belly_squash=0, eye_mode="shock")
    return create_sprite(54, 64, draw)

def render_bob_windup():
    def draw(d, w, h):
        ink = CLR["ink"]
        skin = CLR["bob_skin"]
        shirt = CLR["bob_shirt"]
        shorts = CLR["bob_shorts"]
        shoe = CLR["bob_shoe"]
        band = CLR["bob_band"]
        d.rectangle([14, 52, 24, 59], fill=shoe, outline=ink)
        d.rectangle([26, 52, 36, 59], fill=shoe, outline=ink)
        d.rectangle([15, 38, 32, 52], fill=shorts, outline=ink)
        d.rectangle([12, 18, 32, 38], fill=shirt, outline=ink)
        d.rectangle([18, 22, 34, 36], fill=shirt)
        d.rectangle([16, 4, 30, 18], fill=skin, outline=ink)
        d.rectangle([15, 2, 31, 6], fill=band, outline=ink)
        d.line([(24, 9), (28, 9)], fill=ink)
        d.rectangle([22, 13, 27, 16], fill=CLR["white"], outline=ink)
        d.line([(28, 22), (36, 12)], fill=shirt, width=7)
        d.rectangle([34, 8, 42, 16], fill=skin, outline=ink)
    return create_sprite(54, 64, draw)

def render_bob_smash():
    def draw(d, w, h):
        ink = CLR["ink"]
        skin = CLR["bob_skin"]
        shirt = CLR["bob_shirt"]
        shorts = CLR["bob_shorts"]
        shoe = CLR["bob_shoe"]
        band = CLR["bob_band"]
        d.rectangle([6, 52, 16, 59], fill=shoe, outline=ink)
        d.rectangle([26, 53, 38, 60], fill=shoe, outline=ink)
        d.line([(10, 52), (20, 38)], fill=shorts, width=6)
        d.line([(32, 53), (26, 38)], fill=shorts, width=6)
        d.rectangle([16, 18, 38, 38], fill=shirt, outline=ink)
        d.rectangle([24, 22, 40, 36], fill=shirt)
        d.rectangle([22, 4, 36, 18], fill=skin, outline=ink)
        d.rectangle([21, 2, 37, 6], fill=band, outline=ink)
        d.rectangle([28, 12, 35, 16], fill=CLR["white"], outline=ink)
        d.line([(30, 22), (46, 22)], fill=shirt, width=8)
        d.rectangle([44, 18, 52, 26], fill=skin, outline=ink)
    return create_sprite(54, 64, draw)

def render_bob_jump_up():
    def draw(d, w, h):
        ink = CLR["ink"]
        skin = CLR["bob_skin"]
        shirt = CLR["bob_shirt"]
        shorts = CLR["bob_shorts"]
        shoe = CLR["bob_shoe"]
        band = CLR["bob_band"]
        d.rectangle([16, 34, 26, 44], fill=shorts, outline=ink)
        d.rectangle([26, 32, 36, 42], fill=shorts, outline=ink)
        d.rectangle([18, 44, 28, 51], fill=shoe, outline=ink)
        d.rectangle([28, 42, 38, 49], fill=shoe, outline=ink)
        d.rectangle([14, 14, 34, 34], fill=shirt, outline=ink)
        d.rectangle([20, 18, 36, 32], fill=shirt)
        d.rectangle([18, 2, 32, 15], fill=skin, outline=ink)
        d.rectangle([17, 0, 33, 4], fill=band, outline=ink)
        d.line([(28, 18), (44, 12)], fill=shirt, width=6)
        d.rectangle([42, 8, 48, 15], fill=skin, outline=ink)
    return create_sprite(54, 64, draw)

def render_bob_dive():
    def draw(d, w, h):
        ink = CLR["ink"]
        skin = CLR["bob_skin"]
        shirt = CLR["bob_shirt"]
        shorts = CLR["bob_shorts"]
        shoe = CLR["bob_shoe"]
        band = CLR["bob_band"]
        d.rectangle([4, 26, 16, 33], fill=shoe, outline=ink)
        d.rectangle([12, 24, 24, 34], fill=shorts, outline=ink)
        d.rectangle([20, 20, 42, 36], fill=shirt, outline=ink)
        d.rectangle([24, 26, 40, 39], fill=shirt)
        d.rectangle([38, 16, 49, 28], fill=skin, outline=ink)
        d.rectangle([37, 15, 48, 19], fill=band, outline=ink)
        d.line([(38, 24), (52, 22)], fill=shirt, width=6)
        d.rectangle([48, 18, 54, 24], fill=skin, outline=ink)
    return create_sprite(54, 64, draw)

def render_bob_legs():
    def draw(d, w, h):
        ink = CLR["ink"]
        shorts = CLR["bob_shorts"]
        shoe = CLR["bob_shoe"]
        shoe_s = CLR["bob_shoe_stripe"]
        skin = CLR["bob_skin"]
        d.rectangle([8, 22, 20, 29], fill=shoe, outline=ink)
        d.rectangle([12, 23, 16, 25], fill=shoe_s)
        d.rectangle([16, 20, 26, 28], fill=skin)
        d.rectangle([22, 16, 36, 32], fill=shorts, outline=ink)
        d.rectangle([14, 32, 26, 39], fill=shoe, outline=ink)
        d.rectangle([18, 33, 22, 35], fill=shoe_s)
        d.rectangle([22, 30, 32, 38], fill=skin)
        d.rectangle([28, 26, 42, 42], fill=shorts, outline=ink)
    return create_sprite(54, 64, draw)

def render_bob_interior():
    def draw(d, w, h):
        dark = (45, 25, 20, 255)
        warm_rim = CLR["amber_hot"]
        d.rectangle([14, 18, 34, 46], fill=dark)
        d.rectangle([20, 24, 38, 44], fill=dark)
        d.rectangle([16, 6, 30, 18], fill=dark)
        d.rectangle([12, 46, 20, 58], fill=dark)
        d.rectangle([24, 46, 32, 58], fill=dark)
        d.line([(24, 26), (16, 42)], fill=dark, width=5)
        d.line([(28, 26), (30, 42)], fill=dark, width=5)
        d.line([(14, 18), (14, 46)], fill=warm_rim, width=1)
        d.line([(16, 6), (16, 18)], fill=warm_rim, width=1)
    return create_sprite(54, 64, draw)

# ── 2. ANIMATED ENEMIES ────────────────────────────────────────────────────────
def render_pizza_run(frame):
    def draw(d, w, h):
        ink = CLR["ink"]
        crust = CLR["pizza_crust"]
        sauce = CLR["pizza_sauce"]
        cheese = CLR["pizza_cheese"]
        pep = CLR["pepperoni"]
        shoe = CLR["enemy_red"]
        if frame == 0:
            d.rectangle([8, 34, 16, 40], fill=shoe, outline=ink)
            d.rectangle([26, 30, 34, 36], fill=shoe, outline=ink)
            d.line([(12, 34), (16, 26)], fill=ink, width=3)
            d.line([(30, 30), (24, 26)], fill=ink, width=3)
        else:
            d.rectangle([24, 34, 32, 40], fill=shoe, outline=ink)
            d.rectangle([6, 30, 14, 36], fill=shoe, outline=ink)
            d.line([(28, 34), (24, 26)], fill=ink, width=3)
            d.line([(10, 30), (16, 26)], fill=ink, width=3)
        d.polygon([(20, 2), (4, 26), (36, 26)], fill=cheese, outline=ink)
        d.rectangle([3, 24, 37, 28], fill=crust, outline=ink)
        d.line([(8, 24), (8, 20)], fill=sauce, width=2)
        d.line([(18, 24), (18, 16)], fill=sauce, width=2)
        d.line([(28, 24), (28, 19)], fill=sauce, width=2)
        d.ellipse([14, 12, 22, 20], fill=pep, outline=ink)
        d.ellipse([8, 18, 13, 23], fill=pep)
        d.rectangle([13, 8, 17, 12], fill=CLR["white"], outline=ink)
        d.rectangle([23, 8, 27, 12], fill=CLR["white"], outline=ink)
        d.point((16, 10), fill=ink)
        d.point((26, 10), fill=ink)
        d.line([(12, 7), (18, 9)], fill=ink, width=2)
        d.line([(28, 7), (22, 9)], fill=ink, width=2)
        d.rectangle([16, 17, 24, 21], fill=(120, 20, 20, 255), outline=ink)
    return create_sprite(42, 42, draw)

def render_burger_run(frame):
    def draw(d, w, h):
        ink = CLR["ink"]
        bun = CLR["bun"]
        patty = CLR["patty"]
        cheese = CLR["cheese"]
        lettuce = CLR["lettuce"]
        shoe = CLR["enemy_red"]
        if frame == 0:
            d.rectangle([8, 30, 16, 36], fill=shoe, outline=ink)
            d.rectangle([24, 27, 32, 33], fill=shoe, outline=ink)
            d.line([(12, 30), (14, 24)], fill=ink, width=3)
            d.line([(28, 27), (26, 24)], fill=ink, width=3)
        else:
            d.rectangle([22, 30, 30, 36], fill=shoe, outline=ink)
            d.rectangle([6, 27, 14, 33], fill=shoe, outline=ink)
            d.line([(26, 30), (24, 24)], fill=ink, width=3)
            d.line([(10, 27), (14, 24)], fill=ink, width=3)
        d.chord([6, 4, 34, 22], start=180, end=0, fill=bun, outline=ink)
        d.line([(8, 13), (32, 13)], fill=bun)
        d.point((14, 8), fill=CLR["sesame"])
        d.point((20, 7), fill=CLR["sesame"])
        d.point((26, 9), fill=CLR["sesame"])
        d.rectangle([5, 13, 35, 16], fill=lettuce, outline=ink)
        d.rectangle([6, 16, 34, 20], fill=patty, outline=ink)
        d.polygon([(10, 19), (13, 23), (16, 19)], fill=cheese)
        d.polygon([(22, 19), (25, 23), (28, 19)], fill=cheese)
        d.rectangle([7, 20, 33, 25], fill=bun, outline=ink)
        d.rectangle([13, 7, 18, 12], fill=CLR["white"], outline=ink)
        d.rectangle([22, 7, 27, 12], fill=CLR["white"], outline=ink)
        d.point((17, 9), fill=ink)
        d.point((26, 9), fill=ink)
        d.line([(12, 6), (18, 8)], fill=ink, width=2)
        d.line([(28, 6), (22, 8)], fill=ink, width=2)
    return create_sprite(42, 40, draw)

def render_burger_splat():
    def draw(d, w, h):
        ink = CLR["ink"]
        bun = CLR["bun"]
        patty = CLR["patty"]
        sauce = CLR["enemy_red"]
        cheese = CLR["cheese"]
        d.ellipse([4, 12, 46, 30], fill=bun, outline=ink)
        d.rectangle([6, 18, 44, 24], fill=patty, outline=ink)
        d.ellipse([2, 16, 10, 24], fill=sauce)
        d.ellipse([40, 15, 48, 23], fill=sauce)
        d.ellipse([22, 28, 30, 36], fill=sauce)
        d.polygon([(12, 22), (18, 27), (24, 22)], fill=cheese)
        d.rectangle([14, 10, 20, 16], fill=CLR["white"], outline=ink)
        d.rectangle([28, 10, 34, 16], fill=CLR["white"], outline=ink)
        d.line([(15, 12), (19, 14)], fill=ink)
        d.line([(19, 12), (15, 14)], fill=ink)
        d.line([(29, 12), (33, 14)], fill=ink)
        d.line([(33, 12), (29, 14)], fill=ink)
    return create_sprite(52, 40, draw)

def render_cola_run(frame):
    def draw(d, w, h):
        ink = CLR["ink"]
        glass = CLR["cola_glass"]
        liquid = CLR["cola_liquid"]
        cap = CLR["cola_cap"]
        label = CLR["cola_label"]
        white = CLR["cola_white"]
        eye = CLR["cola_eye"]
        if frame == 0:
            d.line([(14, 38), (8, 52)], fill=ink, width=3)
            d.rectangle([4, 50, 10, 54], fill=cap, outline=ink)
            d.line([(22, 38), (30, 48)], fill=ink, width=3)
            d.rectangle([28, 46, 34, 50], fill=cap, outline=ink)
        else:
            d.line([(14, 38), (24, 52)], fill=ink, width=3)
            d.rectangle([22, 50, 28, 54], fill=cap, outline=ink)
            d.line([(22, 38), (10, 48)], fill=ink, width=3)
            d.rectangle([6, 46, 12, 50], fill=cap, outline=ink)
        d.rectangle([15, 2, 21, 6], fill=cap, outline=ink)
        d.rectangle([16, 6, 20, 12], fill=glass, outline=ink)
        d.rectangle([12, 12, 24, 38], fill=liquid, outline=ink)
        d.rectangle([12, 20, 24, 30], fill=label)
        d.line([(12, 25), (17, 23), (24, 26)], fill=white, width=2)
        d.rectangle([14, 14, 17, 18], fill=eye, outline=ink)
        d.rectangle([19, 14, 22, 18], fill=eye, outline=ink)
        d.point((16, 16), fill=ink)
        d.point((21, 16), fill=ink)
        if frame == 0:
            d.line([(12, 22), (4, 18)], fill=ink, width=2)
            d.line([(24, 22), (32, 26)], fill=ink, width=2)
        else:
            d.line([(12, 22), (4, 26)], fill=ink, width=2)
            d.line([(24, 22), (32, 18)], fill=ink, width=2)
    return create_sprite(38, 56, draw)

def render_cola_grab():
    def draw(d, w, h):
        ink = CLR["ink"]
        glass = CLR["cola_glass"]
        liquid = CLR["cola_liquid"]
        cap = CLR["cola_cap"]
        label = CLR["cola_label"]
        white = CLR["cola_white"]
        eye = CLR["cola_eye"]
        d.line([(12, 36), (4, 48)], fill=ink, width=3)
        d.rectangle([2, 46, 8, 50], fill=cap, outline=ink)
        d.line([(18, 36), (24, 46)], fill=ink, width=3)
        d.rectangle([22, 44, 28, 48], fill=cap, outline=ink)
        d.rectangle([16, 2, 22, 6], fill=cap, outline=ink)
        d.rectangle([17, 6, 21, 12], fill=glass, outline=ink)
        d.rectangle([12, 12, 26, 36], fill=liquid, outline=ink)
        d.rectangle([12, 18, 26, 28], fill=label)
        d.line([(12, 23), (18, 21), (26, 24)], fill=white, width=2)
        d.rectangle([15, 12, 19, 16], fill=eye, outline=ink)
        d.rectangle([21, 12, 25, 16], fill=eye, outline=ink)
        d.point((18, 14), fill=ink)
        d.point((24, 14), fill=ink)
        d.line([(24, 20), (48, 18)], fill=ink, width=3)
        d.line([(48, 18), (54, 16)], fill=ink, width=2)
        d.line([(48, 18), (54, 20)], fill=ink, width=2)
        d.line([(24, 24), (46, 24)], fill=ink, width=3)
        d.line([(46, 24), (52, 23)], fill=ink, width=2)
        d.line([(46, 24), (52, 26)], fill=ink, width=2)
        d.point((19, 0), fill=white)
        d.point((17, 1), fill=white)
        d.point((21, 1), fill=white)
    return create_sprite(58, 54, draw)

def render_cola_frustrated():
    def draw(d, w, h):
        ink = CLR["ink"]
        glass = CLR["cola_glass"]
        liquid = CLR["cola_liquid"]
        cap = CLR["cola_cap"]
        label = CLR["cola_label"]
        white = CLR["cola_white"]
        d.line([(14, 38), (8, 50)], fill=ink, width=3)
        d.rectangle([4, 48, 10, 52], fill=cap, outline=ink)
        d.line([(20, 38), (22, 50)], fill=ink, width=3)
        d.rectangle([18, 48, 24, 52], fill=cap, outline=ink)
        d.rectangle([14, 6, 20, 10], fill=cap, outline=ink)
        d.rectangle([15, 10, 19, 14], fill=glass, outline=ink)
        d.rectangle([11, 14, 23, 38], fill=liquid, outline=ink)
        d.rectangle([11, 20, 23, 30], fill=label)
        d.line([(13, 16), (17, 18), (13, 20)], fill=ink, width=2)
        d.line([(21, 16), (17, 18), (21, 20)], fill=ink, width=2)
        d.line([(11, 22), (4, 12)], fill=ink, width=2)
        d.rectangle([2, 10, 6, 14], fill=cap, outline=ink)
        d.line([(23, 22), (30, 12)], fill=ink, width=2)
        d.rectangle([28, 10, 32, 14], fill=cap, outline=ink)
        d.ellipse([11, 0, 23, 7], fill=white, outline=ink)
    return create_sprite(38, 56, draw)

# ── 3. FULL-SIZE STOREFRONT & ENVIRONMENT ─────────────────────────────────────
def render_bakery_facade():
    # Large 220w x 260h -> 660 x 780 px grand brick building facade
    def draw(d, w, h):
        ink = CLR["ink"]
        brick = CLR["brick_base"]
        brick_d = CLR["brick_dark"]
        brick_l = CLR["brick_light"]
        mortar = CLR["mortar"]

        # Solid weathered brick wall
        d.rectangle([0, 0, w, h], fill=brick)
        for y in range(0, h, 6):
            d.line([(0, y), (w, y)], fill=mortar, width=1)
            offset = 6 if (y // 6) % 2 == 1 else 0
            for x in range(offset, w, 12):
                d.line([(x, y), (x, y + 6)], fill=mortar, width=1)
                if (x + y) % 5 == 0:
                    d.point((x + 2, y + 1), fill=brick_l)
                elif (x + y) % 7 == 0:
                    d.point((x + 3, y + 4), fill=brick_d)

        # Upper stone cornice
        d.rectangle([0, 0, w, 20], fill=(55, 60, 75, 255), outline=ink)
        d.rectangle([0, 18, w, 24], fill=(35, 40, 50, 255))

        # Grand vintage wooden bakery sign: "BAKERY" in arcade gold
        sx, sy, sw, sh = 20, 30, w - 40, 30
        d.rectangle([sx, sy, sx + sw, sy + sh], fill=(60, 32, 18, 255), outline=ink)
        d.rectangle([sx + 3, sy + 3, sx + sw - 3, sy + sh - 3], outline=(180, 120, 50, 255))
        gold = (255, 215, 65, 255)

        # Draw "BAKERY" centered on the sign
        letters = [
            # ('B', dx)
            [('v', 0, 6, 18), ('l', 0, 6, 7), ('l', 0, 12, 7), ('l', 0, 18, 7), ('p', 7, 7, 7, 11), ('p', 7, 13, 7, 17)],
            # ('A', dx)
            [('l', 0, 18, 4, 6), ('l', 4, 6, 8, 18), ('l', 2, 13, 6, 13)],
            # ('K', dx)
            [('v', 0, 6, 18), ('l', 7, 6, 1, 12), ('l', 1, 12, 8, 18)],
            # ('E', dx)
            [('v', 0, 6, 18), ('l', 0, 6, 7), ('l', 0, 12, 6), ('l', 0, 18, 7)],
            # ('R', dx)
            [('v', 0, 6, 18), ('l', 0, 6, 7), ('l', 0, 12, 7), ('p', 7, 7, 7, 11), ('l', 2, 12, 8, 18)],
            # ('Y', dx)
            [('l', 0, 6, 4, 12), ('l', 8, 6, 4, 12), ('v', 4, 12, 18)],
        ]
        start_x = sx + (sw - 120) // 2
        cur_x = start_x
        for letter in letters:
            for seg in letter:
                st = seg[0]
                if st == 'v':
                    d.line([(cur_x + seg[1], sy + seg[2]), (cur_x + seg[1], sy + seg[3])], fill=gold, width=2)
                elif st == 'l':
                    if len(seg) == 4:
                        d.line([(cur_x + seg[1], sy + seg[2]), (cur_x + seg[1] + seg[3], sy + seg[2])], fill=gold, width=2)
                    else:
                        d.line([(cur_x + seg[1], sy + seg[2]), (cur_x + seg[3], sy + seg[4])], fill=gold, width=2)
                elif st == 'p':
                    d.line([(cur_x + seg[1], sy + seg[2]), (cur_x + seg[3], sy + seg[4])], fill=gold, width=2)
            cur_x += 20

        # Stone entrance step / sidewalk foundation at bottom
        d.rectangle([0, h - 22, w, h], fill=CLR["street_curb"], outline=ink)
        d.line([(0, h - 22), (w, h - 22)], fill=(100, 110, 130, 255))
    return create_sprite(220, 260, draw)

def render_bakery_door():
    # 44w x 84h -> 132 x 252 px
    def draw(d, w, h):
        ink = CLR["ink"]
        wood = CLR["wood_door"]
        wood_d = CLR["wood_dark"]
        wood_l = CLR["wood_light"]
        bolt = CLR["iron_bolt"]
        handle = CLR["brass_handle"]

        d.rectangle([0, 0, w, h], fill=(45, 24, 15, 255), outline=ink)
        d.rectangle([3, 3, w - 4, h - 1], fill=wood)

        panels = [
            (6, 6, w - 7, 24),
            (6, 28, w - 7, 46),
            (6, 50, w - 7, 68),
            (6, 72, w - 7, 82),
        ]
        for px1, py1, px2, py2 in panels:
            d.rectangle([px1, py1, px2, py2], fill=wood_d, outline=ink)
            d.line([(px1 + 1, py1 + 1), (px2 - 1, py1 + 1)], fill=wood_l)
            d.line([(px1 + 1, py1 + 1), (px1 + 1, py2 - 1)], fill=wood_l)

        d.rectangle([1, 10, 8, 14], fill=bolt, outline=ink)
        d.rectangle([1, 60, 8, 64], fill=bolt, outline=ink)
        d.rectangle([w - 10, 40, w - 5, 46], fill=handle, outline=ink)
        d.rectangle([w - 12, 42, w - 6, 44], fill=CLR["brass_dark"])
        d.rectangle([w - 16, 32, w - 3, 37], fill=bolt, outline=ink)
        d.rectangle([w - 12, 33, w - 6, 36], fill=(180, 185, 195, 255))
        d.rectangle([w - 3, 31, w, 38], fill=(90, 95, 105, 255), outline=ink)
    return create_sprite(44, 84, draw)

def render_bolt_shaking():
    def draw(d, w, h):
        ink = CLR["ink"]
        bolt = CLR["iron_bolt"]
        d.rectangle([4, 2, 20, 10], fill=bolt, outline=ink)
        d.rectangle([8, 3, 16, 9], fill=(220, 225, 235, 255))
        d.line([(1, 1), (3, 3)], fill=CLR["white"])
        d.line([(21, 2), (23, 0)], fill=CLR["white"])
        d.line([(1, 11), (3, 9)], fill=CLR["white"])
    return create_sprite(24, 12, draw)

def render_bakery_window_intact():
    # 56w x 64h -> 168 x 192 px
    def draw(d, w, h):
        ink = CLR["ink"]
        frame = CLR["frame_wood"]
        amber_bg = CLR["amber_bg"]
        amber_glow = CLR["amber_glow"]
        bread = CLR["bread_gold"]
        bread_c = CLR["bread_crust"]

        d.rectangle([0, 0, w, h], fill=frame, outline=ink)
        d.rectangle([3, 3, w - 4, h - 4], fill=amber_bg)
        d.ellipse([10, -10, w + 10, h - 10], fill=amber_glow)

        d.line([(4, h - 16), (w - 5, h - 16)], fill=(100, 50, 25, 255), width=2)
        d.ellipse([8, h - 25, 22, h - 16], fill=bread, outline=bread_c)
        d.ellipse([24, h - 26, 38, h - 16], fill=bread, outline=bread_c)
        d.ellipse([40, h - 24, 50, h - 16], fill=bread, outline=bread_c)

        d.line([(4, h - 36), (w - 5, h - 36)], fill=(100, 50, 25, 255), width=2)
        d.line([(10, h - 37), (18, h - 50)], fill=bread, width=3)
        d.line([(20, h - 37), (28, h - 50)], fill=bread, width=3)
        d.line([(30, h - 37), (38, h - 50)], fill=bread, width=3)

        d.line([(w // 2, 3), (w // 2, h - 4)], fill=frame, width=2)
        d.line([(3, h // 2), (w - 4, h // 2)], fill=frame, width=2)

        glare = (200, 240, 255, 140)
        d.line([(6, 20), (22, 4)], fill=glare, width=2)
        d.line([(10, 30), (34, 6)], fill=glare, width=3)
        d.line([(w // 2 + 6, 28), (w // 2 + 24, 10)], fill=glare, width=2)
    return create_sprite(56, 64, draw)

def render_bakery_window_broken():
    # 56w x 64h -> 168 x 192 px
    def draw(d, w, h):
        ink = CLR["ink"]
        frame = CLR["frame_wood"]
        amber_bg = CLR["amber_bg"]
        amber_glow = CLR["amber_glow"]
        bread = CLR["bread_gold"]
        bread_c = CLR["bread_crust"]
        glass_shard = (160, 230, 255, 240)
        glass_edge = CLR["white"]

        d.rectangle([0, 0, w, h], fill=frame, outline=ink)
        d.rectangle([3, 3, w - 4, h - 4], fill=amber_bg)
        d.ellipse([5, -10, w + 15, h - 5], fill=amber_glow)

        d.line([(4, h - 16), (w - 5, h - 16)], fill=(100, 50, 25, 255), width=2)
        d.ellipse([8, h - 25, 22, h - 16], fill=bread, outline=bread_c)
        d.ellipse([24, h - 26, 38, h - 16], fill=bread, outline=bread_c)
        d.ellipse([40, h - 24, 50, h - 16], fill=bread, outline=bread_c)

        d.line([(w // 2, 3), (w // 2, 8)], fill=frame, width=2)
        d.line([(w // 2, h - 8), (w // 2, h - 4)], fill=frame, width=2)
        d.line([(3, h // 2), (8, h // 2)], fill=frame, width=2)
        d.line([(w - 8, h // 2), (w - 4, h // 2)], fill=frame, width=2)

        d.polygon([(3, 3), (12, 14), (20, 3)], fill=glass_shard, outline=ink)
        d.polygon([(26, 3), (34, 16), (42, 3)], fill=glass_shard, outline=ink)
        d.polygon([(46, 3), (51, 12), (53, 3)], fill=glass_shard, outline=ink)

        d.polygon([(3, h - 4), (12, h - 18), (20, h - 4)], fill=glass_shard, outline=ink)
        d.polygon([(28, h - 4), (36, h - 16), (44, h - 4)], fill=glass_shard, outline=ink)
        d.polygon([(48, h - 4), (52, h - 14), (53, h - 4)], fill=glass_shard, outline=ink)

        d.polygon([(3, 12), (14, 22), (3, 30)], fill=glass_shard, outline=ink)
        d.polygon([(3, 36), (16, 44), (3, 52)], fill=glass_shard, outline=ink)

        d.polygon([(w - 4, 14), (w - 16, 24), (w - 4, 32)], fill=glass_shard, outline=ink)
        d.polygon([(w - 4, 38), (w - 14, 46), (w - 4, 54)], fill=glass_shard, outline=ink)

        d.point((12, 14), fill=glass_edge)
        d.point((34, 16), fill=glass_edge)
        d.point((12, h - 18), fill=glass_edge)
        d.point((36, h - 16), fill=glass_edge)
    return create_sprite(56, 64, draw)

def render_street_lamp():
    # 36w x 120h -> 108 x 360 px
    def draw(d, w, h):
        ink = CLR["ink"]
        iron = (50, 55, 70, 255)
        iron_l = (80, 90, 110, 255)
        yellow = (255, 235, 130, 255)
        d.rectangle([14, 24, 18, h - 4], fill=iron, outline=ink)
        d.line([(15, 24), (15, h - 4)], fill=iron_l)
        d.rectangle([10, h - 8, 22, h], fill=iron, outline=ink)
        d.line([(16, 24), (16, 12), (24, 8)], fill=iron, width=3)
        d.rectangle([20, 8, 32, 22], fill=iron, outline=ink)
        d.rectangle([22, 11, 30, 19], fill=yellow)
        d.rectangle([24, 13, 28, 17], fill=CLR["white"])
        d.polygon([(18, 8), (26, 2), (34, 8)], fill=iron, outline=ink)
    return create_sprite(36, 120, draw)

def render_bg_skyline():
    # 320w x 160h -> 960 x 480 px
    def draw(d, w, h):
        sky1 = CLR["sky_dark"]
        sky2 = CLR["sky_mid"]
        silh = CLR["city_silh"]
        win_y = CLR["window_yellow"]

        for y in range(h):
            k = y / h
            r = int(sky1[0] + (sky2[0] - sky1[0]) * k)
            g = int(sky1[1] + (sky2[1] - sky1[1]) * k)
            b = int(sky1[2] + (sky2[2] - sky1[2]) * k)
            d.line([(0, y), (w, y)], fill=(r, g, b, 255))

        stars = [(15, 14), (55, 10), (95, 24), (145, 12), (190, 20), (240, 8), (280, 25), (110, 38), (170, 30)]
        for sx, sy in stars:
            d.point((sx, sy), fill=(220, 230, 255, 200))

        # Crescent moon
        d.ellipse([220, 16, 244, 40], fill=(240, 245, 255, 230))
        d.ellipse([225, 14, 249, 38], fill=sky1)

        buildings = [
            (0, 65, 45, h),
            (40, 48, 85, h),
            (80, 70, 130, h),
            (125, 40, 180, h),
            (175, 55, 225, h),
            (220, 45, 270, h),
            (265, 60, 320, h),
        ]
        for bx1, by1, bx2, by2 in buildings:
            d.rectangle([bx1, by1, bx2, by2], fill=silh)
            d.rectangle([bx1 + 5, by1 - 8, bx1 + 10, by1], fill=silh)
            for wy in range(by1 + 10, by2 - 12, 12):
                for wx in range(bx1 + 8, bx2 - 8, 10):
                    if (wx * 7 + wy * 13) % 4 == 0:
                        d.rectangle([wx, wy, wx + 4, wy + 6], fill=win_y)
    return create_sprite(320, 160, draw)

def render_street_ground():
    # 320w x 160h -> 960 x 480 px (fills downwards from curb)
    def draw(d, w, h):
        sidewalk = CLR["street_pavement"]
        curb = CLR["street_curb"]
        asphalt = CLR["street_asphalt"]

        # Sidewalk (top 35 px)
        d.rectangle([0, 0, w, 35], fill=sidewalk)
        for x in range(0, w, 32):
            d.line([(x, 0), (x, 35)], fill=(28, 32, 42, 255), width=1)
        d.line([(0, 18), (w, 18)], fill=(28, 32, 42, 255), width=1)

        # Curb stone
        d.rectangle([0, 35, w, 42], fill=curb)
        d.line([(0, 35), (w, 35)], fill=(100, 110, 130, 255))
        d.line([(0, 42), (w, 42)], fill=CLR["ink"])

        # Road asphalt (fills rest of height)
        d.rectangle([0, 43, w, h], fill=asphalt)
        # Yellow dashed road markings
        for x in range(12, w, 48):
            d.rectangle([x, 75, x + 28, 80], fill=(220, 180, 40, 220))
    return create_sprite(320, 160, draw)

# ── 4. PARTICLES & FX ─────────────────────────────────────────────────────────
def render_glass_shard(idx):
    def draw(d, w, h):
        cyan = CLR["shard_cyan"]
        white = CLR["white"]
        ink = CLR["ink"]
        if idx == 0:
            d.polygon([(2, 2), (18, 6), (10, 18)], fill=cyan, outline=ink)
            d.line([(2, 2), (18, 6)], fill=white)
        elif idx == 1:
            d.polygon([(8, 2), (18, 14), (2, 16)], fill=cyan, outline=ink)
            d.line([(8, 2), (18, 14)], fill=white)
        elif idx == 2:
            d.polygon([(2, 8), (16, 2), (14, 16), (4, 18)], fill=cyan, outline=ink)
            d.line([(2, 8), (16, 2)], fill=white)
        elif idx == 3:
            d.polygon([(10, 2), (18, 10), (12, 18), (2, 8)], fill=cyan, outline=ink)
            d.line([(10, 2), (18, 10)], fill=white)
    return create_sprite(20, 20, draw)

def render_dust_cloud(frame):
    def draw(d, w, h):
        dust = CLR["dust_puff"]
        dust_d = CLR["dust_dark"]
        ink = CLR["ink"]
        if frame == 0:
            d.ellipse([4, 6, 22, 20], fill=dust, outline=ink)
            d.ellipse([14, 2, 30, 16], fill=dust, outline=ink)
            d.ellipse([8, 12, 26, 22], fill=dust_d)
        else:
            d.ellipse([2, 4, 18, 18], fill=dust, outline=ink)
            d.ellipse([12, 8, 26, 20], fill=dust, outline=ink)
            d.ellipse([20, 2, 34, 14], fill=dust, outline=ink)
            d.ellipse([6, 10, 22, 20], fill=dust_d)
    return create_sprite(36, 24, draw)

def render_impact_star():
    def draw(d, w, h):
        white = CLR["white"]
        amber = CLR["amber_glow"]
        ink = CLR["ink"]
        cx, cy = w // 2, h // 2
        points = [
            (cx, 2), (cx + 6, cy - 6), (w - 2, cy), (cx + 6, cy + 6),
            (cx, h - 2), (cx - 6, cy + 6), (2, cy), (cx - 6, cy - 6)
        ]
        d.polygon(points, fill=amber, outline=ink)
        inner = [
            (cx, 6), (cx + 4, cy - 4), (w - 6, cy), (cx + 4, cy + 4),
            (cx, h - 6), (cx - 4, cy + 4), (6, cy), (cx - 4, cy - 4)
        ]
        d.polygon(inner, fill=white)
    return create_sprite(40, 40, draw)

def render_sweat_drop():
    def draw(d, w, h):
        cyan = CLR["shard_cyan"]
        white = CLR["white"]
        ink = CLR["ink"]
        d.polygon([(8, 1), (15, 12), (1, 12)], fill=cyan, outline=ink)
        d.ellipse([1, 8, 15, 18], fill=cyan, outline=ink)
        d.point((5, 10), fill=white)
    return create_sprite(16, 20, draw)

# ── MAIN PIPELINE ─────────────────────────────────────────────────────────────
def main():
    print("=== Rendering Cutscene 6 Centered 16-Bit Pixel-Art Assets ===")

    for i in range(6):
        save_sprite(f"c6_bob_run_{i}", render_bob_run(i))
    save_sprite("c6_bob_skid", render_bob_skid())
    save_sprite("c6_bob_tug_0", render_bob_tug(0))
    save_sprite("c6_bob_tug_1", render_bob_tug(1))
    save_sprite("c6_bob_shock", render_bob_shock())
    save_sprite("c6_bob_windup", render_bob_windup())
    save_sprite("c6_bob_smash", render_bob_smash())
    save_sprite("c6_bob_jump_up", render_bob_jump_up())
    save_sprite("c6_bob_dive", render_bob_dive())
    save_sprite("c6_bob_legs", render_bob_legs())
    save_sprite("c6_bob_interior", render_bob_interior())

    save_sprite("c6_pizza_run_0", render_pizza_run(0))
    save_sprite("c6_pizza_run_1", render_pizza_run(1))

    save_sprite("c6_burger_run_0", render_burger_run(0))
    save_sprite("c6_burger_run_1", render_burger_run(1))
    save_sprite("c6_burger_splat", render_burger_splat())

    save_sprite("c6_cola_run_0", render_cola_run(0))
    save_sprite("c6_cola_run_1", render_cola_run(1))
    save_sprite("c6_cola_grab", render_cola_grab())
    save_sprite("c6_cola_frustrated", render_cola_frustrated())

    save_sprite("c6_bakery_facade", render_bakery_facade())
    save_sprite("c6_bakery_door", render_bakery_door())
    save_sprite("c6_bolt_shaking", render_bolt_shaking())
    save_sprite("c6_window_intact", render_bakery_window_intact())
    save_sprite("c6_window_broken", render_bakery_window_broken())
    save_sprite("c6_street_lamp", render_street_lamp())
    save_sprite("c6_bg_skyline", render_bg_skyline())
    save_sprite("c6_street_ground", render_street_ground())

    for i in range(4):
        save_sprite(f"c6_shard_{i}", render_glass_shard(i))
    save_sprite("c6_dust_0", render_dust_cloud(0))
    save_sprite("c6_dust_1", render_dust_cloud(1))
    save_sprite("c6_impact_star", render_impact_star())
    save_sprite("c6_sweat", render_sweat_drop())

    print("=== All Cutscene 6 Pixel-Art Assets Rendered! ===")

if __name__ == "__main__":
    main()
