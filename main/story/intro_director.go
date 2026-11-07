components {
  id: "director"
  component: "/main/story/level1_intro.script"
}
components {
  id: "gui"
  component: "/main/story/level1_intro.gui"
}
embedded_components {
  id: "sound_music"
  type: "sound"
  data: "sound: \"/assets/audio/l1_escape_loop.wav\"\n"
  "looping: 1\n"
  "group: \"master\"\n"
  "gain: 0.65\n"
  "pan: 0.0\n"
  "speed: 1.0\n"
  "loopcount: 0\n"
  ""
  position {
    x: 0.0
    y: 0.0
    z: 0.0
  }
  rotation {
    x: 0.0
    y: 0.0
    z: 0.0
    w: 1.0
  }
}
