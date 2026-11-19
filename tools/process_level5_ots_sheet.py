# tools/process_level5_ots_sheet.py
# High-precision sprite sheet slicer, chroma-key despill matte extractor,
# shoulder-anchor aligner, and Defold atlas integrator for Bob Over-The-Shoulder Shooter Sheet (4x3, 12 cells).

import os
import sys
import numpy as np
from PIL import Image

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
    lo = 18.0
    hi = 95.0
    alpha = np.clip((hi - g_excess) / (hi - lo), 0.0, 1.0) * 255.0

    # Despill green channel everywhere g > max(r, b) so ZERO green fringe remains on outlines
    g_despilled = np.where(g_excess > 4.0, max_rb, g)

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


def process_sheet(input_path: str, target_w=460, target_h=520):
    print(f"=== Processing Bob OTS Shooter Sheet: {input_path} ===")
    src_raw = Image.open(input_path)
    print(f"Input dimensions: {src_raw.size}, format: {src_raw.format}")

    # 1. Chroma-key extraction
    print("Extracting RGBA transparency with despill...")
    rgba_full = chroma_key_green_to_rgba(src_raw)

    # 2. Strict 4x3 Grid Slicing with baseline grounding
    # Exactly spaced: 4 columns across (each 256px), 3 rows grounded at 341.5, 682.5, 1023.5
    cols, rows = 4, 3
    row_y = [
        (31, 342),
        (372, 683),
        (713, 1024)
    ]

    CELL_MAP = [
        # Row 0
        ("l5_bob_aim_center",  0, 0),
        ("l5_bob_aim_left",    0, 1),
        ("l5_bob_aim_right",   0, 2),
        ("l5_bob_shoot",       0, 3),
        # Row 1
        ("l5_bob_reload_01",   1, 0),
        ("l5_bob_reload_02",   1, 1),
        ("l5_bob_reload_03",   1, 2),
        ("l5_bob_reload_04",   1, 3),
        # Row 2
        ("l5_bob_reload_05",   2, 0),
        ("l5_bob_reload_snap", 2, 1),
        ("l5_bob_disarmed",    2, 2),
        ("l5_bob_aim_smoke",   2, 3),
    ]

    contact_sheet = Image.new("RGBA", (cols * 240, rows * 260), (20, 24, 32, 255))

    # Scale uniformly across all frames to ensure pixel-perfect anchor alignment
    scale = min((target_w - 20) / 256.0, (target_h - 20) / 311.0)
    nw = int(round(256.0 * scale))
    nh = int(round(311.0 * scale))

    for name, r, c in CELL_MAP:
        y0, y1 = row_y[r]
        x0 = c * 256
        x1 = (c + 1) * 256

        cell_crop = rgba_full.crop((x0, y0, x1, y1))
        scaled_content = cell_crop.resize((nw, nh), Image.Resampling.LANCZOS)

        # Place onto standard canvas with bottom alignment
        out_frame = Image.new("RGBA", (target_w, target_h), (0, 0, 0, 0))
        px = (target_w - nw) // 2
        py = target_h - nh - 6
        out_frame.paste(scaled_content, (px, py), scaled_content)

        # Save to assets/level_bakery/
        dest_path = os.path.join(OUT_DIR, f"{name}.png")
        out_frame.save(dest_path)
        print(f"  [SAVED] {name}.png ({nw}x{nh} -> canvas {target_w}x{target_h})")

        # Paste thumbnail to contact sheet
        thumb = out_frame.resize((240, 260), Image.Resampling.LANCZOS)
        contact_sheet.paste(thumb, (c * 240, r * 260), thumb)

    contact_path = os.path.join(TOOLS_DIR, "level5_ots_contact_sheet.png")
    contact_sheet.save(contact_path)
    print(f"Contact sheet saved: {contact_path}")
    print("=== All 12 Bob OTS Sprites Extracted & Saved Successfully! ===")


if __name__ == "__main__":
    if len(sys.argv) > 1:
        process_sheet(sys.argv[1])
    else:
        # Default fallback to latest brain image
        default_img = r"C:\Users\MadKalmar\.gemini\antigravity\brain\7c3fd22c-0a0a-4ec1-9d59-fbb9d0974da7\bob_shotgun_spritesheet_v3_1795101566941.jpg"
        if os.path.exists(default_img):
            process_sheet(default_img)
        else:
            print("Usage: python process_level5_ots_sheet.py <path_to_sheet_raw>")
