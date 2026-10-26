"""
generate_player_frames.py
Generates 5 back-view frames of the chubby tennis player in minimalist pastel style.
Run: python generate_player_frames.py
"""
import math
from PIL import Image, ImageDraw

W, H = 256, 256
CX = W // 2

SKIN   = (255, 195, 165, 255)
SKIN_D = (225, 160, 135, 255)
SHIRT  = (255, 255, 255, 255)
SHIRT_D= (215, 225, 235, 255)
SHORT  = (50,  90, 170, 255)
BAND   = (100, 215, 190, 255)
HAIR   = (65,  45,  25, 255)
SOCK   = (240, 240, 240, 255)
SHOE   = (50,  50,  50, 255)
RACKET = (85,  60,  30, 255)
STRING = (220, 220, 150, 200)
BALL   = (180, 220, 50,  255)
OUTLINE= (40,  40,  40, 255)


def draw_body(d):
    """Shared chubby body (back view)."""
    # Legs
    d.rounded_rectangle([CX-45, 160, CX-15, 228], radius=14, fill=SHORT)
    d.rounded_rectangle([CX+15, 160, CX+45, 228], radius=14, fill=SHORT)
    # Socks
    d.rectangle([CX-45, 220, CX-15, 240], fill=SOCK)
    d.rectangle([CX+15, 220, CX+45, 240], fill=SOCK)
    # Shoes
    d.rounded_rectangle([CX-50, 232, CX-10, 248], radius=8, fill=SHOE)
    d.rounded_rectangle([CX+10, 232, CX+50, 248], radius=8, fill=SHOE)
    # Plump torso
    d.ellipse([CX-62, 80, CX+62, 175], fill=SHIRT)
    # Body shading stripe
    d.ellipse([CX-30, 100, CX+30, 170], fill=SHIRT_D)
    # Headband
    d.ellipse([CX-35, 38, CX+35, 80], fill=SKIN)
    d.rectangle([CX-37, 52, CX+37, 64], fill=BAND)
    # Back of head / hair
    d.ellipse([CX-34, 22, CX+34, 62], fill=HAIR)


def racket(d, hx, hy, angle_deg, head_only=False):
    """Draw racket at head position hx, hy with angle in degrees (0=up)."""
    ar = math.radians(angle_deg)
    # Shaft
    sx = hx - int(math.sin(ar) * 44)
    sy = hy + int(math.cos(ar) * 44)
    d.line([(hx, hy), (sx, sy)], fill=RACKET, width=7)
    # Head oval
    rx, ry = 18, 24
    d.ellipse([hx-rx, hy-ry, hx+rx, hy+ry], outline=RACKET, width=5)
    # Strings (3x3)
    for i in [-9, 0, 9]:
        d.line([(hx+i, hy-ry+4), (hx+i, hy+ry-4)], fill=STRING, width=2)
        d.line([(hx-rx+4, hy+i), (hx+rx-4, hy+i)], fill=STRING, width=2)


def ball_sprite(d, bx, by, r=11):
    d.ellipse([bx-r, by-r, bx+r, by+r], fill=BALL, outline=(140, 180, 30, 255), width=2)


def make_frame():
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    return img, d


# ── Frame 1: IDLE ─────────────────────────────────────────────────────────────
img, d = make_frame()
draw_body(d)
# Right arm down + racket resting (45° outward, head at ~hip right)
d.line([(CX+28, 115), (CX+62, 148)], fill=SKIN_D, width=16)   # arm
racket(d, CX+68, 154, 30)
# Left arm down + ball in hand
d.line([(CX-28, 115), (CX-62, 148)], fill=SKIN_D, width=16)   # arm
ball_sprite(d, CX-68, 155)
img.save("assets/player_back_idle.png")

# ── Frame 2: TOSS ─────────────────────────────────────────────────────────────
img, d = make_frame()
draw_body(d)
# Right arm cocked back (racket behind shoulder)
d.line([(CX+28, 115), (CX+60, 100)], fill=SKIN_D, width=16)
racket(d, CX+65, 94, -20)
# Left arm raised, releasing ball
d.line([(CX-28, 115), (CX-40, 60)], fill=SKIN_D, width=16)
d.ellipse([CX-52, 42, CX-52+8, 42+8], fill=SKIN_D)   # open hand
ball_sprite(d, CX-38, 28)                             # ball mid-air
img.save("assets/player_back_toss.png")

# ── Frame 3: WINDUP ───────────────────────────────────────────────────────────
img, d = make_frame()
draw_body(d)
# Right arm fully pulled back over shoulder
d.line([(CX+28, 115), (CX+50, 80)], fill=SKIN_D, width=16)
racket(d, CX+52, 66, -45)
# Left arm following through
d.line([(CX-28, 115), (CX-50, 95)], fill=SKIN_D, width=16)
ball_sprite(d, CX-20, 12)                             # ball near peak
img.save("assets/player_back_windup.png")

# ── Frame 4: HIT ──────────────────────────────────────────────────────────────
img, d = make_frame()
draw_body(d)
# Right arm fully extended upward, racket at peak contact
d.line([(CX+28, 115), (CX+45, 52)], fill=SKIN_D, width=16)
racket(d, CX+48, 30, 5)                               # racket head high
ball_sprite(d, CX+48, 6)                              # ball at contact ← spawn here
# Left arm counterbalance
d.line([(CX-28, 115), (CX-55, 90)], fill=SKIN_D, width=16)
img.save("assets/player_back_hit.png")

# ── Frame 5: FOLLOW-THROUGH ───────────────────────────────────────────────────
img, d = make_frame()
draw_body(d)
# Right arm swept across body to left
d.line([(CX+28, 115), (CX-28, 90)], fill=SKIN_D, width=16)
racket(d, CX-42, 80, 140)
# Left arm for balance
d.line([(CX-28, 115), (CX+20, 105)], fill=SKIN_D, width=16)
img.save("assets/player_back_followthrough.png")

print("All 5 frames saved to assets/:")
for name in ["player_back_idle", "player_back_toss", "player_back_windup",
             "player_back_hit", "player_back_followthrough"]:
    print(f"  assets/{name}.png")
