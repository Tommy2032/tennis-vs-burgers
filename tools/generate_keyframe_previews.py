from PIL import Image, ImageDraw, ImageFont
import os
import math

OUT_DIR = os.path.abspath("assets/cutscenes/cutscene_bakery")
CANVAS_W, CANVAS_H = 720, 1280

def get_sprite(img_name):
    path = os.path.join(OUT_DIR, f"{img_name}.png")
    if not os.path.exists(path):
        print(f"Missing {img_name}")
        return None
    return Image.open(path)

def paste_centered(canvas, sprite, cx, cy, flip_x=False):
    if sprite is None:
        return
    im = sprite
    if flip_x:
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
    # Defold coordinates: center (0, 0) is canvas center (CANVAS_W/2, CANVAS_H/2)
    # Defold Y goes UP, PIL Y goes DOWN
    px = CANVAS_W // 2 + cx - im.size[0] // 2
    py = CANVAS_H // 2 - cy - im.size[1] // 2
    canvas.paste(im, (px, py), im)

def render_frame(t, title):
    canvas = Image.new("RGBA", (CANVAS_W, CANVAS_H), (11, 15, 25, 255))

    # Road bottom filler
    d = ImageDraw.Draw(canvas)
    # y = -380 is center of street_ground (height 480: -620 to -140)
    # below -620 down to -640 is road
    d.rectangle([0, CANVAS_H // 2 + 140, CANVAS_W, CANVAS_H], fill=(24, 27, 34, 255))

    # 1. Parallax Skyline (y = 360)
    paste_centered(canvas, get_sprite("c6_bg_skyline"), 0, 360)

    # 2. Street Ground & Sidewalk (y = -380)
    paste_centered(canvas, get_sprite("c6_street_ground"), 0, -380)

    # 3. Bakery Facade (x = 90, y = 245)
    paste_centered(canvas, get_sprite("c6_bakery_facade"), 90, 245)

    # 4. Street Lamp (x = -260, y = 40)
    paste_centered(canvas, get_sprite("c6_street_lamp"), -260, 40)

    # 5. Door (x = -70, y = -14)
    paste_centered(canvas, get_sprite("c6_bakery_door"), -70, -14)

    # 6. Window (x = 130, y = -4)
    if t < 7.8:
        paste_centered(canvas, get_sprite("c6_window_intact"), 130, -4)
    else:
        paste_centered(canvas, get_sprite("c6_window_broken"), 130, -4)

    ground_y = -140
    pizza_y = ground_y + 60
    burger_y = ground_y + 60
    cola_y = ground_y + 84

    # Characters according to timeline t
    if t < 2.5:
        # Phase 1: Run
        k = t / 2.5
        bob_x = int(-320 + (-85 - 30 - (-320)) * math.sin(k * math.pi * 0.5))
        bob_y = -44 + int(math.sin(t * 18.0) * 5.0)
        paste_centered(canvas, get_sprite("c6_bob_run_1"), bob_x, bob_y)
        paste_centered(canvas, get_sprite("c6_pizza_run_0"), bob_x - 100, pizza_y)
        paste_centered(canvas, get_sprite("c6_cola_run_0"), bob_x - 155, cola_y)
        paste_centered(canvas, get_sprite("c6_burger_run_0"), bob_x - 215, burger_y)
        paste_centered(canvas, get_sprite("c6_burger_run_1"), bob_x - 275, burger_y)
    elif t < 4.5:
        # Phase 2: Skid stop
        paste_centered(canvas, get_sprite("c6_bob_skid"), -85, -44)
        paste_centered(canvas, get_sprite("c6_pizza_run_1"), -180, pizza_y)
        paste_centered(canvas, get_sprite("c6_cola_run_1"), -230, cola_y)
        paste_centered(canvas, get_sprite("c6_burger_run_0"), -280, burger_y)
    elif t < 6.5:
        # Phase 3: Door struggle / shock
        if t < 5.9:
            paste_centered(canvas, get_sprite("c6_bolt_shaking"), -70 + 36, -14 + 12)
            paste_centered(canvas, get_sprite("c6_bob_tug_0"), -85, -44)
        else:
            paste_centered(canvas, get_sprite("c6_bob_shock"), -85, -44)
            paste_centered(canvas, get_sprite("c6_sweat"), -85 + 16, -44 + 80)
        paste_centered(canvas, get_sprite("c6_pizza_run_0"), -170, pizza_y)
        paste_centered(canvas, get_sprite("c6_cola_run_0"), -225, cola_y)
        paste_centered(canvas, get_sprite("c6_burger_run_0"), -280, burger_y)
    elif t < 8.5:
        # Phase 4: Smash
        paste_centered(canvas, get_sprite("c6_bob_smash"), 95, -44)
        paste_centered(canvas, get_sprite("c6_impact_star"), 130, -4)
        paste_centered(canvas, get_sprite("c6_shard_0"), 120, 10)
        paste_centered(canvas, get_sprite("c6_shard_1"), 140, 25)
        paste_centered(canvas, get_sprite("c6_shard_2"), 150, -20)
        paste_centered(canvas, get_sprite("c6_pizza_run_0"), -100, pizza_y)
        paste_centered(canvas, get_sprite("c6_cola_run_0"), -150, cola_y)
    elif t < 11.5:
        # Phase 5: Dive
        paste_centered(canvas, get_sprite("c6_bob_dive"), 140, 0)
        paste_centered(canvas, get_sprite("c6_cola_run_1"), 50, cola_y)
        paste_centered(canvas, get_sprite("c6_burger_run_0"), 0, burger_y)
    elif t < 13.5:
        # Phase 6: Cola grab near miss
        paste_centered(canvas, get_sprite("c6_cola_grab"), 112, cola_y + 8)
        paste_centered(canvas, get_sprite("c6_burger_run_1"), 70, burger_y)
    else:
        # Phase 7: Interior sanctuary & burger splat
        paste_centered(canvas, get_sprite("c6_bob_interior"), 130, -10)
        paste_centered(canvas, get_sprite("c6_burger_splat"), 112, burger_y)
        paste_centered(canvas, get_sprite("c6_cola_frustrated"), 95, cola_y)

    # Frame overlay title
    d.rectangle([10, 10, CANVAS_W - 10, 50], fill=(0, 0, 0, 180))
    d.text((20, 18), f"{title} (t = {t}s)", fill=(255, 215, 65, 255))

    return canvas

keyframes = [
    (1.0, "Phase 1: Bob & Enemies Sprint Toward Bakery"),
    (3.2, "Phase 2: Hard Skid Stop at Bakery Door"),
    (5.2, "Phase 3: Door Handle Struggle (Bolted Shut!)"),
    (8.0, "Phase 4: Bob Smashes Display Window"),
    (9.6, "Phase 5: Bob Dives Through Broken Window"),
    (12.3, "Phase 6: Cola Bottle Lunges Claws & Misses"),
    (13.8, "Phase 7: Burger Crashes into Frame / Bob in Sanctuary"),
]

for idx, (t, title) in enumerate(keyframes):
    c = render_frame(t, title)
    fn = f"tools/preview_c6_step{idx+1}.png"
    c.save(fn)
    print(f"Generated {fn}: {title}")

print("All keyframes successfully generated!")
