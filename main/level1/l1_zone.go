embedded_components {
  id: "fill"
  type: "sprite"
  data: "default_animation: \"l1f_zone_fill\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  "blend_mode: BLEND_MODE_ADD\n"
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/level1/l1_finale.atlas\"\n"
  "}\n"
  ""
  position {
    x: 0
    y: 0
    z: 0
  }
  scale {
    x: 1.2
    y: 1.2
    z: 1.0
  }
}
embedded_components {
  id: "ring"
  type: "sprite"
  data: "default_animation: \"l1f_zone_ring\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  "blend_mode: BLEND_MODE_ADD\n"
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/level1/l1_finale.atlas\"\n"
  "}\n"
  ""
  position {
    x: 0
    y: 0
    z: 0.001
  }
  scale {
    x: 1
    y: 1
    z: 1.0
  }
}
embedded_components {
  id: "arrow"
  type: "sprite"
  data: "default_animation: \"l1f_arrow\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  ""
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/level1/l1_finale.atlas\"\n"
  "}\n"
  ""
  position {
    x: 0
    y: 90
    z: 0.3
  }
  scale {
    x: 1
    y: 1
    z: 1.0
  }
}
