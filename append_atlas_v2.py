with open('main/main.atlas', 'r', encoding='utf-8') as f:
    content = f.read()

idx = content.rfind('margin: 0')
if idx != -1:
    content = content[:idx]

new_content = """animations {
  id: "sedan"
  images { image: "/assets/sedan.png" }
  playback: PLAYBACK_NONE
  fps: 1
}
animations {
  id: "hatchback"
  images { image: "/assets/hatchback.png" }
  playback: PLAYBACK_NONE
  fps: 1
}
animations {
  id: "pickup"
  images { image: "/assets/pickup.png" }
  playback: PLAYBACK_NONE
  fps: 1
}
animations {
  id: "box_truck"
  images { image: "/assets/box_truck.png" }
  playback: PLAYBACK_NONE
  fps: 1
}
margin: 0
extrude_borders: 2
inner_padding: 0
"""

with open('main/main.atlas', 'w', encoding='utf-8') as f:
    f.write(content + new_content)
