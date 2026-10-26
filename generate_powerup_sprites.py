# generate_powerup_sprites.py
# Technical art asset generator for TennisVsBurgers
# Synthesizes clean vector-style pastel powerup icons:
# 1. assets/powerup_2x.png (Level 2 Bonus: "+2" DUO parallel balls in turquoise/mint)
# 2. assets/powerup_3x.png (Level 3 Bonus: "+3" TRIO fan-spread balls in golden flame amber)

import os
import math
from PIL import Image, ImageDraw

SIZE = 128

def create_powerup_2x(out_path='assets/powerup_2x.png'):
    img = Image.new('RGBA', (SIZE, SIZE), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    # Outer glow (Mint / Turquoise)
    for r in range(56, 46, -1):
        alpha = int(18 * (56 - r) / 10.0)
        d.ellipse([SIZE//2 - r, SIZE//2 - r, SIZE//2 + r, SIZE//2 + r], fill=(77, 182, 172, alpha))

    # Outer badge disk (Minty pastel turquoise)
    d.ellipse([SIZE//2 - 46, SIZE//2 - 46, SIZE//2 + 46, SIZE//2 + 46], fill=(77, 182, 172, 255), outline=(178, 223, 219, 255), width=3)
    # Inner rim
    d.ellipse([SIZE//2 - 41, SIZE//2 - 41, SIZE//2 + 41, SIZE//2 + 41], fill=(38, 166, 154, 255))
    # Core background (deep navy-teal)
    d.ellipse([SIZE//2 - 36, SIZE//2 - 36, SIZE//2 + 36, SIZE//2 + 36], fill=(24, 48, 64, 255), outline=(128, 203, 196, 220), width=2)

    def draw_ball(bx, by, radius):
        d.ellipse([bx - radius - 1, by - radius + 2, bx + radius + 1, by + radius + 4], fill=(12, 25, 35, 140))
        d.ellipse([bx - radius, by - radius, bx + radius, by + radius], fill=(225, 242, 60, 255), outline=(190, 210, 40, 255), width=1)
        d.arc([bx - radius + 1, by - radius + 1, bx + radius - 1, by + radius - 1], start=120, end=240, fill=(250, 255, 220, 230), width=1)
        d.arc([bx - radius + 1, by - radius + 1, bx + radius - 1, by + radius - 1], start=300, end=60, fill=(250, 255, 220, 230), width=1)

    # Two parallel tennis balls side by side
    draw_ball(SIZE//2 - 15, SIZE//2 + 4, 15)
    draw_ball(SIZE//2 + 15, SIZE//2 + 4, 15)

    # Top indicator '+2' pill banner
    px, py = SIZE//2, SIZE//2 - 20
    d.rounded_rectangle([px - 18, py - 9, px + 18, py + 9], radius=6, fill=(18, 36, 50, 240), outline=(128, 203, 196, 255), width=1)
    # '+'
    d.line([px - 10, py, px - 4, py], fill=(255, 255, 255, 255), width=2)
    d.line([px - 7, py - 3, px - 7, py + 3], fill=(255, 255, 255, 255), width=2)
    # '2'
    d.line([px + 1, py - 4, px + 7, py - 4], fill=(255, 255, 255, 255), width=2)
    d.line([px + 7, py - 4, px + 7, py - 1], fill=(255, 255, 255, 255), width=2)
    d.line([px + 7, py - 1, px + 1, py + 4], fill=(255, 255, 255, 255), width=2)
    d.line([px + 1, py + 4, px + 8, py + 4], fill=(255, 255, 255, 255), width=2)

    # Specular gloss arc
    d.arc([SIZE//2 - 43, SIZE//2 - 43, SIZE//2 + 43, SIZE//2 + 43], start=210, end=330, fill=(255, 255, 255, 180), width=3)
    
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    img.save(out_path, 'PNG')
    print('Saved', out_path)

def create_powerup_3x(out_path='assets/powerup_3x.png'):
    img = Image.new('RGBA', (SIZE, SIZE), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    # Outer glow (Golden amber / flame)
    for r in range(58, 46, -1):
        alpha = int(22 * (58 - r) / 12.0)
        d.ellipse([SIZE//2 - r, SIZE//2 - r, SIZE//2 + r, SIZE//2 + r], fill=(255, 180, 0, alpha))

    # Outer badge disk (Golden flame amber)
    d.ellipse([SIZE//2 - 46, SIZE//2 - 46, SIZE//2 + 46, SIZE//2 + 46], fill=(255, 193, 7, 255), outline=(255, 236, 179, 255), width=3)
    # Inner rim
    d.ellipse([SIZE//2 - 41, SIZE//2 - 41, SIZE//2 + 41, SIZE//2 + 41], fill=(255, 160, 0, 255))
    # Core background (deep twilight plum)
    d.ellipse([SIZE//2 - 36, SIZE//2 - 36, SIZE//2 + 36, SIZE//2 + 36], fill=(42, 28, 64, 255), outline=(255, 213, 79, 230), width=2)

    def draw_ball(bx, by, radius):
        d.ellipse([bx - radius - 1, by - radius + 2, bx + radius + 1, by + radius + 4], fill=(20, 15, 35, 140))
        d.ellipse([bx - radius, by - radius, bx + radius, by + radius], fill=(225, 242, 60, 255), outline=(190, 210, 40, 255), width=1)
        d.arc([bx - radius + 1, by - radius + 1, bx + radius - 1, by + radius - 1], start=120, end=240, fill=(250, 255, 220, 230), width=1)
        d.arc([bx - radius + 1, by - radius + 1, bx + radius - 1, by + radius - 1], start=300, end=60, fill=(250, 255, 220, 230), width=1)

    # Three tennis balls in a spread fan
    draw_ball(SIZE//2 - 18, SIZE//2 + 10, 13)
    draw_ball(SIZE//2 + 18, SIZE//2 + 10, 13)
    draw_ball(SIZE//2, SIZE//2 - 13, 15)

    # Top indicator '+3' pill banner
    px, py = SIZE//2, SIZE//2 + 23
    d.rounded_rectangle([px - 18, py - 8, px + 18, py + 8], radius=6, fill=(30, 18, 48, 240), outline=(255, 213, 79, 255), width=1)
    # '+'
    d.line([px - 10, py, px - 4, py], fill=(255, 255, 255, 255), width=2)
    d.line([px - 7, py - 3, px - 7, py + 3], fill=(255, 255, 255, 255), width=2)
    # '3'
    d.line([px + 1, py - 4, px + 7, py - 4], fill=(255, 255, 255, 255), width=2)
    d.line([px + 7, py - 4, px + 7, py - 1], fill=(255, 255, 255, 255), width=2)
    d.line([px + 2, py, px + 7, py], fill=(255, 255, 255, 255), width=2)
    d.line([px + 7, py, px + 7, py + 4], fill=(255, 255, 255, 255), width=2)
    d.line([px + 1, py + 4, px + 7, py + 4], fill=(255, 255, 255, 255), width=2)

    # Specular gloss arc
    d.arc([SIZE//2 - 43, SIZE//2 - 43, SIZE//2 + 43, SIZE//2 + 43], start=210, end=330, fill=(255, 255, 255, 180), width=3)
    
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    img.save(out_path, 'PNG')
    print('Saved', out_path)

if __name__ == '__main__':
    create_powerup_2x()
    create_powerup_3x()
