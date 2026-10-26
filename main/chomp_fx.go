components {
  id: "chomp_fx"
  component: "/main/chomp_fx.script"
}
embedded_components {
  id: "sprite"
  type: "sprite"
  data: "default_animation: \"fx_seed\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/chomp_fx.atlas\"\n"
  "}\n"
  ""
}
