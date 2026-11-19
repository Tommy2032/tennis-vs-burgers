import os
import re
import sys

def verify():
    workspace = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    print("=== Verifying Level 5 Bakery Defense ===")

    # 1. Check Atlas images
    atlas_path = os.path.join(workspace, "main", "level_bakery", "level_bakery.atlas")
    assert os.path.exists(atlas_path), "Atlas not found!"
    with open(atlas_path, "r", encoding="utf-8") as f:
        atlas_content = f.read()
    
    images = re.findall(r'image:\s*"([^"]+)"', atlas_content)
    print(f"Found {len(images)} image references in atlas.")
    missing_images = []
    for img in images:
        rel_img = img.lstrip("/").replace("/", os.sep)
        full_img = os.path.join(workspace, rel_img)
        if not os.path.exists(full_img):
            missing_images.append(img)
    if missing_images:
        print("ERROR: Missing atlas images:", missing_images)
        sys.exit(1)
    else:
        print("All atlas images verified successfully!")

    # 2. Check Collection sounds
    col_path = os.path.join(workspace, "main", "level_bakery", "level_bakery.collection")
    assert os.path.exists(col_path), "Collection not found!"
    with open(col_path, "r", encoding="utf-8") as f:
        col_content = f.read()

    sounds = re.findall(r'sound:\s*\\*"([^\\"\n]+)\\*"', col_content)
    print(f"Found {len(sounds)} sound references in collection.")
    missing_sounds = []
    for snd in sounds:
        rel_snd = snd.lstrip("/").replace("/", os.sep)
        full_snd = os.path.join(workspace, rel_snd)
        if not os.path.exists(full_snd):
            missing_sounds.append(snd)
    if missing_sounds:
        print("ERROR: Missing sounds:", missing_sounds)
        sys.exit(1)
    else:
        print("All collection sounds verified successfully!")

    # 3. Check Controller collection
    ctrl_path = os.path.join(workspace, "main", "controller.collection")
    with open(ctrl_path, "r", encoding="utf-8") as f:
        ctrl_content = f.read()
    assert "level_bakery_proxy" in ctrl_content, "level_bakery_proxy missing from controller.collection!"
    print("controller.collection verified!")

    # 4. Check Loader script
    loader_path = os.path.join(workspace, "main", "loader.script")
    with open(loader_path, "r", encoding="utf-8") as f:
        loader_content = f.read()
    assert "show_level5_bakery" in loader_content, "show_level5_bakery missing from loader.script!"
    assert "#level_bakery_proxy" in loader_content, "#level_bakery_proxy missing from loader.script!"
    print("loader.script verified!")

    # 5. Check start_points.lua
    sp_path = os.path.join(workspace, "main", "start_points.lua")
    with open(sp_path, "r", encoding="utf-8") as f:
        sp_content = f.read()
    assert "level5_bakery" in sp_content, "level5_bakery missing from start_points.lua!"
    print("start_points.lua verified!")

    # 6. Check localization
    loc_path = os.path.join(workspace, "main", "localization.lua")
    with open(loc_path, "r", encoding="utf-8") as f:
        loc_content = f.read()
    assert "start_level5_bakery" in loc_content, "start_level5_bakery missing in localization!"
    assert "desc_level5_bakery" in loc_content, "desc_level5_bakery missing in localization!"
    assert "tag_defense" in loc_content, "tag_defense missing in localization!"
    print("localization.lua verified!")

    print("\nALL LEVEL 5 ASSETS, CONFIGS, AND WIRING VERIFIED 100% OK!")

if __name__ == "__main__":
    verify()
