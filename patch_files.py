import os

themes = [
    ("matcha_green", "#606C38", "#879854"),
    ("pistachio", "#98D8AA", "#C1E8CE"),
    ("electric_tennis_neon", "#B5E550", "#D2F57A"),
    ("electric_turquoise", "#48CAE4", "#ADE8F4"),
    ("cobalt_blue", "#1D3557", "#457B9D"),
    ("lavender_dream", "#7B68EE", "#BDB2FF"),
    ("deep_berry", "#8338EC", "#BE95FF"),
    ("terracotta", "#BC4749", "#E37A7B"),
    ("bright_coral", "#FF6B6B", "#FFA8A8"),
    ("apricot_sunset", "#F4A261", "#F8C291"),
    ("banana_milk", "#F9C74F", "#FFE29A"),
    ("bubblegum_pink", "#F72585", "#FF85A1"),
    ("olive_drab", "#588157", "#7E9F7D"),
    ("slate_graphite", "#2B2D42", "#4A4E69"),
    ("chalk_white", "#E0E1DD", "#FFFFFF"),
    ("natural_raw_pine", "#D4A373", "#FAEDCD")
]

types = ["a", "b", "c"]

def hex_to_rgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))

# 1. Update main.atlas
atlas_path = r"c:\Users\MadKalmar\Scroll to Fit\main\main.atlas"
with open(atlas_path, "r") as f:
    lines = f.read().splitlines()

# Filter out old crate images
new_lines = []
skip = False
for line in lines:
    if "image: \"/assets/obstacles/crates/crate_" in line or "image: \"/assets/obstacles/crates/splinter_" in line:
        continue # handled by block skipping
    if "image: \"/assets/obstacles/crate_" in line or "image: \"/assets/obstacles/splinter_" in line:
        pass # old format
    new_lines.append(line)

# Wait, it's easier to just rebuild the images section.
# Let's find where 'animations {' starts.
anim_idx = 0
for i, line in enumerate(lines):
    if line.startswith("animations {"):
        anim_idx = i
        break

# The lines before anim_idx are images. Let's keep images that are NOT crates or splinters.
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

for t, _, _ in themes:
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


# 2. Update obstacle.script
script_path = r"c:\Users\MadKalmar\Scroll to Fit\main\obstacle.script"
with open(script_path, "r") as f:
    content = f.read()

# Build CRATE_VARIANTS block
block = "local CRATE_VARIANTS = {\n"
for t, b_hex, _ in themes:
    r, g, b = hex_to_rgb(b_hex)
    v4 = f"vmath.vector4({r/255.0:.3f}, {g/255.0:.3f}, {b/255.0:.3f}, 1.0)"
    block += f"    -- {t}\n"
    for ty in types:
        block += f'    {{ anim = hash("crate_{t}_{ty}"), color = {v4} }},\n'
block += "}"

import re
content = re.sub(r"local CRATE_VARIANTS = \{.*?\n\}", block, content, flags=re.DOTALL)

with open(script_path, "w") as f:
    f.write(content)

print("Patch successful!")
