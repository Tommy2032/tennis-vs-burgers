"""
generate_wave_frames.py
Generates 8 individual wave frame PNGs (128x1280px each) for a Defold atlas animation.
The foam edge surges right (frames 1-4) then recedes (frames 5-8) for a seamless ping-pong loop.
Also saves wave_spritesheet.png (128x10240) as a preview.
"""
import math
import random
from PIL import Image, ImageFilter

FRAME_W   = 128
FRAME_H   = 1280
N_FRAMES  = 8
OUT_DIR   = "assets"

# Water base colour (deep translucent teal)
WATER_R, WATER_G, WATER_B = 28, 120, 168

def make_frame(frame_idx: int) -> Image.Image:
    """
    frame_idx 0..N_FRAMES-1.
    Frames 0-3: surge right (foam edge moves rightward + turbulence grows).
    Frames 4-7: recede left (foam edge pulls back + turbulence calms).
    Ping-pong playback makes it seamless without needing frame 0 == frame 7.
    """
    rng = random.Random(frame_idx * 137)   # deterministic per frame

    # Normalised surge progress: 0.0 (fully receded) -> 1.0 (fully surged)
    # frames 0-3 go 0->1, frames 4-7 go back 1->0
    if frame_idx <= N_FRAMES // 2:
        surge_t = frame_idx / (N_FRAMES // 2)
    else:
        surge_t = 1.0 - (frame_idx - N_FRAMES // 2) / (N_FRAMES // 2)

    # How far the foam tongue extends onto the sand
    surge_px    = surge_t * 22          # 0 to 22 px
    turbulence  = 4 + surge_t * 12     # amplitude of jagged noise

    img     = Image.new("RGBA", (FRAME_W, FRAME_H), (0, 0, 0, 0))
    pixels  = img.load()

    for y in range(FRAME_H):
        # Base foam edge: sine waves that tile perfectly (periods divide FRAME_H)
        edge_wave  = math.sin(y / FRAME_H * 2 * math.pi * 2.0) * 10
        edge_wave += math.sin(y / FRAME_H * 2 * math.pi * 5.0) * 5
        edge_wave += math.sin(y / FRAME_H * 2 * math.pi * 11.0) * 3

        # Per-frame surge offset
        edge_x = 72 + edge_wave + surge_px

        for x in range(FRAME_W):
            dist = x - edge_x

            if dist < -20:
                # Deep water body
                depth = min(1.0, (-dist - 20) / 30)
                alpha = int(180 + depth * 55)
                pixels[x, y] = (WATER_R, WATER_G, WATER_B, alpha)

            elif dist < 0:
                # Foam build-up: water shading into white
                t = (dist + 20) / 20         # 0 (sea) -> 1 (edge)
                r = int(WATER_R + t * (240 - WATER_R))
                g = int(WATER_G + t * (250 - WATER_G))
                b = int(WATER_B + t * (255 - WATER_B))
                alpha = int(140 + t * 115)
                pixels[x, y] = (
                    min(255, r), min(255, g), min(255, b), min(255, alpha)
                )

            elif dist < turbulence:
                # Foam tongue on sand: jagged, bright white
                jagged = rng.uniform(0.3, 1.0)
                t      = 1.0 - dist / turbulence
                alpha  = int(t * jagged * 220)
                bright = int(220 + t * 35)
                pixels[x, y] = (bright, bright, 255, min(255, alpha))

            # else: transparent dry sand

    # Slight blur for organic softness
    return img.filter(ImageFilter.GaussianBlur(radius=1.0))


if __name__ == "__main__":
    frames = []
    for i in range(N_FRAMES):
        frame = make_frame(i)
        path  = f"{OUT_DIR}/wave_frame_{i+1:02d}.png"
        frame.save(path)
        frames.append(frame)
        print(f"  Saved {path}")

    # Stitch spritesheet (vertical) for preview
    sheet = Image.new("RGBA", (FRAME_W, FRAME_H * N_FRAMES), (0, 0, 0, 0))
    for i, f in enumerate(frames):
        sheet.paste(f, (0, i * FRAME_H))
    sheet_path = f"{OUT_DIR}/wave_spritesheet.png"
    sheet.save(sheet_path)
    print(f"Spritesheet saved -> {sheet_path}  ({FRAME_W}x{FRAME_H * N_FRAMES}px)")
