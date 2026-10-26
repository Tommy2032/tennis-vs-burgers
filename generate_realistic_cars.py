"""Generates the car sprites used by traffic_car and parked_car (96x200, facing up).

The camera looks down at the road with a slight tilt toward the player, so on top of the
roof/hood we also see the end of the car that faces the bottom of the screen:
  <type>_normal / <type>_damaged - car drives up, its rear (taillights, plate) is visible
  <type>_oncoming                - car drives down, its front (headlights, grille) is visible
Tall parts (roof, cargo box) lean slightly away from the camera.

Everything is drawn at 4x and downscaled for smooth edges.
"""
from PIL import Image, ImageDraw, ImageFilter, ImageChops
import math
import os

S = 4
W, H = 96, 200
CX, CY = W / 2, H / 2
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'assets')


def s(v):
    return int(round(v * S))


def shade(c, f):
    return tuple(max(0, min(255, int(round(v * f)))) for v in c[:3]) + (255,)


def mix(a, b, t):
    return tuple(int(round(a[i] + (b[i] - a[i]) * t)) for i in range(3)) + (255,)


# ---------- masks ----------

def new_mask():
    return Image.new('L', (W * S, H * S), 0)


def rect_mask(x0, y0, x1, y1, r=0):
    m = new_mask()
    d = ImageDraw.Draw(m)
    if r > 0:
        d.rounded_rectangle([s(x0), s(y0), s(x1), s(y1)], radius=s(r), fill=255)
    else:
        d.rectangle([s(x0), s(y0), s(x1), s(y1)], fill=255)
    return m


def ellipse_mask(x0, y0, x1, y1):
    m = new_mask()
    ImageDraw.Draw(m).ellipse([s(x0), s(y0), s(x1), s(y1)], fill=255)
    return m


def poly_mask(pts, round_r=0):
    m = new_mask()
    ImageDraw.Draw(m).polygon([(s(x), s(y)) for x, y in pts], fill=255)
    if round_r:
        m = m.filter(ImageFilter.GaussianBlur(S * round_r)).point(lambda v: 255 if v > 128 else 0)
    return m


def line_mask(pts, width):
    m = new_mask()
    ImageDraw.Draw(m).line([(s(x), s(y)) for x, y in pts], fill=255, width=max(1, s(width)), joint='curve')
    return m


def soft(m, r):
    return m.filter(ImageFilter.GaussianBlur(S * r))


def inter(a, b):
    return ImageChops.multiply(a, b)


def union(a, b):
    return ImageChops.lighter(a, b)


def grow(m, px):
    k = 2 * s(px) + 1
    return m.filter(ImageFilter.MaxFilter(k))


# ---------- fills ----------

def hgrad(color, x0, x1, lo=0.74, hi=1.10):
    """Cylinder shading across the car: darker sides, light center (light slightly from the left)."""
    img = Image.new('RGBA', (W * S, H * S), shade(color, lo))
    d = ImageDraw.Draw(img)
    a, b = s(x0), s(x1)
    for px in range(a, b + 1):
        t = (px - a) / max(1, b - a)
        t = t ** 1.15  # shift the highlight a bit to the left
        f = lo + (hi - lo) * math.sin(math.pi * t) ** 0.55
        d.line([(px, 0), (px, H * S)], fill=shade(color, f))
    return img


def vgrad(c0, c1, y0, y1):
    img = Image.new('RGBA', (W * S, H * S), c0[:3] + (255,))
    d = ImageDraw.Draw(img)
    a, b = s(y0), s(y1)
    for py in range(a, H * S):
        t = min(1.0, (py - a) / max(1, b - a))
        d.line([(0, py), (W * S, py)], fill=mix(c0, c1, t))
    return img


def paint(img, mask, fill, alpha=1.0):
    if isinstance(fill, tuple):
        layer = Image.new('RGBA', img.size, fill[:3] + (255,))
    else:
        layer = fill.copy()
    m = mask if alpha >= 1 else mask.point(lambda v: int(v * alpha))
    layer.putalpha(ImageChops.multiply(layer.getchannel('A'), m))
    img.alpha_composite(layer)


OUTLINE = (30, 30, 36)
TIRE = (24, 24, 28)
GLASS_TOP = (92, 122, 150)
GLASS_BOT = (26, 36, 52)
BUMPER = (48, 49, 55)
RED = (200, 26, 34)
RED_HI = (255, 120, 105)
LAMP = (238, 240, 228)


# ---------- shared parts ----------

def wheels(img, positions, half_w=4.5, half_l=10):
    for wx, wy in positions:
        paint(img, rect_mask(wx - half_w, wy - half_l, wx + half_w, wy + half_l, 3), TIRE)
        # a sliver of the rim catching the light
        paint(img, rect_mask(wx - 1, wy - half_l + 3, wx + 1, wy + half_l - 3, 1), (90, 92, 100), 0.6)


def mirrors(img, col, x0, x1, y):
    for side, ex in ((-1, x0), (1, x1)):
        mx0, mx1 = (ex - 6, ex + 1) if side < 0 else (ex - 1, ex + 6)
        m = rect_mask(mx0, y - 2.6, mx1, y + 2.6, 2.4)
        paint(img, grow(m, 0.8), OUTLINE)
        paint(img, m, shade(col, 0.95))
        paint(img, rect_mask(mx0 + 1, y + 0.4, mx1 - 1, y + 2.4, 1), shade(col, 0.6), 0.8)


def taillights(img, x0, x1, y0, y1, broken_right=False):
    for side in (-1, 1):
        lx0, lx1 = (x0, x0 + (x1 - x0)) if side < 0 else (x0, x1)
        if side < 0:
            a, b = x0, x0 + 12
        else:
            a, b = x1 - 12, x1
        m = rect_mask(a, y0, b, y1, 1.8)
        if broken_right and side > 0:
            paint(img, m, (70, 22, 24))
            paint(img, inter(m, line_mask([(a + 2, y0 + 1), (a + 6, y1 - 1), (b - 2, y0 + 1.5)], 0.6)),
                  (230, 120, 110), 0.8)
            continue
        paint(img, m, RED)
        paint(img, rect_mask(a + 1.5, y0 + 1, b - 1.5, y0 + (y1 - y0) * 0.55, 1.2), RED_HI, 0.75)


def headlights(img, x0, x1, y0, y1):
    for a, b in ((x0, x0 + 13), (x1 - 13, x1)):
        m = rect_mask(a, y0, b, y1, 2)
        paint(img, grow(m, 0.6), (80, 82, 90))
        paint(img, m, LAMP)
        paint(img, rect_mask(a + 2, y0 + 1, b - 2, y0 + (y1 - y0) * 0.5, 1.2), (255, 255, 255), 0.9)
    # amber indicators at the outer corners
    paint(img, rect_mask(x0, y1 - 1.6, x0 + 4, y1, 0.8), (255, 170, 40), 0.9)
    paint(img, rect_mask(x1 - 4, y1 - 1.6, x1, y1, 0.8), (255, 170, 40), 0.9)


def grille(img, x0, x1, y0, y1):
    paint(img, rect_mask(x0, y0, x1, y1, 1.5), (32, 34, 40))
    y = y0 + 1.3
    while y < y1 - 0.8:
        paint(img, rect_mask(x0 + 1, y, x1 - 1, y + 0.5), (78, 80, 90), 0.9)
        y += 1.6


def plate(img, cx, y0, y1, half=6.5):
    m = rect_mask(cx - half, y0, cx + half, y1, 0.8)
    paint(img, grow(m, 0.5), (60, 60, 66))
    paint(img, m, (236, 236, 226))
    paint(img, rect_mask(cx - half + 2, (y0 + y1) / 2 - 0.4, cx + half - 2, (y0 + y1) / 2 + 0.4), (90, 90, 100), 0.7)


def glass_fill(y0, y1):
    return vgrad(GLASS_TOP, GLASS_BOT, y0, y1)


def reflection(img, glass, y0, y1, x_shift=0):
    band = poly_mask([(CX - 22 + x_shift, y1), (CX - 14 + x_shift, y1), (CX + 2 + x_shift, y0), (CX - 6 + x_shift, y0)])
    paint(img, inter(glass, band), (255, 255, 255), 0.18)


def crack(img, cx, cy, size, clip):
    m = new_mask()
    d = ImageDraw.Draw(m)
    for ang, ln in ((-160, 1.0), (-110, 0.8), (-60, 1.1), (-15, 0.9), (30, 1.0), (80, 0.7), (140, 0.95), (200, 0.8)):
        a = math.radians(ang)
        r1 = size * ln
        mid = (cx + math.cos(a + 0.2) * r1 * 0.5, cy + math.sin(a + 0.2) * r1 * 0.5)
        end = (cx + math.cos(a) * r1, cy + math.sin(a) * r1)
        d.line([(s(cx), s(cy)), (s(mid[0]), s(mid[1])), (s(end[0]), s(end[1]))], fill=255, width=s(0.55))
    ring = [(cx + math.cos(math.radians(k)) * size * 0.45, cy + math.sin(math.radians(k)) * size * 0.4)
            for k in range(0, 361, 40)]
    d.line([(s(x), s(y)) for x, y in ring], fill=255, width=s(0.5))
    d.ellipse([s(cx - 1.4), s(cy - 1.4), s(cx + 1.4), s(cy + 1.4)], fill=255)
    paint(img, inter(m, clip), (225, 240, 250), 0.9)


def dent(img, clip, cx, cy, rx, ry):
    paint(img, inter(soft(ellipse_mask(cx - rx, cy - ry, cx + rx, cy + ry), 1.6), clip), (0, 0, 0), 0.2)
    paint(img, inter(soft(ellipse_mask(cx - rx * 0.6, cy - ry * 0.9, cx + rx * 0.2, cy - ry * 0.1), 0.8), clip),
          (255, 255, 255), 0.25)


def scratches(img, clip, pts_list):
    for pts in pts_list:
        paint(img, inter(line_mask(pts, 0.5), clip), (215, 215, 220), 0.85)


def smoke_layer(puffs):
    layer = Image.new('RGBA', (W * S, H * S), (0, 0, 0, 0))
    for x, y, r, g, a in puffs:
        paint(layer, soft(ellipse_mask(x - r, y - r, x + r, y + r), r * 0.35), (g, g, g + 4), a)
    return layer


# ---------- passenger cars ----------

CARS = {
    # glass: windshield start/end, rear window start/end (fractions of length from the front)
    'sedan':     {'color': (196, 34, 40), 'w': 58, 'L': 128, 'roof_w': 0.72,
                  'glass': (0.29, 0.42, 0.66, 0.76), 'axles': (0.18, 0.80)},
    'hatchback': {'color': (32, 138, 196), 'w': 56, 'L': 108, 'roof_w': 0.74,
                  'glass': (0.27, 0.40, 0.78, 0.88), 'axles': (0.20, 0.80)},
}


def draw_car(spec, face, damaged):
    """Draws the car facing up. face='rear' shows the rear end at the bottom;
    face='front' shows the front end at the top (the result is flipped later)."""
    img = Image.new('RGBA', (W * S, H * S), (0, 0, 0, 0))
    col, w, L = spec['color'], spec['w'], spec['L']
    x0, x1 = CX - w / 2, CX + w / 2
    yT, yB = CY - L / 2, CY + L / 2
    rear = face == 'rear'
    FACE = 9
    lift = -2.5 if rear else 2.5  # tall parts lean away from the camera

    def Y(f):
        return yT + f * L

    wheels(img, [(CX + sd * (w / 2 - 2), Y(a)) for a in spec['axles'] for sd in (-1, 1)])

    body = union(rect_mask(x0, yT, x1, CY + 12, w * 0.32), rect_mask(x0, CY - 12, x1, yB, w * 0.2))
    paint(img, grow(body, 1), OUTLINE)
    paint(img, body, hgrad(col, x0, x1))

    # Hood creases and a soft specular highlight on the hood
    ws0, ws1, rw0, rw1 = [Y(f) + lift for f in spec['glass']]
    for sd in (-1, 1):
        paint(img, line_mask([(CX + sd * w * 0.17, Y(0.05)), (CX + sd * w * 0.2, ws0 - 1.5)], 0.6), shade(col, 0.8), 0.7)
    paint(img, inter(soft(ellipse_mask(CX - 13, Y(0.04), CX - 3, ws0 - 3), 2.5), body), (255, 255, 255), 0.14)

    # Lamps seen from above at the far end of the car
    if rear:
        for a, b in ((x0 + 3, x0 + 13), (x1 - 13, x1 - 3)):
            paint(img, inter(rect_mask(a, yT + 1.5, b, yT + 5, 2), body), LAMP, 0.9)
    else:
        for a, b in ((x0 + 2, x0 + 12), (x1 - 12, x1 - 2)):
            paint(img, inter(rect_mask(a, yB - 4, b, yB - 1.2, 1.5), body), RED, 0.9)

    # The visible end face
    if rear:
        band = inter(body, rect_mask(x0 - 1, yB - FACE, x1 + 1, yB + 1))
        lid_y = yB - FACE
    else:
        band = inter(body, rect_mask(x0 - 1, yT - 1, x1 + 1, yT + FACE))
        lid_y = yT + FACE
    paint(img, band, hgrad(shade(col, 0.62), x0, x1, 0.8, 1.05))
    paint(img, inter(body, rect_mask(x0, lid_y - 0.7, x1, lid_y + 0.7)), shade(col, 1.35), 0.8)

    if rear:
        paint(img, inter(body, rect_mask(x0 - 1, yB - 3.2, x1 + 1, yB + 1)), hgrad(BUMPER, x0, x1, 0.8, 1.2))
        taillights(img, x0 + 2.5, x1 - 2.5, yB - FACE + 1.5, yB - 4, broken_right=damaged)
        plate(img, CX, yB - FACE + 1.6, yB - 3.6)
    else:
        paint(img, inter(body, rect_mask(x0 - 1, yT - 1, x1 + 1, yT + 3.2)), hgrad(BUMPER, x0, x1, 0.8, 1.2))
        headlights(img, x0 + 3, x1 - 3, yT + 3.8, yT + FACE - 1.2)
        grille(img, CX - 8, CX + 8, yT + 4, yT + FACE - 1.5)

    # Greenhouse: one glass shape, the roof on top leaves thin side windows visible
    cw = w * spec['roof_w']
    gw = w - 9
    glass = poly_mask([
        (CX - gw / 2, ws0), (CX + gw / 2, ws0),
        (CX + cw / 2 + 2.6, ws1), (CX + cw / 2 + 2.6, rw0),
        (CX + gw / 2 - 1, rw1), (CX - gw / 2 + 1, rw1),
        (CX - cw / 2 - 2.6, rw0), (CX - cw / 2 - 2.6, ws1),
    ], round_r=1.6)
    paint(img, grow(glass, 0.6), shade(col, 0.45), 0.9)
    paint(img, glass, glass_fill(ws0, rw1))
    reflection(img, glass, ws0, ws1)
    reflection(img, glass, rw0, rw1, x_shift=6)

    roof = rect_mask(CX - cw / 2, ws1 - 0.5, CX + cw / 2, rw0 + 0.5, 5)
    paint(img, roof, hgrad(col, CX - cw / 2, CX + cw / 2, 0.86, 1.14))
    paint(img, inter(soft(ellipse_mask(CX - cw / 2 + 3, ws1 + 2, CX + 2, (ws1 + rw0) / 2 + 2), 2.5), roof),
          (255, 255, 255), 0.28)
    # B-pillars across the side windows
    mid = (ws1 + rw0) / 2 + 1
    for sd in (-1, 1):
        a, b = sorted((CX + sd * cw / 2, CX + sd * (cw / 2 + 3)))
        paint(img, rect_mask(a, mid - 1.5, b, mid + 1.5), shade(col, 0.75))

    mirrors(img, col, x0, x1, ws0 + 1.5)

    smoke = None
    if damaged:
        crack(img, CX + 5, (rw0 + rw1) / 2 + 0.5, 9, glass)
        crack(img, CX - 8, (ws0 + ws1) / 2, 5, glass)
        dent(img, body, x0 + 9, Y(0.5), 5, 9)
        dent(img, body, x1 - 8, Y(0.12), 6, 5)
        scratches(img, body, [[(x0 + 3, Y(0.36)), (x0 + 9, Y(0.45)), (x0 + 11, Y(0.52))],
                              [(x1 - 4, Y(0.62)), (x1 - 10, Y(0.7))]])
        smoke = smoke_layer([(CX - 6, yT + 4, 9, 170, 0.55), (CX + 5, yT - 4, 8, 190, 0.45),
                             (CX - 2, yT - 12, 7, 205, 0.35)])
    return img, smoke


# ---------- box truck ----------

TRUCK = {'color': (246, 186, 36), 'cab_w': 62, 'box_w': 70, 'L': 152}


def draw_truck(face, damaged):
    img = Image.new('RGBA', (W * S, H * S), (0, 0, 0, 0))
    col = TRUCK['color']
    cw, bw, L = TRUCK['cab_w'], TRUCK['box_w'], TRUCK['L']
    yT, yB = CY - L / 2, CY + L / 2
    cab_end = yT + 42
    box0 = cab_end + 2
    rear = face == 'rear'
    lift = -2.0 if rear else 2.0

    cx0, cx1 = CX - cw / 2, CX + cw / 2
    bx0, bx1 = CX - bw / 2, CX + bw / 2
    wheels(img, [(CX + sd * (cw / 2 - 2), yT + 20) for sd in (-1, 1)] +
           [(CX + sd * (bw / 2 - 3), y) for y in (yB - 31, yB - 15) for sd in (-1, 1)], half_w=5, half_l=7.5)

    # Cab
    cab = union(rect_mask(cx0, yT, cx1, cab_end - 6, 12), rect_mask(cx0, yT + 14, cx1, cab_end, 4))
    paint(img, grow(cab, 1), OUTLINE)
    paint(img, cab, hgrad(col, cx0, cx1))
    paint(img, inter(soft(ellipse_mask(CX - 18, yT + 2, CX + 2, yT + 10), 2.5), cab), (255, 255, 255), 0.25)

    ws0, ws1 = yT + 10 + lift, yT + 19 + lift
    glass = poly_mask([(CX - cw / 2 + 4, ws0), (CX + cw / 2 - 4, ws0),
                       (CX + cw / 2 - 3, ws1 + 14), (CX - cw / 2 + 3, ws1 + 14)], round_r=1.2)
    paint(img, glass, glass_fill(ws0, ws1 + 6))
    reflection(img, glass, ws0, ws1)
    roof = rect_mask(cx0 + 6, ws1, cx1 - 6, cab_end - 1 + lift, 4)
    paint(img, roof, hgrad(col, cx0 + 6, cx1 - 6, 0.88, 1.15))
    # Air deflector on the cab roof
    paint(img, rect_mask(cx0 + 9, ws1 + 3, cx1 - 9, ws1 + 13, 4), shade(col, 1.12), 0.9)
    paint(img, rect_mask(cx0 + 9, ws1 + 11, cx1 - 9, ws1 + 13, 1), shade(col, 0.7), 0.8)
    mirrors(img, col, cx0, cx1, ws0 + 3)

    if not rear:
        band = inter(cab, rect_mask(cx0 - 1, yT - 1, cx1 + 1, yT + 10))
        paint(img, band, hgrad(shade(col, 0.62), cx0, cx1, 0.8, 1.05))
        paint(img, inter(cab, rect_mask(cx0 - 1, yT - 1, cx1 + 1, yT + 3.2)), hgrad(BUMPER, cx0, cx1, 0.8, 1.2))
        headlights(img, cx0 + 3, cx1 - 3, yT + 3.8, yT + 8.5)
        grille(img, CX - 11, CX + 11, yT + 3.6, yT + 9)

    # Cargo box
    box = rect_mask(bx0, box0, bx1, yB, 3)
    paint(img, grow(box, 1), OUTLINE)
    white = (234, 235, 240)
    paint(img, box, hgrad(white, bx0, bx1, 0.82, 1.04))
    roof_end = yB - 13 if rear else yB
    ry = box0 + 6
    while ry < roof_end - 3:
        paint(img, rect_mask(bx0 + 3, ry, bx1 - 3, ry + 0.8), (196, 198, 206), 0.9)
        ry += 11
    for a, b in ((bx0, bx0 + 2.2), (bx1 - 2.2, bx1)):
        paint(img, inter(box, rect_mask(a, box0, b, yB)), (176, 178, 188))
    # Company stripe along the roof edge facing the cab
    paint(img, inter(box, rect_mask(bx0, box0, bx1, box0 + 3)), shade(col, 0.95))
    if not rear:
        for a, b in ((bx0 + 2, bx0 + 8), (bx1 - 8, bx1 - 2)):
            paint(img, rect_mask(a, yB - 3.5, b, yB - 1.2, 1), RED, 0.9)

    if rear:
        doors = inter(box, rect_mask(bx0 - 1, yB - 13, bx1 + 1, yB + 1))
        paint(img, doors, hgrad((182, 185, 194), bx0, bx1, 0.82, 1.04))
        paint(img, inter(box, rect_mask(bx0, yB - 13.6, bx1, yB - 12.6)), (255, 255, 255), 0.8)
        paint(img, rect_mask(CX - 0.4, yB - 12.5, CX + 0.4, yB - 3.5), (110, 112, 122))
        for x in (CX - 9, CX + 9):
            paint(img, rect_mask(x - 0.6, yB - 12.5, x + 0.6, yB - 3.5), (128, 130, 140))
            paint(img, rect_mask(x - 1.6, yB - 9, x + 1.6, yB - 7.6, 0.6), (90, 92, 100))
        paint(img, inter(box, rect_mask(bx0 - 1, yB - 3.2, bx1 + 1, yB + 1)), hgrad(BUMPER, bx0, bx1, 0.8, 1.2))
        taillights(img, bx0 + 1.5, bx1 - 1.5, yB - 6.5, yB - 2.6, broken_right=damaged)
        plate(img, CX, yB - 3.0, yB - 0.4, half=5.5)

    smoke = None
    if damaged:
        crack(img, CX + 7, (ws0 + ws1) / 2 + 1, 6, glass)
        dent(img, box, bx1 - 8, yB - 24, 6, 10)
        dent(img, cab, cx0 + 8, yT + 8, 5, 4)
        scratches(img, box, [[(bx0 + 4, box0 + 30), (bx0 + 14, box0 + 44), (bx0 + 18, box0 + 46)],
                             [(bx0 + 6, box0 + 50), (bx0 + 16, box0 + 62)],
                             [(bx1 - 5, yB - 40), (bx1 - 14, yB - 30)]])
        smoke = smoke_layer([(CX + 4, yT + 4, 9, 170, 0.55), (CX - 5, yT - 4, 8, 190, 0.45),
                             (CX + 1, yT - 12, 7, 205, 0.35)])
    return img, smoke


# ---------- output ----------

def finish(car, smoke, face):
    if face == 'front':
        car = car.transpose(Image.FLIP_TOP_BOTTOM)
    shadow_a = Image.new('L', car.size, 0)
    shadow_a.paste(car.getchannel('A'), (s(2), s(5)))
    shadow_a = shadow_a.filter(ImageFilter.GaussianBlur(S * 2.5)).point(lambda v: int(v * 0.42))
    canvas = Image.new('RGBA', car.size, (0, 0, 0, 0))
    shadow = Image.new('RGBA', car.size, (10, 12, 20, 255))
    shadow.putalpha(shadow_a)
    canvas.alpha_composite(shadow)
    canvas.alpha_composite(car)
    if smoke is not None:
        canvas.alpha_composite(smoke)
    return canvas.resize((W, H), Image.LANCZOS)


def generate():
    variants = [('normal', 'rear', False), ('damaged', 'rear', True), ('oncoming', 'front', False)]
    for name in ('sedan', 'hatchback', 'truck'):
        for suffix, face, damaged in variants:
            if name == 'truck':
                car, smoke = draw_truck(face, damaged)
            else:
                car, smoke = draw_car(CARS[name], face, damaged)
            finish(car, smoke, face).save(os.path.join(OUT, '{}_{}.png'.format(name, suffix)))
    print('Cars generated: sedan/hatchback/truck x normal/damaged/oncoming')


if __name__ == '__main__':
    generate()
