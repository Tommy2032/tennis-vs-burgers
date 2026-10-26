import os
import math
from PIL import Image, ImageDraw

W, H = 256, 256
CX = W // 2

# Palette - Clean pastel aesthetic
SHIRT = (238, 235, 230, 255)
SHIRT_SHADOW = (212, 208, 202, 255)
SHORTS = (43, 76, 126, 255)
SHORTS_DARK = (33, 60, 100, 255)
HAIR = (74, 46, 27, 255)
HEADBAND = (112, 193, 179, 255)
BALL = (218, 232, 68, 255)
BALL_SEAM = (248, 252, 215, 220)
SKIN = (235, 198, 168, 255)
SKIN_SHADOW = (210, 170, 138, 255)
RACKET_FRAME = (68, 72, 82, 255)
RACKET_ACCENT = (205, 68, 58, 255)
RACKET_STRING = (240, 240, 240, 175)
GRIP_TAPE = (245, 245, 248, 255)
GRIP_LINE = (212, 212, 220, 255)
BUTT_CAP = (42, 44, 48, 255)
SHOES = (245, 245, 245, 255)
SHOES_DARK = (205, 210, 220, 255)
SOCKS = (232, 232, 232, 255)
COLLAR = (212, 216, 222, 255)

SCALE = 0.76
OFFSET_Y = 78

def get_rotated_pt(cx, cy, length, angle_deg):
    rad = math.radians(angle_deg)
    return cx + length * math.sin(rad), cy - length * math.cos(rad)

class ScaledDraw:
    def __init__(self, d):
        self.d = d
    def _pt(self, x, y):
        return (128 + (x - 128) * SCALE) * 2, (y + OFFSET_Y) * SCALE * 2
    def transform(self, x, y):
        return 128 + (x - 128) * SCALE, (y + OFFSET_Y) * SCALE
    def line(self, xy, **kw):
        kw['width'] = max(1, int(kw.get('width', 1) * 2 * SCALE))
        self.d.line([self._pt(x, y) for x, y in xy], **kw)
    def ellipse(self, xy, **kw):
        p1 = self._pt(xy[0], xy[1])
        p2 = self._pt(xy[2], xy[3])
        self.d.ellipse([p1[0], p1[1], p2[0], p2[1]], **kw)
    def polygon(self, xy, **kw):
        self.d.polygon([self._pt(x, y) for x, y in xy], **kw)
    def arc(self, xy, start, end, **kw):
        p1 = self._pt(xy[0], xy[1])
        p2 = self._pt(xy[2], xy[3])
        kw['width'] = max(1, int(kw.get('width', 1) * 2 * SCALE))
        self.d.arc([p1[0], p1[1], p2[0], p2[1]], start, end, **kw)

def draw_capsule(d, x1, y1, x2, y2, r, fill):
    d.line([(x1, y1), (x2, y2)], fill=fill, width=r * 2)
    d.ellipse([x1 - r, y1 - r, x1 + r, y1 + r], fill=fill)
    d.ellipse([x2 - r, y2 - r, x2 + r, y2 + r], fill=fill)

def draw_tapered_bone(d, x1, y1, x2, y2, r1, r2, col):
    angle = math.atan2(y2 - y1, x2 - x1)
    dx1 = r1 * math.sin(angle)
    dy1 = -r1 * math.cos(angle)
    dx2 = r2 * math.sin(angle)
    dy2 = -r2 * math.cos(angle)
    d.polygon([(x1 + dx1, y1 + dy1), (x2 + dx2, y2 + dy2), (x2 - dx2, y2 - dy2), (x1 - dx1, y1 - dy1)], fill=col)
    d.ellipse([x1 - r1, y1 - r1, x1 + r1, y1 + r1], fill=col)
    d.ellipse([x2 - r2, y2 - r2, x2 + r2, y2 + r2], fill=col)

def draw_sleeve(d, sh_x, sh_y, angle_deg, length=18, r1=12, r2=10):
    ex, ey = get_rotated_pt(sh_x, sh_y, length, angle_deg)
    draw_tapered_bone(d, sh_x, sh_y, ex, ey, r1, r2, SHIRT)
    rad = math.radians(angle_deg)
    ux, uy = math.cos(rad), math.sin(rad)
    d.line([(ex - (r2 - 1) * ux, ey - (r2 - 1) * uy), (ex + (r2 - 1) * ux, ey + (r2 - 1) * uy)], fill=SHIRT_SHADOW, width=2)
    return ex, ey

def draw_wristband(d, el_x, el_y, hand_x, hand_y, col=HEADBAND, width=9, length=5):
    # Wrist = Elbow + (Hand - Elbow) * 0.85
    wx = el_x + (hand_x - el_x) * 0.85
    wy = el_y + (hand_y - el_y) * 0.85

    dx = hand_x - el_x
    dy = hand_y - el_y
    dist = math.hypot(dx, dy)
    if dist < 1e-4:
        return wx, wy
    vx = dx / dist
    vy = dy / dist
    # Perpendicular unit vector
    ux = -vy
    uy = vx

    hw = width / 2
    hl = length / 2
    p1 = (wx - hw * ux - hl * vx, wy - hw * uy - hl * vy)
    p2 = (wx + hw * ux - hl * vx, wy + hw * uy - hl * vy)
    p3 = (wx + hw * ux + hl * vx, wy + hw * uy + hl * vy)
    p4 = (wx - hw * ux + hl * vx, wy - hw * uy + hl * vy)
    d.polygon([p1, p2, p3, p4], fill=col)
    d.line([(wx - hw * ux, wy - hw * uy), (wx + hw * ux, wy + hw * uy)], fill=(45, 50, 60, 220), width=1)
    return wx, wy

def draw_arm_full(d, sh_x, sh_y, angle1, angle2, len1, len2, thick1=10, thick2=8, sleeve_len=18):
    el_x, el_y = get_rotated_pt(sh_x, sh_y, len1, angle1)
    hand_x, hand_y = get_rotated_pt(el_x, el_y, len2, angle2)

    # 1. Skin bones
    draw_tapered_bone(d, el_x, el_y, hand_x, hand_y, thick2, thick2 - 2, SKIN)
    draw_tapered_bone(d, sh_x, sh_y, el_x, el_y, thick1, thick2, SKIN_SHADOW)

    # 2. Sleeve on upper arm
    draw_sleeve(d, sh_x, sh_y, angle1, length=sleeve_len, r1=thick1 + 3, r2=thick1 + 1)

    # 3. Hand pad
    hw = thick2 - 1
    d.ellipse([hand_x - hw, hand_y - hw, hand_x + hw, hand_y + hw], fill=SKIN)

    return el_x, el_y, hand_x, hand_y

def draw_racket(d, hx, hy, angle_deg, tilt_deg=0, throat_len=12, head_rx=13, head_ry=17):
    rad = math.radians(angle_deg)
    vx = math.sin(rad)
    vy = -math.cos(rad)
    ux = math.cos(rad)
    uy = math.sin(rad)

    # 1. Handle: sits strictly in the palm, butt cap immediately adjacent to base of hand
    butt_p = (hx - 6 * vx, hy - 6 * vy)
    top_p = (hx + 8 * vx, hy + 8 * vy)
    d.line([butt_p, top_p], fill=GRIP_TAPE, width=6)

    # Butt cap right at heel of hand (no protruding into forearm!)
    bc_x = hx - 6.5 * vx
    bc_y = hy - 6.5 * vy
    d.line([(bc_x - 3 * ux, bc_y - 3 * uy), (bc_x + 3 * ux, bc_y + 3 * uy)], fill=BUTT_CAP, width=3)

    # Grip overlap lines
    for step in [-3, 1, 5]:
        gx = hx + step * vx
        gy = hy + step * vy
        d.line([(gx - 2.5 * ux - 1.5 * vx, gy - 2.5 * uy - 1.5 * vy), (gx + 2.5 * ux + 1.5 * vx, gy + 2.5 * uy + 1.5 * vy)], fill=GRIP_LINE, width=1)

    # 2. Throat (Wishbone bridge)
    tx = hx + 8 * vx
    ty = hy + 8 * vy
    head_base_x = tx + throat_len * vx
    head_base_y = ty + throat_len * vy
    d.line([(tx - 2 * ux, ty - 2 * uy), (head_base_x - 4 * ux, head_base_y - 4 * uy)], fill=RACKET_FRAME, width=3)
    d.line([(tx + 2 * ux, ty + 2 * uy), (head_base_x + 4 * ux, head_base_y + 4 * uy)], fill=RACKET_FRAME, width=3)

    # 3. Head (Hoop with perspective tilt)
    head_cx = head_base_x + head_ry * vx
    head_cy = head_base_y + head_ry * vy

    tilt_rad = math.radians(tilt_deg)
    eff_rx = head_rx * math.cos(tilt_rad)
    eff_ry = head_ry

    num_pts = 32
    pts = []
    for i in range(num_pts):
        ang = math.radians(i * 360 / num_pts)
        dx = eff_rx * math.cos(ang)
        dy = eff_ry * math.sin(ang)
        px = head_cx + dx * ux + dy * vx
        py = head_cy + dx * uy + dy * vy
        pts.append((px, py))

    # Strings
    for s in [-9, -4.5, 0, 4.5, 9]:
        if abs(s) < eff_ry:
            span = eff_rx * math.sqrt(max(0, 1 - (s / eff_ry) ** 2)) * 0.92
            p1 = (head_cx + s * vx - span * ux, head_cy + s * vy - span * uy)
            p2 = (head_cx + s * vx + span * ux, head_cy + s * vy + span * uy)
            d.line([p1, p2], fill=RACKET_STRING, width=1)

    for m in [-7, -3.5, 0, 3.5, 7]:
        if abs(m) < eff_rx:
            span = eff_ry * math.sqrt(max(0, 1 - (m / eff_rx) ** 2)) * 0.92
            p1 = (head_cx + m * ux - span * vx, head_cy + m * uy - span * vy)
            p2 = (head_cx + m * ux + span * vx, head_cy + m * uy + span * vy)
            d.line([p1, p2], fill=RACKET_STRING, width=1)

    # Rim
    d.polygon(pts, outline=RACKET_FRAME, width=4)

    # Top bumper accent
    tip_x = head_cx + eff_ry * vx
    tip_y = head_cy + eff_ry * vy
    d.line([(tip_x - 4 * ux, tip_y - 4 * uy), (tip_x + 4 * ux, tip_y + 4 * uy)], fill=RACKET_ACCENT, width=3)

    return head_cx, head_cy

def draw_hand_over_grip(d, hx, hy, angle_deg, arm_in_angle):
    rad = math.radians(angle_deg)
    vx = math.sin(rad)
    vy = -math.cos(rad)
    ux = math.cos(rad)
    uy = math.sin(rad)

    hw = 5.5
    # Dorsal hand pad wrapping the grip
    d.ellipse([hx - hw, hy - hw, hx + hw, hy + hw], fill=SKIN)
    # Wrist contour connecting to incoming forearm
    in_rad = math.radians(arm_in_angle)
    in_vx = math.sin(in_rad)
    in_vy = -math.cos(in_rad)
    d.line([(hx - 3 * in_vx, hy - 3 * in_vy), (hx, hy)], fill=SKIN, width=6)

    # Knuckle ridge across dorsal surface
    d.line([(hx - 3.5 * ux, hy - 3.5 * uy), (hx + 3.5 * ux, hy + 3.5 * uy)], fill=SKIN_SHADOW, width=2)

    # Fingers curling around grip edge
    for step in [-2, 1, 4]:
        fx = hx + step * vx + 3.5 * ux
        fy = hy + step * vy + 3.5 * uy
        d.ellipse([fx - 2, fy - 2, fx + 2, fy + 2], fill=SKIN)

def draw_ball(d, x, y):
    d.ellipse([x - 7, y - 7, x + 7, y + 7], fill=BALL)
    d.arc([x - 6, y - 6, x + 6, y + 6], start=40, end=220, fill=BALL_SEAM, width=2)

def draw_left_hand_cupping_ball(d, wrist_x, wrist_y, ball_x, ball_y):
    draw_ball(d, ball_x, ball_y)
    d.ellipse([wrist_x - 5, wrist_y - 5, wrist_x + 5, wrist_y + 5], fill=SKIN)
    d.arc([ball_x - 7, ball_y - 5, ball_x + 5, ball_y + 7], start=75, end=255, fill=SKIN, width=4)
    d.ellipse([ball_x - 7, ball_y + 2, ball_x - 3, ball_y + 7], fill=SKIN)

def draw_legs(d, frame_idx, bob_y):
    waist_y = 170 + bob_y
    def draw_leg(side, is_lifted):
        x = CX - 22 if side == 'L' else CX + 22
        if is_lifted:
            draw_capsule(d, x, waist_y, x, 195, 14, SKIN_SHADOW)
            draw_capsule(d, x, 195, x, 210, 12, SOCKS)
            d.ellipse([x - 14, 210, x + 14, 225], fill=SHOES)
            d.ellipse([x - 12, 218, x + 12, 228], fill=SHOES_DARK)
        else:
            draw_capsule(d, x, waist_y, x, 210, 14, SKIN_SHADOW)
            draw_capsule(d, x, 210, x, 225, 12, SOCKS)
            d.ellipse([x - 14, 220, x + 14, 235], fill=SHOES)
            d.ellipse([x - 12, 230, x + 12, 240], fill=SHOES_DARK)

    if frame_idx == 0:
        draw_leg('L', False); draw_leg('R', True)
    elif frame_idx == 1:
        draw_leg('L', False); draw_leg('R', False)
    elif frame_idx == 2:
        draw_leg('L', True); draw_leg('R', False)
    elif frame_idx == 3:
        draw_leg('L', False); draw_leg('R', False)

def draw_shorts(d, bob_y):
    d.polygon([
        (CX - 52, 120 + bob_y),
        (CX + 52, 120 + bob_y),
        (CX + 56, 170 + bob_y),
        (CX + 10, 180 + bob_y),
        (CX, 160 + bob_y),
        (CX - 10, 180 + bob_y),
        (CX - 56, 170 + bob_y)
    ], fill=SHORTS)
    d.line([(CX - 52, 120 + bob_y), (CX + 52, 120 + bob_y)], fill=SHORTS_DARK, width=5)
    d.polygon([(CX - 42, 130 + bob_y), (CX - 24, 130 + bob_y), (CX - 24, 150 + bob_y), (CX - 33, 155 + bob_y), (CX - 42, 150 + bob_y)], fill=SHORTS_DARK)
    d.polygon([(CX + 24, 130 + bob_y), (CX + 42, 130 + bob_y), (CX + 42, 150 + bob_y), (CX + 33, 155 + bob_y), (CX + 24, 150 + bob_y)], fill=SHORTS_DARK)

def draw_torso(d, bob_y, l_sh, r_sh, spine_offset_x):
    upper_c = CX + spine_offset_x

    # Unified Torso and Shoulder silhouette with dynamic shoulder rise
    d.polygon([
        (l_sh[0], l_sh[1]),
        (upper_c - 20, 48 + bob_y),
        (upper_c + 20, 48 + bob_y),
        (r_sh[0], r_sh[1]),
        (CX + 50, 125 + bob_y),
        (CX - 50, 125 + bob_y)
    ], fill=SHIRT)

    # Base body mass
    d.ellipse([CX - 52, 85 + bob_y, CX + 52, 135 + bob_y], fill=SHIRT)
    # Upper back volume
    d.ellipse([upper_c - 44, 48 + bob_y, upper_c + 44, 98 + bob_y], fill=SHIRT)

    # Center spine seam
    d.line([(upper_c, 52 + bob_y), (CX, 130 + bob_y)], fill=SHIRT_SHADOW, width=2)

def draw_head_and_collar(d, bob_y, upper_c):
    # Collar (back view, curving around neck base)
    d.polygon([
        (upper_c - 24, 48 + bob_y),
        (upper_c, 44 + bob_y),
        (upper_c + 24, 48 + bob_y),
        (upper_c, 53 + bob_y)
    ], fill=COLLAR)

    # Neck
    draw_capsule(d, upper_c, 34 + bob_y, upper_c, 46 + bob_y, 11, SKIN_SHADOW)

    # Head Hair Base (solid haircut from behind)
    head_cx = upper_c
    d.ellipse([head_cx - 28, 8 + bob_y, head_cx + 28, 44 + bob_y], fill=HAIR)
    d.polygon([
        (head_cx - 24, 38 + bob_y),
        (head_cx + 24, 38 + bob_y),
        (head_cx + 15, 48 + bob_y),
        (head_cx - 15, 48 + bob_y)
    ], fill=HAIR)

    # Mint Headband across the back of the head
    d.polygon([
        (head_cx - 29, 25 + bob_y),
        (head_cx + 29, 25 + bob_y),
        (head_cx + 30, 33 + bob_y),
        (head_cx - 30, 33 + bob_y)
    ], fill=HEADBAND)

os.makedirs("assets/player", exist_ok=True)

# ── FRAME 0: IDLE / READY POSE ────────────────────────────────────────────────
def render_frame_idle():
    img = Image.new("RGBA", (W * 2, H * 2), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    sd = ScaledDraw(d)
    frame_idx = 0
    bob_y = [0, 3, 0, -3][frame_idx]
    upper_c = CX

    l_sh = (upper_c - 42, 68 + bob_y)
    r_sh = (upper_c + 42, 68 + bob_y)

    # 1. Legs & Shorts
    draw_legs(sd, frame_idx, bob_y)
    draw_shorts(sd, bob_y)

    # 2. Torso & Head
    draw_torso(sd, bob_y, l_sh, r_sh, 0)
    draw_head_and_collar(sd, bob_y, upper_c)

    # 3. Left Arm: hangs naturally along left flank, holding ball at hip
    el_x, el_y, lx, ly = draw_arm_full(sd, l_sh[0], l_sh[1], angle1=-170, angle2=178, len1=26, len2=24, thick1=11, thick2=9, sleeve_len=16)
    ball_pos = (lx - 2, ly + 4)
    draw_left_hand_cupping_ball(sd, lx, ly, ball_pos[0], ball_pos[1])

    # 4. Right Arm: hangs naturally along right flank, holding racket angled outward to right
    el_x, el_y, rx, ry = draw_arm_full(sd, r_sh[0], r_sh[1], angle1=170, angle2=155, len1=26, len2=24, thick1=11, thick2=9, sleeve_len=16)
    # Wristband strictly at wrist: Wrist = Elbow + (Hand - Elbow) * 0.85
    draw_wristband(sd, el_x, el_y, rx, ry)
    # Racket angled outward to the right (~30° perspective tilt)
    draw_racket(sd, rx, ry, angle_deg=130, tilt_deg=35, throat_len=12, head_rx=13, head_ry=17)
    # Hand overlay wrapping firmly OVER grip tape
    draw_hand_over_grip(sd, rx, ry, angle_deg=130, arm_in_angle=155)

    img.resize((W, H), Image.Resampling.LANCZOS).save("assets/player/player_idle_back.png")
    print("Saved player_idle_back.png")

# ── FRAME 1: TOSS POSE ────────────────────────────────────────────────────────
def render_frame_toss():
    img = Image.new("RGBA", (W * 2, H * 2), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    sd = ScaledDraw(d)
    frame_idx = 1
    bob_y = [0, 3, 0, -3][frame_idx]
    upper_c = CX + 4

    l_sh = (upper_c - 40, 56 + bob_y)
    r_sh = (upper_c + 42, 68 + bob_y)

    # 1. Legs & Shorts
    draw_legs(sd, frame_idx, bob_y)
    draw_shorts(sd, bob_y)

    # 2. Right Arm dropping racket behind right hip
    el_x, el_y, rx, ry = draw_arm_full(sd, r_sh[0], r_sh[1], angle1=165, angle2=178, len1=26, len2=24, thick1=11, thick2=9, sleeve_len=16)
    draw_wristband(sd, el_x, el_y, rx, ry)
    draw_racket(sd, rx, ry, angle_deg=178, tilt_deg=20, throat_len=12, head_rx=13, head_ry=17)
    draw_hand_over_grip(sd, rx, ry, angle_deg=178, arm_in_angle=178)

    # 3. Torso & Head
    draw_torso(sd, bob_y, l_sh, r_sh, 4)
    draw_head_and_collar(sd, bob_y, upper_c)

    # 4. Left Arm reaching high up-left to toss the ball
    _, _, lx, ly = draw_arm_full(sd, l_sh[0], l_sh[1], angle1=-32, angle2=-18, len1=28, len2=26, thick1=11, thick2=9, sleeve_len=16)
    # Ball hovering above fingers
    ball_x = lx - 4
    ball_y = ly - 16
    draw_ball(sd, ball_x, ball_y)

    img.resize((W, H), Image.Resampling.LANCZOS).save("assets/player/player_toss_back.png")
    print("Saved player_toss_back.png")

# ── FRAME 2: SMASH / IMPACT POSE ──────────────────────────────────────────────
def render_frame_strike():
    img = Image.new("RGBA", (W * 2, H * 2), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    sd = ScaledDraw(d)
    frame_idx = 2
    bob_y = [0, 3, 0, -3][frame_idx]
    upper_c = CX

    # Right shoulder rises dynamically with raised scapula
    l_sh = (upper_c - 42, 68 + bob_y)
    r_sh = (upper_c + 44, 48 + bob_y)

    # 1. Left Arm: hangs naturally downward along left flank, partially occluded by waist
    # Rendered BEFORE shorts & torso so it is naturally partially occluded by the waist contour!
    draw_arm_full(sd, l_sh[0], l_sh[1], angle1=-175, angle2=178, len1=24, len2=22, thick1=11, thick2=9, sleeve_len=16)

    # 2. Legs & Shorts (waist partially occludes left forearm)
    draw_legs(sd, frame_idx, bob_y)
    draw_shorts(sd, bob_y)

    # 3. Torso (Right shoulder slope rises dynamically towards r_sh)
    draw_torso(sd, bob_y, l_sh, r_sh, 0)
    draw_head_and_collar(sd, bob_y, upper_c)

    # 4. Right Arm: Extended up on the right side of the head, clear of head!
    el_x, el_y, rx, ry = draw_arm_full(sd, r_sh[0], r_sh[1], angle1=8, angle2=4, len1=30, len2=28, thick1=11, thick2=9, sleeve_len=18)

    # 5. Wristband clearly at the wrist immediately below the hand
    draw_wristband(sd, el_x, el_y, rx, ry)

    # 6. Racket extending high above head
    hx, hy = draw_racket(sd, rx, ry, angle_deg=4, tilt_deg=0, throat_len=12, head_rx=13, head_ry=17)

    # 7. Hand Overlay: gripping handle firmly from behind
    draw_hand_over_grip(sd, rx, ry, angle_deg=4, arm_in_angle=4)

    # 8. Tennis ball at the impact sweet spot
    ball_x = hx
    ball_y = hy - 4
    draw_ball(sd, ball_x, ball_y)

    # Calculate exact transformed Defold ball position
    tx, ty = sd.transform(ball_x, ball_y)
    dx = (tx - 128) * 0.75
    dy = (128 - ty) * 0.75
    print(f"STRIKE_BALL_POS_X={tx:.2f}")
    print(f"STRIKE_BALL_POS_Y={ty:.2f}")
    print(f"DEFOLD_HIT_OFFSET=vmath.vector3({dx:.0f}, {dy:.0f}, 0)")

    img.resize((W, H), Image.Resampling.LANCZOS).save("assets/player/player_strike_back.png")
    print("Saved player_strike_back.png")
    return tx, ty, dx, dy

# ── FRAME 3: FOLLOW-THROUGH / SWING POSE ──────────────────────────────────────
def render_frame_followthrough():
    img = Image.new("RGBA", (W * 2, H * 2), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    sd = ScaledDraw(d)
    frame_idx = 3
    bob_y = [0, 3, 0, -3][frame_idx]
    upper_c = CX - 4

    l_sh = (upper_c - 42, 68 + bob_y)
    r_sh = (upper_c + 42, 68 + bob_y - 4)

    # STRICT 2.5D OCCLUSION:
    # Right arm & racket move IN FRONT of the chest/abdomen (Z < torso).
    # Render limb & racket FIRST, so the torso and shorts are drawn OVER it!
    # Never draw forearm, hand, or racket crossing across shirt back fabric!

    # 1. Right Arm swinging across in front of the chest:
    # Hand reaches across to left side of chest/ribs, racket head extends past left contour
    el_x, el_y, rx, ry = draw_arm_full(sd, r_sh[0], r_sh[1], angle1=-140, angle2=-115, len1=28, len2=36, thick1=11, thick2=9, sleeve_len=18)
    draw_wristband(sd, el_x, el_y, rx, ry)
    # Racket head emerges past the left contour of the body pointing down-left
    draw_racket(sd, rx, ry, angle_deg=-115, tilt_deg=25, throat_len=16, head_rx=13, head_ry=17)
    draw_hand_over_grip(sd, rx, ry, angle_deg=-115, arm_in_angle=-115)

    # 2. Left Arm: hangs naturally along left flank / slightly behind
    draw_arm_full(sd, l_sh[0], l_sh[1], angle1=-170, angle2=178, len1=24, len2=22, thick1=11, thick2=9, sleeve_len=16)

    # 3. Legs & Shorts
    draw_legs(sd, frame_idx, bob_y)
    draw_shorts(sd, bob_y)

    # 4. Torso & Head (Drawn OVER the right arm: occludes all arm parts in front of chest!)
    draw_torso(sd, bob_y, l_sh, r_sh, -4)
    draw_head_and_collar(sd, bob_y, upper_c)

    img.resize((W, H), Image.Resampling.LANCZOS).save("assets/player/player_followthrough_back.png")
    print("Saved player_followthrough_back.png")

render_frame_idle()
render_frame_toss()
strike_ball_x, strike_ball_y, defold_dx, defold_dy = render_frame_strike()
render_frame_followthrough()
print(f"Recommended Defold HIT_OFFSET: vmath.vector3({defold_dx:.0f}, {defold_dy:.0f}, 0)")
print("All frames generated successfully!")
