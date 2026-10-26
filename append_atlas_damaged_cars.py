import os

with open('main/main.atlas', 'r', encoding='utf-8') as f:
    content = f.read()

# remove trailing margin
idx = content.rfind('margin: 0')
if idx != -1:
    content = content[:idx]

new_anims = ""
for c in ["sedan", "hatchback", "truck"]:
    for state in ["normal", "damaged"]:
        anim_name = f"{c}_{state}"
        # Skip if already exists
        if f'id: "{anim_name}"' in content:
            continue
        new_anims += f"""animations {{
  id: "{anim_name}"
  images {{ image: "/assets/{anim_name}.png" }}
  playback: PLAYBACK_NONE
  fps: 1
}}
"""

if new_anims:
    with open('main/main.atlas', 'w', encoding='utf-8') as f:
        f.write(content + new_anims + "margin: 0\nextrude_borders: 2\ninner_padding: 0\n")
    print("Appended new car animations to atlas.")
else:
    print("Animations already exist.")
