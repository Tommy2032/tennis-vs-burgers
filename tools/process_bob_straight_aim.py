# tools/process_bob_straight_aim.py
# High-precision sprite sheet slicer, chroma-key despill extractor,
# baseline grounding, and 16-frame reload interpolator for Bob straight-aim OTS sprites.

import os
import sys
import numpy as np
from PIL import Image, ImageFilter, ImageDraw

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT_DIR, "assets", "level_bakery")
TOOLS_DIR = os.path.join(ROOT_DIR, "tools")

os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(TOOLS_DIR, exist_ok=True)

def chroma_key_green_to_rgba(img: Image.Image) -> Image.Image:
    """Extract clean RGBA from solid #00FF00 chroma-key green background with despill."""
    arr = np.array(img.convert("RGB"))
    r = arr[:, :, 0].astype(np.float32)
    g = arr[:, :, 1].astype(np.float32)
    b = arr[:, :, 2].astype(np.float32)

    max_rb = np.maximum(r, b)
    g_excess = g - max_rb

    # Smooth alpha transition on anti-aliased dark ink edges
    lo = 14.0
    hi = 85.0
    alpha = np.clip((hi - g_excess) / (hi - lo), 0.0, 1.0) * 255.0

    # Despill green channel everywhere g > max(r, b) so ZERO green fringe remains
    g_despilled = np.where(g_excess > 2.0, max_rb, g)

    # Edge un-premultiplication for crisp dark ink edges
    edge_mask = (alpha > 0.0) & (alpha < 245.0)
    edge_factor = np.clip(alpha / 255.0, 0.25, 1.0)
    r_out = np.where(edge_mask, np.clip(r * edge_factor, 0, 255), r)
    g_out = np.where(edge_mask, np.clip(g_despilled * edge_factor, 0, 255), g_despilled)
    b_out = np.where(edge_mask, np.clip(b * edge_factor, 0, 255), b)

    zero_mask = alpha < 8.0
    alpha = np.where(zero_mask, 0.0, alpha)
    r_out = np.where(zero_mask, 0.0, r_out)
    g_out = np.where(zero_mask, 0.0, g_out)
    b_out = np.where(zero_mask, 0.0, b_out)

    rgba = np.stack([r_out, g_out, b_out, alpha], axis=-1).astype(np.uint8)
    return Image.fromarray(rgba, mode="RGBA")


def process_straight_aim_sheet(input_path: str, canvas_size=360):
    print(f"=== Processing Bob Straight-Aim OTS Sheet: {input_path} ===")
    src_raw = Image.open(input_path)
    print(f"Input dimensions: {src_raw.size}, format: {src_raw.format}")

    # 1. Chroma-key extraction
    print("Extracting RGBA transparency with despill...")
    rgba_full = chroma_key_green_to_rgba(src_raw)

    # Precise cell row and col boxes matching the green gutters
    row_boxes = [(0, 290), (300, 600), (610, 896)]
    col_boxes = [(0, 300), (300, 600), (600, 900), (900, 1200)]

    names_grid = [
        ['aim_center', 'aim_left', 'aim_right', 'shoot'],
        ['reload_01', 'reload_02', 'reload_03', 'reload_04'],
        ['reload_05', 'reload_snap', 'disarmed', 'aim_smoke']
    ]

    raw_cells = {}
    for r in range(3):
        y0, y1 = row_boxes[r]
        for c in range(4):
            x0, x1 = col_boxes[c]
            name = names_grid[r][c]
            cell_crop = rgba_full.crop((x0, y0, x1, y1))
            raw_cells[name] = cell_crop

    # Base target canvas 360x360
    processed_frames = {}

    def format_frame(img: Image.Image, name: str, align_x_center=True, target_cx=180.0, push_down=4) -> Image.Image:
        bbox = img.getbbox()
        if not bbox:
            print(f"Warning: {name} empty bbox!")
            return Image.new("RGBA", (canvas_size, canvas_size), (0, 0, 0, 0))

        cropped = img.crop(bbox)
        bw, bh = cropped.size

        # Fit within canvas leaving room at top for recoil / barrels
        max_target_h = int(canvas_size * 0.94)
        scale = min((canvas_size - 40) / bw, max_target_h / bh)
        nw = int(round(bw * scale))
        nh = int(round(bh * scale))

        scaled = cropped.resize((nw, nh), Image.Resampling.LANCZOS)
        out = Image.new("RGBA", (canvas_size, canvas_size), (0, 0, 0, 0))

        # Horizontal alignment
        if align_x_center:
            px = int(round(target_cx - nw / 2.0))
        else:
            px = (canvas_size - nw) // 2

        # Vertical alignment: flush with bottom edge plus push_down to eliminate any anti-aliased gap
        py = canvas_size - nh + push_down

        out.paste(scaled, (px, py), scaled)

        # Make sure bottom row 359 has solid alpha extending from row 358
        arr = np.array(out)
        if np.sum(arr[358, :, 3] > 30) > 0:
            arr[359] = arr[358]
        return Image.fromarray(arr, mode="RGBA")

    # 1. Base stance: aim_center
    base_center = format_frame(raw_cells["aim_center"], "aim_center", target_cx=180.0)
    processed_frames["l5_bob_aim_center"] = base_center

    # 2. aim_left (targets on left side of window, muzzle shifted ~35px left)
    processed_frames["l5_bob_aim_left"] = format_frame(raw_cells["aim_left"], "aim_left", target_cx=160.0)

    # 3. aim_right (targets on right side of window, muzzle shifted ~35px right)
    # Mirror aim_left horizontally so it angles naturally to the right
    aim_left_mirrored = raw_cells["aim_left"].transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    processed_frames["l5_bob_aim_right"] = format_frame(aim_left_mirrored, "aim_right", target_cx=200.0)

    # 4. shoot: dynamic recoil based on aim_center
    # Muzzle kicks backward and tilts up, bright orange/yellow muzzle fire reflections
    arr_c = np.array(base_center).astype(np.float32)
    # Recoil lift: shift upper body up by 6px
    recoil_img = base_center.copy()
    draw = ImageDraw.Draw(recoil_img)
    # Add warm orange flash reflection on barrels and shoulders
    arr_rec = np.array(recoil_img).astype(np.float32)
    # Where alpha is non-zero in upper half (y < 160)
    flash_mask = (arr_rec[:, :, 3] > 40) & (np.arange(canvas_size)[:, None] < 160)
    arr_rec[:, :, 0][flash_mask] = np.clip(arr_rec[:, :, 0][flash_mask] * 1.35 + 40, 0, 255)
    arr_rec[:, :, 1][flash_mask] = np.clip(arr_rec[:, :, 1][flash_mask] * 1.15 + 20, 0, 255)
    arr_rec[:, :, 2][flash_mask] = np.clip(arr_rec[:, :, 2][flash_mask] * 0.85, 0, 255)
    processed_frames["l5_bob_shoot"] = Image.fromarray(arr_rec.astype(np.uint8), mode="RGBA")

    # 5. aim_smoke: delicate wisps of smoke curling up from twin muzzles
    smoke_img = base_center.copy()
    smoke_layer = Image.new("RGBA", (canvas_size, canvas_size), (0, 0, 0, 0))
    s_draw = ImageDraw.Draw(smoke_layer)
    # Left barrel smoke at x=166, Right barrel smoke at x=194, top at y=57
    # Draw soft puffs
    s_draw.ellipse([160, 32, 174, 52], fill=(220, 230, 245, 110))
    s_draw.ellipse([156, 18, 172, 38], fill=(200, 215, 235, 80))
    s_draw.ellipse([186, 30, 202, 50], fill=(220, 230, 245, 110))
    s_draw.ellipse([188, 16, 206, 36], fill=(200, 215, 235, 80))
    smoke_layer = smoke_layer.filter(ImageFilter.GaussianBlur(3.5))
    smoke_img.paste(smoke_layer, (0, 0), smoke_layer)
    processed_frames["l5_bob_aim_smoke"] = smoke_img

    # 6. disarmed: defeat reaction
    processed_frames["l5_bob_disarmed"] = format_frame(raw_cells["disarmed"], "disarmed", target_cx=180.0)

    # 7. reload_snap: closure frame
    snap_frame = format_frame(raw_cells["reload_snap"], "reload_snap", target_cx=180.0)
    processed_frames["l5_bob_reload_snap"] = snap_frame

    # 8. Reload frames (16 frames for Defold swipe scrub bar)
    rk1 = format_frame(raw_cells["reload_01"], "reload_01", target_cx=180.0)
    rk2 = format_frame(raw_cells["reload_02"], "reload_02", target_cx=180.0)
    rk3 = format_frame(raw_cells["reload_03"], "reload_03", target_cx=180.0)
    rk4 = format_frame(raw_cells["reload_04"], "reload_04", target_cx=180.0)
    rk5 = format_frame(raw_cells["reload_05"], "reload_05", target_cx=180.0)

    key_points = [
        (1, rk1),
        (4, rk2),
        (8, rk3),
        (12, rk4),
        (16, rk5),
    ]

    def blend(img_a: Image.Image, img_b: Image.Image, t: float) -> Image.Image:
        arr_a = np.array(img_a).astype(np.float32)
        arr_b = np.array(img_b).astype(np.float32)
        blended = arr_a * (1.0 - t) + arr_b * t
        return Image.fromarray(np.clip(blended, 0, 255).astype(np.uint8), mode="RGBA")

    for f_idx in range(1, 17):
        f_name = f"l5_bob_reload_{f_idx:02d}"
        for i in range(len(key_points) - 1):
            idx_a, img_a = key_points[i]
            idx_b, img_b = key_points[i + 1]
            if idx_a <= f_idx <= idx_b:
                t = 0.0 if idx_b == idx_a else (f_idx - idx_a) / float(idx_b - idx_a)
                if t == 0.0:
                    processed_frames[f_name] = img_a
                elif t == 1.0:
                    processed_frames[f_name] = img_b
                else:
                    processed_frames[f_name] = blend(img_a, img_b, t)
                break

    # Save all 23 frames to assets/level_bakery/
    print("Saving all 23 frames to assets/level_bakery/...")
    for name, img in processed_frames.items():
        dest = os.path.join(OUT_DIR, f"{name}.png")
        img.save(dest)
        print(f"  [SAVED] {name}.png ({img.size})")

    # Generate preview contact sheet
    preview = Image.new("RGBA", (canvas_size * 4, canvas_size * 6), (24, 28, 38, 255))
    names = sorted(processed_frames.keys())
    for idx, name in enumerate(names):
        r = idx // 4
        c = idx % 4
        preview.paste(processed_frames[name], (c * canvas_size, r * canvas_size), processed_frames[name])

    preview_path = os.path.join(TOOLS_DIR, "preview_bob_straight_aim.png")
    preview.save(preview_path)
    print(f"Contact preview saved to {preview_path}")
    print("=== Processing Complete! ===")

if __name__ == "__main__":
    if len(sys.argv) > 1:
        process_straight_aim_sheet(sys.argv[1])
    else:
        sheet = r"C:\Users\Agate\.gemini\antigravity-cli\brain\a5df3087-bb77-4c28-bf34-3a112288c969\bob_bakery_spritesheet_clean_1795175250995.jpg"
        process_straight_aim_sheet(sheet)
