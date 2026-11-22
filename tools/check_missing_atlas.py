import os
import re

with open("main/level_bakery/level_bakery.gui_script", "r", encoding="utf-8") as f:
    text = f.read()

refs = set(re.findall(r'"level_bakery",\s*"([^"]+)"', text))
for m in re.finditer(r'play_flipbook\([^,]+,\s*"([^"]+)"\)', text):
    refs.add(m.group(1))

# Also dynamically constructed names in code:
# snatch: "l5_defeat_snatch_" .. m_name
# triumph: "l5_defeat_triumph_" .. m_name
# snap: string.format("l5_bob_snap_%02d", phase)
# reload: string.format("l5_bob_reload_%02d", frame_idx)
# aim: AIM_DATA: shoot, smoke, frame

for p in [1, 2, 3]:
    refs.add(f"l5_bob_snap_{p:02d}")
for m in ["burger", "pizza", "fries", "cola"]:
    refs.add(f"l5_defeat_snatch_{m}")
    refs.add(f"l5_defeat_triumph_{m}")

for d in ["center", "left", "right"]:
    refs.add(f"l5_bob_aim_{d}")
    refs.add(f"l5_bob_shoot_{d}")
    refs.add(f"l5_bob_smoke_{d}")

with open("main/level_bakery/level_bakery.atlas", "r", encoding="utf-8") as f:
    atlas_text = f.read()

atlas_imgs = set(re.findall(r'/assets/level_bakery/([^.]+)\.png', atlas_text))
atlas_anims = set(re.findall(r'id:\s*"([^"]+)"', atlas_text))
atlas_all = atlas_imgs.union(atlas_anims)

print("=== REFERENCED BUT NOT IN ATLAS ===")
for r in sorted(refs):
    if r not in atlas_all and not r.startswith("film_"):
        exists = os.path.exists(os.path.join("assets/level_bakery", r + ".png"))
        print(f" - {r} (exists on disk: {exists})")
