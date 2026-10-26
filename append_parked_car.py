with open('main/parked_car.go', 'r', encoding='utf-8') as f:
    content = f.read()

new_components = """
embedded_components {
  id: "collisionobject"
  type: "collisionobject"
  data: "type: COLLISION_OBJECT_TYPE_KINEMATIC\\n"
  "mass: 0.0\\n"
  "friction: 0.1\\n"
  "restitution: 0.5\\n"
  "group: \\"car\\"\\n"
  "mask: \\"ball\\"\\n"
  "embedded_collision_shape {\\n"
  "  shapes {\\n"
  "    shape_type: TYPE_BOX\\n"
  "    position {\\n"
  "      x: 0.0\\n"
  "      y: 0.0\\n"
  "      z: 0.0\\n"
  "    }\\n"
  "    rotation {\\n"
  "      x: 0.0\\n"
  "      y: 0.0\\n"
  "      z: 0.0\\n"
  "      w: 1.0\\n"
  "    }\\n"
  "    index: 0\\n"
  "    count: 3\\n"
  "  }\\n"
  "  data: 24.0\\n"
  "  data: 50.0\\n"
  "  data: 10.0\\n"
  "}\\n"
  ""
}
embedded_components {
  id: "sound_alarm"
  type: "sound"
  data: "sound: \\"/assets/audio/sfx_car_alarm.wav\\"\\n"
  "looping: 0\\n"
  "group: \\"master\\"\\n"
  "gain: 1.0\\n"
  "pan: 0.0\\n"
  "speed: 1.0\\n"
  "loopcount: 0\\n"
  ""
  position {
    x: 0.0
    y: 0.0
    z: 0.0
  }
  rotation {
    x: 0.0
    y: 0.0
    z: 0.0
    w: 1.0
  }
}
"""

if 'id: "collisionobject"' not in content:
    with open('main/parked_car.go', 'w', encoding='utf-8') as f:
        f.write(content + new_components)
    print("Appended components to parked_car.go")
else:
    print("Components already exist.")
