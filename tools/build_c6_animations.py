# tools/build_c6_animations.py
# High-precision sprite sheet slicer, chroma-key despill matte extractor,
# uniform-scale ground-line aligner, and comic FX generator for Cutscene 6 ("Window Dive").

import os
import math
import shutil
import numpy as np
from PIL import Image, ImageDraw

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW_DIR = os.path.join(ROOT_DIR, "tools", "cutscene6_raw")
OUT_DIR = os.path.join(ROOT_DIR, "assets", "cutscenes", "cutscene_bakery")
TOOLS_DIR = os.path.join(ROOT_DIR, "tools")

os.makedirs(RAW_DIR, exist_ok=True)
os.makedirs(OUT_DIR, exist_ok=True)


def chroma_key_green_to_rgba(img: Image.Image) -> Image.Image:
    """Extract clean RGBA from solid #00FF00 chroma-key green background with despill."""
    arr = np.array(img.convert("RGB"), dtype=np.float32)
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]

    max_rb = np.maximum(r, b)
    g_excess = g - max_rb

    # Smooth alpha transition on anti-aliased ink edges
    lo = 22.0
    hi = 115.0
    alpha = np.clip((hi - g_excess) / (hi - lo), 0.0, 1.0) * 255.0

    # Flood-protect interior pixels: only background-connected or clearly green pixels get transparent.
    # Since Bob has zero green elements anywhere (white/blue/brown/peach/grey), g_excess > lo only occurs
    # on background and anti-aliased exterior border pixels.
    # Despill green channel everywhere g > max(r, b) so ZERO green fringe remains on outlines!
    g_despilled = np.where(g_excess > 4.0, max_rb, g)

    # Un-premultiply dark ink edge pixels partially blended with green so edges stay crisp dark ink
    edge_mask = (alpha > 0.0) & (alpha < 245.0)
    edge_factor = np.clip(alpha / 255.0, 0.25, 1.0)
    r_out = np.where(edge_mask, np.clip(r * edge_factor, 0, 255), r)
    g_out = np.where(edge_mask, np.clip(g_despilled * edge_factor, 0, 255), g_despilled)
    b_out = np.where(edge_mask, np.clip(b * edge_factor, 0, 255), b)

    # Zero out fully transparent pixels cleanly
    zero_mask = alpha < 6.0
    alpha = np.where(zero_mask, 0.0, alpha)
    r_out = np.where(zero_mask, 0.0, r_out)
    g_out = np.where(zero_mask, 0.0, g_out)
    b_out = np.where(zero_mask, 0.0, b_out)

    rgba = np.stack([r_out, g_out, b_out, alpha], axis=-1).astype(np.uint8)
    return Image.fromarray(rgba, mode="RGBA")


def find_grid_cells(rgba_img: Image.Image, cols: int, rows: int):
    """Split sprite sheet into (rows * cols) cells using empty transparent gutters when possible."""
    arr = np.array(rgba_img)
    alpha = arr[:, :, 3] > 20
    h, w = alpha.shape

    def find_splits(projection_1d, count, total_len):
        # Find valleys near ideal split points
        splits = [0]
        for i in range(1, count):
            ideal = int(round(total_len * i / count))
            search_r = max(10, total_len // (count * 6))
            lo = max(1, ideal - search_r)
            hi = min(total_len - 1, ideal + search_r)
            window = projection_1d[lo:hi]
            best_offset = int(np.argmin(window))
            splits.append(lo + best_offset)
        splits.append(total_len)
        return splits

    col_proj = alpha.sum(axis=0)
    row_proj = alpha.sum(axis=1)
    xs = find_splits(col_proj, cols, w)
    ys = find_splits(row_proj, rows, h)

    cells = []
    for r in range(rows):
        for c in range(cols):
            cell = rgba_img.crop((xs[c], ys[r], xs[c + 1], ys[r + 1]))
            cells.append((r, c, cell))
    return cells


def align_and_export_frames(cells, out_names, target_w=340, target_h=480, pad_x=14, pad_bottom=12, preserve_row_y=True):
    """Uniformly scale and align all frames to a shared ground line and horizontal torso center."""
    bboxes = []
    for r, c, cell in cells:
        bb = cell.getbbox()
        if bb is None:
            raise ValueError(f"Empty cell at row={r}, col={c}!")
        bboxes.append((r, c, cell, bb))

    # Measure max sprite width and height across all frames for 100% uniform scale
    max_w = max(bb[2] - bb[0] for _, _, _, bb in bboxes)
    max_h = max(bb[3] - bb[1] for _, _, _, bb in bboxes)

    # Row-wise ground line (lowest opaque pixel in each row) so natural vertical bounce is preserved
    row_ground_y = {}
    for r, c, cell, bb in bboxes:
        row_ground_y[r] = max(row_ground_y.get(r, 0), bb[3])

    # Max height relative to row ground line
    max_rel_h = max(row_ground_y[r] - bb[1] for r, _, _, bb in bboxes) if preserve_row_y else max_h

    scale = min((target_w - 2 * pad_x) / max_w, (target_h - pad_bottom - 14) / max_rel_h)

    exported = []
    for idx, ((r, c, cell, bb), name) in enumerate(zip(bboxes, out_names)):
        # Crop tightly to sprite bbox
        cropped = cell.crop(bb)
        nw = max(1, int(round(cropped.width * scale)))
        nh = max(1, int(round(cropped.height * scale)))
        scaled = cropped.resize((nw, nh), Image.Resampling.LANCZOS)

        # Horizontal alignment: center by opaque pixel mass X so torso doesn't jitter sideways
        arr = np.array(scaled)
        a_mask = arr[:, :, 3] > 30
        ys_idx, xs_idx = np.where(a_mask)
        mass_cx = float(xs_idx.mean()) if len(xs_idx) > 0 else nw / 2.0
        pos_x = int(round(target_w / 2.0 - mass_cx))
        pos_x = max(2, min(target_w - nw - 2, pos_x))

        # Vertical alignment: preserve height above row ground line (natural stride bounce!)
        if preserve_row_y:
            lift_above_ground = row_ground_y[r] - bb[3]
            pos_y = target_h - pad_bottom - nh - int(round(lift_above_ground * scale))
        else:
            pos_y = target_h - pad_bottom - nh
        pos_y = max(2, min(target_h - nh - 2, pos_y))

        canvas = Image.new("RGBA", (target_w, target_h), (0, 0, 0, 0))
        canvas.paste(scaled, (pos_x, pos_y), scaled)

        out_path = os.path.join(OUT_DIR, f"{name}.png")
        canvas.save(out_path)
        exported.append(canvas)
        print(f"  -> {name}.png ({target_w}x{target_h}, sprite={nw}x{nh}, pos=({pos_x},{pos_y}))")

    return exported


def build_contact_sheet(frames, out_path, cols=4, bg=(26, 32, 46, 255)):
    if not frames:
        return
    fw, fh = frames[0].size
    rows = math.ceil(len(frames) / cols)
    sheet = Image.new("RGBA", (fw * cols, fh * rows), bg)
    draw = ImageDraw.Draw(sheet)
    for i, fr in enumerate(frames):
        r, c = divmod(i, cols)
        x0, y0 = c * fw, r * fh
        # Draw subtle ground line at pad_bottom=12
        draw.line([(x0, y0 + fh - 12), (x0 + fw, y0 + fh - 12)], fill=(90, 180, 255, 110), width=2)
        sheet.alpha_composite(fr, (x0, y0))
        draw.rectangle([x0 + 8, y0 + 8, x0 + 42, y0 + 32], fill=(0, 0, 0, 170))
        draw.text((x0 + 14, y0 + 14), f"#{i+1}", fill=(255, 220, 90, 255))
    sheet.save(out_path)
    print(f"Saved contact sheet: {out_path}")


def build_knock_fx():
    """Generate crisp 180x180 comic radial knock impact FX using 2x supersampling."""
    S = 2
    W, H = 180 * S, 180 * S
    cx, cy = W // 2, H // 2
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # Outer comic vibration arcs
    r_arc = 64 * S
    arc_box = [cx - r_arc, cy - r_arc, cx + r_arc, cy + r_arc]
    for start, end in [(200, 250), (290, 340), (20, 70), (110, 160)]:
        draw.arc(arc_box, start, end, fill=(255, 244, 194, 225), width=5 * S)

    # 8 radial comic impact spikes
    for i in range(8):
        ang = math.radians(i * 45)
        r_tip = (76 if i % 2 == 0 else 64) * S
        r_base = 34 * S
        half_ang = math.radians(11)
        p_tip = (cx + math.cos(ang) * r_tip, cy + math.sin(ang) * r_tip)
        p_l = (cx + math.cos(ang - half_ang) * r_base, cy + math.sin(ang - half_ang) * r_base)
        p_r = (cx + math.cos(ang + half_ang) * r_base, cy + math.sin(ang + half_ang) * r_base)
        fill = (255, 216, 102, 255) if i % 2 == 0 else (255, 246, 209, 255)
        draw.polygon([p_tip, p_l, p_r], fill=fill, outline=(20, 12, 6, 255), width=3 * S)

    # Impact flash core
    r_core = 19 * S
    draw.ellipse([cx - r_core, cy - r_core, cx + r_core, cy + r_core], fill=(255, 255, 255, 255), outline=(20, 12, 6, 255), width=3 * S)
    r_in = 10 * S
    draw.ellipse([cx - r_in, cy - r_in, cx + r_in, cy + r_in], fill=(255, 224, 130, 255))

    final = img.resize((180, 180), Image.Resampling.LANCZOS)
    out_path = os.path.join(OUT_DIR, "c6_knock_fx.png")
    final.save(out_path)
    print(f"  -> c6_knock_fx.png (180x180)")


def process_run_sheet():
    src = os.path.join(RAW_DIR, "bob_run_sheet_raw.jpg")
    if not os.path.exists(src):
        print(f"Skipping run sheet (not found: {src})")
        return
    print("Processing 8-frame Bob Run Cycle...")
    raw = Image.open(src)
    rgba = chroma_key_green_to_rgba(raw)
    cells = find_grid_cells(rgba, cols=4, rows=2)
    names = [f"c6_bob_run_0{i}" for i in range(1, 9)]
    frames = align_and_export_frames(cells, names, target_w=340, target_h=480, pad_x=14, pad_bottom=12, preserve_row_y=True)
    # Also update c6_bob_run.png to frame 1 so fallback stays consistent
    frames[0].save(os.path.join(OUT_DIR, "c6_bob_run.png"))
    build_contact_sheet(frames, os.path.join(TOOLS_DIR, "preview_c6_run_sheet.png"), cols=4)


def extract_door_free_bob() -> Image.Image:
    """Surgically remove 100% of the baked wooden door, hinges and bolt from bob_bolting_raw.png."""
    from scipy import ndimage

    src = os.path.join(RAW_DIR, "bob_bolting_raw.png")
    im = Image.open(src).convert("RGBA")
    arr = np.array(im)
    h, w, _ = arr.shape
    r = arr[:, :, 0].astype(np.int16)
    g = arr[:, :, 1].astype(np.int16)
    b = arr[:, :, 2].astype(np.int16)
    a = arr[:, :, 3]

    Y, X = np.ogrid[:h, :w]
    opaque = a > 20
    is_ink = opaque & (r < 55) & (g < 55) & (b < 55)

    max_c = np.maximum(np.maximum(r, g), b)
    min_c = np.minimum(np.minimum(r, g), b)
    sat = max_c - min_c
    mean_c = (r + g + b) / 3.0

    in_door_zone = ((Y < 340) & (X >= 492)) | ((Y >= 340) & (Y < 835) & (X >= 515)) | ((Y >= 835) & (X >= 398))

    # Exact opaque-white background gap between Bob's right cheek/hair and the wooden door
    # (in bob_bolting_raw.png that gap was solid white #FFFFFF instead of alpha=0!)
    is_bg_white = opaque & (r > 240) & (g > 240) & (b > 240)
    # Remove any pure-white background outside Bob's face/shirt/shoes:
    # Specifically the vertical strip right of Bob's head (X >= 455, Y < 345) except teeth/eyes (X < 462)
    is_white_gap = is_bg_white & (
        ((Y < 345) & (X >= 462))
        | ((Y >= 345) & (Y < 450) & (X >= 565))
        | ((Y >= 625) & (Y < 970) & (X >= 565))
        | ((Y >= 835) & (Y < 1050) & (X >= 398) & (X <= 465))
    )

    is_blue = (b > r + 12) & (b > 42)
    is_white = (min_c > 165) & (~is_white_gap)
    is_skin = (r > 180) & (g > 110) & (r - b > 30)
    # Sweat drops on right side are light sky-blue (b > r + 15), NOT pure white!
    is_sweat = (Y >= 135) & (Y <= 220) & (X >= 485) & (X <= 530) & (b > r + 18)

    is_wood = opaque & in_door_zone & (r <= 180) & (g <= 145) & (b <= 105) & (r > b + 8)
    is_iron = opaque & in_door_zone & (sat <= 28) & (mean_c >= 45) & (mean_c <= 178)

    is_door_fill = ((is_wood | is_iron) & (~(is_blue | is_white | is_skin))) | is_white_gap
    is_door_fill |= (opaque & (Y < 340) & (X >= 492) & (~is_sweat) & (~is_ink))
    is_door_fill |= (opaque & (X >= 768))
    is_door_fill |= (opaque & (Y < 450) & (X >= 595))
    is_door_fill |= (opaque & (Y < 508) & (X >= 655))  # removes bolt gleam above fist
    is_door_fill |= (opaque & (Y > 645) & (Y < 970) & (X >= 575))
    is_door_fill |= (opaque & (Y >= 970) & (X >= 665))
    is_door_fill |= (opaque & (Y >= 840) & (Y <= 1045) & (X >= 398) & (X <= 462) & (~is_skin) & (~is_blue) & (~is_white))

    is_bob_fill = opaque & (~is_ink) & (~is_door_fill)

    labeled, ncomp = ndimage.label(is_bob_fill)
    sizes = ndimage.sum(is_bob_fill, labeled, range(ncomp + 1))
    clean_bob_fill = np.zeros_like(is_bob_fill)
    for cid in range(1, ncomp + 1):
        ys, xs = np.where(labeled == cid)
        sz = sizes[cid]
        cx, cy = xs.mean(), ys.mean()
        if cx > 468 and cy < 340 and not ((485 <= cx <= 530) and (135 <= cy <= 220)):
            continue
        if cx > 600 and cy < 455:
            continue
        if cx > 655 and cy < 508:
            continue
        if cx > 575 and 645 < cy < 970:
            continue
        if cx > 665 and cy >= 970:
            continue
        if cx > 765:
            continue
        if sz < 25 and cx > 468:
            continue
        clean_bob_fill |= (labeled == cid)

    sweat_only = clean_bob_fill & is_sweat
    body_only = clean_bob_fill & (~is_sweat)
    near_body = ndimage.binary_dilation(body_only, iterations=5)
    near_sweat = ndimage.binary_dilation(sweat_only, iterations=3)

    # Erase vertical door-left-edge ink line behind sweat drops (X: 492..510, Y: 0..335)
    door_edge_line = (X >= 492) & (X <= 510) & (Y < 335) & (~ndimage.binary_dilation(sweat_only, iterations=2))
    keep = clean_bob_fill | (is_ink & (near_body | near_sweat) & (~is_door_fill) & (~door_edge_line))

    # Tight trim on door bottom corner behind legs
    near_legs_tight = ndimage.binary_dilation(body_only, iterations=3)
    keep[(X >= 398) & (X <= 460) & (Y >= 855) & (Y <= 1045) & (~near_legs_tight)] = False
    # Clean any stray ink above fist (Y < 506, X >= 655)
    keep[(X >= 655) & (Y < 506)] = False

    out = arr.copy()
    out[~keep] = 0

    # Fill tiny hollow inside Bob's clenched fist where iron handle used to sit
    sub_alpha = out[506:635, 650:768, 3] > 20
    filled = ndimage.binary_fill_holes(sub_alpha)
    holes = filled & (~sub_alpha)
    hy, hx = np.where(holes)
    for yy, xx in zip(hy, hx):
        out[506 + yy, 650 + xx] = [234, 170, 128, 255]

    # Also erase any stray white pixels inside the fist thumb gap (X: 695..725, Y: 525..585) -> warm skin
    fist_white = (X >= 690) & (X <= 730) & (Y >= 520) & (Y <= 595) & (out[:, :, 3] > 20) & (out[:, :, 0] > 230) & (out[:, :, 1] > 225) & (out[:, :, 2] > 215)
    out[fist_white] = [234, 170, 128, 255]

    # Restore crisp 4px dark ink outline along newly exposed edges where door used to touch Bob
    alpha_mask = out[:, :, 3] > 30
    dilated = ndimage.binary_dilation(alpha_mask, iterations=4)
    outer_ring = dilated & (~alpha_mask)
    border_pixels = outer_ring & (X > 438) & (~((X >= 480) & (X <= 535) & (Y >= 120) & (Y <= 235)))
    dark_existing = (out[:, :, 3] > 180) & (out[:, :, 0] < 55) & (out[:, :, 1] < 55) & (out[:, :, 2] < 55)
    has_dark_near = ndimage.binary_dilation(dark_existing, iterations=4)
    need_ink = border_pixels & (~has_dark_near)
    out[need_ink] = [20, 12, 6, 255]

    return Image.fromarray(out, mode="RGBA")


def build_door_idle_and_knock_frames():
    """Create 100% door-free Bob Idle + 4-frame dynamic Door Knock cycle from extracted HD Bob."""
    from scipy import ndimage

    print("Building door-free Bob Idle & 4-frame Door Knock Cycle...")
    clean_bob = extract_door_free_bob()
    clean_bob.save(os.path.join(RAW_DIR, "bob_door_free_clean.png"))

    W, H = clean_bob.size
    arr = np.array(clean_bob)
    Y, X = np.ogrid[:H, :W]
    r = arr[:, :, 0].astype(np.int16)
    g = arr[:, :, 1].astype(np.int16)
    b = arr[:, :, 2].astype(np.int16)
    a = arr[:, :, 3]

    # STRICT skin-only segmentation of Bob's knocking arm (never grabs white shirt belly!)
    arm_box = (X >= 535) & (Y >= 445) & (Y <= 650) & (a > 20)
    is_skin_arm = arm_box & (r > 165) & (g > 95) & (r - b > 28)
    # Include the black ink outlines ONLY touching the skin of the arm (not white shirt/blue cuff)
    is_ink = (a > 20) & (r < 60) & (g < 60) & (b < 60)
    is_shirt_or_cuff = (a > 20) & (((r > 185) & (g > 185) & (b > 185)) | ((b > r + 18) & (b > 55)))
    in_arm = is_skin_arm | (arm_box & is_ink & ndimage.binary_dilation(is_skin_arm, iterations=6) & (~ndimage.binary_dilation(is_shirt_or_cuff, iterations=2)))
    # Also fill any interior fist pixel enclosed by in_arm
    in_arm = ndimage.binary_fill_holes(in_arm) & (a > 20) & (~is_shirt_or_cuff)

    arm_arr = np.zeros_like(arr)
    arm_arr[in_arm] = arr[in_arm]
    arm_img = Image.fromarray(arm_arr, mode="RGBA")

    body_arr = arr.copy()
    body_arr[in_arm] = 0
    # Remove any stray 1px arm-edge outline slivers left on body_arr outside the sleeve cuff
    body_arr[(X >= 585) & (Y >= 465) & (Y <= 660)] = 0
    body_img = Image.fromarray(body_arr, mode="RGBA")

    # Shoulder pivot right inside the blue sleeve cuff opening
    pivot_x, pivot_y = 568, 495

    def compose_pose(body_rot_deg, body_dx, body_dy, arm_rot_deg, arm_dx, arm_dy):
        CW, CH = W + 240, H + 120
        ox, oy = 80, 60

        canvas = Image.new("RGBA", (CW, CH), (0, 0, 0, 0))

        # 1. Rotate arm BEHIND the blue sleeve cuff so shoulder seam looks 100% seamless!
        arm_layer = Image.new("RGBA", (CW, CH), (0, 0, 0, 0))
        # Paint small peach shoulder-socket cap inside sleeve so rotation never reveals a gap
        d_arm = ImageDraw.Draw(arm_layer)
        d_arm.ellipse([ox + pivot_x - 36 + body_dx + arm_dx, oy + pivot_y - 30 + body_dy + arm_dy,
                       ox + pivot_x + 36 + body_dx + arm_dx, oy + pivot_y + 38 + body_dy + arm_dy],
                      fill=(238, 178, 138, 255))
        arm_layer.paste(arm_img, (ox + body_dx + arm_dx, oy + body_dy + arm_dy), arm_img)
        if abs(arm_rot_deg) > 0.01:
            arm_layer = arm_layer.rotate(
                arm_rot_deg,
                resample=Image.Resampling.BICUBIC,
                center=(ox + pivot_x + body_dx + arm_dx, oy + pivot_y + body_dy + arm_dy),
            )
        canvas.alpha_composite(arm_layer)

        # 2. Composite Bob's body (with blue sleeve cuff cleanly overlapping the shoulder joint!)
        body_layer = Image.new("RGBA", (CW, CH), (0, 0, 0, 0))
        body_layer.paste(body_img, (ox + body_dx, oy + body_dy), body_img)
        if abs(body_rot_deg) > 0.01:
            body_layer = body_layer.rotate(
                -body_rot_deg,
                resample=Image.Resampling.BICUBIC,
                center=(ox + 380, oy + 1060),
            )
        canvas.alpha_composite(body_layer)

        return canvas

    poses = [
        ("c6_bob_door_idle", compose_pose(body_rot_deg=0.0,  body_dx=0,  body_dy=0,  arm_rot_deg=-22, arm_dx=-4, arm_dy=10)),
        ("c6_bob_knock_01",  compose_pose(body_rot_deg=-2.5, body_dx=-8, body_dy=0,  arm_rot_deg=38,  arm_dx=-10, arm_dy=-6)),
        ("c6_bob_knock_02",  compose_pose(body_rot_deg=3.2,  body_dx=18, body_dy=-4, arm_rot_deg=6,   arm_dx=22,  arm_dy=-6)),
        ("c6_bob_knock_03",  compose_pose(body_rot_deg=0.8,  body_dx=6,  body_dy=0,  arm_rot_deg=16,  arm_dx=6,   arm_dy=-4)),
        ("c6_bob_knock_04",  compose_pose(body_rot_deg=-1.2, body_dx=-3, body_dy=0,  arm_rot_deg=28,  arm_dx=-4,  arm_dy=-6)),
    ]

    # Measure common bounding box across all 5 poses so feet & body NEVER shift/scale-jitter!
    all_bbs = [im.getbbox() for _, im in poses]
    x0 = min(bb[0] for bb in all_bbs)
    y0 = min(bb[1] for bb in all_bbs)
    x1 = max(bb[2] for bb in all_bbs)
    y1 = max(bb[3] for bb in all_bbs)

    target_w, target_h = 340, 480
    pad_x, pad_bottom = 12, 12
    union_w, union_h = x1 - x0, y1 - y0
    scale = min((target_w - 2 * pad_x) / union_w, (target_h - pad_bottom - 14) / union_h)

    exported = []
    for name, pose_im in poses:
        cropped = pose_im.crop((x0, y0, x1, y1))
        nw = max(1, int(round(cropped.width * scale)))
        nh = max(1, int(round(cropped.height * scale)))
        scaled = cropped.resize((nw, nh), Image.Resampling.LANCZOS)
        canvas = Image.new("RGBA", (target_w, target_h), (0, 0, 0, 0))
        px = (target_w - nw) // 2
        py = target_h - pad_bottom - nh
        canvas.paste(scaled, (px, py), scaled)
        canvas.save(os.path.join(OUT_DIR, f"{name}.png"))
        exported.append(canvas)
        print(f"  -> {name}.png ({target_w}x{target_h})")

    # Also overwrite legacy c6_bob_door_rattle.png with clean door-free knock impact frame just in case
    exported[2].save(os.path.join(OUT_DIR, "c6_bob_door_rattle.png"))
    build_contact_sheet(exported, os.path.join(TOOLS_DIR, "preview_c6_knock_sheet.png"), cols=5)


def process_knock_sheet():
    src = os.path.join(RAW_DIR, "bob_knock_sheet_raw.jpg")
    if os.path.exists(src):
        print("Processing generated Bob Door Idle + Knock Sheet...")
        raw = Image.open(src)
        rgba = chroma_key_green_to_rgba(raw)
        cells = find_grid_cells(rgba, cols=4, rows=1)
        names = ["c6_bob_door_idle", "c6_bob_knock_01", "c6_bob_knock_02", "c6_bob_knock_03"]
        frames = align_and_export_frames(cells, names, target_w=340, target_h=480, pad_x=14, pad_bottom=12, preserve_row_y=True)
        frames[1].save(os.path.join(OUT_DIR, "c6_bob_knock_04.png"))
        build_contact_sheet(frames, os.path.join(TOOLS_DIR, "preview_c6_knock_sheet.png"), cols=4)
    else:
        build_door_idle_and_knock_frames()


def main():
    print("=== Building Cutscene 6 Realistic Bob Animations ===")
    build_knock_fx()
    process_run_sheet()
    process_knock_sheet()
    print("=== Done! ===")


if __name__ == "__main__":
    main()
