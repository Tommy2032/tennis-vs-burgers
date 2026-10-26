embedded_components {
  id: "shadow"
  type: "sprite"
  data: "default_animation: \"l1f_sedan_shadow\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  ""
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/level1/l1_finale.atlas\"\n"
  "}\n"
  ""
  position {
    x: 5
    y: -6
    z: -0.03
  }
  scale {
    x: 1.75
    y: 1.5
    z: 1.0
  }
}
embedded_components {
  id: "beam"
  type: "sprite"
  data: "default_animation: \"l1f_beam\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  "blend_mode: BLEND_MODE_ADD\n"
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/level1/l1_finale.atlas\"\n"
  "}\n"
  ""
  position {
    x: 0
    y: 250
    z: -0.02
  }
  scale {
    x: 1.3
    y: 1
    z: 1.0
  }
}
embedded_components {
  id: "body"
  type: "sprite"
  data: "default_animation: \"l1f_sedan_body\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  ""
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
    x: 1
    y: 1
    z: 1.0
  }
}
embedded_components {
  id: "roof"
  type: "sprite"
  data: "default_animation: \"l1f_sedan_roof\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  ""
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/level1/l1_finale.atlas\"\n"
  "}\n"
  ""
  position {
    x: 0
    y: 0
    z: 0.03
  }
  scale {
    x: 1
    y: 1
    z: 1.0
  }
}
embedded_components {
  id: "head_l"
  type: "sprite"
  data: "default_animation: \"l1f_glow\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  "blend_mode: BLEND_MODE_ADD\n"
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/level1/l1_finale.atlas\"\n"
  "}\n"
  ""
  position {
    x: -36
    y: 124
    z: 0.035
  }
  scale {
    x: 0.9
    y: 0.9
    z: 1.0
  }
}
embedded_components {
  id: "head_r"
  type: "sprite"
  data: "default_animation: \"l1f_glow\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  "blend_mode: BLEND_MODE_ADD\n"
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/level1/l1_finale.atlas\"\n"
  "}\n"
  ""
  position {
    x: 36
    y: 124
    z: 0.035
  }
  scale {
    x: 0.9
    y: 0.9
    z: 1.0
  }
}
embedded_components {
  id: "brake_l"
  type: "sprite"
  data: "default_animation: \"l1f_glow\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  "blend_mode: BLEND_MODE_ADD\n"
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/level1/l1_finale.atlas\"\n"
  "}\n"
  ""
  position {
    x: -40
    y: -122
    z: 0.035
  }
  scale {
    x: 0.8
    y: 0.6
    z: 1.0
  }
}
embedded_components {
  id: "brake_r"
  type: "sprite"
  data: "default_animation: \"l1f_glow\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  "blend_mode: BLEND_MODE_ADD\n"
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/level1/l1_finale.atlas\"\n"
  "}\n"
  ""
  position {
    x: 40
    y: -122
    z: 0.035
  }
  scale {
    x: 0.8
    y: 0.6
    z: 1.0
  }
}
