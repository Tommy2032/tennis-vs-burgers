with open('main/main.atlas', 'r', encoding='utf-8') as f:
    content = f.read()

idx = content.rfind('margin: 0')
if idx != -1:
    content = content[:idx]

new_content = """animations {
  id: "sedan_polished"
  images { image: "/assets/sedan_polished.png" }
  playback: PLAYBACK_NONE
  fps: 1
}
animations {
  id: "hatchback_polished"
  images { image: "/assets/hatchback_polished.png" }
  playback: PLAYBACK_NONE
  fps: 1
}
animations {
  id: "truck_polished"
  images { image: "/assets/truck_polished.png" }
  playback: PLAYBACK_NONE
  fps: 1
}
margin: 0
extrude_borders: 2
inner_padding: 0
"""

with open('main/main.atlas', 'w', encoding='utf-8') as f:
    f.write(content + new_content)
