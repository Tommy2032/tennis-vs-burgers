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


def swap_normal_head_onto_door_bob(clean_bob: Image.Image) -> Image.Image:
    """Replace the panicked gritting-teeth face & sweat drops on door Bob with Bob's normal face from bob_shotgun_raw.png."""
    from scipy import ndimage

    shotgun_path = os.path.join(RAW_DIR, "bob_shotgun_raw.png")
    if not os.path.exists(shotgun_path):
        return clean_bob

    # 1. Extract Bob's normal canonical head (hair + headband + ear + face + chin, excluding shirt/collar)
    sg = Image.open(shotgun_path).convert("RGBA")
    sg_arr = np.array(sg)
    sh, sw, _ = sg_arr.shape
    sr, sg_c, sb, sa = sg_arr[:, :, 0].astype(np.int16), sg_arr[:, :, 1].astype(np.int16), sg_arr[:, :, 2].astype(np.int16), sg_arr[:, :, 3]
    SY, SX = np.ogrid[:sh, :sw]

    # Head region in bob_shotgun_raw (688x1105): x in 175..445, y in 0..335
    # Collar blue starts below y=250 on the sides and dips down to y=335 in center.
    # Chin skin ends cleanly at its dark ink bottom contour around y=318!
    is_collar_blue = (SY >= 235) & (sb > sr + 35) & (sr < 100)
    is_shirt_white = (SY >= 255) & (sr > 200) & (sg_c > 200) & (sb > 200)
    in_head_box = (sa > 20) & (SX >= 175) & (SX <= 445) & (SY <= 325)
    head_mask = in_head_box & (~is_collar_blue) & (~is_shirt_white)
    # Remove any isolated tiny pixels below collar line
    lbl, n = ndimage.label(head_mask)
    if n > 0:
        sizes = ndimage.sum(head_mask, lbl, range(n + 1))
        main_id = int(np.argmax(sizes[1:])) + 1
        head_mask = (lbl == main_id)
        # Keep head outline smoothly dilated by 1px inside opaque source
        head_mask = ndimage.binary_dilation(head_mask, iterations=1) & (sa > 20) & (~is_collar_blue) & (~is_shirt_white)

    head_arr = np.zeros_like(sg_arr)
    head_arr[head_mask] = sg_arr[head_mask]
    head_im = Image.fromarray(head_arr, mode="RGBA")
    hbb = head_im.getbbox()
    head_im = head_im.crop(hbb)

    # 2. Remove old panicked head & sweat drops from clean_bob (preserving blue collar & white shirt!)
    out_arr = np.array(clean_bob.convert("RGBA"))
    bh, bw, _ = out_arr.shape
    br, bg_c, bb_c, ba = out_arr[:, :, 0].astype(np.int16), out_arr[:, :, 1].astype(np.int16), out_arr[:, :, 2].astype(np.int16), out_arr[:, :, 3]
    BY, BX = np.ogrid[:bh, :bw]

    # Erase sweat drops on left (x: 195..265, y: 135..235) and right (x: 475..540, y: 120..235)
    sweat_zones = ((BX >= 195) & (BX <= 265) & (BY >= 135) & (BY <= 235)) | ((BX >= 475) & (BX <= 540) & (BY >= 120) & (BY <= 235))
    # Erase old head above collar (y < 285 everywhere, and y < 340 inside chin region x: 280..480 excluding blue collar & white shirt)
    old_collar_blue = (BY >= 270) & (bb_c > br + 35) & (br < 100)
    old_shirt_white = (BY >= 290) & (br > 195) & (bg_c > 195) & (bb_c > 195)
    old_head = ((BY < 282) | ((BY < 342) & (BX >= 285) & (BX <= 475))) & (~old_collar_blue) & (~old_shirt_white)
    out_arr[sweat_zones | old_head] = 0

    body_clean = Image.fromarray(out_arr, mode="RGBA")

    # 3. Scale normal head to match door Bob's exact head proportions (target width ~265px, height ~325px)
    scale = 268.0 / head_im.width
    nhw = int(round(head_im.width * scale))
    nhh = int(round(head_im.height * scale))
    head_scaled = head_im.resize((nhw, nhh), Image.Resampling.LANCZOS)

    # Center head cleanly above collar center (x=378, chin bottom resting at y=346 right inside the V-neck!)
    px = int(round(378 - nhw * 0.50))
    py = int(round(346 - nhh))

    # Paste normal head ON TOP of neck/collar seam cleanly
    result = body_clean.copy()
    result.alpha_composite(head_scaled, (px, py))
    return result


def build_door_idle_and_knock_frames():
    """Create 100% door-free Bob Idle + 4-frame dynamic Door Knock cycle from extracted HD Bob."""
    from scipy import ndimage

    print("Building door-free Bob Idle & 4-frame Door Knock Cycle (normal face)...")
    clean_bob = extract_door_free_bob()
    clean_bob = swap_normal_head_onto_door_bob(clean_bob)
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


def unmirror_number_seven(flipped_img: Image.Image, search_box=None) -> Image.Image:
    """Find the mirrored blue '7' on Bob's white belly and flip just that patch back horizontally."""
    from scipy import ndimage

    arr = np.array(flipped_img.convert("RGBA"))
    h, w, _ = arr.shape
    r = arr[:, :, 0].astype(np.int16)
    g = arr[:, :, 1].astype(np.int16)
    b = arr[:, :, 2].astype(np.int16)
    a = arr[:, :, 3]

    if search_box is None:
        x0, y0, x1, y1 = int(w * 0.25), int(h * 0.42), int(w * 0.75), int(h * 0.68)
    else:
        x0, y0, x1, y1 = search_box

    sub_blue = (a[y0:y1, x0:x1] > 20) & (b[y0:y1, x0:x1] > r[y0:y1, x0:x1] + 45) & (r[y0:y1, x0:x1] < 95)
    lbl, n = ndimage.label(sub_blue)
    best_bb = None
    best_area = 0
    for cid in range(1, n + 1):
        ys, xs = np.where(lbl == cid)
        area = len(xs)
        if area < 40:
            continue
        bw = xs.max() - xs.min()
        bh = ys.max() - ys.min()
        # The '7' is taller than wide (not the wide horizontal chest stripe!)
        if bh >= bw * 0.9 and area > best_area:
            best_area = area
            best_bb = (x0 + int(xs.min()), y0 + int(ys.min()), x0 + int(xs.max()) + 1, y0 + int(ys.max()) + 1)

    if best_bb is None:
        return flipped_img

    # Expand slightly to include the dark outline around '7'
    pad = max(4, int((best_bb[3] - best_bb[1]) * 0.08))
    px0 = max(0, best_bb[0] - pad)
    py0 = max(0, best_bb[1] - pad)
    px1 = min(w, best_bb[2] + pad)
    py1 = min(h, best_bb[3] + pad)

    out = flipped_img.copy()
    patch = out.crop((px0, py0, px1, py1)).transpose(Image.FLIP_LEFT_RIGHT)
    out.paste(patch, (px0, py0))
    return out


def apply_intense_expression(im: Image.Image, mouth_box) -> Image.Image:
    """Copy authentic hand-drawn gritted-teeth expression from bob_door_free_clean.png."""
    src_path = os.path.join(RAW_DIR, "bob_door_free_clean.png")
    out = im.copy()
    d = ImageDraw.Draw(out)
    mx0, my0, mx1, my1 = mouth_box
    mw, mh = mx1 - mx0, my1 - my0
    # Paint warm skin cover over old calm smile line
    d.ellipse([mx0 - 5, my0 - 4, mx1 + 5, my1 + 4], fill=(236, 183, 144, 255))
    if os.path.exists(src_path):
        # Extract Bob's authentic comic gritted teeth mouth from bob_door_free_clean (x=348..444, y=246..292)
        src = Image.open(src_path).convert("RGBA")
        mouth_crop = src.crop((346, 244, 446, 294)).transpose(Image.FLIP_LEFT_RIGHT)
        mouth_resized = mouth_crop.resize((mw, mh), Image.Resampling.LANCZOS)
        # Soft elliptical mask so skin tone blends seamlessly with zero seam!
        mask = Image.new("L", (mw, mh), 0)
        md = ImageDraw.Draw(mask)
        md.ellipse([2, 2, mw - 2, mh - 2], fill=255)
        out.paste(mouth_resized, (mx0, my0), mask)
    else:
        d.rounded_rectangle([mx0, my0, mx1, my1], radius=max(4, mh // 3), fill=(252, 252, 252, 255), outline=(20, 12, 6, 255), width=3)
    return out


def build_smash_and_dive_animations():
    """Build 3-frame Bob Smash animation (normal canonical face + un-mirrored '7') & polished Window Dive."""
    print("Building 3-frame Bob Smash & Window Dive sprites (normal face + un-mirrored '7')...")
    shotgun_raw = Image.open(os.path.join(RAW_DIR, "bob_shotgun_raw.png")).convert("RGBA")

    # Mirror shotgun Bob to face left toward the window, un-mirror the '7', keep Bob's NORMAL canonical face!
    smash_base = shotgun_raw.transpose(Image.FLIP_LEFT_RIGHT)
    smash_base = unmirror_number_seven(smash_base)

    def fit_smash(im, rot_deg, dx_frac, dy_frac, add_arcs=False, tw=380, th=480):
        rot = im.rotate(rot_deg, expand=True, resample=Image.Resampling.BICUBIC)
        bb = rot.getbbox()
        if bb:
            rot = rot.crop(bb)
        scale = min((tw - 36) / rot.width, (th - 28) / rot.height)
        nw, nh = int(rot.width * scale), int(rot.height * scale)
        scaled = rot.resize((nw, nh), Image.Resampling.LANCZOS)
        canvas = Image.new("RGBA", (tw, th), (0, 0, 0, 0))
        px = (tw - nw) // 2 + int(dx_frac * tw)
        py = th - nh - 12 + int(dy_frac * th)
        px = max(2, min(tw - nw - 2, px))
        py = max(2, min(th - nh - 2, py))
        canvas.paste(scaled, (px, py), scaled)
        if add_arcs:
            sd = ImageDraw.Draw(canvas)
            sd.arc([12, 75, 165, 225], 125, 245, fill=(255, 232, 120, 225), width=6)
            sd.arc([4, 58, 182, 245], 132, 238, fill=(255, 255, 255, 190), width=3)
        return canvas

    # 3-frame Smash cycle: 01 Wind-up (lean right) -> 02 Impact (lunge left + comic arcs) -> 03 Follow-through
    smash_frames = [
        ("c6_bob_smash_01", fit_smash(smash_base, rot_deg=-9,  dx_frac=0.04,  dy_frac=-0.01, add_arcs=False)),
        ("c6_bob_smash_02", fit_smash(smash_base, rot_deg=11,  dx_frac=-0.05, dy_frac=0.00,  add_arcs=True)),
        ("c6_bob_smash_03", fit_smash(smash_base, rot_deg=15,  dx_frac=-0.03, dy_frac=0.01,  add_arcs=False)),
    ]
    for name, fr in smash_frames:
        fr.save(os.path.join(OUT_DIR, f"{name}.png"))
        print(f"  -> {name}.png (380x480)")
    smash_frames[1][1].save(os.path.join(OUT_DIR, "c6_bob_smash.png"))

    # Polished Horizontal Window Dive (from c6_bob_run_01 normal focused face, un-mirrored '7'!)
    run1_path = os.path.join(OUT_DIR, "c6_bob_run_01.png")
    dive_src = Image.open(run1_path).convert("RGBA") if os.path.exists(run1_path) else Image.open(os.path.join(RAW_DIR, "bob_run_raw.png")).convert("RGBA")
    dive_flipped = dive_src.transpose(Image.FLIP_LEFT_RIGHT)
    dive_flipped = unmirror_number_seven(dive_flipped)
    # Positive CCW rotation in PIL tilts Bob HEADFIRST forward-left into the broken window!
    dive_rot = dive_flipped.rotate(38, expand=True, resample=Image.Resampling.BICUBIC)
    bb = dive_rot.getbbox()
    if bb:
        dive_rot = dive_rot.crop(bb)
    tw, th = 440, 320
    scale = min((tw - 50) / dive_rot.width, (th - 16) / dive_rot.height)
    nw, nh = int(dive_rot.width * scale), int(dive_rot.height * scale)
    scaled = dive_rot.resize((nw, nh), Image.Resampling.LANCZOS)
    dive_canvas = Image.new("RGBA", (tw, th), (0, 0, 0, 0))
    px = (tw - nw) // 2 - 14
    py = (th - nh) // 2
    dive_canvas.paste(scaled, (px, py), scaled)
    # Crisp dynamic horizontal speed lines trailing behind Bob's sneakers
    dd = ImageDraw.Draw(dive_canvas)
    for ly, lx0, lx1, alpha in [(85, 330, 428, 195), (150, 345, 434, 220), (215, 325, 420, 175)]:
        dd.line([(lx0, ly), (lx1, ly + 10)], fill=(230, 245, 255, alpha), width=4)
    dive_canvas.save(os.path.join(OUT_DIR, "c6_bob_dive.png"))
    print("  -> c6_bob_dive.png (440x320, un-mirrored '7' + headfirst window dive)")

    # Save preview contact sheet for Smash + Dive
    sheet = Image.new("RGBA", (380 * 3 + 440, 480), (24, 30, 44, 255))
    for i, (_, fr) in enumerate(smash_frames):
        sheet.alpha_composite(fr, (i * 380, 0))
    sheet.alpha_composite(dive_canvas, (380 * 3, 80))
    sheet.save(os.path.join(TOOLS_DIR, "preview_c6_smash_dive.png"))
    print("Saved contact sheet: tools/preview_c6_smash_dive.png")


def build_burger_horde_and_splat():
    """Build 4-frame animated Burger Horde run cycle + wall-impact c6_burger_splat.png."""
    from PIL import ImageEnhance

    print("Building 4-frame Burger Horde Run Cycle & Wall Splat...")
    intro_burger_path = os.path.join(ROOT_DIR, "assets", "intro", "intro_burger.png")
    head_orig = Image.open(intro_burger_path).convert("RGBA")
    head = head_orig.crop(head_orig.getbbox())
    hw, hh = head.size

    def make_running_burger(scale, leg_angle_l, leg_angle_r, brightness=1.0, squish_x=1.0, squish_y=1.0):
        bw = int(hw * scale * squish_x)
        bh = int(hh * scale * squish_y)
        b_scaled = head.resize((bw, bh), Image.Resampling.LANCZOS)
        if brightness != 1.0:
            b_scaled = ImageEnhance.Brightness(b_scaled).enhance(brightness)

        tot_h = int(bh * 1.55)
        b_img = Image.new("RGBA", (bw + 80, tot_h), (0, 0, 0, 0))
        draw = ImageDraw.Draw(b_img)

        cx = (bw + 80) // 2
        hip_y = int(bh * 0.86)
        thigh_w = max(10, int(22 * scale))
        calf_w = max(8, int(18 * scale))

        lx1, ly1 = cx - int(bw * 0.18), hip_y
        lx2 = lx1 + int(np.cos(np.radians(leg_angle_l)) * (bh * 0.48))
        ly2 = ly1 + int(np.sin(np.radians(leg_angle_l)) * (bh * 0.48))
        fx1 = lx2 + int(np.cos(np.radians(leg_angle_l + 35)) * (bh * 0.22))
        fy1 = ly2 + int(np.sin(np.radians(leg_angle_l + 35)) * (bh * 0.16))

        rx1, ry1 = cx + int(bw * 0.18), hip_y
        rx2 = rx1 + int(np.cos(np.radians(leg_angle_r)) * (bh * 0.48))
        ry2 = ry1 + int(np.sin(np.radians(leg_angle_r)) * (bh * 0.48))
        fx2 = rx2 + int(np.cos(np.radians(leg_angle_r + 35)) * (bh * 0.22))
        fy2 = ry2 + int(np.sin(np.radians(leg_angle_r + 35)) * (bh * 0.16))

        draw.ellipse([cx - int(bw * 0.45), tot_h - 18, cx + int(bw * 0.45), tot_h - 2], fill=(10, 14, 22, 115))
        for p0, p1, w_in, col_in in [
            ((lx1, ly1), (lx2, ly2), thigh_w, (32, 38, 52, 255)),
            ((lx2, ly2), (fx1, fy1), calf_w,  (40, 48, 64, 255)),
            ((rx1, ry1), (rx2, ry2), thigh_w, (32, 38, 52, 255)),
            ((rx2, ry2), (fx2, fy2), calf_w,  (40, 48, 64, 255)),
        ]:
            draw.line([p0, p1], fill=(15, 18, 24, 255), width=w_in + 4)
            draw.line([p0, p1], fill=col_in, width=w_in)

        def draw_sneaker(kx, ky, toe_x, toe_y):
            foot_len = max(20, int(42 * scale))
            foot_h = max(10, int(20 * scale))
            sx0, sx1 = min(kx, toe_x) - foot_len // 2, max(kx, toe_x) + foot_len // 2
            sy0, sy1 = min(ky, toe_y) - foot_h // 2, max(ky, toe_y) + foot_h // 2
            draw.ellipse([sx0, sy0, sx1, sy1], fill=(245, 245, 245, 255), outline=(15, 18, 24, 255), width=2)
            mid_y = (sy0 + sy1) // 2
            draw.line([(sx0 + 4, mid_y), (sx1 - 4, mid_y)], fill=(225, 42, 38, 255), width=max(2, int(4 * scale)))

        draw_sneaker(lx2, ly2, fx1, fy1)
        draw_sneaker(rx2, ry2, fx2, fy2)
        b_img.paste(b_scaled, (40, 0), b_scaled)
        return b_img

    # 4-frame staggered galloping stride cycle for all 3 chasing monster burgers
    stride_phases = [
        # (b1_l, b1_r, b1_dy), (b2_l, b2_r, b2_dy), (b3_l, b3_r, b3_dy)
        ((58, 128, 16), (118, 64, 28),  (55, 134, 12)),
        ((92, 96,  24), (88,  98, 20),  (95, 92,  22)),
        ((128, 58, 14), (62, 122, 30),  (132, 56, 10)),
        ((96, 88,  22), (96,  86, 22),  (90, 96,  20)),
    ]

    horde_frames = []
    for idx, (p1, p2, p3) in enumerate(stride_phases, start=1):
        canvas = Image.new("RGBA", (440, 300), (0, 0, 0, 0))
        b1 = make_running_burger(0.34, p1[0], p1[1], 0.75)
        canvas.alpha_composite(b1, (230, p1[2]))
        b2 = make_running_burger(0.38, p2[0], p2[1], 0.88)
        canvas.alpha_composite(b2, (120, p2[2]))
        b3 = make_running_burger(0.46, p3[0], p3[1], 1.00)
        canvas.alpha_composite(b3, (0, p3[2]))
        name = f"c6_burger_horde_0{idx}"
        canvas.save(os.path.join(OUT_DIR, f"{name}.png"))
        horde_frames.append(canvas)
        print(f"  -> {name}.png (440x300)")

    horde_frames[0].save(os.path.join(OUT_DIR, "c6_burger_horde.png"))

    # Wall-impact SPLAT frame: burgers compressed horizontally into the brick facade with ketchup & mustard splash!
    splat = Image.new("RGBA", (440, 300), (0, 0, 0, 0))
    sd = ImageDraw.Draw(splat)
    # Ketchup & mustard comic splatter burst on right side (impact wall)
    for sx, sy, sr, col in [
        (375, 95, 28, (220, 35, 30, 235)),
        (395, 145, 22, (245, 195, 30, 235)),
        (360, 175, 25, (210, 30, 25, 230)),
        (410, 70, 14, (245, 195, 30, 220)),
        (415, 195, 15, (220, 35, 30, 220)),
        (345, 55, 16, (220, 35, 30, 215)),
        (405, 118, 12, (255, 235, 120, 230)),
    ]:
        sd.ellipse([sx - sr, sy - sr, sx + sr, sy + sr], fill=col, outline=(20, 12, 6, 220), width=2)
    # Squished burgers slammed into each other against the wall
    s1 = make_running_burger(0.35, 130, 50, 0.80, squish_x=0.72, squish_y=1.18)
    splat.alpha_composite(s1, (245, 10))
    s2 = make_running_burger(0.39, 138, 45, 0.90, squish_x=0.75, squish_y=1.16)
    splat.alpha_composite(s2, (145, 18))
    s3 = make_running_burger(0.46, 142, 42, 1.00, squish_x=0.78, squish_y=1.14)
    splat.alpha_composite(s3, (35, 12))
    # Comic impact stars at collision edge
    for cx, cy in [(385, 85), (395, 165)]:
        sd.polygon([(cx, cy - 18), (cx + 6, cy - 6), (cx + 18, cy), (cx + 6, cy + 6),
                    (cx, cy + 18), (cx - 6, cy + 6), (cx - 18, cy), (cx - 6, cy - 6)],
                   fill=(255, 245, 160, 255), outline=(20, 12, 6, 255))
    splat.save(os.path.join(OUT_DIR, "c6_burger_splat.png"))
    print("  -> c6_burger_splat.png (440x300)")

    # Save burger preview sheet (4 run + 1 splat)
    bsheet = Image.new("RGBA", (440 * 5, 300), (24, 30, 44, 255))
    for i, fr in enumerate(horde_frames + [splat]):
        bsheet.alpha_composite(fr, (i * 440, 0))
    bsheet.save(os.path.join(TOOLS_DIR, "preview_c6_burgers.png"))
    print("Saved contact sheet: tools/preview_c6_burgers.png")


def build_shattered_window_and_shards():
    """Build realistic empty-breach c6_window_shattered.png & 3 glass shard sprites."""
    print("Building realistic Shattered Window (open hole + sharp edge teeth) & Glass Shards...")
    intact_path = os.path.join(OUT_DIR, "c6_window_intact.png")
    if not os.path.exists(intact_path):
        print("  Skipping: c6_window_intact.png not found")
        return

    intact_im = Image.open(intact_path).convert("RGBA")
    arr = np.array(intact_im)
    h, w, _ = arr.shape
    alpha = arr[:, :, 3]

    # 1. Base frame: keep only solid wooden outer frame & border (alpha >= 240)
    frame_arr = arr.copy()
    frame_arr[alpha < 240] = 0

    # 2. Break central crossbars / mullions cleanly across the entire jump breach
    Y, X = np.ogrid[:h, :w]
    # Break vertical mullion
    snap_vert = (X >= 128) & (X <= 152) & (Y >= 65) & (Y <= 380)
    # Break all 3 horizontal bars across the wide center opening
    snap_horiz_mid = (Y >= 188) & (Y <= 222) & (X >= 35) & (X <= 245)
    snap_horiz_low = (Y >= 282) & (Y <= 298) & (X >= 45) & (X <= 235)
    snap_horiz_top = (Y >= 106) & (Y <= 126) & (X >= 45) & (X <= 235)
    frame_arr[snap_vert | snap_horiz_mid | snap_horiz_low | snap_horiz_top] = 0

    out_im = Image.fromarray(frame_arr, mode="RGBA")
    draw = ImageDraw.Draw(out_im)

    # Add splintered wood stumps at broken bar ends
    # Top vertical mullion stump (y around 65)
    for sp_x, sp_y in [(135, 68), (140, 74), (145, 67)]:
        draw.line([(sp_x, 62), (sp_x, sp_y)], fill=(55, 38, 24, 255), width=2)
    # Bottom vertical mullion stump (y around 380)
    for sp_x, sp_y in [(135, 377), (140, 372), (145, 378)]:
        draw.line([(sp_x, 384), (sp_x, sp_y)], fill=(55, 38, 24, 255), width=2)
    # Mid horizontal bar stumps
    for sp_x, sp_y in [(42, 200), (46, 205), (40, 211)]:
        draw.line([(32, sp_y), (sp_x, sp_y)], fill=(55, 38, 24, 255), width=2)
    for sp_x, sp_y in [(238, 200), (234, 205), (240, 211)]:
        draw.line([(248, sp_y), (sp_x, sp_y)], fill=(55, 38, 24, 255), width=2)

    # 3. Draw realistic sharp jagged glass teeth along the frame edges
    np.random.seed(1337)

    # Bottom sill (y around 414, pointing up) - varied jagged teeth
    cur_x = 18
    while cur_x < 262:
        next_x = min(262, cur_x + np.random.randint(16, 36))
        mid_x = (cur_x + next_x) // 2 + np.random.randint(-3, 4)
        tip_y = 414 - np.random.randint(18, 52)
        poly = [(cur_x, 414), (mid_x, tip_y), (next_x, 414)]
        draw.polygon(poly, fill=(195, 238, 255, 175), outline=(24, 40, 56, 230))
        draw.line([(mid_x, tip_y), (cur_x, 414)], fill=(255, 255, 255, 240), width=2)
        cur_x = next_x

    # Left border (x around 16, pointing right)
    cur_y = 414
    while cur_y > 85:
        next_y = max(85, cur_y - np.random.randint(20, 42))
        mid_y = (cur_y + next_y) // 2
        tip_x = 16 + np.random.randint(14, 35)
        poly = [(16, cur_y), (tip_x, mid_y), (16, next_y)]
        draw.polygon(poly, fill=(195, 238, 255, 175), outline=(24, 40, 56, 230))
        draw.line([(tip_x, mid_y), (16, next_y)], fill=(255, 255, 255, 240), width=2)
        cur_y = next_y

    # Right border (x around 264, pointing left)
    cur_y = 414
    while cur_y > 85:
        next_y = max(85, cur_y - np.random.randint(20, 42))
        mid_y = (cur_y + next_y) // 2
        tip_x = 264 - np.random.randint(14, 35)
        poly = [(264, cur_y), (tip_x, mid_y), (264, next_y)]
        draw.polygon(poly, fill=(195, 238, 255, 175), outline=(24, 40, 56, 230))
        draw.line([(tip_x, mid_y), (264, cur_y)], fill=(255, 255, 255, 240), width=2)
        cur_y = next_y

    # Top arch hanging teeth
    for tx, ty, tip_len in [(80, 52, 28), (115, 34, 38), (140, 26, 44), (165, 34, 36), (200, 52, 26)]:
        poly = [(tx - 14, ty), (tx, ty + tip_len), (tx + 14, ty + 4)]
        draw.polygon(poly, fill=(195, 238, 255, 175), outline=(24, 40, 56, 230))
        draw.line([(tx, ty + tip_len), (tx - 14, ty)], fill=(255, 255, 255, 240), width=2)

    # Save c6_window_shattered.png
    out_path = os.path.join(OUT_DIR, "c6_window_shattered.png")
    out_im.save(out_path)
    print(f"  -> c6_window_shattered.png ({w}x{h}, open breach with sharp perimeter teeth)")

    # 4. Generate 3 individual sharp glass shard sprites
    def make_shard(sw, sh, points, fill_col=(200, 240, 255, 210), hl_col=(255, 255, 255, 255), out_col=(20, 38, 55, 235)):
        sim = Image.new("RGBA", (sw, sh), (0, 0, 0, 0))
        sd = ImageDraw.Draw(sim)
        sd.polygon(points, fill=fill_col, outline=out_col)
        sd.line([points[0], points[1]], fill=hl_col, width=2)
        return sim

    # Shard 1: Large sharp triangular glass wedge (44x44)
    shard1 = make_shard(44, 44, [(6, 38), (38, 34), (20, 6)])
    shard1.save(os.path.join(OUT_DIR, "c6_glass_shard_01.png"))
    print("  -> c6_glass_shard_01.png (44x44)")

    # Shard 2: Long pointed glass needle / dagger (32x56)
    shard2 = make_shard(32, 56, [(6, 50), (26, 42), (14, 4)])
    shard2.save(os.path.join(OUT_DIR, "c6_glass_shard_02.png"))
    print("  -> c6_glass_shard_02.png (32x56)")

    # Shard 3: Small sharp diamond / polygon shard (28x28)
    shard3 = make_shard(28, 28, [(4, 14), (14, 24), (24, 12), (14, 4)])
    shard3.save(os.path.join(OUT_DIR, "c6_glass_shard_03.png"))
    print("  -> c6_glass_shard_03.png (28x28)")

    # Preview contact sheet
    psheet = Image.new("RGBA", (280 + 44 + 32 + 28 + 60, 430), (24, 30, 44, 255))
    psheet.alpha_composite(out_im, (10, 0))
    psheet.alpha_composite(shard1, (300, 50))
    psheet.alpha_composite(shard2, (350, 50))
    psheet.alpha_composite(shard3, (390, 50))
    psheet.save(os.path.join(TOOLS_DIR, "preview_c6_shattered_window.png"))
    print("Saved contact sheet: tools/preview_c6_shattered_window.png")


def main():
    print("=== Building Cutscene 6 Realistic Bob & Horde Animations ===")
    build_knock_fx()
    process_run_sheet()
    process_knock_sheet()
    build_smash_and_dive_animations()
    build_burger_horde_and_splat()
    build_shattered_window_and_shards()
    print("=== Done! ===")


if __name__ == "__main__":
    main()
