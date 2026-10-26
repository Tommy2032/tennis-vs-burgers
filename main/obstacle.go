components {
  id: "obstacle"
  component: "/main/obstacle.script"
}
embedded_components {
  id: "sprite"
  type: "sprite"
  data: "default_animation: \"crate_mint_green_1\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/main.atlas\"\n"
  "}\n"
  ""
  scale {
    x: 0.633
    y: 0.633
    z: 1.0
  }
}
embedded_components {
  id: "hp_label"
  type: "label"
  data: "size {\n"
  "  x: 128.0\n"
  "  y: 64.0\n"
  "}\n"
  "color {\n"
  "  x: 0.16\n"
  "  y: 0.12\n"
  "  z: 0.10\n"
  "  w: 0.95\n"
  "}\n"
  "outline {\n"
  "  x: 1.0\n"
  "  y: 0.98\n"
  "  z: 0.94\n"
  "  w: 0.80\n"
  "}\n"
  "text: \"5\"\n"
  "font: \"/assets/fonts/bold_hp.font\"\n"
  "material: \"/builtins/fonts/label.material\"\n"
  ""
  position {
    x: 0.0
    y: -14.2
    z: 0.1
  }
  scale {
    x: 1.35
    y: 1.35
    z: 1.0
  }
}
embedded_components {
  id: "collisionobject"
  type: "collisionobject"
  data: "type: COLLISION_OBJECT_TYPE_KINEMATIC\n"
  "mass: 0.0\n"
  "friction: 0.1\n"
  "restitution: 0.5\n"
  "group: \"obstacle\"\n"
  "mask: \"ball\"\n"
  "mask: \"player\"\n"
  "mask: \"burger\"\n"
  "embedded_collision_shape {\n"
  "  shapes {\n"
  "    shape_type: TYPE_BOX\n"
  "    position {\n"
  "      x: 0.0\n"
  "      y: -4.0\n"
  "      z: 0.0\n"
  "    }\n"
  "    rotation {\n"
  "      x: 0.0\n"
  "      y: 0.0\n"
  "      z: 0.0\n"
  "      w: 1.0\n"
  "    }\n"
  "    index: 0\n"
  "    count: 3\n"
  "  }\n"
  "  data: 71.0\n"
  "  data: 68.0\n"
  "  data: 10.0\n"
  "}\n"
  ""
}

embedded_components {
  id: "sound_crate_hit"
  type: "sound"
  data: "sound: \"/assets/audio/sfx_crate_hit.wav\"\n"
  "looping: 0\n"
  "group: \"master\"\n"
  "gain: 1.0\n"
  "pan: 0.0\n"
  "speed: 1.0\n"
  "loopcount: 0\n"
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
  id: "sound_shatter"
  type: "sound"
  data: "sound: \"/assets/audio/sfx_crate_shatter.wav\"\n"
  "looping: 0\n"
  "group: \"master\"\n"
  "gain: 1.0\n"
  "pan: 0.0\n"
  "speed: 1.0\n"
  "loopcount: 0\n"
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
  id: "water_factory"
  type: "factory"
  data: "prototype: \"/main/water.go\"\n"
  "load_dynamically: 0\n"
  "dynamic_prototype: 0\n"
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
  data: "prototype: \"/main/junk_food.go\"\n"
  "load_dynamically: 0\n"
  "dynamic_prototype: 0\n"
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
  data: "prototype: \"/main/powerup.go\"\n"
  "load_dynamically: 0\n"
  "dynamic_prototype: 0\n"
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
