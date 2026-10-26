embedded_components {
  id: "body"
  type: "sprite"
  data: "default_animation: \"story_car_body\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/story/story_intro.atlas\"\n"
  "}\n"
  ""
  position {
    x: 0
    y: 0
    z: 0
  }
}
embedded_components {
  id: "hole"
  type: "sprite"
  data: "default_animation: \"story_trunk_hole\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/story/story_intro.atlas\"\n"
  "}\n"
  ""
  position {
    x: 0
    y: -94
    z: 0.001
  }
}
embedded_components {
  id: "trunk_glow"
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
    x: 0
    y: -94
    z: 0.56
  }
}
embedded_components {
  id: "tail_l"
  type: "sprite"
  data: "default_animation: \"story_taillight\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  "blend_mode: BLEND_MODE_ADD\n"
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/story/story_intro.atlas\"\n"
  "}\n"
  ""
  position {
    x: -56
    y: -126
    z: 0.55
  }
}
embedded_components {
  id: "tail_r"
  type: "sprite"
  data: "default_animation: \"story_taillight\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  "blend_mode: BLEND_MODE_ADD\n"
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/story/story_intro.atlas\"\n"
  "}\n"
  ""
  position {
    x: 56
    y: -126
    z: 0.55
  }
}
embedded_components {
  id: "head_l"
  type: "sprite"
  data: "default_animation: \"story_headlight\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  "blend_mode: BLEND_MODE_ADD\n"
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/story/story_intro.atlas\"\n"
  "}\n"
  ""
  position {
    x: -40
    y: 280
    z: 0.55
  }
}
embedded_components {
  id: "head_r"
  type: "sprite"
  data: "default_animation: \"story_headlight\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  "blend_mode: BLEND_MODE_ADD\n"
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/story/story_intro.atlas\"\n"
  "}\n"
  ""
  position {
    x: 40
    y: 280
    z: 0.55
  }
}
