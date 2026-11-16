"""Generate the vertical, layered bakery backdrops used by Cutscene 6.

The cutscene deliberately keeps the background separate from actors and the
door.  That lets the GUI script use the same composition model as the cabin
cutscene while keeping the bakery's warm/cold visual language.
"""

from pathlib import Path
from random import Random

from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets" / "cutscenes" / "cutscene_bakery"
W, H = 720, 1280


def font(size: int):
    candidates = [
        Path("C:/Windows/Fonts/arialbd.ttf"),
        Path("C:/Windows/Fonts/segoeuib.ttf"),
    ]
    for candidate in candidates:
        if candidate.exists():
            return ImageFont.truetype(str(candidate), size)
    return ImageFont.load_default()


def gradient(top, bottom):
    image = Image.new("RGB", (W, H))
    px = image.load()
    for y in range(H):
        t = y / (H - 1)
        color = tuple(int(top[i] * (1 - t) + bottom[i] * t) for i in range(3))
        for x in range(W):
            px[x, y] = color
    return image.convert("RGBA")


def add_noise(image, amount=5, seed=1):
    rng = Random(seed)
    overlay = Image.new("RGBA", image.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    for _ in range(2600):
        x = rng.randrange(W)
        y = rng.randrange(H)
        a = rng.randrange(1, amount + 1)
        draw.point((x, y), fill=(255, 255, 255, a))
    image.alpha_composite(overlay)


def draw_bricks(draw, box, base, mortar, brick_w=96, brick_h=42):
    x0, y0, x1, y1 = box
    draw.rectangle(box, fill=base)
    for row, y in enumerate(range(y0, y1, brick_h)):
        offset = 0 if row % 2 == 0 else brick_w // 2
        for x in range(x0 - brick_w, x1 + brick_w, brick_w):
            draw.line((x + offset, y, x + offset, min(y + brick_h, y1)), fill=mortar, width=3)
        draw.line((x0, y, x1, y), fill=mortar, width=3)


def exterior():
    image = gradient((8, 22, 44), (16, 35, 48))
    draw = ImageDraw.Draw(image, "RGBA")

    # Cold city glow and rain.
    draw.rectangle((0, 0, W, 270), fill=(9, 28, 54, 120))
    draw.ellipse((510, 55, 820, 365), fill=(25, 106, 132, 90))
    rng = Random(18)
    for _ in range(230):
        x = rng.randrange(-40, W + 40)
        y = rng.randrange(30, 930)
        length = rng.randrange(12, 42)
        draw.line((x, y, x - 8, y + length), fill=(91, 190, 211, rng.randrange(40, 125)), width=rng.choice([1, 2, 3]))

    # Bakery facade, sign and window glow.
    draw_bricks(draw, (38, 225, 682, 900), (83, 46, 42, 255), (45, 30, 35, 180))
    draw.rectangle((68, 190, 652, 262), fill=(27, 24, 34, 255), outline=(8, 13, 23, 255), width=8)
    draw.rounded_rectangle((128, 198, 592, 252), radius=12, fill=(206, 146, 68, 255), outline=(244, 205, 124, 255), width=4)
    label = "BAKERY"
    bbox = draw.textbbox((0, 0), label, font=font(42))
    draw.text(((W - (bbox[2] - bbox[0])) / 2, 202), label, font=font(42), fill=(48, 26, 26, 255), stroke_width=1, stroke_fill=(255, 225, 150, 255))

    draw.rounded_rectangle((82, 315, 235, 620), radius=12, fill=(8, 17, 29, 255), outline=(9, 12, 22, 255), width=10)
    draw.rectangle((98, 330, 219, 604), fill=(22, 77, 94, 255))
    draw.line((158, 330, 158, 604), fill=(161, 108, 67, 220), width=4)
    draw.line((98, 470, 219, 470), fill=(161, 108, 67, 220), width=4)
    draw.ellipse((120, 390, 196, 466), fill=(235, 171, 72, 90))

    # Door recess.  The door leaf itself is a separate animated layer.
    draw.rounded_rectangle((270, 320, 510, 815), radius=18, fill=(9, 12, 19, 255), outline=(28, 18, 25, 255), width=12)
    draw.rectangle((288, 338, 492, 797), fill=(16, 20, 29, 255))
    draw.rectangle((535, 330, 610, 510), fill=(19, 68, 76, 255), outline=(6, 13, 20, 255), width=7)
    draw.ellipse((556, 348, 589, 381), fill=(255, 196, 86, 230))
    draw.rectangle((548, 514, 602, 676), fill=(255, 169, 66, 60))

    # Wet street and reflected bakery light.
    draw.rectangle((0, 900, W, H), fill=(12, 21, 29, 255))
    for y in range(920, H, 32):
        draw.line((0, y, W, y + 5), fill=(40, 70, 82, 125), width=2)
    draw.polygon([(350, 900), (500, 900), (610, H), (430, H)], fill=(188, 105, 49, 45))
    draw.polygon([(260, 900), (350, 900), (260, H), (160, H)], fill=(28, 99, 116, 50))
    add_noise(image, 5, 22)
    image.save(OUT / "c6_ext_bg.png")


def interior():
    image = gradient((76, 42, 30), (24, 18, 19))
    draw = ImageDraw.Draw(image, "RGBA")

    # Timber wall and brick oven.
    for y in range(0, 900, 76):
        draw.rectangle((0, y, W, y + 72), fill=(91 + (y // 76 % 2) * 8, 51, 34, 255), outline=(42, 29, 28, 210), width=3)
        draw.line((0, y + 8, W, y + 8), fill=(156, 98, 54, 65), width=2)
    draw_bricks(draw, (390, 260, 690, 890), (85, 47, 36, 255), (45, 28, 26, 190), 76, 38)
    draw.ellipse((425, 500, 655, 730), fill=(20, 17, 20, 255), outline=(21, 13, 16, 255), width=10)
    draw.ellipse((470, 545, 610, 685), fill=(255, 134, 36, 150))
    draw.ellipse((495, 570, 585, 660), fill=(255, 218, 112, 170))

    # Window where the horde remains outside.
    draw.rounded_rectangle((30, 275, 270, 655), radius=12, fill=(7, 13, 22, 255), outline=(17, 12, 18, 255), width=12)
    draw.rectangle((50, 295, 250, 635), fill=(13, 35, 54, 255))
    draw.line((150, 295, 150, 635), fill=(109, 72, 49, 255), width=8)
    draw.line((50, 465, 250, 465), fill=(109, 72, 49, 255), width=8)
    for x in (75, 185):
        draw.ellipse((x, 385, x + 72, 457), fill=(214, 72, 43, 100))
        draw.ellipse((x + 14, 402, x + 58, 446), fill=(235, 116, 52, 150))

    # Shelves, bread and flour sacks.
    draw.rectangle((288, 330, 366, 735), fill=(48, 30, 26, 255), outline=(21, 16, 20, 255), width=5)
    for y in (410, 525, 640):
        draw.line((292, y, 362, y), fill=(157, 91, 46, 255), width=10)
        for x in (300, 329):
            draw.ellipse((x, y - 34, x + 28, y - 5), fill=(212, 153, 77, 255))
    draw.polygon([(45, 830), (125, 815), (190, 838), (182, 1030), (57, 1010)], fill=(178, 146, 96, 255), outline=(80, 53, 39, 255))
    draw.polygon([(190, 850), (272, 835), (326, 856), (315, 1030), (202, 1018)], fill=(194, 161, 104, 255), outline=(80, 53, 39, 255))
    draw.text((78, 905), "FLOUR", font=font(22), fill=(80, 53, 39, 255))
    draw.text((218, 921), "FLOUR", font=font(22), fill=(80, 53, 39, 255))

    draw.rectangle((0, 1045, W, H), fill=(33, 22, 20, 255))
    for y in range(1060, H, 44):
        draw.line((0, y, W, y), fill=(94, 57, 36, 150), width=3)
    add_noise(image, 4, 29)
    image.save(OUT / "c6_int_bg.png")


def door_frames():
    dw, dh = 250, 520
    for frame in range(4):
        image = Image.new("RGBA", (dw, dh), (0, 0, 0, 0))
        draw = ImageDraw.Draw(image, "RGBA")
        draw.rounded_rectangle((8, 6, dw - 8, dh - 5), radius=16, fill=(25, 19, 23, 255), outline=(8, 10, 15, 255), width=12)
        draw.rounded_rectangle((24, 22, dw - 24, dh - 20), radius=10, fill=(105, 57, 38, 255), outline=(45, 28, 27, 255), width=6)
        if frame == 0:
            draw.rectangle((42, 52, dw - 42, dh - 52), fill=(101, 53, 37, 255))
            for y in range(86, dh - 70, 86):
                draw.line((44, y, dw - 44, y + 3), fill=(172, 98, 48, 150), width=5)
            draw.rectangle((dw - 66, dh // 2 - 12, dw - 42, dh // 2 + 12), fill=(210, 157, 77, 255))
        elif frame == 1:
            draw.rectangle((42, 52, 150, dh - 52), fill=(101, 53, 37, 255))
            draw.polygon([(150, 52), (dw - 42, 82), (dw - 42, dh - 72), (150, dh - 52)], fill=(58, 36, 32, 255), outline=(31, 21, 26, 255))
            draw.rectangle((dw - 72, dh // 2 - 12, dw - 48, dh // 2 + 12), fill=(210, 157, 77, 255))
        elif frame == 2:
            draw.polygon([(42, 58), (98, 84), (98, dh - 84), (42, dh - 58)], fill=(89, 47, 36, 255), outline=(38, 27, 26, 255))
            draw.rectangle((105, 70, dw - 42, dh - 70), fill=(13, 16, 23, 255))
        else:
            draw.polygon([(42, 50), (dw - 42, 64), (dw - 42, dh - 60), (42, dh - 52)], fill=(101, 53, 37, 255), outline=(40, 25, 26, 255))
            draw.line((60, 108, dw - 62, 118), fill=(187, 101, 48, 180), width=5)
            draw.line((60, dh - 112, dw - 62, dh - 124), fill=(187, 101, 48, 180), width=5)
        image.save(OUT / f"c6_door_{frame}.png")


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    exterior()
    interior()
    door_frames()
    print(f"Generated layered bakery stage in {OUT}")
