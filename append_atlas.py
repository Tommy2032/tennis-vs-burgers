with open('main/main.atlas', 'r', encoding='utf-8') as f:
    content = f.read()

idx = content.rfind('margin: 0')
if idx != -1:
    content = content[:idx]

new_content = """images {
  image: "/assets/parking_lane.png"
}
animations {
  id: "car_ignis"
  images {
    image: "/assets/car_ignis.png"
  }
  playback: PLAYBACK_NONE
  fps: 1
  flip_horizontal: 0
  flip_vertical: 0
}
animations {
  id: "car_accent"
  images {
    image: "/assets/car_accent.png"
  }
  playback: PLAYBACK_NONE
  fps: 1
  flip_horizontal: 0
  flip_vertical: 0
}
animations {
  id: "car_k3"
  images {
    image: "/assets/car_k3.png"
  }
  playback: PLAYBACK_NONE
  fps: 1
  flip_horizontal: 0
  flip_vertical: 0
}
margin: 0
extrude_borders: 2
inner_padding: 0
"""

with open('main/main.atlas', 'w', encoding='utf-8') as f:
    f.write(content + new_content)
