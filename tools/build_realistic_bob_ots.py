# tools/build_realistic_bob_ots.py
import os
import sys
import numpy as np
from PIL import Image, ImageFilter, ImageDraw

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT_DIR, "assets", "level_bakery")
os.makedirs(OUT_DIR, exist_ok=True)

def chroma_key_green(img: Image.Image) -> Image.Image:
    """Extract clean RGBA from green screen with despill and soft edge anti-aliasing."""
    arr = np.array(img.convert("RGB"))
    r = arr[:, :, 0].astype(np.float32)
    g = arr[:, :, 1].astype(np.float32)
    b = arr[:, :, 2].astype(np.float32)

    max_rb = np.maximum(r, b)
    g_excess = g - max_rb

    lo, hi = 14.0, 80.0
    alpha = np.clip((hi - g_excess) / (hi - lo), 0.0, 1.0) * 255.0

    # Despill green channel
    g_despilled = np.where(g_excess > 2.0, max_rb, g)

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


def format_frame_at_scale(rgba_img: Image.Image, canvas_size=360, target_px=30, push_down=4) -> Image.Image:
    bbox = rgba_img.getbbox()
    if not bbox:
        return Image.new("RGBA", (canvas_size, canvas_size), (0, 0, 0, 0))

    cropped = rgba_img.crop(bbox)
    bw, bh = cropped.size

    # Fit width to ~305px to leave 55px margin for left/right aim tracking
    scale = min(305.0 / bw, 335.0 / bh)
    nw = int(round(bw * scale))
    nh = int(round(bh * scale))

    scaled = cropped.resize((nw, nh), Image.Resampling.LANCZOS)
    out = Image.new("RGBA", (canvas_size, canvas_size), (0, 0, 0, 0))

    px = max(0, min(canvas_size - nw, target_px))
    py = canvas_size - nh + push_down

    out.paste(scaled, (px, py), scaled)

    # Solid torso baseline on row 359
    arr = np.array(out)
    if np.sum(arr[358, :, 3] > 30) > 0:
        arr[359] = arr[358]
    return Image.fromarray(arr, mode="RGBA")


def build_all_frames(aim_path: str, shoot_path: str):
    print("=== Building Realistic OTS Bob Sprites ===")
    aim_raw = Image.open(aim_path)
    aim_rgba = chroma_key_green(aim_raw)
    
    # 1. Base Aim Center (target_px = 30)
    aim_center = format_frame_at_scale(aim_rgba, target_px=30)
    aim_center.save(os.path.join(OUT_DIR, "l5_bob_aim_center.png"))
    print("  [SAVED] l5_bob_aim_center.png")

    # 2. Aim Left (shifted left by 20px)
    aim_left = format_frame_at_scale(aim_rgba, target_px=10)
    aim_left.save(os.path.join(OUT_DIR, "l5_bob_aim_left.png"))
    print("  [SAVED] l5_bob_aim_left.png")

    # 3. Aim Right (shifted right by 20px)
    aim_right = format_frame_at_scale(aim_rgba, target_px=50)
    aim_right.save(os.path.join(OUT_DIR, "l5_bob_aim_right.png"))
    print("  [SAVED] l5_bob_aim_right.png")

    # 4. Shoot (Recoil & Flash)
    shoot_raw = Image.open(shoot_path)
    shoot_rgba = chroma_key_green(shoot_raw)

    # Find torso alignment shift between aim and shoot
    arr_a = np.array(aim_center)[:, :, 3]
    cols_a = np.where(arr_a[359] > 30)[0]
    center_a = (cols_a.min() + cols_a.max()) / 2.0

    # Format shoot with default px=30
    shoot_temp = format_frame_at_scale(shoot_rgba, target_px=30)
    arr_s = np.array(shoot_temp)[:, :, 3]
    cols_s = np.where(arr_s[359] > 30)[0]
    center_s = (cols_s.min() + cols_s.max()) / 2.0
    shift_torso = int(round(center_a - center_s))

    shoot_frame = format_frame_at_scale(shoot_rgba, target_px=30 + shift_torso)
    shoot_frame.save(os.path.join(OUT_DIR, "l5_bob_shoot.png"))
    print(f"  [SAVED] l5_bob_shoot.png (aligned with shift {shift_torso:+d}px)")

    # 5. Aim Smoke (wisps of smoke curling up from muzzles)
    smoke_frame = aim_center.copy()
    smoke_layer = Image.new("RGBA", (360, 360), (0, 0, 0, 0))
    s_draw = ImageDraw.Draw(smoke_layer)
    arr_c = np.array(aim_center)
    alpha_c = arr_c[:, :, 3]
    top_y = np.where(alpha_c > 30)[0].min()
    top_px = np.where((alpha_c > 30) & (np.arange(360)[:, None] < top_y + 30))
    mcx = (top_px[1].min() + top_px[1].max()) / 2.0
    
    s_draw.ellipse([mcx - 18, top_y - 28, mcx - 4, top_y - 6], fill=(225, 235, 248, 120))
    s_draw.ellipse([mcx - 24, top_y - 48, mcx - 6, top_y - 20], fill=(205, 220, 240, 85))
    s_draw.ellipse([mcx + 4, top_y - 30, mcx + 20, top_y - 8], fill=(225, 235, 248, 120))
    s_draw.ellipse([mcx + 6, top_y - 50, mcx + 24, top_y - 22], fill=(205, 220, 240, 85))
    smoke_layer = smoke_layer.filter(ImageFilter.GaussianBlur(3.5))
    smoke_frame.paste(smoke_layer, (0, 0), smoke_layer)
    smoke_frame.save(os.path.join(OUT_DIR, "l5_bob_aim_smoke.png"))
    print("  [SAVED] l5_bob_aim_smoke.png")

    print("=== Core Shooting Frames Built Successfully! ===")

if __name__ == "__main__":
    p_aim = r"C:\Users\Agate\.gemini\antigravity-cli\brain\a5df3087-bb77-4c28-bf34-3a112288c969\l5_bob_shotgun_ots_correct_1795179715855.jpg"
    p_shoot = r"C:\Users\Agate\.gemini\antigravity-cli\brain\a5df3087-bb77-4c28-bf34-3a112288c969\bob_shotgun_firing_1795179879833.jpg"
    build_all_frames(p_aim, p_shoot)
