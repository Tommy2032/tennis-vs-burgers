import os
import re

GAME_COLL = r"c:\Users\Agate\Documents\tennis-vs-burgers\main\game.collection"
OUT_COLL = r"c:\Users\Agate\Documents\tennis-vs-burgers\main\level5\level5.collection"

with open(GAME_COLL, "r", encoding="utf-8") as f:
    text = f.read()

# Let's inspect instances and embedded_instances blocks
# We want:
# name: "level5"
# scale_along_z: 0

# 1. Base instances:
# Keep arrows
# Replace player with bob_player
# Add level5_manager, spawner, rain
instances_str = """name: "level5"
scale_along_z: 0
instances {
  id: "arrows_down1"
  prototype: "/main/lane_arrows_down.go"
}
instances {
  id: "arrows_down2"
  prototype: "/main/lane_arrows_down.go"
}
instances {
  id: "arrows_up1"
  prototype: "/main/lane_arrows_down.go"
}
instances {
  id: "arrows_up2"
  prototype: "/main/lane_arrows_down.go"
}
instances {
  id: "arrows_down3"
  prototype: "/main/lane_arrows_down.go"
}
instances {
  id: "arrows_up3"
  prototype: "/main/lane_arrows_down.go"
}
instances {
  id: "player"
  prototype: "/main/level5/bob_player.go"
  position {
    x: 216.0
    y: 331.0
    z: 0.0
  }
  rotation {
    x: 0.0
    y: 0.0
    z: 0.0
    w: 1.0
  }
  scale3 {
    x: 0.469
    y: 0.469
    z: 1.0
  }
}
instances {
  id: "level5_manager"
  prototype: "/main/level5/level5_manager.go"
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
  scale3 {
    x: 1.0
    y: 1.0
    z: 1.0
  }
}
instances {
  id: "spawner"
  prototype: "/main/level5/spawner.go"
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
  scale3 {
    x: 1.0
    y: 1.0
    z: 1.0
  }
}
instances {
  id: "rain"
  prototype: "/main/level5/rain.go"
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
  scale3 {
    x: 1.0
    y: 1.0
    z: 1.0
  }
}
"""

# Extract embedded_instances from text
# We want: hud, game_over, water, road_night, road_glow, bg1, bg2, bg3, park1, park2, park3, background, camera, wave1, wave2, wave3, parking_manager, sfx
# We SKIP: level1_director, game_manager, weight_manager, burger_manager

pattern = re.compile(r'embedded_instances\s*\{(?:\s*id:\s*"([^"]+)")', re.MULTILINE)
blocks = []

# Parse top-level blocks
raw_blocks = text.split("embedded_instances {")
for b in raw_blocks[1:]:
    full_block = "embedded_instances {" + b
    # find id
    m = re.search(r'id:\s*"([^"]+)"', b)
    if m:
        id_name = m.group(1)
        if id_name in ["level1_director", "game_manager", "weight_manager", "burger_manager"]:
            continue
        blocks.append(full_block)

final_collection = instances_str + "\n".join(blocks)

with open(OUT_COLL, "w", encoding="utf-8") as f:
    f.write(final_collection)

print("Generated level5.collection successfully!")
