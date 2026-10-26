components {
  id: "building"
  component: "/main/building.script"
}
embedded_components {
  id: "sprite"
  type: "sprite"
  data: "default_animation: \"building_brick\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/main.atlas\"\n"
  "}\n"
  ""
  scale {
    x: 1.0
    y: 1.0
    z: 1.0
  }
}
