embedded_components {
  id: "body"
  type: "sprite"
  data: "default_animation: \"sedan_normal\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/main.atlas\"\n"
  "}\n"
  ""
  position {
    x: 0
    y: 0
    z: 0
  }
}
embedded_components {
  id: "beacon_b"
  type: "sprite"
  data: "default_animation: \"story_glow\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  "blend_mode: BLEND_MODE_ADD\n"
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/story/story_intro.atlas\"\n"
  "}\n"
  ""
  position {
    x: -14
    y: 10
    z: 0.04
  }
}
embedded_components {
  id: "beacon_r"
  type: "sprite"
  data: "default_animation: \"story_glow\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  "blend_mode: BLEND_MODE_ADD\n"
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/story/story_intro.atlas\"\n"
  "}\n"
  ""
  position {
    x: 14
    y: 10
    z: 0.04
  }
}
