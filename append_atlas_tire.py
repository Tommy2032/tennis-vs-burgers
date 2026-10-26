with open('main/main.atlas', 'r', encoding='utf-8') as f:
    content = f.read()

idx = content.rfind('margin: 0')
if idx != -1:
    content = content[:idx]

new_content = """animations {
  id: "tire_roll"
  images { image: "/assets/tire_1.png" }
  images { image: "/assets/tire_2.png" }
  images { image: "/assets/tire_3.png" }
  images { image: "/assets/tire_4.png" }
  playback: PLAYBACK_LOOP_FORWARD
  fps: 15
}
margin: 0
extrude_borders: 2
inner_padding: 0
"""

with open('main/main.atlas', 'w', encoding='utf-8') as f:
    f.write(content + new_content)
