components {
  id: "background"
  component: "/main/background.script"
}
embedded_components {
  id: "bg1"
  type: "sprite"
  data: "default_animation: \"coastal_bg\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/main.atlas\"\n"
  "}\n"
  ""
  position {
    x: 360.0
    y: 640.0
    z: -0.9
  }
}
embedded_components {
  id: "bg2"
  type: "sprite"
  data: "default_animation: \"coastal_bg\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/main.atlas\"\n"
  "}\n"
  ""
  position {
    x: 360.0
    y: 1920.0
    z: -0.9
  }
}
