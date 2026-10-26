"""Generates the menu logo sprites for Tennis vs Burgers.

Output (assets/logo/):
  logo_ball.png      tennis ball (#D4F54A) with white seams, 128x128
  logo_burger.png    mini burger: bun, sesame, lettuce, cheese, patty, ketchup, 256x256
  logo_vs_badge.png  red round badge with white rim, 256x256
  logo_gloss.png     soft white highlight for the TENNIS word, 128x64

Drawn at 4x and downscaled for smooth edges. Original shapes, no external assets.
Run with: python generate_logo_assets.py
"""
import os
from PIL import Image, ImageDraw, ImageFilter, ImageChops

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "assets", "logo")
SS = 4  # supersampling factor

BALL = (212, 245, 74)
BALL_EDGE = (143, 181, 42)
WHITE = (255, 255, 255)
BUN = (232, 163, 61)
BUN_DARK = (150, 92, 30)
KETCHUP = (214, 40, 40)
LETTUCE = (107, 191, 89)
LETTUCE_DARK = (62, 128, 50)
CHEESE = (247, 201, 72)
PATTY = (88, 52, 30)
OUTLINE = (74, 42, 20)
VS_RED = (214, 40, 40)
VS_RED_DARK = (122, 14, 14)


def save(img, name):
    os.makedirs(OUT, exist_ok=True)
    img = img.resize((img.width // SS, img.height // SS), Image.LANCZOS)
    img.save(os.path.join(OUT, name), "PNG")


def make_ball():
    size = 128 * SS
    r = size // 2 - 8 * SS
    c = size // 2
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.ellipse([c - r, c - r, c + r, c + r], fill=BALL + (255,), outline=BALL_EDGE + (255,), width=6 * SS)

    # Seams: two curved white lines, clipped to the ball disc
    seams = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    sd = ImageDraw.Draw(seams)
    off = int(r * 0.55)
    w = int(r * 0.13)
    sd.arc([c - off - r, c - r, c - off + r, c + r], -55, 55, fill=WHITE + (255,), width=w)
    sd.arc([c + off - r, c - r, c + off + r, c + r], 125, 235, fill=WHITE + (255,), width=w)
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).ellipse([c - r, c - r, c + r, c + r], fill=255)
    seams.putalpha(ImageChops.multiply(seams.getchannel("A"), mask))
    img = Image.alpha_composite(img, seams)

    # Small top-left highlight
    hl = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    ImageDraw.Draw(hl).ellipse([c - r * 0.7, c - r * 0.8, c - r * 0.2, c - r * 0.35], fill=(255, 255, 255, 110))
    hl = hl.filter(ImageFilter.GaussianBlur(4 * SS))
    img = Image.alpha_composite(img, hl)
    save(img, "logo_ball.png")


def make_burger():
    size = 256 * SS
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    s = SS
    lw = 7 * s

    def rr(box, radius, fill):
        d.rounded_rectangle([v * s for v in box], radius=radius * s, fill=fill + (255,), outline=OUTLINE + (255,), width=lw)

    # Bottom bun
    rr((30, 178, 226, 216), 14, BUN_DARK)
    # Patty
    rr((26, 150, 230, 180), 12, PATTY)
    # Cheese (wide rounded slab)
    rr((22, 128, 234, 146), 8, CHEESE)
    # Ketchup stripe, on top of the cheese
    rr((34, 138, 222, 150), 6, KETCHUP)
    # Lettuce: scalloped band
    for x in range(26, 232, 26):
        d.ellipse([x * s, 108 * s, (x + 34) * s, 130 * s], fill=LETTUCE + (255,), outline=LETTUCE_DARK + (255,), width=4 * s)
    # Top bun dome
    d.pieslice([34 * s, 24 * s, 222 * s, 150 * s], 180, 360, fill=BUN + (255,), outline=OUTLINE + (255,), width=lw)
    d.rectangle([34 * s, 87 * s, 222 * s, 104 * s], fill=BUN + (255,))
    d.line([34 * s, 104 * s, 222 * s, 104 * s], fill=OUTLINE + (255,), width=lw)
    # Sesame seeds
    for (x, y) in [(72, 52), (100, 40), (128, 58), (156, 42), (184, 56), (88, 74), (142, 76), (170, 78), (116, 80)]:
        d.ellipse([(x - 4) * s, (y - 2.5) * s, (x + 4) * s, (y + 2.5) * s], fill=(255, 246, 225, 255))
    save(img, "logo_burger.png")


def make_vs_badge():
    size = 256 * SS
    c = size // 2
    r = size // 2 - 10 * SS
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.ellipse([c - r, c - r, c + r, c + r], fill=VS_RED + (255,), outline=WHITE + (255,), width=12 * SS)
    inner = r - 16 * SS
    d.ellipse([c - inner, c - inner, c + inner, c + inner], outline=VS_RED_DARK + (255,), width=5 * SS)
    hl = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    ImageDraw.Draw(hl).ellipse([c - r * 0.75, c - r * 0.8, c - r * 0.1, c - r * 0.2], fill=(255, 255, 255, 80))
    hl = hl.filter(ImageFilter.GaussianBlur(6 * SS))
    img = Image.alpha_composite(img, hl)
    save(img, "logo_vs_badge.png")


def make_gloss():
    w, h = 128 * SS, 64 * SS
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    ImageDraw.Draw(img).ellipse([8 * SS, 6 * SS, w - 8 * SS, h - 6 * SS], fill=(255, 255, 255, 150))
    img = img.filter(ImageFilter.GaussianBlur(5 * SS))
    save(img, "logo_gloss.png")


if __name__ == "__main__":
    make_ball()
    make_burger()
    make_vs_badge()
    make_gloss()
    print("logo assets written to", OUT)
