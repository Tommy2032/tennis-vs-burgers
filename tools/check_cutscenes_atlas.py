import os
import re

for cs in ['cutscene4', 'cutscene5']:
    atlas_path = f'main/cutscenes/{cs}/{cs}.atlas'
    with open(atlas_path, 'r', encoding='utf-8') as f:
        atlas_text = f.read()
    
    # check images
    image_paths = re.findall(r'image:\s*"([^"]+)"', atlas_text)
    missing = []
    for p in image_paths:
        clean_p = p.lstrip('/')
        if not os.path.exists(clean_p):
            missing.append(clean_p)
    print(f'{cs}.atlas missing images:', len(missing), missing[:5])
    
    # check gui script references
    gui_path = f'main/cutscenes/{cs}/{cs}.gui_script'
    with open(gui_path, 'r', encoding='utf-8') as f:
        gui_text = f.read()
    atlas_ids = set(re.findall(r'id:\s*"([^"]+)"', atlas_text))
    for p in image_paths:
        fname = os.path.splitext(os.path.basename(p))[0]
        atlas_ids.add(fname)
    
    flipbooks = re.findall(r'play_flipbook\([^,]+,\s*"([^"]+)"\)', gui_text)
    missing_fb = [fb for fb in flipbooks if fb not in atlas_ids and not fb.startswith('film_')]
    print(f'{cs}.gui_script missing flipbooks/textures:', len(missing_fb), missing_fb[:5])
