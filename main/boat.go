components {
  id: "boat"
  component: "/main/boat.script"
}
embedded_components {
  id: "wake"
  type: "sprite"
  data: "default_animation: \"boat_wake\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/boat.atlas\"\n"
  "}\n"
  ""
  position {
    x: 0
    y: 138
    z: -0.01
  }
}
embedded_components {
  id: "hull"
  type: "sprite"
  data: "default_animation: \"boat_sail\"\n"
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
    y: 30
    z: 0.01
  }
}
embedded_components {
  id: "hook_factory"
  type: "factory"
  data: "prototype: \"/main/boat_hook.go\"\n"
  ""
}
embedded_components {
  id: "line_factory"
  type: "factory"
  data: "prototype: \"/main/boat_line.go\"\n"
  ""
}
embedded_components {
  id: "marker_factory"
  type: "factory"
  data: "prototype: \"/main/boat_marker.go\"\n"
  ""
}
embedded_components {
  id: "fx_factory"
  type: "factory"
  data: "prototype: \"/main/boat_fx.go\"\n"
  ""
}

embedded_components {
  id: "bow"
  type: "sprite"
  data: "default_animation: \"boat_bow\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/boat.atlas\"\n"
  "}\n"
  ""
  position {
    x: 0
    y: -60
    z: 0.005
  }
}
embedded_components {
  id: "rod_factory"
  type: "factory"
  data: "prototype: \"/main/boat_rod.go\"\n"
  ""
}
