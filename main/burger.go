components {
  id: "burger"
  component: "/main/burger.script"
}
embedded_components {
  id: "sprite"
  type: "sprite"
  data: "default_animation: \"burger_run\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/main.atlas\"\n"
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
  id: "eat_back"
  type: "sprite"
  data: "default_animation: \"eat_settle_b\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/burger_eat.atlas\"\n"
  "}\n"
  ""
  position {
    x: 0.0
    y: 86.0
    z: 0.0
  }
}
embedded_components {
  id: "eat_front"
  type: "sprite"
  data: "default_animation: \"eat_hold_a_front\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/burger_eat.atlas\"\n"
  "}\n"
  ""
  position {
    x: 0.0
    y: 86.0
    z: 0.002
  }
}
embedded_components {
  id: "fx_factory"
  type: "factory"
  data: "prototype: \"/main/chomp_fx.go\"\n"
  ""
}
embedded_components {
  id: "collisionobject"
  type: "collisionobject"
  data: "type: COLLISION_OBJECT_TYPE_KINEMATIC\n"
  "mass: 0.0\n"
  "friction: 0.1\n"
  "restitution: 0.5\n"
  "group: \"burger\"\n"
  "mask: \"player\"\n"
  "mask: \"obstacle\"\n"
  "embedded_collision_shape {\n"
  "  shapes {\n"
  "    shape_type: TYPE_BOX\n"
  "    position {\n"
  "      x: 0.0\n"
  "      y: -7.0\n"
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
  "  data: 42.0\n"
  "  data: 47.0\n"
  "  data: 10.0\n"
  "}\n"
  ""
}
