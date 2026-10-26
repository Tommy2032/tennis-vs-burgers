"""
generate_city_buildings.py
Generates 4 high-readability 2.5D Top-Down / Isometric coastal building sprites (44x400 px).

Layout strictly conforms to the far-right building zone (94% to 100% of 720px width = 43.2px).
Anchor: X = 720 - (44 / 2) = 698.
Sprite bounds: X in [676, 720], ensuring zero bleed into the 88% playable roadway (X < 676.8).

Perspective Architecture:
- Bottom Section (20% height, 80px): South-Facing Wall (Торец). Faces camera directly.
  Contains doors, windows, decorative entrances, awnings, and contact shadow.
- Middle & Top Section (80% height, 320px): The Roof (Крыша). Viewed top-down.
  Contains gravel/tar seams, parapet with inner drop-shadow, AC chillers, solar panels,
  water towers, skylights, vents, and rooftop access doghouses.
- Left Edge (Facing Road): Western parapet trim, side canopy, and soft drop-shadow.
"""

import os
import math
import random
from PIL import Image, ImageDraw, ImageFilter

def hex_to_rgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))

def apply_left_drop_shadow(img, body_x=6, shadow_w=6):
    """Bakes a soft, natural drop-shadow extending 6px leftward over the curb."""
    w, h = img.size
    shadow = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    s_draw = ImageDraw.Draw(shadow)
    
    for x in range(shadow_w):
        t = (x / float(shadow_w)) ** 1.4
        alpha = int(140 * t)
        s_draw.line([(body_x - shadow_w + x, 4), (body_x - shadow_w + x, h)], fill=(0, 0, 0, alpha))
        
    for y in range(h - 12, h):
        t_y = (y - (h - 12)) / 12.0
        alpha_b = int(120 * (1.0 - t_y))
        s_draw.rectangle([body_x - shadow_w, y, body_x + 6, y + 1], fill=(0, 0, 0, int(alpha_b * 0.7)))

    shadow = shadow.filter(ImageFilter.GaussianBlur(radius=1.5))
    
    final = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    final.alpha_composite(shadow)
    final.alpha_composite(img)
    return final

def draw_parapet_roof_base(draw, x1, y1, x2, y2, roof_col, parapet_col, highlight_col, shadow_col):
    """Renders the top-down roof deck with 3D sunken parapet rims and tar joints."""
    # Flat gravel / tar roof deck
    draw.rectangle([x1, y1, x2, y2], fill=roof_col)
    
    # Tar expansion roll seams (horizontal lines every 48px)
    for y in range(y1 + 36, y2 - 20, 48):
        draw.line([(x1 + 2, y), (x2 - 2, y)], fill=shadow_col, width=1)
        draw.line([(x1 + 2, y + 1), (x2 - 2, y + 1)], fill=highlight_col, width=1)
        
    # Subtle gravel noise texture
    r, g, b = roof_col[:3]
    for _ in range(120):
        gx = random.randint(x1 + 3, x2 - 3)
        gy = random.randint(y1 + 3, y2 - 3)
        n = random.randint(-10, 10)
        draw.point((gx, gy), fill=(max(0,min(255,r+n)), max(0,min(255,g+n)), max(0,min(255,b+n)), 255))

    # Outer Parapet Trim (Rims)
    # North rim (top)
    draw.line([(x1, y1), (x2, y1)], fill=highlight_col, width=2)
    # West rim (left)
    draw.line([(x1, y1), (x1, y2)], fill=highlight_col, width=2)
    # East rim (right)
    draw.line([(x2 - 1, y1), (x2 - 1, y2)], fill=shadow_col, width=1)
    # South rim (bottom, above south wall)
    draw.line([(x1, y2), (x2, y2)], fill=parapet_col, width=3)
    draw.line([(x1, y2 - 1), (x2, y2 - 1)], fill=highlight_col, width=1)
    
    # Inner Sunken Parapet Shadows (Ambient occlusion inside roof deck)
    draw.rectangle([x1 + 2, y1 + 1, x2 - 1, y1 + 3], fill=(0, 0, 0, 55))
    draw.rectangle([x1 + 2, y1 + 1, x1 + 4, y2 - 1], fill=(0, 0, 0, 70))

def draw_ac_chiller(draw, x, y, w=24, h=20):
    """Draws a rooftop HVAC chiller unit with fan cowl and cast shadow."""
    draw.rectangle([x - 3, y + 3, x + w - 2, y + h + 3], fill=(0, 0, 0, 80))
    draw.rectangle([x, y, x + w, y + h], fill=(160, 168, 175, 255))
    draw.line([(x, y), (x + w, y)], fill=(230, 235, 240, 255), width=1)
    draw.line([(x, y), (x, y + h)], fill=(210, 218, 225, 255), width=1)
    draw.line([(x + w, y), (x + w, y + h)], fill=(110, 115, 120, 255), width=1)
    draw.line([(x, y + h), (x + w, y + h)], fill=(90, 95, 100, 255), width=1)
    
    cx = x + w // 2
    cy = y + h // 2
    cr = min(w, h) // 2 - 2
    draw.ellipse([cx - cr, cy - cr, cx + cr, cy + cr], fill=(60, 65, 70, 255))
    draw.ellipse([cx - cr + 1, cy - cr + 1, cx + cr - 1, cy + cr - 1], outline=(130, 138, 145, 255), width=1)
    draw.line([(cx - cr + 2, cy), (cx + cr - 2, cy)], fill=(95, 100, 105, 255), width=1)
    draw.line([(cx, cy - cr + 2), (cx, cy + cr - 2)], fill=(95, 100, 105, 255), width=1)

def draw_solar_panel_array(draw, x, y, w=26, h=44):
    """Draws an angled array of photovoltaic solar panels."""
    draw.rectangle([x - 2, y + 2, x + w - 1, y + h + 3], fill=(0, 0, 0, 75))
    draw.rectangle([x, y, x + w, y + h], fill=(170, 180, 190, 255))
    draw.rectangle([x + 2, y + 2, x + w - 2, y + h - 2], fill=(22, 44, 82, 255))
    
    cols = 2
    col_w = (w - 4) // cols
    for c in range(1, cols):
        draw.line([(x + 2 + c * col_w, y + 2), (x + 2 + c * col_w, y + h - 2)], fill=(120, 160, 220, 255), width=1)
    rows = 3
    row_h = (h - 4) // rows
    for r in range(1, rows):
        draw.line([(x + 2, y + 2 + r * row_h), (x + w - 2, y + 2 + r * row_h)], fill=(120, 160, 220, 255), width=1)
    draw.line([(x + 3, y + 3), (x + w - 5, y + 3)], fill=(180, 215, 255, 180), width=1)

def draw_skylight_atrium(draw, x, y, w=26, h=28, glowing=False):
    """Draws an architectural glass skylight atrium on the roof."""
    draw.rectangle([x - 2, y + 2, x + w - 1, y + h + 3], fill=(0, 0, 0, 70))
    draw.rectangle([x, y, x + w, y + h], fill=(80, 85, 95, 255))
    glass_col = (255, 225, 140, 240) if glowing else (68, 175, 210, 220)
    draw.rectangle([x + 2, y + 2, x + w - 2, y + h - 2], fill=glass_col)
    draw.line([(x + w // 2, y + 2), (x + w // 2, y + h - 2)], fill=(230, 240, 245, 255), width=1)
    draw.line([(x + 3, y + 4), (x + w // 2 - 1, y + 8)], fill=(255, 255, 255, 200), width=1)

def draw_water_tower(draw, x, y, r=11):
    """Draws a cylindrical wooden rooftop water tower with steel hoops."""
    cx, cy = x + r, y + r
    draw.ellipse([cx - r - 2, cy - r + 3, cx + r + 1, cy + r + 5], fill=(0, 0, 0, 85))
    draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(120, 80, 48, 255))
    draw.ellipse([cx - r + 2, cy - r + 2, cx + r - 2, cy + r - 2], fill=(165, 115, 75, 255))
    draw.ellipse([cx - r + 4, cy - r + 4, cx + r - 4, cy + r - 4], fill=(195, 145, 100, 255))
    draw.point((cx, cy), fill=(255, 220, 120, 255))
    draw.ellipse([cx - r + 1, cy - r + 1, cx + r - 1, cy + r - 1], outline=(60, 60, 65, 255), width=1)

def draw_roof_doghouse(draw, x, y, w=24, h=22):
    """Draws a rooftop stairwell access bulkhead doghouse."""
    draw.rectangle([x - 3, y + 3, x + w - 2, y + h + 4], fill=(0, 0, 0, 80))
    draw.rectangle([x, y, x + w, y + h], fill=(210, 215, 220, 255))
    draw.line([(x, y), (x + w, y)], fill=(255, 255, 255, 255), width=1)
    draw.rectangle([x + 3, y + h - 6, x + w - 3, y + h], fill=(60, 65, 75, 255))
    draw.point((x + w - 5, y + h - 3), fill=(255, 215, 0, 255))

def draw_vent_pipe(draw, x, y, r=3):
    """Draws a cylindrical ventilation pipe stack."""
    draw.ellipse([x - 2, y + 1, x + r*2 - 1, y + r*2 + 2], fill=(0, 0, 0, 75))
    draw.ellipse([x, y, x + r*2, y + r*2], fill=(170, 175, 185, 255))
    draw.ellipse([x + 1, y + 1, x + r*2 - 1, y + r*2 - 1], fill=(50, 55, 60, 255))

# ─────────────────────────────────────────────────────────────────────────────
# 1. BRICK BUILDING (Warm Red Brick South Wall, Grey Tar Roof)
# ─────────────────────────────────────────────────────────────────────────────
def generate_building_brick(w=44, h=400):
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    bx = 6
    roof_h = 320
    
    # ── 1. ROOF (0 to 320)
    draw_parapet_roof_base(draw, bx, 2, w, roof_h,
                           roof_col=(135, 140, 146, 255),
                           parapet_col=(100, 105, 112, 255),
                           highlight_col=(215, 220, 228, 255),
                           shadow_col=(70, 74, 80, 255))
                           
    draw_ac_chiller(draw, bx + 6, 28, 26, 20)
    draw_vent_pipe(draw, bx + 8, 75, r=3)
    draw_vent_pipe(draw, bx + 22, 75, r=3)
    draw_skylight_atrium(draw, bx + 5, 115, 28, 28, glowing=False)
    draw_roof_doghouse(draw, bx + 6, 185, 26, 22)
    draw_ac_chiller(draw, bx + 6, 245, 24, 18)
    draw_vent_pipe(draw, bx + 22, 285, r=3)

    # ── 2. SOUTH-FACING WALL (320 to 400)
    sy = roof_h
    draw.rectangle([bx, sy, w, h - 3], fill=(168, 68, 52, 255))
    
    for y in range(sy + 4, h - 4, 8):
        draw.line([(bx, y), (w, y)], fill=(130, 50, 38, 180), width=1)
        shift = 6 if ((y - sy) // 8) % 2 == 0 else 0
        for x in range(bx + shift, w, 12):
            draw.line([(x, y), (x, y + 8)], fill=(130, 50, 38, 180), width=1)
            
    draw.line([(bx, sy), (w, sy)], fill=(245, 235, 225, 255), width=2)
    draw.line([(bx, sy + 2), (w, sy + 2)], fill=(80, 30, 22, 255), width=2)
    
    # Center arched window with warm glow & planter
    wx = bx + 9
    draw.line([(wx, sy + 8), (wx + 20, sy + 8)], fill=(235, 225, 215, 255), width=2)
    draw.rectangle([wx, sy + 10, wx + 20, sy + 28], fill=(45, 35, 35, 255))
    draw.rectangle([wx + 2, sy + 12, wx + 18, sy + 26], fill=(255, 220, 130, 255))
    draw.line([(wx + 10, sy + 12), (wx + 10, sy + 26)], fill=(45, 35, 35, 255), width=1)
    draw.line([(wx + 2, sy + 19), (wx + 18, sy + 19)], fill=(45, 35, 35, 255), width=1)
    draw.rectangle([wx - 1, sy + 28, wx + 21, sy + 32], fill=(90, 50, 35, 255))
    for gx in range(wx, wx + 21, 3):
        draw.ellipse([gx, sy + 27, gx + 3, sy + 30], fill=(46, 139, 87, 255))
        if random.random() > 0.4:
            draw.point((gx + 1, sy + 28), fill=(255, 99, 132, 255))

    # Ground level wooden entrance door
    ent_x = bx + 10
    draw.rectangle([ent_x, sy + 42, ent_x + 18, h - 3], fill=(75, 40, 25, 255))
    draw.rectangle([ent_x + 2, sy + 44, ent_x + 16, h - 4], fill=(115, 62, 40, 255))
    draw.line([(ent_x + 9, sy + 44), (ent_x + 9, h - 4)], fill=(50, 25, 15, 255), width=1)
    draw.point((ent_x + 7, sy + 60), fill=(255, 215, 0, 255))
    draw.point((ent_x + 11, sy + 60), fill=(255, 215, 0, 255))
    
    draw.rectangle([bx, h - 3, w, h], fill=(30, 28, 32, 255))
    draw.line([(bx, sy), (bx, h)], fill=(225, 140, 120, 200), width=1)

    return apply_left_drop_shadow(img, bx)

# ─────────────────────────────────────────────────────────────────────────────
# 2. PASTEL CAFE (Mint/Teal Stucco South Wall, Solar Panels on Dark Roof)
# ─────────────────────────────────────────────────────────────────────────────
def generate_building_pastel(w=44, h=400):
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    bx = 6
    roof_h = 320
    
    # ── 1. ROOF (Dark Tar Membrane)
    draw_parapet_roof_base(draw, bx, 2, w, roof_h,
                           roof_col=(70, 74, 82, 255),
                           parapet_col=(50, 54, 60, 255),
                           highlight_col=(180, 185, 195, 255),
                           shadow_col=(35, 38, 44, 255))
                           
    draw_solar_panel_array(draw, bx + 6, 25, 26, 50)
    draw_vent_pipe(draw, bx + 10, 95, r=3)
    draw_vent_pipe(draw, bx + 22, 95, r=3)
    draw_ac_chiller(draw, bx + 6, 125, 26, 20)
    draw_skylight_atrium(draw, bx + 6, 180, 26, 26, glowing=True)
    draw_roof_doghouse(draw, bx + 6, 245, 24, 22)
    draw_vent_pipe(draw, bx + 22, 285, r=3)

    # ── 2. SOUTH-FACING WALL (Mint Stucco with Coral/Cream Awning)
    sy = roof_h
    draw.rectangle([bx, sy, w, h - 3], fill=(42, 157, 143, 255))
    
    draw.rectangle([bx, sy, bx + 3, h], fill=(240, 248, 245, 255))
    draw.rectangle([w - 3, sy, w, h], fill=(200, 220, 215, 255))
    
    draw.line([(bx, sy), (w, sy)], fill=(255, 255, 255, 255), width=2)
    draw.line([(bx, sy + 2), (w, sy + 2)], fill=(20, 80, 75, 255), width=2)
    
    # Upper window
    wx = bx + 10
    draw.rectangle([wx, sy + 8, wx + 18, sy + 24], fill=(240, 248, 245, 255))
    draw.rectangle([wx + 2, sy + 10, wx + 16, sy + 22], fill=(255, 235, 140, 255))
    draw.line([(wx + 9, sy + 10), (wx + 9, sy + 22)], fill=(30, 60, 60, 255), width=1)
        
    # Striped 3D Awning (Coral & Cream)
    awn_y = sy + 30
    awn_x = bx + 4
    awn_w = 30
    awn_d = 14
    stripe_w = 5
    for i in range(awn_w // stripe_w):
        sx1 = awn_x + i * stripe_w
        sx2 = sx1 + stripe_w
        col = (230, 57, 70, 255) if i % 2 == 0 else (255, 243, 176, 255)
        draw.rectangle([sx1, awn_y, sx2, awn_y + awn_d], fill=col)
    draw.line([(awn_x, awn_y + awn_d), (awn_x + awn_w, awn_y + awn_d)], fill=(255, 255, 255, 255), width=2)
    draw.rectangle([awn_x, awn_y + awn_d, awn_x + awn_w, awn_y + awn_d + 3], fill=(0, 0, 0, 85))
    
    # Ground bistro door
    draw.rectangle([bx + 8, awn_y + 16, bx + 28, h - 3], fill=(25, 45, 45, 255))
    draw.rectangle([bx + 10, awn_y + 18, bx + 26, h - 4], fill=(255, 240, 180, 240))
    draw.line([(bx + 18, awn_y + 18), (bx + 18, h - 4)], fill=(50, 60, 60, 255), width=1)
    
    draw.rectangle([bx, h - 3, w, h], fill=(25, 30, 35, 255))

    return apply_left_drop_shadow(img, bx)

# ─────────────────────────────────────────────────────────────────────────────
# 3. ART DECO HOTEL (Peach/Coral Wall, Sandstone Roof with Water Tower)
# ─────────────────────────────────────────────────────────────────────────────
def generate_building_deco(w=44, h=400):
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    bx = 6
    roof_h = 320
    
    # ── 1. ROOF (Sandstone Concrete with Water Tower)
    draw_parapet_roof_base(draw, bx, 2, w, roof_h,
                           roof_col=(215, 205, 190, 255),
                           parapet_col=(180, 168, 150, 255),
                           highlight_col=(255, 250, 240, 255),
                           shadow_col=(140, 130, 115, 255))
                           
    draw_water_tower(draw, bx + 8, 22, r=11)
    
    # Antenna mast
    draw.line([(bx + 26, 55), (bx + 26, 95)], fill=(90, 90, 95, 255), width=2)
    draw.line([(bx + 22, 65), (bx + 30, 65)], fill=(90, 90, 95, 255), width=1)
    draw.point((bx + 26, 53), fill=(255, 0, 0, 255))
    
    draw_skylight_atrium(draw, bx + 6, 120, 26, 24, glowing=False)
    draw_ac_chiller(draw, bx + 6, 175, 26, 20)
    draw_vent_pipe(draw, bx + 8, 225, r=3)
    draw_vent_pipe(draw, bx + 22, 225, r=3)
    draw_roof_doghouse(draw, bx + 6, 255, 26, 22)

    # ── 2. SOUTH-FACING WALL (Art Deco Coral with Gold Accents)
    sy = roof_h
    draw.rectangle([bx, sy, w, h - 3], fill=(244, 162, 97, 255))
    
    draw.line([(bx + 4, sy), (bx + 4, h)], fill=(255, 215, 175, 255), width=1)
    draw.line([(w - 4, sy), (w - 4, h)], fill=(200, 115, 60, 255), width=1)
    
    draw.line([(bx, sy), (w, sy)], fill=(255, 235, 185, 255), width=2)
    draw.line([(bx, sy + 2), (w, sy + 2)], fill=(160, 85, 45, 255), width=2)
    
    # Balcony window
    wx = bx + 10
    draw.rectangle([wx, sy + 8, wx + 18, sy + 24], fill=(255, 250, 245, 255))
    draw.rectangle([wx + 2, sy + 10, wx + 16, sy + 22], fill=(255, 220, 130, 255))
    draw.line([(wx - 1, sy + 22), (wx + 19, sy + 22)], fill=(40, 35, 45, 255), width=2)
    for bx_b in range(wx, wx + 19, 4):
        draw.line([(bx_b, sy + 18), (bx_b, sy + 22)], fill=(40, 35, 45, 255), width=1)

    # Grand Portico entrance
    port_y = sy + 34
    port_x = bx + 6
    port_w = 26
    draw.rectangle([port_x, port_y, port_x + port_w, port_y + 6], fill=(212, 163, 115, 255))
    draw.line([(port_x, port_y), (port_x + port_w, port_y)], fill=(255, 235, 175, 255), width=1)
    draw.rectangle([port_x + 1, port_y + 6, port_x + 4, h - 3], fill=(255, 215, 0, 255))
    draw.rectangle([port_x + port_w - 4, port_y + 6, port_x + port_w - 1, h - 3], fill=(255, 215, 0, 255))
    draw.rectangle([port_x + 5, port_y + 6, port_x + port_w - 5, h - 3], fill=(255, 240, 180, 230))
    draw.line([(port_x + port_w // 2, port_y + 6), (port_x + port_w // 2, h - 3)], fill=(80, 50, 30, 255), width=1)

    draw.rectangle([bx, h - 3, w, h], fill=(35, 30, 30, 255))

    return apply_left_drop_shadow(img, bx)

# ─────────────────────────────────────────────────────────────────────────────
# 4. MODERN SLATE (Charcoal Slate & Cedar South Wall, Industrial Roof)
# ─────────────────────────────────────────────────────────────────────────────
def generate_building_modern(w=44, h=400):
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    bx = 6
    roof_h = 320
    
    # ── 1. ROOF (Dark Slate Deck)
    draw_parapet_roof_base(draw, bx, 2, w, roof_h,
                           roof_col=(95, 100, 115, 255),
                           parapet_col=(60, 65, 78, 255),
                           highlight_col=(195, 205, 225, 255),
                           shadow_col=(40, 44, 52, 255))
                           
    draw_skylight_atrium(draw, bx + 5, 25, 28, 35, glowing=True)
    draw_ac_chiller(draw, bx + 6, 90, 26, 20)
    draw_solar_panel_array(draw, bx + 6, 135, 26, 40)
    draw_vent_pipe(draw, bx + 8, 205, r=3)
    draw_vent_pipe(draw, bx + 22, 205, r=3)
    draw_roof_doghouse(draw, bx + 6, 245, 26, 22)

    # ── 2. SOUTH-FACING WALL (Charcoal Slate & Warm Cedar)
    sy = roof_h
    draw.rectangle([bx, sy, w, h - 3], fill=(61, 64, 91, 255))
    
    cedar_x = bx + 22
    draw.rectangle([cedar_x, sy, w, h - 3], fill=(194, 118, 79, 255))
    for cx in range(cedar_x, w, 4):
        draw.line([(cx, sy), (cx, h - 3)], fill=(145, 80, 48, 255), width=1)
        
    draw.line([(bx, sy), (w, sy)], fill=(210, 220, 240, 255), width=2)
    draw.line([(bx, sy + 2), (w, sy + 2)], fill=(30, 32, 45, 255), width=2)
    
    # Tinted panoramic window
    draw.rectangle([bx + 4, sy + 8, bx + 18, sy + 30], fill=(25, 30, 45, 255))
    draw.rectangle([bx + 5, sy + 9, bx + 17, sy + 29], fill=(255, 235, 160, 230))
    
    # Modern black cantilever canopy
    can_y = sy + 36
    draw.rectangle([bx + 3, can_y, bx + 28, can_y + 4], fill=(20, 22, 28, 255))
    draw.line([(bx + 3, can_y), (bx + 28, can_y)], fill=(120, 125, 140, 255), width=1)
    
    # Ground floor glass entrance
    draw.rectangle([bx + 6, can_y + 4, bx + 26, h - 3], fill=(255, 240, 190, 220))
    draw.line([(bx + 16, can_y + 5), (bx + 16, h - 3)], fill=(230, 235, 245, 255), width=1)

    draw.rectangle([bx, h - 3, w, h], fill=(25, 25, 30, 255))

    return apply_left_drop_shadow(img, bx)

def main():
    out_dir = r"c:\Users\MadKalmar\Scroll to Fit\assets\buildings"
    os.makedirs(out_dir, exist_ok=True)
    
    generators = [
        ("building_brick.png", generate_building_brick),
        ("building_pastel.png", generate_building_pastel),
        ("building_deco.png", generate_building_deco),
        ("building_modern.png", generate_building_modern),
    ]
    
    for filename, gen_fn in generators:
        img = gen_fn()
        filepath = os.path.join(out_dir, filename)
        img.save(filepath, format="PNG")
        print(f"Generated: {filepath} ({img.width}x{img.height})")

if __name__ == "__main__":
    main()
