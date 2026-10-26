components {
  id: "wave"
  component: "/main/shoreline_wave.script"
}
embedded_components {
  id: "wave1"
  type: "sprite"
  data: "default_animation: \"wave_roll\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/main.atlas\"\n"
  "}\n"
  ""
  position {
    x: 45.0
    y: 640.0
    z: -0.5
  }
}
embedded_components {
  id: "wave2"
  type: "sprite"
  data: "default_animation: \"wave_roll\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/main.atlas\"\n"
  "}\n"
  ""
  position {
    x: 45.0
    y: 1920.0
    z: -0.5
  }
}
