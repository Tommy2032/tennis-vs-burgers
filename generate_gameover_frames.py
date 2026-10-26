"""Game-over illustrations: assets/gameover/<cause>_<n>.png (Pillow, 4x supersample) + main/gameover.atlas."""
import math, os
from PIL import Image, ImageDraw

W, H, SS = 256, 208, 4
N = 6
OUT = (62, 30, 22, 255)
ROOT = os.path.dirname(os.path.abspath(__file__))


class D:
    def __init__(self):
        self.im = Image.new("RGBA", (W * SS, H * SS), (0, 0, 0, 0))
        self.d = ImageDraw.Draw(self.im)

    def p(self, pts):
        return [(x * SS, y * SS) for x, y in pts]

    def ell(self, cx, cy, rx, ry, fill, ow=1.6):
        self.d.ellipse([(cx - rx) * SS, (cy - ry) * SS, (cx + rx) * SS, (cy + ry) * SS],
                       fill=fill, outline=OUT if ow else None, width=int(ow * SS))

    def rect(self, x0, y0, x1, y1, fill, r=4, ow=1.6):
        self.d.rounded_rectangle([x0 * SS, y0 * SS, x1 * SS, y1 * SS], radius=r * SS,
                                 fill=fill, outline=OUT if ow else None, width=int(ow * SS))

    def poly(self, pts, fill, ow=1.6):
        self.d.polygon(self.p(pts), fill=fill)
        if ow:
            self.d.line(self.p(pts + [pts[0]]), fill=OUT, width=int(ow * SS), joint="curve")

    def line(self, pts, col=OUT, w=1.6):
        self.d.line(self.p(pts), fill=col, width=int(w * SS), joint="curve")

    def arc(self, box, a0, a1, col=OUT, w=1.6):
        x0, y0, x1, y1 = box
        self.d.arc([x0 * SS, y0 * SS, x1 * SS, y1 * SS], a0, a1, fill=col, width=int(w * SS))

    def done(self):
        return self.im.resize((W, H), Image.LANCZOS)


BUN = (236, 164, 62, 255)
BUN_D = (200, 120, 40, 255)
PATTY = (110, 58, 36, 255)
LETT = (96, 176, 72, 255)
SKIN = (255, 214, 150, 255)


def shadow(d, cx, cy, rx, ry):
    d.d.ellipse([(cx - rx) * SS, (cy - ry) * SS, (cx + rx) * SS, (cy + ry) * SS], fill=(0, 0, 0, 70))


def player_burger(d, cx, cy, r, scared=False, look=0):
    """Small burger hero (bun, lettuce, patty, bun) with a face on the top bun."""
    d.ell(cx, cy + r * 0.55, r * 0.95, r * 0.42, BUN_D)
    d.ell(cx, cy + r * 0.2, r * 1.0, r * 0.3, PATTY)
    d.ell(cx, cy + r * 0.02, r * 1.05, r * 0.24, LETT)
    d.d.pieslice([(cx - r) * SS, (cy - r) * SS, (cx + r) * SS, (cy + r * 0.9) * SS], 180, 360, fill=BUN, outline=OUT, width=int(1.6 * SS))
    for sx, sy in ((-0.45, -0.55), (0.0, -0.75), (0.45, -0.5), (-0.15, -0.4), (0.3, -0.3)):
        d.ell(cx + sx * r, cy + sy * r, r * 0.07, r * 0.045, (255, 240, 200, 255), 0)
    ex = r * 0.32
    for sgn in (-1, 1):
        d.ell(cx + sgn * ex + look, cy - r * 0.2, r * 0.17, r * (0.24 if scared else 0.2), (255, 255, 255, 255), 1.1)
        d.ell(cx + sgn * ex + look * 1.6, cy - r * 0.18, r * 0.08, r * 0.1, OUT, 0)
    if scared:
        d.ell(cx, cy + r * 0.04, r * 0.14, r * 0.12, (120, 30, 30, 255), 1.0)
    else:
        d.arc((cx - r * 0.25, cy - r * 0.2, cx + r * 0.25, cy + r * 0.12), 20, 160, OUT, 1.3)


def glove(d, cx, cy, r, ang=0.0, fist=False, col=(255, 255, 255, 255)):
    """Cartoon hand. ang rotates the fingers (radians, 0 = pointing up)."""
    ca, sa = math.cos(ang), math.sin(ang)

    def rot(x, y):
        return cx + x * ca - y * sa, cy + x * sa + y * ca

    if not fist:
        for i, fx in enumerate((-0.8, -0.3, 0.2, 0.7)):
            x, y = rot(fx * r * 0.9, -r * (1.05 if i in (1, 2) else 0.9))
            d.ell(x, y, r * 0.24, r * 0.5, col, 1.3)
        x, y = rot(-r * 1.0, -r * 0.1)
        d.ell(x, y, r * 0.3, r * 0.42, col, 1.3)
    d.ell(cx, cy, r, r * 0.9, col, 1.5)
    if fist:
        for fx in (-0.55, -0.18, 0.18, 0.55):
            x, y = rot(fx * r, -r * 0.5)
            d.arc((x - r * 0.12, y - r * 0.12, x + r * 0.12, y + r * 0.12), 0, 360, OUT, 1.0)


# ── car ──────────────────────────────────────────────────────────────────────
def car(t, i):
    d = D()
    shadow(d, 128, 186, 104, 12)
    # wheels
    for x in (50, 206):
        d.rect(x - 14, 150, x + 14, 190, (40, 40, 48, 255), 6)
    # lower body
    d.rect(32, 98, 224, 176, (214, 52, 48, 255), 16)
    d.rect(40, 106, 216, 124, (232, 86, 78, 255), 8, 0)
    # cabin + windshield
    d.poly([(66, 100), (82, 38), (174, 38), (190, 100)], (190, 40, 40, 255))
    d.poly([(76, 98), (90, 46), (166, 46), (180, 98)], (150, 214, 236, 255), 1.4)
    # driver behind the glass
    player_burger(d, 112, 84, 21, look=1.5)
    # steering wheel
    d.ell(112, 110, 22, 6, (50, 50, 60, 255), 1.4)
    # waving hand (burger bun-coloured arm + glove)
    ang = math.sin(t * 1.0 + 0.6) * 0.45
    hx, hy = 156, 60
    d.line([(132, 92), (144, 80), (hx, hy + 8)], OUT, 8)
    d.line([(132, 92), (144, 80), (hx, hy + 8)], BUN, 5)
    glove(d, hx, hy, 9, ang)
    # clip the cabin interior look: glass frame over the lower edge
    d.rect(60, 96, 196, 104, (190, 40, 40, 255), 3, 0)
    # grille + plate
    d.rect(88, 140, 168, 166, (50, 50, 60, 255), 6)
    for x in range(96, 164, 10):
        d.line([(x, 144), (x, 162)], (120, 120, 130, 255), 1.2)
    d.rect(108, 170, 148, 182, (245, 245, 245, 255), 3, 1.2)
    # headlights: one blink per loop (frame 3)
    on = i == 3
    for x in (60, 196):
        d.ell(x, 136, 16, 11, (255, 250, 190, 255) if on else (215, 220, 224, 255), 1.6)
        if on:
            for k in (-1, 0, 1):
                d.line([(x + k * 14, 118), (x + k * 18, 108)], (255, 240, 120, 255), 2)
    # mirrors
    for x in (26, 230):
        d.ell(x, 96, 8, 6, (190, 40, 40, 255), 1.4)
    return d.done()


# ── pizza ────────────────────────────────────────────────────────────────────
def pizza(t, i):
    d = D()
    bob = math.sin(t) * 3
    # manhole back rim
    d.ell(128, 172, 96, 24, (70, 72, 82, 255), 1.8)
    d.ell(128, 172, 82, 19, (22, 22, 30, 255), 0)
    # steam
    for k, x in enumerate((46, 70, 188)):
        for j in range(3):
            yy = 150 - ((i * 7 + j * 22 + k * 9) % 66)
            a = max(0, 200 - (150 - yy) * 3)
            d.ell(x + math.sin((yy + k * 30) * 0.15) * 4, yy, 5 - j * 0.6, 5 - j * 0.6, (255, 255, 255, int(a)), 0)
    cx, cy, r = 128, 118 + bob, 60
    # pizza
    d.ell(cx, cy, r, r, (226, 164, 76, 255), 2)
    d.ell(cx, cy, r - 8, r - 8, (252, 206, 72, 255), 1.2)
    for ax, ay in ((-34, -28), (28, -36), (-10, -44), (36, 6), (-40, 8), (8, 30), (-24, 34), (40, 34)):
        d.ell(cx + ax * 0.9, cy + ay * 0.8, 9, 9, (200, 48, 44, 255), 1.4)
    # smug face: half-lidded eyes, smirk, fang
    for sgn in (-1, 1):
        ex = cx + sgn * 20
        d.ell(ex, cy - 6, 11, 11, (255, 255, 255, 255), 1.4)
        d.ell(ex + 2, cy - 4, 5, 5, OUT, 0)
        d.d.pieslice([(ex - 12) * SS, (cy - 18) * SS, (ex + 12) * SS, (cy - 4 + 0) * SS], 180, 360, fill=(252, 206, 72, 255))
        d.line([(ex - 12, cy - 6), (ex + 12, cy - 6)], OUT, 1.8)
    d.line([(cx - 14, cy - 22 + sgn_brow(i)), (cx - 28, cy - 28)], OUT, 1.8)
    d.arc((cx - 24, cy + 6, cx + 24, cy + 34), 15, 165, OUT, 2.2)
    d.poly([(cx + 8, cy + 24), (cx + 15, cy + 24), (cx + 12, cy + 32)], (255, 255, 255, 255), 1.0)
    # cheese drips (length breathes per frame)
    for k, x in enumerate((cx - 40, cx - 8, cx + 30)):
        ln = 12 + 6 * math.sin(t + k * 1.7) + k * 2
        d.rect(x - 4, cy + r - 8, x + 4, cy + r + ln, (252, 206, 72, 255), 4, 1.2)
    # front manhole rim (hides pizza bottom)
    d.d.pieslice([(32) * SS, (148) * SS, (224) * SS, (196) * SS], 0, 180, fill=(70, 72, 82, 255), outline=OUT, width=int(1.8 * SS))
    d.d.pieslice([(46) * SS, (153) * SS, (210) * SS, (191) * SS], 0, 180, fill=(96, 98, 110, 255))
    # lid leaning on the right
    d.ell(226, 150, 20, 8, (96, 98, 110, 255), 1.6)
    # held player burger (right hand) + left hand flex
    sw = math.sin(t) * 2
    player_burger(d, 206, 64 + sw, 19, scared=True, look=-1)
    glove(d, 206, 90 + sw, 11, 0.0, fist=True)
    d.line([(cx + 54, cy + 14), (200, 94 + sw)], OUT, 7)
    d.line([(cx + 54, cy + 14), (200, 94 + sw)], (255, 255, 255, 255), 4)
    glove(d, 42, 106 - bob * 0.5, 10, -0.3, fist=True)
    d.line([(cx - 54, cy + 14), (50, 112 - bob * 0.5)], OUT, 7)
    d.line([(cx - 54, cy + 14), (50, 112 - bob * 0.5)], (255, 255, 255, 255), 4)
    return d.done()


def sgn_brow(i):
    return 0


# ── fries on a boat ──────────────────────────────────────────────────────────
def fries(t, i):
    d = D()
    # waves
    for k in range(3):
        y = 170 + k * 12
        off = (i * 8 + k * 21) % 64
        for x in range(-64 + off, 256, 64):
            d.arc((x, y - 6, x + 40, y + 8), 200, 340, (150, 210, 235, 255), 2.2)
    bob = math.sin(t) * 2
    d.ell(110, 176, 86, 10, (30, 70, 100, 70), 0)
    # hull
    hull = [(26, 128 + bob), (200, 128 + bob), (178, 170 + bob), (48, 170 + bob)]
    d.poly(hull, (176, 90, 56, 255), 2)
    d.poly([(30, 136 + bob), (196, 136 + bob), (192, 146 + bob), (34, 146 + bob)], (250, 240, 220, 255), 1.2)
    d.poly([(26, 128 + bob), (40, 116 + bob), (186, 116 + bob), (200, 128 + bob)], (214, 130, 80, 255), 1.6)
    # fries carton
    fx, fy = 84, 122 + bob
    for k, (ox, h) in enumerate(((-22, 34), (-10, 44), (2, 40), (14, 46), (24, 32))):
        d.rect(fx + ox - 5, fy - 28 - h, fx + ox + 5, fy - 24, (252, 214, 80, 255), 3, 1.3)
    d.poly([(fx - 32, fy - 30), (fx + 32, fy - 30), (fx + 26, fy + 12), (fx - 26, fy + 12)], (214, 44, 44, 255), 2)
    for sgn in (-1, 1):
        d.ell(fx + sgn * 11, fy - 14, 6, 7, (255, 255, 255, 255), 1.2)
        d.ell(fx + sgn * 11 + 1.5, fy - 13, 3, 3.5, OUT, 0)
    d.arc((fx - 9, fy - 8, fx + 9, fy + 4), 20, 160, OUT, 1.6)
    # rod
    sway = math.sin(t) * 5
    tip = (226, 26)
    d.line([(fx + 28, fy - 8), (150, 70), tip], OUT, 4)
    d.line([(fx + 28, fy - 8), (150, 70), tip], (190, 140, 70, 255), 2)
    glove(d, fx + 30, fy - 8, 7, 1.2, fist=True)
    # line + dangling burger
    hx, hy = 220 + sway * 0.5, 120 + bob
    d.line([tip, (tip[0] - 2 + sway * 0.3, 70), (hx, hy - 24)], (60, 60, 60, 255), 1.0)
    d.arc((hx - 7, hy - 24, hx + 7, hy - 8), 0, 200, (160, 160, 170, 255), 2)
    player_burger(d, hx, hy + 2, 16, scared=True)
    return d.done()


# ── monster burger ───────────────────────────────────────────────────────────
def burger(t, i):
    d = D()
    shadow(d, 128, 192, 82, 9)
    gap = [2, 12, 24, 12, 2, 0][i]
    # legs
    for x in (82, 174):
        d.ell(x, 186, 12, 8, (90, 50, 40, 255), 1.6)
    cx = 128
    top = 40 - gap * 0.7
    bot = 120 + gap * 0.5
    # bottom bun
    d.ell(cx, bot + 38, 78, 28, (176, 56, 44, 255))
    # patty
    d.ell(cx, bot + 18, 82, 20, (80, 40, 28, 255))
    # mouth gap
    mh = 14 + gap
    d.ell(cx, bot - 6, 70, mh * 0.8, (50, 10, 16, 255), 1.6)
    d.ell(cx, bot + 6, 40, max(2, mh * 0.35), (214, 80, 96, 255), 0)
    # teeth
    for k in range(-3, 4):
        x = cx + k * 18
        d.poly([(x - 7, bot - 14 - mh * 0.55), (x + 7, bot - 14 - mh * 0.55), (x, bot - 2 - mh * 0.15)], (255, 255, 255, 255), 1.0)
    # lettuce
    pts = [(cx - 84 + k * 14, bot - 14 + (5 if k % 2 else -2)) for k in range(13)]
    d.poly(pts + [(cx + 84, bot - 24 - gap * 0.4), (cx - 84, bot - 24 - gap * 0.4)], LETT, 1.6)
    # top bun
    d.d.pieslice([(cx - 84) * SS, (top - 8) * SS, (cx + 84) * SS, (bot - 10 - gap * 0.4 + 62) * SS], 180, 360,
                 fill=(224, 92, 62, 255), outline=OUT, width=int(2 * SS))
    for sx, sy in ((-50, 38), (-18, 22), (22, 24), (54, 40), (0, 50), (-36, 56), (40, 60)):
        d.ell(cx + sx, top + sy - 6, 5, 3, (255, 236, 196, 255), 0)
    # angry face on top bun
    for sgn in (-1, 1):
        ex = cx + sgn * 26
        d.ell(ex, top + 52, 12, 12, (255, 240, 120, 255), 1.5)
        d.ell(ex - sgn * 2, top + 54, 4, 6, (170, 20, 20, 255), 0)
        d.line([(ex - sgn * 14, top + 36), (ex + sgn * 10, top + 44)], OUT, 3)
    # crumbs falling
    for k in range(5):
        yy = bot + 4 + ((i * 11 + k * 17) % 60)
        xx = cx - 30 + k * 15 + math.sin(k * 2.1 + i) * 4
        a = max(0, 255 - (yy - bot) * 3)
        d.ell(xx, yy, 2.5, 2, (236, 190, 110, int(a)), 0)
    return d.done()


CAUSES = {"car": car, "pizza": pizza, "fries": fries, "burger": burger}


def main():
    out = os.path.join(ROOT, "assets", "gameover")
    os.makedirs(out, exist_ok=True)
    atlas = ""
    for name, fn in CAUSES.items():
        atlas += "animations {\n  id: \"go_%s\"\n" % name
        for i in range(N):
            t = i / N * 2 * math.pi
            fn(t, i).save(os.path.join(out, "%s_%d.png" % (name, i)))
            atlas += "  images {\n    image: \"/assets/gameover/%s_%d.png\"\n  }\n" % (name, i)
        atlas += "  playback: PLAYBACK_LOOP_FORWARD\n  fps: 10\n  flip_horizontal: 0\n  flip_vertical: 0\n}\n"
    atlas += "margin: 0\nextrude_borders: 2\ninner_padding: 0\n"
    with open(os.path.join(ROOT, "main", "gameover.atlas"), "w", newline="\n") as f:
        f.write(atlas)


if __name__ == "__main__":
    main()
