components {
  id: "burger_splat"
  component: "/main/level5/burger_splat.script"
}
components {
  id: "particlefx"
  component: "/main/level5/burger_burst.particlefx"
}
embedded_components {
  id: "death_sprite"
  type: "sprite"
  data: "default_animation: \"burger_die\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/level5/level5.atlas\"\n"
  "}\n"
  ""
  position {
    x: 0.0
    y: 0.0
    z: 0.4
  }
  scale {
    x: 1.15
    y: 1.15
    z: 1.0
  }
}
embedded_components {
  id: "splat_flash"
  type: "sprite"
  data: "default_animation: \"muzzle_flash\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  "blend_mode: BLEND_MODE_ADD\n"
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/level5/level5.atlas\"\n"
  "}\n"
  ""
  position {
    x: 0.0
    y: 0.0
    z: 0.2
  }
  scale {
    x: 1.0
    y: 1.0
    z: 1.0
  }
}
embedded_components {
  id: "sound_splat"
  type: "sound"
  data: "sound: \"/assets/audio/sfx_burger_splat.wav\"\n"
  "looping: 0\n"
  "group: \"master\"\n"
  "gain: 1.0\n"
  "pan: 0.0\n"
  "speed: 1.0\n"
  "loopcount: 0\n"
  ""
}
