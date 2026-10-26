"""
generate_foam.py
Generates a seamless 128x1280px vertical foam texture for the shoreline.
Left side is transparent, right edge has organic jagged white/cyan sea foam.
Top and bottom match perfectly for seamless vertical tiling.
"""

import math
import random
from PIL import Image, ImageDraw, ImageFilter

FOAM_W   = 128
FOAM_H   = 1280
OUT_PATH = "assets/wave_foam_strip.png"

def foam_edge_x(y: float, t: float = 0.0) -> float:
    """
    Returns the X position of the foam edge at a given Y (0..FOAM_H).
    Uses summed sine waves that wrap perfectly top-to-bottom.
    t is a phase shift for variety across frames (unused here, kept for docs).
    """
    # All periods are divisors of FOAM_H so seams are invisible
    # Primary slow roll
    wave  = math.sin(y / FOAM_H * 2 * math.pi * 1.0)  * 18
    # Secondary chop
    wave += math.sin(y / FOAM_H * 2 * math.pi * 3.0)  * 10
    # Fine froth
    wave += math.sin(y / FOAM_H * 2 * math.pi * 7.0)  *  5
    wave += math.sin(y / FOAM_H * 2 * math.pi * 13.0) *  3
    # Anchor the centre around x=80 (right portion of 128px strip)
    return 80 + wave


def build_foam_strip(seed: int = 42) -> Image.Image:
    rng = random.Random(seed)
    img  = Image.new("RGBA", (FOAM_W, FOAM_H), (0, 0, 0, 0))
    pixels = img.load()

    for y in range(FOAM_H):
        edge_x = foam_edge_x(y)

        for x in range(FOAM_W):
            dist = x - edge_x          # negative = left of edge (sea), positive = right (sand)

            # --- Sea side: solid teal water with gentle inner glow ---------
            if dist < -18:
                # Deep water – soft teal, mostly opaque
                alpha = 210
                r, g, b = 40, 140, 180
                pixels[x, y] = (r, g, b, alpha)

            elif dist < 0:
                # Foam build-up zone: white-cyan tinted, alpha ramps up
                t   = (dist + 18) / 18          # 0 (sea side) → 1 (edge)
                # Slight colour variation using repeatable noise
                noise = rng.uniform(-6, 6)
                r = int(180 + t * 75 + noise)
                g = int(220 + t * 35 + noise)
                b = int(255)
                alpha = int(120 + t * 135)
                pixels[x, y] = (
                    min(255, max(0, r)),
                    min(255, max(0, g)),
                    min(255, max(0, b)),
                    min(255, max(0, alpha)),
                )

            elif dist < 12:
                # Foam tongue lapping onto sand: bright white, fading out
                t      = 1.0 - dist / 12        # 1 at edge, 0 at +12px
                # jaggedness per pixel row
                jagged = rng.uniform(0.6, 1.0)
                alpha  = int(t * jagged * 220)
                bright = int(230 + t * 25)
                pixels[x, y] = (bright, bright, 255, min(255, alpha))

            # else: transparent (dry sand beyond foam reach)

    # Soften / blur slightly so the edge isn't pixel-sharp
    img = img.filter(ImageFilter.GaussianBlur(radius=1.2))
    return img


if __name__ == "__main__":
    strip = build_foam_strip()
    strip.save(OUT_PATH)
    print(f"Saved foam strip -> {OUT_PATH}  ({FOAM_W}x{FOAM_H}px RGBA)")
