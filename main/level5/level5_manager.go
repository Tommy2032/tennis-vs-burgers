components {
  id: "level5_manager"
  component: "/main/level5/level5_manager.script"
}
embedded_components {
  id: "sound_rain"
  type: "sound"
  data: "sound: \"/assets/audio/intro_rain_loop.wav\"\n"
  "looping: 1\n"
  "group: \"master\"\n"
  "gain: 0.25\n"
  "pan: 0.0\n"
  "speed: 1.0\n"
  "loopcount: 0\n"
  ""
}
embedded_components {
  id: "sound_rock_metal"
  type: "sound"
  data: "sound: \"/assets/audio/l5_rock_metal_loop.wav\"\n"
  "looping: 1\n"
  "group: \"master\"\n"
  "gain: 0.85\n"
  "pan: 0.0\n"
  "speed: 1.0\n"
  "loopcount: 0\n"
  ""
}
