# tools/build_c5_animations.py
# High-precision sprite slicer, flood-fill alpha extractor, ground-line aligner,
# and Defold atlas packager for Cutscene 5 ("Bob's Flashback: Nov 13").

import os
import shutil
import numpy as np
import scipy.ndimage as ndi
from PIL import Image

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GENER_DIR = os.path.join(ROOT_DIR, "assets", "cutscenes", "new gener")
OUT_DIR = os.path.join(ROOT_DIR, "assets", "cutscenes", "cutscene5")
BACKUP_DIR = os.path.join(ROOT_DIR, "assets", "cutscenes", "cutscene5_backup")
ATLAS_PATH = os.path.join(ROOT_DIR, "main", "cutscenes", "cutscene5", "cutscene5.atlas")
ART_LUA_PATH = os.path.join(ROOT_DIR, "main", "cutscenes", "cutscene5", "cutscene5_art.lua")

os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(BACKUP_DIR, exist_ok=True)


def backup_existing():
    """Backup existing cutscene 5 files."""
    for f in os.listdir(OUT_DIR):
        src = os.path.join(OUT_DIR, f)
        dst = os.path.join(BACKUP_DIR, f)
        if os.path.isfile(src):
            shutil.copy2(src, dst)
    print(f"[C5 Build] Backed up {len(os.listdir(OUT_DIR))} files to {BACKUP_DIR}")


def extract_floodfill_alpha(img_rgb: Image.Image, threshold: int = 240) -> Image.Image:
    """
    Remove solid white background using border-connected flood-fill.
    Protects white interior clothing (Bob's white polo and socks) from becoming transparent!
    """
    arr = np.array(img_rgb.convert("RGB"))
    h, w = arr.shape[:2]

    # Near white mask
    is_white = (arr[:, :, 0] >= threshold) & (arr[:, :, 1] >= threshold) & (arr[:, :, 2] >= threshold)
    lbl, num = ndi.label(is_white)

    # Find labels touching image boundary (corners and edges)
    border_pixels = np.concatenate([
        lbl[0, :], lbl[-1, :], lbl[:, 0], lbl[:, -1]
    ])
    border_labels = set(np.unique(border_pixels))
    border_labels.discard(0)

    # True background mask
    bg_mask = np.isin(lbl, list(border_labels))

    # Anti-aliased alpha edge transition (1-2px smooth blend)
    dist = ndi.distance_transform_edt(~bg_mask)
    alpha = np.clip(dist * 160.0, 0, 255).astype(np.uint8)
    alpha = np.where(bg_mask, 0, alpha)

    # Despill dark ink edges that were slightly blended with white
    edge_zone = (alpha > 0) & (alpha < 240)
    arr_out = arr.copy()
    if np.any(edge_zone):
        # Slightly darken edge pixels to maintain crisp #1c1f2e ink
        edge_factor = np.clip(alpha[edge_zone].astype(float) / 255.0, 0.4, 1.0)
        for c in range(3):
            arr_out[edge_zone, c] = np.clip(arr_out[edge_zone, c] * edge_factor, 0, 255).astype(np.uint8)

    rgba = np.dstack([arr_out, alpha])
    return Image.fromarray(rgba, "RGBA")


def get_trimmed_bbox(rgba_img: Image.Image, alpha_thresh: int = 20):
    """Get tight bounding box of visible content."""
    arr = np.array(rgba_img)
    alpha = arr[:, :, 3]
    ys, xs = np.where(alpha > alpha_thresh)
    if len(ys) == 0:
        return (0, 0, rgba_img.size[0], rgba_img.size[1])
    return (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)


def place_on_canvas(
    sprite: Image.Image,
    target_w: int,
    target_h: int,
    ground_y: int = None,
    align_center: bool = True
) -> Image.Image:
    """
    Scale sprite to fit target canvas while preserving aspect ratio,
    optionally aligning bottom to ground_y.
    """
    bbox = get_trimmed_bbox(sprite)
    trimmed = sprite.crop(bbox)
    tw, th = trimmed.size

    # Compute scale to fit inside target canvas with safe margin
    max_w = target_w - 20
    max_h = target_h - 20
    scale = min(max_w / tw, max_h / th, 1.0)
    # If sprite is smaller than target, scale it up reasonably
    if max_w / tw > 1.0 and max_h / th > 1.0:
        scale = min(max_w / tw, max_h / th)

    new_w = max(1, int(round(tw * scale)))
    new_h = max(1, int(round(th * scale)))
    scaled = trimmed.resize((new_w, new_h), Image.Resampling.LANCZOS)

    canvas = Image.new("RGBA", (target_w, target_h), (0, 0, 0, 0))

    if align_center:
        pos_x = (target_w - new_w) // 2
    else:
        pos_x = 10

    if ground_y is not None:
        pos_y = ground_y - new_h
        # Clamp to canvas
        pos_y = max(0, min(pos_y, target_h - new_h))
    else:
        pos_y = (target_h - new_h) // 2

    canvas.paste(scaled, (pos_x, pos_y), scaled)
    return canvas


def slice_horizontal_strip(
    sheet_path: str,
    num_frames: int,
    target_w: int,
    target_h: int,
    ground_y: int = None,
    output_prefix: str = "frame"
):
    """Slice a single horizontal strip sheet with num_frames into individual frames."""
    print(f"[C5 Slicer] Slicing {os.path.basename(sheet_path)} ({num_frames} frames)...")
    im = Image.open(sheet_path).convert("RGB")
    sw, sh = im.size
    col_w = sw / num_frames

    frames = []
    for i in range(num_frames):
        x1 = int(round(i * col_w))
        x2 = int(round((i + 1) * col_w))
        col_crop = im.crop((x1, 0, x2, sh))

        # Remove white background
        rgba_crop = extract_floodfill_alpha(col_crop, threshold=242)

        # Place onto standard canvas
        final_frame = place_on_canvas(rgba_crop, target_w, target_h, ground_y=ground_y)

        out_name = f"{output_prefix}_{i+1:02d}.png"
        out_path = os.path.join(OUT_DIR, out_name)
        final_frame.save(out_path)
        frames.append(out_name)
        print(f"  -> Saved {out_name} ({target_w}x{target_h})")

    return frames


def process_backgrounds():
    """Scale and save the 3 full-screen vertical backgrounds (720x1280)."""
    print("[C5 Slicer] Processing backgrounds...")
    bg_map = {
        "c5_bg_bedroom.png": "Солнечная спальня с синим покрывалом.png",
        "c5_bg_street.png": "Бургер-монстры атакуют горящий город.png",
        "c5_bg_safe.png": "Неоновый комикс-взрыв с радиальными лучами.png",
    }

    for target_name, src_name in bg_map.items():
        src_path = os.path.join(GENER_DIR, src_name)
        if not os.path.exists(src_path):
            print(f"  [ERROR] Missing {src_name}")
            continue

        im = Image.open(src_path).convert("RGB")
        sw, sh = im.size
        target_w, target_h = 720, 1280

        # Scale and center crop to exact 720x1280
        scale = max(target_w / sw, target_h / sh)
        new_w = int(round(sw * scale))
        new_h = int(round(sh * scale))
        resized = im.resize((new_w, new_h), Image.Resampling.LANCZOS)

        # Center crop
        left = (new_w - target_w) // 2
        top = (new_h - target_h) // 2
        cropped = resized.crop((left, top, left + target_w, top + target_h))

        out_path = os.path.join(OUT_DIR, target_name)
        cropped.save(out_path)
        print(f"  -> Saved {target_name} (720x1280) from {src_name}")


def process_props():
    """Extract individual props from 'Набор игровых предметов_ часы, сейф и оружие.png'."""
    print("[C5 Slicer] Extracting props...")
    props_path = os.path.join(GENER_DIR, "Набор игровых предметов_ часы, сейф и оружие.png")
    if not os.path.exists(props_path):
        print(f"  [ERROR] Missing {props_path}")
        return

    im = Image.open(props_path).convert("RGB")
    sw, sh = im.size

    # Coordinates for the 6 items on the sheet (3 cols x 2 rows):
    # Row 1 (y: 20..480):
    #   Clock: x: [50..450]
    #   Briefcase: x: [480..990]
    #   Safe closed: x: [1020..1510]
    # Row 2 (y: 490..1010):
    #   Safe open: x: [30..490]
    #   Shotgun: x: [470..1080]
    #   Broken door: x: [1040..1520]

    items = [
        ("c5_alarm_clock.png", (50, 20, 450, 480), 216, 216),
        ("c5_briefcase.png", (480, 30, 990, 480), 264, 216),
        ("c5_safe_closed.png", (1020, 20, 1510, 480), 360, 400),
        ("c5_safe_open.png", (30, 500, 490, 1000), 360, 400),
        ("c5_shotgun.png", (470, 560, 1080, 950), 552, 180),
        ("c5_broken_door.png", (1040, 470, 1520, 1010), 380, 540),
    ]

    for filename, box, tw, th in items:
        crop = im.crop(box)
        rgba = extract_floodfill_alpha(crop, threshold=240)
        final_prop = place_on_canvas(rgba, tw, th, align_center=True)
        out_path = os.path.join(OUT_DIR, filename)
        final_prop.save(out_path)
        print(f"  -> Saved {filename} ({tw}x{th})")


def create_static_fallbacks():
    """Copy key frames to their static baseline names for GUI nodes."""
    fallbacks = [
        ("c5_bob_wake.png", "c5_bob_wake_02.png"),
        ("c5_bob_exercise.png", "c5_bob_exercise_07.png"),
        ("c5_bob_shock.png", "c5_bob_shock_04.png"),
        ("c5_bob_door_shotgun.png", "c5_bob_door_07.png"),
        ("c5_bystander_run.png", "c5_bystander_run_01.png"),
    ]
    for target, src in fallbacks:
        src_path = os.path.join(OUT_DIR, src)
        dst_path = os.path.join(OUT_DIR, target)
        if os.path.exists(src_path):
            shutil.copy2(src_path, dst_path)
            print(f"  -> Linked static {target} from {src}")


def update_atlas():
    """Update cutscene5.atlas to register new frame counts and FPS."""
    print("[C5 Atlas] Updating cutscene5.atlas...")
    with open(ATLAS_PATH, "r", encoding="utf-8") as f:
        content = f.read()

    # Build images block of all png files in OUT_DIR
    png_files = sorted([f for f in os.listdir(OUT_DIR) if f.endswith(".png")])
    
    images_block = ""
    for png in png_files:
        images_block += f"""images {{
  image: "/assets/cutscenes/cutscene5/{png}"
  sprite_trim_mode: SPRITE_TRIM_MODE_OFF
}}
"""
    # Film FX images from film_fx dir if present
    film_fx_dir = os.path.join(ROOT_DIR, "assets", "cutscenes", "film_fx")
    if os.path.exists(film_fx_dir):
        for fx in sorted(os.listdir(film_fx_dir)):
            if fx.endswith(".png"):
                images_block += f"""images {{
  image: "/assets/cutscenes/film_fx/{fx}"
  sprite_trim_mode: SPRITE_TRIM_MODE_OFF
}}
"""
    # Cutscene 4 Tom react image
    c4_tom = os.path.join(ROOT_DIR, "assets", "cutscenes", "cutscene4", "c4_tom_hd_react.png")
    if os.path.exists(c4_tom):
        images_block += """images {
  image: "/assets/cutscenes/cutscene4/c4_tom_hd_react.png"
  sprite_trim_mode: SPRITE_TRIM_MODE_OFF
}
"""

    # Build animations block
    def make_anim(anim_id, prefix, count, fps, playback="PLAYBACK_ONCE_FORWARD"):
        frames = ""
        for i in range(1, count + 1):
            frames += f"""  images {{
    image: "/assets/cutscenes/cutscene5/{prefix}_{i:02d}.png"
    sprite_trim_mode: SPRITE_TRIM_MODE_OFF
  }}
"""
        return f"""animations {{
  id: "{anim_id}"
{frames}  playback: {playback}
  fps: {fps}
  flip_horizontal: 0
  flip_vertical: 0
}}
"""

    anims_block = ""
    anims_block += make_anim("c5_bob_wake_anim", "c5_bob_wake", 4, fps=6, playback="PLAYBACK_ONCE_FORWARD")
    anims_block += make_anim("c5_bob_exercise_anim", "c5_bob_exercise", 7, fps=12, playback="PLAYBACK_ONCE_FORWARD")
    anims_block += make_anim("c5_bystander_run_anim", "c5_bystander_run", 8, fps=12, playback="PLAYBACK_LOOP_FORWARD")
    anims_block += make_anim("c5_bob_shock_anim", "c5_bob_shock", 5, fps=8, playback="PLAYBACK_ONCE_FORWARD")
    anims_block += make_anim("c5_bob_door_anim", "c5_bob_door", 7, fps=12, playback="PLAYBACK_ONCE_FORWARD")

    atlas_content = f"{images_block}{anims_block}margin: 2\nextrude_borders: 2\ninner_padding: 0\n"

    with open(ATLAS_PATH, "w", encoding="utf-8") as f:
        f.write(atlas_content)
    print(f"[C5 Atlas] Successfully updated {ATLAS_PATH} with 5 animations and {len(png_files)} images!")


def update_art_lua():
    """Update cutscene5_art.lua metadata."""
    print("[C5 Art] Updating cutscene5_art.lua...")
    lua_code = """-- Generated Art Metadata for Cutscene 5
local M = {
    c5_bg_bedroom = { w = 720, h = 1280 },
    c5_calendar_ru = { w = 240, h = 286 },
    c5_calendar_en = { w = 240, h = 286 },
    c5_bg_street = { w = 720, h = 1280 },
    c5_bg_safe = { w = 720, h = 1280 },
    c5_bob_exercise = { w = 340, h = 480 },
    c5_bob_wake = { w = 340, h = 480 },
    c5_bob_shock = { w = 480, h = 480 },
    c5_bob_door_shotgun = { w = 340, h = 480 },
    c5_alarm_clock = { w = 216, h = 216 },
    c5_briefcase = { w = 264, h = 216 },
    c5_safe_closed = { w = 360, h = 400 },
    c5_safe_open = { w = 360, h = 400 },
    c5_shotgun = { w = 552, h = 180 },
    c5_bystander_run = { w = 260, h = 360 },
    c5_broken_door = { w = 380, h = 540 },
    c5_speedlines = { w = 720, h = 1280 },
    c5_vignette = { w = 256, h = 256 },
    c5_panel = { w = 48, h = 48 },
    c5_grad = { w = 8, h = 128 },
    c5_arrow = { w = 56, h = 36 },
    c4_tom_hd_react = { w = 340, h = 480 },
}
return M
"""
    with open(ART_LUA_PATH, "w", encoding="utf-8") as f:
        f.write(lua_code)
    print(f"[C5 Art] Updated {ART_LUA_PATH}")


def main():
    print("=" * 60)
    print("CUTSCENE 5 SPRITE PRODUCTION PIPELINE")
    print("=" * 60)

    backup_existing()

    # 1. Backgrounds
    process_backgrounds()

    # 2. Props
    process_props()

    # 3. Sheet 1: Bob Waking Up (4 frames)
    slice_horizontal_strip(
        os.path.join(GENER_DIR, "Утреннее пробуждение Боба.png"),
        num_frames=4,
        target_w=340,
        target_h=480,
        ground_y=450,
        output_prefix="c5_bob_wake"
    )

    # 4. Sheet 2: Bob Exercise (7 frames)
    slice_horizontal_strip(
        os.path.join(GENER_DIR, "Семь поз Боба_ спортивная разминка.png"),
        num_frames=7,
        target_w=340,
        target_h=480,
        ground_y=450,
        output_prefix="c5_bob_exercise"
    )

    # 5. Sheet 3: Bob Shock Reaction (5 frames)
    slice_horizontal_strip(
        os.path.join(GENER_DIR, "Эмоциональная эволюция Боба.png"),
        num_frames=5,
        target_w=480,
        target_h=480,
        ground_y=470,
        output_prefix="c5_bob_shock"
    )

    # 6. Sheet 4: Bystander Run (8 frames)
    slice_horizontal_strip(
        os.path.join(GENER_DIR, "Панический спринт_ восемь кадров.png"),
        num_frames=8,
        target_w=260,
        target_h=360,
        ground_y=335,
        output_prefix="c5_bystander_run"
    )

    # 7. Sheet 5: Bob Door Kick (7 frames)
    slice_horizontal_strip(
        os.path.join(GENER_DIR, "Сприт-лист_ семь боевых поз футболиста.png"),
        num_frames=7,
        target_w=340,
        target_h=480,
        ground_y=450,
        output_prefix="c5_bob_door"
    )

    # 8. Static Fallbacks
    create_static_fallbacks()

    # 9. Update Atlas & Art Lua
    update_atlas()
    update_art_lua()

    print("=" * 60)
    print("PIPELINE COMPLETED SUCCESSFULLY!")
    print("=" * 60)


if __name__ == "__main__":
    main()
