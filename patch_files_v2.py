import os
import re

themes = [
    ("coral_red", "#E76F51"),
    ("mint_green", "#2A9D8F"),
    ("warm_amber", "#E9C46A"),
    ("electric_cyan", "#0077B6"),
    ("natural_pine", "#C68B59"),
    ("industrial_slate", "#3D405B")
]

types = [1, 2, 3, 4, 5]

def hex_to_rgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))

atlas_path = r"c:\Users\MadKalmar\Scroll to Fit\main\main.atlas"
with open(atlas_path, "r") as f:
    lines = f.read().splitlines()

anim_idx = 0
for i, line in enumerate(lines):
    if line.startswith("animations {"):
        anim_idx = i
        break

keep_images = []
i = 0
while i < anim_idx:
    if lines[i] == "images {":
        img_line = lines[i+1]
        if "/assets/obstacles/" not in img_line:
            keep_images.append(lines[i])
            keep_images.append(lines[i+1])
            keep_images.append(lines[i+2])
        i += 3
    else:
        i += 1

for t, _ in themes:
    for ty in types:
        keep_images.append("images {")
        keep_images.append(f'  image: "/assets/obstacles/crates/crate_{t}_{ty}.png"')
        keep_images.append("}")

for i in range(1, 5):
    keep_images.append("images {")
    keep_images.append(f'  image: "/assets/obstacles/crates/splinter_{i}.png"')
    keep_images.append("}")

final_atlas = "\n".join(keep_images) + "\n" + "\n".join(lines[anim_idx:]) + "\n"
with open(atlas_path, "w") as f:
    f.write(final_atlas)

script_path = r"c:\Users\MadKalmar\Scroll to Fit\main\obstacle.script"
with open(script_path, "r") as f:
    content = f.read()

block = "local CRATE_VARIANTS = {\n"
for t, b_hex in themes:
    r, g, b = hex_to_rgb(b_hex)
    v4 = f"vmath.vector4({r/255.0:.3f}, {g/255.0:.3f}, {b/255.0:.3f}, 1.0)"
    block += f"    -- {t}\n"
    for ty in types:
        block += f'    {{ anim = hash("crate_{t}_{ty}"), color = {v4} }},\n'
block += "}"

content = re.sub(r"local CRATE_VARIANTS = \{.*?\n\}", block, content, flags=re.DOTALL)

with open(script_path, "w") as f:
    f.write(content)

print("Patch successful!")
