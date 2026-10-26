components {
  id: "manhole"
  component: "/main/manhole.script"
}
embedded_components {
  id: "back"
  type: "sprite"
  data: "default_animation: \"manhole_back\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/manhole.atlas\"\n"
  "}\n"
  ""
}
embedded_components {
  id: "glow"
  type: "sprite"
  data: "default_animation: \"manhole_glow\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  "blend_mode: BLEND_MODE_ADD\n"
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/manhole.atlas\"\n"
  "}\n"
  ""
  position {
    x: 0.0
    y: 0.0
    z: 0.0001
  }
}
embedded_components {
  id: "eyes"
  type: "sprite"
  data: "default_animation: \"manhole_eyes\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/manhole.atlas\"\n"
  "}\n"
  ""
  position {
    x: 0.0
    y: -16.5
    z: 0.0008
  }
}
embedded_components {
  id: "part_factory"
  type: "factory"
  data: "prototype: \"/main/manhole_part.go\"\n"
  ""
}
