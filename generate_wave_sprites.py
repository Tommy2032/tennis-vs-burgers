"""
generate_wave_sprites.py
Generates a 4-frame foam-ribbon flipbook (256x64 px per frame, stacked vertically → 256x256 atlas).
The ribbon is designed to sit along the sea/beach boundary at x≈43 px in world space.
"""
import os
import math
import random
from PIL import Image, ImageDraw, ImageFilter

FRAME_W = 256
FRAME_H = 64
FRAMES  = 4

def draw_foam_frame(frame_idx):
    img  = Image.new("RGBA", (FRAME_W, FRAME_H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    phase = (frame_idx / FRAMES) * math.pi * 2

    # Draw 3 overlapping sinusoidal foam ribbons per frame
    for layer in range(3):
        amp    = 6 - layer * 1.5
        freq   = 0.035 + layer * 0.012
        y_base = 28 + layer * 8
        alpha  = 210 - layer * 40
        color  = (255, 255, 255, alpha)

        pts = []
        for x in range(FRAME_W):
            y = int(y_base + amp * math.sin(x * freq + phase + layer))
            pts.append((x, y))

        # Thick anti-aliased line via widened ellipses
        for i in range(0, len(pts)-1, 2):
            x1, y1 = pts[i]
            x2, y2 = pts[i+1]
            draw.ellipse([x1-3, y1-3, x2+3, y2+3], fill=color)

        # Frothy highlights (pale cyan tint)
        froth_color = (200, 240, 255, alpha - 60)
        for i in range(0, len(pts)-1, 4):
            x, y = pts[i]
            draw.ellipse([x-2, y-2, x+2, y+2], fill=froth_color)

    # Soft blur to smooth pixelation
    img = img.filter(ImageFilter.GaussianBlur(1.2))
    return img


def main():
    out_dir = r"c:\Users\MadKalmar\Scroll to Fit\assets"
    os.makedirs(out_dir, exist_ok=True)

    # Pack all frames vertically into a single atlas image for Defold flipbook
    atlas = Image.new("RGBA", (FRAME_W, FRAME_H * FRAMES), (0, 0, 0, 0))
    for i in range(FRAMES):
        frame = draw_foam_frame(i)
        atlas.paste(frame, (0, i * FRAME_H), frame)

    # Also save individual frames for Defold animation entries
    for i in range(FRAMES):
        frame = draw_foam_frame(i)
        frame_path = os.path.join(out_dir, f"wave_foam_{i+1}.png")
        frame.save(frame_path)
        print(f"Saved frame: {frame_path}")

    atlas_path = os.path.join(out_dir, "wave_foam_atlas.png")
    atlas.save(atlas_path)
    print(f"Saved atlas:  {atlas_path}")


if __name__ == "__main__":
    main()
