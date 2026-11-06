components {
  id: "explosive_barrel"
  component: "/main/level5/explosive_barrel.script"
}
embedded_components {
  id: "sprite"
  type: "sprite"
  data: "default_animation: \"barrel_red\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/level5/level5.atlas\"\n"
  "}\n"
  ""
  position {
    x: 0.0
    y: 0.0
    z: 0.2
  }
  scale {
    x: 1.0
    y: 1.0
    z: 1.0
  }
}
embedded_components {
  id: "blast_sprite"
  type: "sprite"
  data: "default_animation: \"barrel_blast\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/level5/level5.atlas\"\n"
  "}\n"
  ""
  position {
    x: 0.0
    y: 0.0
    z: 0.6
  }
  scale {
    x: 0.01
    y: 0.01
    z: 1.0
  }
}
embedded_components {
  id: "collisionobject"
  type: "collisionobject"
  data: "type: COLLISION_OBJECT_TYPE_TRIGGER\n"
  "mass: 0.0\n"
  "friction: 0.1\n"
  "restitution: 0.5\n"
  "group: \"barrel\"\n"
  "mask: \"projectile\"\n"
  "mask: \"player\"\n"
  "embedded_collision_shape {\n"
  "  shapes {\n"
  "    shape_type: TYPE_BOX\n"
  "    position {\n"
  "      x: 0.0\n"
  "      y: 0.0\n"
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
  "    id: \"box\"\n"
  "  }\n"
  "  data: 28.0\n"
  "  data: 38.0\n"
  "  data: 10.0\n"
  "}\n"
  ""
}
embedded_components {
  id: "sound_barrel_boom"
  type: "sound"
  data: "sound: \"/assets/audio/sfx_barrel_boom.wav\"\n"
  "looping: 0\n"
  "group: \"master\"\n"
  "gain: 1.0\n"
  "pan: 0.0\n"
  "speed: 1.0\n"
  "loopcount: 0\n"
  ""
}
