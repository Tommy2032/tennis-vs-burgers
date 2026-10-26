with open('main/main.atlas', 'r', encoding='utf-8') as f:
    content = f.read()

idx = content.rfind('margin: 0')
if idx != -1:
    content = content[:idx]

new_content = """animations {
  id: "ignis_25d"
  images { image: "/assets/ignis_25d.png" }
  playback: PLAYBACK_NONE
  fps: 1
}
animations {
  id: "note_25d"
  images { image: "/assets/note_25d.png" }
  playback: PLAYBACK_NONE
  fps: 1
}
animations {
  id: "accent_25d"
  images { image: "/assets/accent_25d.png" }
  playback: PLAYBACK_NONE
  fps: 1
}
animations {
  id: "k3_25d"
  images { image: "/assets/k3_25d.png" }
  playback: PLAYBACK_NONE
  fps: 1
}
animations {
  id: "box_truck_25d"
  images { image: "/assets/box_truck_25d.png" }
  playback: PLAYBACK_NONE
  fps: 1
}
margin: 0
extrude_borders: 2
inner_padding: 0
"""

with open('main/main.atlas', 'w', encoding='utf-8') as f:
    f.write(content + new_content)
