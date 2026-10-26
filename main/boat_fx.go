components {
  id: "fx"
  component: "/main/boat_fx.script"
}
embedded_components {
  id: "splash"
  type: "sprite"
  data: "default_animation: \"splash\"\n"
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
  id: "sand"
  type: "sprite"
  data: "default_animation: \"sand\"\n"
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
