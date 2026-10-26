"""Headlight beam of the Free Play oncoming cars -> assets/traffic/car_beam.png (128 x 880 RGBA, the 440 px beam in the lower half).
Top = at the car's nose, bottom = the tip. Warm white, widening and fading away from the car. Not part of the build."""
from PIL import Image
import math

W, H = 128, 440
img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
px = img.load()

def smooth(a, b, x):
    t = max(0.0, min(1.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)

for y in range(H):
    u = y / (H - 1)
    half = 26 + (62 - 26) * u                         # cone widens away from the car
    along = (1 - u) ** 1.25 * 0.92                    # strong at the nose, gone at the tip
    along *= smooth(0.0, 0.03, u) * 0.0 + 1.0
    for x in range(W):
        dx = abs(x - (W - 1) / 2) / half
        if dx >= 1:
            continue
        across = 1 - smooth(0.25, 1.0, dx)
        core = 0.35 * math.exp(-((dx / 0.45) ** 2)) * (1 - u)   # brighter core
        a = min(1.0, (across * along + core * across))
        r, g, b = 255, 244 - int(30 * u), 190 - int(60 * u)
        px[x, y] = (r, g, b, int(255 * a))

# Padded: the nose is the CENTRE of the 128 x 880 image (the beam fills the lower half), so traffic_car.script can
# stretch the sprite along y (beam_k) for fast cars without moving the nose end.
out = Image.new("RGBA", (W, H * 2), (0, 0, 0, 0))
out.paste(img, (0, H))
out.save("assets/traffic/car_beam.png")
print("ok", out.size)
