components {
  id: "trash_tornado"
  component: "/main/level5/trash_tornado.script"
}
embedded_components {
  id: "sprite"
  type: "sprite"
  data: "default_animation: \"trash_tornado\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/level5/level5.atlas\"\n"
  "}\n"
  ""
  position {
    x: 0.0
    y: 0.0
    z: 0.32
  }
}
embedded_components {
  id: "collisionobject"
  type: "collisionobject"
  data: "type: COLLISION_OBJECT_TYPE_KINEMATIC\n"
  "mass: 0.0\n"
  "friction: 0.1\n"
  "restitution: 0.5\n"
  "group: \"tornado\"\n"
  "mask: \"projectile\"\n"
  "mask: \"player\"\n"
  "embedded_collision_shape {\n"
  "  shapes {\n"
  "    shape_type: TYPE_SPHERE\n"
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
  "    count: 1\n"
  "  }\n"
  "  data: 70.0\n"
  "}\n"
  ""
}
embedded_components {
  id: "sound_hit"
  type: "sound"
  data: "sound: \"/assets/audio/sfx_crate_hit.wav\"\n"
  "looping: 0\n"
  "group: \"master\"\n"
  "gain: 0.8\n"
  "pan: 0.0\n"
  "speed: 1.0\n"
  "loopcount: 0\n"
  ""
}
embedded_components {
  id: "sound_whoosh"
  type: "sound"
  data: "sound: \"/assets/audio/intro_gust.wav\"\n"
  "looping: 0\n"
  "group: \"master\"\n"
  "gain: 0.7\n"
  "pan: 0.0\n"
  "speed: 1.0\n"
  "loopcount: 0\n"
  ""
}

