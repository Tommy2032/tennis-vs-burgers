# gen_story_placeholders.py: placeholder art for the menu mascot and the Story Level 1 intro.
# Simple shapes only, meant to be redrawn. Same file names = drop-in replacement, the atlases stay as they are.
#   assets/menu_mascot/*.png -> main/menu/mascot.atlas
#   assets/story/*.png       -> main/story/story_intro.atlas
# Run: python gen_story_placeholders.py   (PIL)
import os
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT_MASCOT = os.path.join(ROOT, "assets", "menu_mascot")
OUT_STORY = os.path.join(ROOT, "assets", "story")
OUTLINE = (40, 22, 14, 255)


def canvas(w, h):
    return Image.new("RGBA", (w, h), (0, 0, 0, 0))


def save(img, folder, name):
    os.makedirs(folder, exist_ok=True)
    img.save(os.path.join(folder, name + ".png"))


def soft_disc(size, color, blur):
    img = canvas(size, size)
    d = ImageDraw.Draw(img)
    pad = blur * 2
    d.ellipse([pad, pad, size - pad, size - pad], fill=color)
    return img.filter(ImageFilter.GaussianBlur(blur))


# ── Menu mascot: angry burger chewing a racket (layers) ─────────────────────
def mascot():
    w, h = 360, 200                                     # top bun (dome) with sesame seeds
    img = canvas(w, h); d = ImageDraw.Draw(img)
    d.pieslice([6, 6, w - 6, h * 2 - 30], 180, 360, fill=(222, 140, 52, 255), outline=OUTLINE, width=6)
    for x, y in [(90, 60), (150, 40), (215, 48), (270, 75), (120, 110), (240, 112), (180, 90)]:
        d.ellipse([x - 9, y - 5, x + 9, y + 5], fill=(255, 238, 190, 255))
    save(img, OUT_MASCOT, "mascot_bun_top")

    img = canvas(300, 40); d = ImageDraw.Draw(img)     # upper teeth (zigzag)
    poly = [(0, 0), (300, 0)]
    for i in range(10, -1, -1):
        poly.append((i * 30, 0 if i % 2 == 0 else 34))
    d.polygon(poly, fill=(250, 248, 236, 255), outline=OUTLINE)
    save(img, OUT_MASCOT, "mascot_teeth")

    img = canvas(380, 70); d = ImageDraw.Draw(img)     # patty
    d.rounded_rectangle([4, 6, 376, 64], 28, fill=(110, 58, 30, 255), outline=OUTLINE, width=6)
    save(img, OUT_MASCOT, "mascot_patty")

    img = canvas(390, 60); d = ImageDraw.Draw(img)     # cheese with drips
    d.polygon([(0, 6), (390, 6), (390, 22), (330, 22), (310, 54), (290, 22), (140, 22), (118, 48), (96, 22), (0, 22)],
              fill=(255, 205, 40, 255), outline=OUTLINE)
    save(img, OUT_MASCOT, "mascot_cheese")

    img = canvas(340, 110); d = ImageDraw.Draw(img)    # bottom bun = jaw
    d.rounded_rectangle([6, 6, 334, 104], 40, fill=(214, 128, 46, 255), outline=OUTLINE, width=6)
    save(img, OUT_MASCOT, "mascot_jaw")

    img = canvas(84, 84); d = ImageDraw.Draw(img)      # eye white
    d.ellipse([4, 4, 80, 80], fill=(255, 255, 255, 255), outline=OUTLINE, width=5)
    save(img, OUT_MASCOT, "mascot_eye")

    img = canvas(36, 36); d = ImageDraw.Draw(img)      # pupil
    d.ellipse([2, 2, 34, 34], fill=(20, 12, 8, 255))
    d.ellipse([8, 7, 15, 14], fill=(255, 255, 255, 255))
    save(img, OUT_MASCOT, "mascot_pupil")

    img = canvas(120, 34); d = ImageDraw.Draw(img)     # angry brow (slanted in the node rotation)
    d.rounded_rectangle([2, 4, 118, 30], 12, fill=(48, 24, 12, 255))
    save(img, OUT_MASCOT, "mascot_brow")

    img = canvas(260, 120); d = ImageDraw.Draw(img)    # racket, head on the left, handle right
    d.ellipse([6, 6, 136, 114], fill=(240, 240, 240, 90), outline=(220, 40, 60, 255), width=10)
    for i in range(1, 6):
        d.line([(6 + i * 22, 14), (6 + i * 22, 106)], fill=(230, 230, 230, 255), width=2)
        d.line([(12, 6 + i * 18), (130, 6 + i * 18)], fill=(230, 230, 230, 255), width=2)
    d.rectangle([134, 52, 170, 68], fill=(220, 40, 60, 255))
    d.rounded_rectangle([168, 48, 256, 72], 10, fill=(60, 60, 70, 255))
    save(img, OUT_MASCOT, "mascot_racket")

    img = canvas(30, 30); d = ImageDraw.Draw(img)      # racket bit (frame shard)
    d.polygon([(2, 8), (26, 2), (28, 22), (8, 28)], fill=(220, 40, 60, 255), outline=OUTLINE)
    save(img, OUT_MASCOT, "mascot_racket_bit")


# ── Story Level 1 intro (top-down, like the gameplay) ──────────────────────
def story():
    w, h = 150, 270                                     # car seen from above, driving up: rear at the bottom
    img = canvas(w, h); d = ImageDraw.Draw(img)
    d.rounded_rectangle([6, 6, w - 6, h - 6], 34, fill=(70, 78, 96, 255), outline=(15, 15, 22, 255), width=6)
    d.rounded_rectangle([22, 40, w - 22, 100], 14, fill=(30, 40, 60, 255))    # windshield
    d.rounded_rectangle([24, 112, w - 24, 170], 10, fill=(84, 94, 114, 255))  # roof
    d.rounded_rectangle([26, 178, w - 26, 200], 8, fill=(30, 40, 60, 255))    # rear window
    save(img, OUT_STORY, "story_car_body")

    img = canvas(130, 70); d = ImageDraw.Draw(img)     # trunk lid (hinge = top edge)
    d.rounded_rectangle([4, 4, 126, 66], 16, fill=(88, 96, 116, 255), outline=(15, 15, 22, 255), width=5)
    d.rectangle([52, 44, 78, 52], fill=(200, 200, 210, 255))
    save(img, OUT_STORY, "story_car_trunk")

    img = canvas(130, 70); d = ImageDraw.Draw(img)     # dark trunk opening under the lid
    d.rounded_rectangle([6, 6, 124, 64], 14, fill=(12, 10, 14, 255))
    save(img, OUT_STORY, "story_trunk_hole")

    save(soft_disc(72, (255, 40, 30, 255), 9), OUT_STORY, "story_taillight")
    save(soft_disc(96, (255, 236, 170, 255), 12), OUT_STORY, "story_glow")

    img = canvas(200, 320); d = ImageDraw.Draw(img)    # headlight cone (points up)
    d.polygon([(100, 318), (8, 10), (192, 10)], fill=(255, 240, 180, 150))
    save(img.filter(ImageFilter.GaussianBlur(14)), OUT_STORY, "story_headlight")

    save(soft_disc(80, (200, 196, 186, 230), 8), OUT_STORY, "story_dust")

    img = canvas(128, 48); d = ImageDraw.Draw(img)     # soft drop shadow
    d.ellipse([10, 8, 118, 40], fill=(0, 0, 0, 150))
    save(img.filter(ImageFilter.GaussianBlur(5)), OUT_STORY, "story_shadow")

    w, h = 720, 280                                     # forest edge (tree line, bottom = trunks)
    img = canvas(w, h); d = ImageDraw.Draw(img)
    d.rectangle([0, 0, w, h - 90], fill=(10, 28, 22, 255))
    import random
    rnd = random.Random(7)
    x = -20
    while x < w + 20:
        r = rnd.randint(40, 70)
        y = h - 90 - rnd.randint(-10, 30)
        d.ellipse([x - r, y - r, x + r, y + r], fill=(14 + rnd.randint(0, 10), 40 + rnd.randint(0, 20), 30, 255))
        x += rnd.randint(40, 70)
    save(img, OUT_STORY, "story_forest")

    img = canvas(16, 16); ImageDraw.Draw(img).rectangle([0, 0, 15, 15], fill=(255, 255, 255, 255))
    save(img, OUT_STORY, "story_pixel")


if __name__ == "__main__":
    mascot()
    story()
    print("placeholders written to", OUT_MASCOT, "and", OUT_STORY)
