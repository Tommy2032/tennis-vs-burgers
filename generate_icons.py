import os
import math
from PIL import Image, ImageDraw

def create_icons():
    os.makedirs("assets/icons", exist_ok=True)
    scale = 4  # 4x supersampling for high quality antialiasing
    size = 256 * scale
    center = size / 2

    # 1. GEAR ICON
    img_gear = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img_gear)
    
    teeth = 8
    r_outer = 105 * scale
    r_teeth_base = 82 * scale
    r_hole = 36 * scale
    
    # Draw teeth
    for i in range(teeth):
        angle = (2 * math.pi / teeth) * i
        w_angle = 0.22  # angular width of tooth
        pts = [
            (center + r_teeth_base * math.cos(angle - w_angle * 1.3), center + r_teeth_base * math.sin(angle - w_angle * 1.3)),
            (center + r_outer * math.cos(angle - w_angle * 0.8), center + r_outer * math.sin(angle - w_angle * 0.8)),
            (center + r_outer * math.cos(angle + w_angle * 0.8), center + r_outer * math.sin(angle + w_angle * 0.8)),
            (center + r_teeth_base * math.cos(angle + w_angle * 1.3), center + r_teeth_base * math.sin(angle + w_angle * 1.3)),
        ]
        draw.polygon(pts, fill=(255, 255, 255, 255))
    
    # Outer body circle
    draw.ellipse([center - r_teeth_base, center - r_teeth_base, center + r_teeth_base, center + r_teeth_base], fill=(255, 255, 255, 255))
    # Center hole
    draw.ellipse([center - r_hole, center - r_hole, center + r_hole, center + r_hole], fill=(0, 0, 0, 0))
    
    img_gear = img_gear.resize((256, 256), Image.Resampling.LANCZOS)
    img_gear.save("assets/icons/icon_gear.png")

    # 2. MUSIC NOTE ICON
    img_music = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw_m = ImageDraw.Draw(img_music)
    
    # Note head 1 (left)
    head1_box = [60 * scale, 170 * scale, 115 * scale, 215 * scale]
    # Note head 2 (right)
    head2_box = [155 * scale, 140 * scale, 210 * scale, 185 * scale]
    
    draw_m.ellipse(head1_box, fill=(255, 255, 255, 255))
    draw_m.ellipse(head2_box, fill=(255, 255, 255, 255))
    
    stem_w = 16 * scale
    # Stem 1
    draw_m.rectangle([100 * scale, 65 * scale, 100 * scale + stem_w, 195 * scale], fill=(255, 255, 255, 255))
    # Stem 2
    draw_m.rectangle([195 * scale, 35 * scale, 195 * scale + stem_w, 165 * scale], fill=(255, 255, 255, 255))
    
    # Beam
    beam_pts = [
        (100 * scale, 65 * scale),
        (195 * scale + stem_w, 35 * scale),
        (195 * scale + stem_w, 65 * scale),
        (100 * scale, 95 * scale),
    ]
    draw_m.polygon(beam_pts, fill=(255, 255, 255, 255))
    
    img_music_256 = img_music.resize((256, 256), Image.Resampling.LANCZOS)
    img_music_256.save("assets/icons/icon_music.png")

    # 3. MUSIC NOTE OFF ICON (Crossed out)
    img_music_off = img_music.copy()
    draw_mo = ImageDraw.Draw(img_music_off)
    
    # Diagonal strike-through line
    # Top-left to bottom-right
    x1, y1 = 45 * scale, 45 * scale
    x2, y2 = 220 * scale, 220 * scale
    line_w = 18 * scale
    
    # First cut out a slight shadow / gap for clean contrast
    draw_mo.line([(x1, y1), (x2, y2)], fill=(0, 0, 0, 0), width=line_w + 12 * scale)
    # Re-draw the music elements that weren't cut
    # Combine original and cut, then draw bright red/white diagonal bar
    # Actually, pure white bar with subtle transparent gap looks incredibly professional
    draw_mo.line([(x1, y1), (x2, y2)], fill=(255, 255, 255, 255), width=line_w)
    
    img_music_off_256 = img_music_off.resize((256, 256), Image.Resampling.LANCZOS)
    img_music_off_256.save("assets/icons/icon_music_off.png")
    
    print("Generated: icon_gear.png, icon_music.png, icon_music_off.png")

if __name__ == "__main__":
    create_icons()
