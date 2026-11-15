import re
import os
import sys

root = os.getcwd()

def check_file(rel_path):
    full = os.path.join(root, rel_path.lstrip('/'))
    exists = os.path.exists(full)
    if not exists:
        print(f"MISSING FILE: {rel_path} -> {full}")
    return exists

all_ok = True

# 1. Check atlas images
atlas_path = "main/cutscenes/cutscene_bakery/cutscene_bakery.atlas"
atlas_content = open(atlas_path, "r", encoding="utf-8").read()
atlas_images = re.findall(r'image:\s*"([^"]+)"', atlas_content)
print(f"Atlas defines {len(atlas_images)} image references.")
for img in atlas_images:
    if not check_file(img):
        all_ok = False

# 2. Check collection sounds
coll_path = "main/cutscenes/cutscene_bakery/cutscene_bakery.collection"
coll_content = open(coll_path, "r", encoding="utf-8").read()
coll_sounds = re.findall(r'sound:\s*\\+"([^\\"]+)\\+"', coll_content)
print(f"Collection defines {len(coll_sounds)} sound file references.")
for snd in coll_sounds:
    if not check_file(snd):
        all_ok = False

# 3. Check gui file
gui_path = "main/cutscenes/cutscene_bakery/cutscene_bakery.gui"
gui_content = open(gui_path, "r", encoding="utf-8").read()
for f in re.findall(r'font:\s*"([^"]+)"', gui_content):
    if not check_file(f):
        all_ok = False
for t in re.findall(r'texture:\s*"([^"]+)"', gui_content):
    if not check_file(t):
        all_ok = False

# 4. Check flipbook names used in gui_script
flipbooks_in_atlas = set()
for m in re.findall(r'image:\s*"[^"]+/([^./]+)\.png"', atlas_content):
    flipbooks_in_atlas.add(m)
for a in re.findall(r'id:\s*"([^"]+)"', atlas_content):
    flipbooks_in_atlas.add(a)

# Character nodes use the existing gameplay atlases selected in cutscene_bakery.gui.
for texture_path in re.findall(r'texture:\s*"([^\"]+\.atlas)"', gui_content):
    atlas_file = os.path.join(root, texture_path.lstrip('/'))
    if os.path.exists(atlas_file):
        other_atlas = open(atlas_file, "r", encoding="utf-8").read()
        flipbooks_in_atlas.update(re.findall(r'id:\s*"([^"]+)"', other_atlas))

script_path = "main/cutscenes/cutscene_bakery/cutscene_bakery.gui_script"
script_content = open(script_path, "r", encoding="utf-8").read()
script_fbs = set(re.findall(r'gui\.play_flipbook\([^,]+,\s*"([^"]+)"\)', script_content))
# State-driven animations are passed through play_anim() so the flipbook is
# started only when the state changes.  Include those IDs in the atlas check.
script_fbs.update(re.findall(r'play_anim\([^,]+,\s*[^,]+,\s*[^,]+,\s*"([^"]+)"\)', script_content))
print(f"Script uses {len(script_fbs)} flipbooks/animations: {sorted(list(script_fbs))}")
for fb in script_fbs:
    if fb not in flipbooks_in_atlas:
        print(f"MISSING FLIPBOOK IN ATLAS: {fb}")
        all_ok = False

# 5. Check sound IDs triggered in gui_script
sound_ids_in_coll = set(re.findall(r'id:\s*\\+"([^\\"]+)\\+"', coll_content))
print(f"Collection sound IDs: {sorted(list(sound_ids_in_coll))}")
script_sounds = set(re.findall(r's\s*=\s*"([^"]+)"', script_content))
for s in script_sounds:
    sid = "snd_" + s
    if sid not in sound_ids_in_coll:
        print(f"MISSING SOUND IN COLLECTION: {sid}")
        all_ok = False

if all_ok:
    print("\n>>> ALL VALIDATION CHECKS PASSED SUCCESSFULLY (100%)! <<<")
else:
    print("\n>>> VALIDATION FAILED! <<<")
    sys.exit(1)
