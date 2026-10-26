import os

filepath = 'main/obstacle.go'

with open(filepath, 'r', encoding='utf-8') as f:
    content = f.read()

new_components = """
embedded_components {
  id: "water_factory"
  type: "factory"
  data: "prototype: \\"/main/water.go\\"\\n"
  "load_dynamically: 0\\n"
  "dynamic_prototype: 0\\n"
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
embedded_components {
  id: "junk_factory"
  type: "factory"
  data: "prototype: \\"/main/junk_food.go\\"\\n"
  "load_dynamically: 0\\n"
  "dynamic_prototype: 0\\n"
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
embedded_components {
  id: "powerup_factory"
  type: "factory"
  data: "prototype: \\"/main/powerup.go\\"\\n"
  "load_dynamically: 0\\n"
  "dynamic_prototype: 0\\n"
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

if 'id: "water_factory"' not in content:
    with open(filepath, 'a', encoding='utf-8') as f:
        f.write(new_components)
    print("Factories appended to obstacle.go successfully.")
else:
    print("Factories already exist in obstacle.go.")
