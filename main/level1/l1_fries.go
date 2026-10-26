embedded_components {
  id: "fries"
  type: "sprite"
  data: "default_animation: \"fries_idle\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/boat.atlas\"\n"
  "}\n"
  ""
  position {
    x: 0
    y: 0
    z: 0
  }
}
embedded_components {
  id: "phone"
  type: "sprite"
  data: "default_animation: \"story_pixel\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/story/story_intro.atlas\"\n"
  "}\n"
  ""
  position {
    x: 15
    y: 8
    z: 0.02
  }
}
embedded_components {
  id: "phone_glow"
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
    x: 15
    y: 8
    z: 0.03
  }
}
embedded_components {
  id: "binoc_l"
  type: "sprite"
  data: "default_animation: \"story_pixel\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/story/story_intro.atlas\"\n"
  "}\n"
  ""
  position {
    x: -7
    y: 13
    z: 0.02
  }
}
embedded_components {
  id: "binoc_r"
  type: "sprite"
  data: "default_animation: \"story_pixel\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/story/story_intro.atlas\"\n"
  "}\n"
  ""
  position {
    x: 7
    y: 13
    z: 0.02
  }
}
