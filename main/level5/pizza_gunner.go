components {
  id: "pizza_gunner"
  component: "/main/level5/pizza_gunner.script"
}
embedded_components {
  id: "sprite"
  type: "sprite"
  data: "default_animation: \"pizza_gunner_0\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/level5/level5.atlas\"\n"
  "}\n"
  ""
  position {
    x: 0.0
    y: 0.0
    z: 0.35
  }
  scale {
    x: 1.0
    y: 1.0
    z: 1.0
  }
}
embedded_components {
  id: "laser_sprite"
  type: "sprite"
  data: "default_animation: \"laser_aim\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/level5/level5.atlas\"\n"
  "}\n"
  ""
  position {
    x: 0.0
    y: -95.0
    z: 0.28
  }
  scale {
    x: 1.0
    y: 1.5
    z: 1.0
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
    z: 0.45
  }
  scale {
    x: 0.85
    y: 0.85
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
  "group: \"enemy\"\n"
  "mask: \"projectile\"\n"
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
  "  data: 42.0\n"
  "  data: 42.0\n"
  "  data: 10.0\n"
  "}\n"
  ""
}
embedded_components {
  id: "splat_factory"
  type: "factory"
  data: "prototype: \"/main/level5/pizza_splat.go\"\n"
  ""
}
embedded_components {
  id: "bullet_factory"
  type: "factory"
  data: "prototype: \"/main/level5/pizza_bullet.go\"\n"
  ""
}
embedded_components {
  id: "sound_shot"
  type: "sound"
  data: "sound: \"/assets/audio/sfx_pizza_shot.wav\"\n"
  "looping: 0\n"
  "group: \"master\"\n"
  "gain: 1.0\n"
  "pan: 0.0\n"
  "speed: 1.0\n"
  "loopcount: 0\n"
  ""
}
