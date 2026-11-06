components {
  id: "gangster_skater"
  component: "/main/level5/gangster_skater.script"
}
embedded_components {
  id: "sprite"
  type: "sprite"
  data: "default_animation: \"gangster_skater\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/level5/level5.atlas\"\n"
  "}\n"
  ""
  position {
    x: 0.0
    y: 0.0
    z: 0.3
  }
}
embedded_components {
  id: "badge_sprite"
  type: "sprite"
  data: "default_animation: \"badge_hp_3\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/level5/level5.atlas\"\n"
  "}\n"
  ""
  position {
    x: 0.0
    y: 55.0
    z: 0.32
  }
}
embedded_components {
  id: "hazard_factory"
  type: "factory"
  data: "prototype: \"/main/level5/firecracker_hazard.go\"\n"
  ""
}
embedded_components {
  id: "collisionobject"
  type: "collisionobject"
  data: "type: COLLISION_OBJECT_TYPE_KINEMATIC\n"
  "mass: 0.0\n"
  "friction: 0.1\n"
  "restitution: 0.5\n"
  "group: \"enemy\"\n"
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
  "  data: 30.0\n"
  "  data: 40.0\n"
  "  data: 10.0\n"
  "}\n"
  ""
}
embedded_components {
  id: "sound_skid"
  type: "sound"
  data: "sound: \"/assets/audio/sfx_car_skid.wav\"\n"
  "looping: 0\n"
  "group: \"master\"\n"
  "gain: 0.65\n"
  "pan: 0.0\n"
  "speed: 1.3\n"
  "loopcount: 0\n"
  ""
}
embedded_components {
  id: "sound_splat"
  type: "sound"
  data: "sound: \"/assets/audio/sfx_burger_splat.wav\"\n"
  "looping: 0\n"
  "group: \"master\"\n"
  "gain: 0.95\n"
  "pan: 0.0\n"
  "speed: 1.1\n"
  "loopcount: 0\n"
  ""
}

