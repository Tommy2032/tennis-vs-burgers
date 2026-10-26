components {
  id: "part"
  component: "/main/manhole_part.script"
}
embedded_components {
  id: "spr"
  type: "sprite"
  data: "default_animation: \"fx_dust\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/manhole.atlas\"\n"
  "}\n"
  ""
}
embedded_components {
  id: "add"
  type: "sprite"
  data: "default_animation: \"fx_spark\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  "blend_mode: BLEND_MODE_ADD\n"
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/manhole.atlas\"\n"
  "}\n"
  ""
}
