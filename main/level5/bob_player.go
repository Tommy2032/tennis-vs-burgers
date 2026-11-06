components {
  id: "bob_player"
  component: "/main/level5/bob_player.script"
}
embedded_components {
  id: "sprite"
  type: "sprite"
  data: "default_animation: \"player_run_up\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/level5/bob_shooter.atlas\"\n"
  "}\n"
  ""
  position {
    x: 0.0
    y: 0.0
    z: 0.0
  }
  scale {
    x: 1.0
    y: 1.0
    z: 1.0
  }
}
embedded_components {
  id: "muzzle_flash"
  type: "sprite"
  data: "default_animation: \"muzzle_flash\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/level5/level5.atlas\"\n"
  "}\n"
  ""
  position {
    x: 22.0
    y: 70.0
    z: 0.2
  }
  scale {
    x: 1.0
    y: 1.0
    z: 1.0
  }
}
embedded_components {
  id: "toast_sprite"
  type: "sprite"
  data: "default_animation: \"toast_bullet\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/level5/level5.atlas\"\n"
  "}\n"
  ""
  position {
    x: 0.0
    y: 110.0
    z: 0.8
  }
  scale {
    x: 0.01
    y: 0.01
    z: 1.0
  }
}
embedded_components {
  id: "cork_factory"
  type: "factory"
  data: "prototype: \"/main/level5/cork.go\"\n"
  ""
}
embedded_components {
  id: "sound_cork_pop"
  type: "sound"
  data: "sound: \"/assets/audio/sfx_cork_pop.wav\"\n"
  "looping: 0\n"
  "group: \"master\"\n"
  "gain: 1.0\n"
  "pan: 0.0\n"
  "speed: 1.0\n"
  "loopcount: 0\n"
  ""
}
embedded_components {
  id: "sound_step"
  type: "sound"
  data: "sound: \"/assets/audio/sfx_step.wav\"\n"
  "looping: 0\n"
  "group: \"master\"\n"
  "gain: 0.8\n"
  "pan: 0.0\n"
  "speed: 1.0\n"
  "loopcount: 0\n"
  ""
}
embedded_components {
  id: "collisionobject"
  type: "collisionobject"
  data: "type: COLLISION_OBJECT_TYPE_KINEMATIC\n"
  "mass: 0.0\n"
  "friction: 0.1\n"
  "restitution: 0.5\n"
  "group: \"player\"\n"
  "mask: \"enemy\"\n"
  "mask: \"car\"\n"
  "mask: \"gate\"\n"
  "mask: \"barrel\"\n"
  "mask: \"enemy_projectile\"\n"
  "mask: \"tornado\"\n"
  "mask: \"hazard\"\n"
  "embedded_collision_shape {\n"
  "  shapes {\n"
  "    shape_type: TYPE_BOX\n"
  "    position {\n"
  "      x: 0.0\n"
  "      y: -10.0\n"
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
  "  data: 24.0\n"
  "  data: 28.0\n"
  "  data: 10.0\n"
  "}\n"
  ""
}
