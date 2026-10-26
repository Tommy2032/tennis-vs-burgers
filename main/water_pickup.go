components {
  id: "water_pickup"
  component: "/main/water_pickup.script"
}
embedded_components {
  id: "sprite"
  type: "sprite"
  data: "default_animation: \"water_bottle\"\n"
  "material: \"/builtins/materials/sprite.material\"\n"
  "textures {\n"
  "  sampler: \"texture_sampler\"\n"
  "  texture: \"/main/main.atlas\"\n"
  "}\n"
  ""
  scale {
    x: 0.65
    y: 0.65
    z: 1.0
  }
}
embedded_components {
  id: "sound"
  type: "sound"
  data: "sound: \"/assets/audio/sfx_step.wav\"\n"
  "looping: 0\n"
  "group: \"master\"\n"
  "gain: 0.9\n"
  "pan: 0.0\n"
  "speed: 1.6\n"
  "loopcount: 0\n"
  ""
}
