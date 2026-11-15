"""Build the Cutscene 6 atlas from layered stage art and real sprite cycles."""

from pathlib import Path


OUT = Path("main/cutscenes/cutscene_bakery/cutscene_bakery.atlas")

STAGE_IMAGES = [
    "c6_ext_bg.png",
    "c6_int_bg.png",
    "c6_door_0.png",
    "c6_door_1.png",
    "c6_door_2.png",
    "c6_door_3.png",
]

EXTRA_IMAGES = [
    "/assets/cutscenes/cutscene5/c5_panel.png",
    "/assets/cutscenes/cutscene5/c5_arrow.png",
    "/assets/cutscenes/film_fx/film_vignette.png",
]

ANIMATIONS = {
    "c6_bob_run": [f"/assets/sprites3d/bob_shooter/run_up_{i:02d}.png" for i in range(8)],
    "c6_bob_idle": [f"/assets/sprites3d/bob_shooter/idle_{i:02d}.png" for i in range(6)],
    "c6_bob_swing": [f"/assets/sprites3d/bob_shooter/swing_{i:02d}.png" for i in range(8)],
    "c6_bob_hit": [f"/assets/sprites3d/bob_shooter/hit_react_{i:02d}.png" for i in range(6)],
    "c6_bob_relief": [f"/assets/sprites3d/bob_shooter/safe_relief_{i:02d}.png" for i in range(6)],
    "c6_burger_run": [f"/assets/sprites3d/burger/walk_{i:02d}.png" for i in range(8)],
    "c6_burger_jump": [f"/assets/sprites3d/burger/jump_{i:02d}.png" for i in range(8)],
    "c6_burger_land": [f"/assets/sprites3d/burger/land_recover_{i:02d}.png" for i in range(8)],
    "c6_burger_telegraph": [f"/assets/sprites3d/burger/telegraph_{i:02d}.png" for i in range(6)],
}

FPS = {
    "c6_bob_run": 14,
    "c6_bob_idle": 8,
    "c6_bob_swing": 24,
    "c6_bob_hit": 20,
    "c6_bob_relief": 12,
    "c6_burger_run": 14,
    "c6_burger_jump": 18,
    "c6_burger_land": 18,
    "c6_burger_telegraph": 12,
}


def image_block(path: str, trim=False):
    lines = ["images {", f'  image: "{path}"']
    if trim:
        lines.append("  sprite_trim_mode: SPRITE_TRIM_MODE_OFF")
    lines.append("}")
    return lines


def animation_block(anim_id, frames):
    lines = ["animations {", f'  id: "{anim_id}"']
    for frame in frames:
        lines.extend(["  images {", f'    image: "{frame}"', "  }"])
    lines.extend([
        "  playback: PLAYBACK_LOOP_FORWARD",
        f"  fps: {FPS[anim_id]}",
        "  flip_horizontal: 0",
        "  flip_vertical: 0",
        "}",
    ])
    return lines


def main():
    lines = []
    for name in STAGE_IMAGES:
        lines.extend(image_block(f"/assets/cutscenes/cutscene_bakery/{name}", trim=True))
    for path in EXTRA_IMAGES:
        lines.extend(image_block(path, trim=True))
    for anim_id, frames in ANIMATIONS.items():
        lines.extend(animation_block(anim_id, frames))
    lines.extend(["margin: 2", "extrude_borders: 2", "inner_padding: 0", ""])
    OUT.write_text("\n".join(lines), encoding="utf-8")
    print(f"Generated {OUT} with {len(STAGE_IMAGES) + len(EXTRA_IMAGES)} stage/UI images and {len(ANIMATIONS)} animations.")


if __name__ == "__main__":
    main()
