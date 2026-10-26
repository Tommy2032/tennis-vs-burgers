import os
import numpy as np
from PIL import Image

def remove_green_screen(img):
    """
    Tight chroma key: only removes the BRIGHT neon-green background (#00FF00).
    Lettuce/dark greens are preserved because they fail either the ratio test
    or the hard R<80, B<80 cap.
    
    Neon green:  G≈255, R≈0,  B≈0   → ratio_r≈255, ratio_b≈255  ← REMOVED
    JPEG fringe: G≈200, R≈40, B≈40  → ratio_r≈5,   ratio_b≈5    ← REMOVED
    Lettuce:     G≈150, R≈80, B≈60  → ratio_r≈1.8, ratio_b≈2.5  ← KEPT (ratio<3)
    """
    data = np.array(img, dtype=np.float32)
    r, g, b, a = data[:,:,0], data[:,:,1], data[:,:,2], data[:,:,3]

    # Ratios must be high AND both R and B must be low absolute values
    green_ratio_r = g / (r + 1.0)
    green_ratio_b = g / (b + 1.0)

    # Strict mask: requires ratio > 3.0 AND R < 80 AND B < 80 AND G > 120
    green_mask = (
        (green_ratio_r > 3.0) &
        (green_ratio_b > 3.0) &
        (r < 80) & (b < 80) & (g > 120)
    )

    # Soft alpha fadeout on edges
    greenness = np.clip(((green_ratio_r - 3.0) + (green_ratio_b - 3.0)) / 4.0, 0, 1)
    new_alpha = a * (1.0 - greenness)
    data[:,:,3] = np.where(green_mask, new_alpha, a)

    # Mild spill suppression only on fully-masked pixels (not edges)
    hard_mask = (r < 40) & (b < 40) & (g > 150)
    spill = np.maximum(r, b)
    data[:,:,1] = np.where(hard_mask, spill, g)

    return Image.fromarray(np.clip(data, 0, 255).astype(np.uint8), "RGBA")


def process():
    img_path = r"C:\Users\MadKalmar\.gemini\antigravity-ide\brain\7e86f913-93ea-4e57-8949-6886465472b7\burger_16_frames_spritesheet_1790939573017.jpg"
    out_dir  = r"c:\Users\MadKalmar\Scroll to Fit\assets"

    img = Image.open(img_path).convert("RGBA")
    img = remove_green_screen(img)

    width, height = img.size
    w4 = width // 4
    h4 = height // 4

    frame = 1
    for row in range(4):
        for col in range(4):
            left   = col * w4
            top    = row * h4
            right  = left + w4
            bottom = top  + h4

            cropped = img.crop((left, top, right, bottom))
            # Trim transparent border for clean sprite bounds
            bbox = cropped.getbbox()
            if bbox:
                cropped = cropped.crop(bbox)

            out_path = f"{out_dir}\\burger_anim_{frame}.png"
            cropped.save(out_path, "PNG")
            print(f"Saved {out_path}")
            frame += 1


if __name__ == "__main__":
    process()
