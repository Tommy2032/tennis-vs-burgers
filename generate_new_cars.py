"""Generates 4 extra traffic cars in the style of generate_realistic_cars.py (96x200, facing up):
  ignis_khaki, ignis_brown (Suzuki Ignis, black roof), lancer (Mitsubishi Lancer Evolution IX),
  gazelle (GAZelle Next A64R city minibus).
Each gets <name>_normal (drives up, rear visible) and <name>_oncoming (drives down, front visible).
"""
import os
import sys
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import generate_realistic_cars as g
from generate_realistic_cars import (W, H, S, CX, CY, OUT, s, shade, new_mask, rect_mask, ellipse_mask, poly_mask,
                                     line_mask, soft, inter, union, grow, hgrad, paint, wheels, mirrors, taillights,
                                     headlights, grille, plate, glass_fill, reflection, OUTLINE, BUMPER, RED, LAMP)

SILVER = (186, 190, 198)
CARBON = (30, 31, 36)

IGNIS = {'w': 56, 'L': 102, 'roof_w': 0.86, 'glass': (0.23, 0.35, 0.80, 0.90), 'axles': (0.19, 0.79),
         'roof_col': (28, 28, 33), 'rails': True, 'flares': True, 'silver_front': True}
LANCER = {'color': (242, 112, 30), 'w': 58, 'L': 134, 'roof_w': 0.70, 'glass': (0.29, 0.42, 0.68, 0.78),
          'axles': (0.17, 0.80), 'vents': True, 'splitter': True, 'wing': True, 'rims': True}


def draw_passenger(spec, face, damaged=False):
    img = Image.new('RGBA', (W * S, H * S), (0, 0, 0, 0))
    col, w, L = spec['color'], spec['w'], spec['L']
    x0, x1 = CX - w / 2, CX + w / 2
    yT, yB = CY - L / 2, CY + L / 2
    rear = face == 'rear'
    FACE = 8 if spec.get('flares') else 9
    lift = -2.5 if rear else 2.5

    def Y(f):
        return yT + f * L

    wpos = [(CX + sd * (w / 2 - 2), Y(a)) for a in spec['axles'] for sd in (-1, 1)]
    wheels(img, wpos)

    rf, rr = (w * 0.26, w * 0.14) if spec.get('flares') else (w * 0.32, w * 0.2)
    body = union(rect_mask(x0, yT, x1, CY + 12, rf), rect_mask(x0, CY - 12, x1, yB, rr))
    paint(img, grow(body, 1), OUTLINE)
    paint(img, body, hgrad(col, x0, x1))
    # metallic sheen along the left shoulder
    paint(img, inter(soft(rect_mask(x0 + 4, yT + 6, x0 + 9, yB - 8, 2), 2.0), body), (255, 255, 255), 0.13)

    ws0, ws1, rw0, rw1 = [Y(f) + lift for f in spec['glass']]
    for sd in (-1, 1):
        paint(img, line_mask([(CX + sd * w * 0.17, Y(0.05)), (CX + sd * w * 0.2, ws0 - 1.5)], 0.6), shade(col, 0.8), 0.7)
    paint(img, inter(soft(ellipse_mask(CX - 13, Y(0.04), CX - 3, ws0 - 3), 2.5), body), (255, 255, 255), 0.18)

    # Evo hood vents
    if spec.get('vents'):
        for sd in (-1, 1):
            for k in range(2):
                ya = Y(0.09) + k * 6
                slot = poly_mask([(CX + sd * 4, ya + 5), (CX + sd * 14, ya), (CX + sd * 14, ya + 2.6), (CX + sd * 4, ya + 7.6)])
                paint(img, inter(slot, body), (16, 16, 20))
                paint(img, inter(line_mask([(CX + sd * 4, ya + 7.8), (CX + sd * 14, ya + 2.8)], 0.5), body), shade(col, 1.2), 0.7)

    # Lamps at the far end
    if rear:
        for a, b in ((x0 + 3, x0 + 13), (x1 - 13, x1 - 3)):
            paint(img, inter(rect_mask(a, yT + 1.5, b, yT + 5, 2), body), LAMP, 0.9)
    else:
        for a, b in ((x0 + 2, x0 + 12), (x1 - 12, x1 - 2)):
            paint(img, inter(rect_mask(a, yB - 4, b, yB - 1.2, 1.5), body), RED, 0.9)

    # Visible end face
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
        bumper = SILVER if spec.get('silver_front') else shade(col, 0.55) if spec.get('splitter') else BUMPER
        paint(img, inter(body, rect_mask(x0 - 1, yT - 1, x1 + 1, yT + 3.4)), hgrad(bumper, x0, x1, 0.8, 1.15))
        if spec.get('silver_front'):
            paint(img, inter(body, rect_mask(CX - 8, yT + 0.6, CX + 8, yT + 2.4, 0.8)), (30, 32, 38))
        headlights(img, x0 + 3, x1 - 3, yT + 3.8, yT + FACE - 1.2)
        if not spec.get('silver_front'):
            grille(img, CX - 8, CX + 8, yT + 4, yT + FACE - 1.5)
        else:
            grille(img, CX - 6, CX + 6, yT + 4.2, yT + FACE - 1.6)
    if rear and spec.get('silver_front'):
        paint(img, inter(body, rect_mask(x0 + 5, yT - 0.5, x1 - 5, yT + 2.2, 0.8)), SILVER, 0.95)

    # Black wheel arch flares (Ignis)
    if spec.get('flares'):
        for wx, wy in wpos:
            sd = -1 if wx < CX else 1
            a, b = (x0 - 1.6, x0 + 4.6) if sd < 0 else (x1 - 4.6, x1 + 1.6)
            m = rect_mask(a, wy - 11, b, wy + 11, 3)
            paint(img, grow(m, 0.6), OUTLINE)
            paint(img, m, hgrad((40, 41, 46), a, b, 0.8, 1.2))
    if spec.get('rims'):
        for wx, wy in wpos:
            sd = -1 if wx < CX else 1
            a = x0 - 2.2 if sd < 0 else x1 + 0.7
            paint(img, rect_mask(a, wy - 6, a + 1.5, wy + 6, 0.7), (62, 64, 72), 0.95)

    # Greenhouse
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
    roof_col = spec.get('roof_col')
    if roof_col:
        paint(img, grow(roof, 0.7), OUTLINE)
        paint(img, roof, hgrad(roof_col, CX - cw / 2, CX + cw / 2, 0.85, 1.35))
        paint(img, inter(soft(ellipse_mask(CX - cw / 2 + 3, ws1 + 2, CX + 2, (ws1 + rw0) / 2 + 2), 2.5), roof),
              (255, 255, 255), 0.16)
    else:
        paint(img, roof, hgrad(col, CX - cw / 2, CX + cw / 2, 0.86, 1.14))
        paint(img, inter(soft(ellipse_mask(CX - cw / 2 + 3, ws1 + 2, CX + 2, (ws1 + rw0) / 2 + 2), 2.5), roof),
              (255, 255, 255), 0.28)
    if spec.get('rails'):
        for sd in (-1, 1):
            rx = CX + sd * cw * 0.34
            paint(img, rect_mask(rx - 1.3, ws1 + 1.5, rx + 1.3, rw0 - 1.5, 1), (70, 72, 80))
            paint(img, rect_mask(rx - 0.7, ws1 + 1.8, rx + 0.2, rw0 - 1.8, 0.4), SILVER)
            for ry in (ws1 + 1.5, rw0 - 3):
                paint(img, rect_mask(rx - 1.9, ry, rx + 1.9, ry + 1.5, 0.5), (120, 124, 132))
    mid = (ws1 + rw0) / 2 + 1
    for sd in (-1, 1):
        a, b = sorted((CX + sd * cw / 2, CX + sd * (cw / 2 + 3)))
        paint(img, rect_mask(a, mid - 1.5, b, mid + 1.5), shade(roof_col or col, 0.8))

    mirrors(img, spec.get('mirror_col', col), x0, x1, ws0 + 1.5)

    # Evo splitter and rear wing
    if spec.get('splitter'):
        m = rect_mask(x0 - 0.5, yT - 1.6, x1 + 0.5, yT + 0.8, 1.2)
        paint(img, grow(m, 0.6), OUTLINE)
        paint(img, m, hgrad(shade(col, 0.5), x0, x1, 0.8, 1.2))
    if spec.get('wing'):
        wy0, wy1 = yB - 21 + lift, yB - 9.5 + lift
        ex0, ex1 = x0 + 0.5, x1 - 0.5
        paint(img, soft(rect_mask(ex0 + 2, wy1, ex1 - 2, wy1 + 5, 2), 1.4), (0, 0, 0), 0.4)
        for sd in (-1, 1):
            sx = CX + sd * 11
            paint(img, rect_mask(sx - 1.2, wy1 - 1, sx + 1.2, wy1 + 3), (18, 18, 22))
        plane = rect_mask(ex0, wy0, ex1, wy1, 1.6)
        paint(img, grow(plane, 0.8), OUTLINE)
        paint(img, plane, hgrad(CARBON, ex0, ex1, 0.85, 1.45))
        paint(img, rect_mask(ex0 + 1.5, wy0 + 0.8, ex1 - 1.5, wy0 + 1.8, 0.5), (110, 114, 126), 0.8)
        paint(img, rect_mask(ex0 + 1.5, wy1 - 1.6, ex1 - 1.5, wy1 - 0.8, 0.5), (8, 8, 10), 0.7)
        for a, b in ((ex0 - 0.2, ex0 + 2.4), (ex1 - 2.4, ex1 + 0.2)):
            ep = rect_mask(a, wy0 - 2.4, b, wy1 + 2.4, 0.9)
            paint(img, grow(ep, 0.5), OUTLINE)
            paint(img, ep, (44, 45, 52))
    smoke = None
    if damaged:
        g.crack(img, CX + 4, (rw0 + rw1) / 2 + 0.5, 6, glass)
        g.crack(img, CX - 8, (ws0 + ws1) / 2, 5, glass)
        g.dent(img, body, x0 + 9, Y(0.5), 5, 9)
        g.dent(img, body, x1 - 8, Y(0.12), 6, 5)
        g.scratches(img, body, [[(x0 + 3, Y(0.36)), (x0 + 9, Y(0.45)), (x0 + 11, Y(0.52))],
                                [(x1 - 4, Y(0.62)), (x1 - 10, Y(0.7))]])
        smoke = g.smoke_layer([(CX - 6, yT + 4, 9, 170, 0.55), (CX + 5, yT - 4, 8, 190, 0.45),
                               (CX - 2, yT - 12, 7, 205, 0.35)])
    return img, smoke


def draw_gazelle(face):
    img = Image.new('RGBA', (W * S, H * S), (0, 0, 0, 0))
    w, L = 60, 172
    x0, x1 = CX - w / 2, CX + w / 2
    yT, yB = CY - L / 2, CY + L / 2
    rear = face == 'rear'
    lift = -2.0 if rear else 2.0
    white = (240, 241, 245)
    FACE = 11

    wheels(img, [(CX + sd * (w / 2 - 2), y) for y in (yT + 32, yB - 31) for sd in (-1, 1)], half_w=5, half_l=8.5)

    body = union(rect_mask(x0, yT, x1, yT + 40, 11), rect_mask(x0, yT + 20, x1, yB, 3.5))
    paint(img, grow(body, 1), OUTLINE)
    paint(img, body, hgrad(white, x0, x1, 0.8, 1.05))

    # Hood + windshield
    ws0, ws1 = yT + 13 + lift, yT + 29 + lift
    hood_hi = inter(soft(ellipse_mask(CX - 20, yT + 1, CX - 2, yT + 11), 2.2), body)
    paint(img, hood_hi, (255, 255, 255), 0.5)
    gw = w - 8
    glass = poly_mask([(CX - gw / 2 + 2, ws0), (CX + gw / 2 - 2, ws0), (CX + gw / 2 + 0.5, ws1), (CX - gw / 2 - 0.5, ws1)],
                      round_r=1.2)
    paint(img, grow(glass, 0.6), (150, 154, 164), 0.9)
    paint(img, glass, glass_fill(ws0, ws1))
    reflection(img, glass, ws0, ws1, x_shift=-2)

    # Roof
    r0, r1 = ws1 + 1, yB - 3 + (lift if rear else 0)
    roof_x0, roof_x1 = x0 + 5.5, x1 - 5.5
    # side windows (dark strips along the flanks, broken by pillars)
    sy = r0 + 1
    while sy < r1 - 6:
        for a, b in ((x0 + 1.0, x0 + 5.4), (x1 - 5.4, x1 - 1.0)):
            paint(img, inter(body, rect_mask(a, sy, b, min(sy + 17, r1 - 3), 1)), (34, 44, 60))
            paint(img, inter(body, rect_mask(a, sy, b, sy + 1.2)), (96, 118, 140), 0.6)
        sy += 20
    roof = rect_mask(roof_x0, r0, roof_x1, r1, 3.5)
    paint(img, grow(roof, 0.6), (172, 176, 186), 0.9)
    paint(img, roof, hgrad(white, roof_x0, roof_x1, 0.9, 1.08))
    ry = r0 + 8
    while ry < r1 - 4:
        paint(img, inter(roof, rect_mask(roof_x0, ry, roof_x1, ry + 0.8)), (196, 200, 210), 0.9)
        ry += 12
    # Roof hatches / vents
    for hy, hh, hw in ((r0 + 28, 17, 17), (r0 + 70, 11, 15)):
        hm = rect_mask(CX - hw / 2, hy, CX + hw / 2, hy + hh, 2)
        paint(img, grow(hm, 0.7), (150, 154, 164))
        paint(img, hm, hgrad((226, 229, 236), CX - hw / 2, CX + hw / 2, 0.88, 1.08))
        paint(img, rect_mask(CX - hw / 2 + 2, hy + 2, CX + hw / 2 - 2, hy + hh - 2, 1.2), (206, 210, 220), 0.9)
        paint(img, rect_mask(CX - hw / 2 + 1, hy + 0.6, CX + hw / 2 - 1, hy + 1.4, 0.4), (255, 255, 255), 0.9)

    mirrors(img, white, x0 - 0.5, x1 + 0.5, ws0 + 3)

    # Front end (visible when it drives down)
    if not rear:
        band = inter(body, rect_mask(x0 - 1, yT - 1, x1 + 1, yT + 10))
        paint(img, band, hgrad((196, 198, 206), x0, x1, 0.8, 1.05))
        paint(img, inter(body, rect_mask(x0 - 1, yT - 1, x1 + 1, yT + 4)), hgrad((70, 72, 78), x0, x1, 0.8, 1.2))
        headlights(img, x0 + 3, x1 - 3, yT + 4.4, yT + 9)
        paint(img, rect_mask(CX - 10, yT + 4.4, CX + 10, yT + 9, 1.2), (30, 32, 36))
        paint(img, rect_mask(CX - 8, yT + 6.4, CX + 8, yT + 7.1), (96, 100, 110), 0.9)
        paint(img, rect_mask(CX - 2, yT + 5.2, CX + 2, yT + 6.2, 0.4), (170, 174, 184), 0.9)
        # red rear lamps at the far end
        for a, b in ((x0 + 1.5, x0 + 5), (x1 - 5, x1 - 1.5)):
            paint(img, inter(rect_mask(a, yB - 6, b, yB - 1.5, 1.2), body), RED, 0.95)
    else:
        paint(img, inter(body, rect_mask(x0 - 1, yT - 1, x1 + 1, yT + 3)), hgrad((70, 72, 78), x0, x1, 0.8, 1.2))
        # rear face
        band = inter(body, rect_mask(x0 - 1, yB - FACE, x1 + 1, yB + 1))
        paint(img, band, hgrad((200, 202, 210), x0, x1, 0.8, 1.05))
        paint(img, inter(body, rect_mask(x0, yB - FACE - 0.6, x1, yB - FACE + 0.6)), (255, 255, 255), 0.85)
        win = rect_mask(CX - 20, yB - FACE + 1.5, CX + 20, yB - 4.2, 1.5)
        paint(img, grow(win, 0.5), (110, 114, 124))
        paint(img, win, glass_fill(yB - FACE + 1.5, yB - 4))
        paint(img, rect_mask(CX - 0.5, yB - FACE + 1.5, CX + 0.5, yB - 1.5), (130, 134, 144))
        for a, b in ((x0 + 1.5, x0 + 5), (x1 - 5, x1 - 1.5)):
            lm = rect_mask(a, yB - FACE + 1, b, yB - 3.5, 1.2)
            paint(img, lm, RED)
            paint(img, rect_mask(a + 0.7, yB - FACE + 1.6, b - 0.9, yB - 6.5, 0.6), (255, 130, 112), 0.7)
        paint(img, inter(body, rect_mask(x0 - 1, yB - 3.2, x1 + 1, yB + 1)), hgrad(BUMPER, x0, x1, 0.8, 1.2))
        plate(img, CX, yB - 4.4, yB - 1.4, half=5.5)
    return img, None


def make_all():
    out = []
    for name, color in (('ignis_khaki', (126, 130, 106)), ('ignis_brown', (90, 62, 43))):
        spec = dict(IGNIS, color=color)
        out.append((name, spec))
    return out


def generate():
    variants = [('normal', 'rear', False), ('oncoming', 'front', False), ('damaged', 'rear', True)]
    for name, spec in make_all() + [('lancer', LANCER), ('gazelle', None)]:
        for suffix, face, damaged in variants:
            if name == 'gazelle':
                if damaged:
                    continue  # the minibus is never parked
                car, smoke = draw_gazelle(face)
            else:
                car, smoke = draw_passenger(spec, face, damaged)
            g.finish(car, smoke, face).save(os.path.join(OUT, '{}_{}.png'.format(name, suffix)))
    print('New cars generated')


if __name__ == '__main__':
    generate()


