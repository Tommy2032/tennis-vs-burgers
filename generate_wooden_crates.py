import os
import math
import random
from PIL import Image, ImageDraw

def hex_to_rgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))

def generate_wood_texture(width, height, base_color, variation=0.08):
    if width <= 0 or height <= 0:
        return Image.new("RGBA", (1, 1), base_color + (255,))
    img = Image.new("RGBA", (width, height), base_color + (255,))
    pixels = img.load()
    
    r_base, g_base, b_base = base_color
    
    offsets = [random.random() * 100 for _ in range(3)]
    freqs = [0.03, 0.1, 0.3]
    amps = [1.0, 0.4, 0.15]
    
    knots = []
    for _ in range(random.randint(1, 3)):
        kx = random.randint(10, max(11, width - 10))
        ky = random.randint(10, max(11, height - 10))
        kr = random.randint(3, 8)
        knots.append((kx, ky, kr))
        
    for y in range(height):
        for x in range(width):
            noise_val = 0
            dy = y
            for kx, ky, kr in knots:
                dist = math.hypot(x - kx, y - ky)
                if dist < kr * 2.5:
                    influence = math.exp(-dist*dist / (kr*kr*1.5))
                    dy += influence * kr * 2.5 * math.sin(math.atan2(y - ky, x - kx))
            
            for i in range(len(offsets)):
                noise_val += math.sin((dy + x*0.05) * freqs[i] + offsets[i]) * amps[i]
                
            noise_val = noise_val / sum(amps)
            noise_val += (random.random() - 0.5) * 0.15
            
            lum_factor = 1.0 + noise_val * variation
            
            knot_darken = 1.0
            for kx, ky, kr in knots:
                dist = math.hypot(x - kx, y - ky)
                if dist < kr:
                    knot_darken = min(knot_darken, 0.6 + 0.4*(dist/kr))
            
            lum_factor *= knot_darken
            
            pr = min(255, max(0, int(r_base * lum_factor)))
            pg = min(255, max(0, int(g_base * lum_factor)))
            pb = min(255, max(0, int(b_base * lum_factor)))
            
            pixels[x, y] = (pr, pg, pb, 255)
            
    return img

def render_large_rivet(draw, cx, cy, r=4.5, golden=False):
    shadow_col = (15, 12, 10, 200)
    rim_col = (40, 38, 35, 255)
    if golden:
        base_col = (210, 170, 60, 255)
        gleam_col = (255, 230, 150, 255)
    else:
        base_col = (160, 155, 150, 255)
        gleam_col = (240, 240, 235, 255)
        
    # Cast shadow
    draw.ellipse([cx - r + 1, cy - r + 2, cx + r + 2, cy + r + 4], fill=shadow_col)
    # Rim
    draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=rim_col)
    # Base
    draw.ellipse([cx - r + 1, cy - r + 1, cx + r - 1, cy + r - 1], fill=base_col)
    # Radial highlight top-left
    draw.ellipse([cx - r + 2, cy - r + 2, cx, cy], fill=gleam_col)

def draw_planks(img, rect, orientation, plank_count, color, shadow_col, highlight_col, is_diagonal=False):
    x1, y1, x2, y2 = rect
    width = x2 - x1
    height = y2 - y1
    if width <= 0 or height <= 0:
        return
        
    tex = generate_wood_texture(width, height, color, variation=0.1)
    
    if is_diagonal:
        # Create a mask for the diagonal
        mask = Image.new("L", (width, height), 0)
        mdraw = ImageDraw.Draw(mask)
        poly = [(0, height), (width//2, height), (width, 0), (width//2, 0)]
        mdraw.polygon(poly, fill=255)
        img.paste(tex, (x1, y1), mask)
    else:
        img.alpha_composite(tex, dest=(x1, y1))
        
    draw = ImageDraw.Draw(img)
    if not is_diagonal:
        if orientation == 'H' and plank_count > 1:
            ph = height / float(plank_count)
            for i in range(1, plank_count):
                py = int(y1 + i * ph)
                draw.line([(x1, py-1), (x2, py-1)], fill=shadow_col, width=2)
                draw.line([(x1, py+1), (x2, py+1)], fill=highlight_col, width=1)
        elif orientation == 'V' and plank_count > 1:
            pw = width / float(plank_count)
            for i in range(1, plank_count):
                px = int(x1 + i * pw)
                draw.line([(px-1, y1), (px-1, y2)], fill=shadow_col, width=2)
                draw.line([(px+1, y1), (px+1, y2)], fill=highlight_col, width=1)

def create_stylized_crate(theme_name, base_hex, lid_hex, type_idx, out_dir):
    width, height = 256, 256
    
    front_r, front_g, front_b = hex_to_rgb(base_hex)
    top_r, top_g, top_b = hex_to_rgb(lid_hex)
    
    top_col = (top_r, top_g, top_b)
    front_col = (front_r, front_g, front_b)
    
    shadow_col = (int(front_r * 0.5), int(front_g * 0.5), int(front_b * 0.5), 255)
    deep_shadow_col = (int(front_r * 0.3), int(front_g * 0.3), int(front_b * 0.3), 255)
    
    highlight_col = (255, 255, 255, 140)
    rim_highlight = (255, 255, 255, 200)

    img = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    pad_x = 12
    lid_y1 = 16
    lid_y2 = 70
    front_y1 = lid_y2
    front_y2 = 236
    x1 = pad_x
    x2 = width - pad_x
    
    # 1. Bottom AO Shadow
    draw.ellipse([x1 - 8, front_y2 - 12, x2 + 8, front_y2 + 16], fill=(0, 0, 0, 100))
    
    # 2. Top Lid Planks (Horizontal, bright)
    draw_planks(img, (x1, lid_y1, x2, lid_y2), 'H', 3, top_col, deep_shadow_col, rim_highlight)
    # Top Lid Bevels
    draw.line([(x1, lid_y1), (x2, lid_y1)], fill=rim_highlight, width=4)
    draw.line([(x1, lid_y1), (x1, lid_y2)], fill=rim_highlight, width=4)
    draw.line([(x2, lid_y1), (x2, lid_y2)], fill=shadow_col, width=4)
    
    # 3. Inner Recessed Front Face Planks
    frame_thick = 16
    inner_x1 = x1 + frame_thick
    inner_x2 = x2 - frame_thick
    inner_y1 = front_y1 + frame_thick
    inner_y2 = front_y2 - frame_thick
    
    draw_planks(img, (inner_x1, inner_y1, inner_x2, inner_y2), 'H', 4, front_col, deep_shadow_col, highlight_col)
    
    # Deep ambient occlusion cast by the top lid and upper frame onto recessed panel
    draw.rectangle([inner_x1, inner_y1, inner_x2, inner_y1 + 12], fill=deep_shadow_col)
    for i in range(8):
        alpha = int(150 * (1 - i/8.0))
        draw.line([(inner_x1, inner_y1 + 12 + i), (inner_x2, inner_y1 + 12 + i)], fill=deep_shadow_col[:3] + (alpha,))
        # side cast shadows
        draw.line([(inner_x1 + i, inner_y1), (inner_x1 + i, inner_y2)], fill=deep_shadow_col[:3] + (alpha,))
    
    # Outer frame
    draw_planks(img, (x1, front_y1, x1+frame_thick, front_y2), 'V', 1, front_col, deep_shadow_col, highlight_col)
    draw_planks(img, (x2-frame_thick, front_y1, x2, front_y2), 'V', 1, front_col, deep_shadow_col, highlight_col)
    draw_planks(img, (x1, front_y2-frame_thick, x2, front_y2), 'H', 1, front_col, deep_shadow_col, highlight_col)

    # 4. Archetype Specific Features
    if type_idx == 1:
        # Type 1: Heavy Bolt Cargo (L-Brackets)
        bracket_col = (45, 47, 50, 255)
        b_size = 44
        b_thick = 18
        def draw_bracket(bx, by, flip_x, flip_y):
            sign_x = -1 if flip_x else 1
            sign_y = -1 if flip_y else 1
            pts = [
                (bx, by),
                (bx + sign_x * b_size, by),
                (bx + sign_x * b_size, by + sign_y * b_thick),
                (bx + sign_x * b_thick, by + sign_y * b_thick),
                (bx + sign_x * b_thick, by + sign_y * b_size),
                (bx, by + sign_y * b_size)
            ]
            draw.polygon([(p[0]+4, p[1]+4) for p in pts], fill=(0,0,0,120)) # shadow
            draw.polygon(pts, fill=bracket_col)
            # Edge highlights
            draw.line([pts[0], pts[1]], fill=(120, 120, 125, 255), width=2)
            draw.line([pts[0], pts[5]], fill=(120, 120, 125, 255), width=2)
            
            render_large_rivet(draw, bx + sign_x * int(b_thick/2), by + sign_y * int(b_thick/2), r=6)

        draw_bracket(x1, front_y1, False, False)
        draw_bracket(x2, front_y1, True, False)
        draw_bracket(x1, front_y2, False, True)
        draw_bracket(x2, front_y2, True, True)

    elif type_idx == 2:
        # Type 2: Slotted Slat Box
        # Overwrite the front face with 3 thick horizontal planks
        plank_h = (front_y2 - front_y1) / 3.0
        for i in range(3):
            py1 = int(front_y1 + i * plank_h)
            py2 = int(front_y1 + (i+1) * plank_h)
            # Gap
            if i > 0:
                draw.rectangle([x1, py1-3, x2, py1+1], fill=deep_shadow_col)
            draw_planks(img, (x1, py1+2, x2, py2-2), 'H', 1, front_col, deep_shadow_col, highlight_col)
            
        draw_planks(img, (x1, front_y1, x1+16, front_y2), 'V', 1, front_col, deep_shadow_col, highlight_col)
        draw_planks(img, (x2-16, front_y1, x2, front_y2), 'V', 1, front_col, deep_shadow_col, highlight_col)

    elif type_idx == 3:
        # Type 3: Dual Metal Bands
        band_col = (50, 42, 38, 255)
        band_w = 28
        b1_x = x1 + 36
        b2_x = x2 - 36 - band_w
        
        for bx in [b1_x, b2_x]:
            draw.rectangle([bx+4, front_y1+4, bx+band_w+4, front_y2+4], fill=(0,0,0,100))
            draw.rectangle([bx, front_y1, bx + band_w, front_y2], fill=band_col)
            draw.line([(bx, front_y1), (bx, front_y2)], fill=(100, 90, 80, 255), width=2)
            
            for ry in [front_y1 + 16, front_y1 + (front_y2-front_y1)//2, front_y2 - 16]:
                render_large_rivet(draw, bx + int(band_w/2), ry, r=5, golden=True)

    elif type_idx == 4:
        # Type 4: Big Stencil Badge
        stencil_col = (40, 30, 25, 180)
        cx = inner_x1 + 40
        cy = inner_y1 + 40
        
        # Chevron
        draw.polygon([(cx-25, cy+15), (cx, cy-25), (cx+25, cy+15), (cx, cy-5)], fill=stencil_col)
        draw.polygon([(cx-25, cy+40), (cx, cy), (cx+25, cy+40), (cx, cy+20)], fill=stencil_col)

    elif type_idx == 5:
        # Type 5: Single Heavy Diagonal
        poly = [
            (inner_x1, inner_y2),
            (inner_x1 + 48, inner_y2),
            (inner_x2, inner_y1),
            (inner_x2 - 48, inner_y1)
        ]
        shadow_poly = [(px+4, py+8) for px, py in poly]
        draw.polygon(shadow_poly, fill=deep_shadow_col)
        
        # We need a textured diagonal plank
        diag_tex = generate_wood_texture(width, height, front_col, variation=0.1)
        mask = Image.new("L", (width, height), 0)
        mdraw = ImageDraw.Draw(mask)
        mdraw.polygon(poly, fill=255)
        img.paste(diag_tex, (0, 0), mask)
        
        draw.line([poly[0], poly[3]], fill=rim_highlight, width=3)
        draw.line([poly[1], poly[2]], fill=shadow_col, width=4)

    # 5. Bevel Edge / Rim between Lid and Front
    draw.line([(x1, front_y1), (x2, front_y1)], fill=rim_highlight, width=4)
    draw.line([(x1, front_y1), (x1, front_y2)], fill=rim_highlight, width=4)
    draw.line([(x2, front_y1), (x2, front_y2)], fill=shadow_col, width=4)
    draw.line([(x1, front_y2), (x2, front_y2)], fill=deep_shadow_col, width=6)

    filename = f"crate_{theme_name}_{type_idx}.png"
    filepath = os.path.join(out_dir, filename)
    os.makedirs(os.path.dirname(filepath), exist_ok=True)
    img.save(filepath)
    print(f"Generated tactile 2.5D crate: {filepath}")
    return filename

def generate_splinters(out_dir):
    os.makedirs(out_dir, exist_ok=True)
    splinters = [
        ("splinter_1.png", [(30, 4), (37, 8), (44, 42), (36, 60), (30, 58), (20, 26)]),
        ("splinter_2.png", [(8, 52), (18, 10), (56, 26), (46, 54)]),
        ("splinter_3.png", [(8, 18), (52, 10), (58, 42), (14, 52)]),
        ("splinter_4.png", [(12, 48), (28, 8), (52, 12), (38, 40), (26, 56)])
    ]
    for name, pts in splinters:
        img = Image.new("RGBA", (64, 64), (0, 0, 0, 0))
        # Add basic wood texture to splinters
        tex = generate_wood_texture(64, 64, (210, 180, 140), variation=0.15)
        mask = Image.new("L", (64, 64), 0)
        mdraw = ImageDraw.Draw(mask)
        mdraw.polygon(pts, fill=255)
        img.paste(tex, (0,0), mask)
        
        d = ImageDraw.Draw(img)
        d.line(pts + [pts[0]], fill=(255, 255, 255, 180), width=2)
        if name == "splinter_2.png":
            render_large_rivet(d, 28, 30, r=4)
            
        img.save(os.path.join(out_dir, name))

def main():
    obstacles_dir = r"c:\Users\MadKalmar\Scroll to Fit\assets\obstacles\crates"
    
    themes = [
        ("coral_red", "#E76F51", "#F4A261"),
        ("mint_green", "#2A9D8F", "#74C69D"),
        ("warm_amber", "#E9C46A", "#F4D35E"),
        ("electric_cyan", "#0077B6", "#90E0EF"),
        ("natural_pine", "#C68B59", "#E5B287"),
        ("industrial_slate", "#3D405B", "#E0E1DD")
    ]
    
    generated = []
    
    import shutil
    if os.path.exists(obstacles_dir):
        shutil.rmtree(obstacles_dir, ignore_errors=True)
    os.makedirs(obstacles_dir, exist_ok=True)
    
    for theme, b_hex, l_hex in themes:
        for t in range(1, 6):
            f = create_stylized_crate(theme, b_hex, l_hex, t, obstacles_dir)
            generated.append(f)
            
    generate_splinters(obstacles_dir)
    print(f"Generated {len(generated)} variants in {obstacles_dir}")

if __name__ == "__main__":
    main()
