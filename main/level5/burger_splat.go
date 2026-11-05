components {
  id: "burger_splat"
  component: "/main/level5/burger_splat.script"
}
components {
  id: "particlefx"
  component: "/main/level5/burger_burst.particlefx"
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
