import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS_DIR = os.path.join(ROOT_DIR, "assets", "level_bakery")
SOURCE_DIR = r"C:\Users\MadKalmar\.gemini\antigravity\brain\c446df0b-cd19-410c-b3dc-93c8394b88a3"
PREVIEW_PATH = os.path.join(ROOT_DIR, "tools", "level5_bob_contact_sheet.png")
COMBAT_SHEET = os.path.join(SOURCE_DIR, "fat_bob_combat_sheet_1795239624898.jpg")
RELOAD_SHEET = os.path.join(SOURCE_DIR, "fat_bob_reload_sheet_1795239657876.jpg")
DISARMED_IMG = os.path.join(SOURCE_DIR, "fat_bob_disarmed_1795239687021.jpg")
MUZZLES = {"center": (226, 123), "left": (98, 96), "right": (263, 92)}


def chroma_key_green(img):
    arr = np.array(img.convert("RGB"))
    r = arr[:, :, 0].astype(np.float32)
    g = arr[:, :, 1].astype(np.float32)
    b = arr[:, :, 2].astype(np.float32)
    max_rb = np.maximum(r, b)
    g_excess = g - max_rb
    alpha = np.clip((70.0 - g_excess) / 55.0, 0.0, 1.0) * 255.0
    g_despilled = np.where(g_excess > 2.0, max_rb, g)
    edge_mask = (alpha > 0.0) & (alpha < 245.0)
    edge_factor = np.clip(alpha / 255.0, 0.25, 1.0)
    r_out = np.where(edge_mask, np.clip(r * edge_factor, 0, 255), r)
    g_out = np.where(edge_mask, np.clip(g_despilled * edge_factor, 0, 255), g_despilled)
    b_out = np.where(edge_mask, np.clip(b * edge_factor, 0, 255), b)
    zero_mask = alpha < 10.0
    alpha[zero_mask] = 0
    r_out[zero_mask] = 0
    g_out[zero_mask] = 0
    b_out[zero_mask] = 0
    return Image.fromarray(np.stack([r_out, g_out, b_out, alpha], axis=-1).astype(np.uint8), "RGBA")


def tight_crop(img, box):
    cropped = img.crop(box)
    return cropped.crop(cropped.getbbox())


def place_on_canvas(tight_rgba, scale, target_base_cx=180.0, custom_px=None):
    nw = int(round(tight_rgba.width * scale))
    nh = int(round(tight_rgba.height * scale))
    scaled = tight_rgba.resize((nw, nh), Image.Resampling.LANCZOS)
    if custom_px is None:
        alpha = np.array(scaled)[:, :, 3]
        columns = np.where(alpha[-20:, :] > 50)[1]
        base_cx = (columns.min() + columns.max()) / 2.0
        px = int(round(target_base_cx - base_cx))
    else:
        px = custom_px
    canvas = Image.new("RGBA", (360, 360), (0, 0, 0, 0))
    canvas.paste(scaled, (px, 360 - nh), scaled)
    arr = np.array(canvas)
    if np.sum(arr[358, :, 3] > 30) > 0:
        arr[359] = arr[358]
    return Image.fromarray(arr, "RGBA")


def shifted(img, dx=0, dy=0):
    result = Image.new("RGBA", img.size, (0, 0, 0, 0))
    result.paste(img, (dx, dy), img)
    return result


def without_baked_shells(img):
    result = img.copy()
    draw = ImageDraw.Draw(result)
    draw.rectangle((204, 65, 228, 106), fill=(0, 0, 0, 0))
    draw.rectangle((226, 57, 254, 99), fill=(0, 0, 0, 0))
    return result


def with_ejected_shells(img, phase):
    result = img.copy()
    shells = Image.new("RGBA", result.size, (0, 0, 0, 0))
    positions = [(215, 109, -28), (229, 91, 18)] if phase == 0 else [(226, 80, -42), (246, 65, 32)]
    for x, y, angle in positions:
        shell = Image.new("RGBA", (24, 24), (0, 0, 0, 0))
        draw = ImageDraw.Draw(shell)
        draw.rounded_rectangle((8, 2, 15, 20), radius=2, fill=(173, 48, 37, 255), outline=(45, 31, 28, 255), width=2)
        draw.rectangle((8, 16, 15, 20), fill=(211, 165, 73, 255))
        shell = shell.rotate(angle, Image.Resampling.BICUBIC, expand=True)
        shells.paste(shell, (x - shell.width // 2, y - shell.height // 2), shell)
    result.paste(shells, (0, 0), shells)
    return result


def with_smoke(img, muzzle):
    result = img.copy()
    smoke = Image.new("RGBA", result.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(smoke)
    x, y = muzzle
    for dx, dy, radius, alpha in [(0, -8, 7, 130), (-7, -24, 10, 95), (3, -43, 13, 65), (-5, -61, 15, 35)]:
        draw.ellipse((x + dx - radius, y + dy - radius, x + dx + radius, y + dy + radius), fill=(210, 225, 238, alpha))
    smoke = smoke.filter(ImageFilter.GaussianBlur(3.0))
    result.paste(smoke, (0, 0), smoke)
    return result


def save(img, name):
    img.save(os.path.join(ASSETS_DIR, name + ".png"))


def build_all():
    os.makedirs(ASSETS_DIR, exist_ok=True)
    for source in (COMBAT_SHEET, RELOAD_SHEET, DISARMED_IMG):
        if not os.path.isfile(source):
            raise FileNotFoundError("Bob source image is missing: " + source)

    combat = Image.open(COMBAT_SHEET)
    combat_rgba = chroma_key_green(combat)
    combat_arr = np.array(combat_rgba)
    combat_alpha = combat_arr[:, :, 3] > 30

    left_mask = np.zeros(combat_alpha.shape, dtype=bool)
    left_mask[:, 685:995] = combat_alpha[:, 685:995]
    left_mask[:125, 975:995] = False
    left_arr = combat_arr.copy()
    left_arr[~left_mask] = 0
    left_tight = Image.fromarray(left_arr).crop(Image.fromarray(left_arr).getbbox())

    right_mask = np.zeros(combat_alpha.shape, dtype=bool)
    right_mask[:, 345:682] = combat_alpha[:, 345:682]

    f1_tight = tight_crop(combat_rgba, (40, 0, 342, combat.height))
    f2_tight = tight_crop(combat_rgba, (345, 0, 682, combat.height))
    scale = 265.0 / float(f1_tight.height)
    scaled_center = f1_tight.resize((int(round(f1_tight.width * scale)), 265), Image.Resampling.LANCZOS)
    top_columns = np.where(np.array(scaled_center)[0:5, :, 3] > 50)[1]
    barrel_x = (top_columns.min() + top_columns.max()) / 2.0
    center_px = int(round(180.0 - barrel_x))
    aims = {
        "center": place_on_canvas(f1_tight, scale, custom_px=center_px),
        "left": place_on_canvas(left_tight, scale),
        "right": place_on_canvas(f2_tight, scale),
    }

    for direction, pose in aims.items():
        save(pose, "l5_bob_aim_" + direction)
        save(shifted(pose, -2 if direction == "right" else 2, 3), "l5_bob_shoot_" + direction)
        save(with_smoke(pose, MUZZLES[direction]), "l5_bob_smoke_" + direction)
    save(shifted(aims["center"], 2, 3), "l5_bob_shoot")
    save(with_smoke(aims["center"], MUZZLES["center"]), "l5_bob_aim_smoke")

    reload_sheet = Image.open(RELOAD_SHEET)
    reload_rgba = chroma_key_green(reload_sheet)
    reload_boxes = [(20, 0, 375, reload_sheet.height), (376, 0, 705, reload_sheet.height),
                    (706, 0, 1005, reload_sheet.height), (1006, 0, 1360, reload_sheet.height)]
    keyframes = [place_on_canvas(tight_crop(reload_rgba, box), scale) for box in reload_boxes]
    kf_eject = without_baked_shells(keyframes[0])
    kf_reach, kf_chamber, kf_ready = keyframes[1:]

    reload_frames = {
        1: aims["center"],
        2: shifted(aims["center"], 0, 3),
        3: shifted(kf_eject, 0, 3),
        4: kf_eject,
        5: with_ejected_shells(kf_eject, 0),
        6: with_ejected_shells(shifted(kf_eject, 0, -1), 1),
        7: shifted(kf_eject, 0, -2),
        8: shifted(kf_reach, -3, 1),
        9: kf_reach,
        10: shifted(kf_reach, 3, 0),
        11: shifted(kf_reach, 1, 2),
        12: shifted(kf_chamber, 0, 2),
        13: kf_chamber,
        14: shifted(kf_chamber, 0, -2),
        15: kf_ready,
        16: shifted(kf_ready, 0, -2),
    }
    for index, frame in reload_frames.items():
        save(frame, "l5_bob_reload_%02d" % index)
    save(kf_ready, "l5_bob_reload_snap")

    snap1 = shifted(kf_ready, -1, 5)
    snap2 = shifted(kf_ready, 0, -2)
    spark = Image.new("RGBA", snap2.size, (0, 0, 0, 0))
    s_draw = ImageDraw.Draw(spark)
    hx, hy = 218, 112
    s_draw.line([(hx - 8, hy), (hx + 8, hy)], fill=(255, 255, 255, 240), width=2)
    s_draw.line([(hx, hy - 8), (hx, hy + 8)], fill=(255, 255, 255, 240), width=2)
    s_draw.ellipse([(hx - 3, hy - 3), (hx + 3, hy + 3)], fill=(255, 230, 140, 255))
    snap2 = Image.alpha_composite(snap2, spark)
    snap3 = aims["center"]
    snaps = [snap1, snap2, snap3]
    for index, frame in enumerate(snaps, 1):
        save(frame, "l5_bob_snap_%02d" % index)

    disarmed_rgba = chroma_key_green(Image.open(DISARMED_IMG))
    disarmed_tight = disarmed_rgba.crop(disarmed_rgba.getbbox())
    save(place_on_canvas(disarmed_tight, 44.0 / 145.0), "l5_bob_disarmed")

    entries = []
    for direction in ("center", "left", "right"):
        entries.extend([(direction + " aim", aims[direction]),
                        (direction + " recoil", shifted(aims[direction], 2, 3)),
                        (direction + " smoke", with_smoke(aims[direction], MUZZLES[direction]))])
    entries.extend(("snap %d" % i, frame) for i, frame in enumerate(snaps, 1))
    entries.extend(("reload %02d" % i, reload_frames[i]) for i in range(1, 17))
    cell_w, cell_h, columns = 240, 266, 6
    rows = (len(entries) + columns - 1) // columns
    sheet = Image.new("RGBA", (cell_w * columns, cell_h * rows), (29, 34, 43, 255))
    draw = ImageDraw.Draw(sheet)
    for index, (label, frame) in enumerate(entries):
        x = (index % columns) * cell_w
        y = (index // columns) * cell_h
        thumb = frame.resize((240, 240), Image.Resampling.LANCZOS)
        sheet.paste(thumb, (x, y + 24), thumb)
        draw.text((x + 8, y + 6), label, fill=(238, 220, 165, 255))
    sheet.save(PREVIEW_PATH)
    print("Built %d Bob frames. Preview: %s" % (len(entries), PREVIEW_PATH))


if __name__ == "__main__":
    build_all()
