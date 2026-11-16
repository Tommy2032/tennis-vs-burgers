from PIL import Image
import os

OUT_DIR = os.path.abspath("assets/cutscenes/cutscene_bakery")
CANVAS_W, CANVAS_H = 720, 1280

# Create portrait canvas
canvas = Image.new("RGBA", (CANVAS_W, CANVAS_H), (11, 15, 25, 255))

def paste_centered(canvas, img_name, cx, cy):
    path = os.path.join(OUT_DIR, f"{img_name}.png")
    if not os.path.exists(path):
        print(f"Missing {img_name}")
        return
    im = Image.open(path)
    # Convert center coordinates (relative to screen center (360, 640))
    # Note: Defold Y goes UP, PIL Y goes DOWN!
    px = 360 + cx - im.size[0] // 2
    py = 640 - cy - im.size[1] // 2
    canvas.paste(im, (px, py), im)

# 1. Skyline
paste_centered(canvas, "c6_bg_skyline", 0, 340)

# 2. Road & Ground
paste_centered(canvas, "c6_street_ground", 0, -420)

# 3. Bakery Facade
paste_centered(canvas, "c6_bakery_facade", 25, 170)

# 4. Door
paste_centered(canvas, "c6_bakery_door", -70, -40)

# 5. Window
paste_centered(canvas, "c6_window_intact", 115, -20)

# 6. Street Lamp
paste_centered(canvas, "c6_street_lamp", -240, 0)

# 7. Bob standing at door
paste_centered(canvas, "c6_bob_tug_0", -95, -96)

# 8. Pizza enemy approaching
paste_centered(canvas, "c6_pizza_run_0", -205, -120)

# 9. Cola bottle chasing
paste_centered(canvas, "c6_cola_run_0", -260, -100)

preview_path = "tools/preview_c6_centered.png"
canvas.save(preview_path)
print(f"Saved centered preview: {preview_path} ({canvas.size[0]}x{canvas.size[1]})")
