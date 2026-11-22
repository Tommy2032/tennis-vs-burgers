"""Build Cutscene 5 Tom frames from the canonical Cutscene 4 layers."""

from pathlib import Path
from PIL import Image, ImageEnhance


ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "assets" / "cutscenes" / "cutscene4"
OUT = ROOT / "assets" / "cutscenes" / "cutscene5"
PREVIEW = ROOT / "tools" / "c5_tom_contact_sheet.png"

CANVAS = (340, 480)
SCALE = 1.15

SETS = {
    "c5_tom_idle": ("c4_tom_body_serious.png", "c4_tom_arms_serious.png"),
    "c5_tom_listen": ("c4_tom_body_listen.png", "c4_tom_arms_listen.png"),
    "c5_tom_react": ("c4_tom_body_sip.png", "c4_tom_arms_sip.png"),
}
COUNTS = {"c5_tom_idle": 4, "c5_tom_listen": 4, "c5_tom_react": 5}


def scale_image(image: Image.Image) -> Image.Image:
    return image.resize(
        (round(image.width * SCALE), round(image.height * SCALE)),
        Image.Resampling.LANCZOS,
    )


def compose(body_name: str, arms_name: str, frame_index: int) -> Image.Image:
    body = scale_image(Image.open(SOURCE / body_name).convert("RGBA"))
    arms = scale_image(Image.open(SOURCE / arms_name).convert("RGBA"))
    canvas = Image.new("RGBA", CANVAS, (0, 0, 0, 0))

    body_x = (CANVAS[0] - body.width) // 2
    body_y = 20 + (frame_index % 2)
    arms_x = (CANVAS[0] - arms.width) // 2
    arms_y = 248 + (frame_index % 2)
    canvas.alpha_composite(body, (body_x, body_y))
    canvas.alpha_composite(arms, (arms_x, arms_y))

    factor = (0.99, 1.0, 1.01, 1.0)[frame_index % 4]
    return ImageEnhance.Brightness(canvas).enhance(factor)


def make_frames() -> list[tuple[str, int, Image.Image]]:
    OUT.mkdir(parents=True, exist_ok=True)
    frames = []
    for set_name, (body, arms) in SETS.items():
        for index in range(1, COUNTS[set_name] + 1):
            frame = compose(body, arms, index - 1)
            path = OUT / f"{set_name}_{index:02d}.png"
            frame.save(path)
            frames.append((set_name, index, frame))
            print(f"{path.name}: {frame.size}")
    return frames


def make_contact_sheet(frames: list[tuple[str, int, Image.Image]]) -> None:
    from PIL import ImageDraw

    card_w, card_h, columns = 220, 300, 4
    rows = (len(frames) + columns - 1) // columns
    sheet = Image.new("RGB", (card_w * columns, card_h * rows), (26, 32, 46))
    draw = ImageDraw.Draw(sheet)
    for i, (set_name, index, frame) in enumerate(frames):
        x, y = (i % columns) * card_w, (i // columns) * card_h
        preview = frame.copy()
        preview.thumbnail((200, 260))
        bg = Image.new("RGBA", preview.size, (135, 140, 150, 255))
        bg.alpha_composite(preview)
        sheet.paste(bg.convert("RGB"), (x + (card_w - preview.width) // 2, y + 4))
        draw.text((x + 8, y + 270), f"{set_name}_{index:02d}", fill=(240, 240, 240))
    sheet.save(PREVIEW)
    print(f"Preview: {PREVIEW}")


if __name__ == "__main__":
    make_contact_sheet(make_frames())
