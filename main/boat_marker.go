components {
  id: "marker"
  component: "/main/boat_marker.script"
}
embedded_components {
  id: "ring"
  type: "sprite"
  data: "default_animation: \"warn_ring\"\n"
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
  id: "excl"
  type: "sprite"
  data: "default_animation: \"warn_excl\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/boat.atlas\"\n"
  "}\n"
  ""
  position {
    x: 0
    y: 190
    z: 0.85
  }
}
