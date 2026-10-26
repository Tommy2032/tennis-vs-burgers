import re

new_gui = """script: "/main/menu.gui_script"
fonts {
  name: "system_font"
  font: "/builtins/fonts/default.font"
}
fonts {
  name: "default"
  font: "/builtins/fonts/default.font"
}
fonts {
  name: "bold_hp"
  font: "/assets/fonts/bold_hp.font"
}
textures {
  name: "main"
  texture: "/main/main.atlas"
}
background_color {
  x: 0.97
  y: 0.96
  z: 0.94
  w: 1.0
}
nodes {
  position {
    x: 360.0
    y: 640.0
    z: 0.0
  }
  size {
    x: 720.0
    y: 1280.0
    z: 0.0
  }
  color {
    x: 0.97
    y: 0.96
    z: 0.94
    w: 1.0
  }
  type: TYPE_BOX
  blend_mode: BLEND_MODE_ALPHA
  id: "bg"
  xanchor: XANCHOR_NONE
  yanchor: YANCHOR_NONE
  pivot: PIVOT_CENTER
  adjust_mode: ADJUST_MODE_STRETCH
  inherit_alpha: true
}
nodes {
  position {
    x: 0.0
    y: -180.0
    z: 0.0
  }
  size {
    x: 1.0
    y: 1.0
    z: 0.0
  }
  color {
    x: 1.0
    y: 1.0
    z: 1.0
    w: 0.0
  }
  type: TYPE_BOX
  blend_mode: BLEND_MODE_ALPHA
  id: "content_container"
  xanchor: XANCHOR_NONE
  yanchor: YANCHOR_NONE
  pivot: PIVOT_CENTER
  adjust_mode: ADJUST_MODE_FIT
  parent: "bg"
  inherit_alpha: true
}
nodes {
  position {
    x: 0.0
    y: 200.0
    z: 0.0
  }
  scale {
    x: 1.6
    y: 1.6
    z: 1.0
  }
  size {
    x: 320.0
    y: 70.0
    z: 0.0
  }
  color {
    x: 0.22
    y: 0.26
    z: 0.30
    w: 1.0
  }
  type: TYPE_TEXT
  text: "Tennis vs Burgers"
  font: "bold_hp"
  id: "title"
  xanchor: XANCHOR_NONE
  yanchor: YANCHOR_NONE
  pivot: PIVOT_CENTER
  parent: "content_container"
  inherit_alpha: true
}
nodes {
  position {
    x: 0.0
    y: 140.0
    z: 0.0
  }
  scale {
    x: 0.85
    y: 0.85
    z: 1.0
  }
  size {
    x: 300.0
    y: 40.0
    z: 0.0
  }
  color {
    x: 0.58
    y: 0.62
    z: 0.68
    w: 1.0
  }
  type: TYPE_TEXT
  text: "FIT TO PERFECTION"
  font: "system_font"
  id: "subtitle"
  xanchor: XANCHOR_NONE
  yanchor: YANCHOR_NONE
  pivot: PIVOT_CENTER
  parent: "content_container"
  inherit_alpha: true
}
nodes {
  position {
    x: 0.0
    y: -80.0
    z: 0.0
  }
  size {
    x: 340.0
    y: 100.0
    z: 0.0
  }
  color {
    x: 1.0
    y: 0.60
    z: 0.50
    w: 1.0
  }
  type: TYPE_BOX
  blend_mode: BLEND_MODE_ALPHA
  id: "play_button"
  xanchor: XANCHOR_NONE
  yanchor: YANCHOR_NONE
  pivot: PIVOT_CENTER
  adjust_mode: ADJUST_MODE_FIT
  parent: "content_container"
  inherit_alpha: true
}
nodes {
  position {
    x: 0.0
    y: 0.0
    z: 0.0
  }
  scale {
    x: 1.4
    y: 1.4
    z: 1.0
  }
  size {
    x: 200.0
    y: 60.0
    z: 0.0
  }
  color {
    x: 1.0
    y: 1.0
    z: 1.0
    w: 1.0
  }
  type: TYPE_TEXT
  text: "PLAY"
  font: "system_font"
  id: "play_text"
  xanchor: XANCHOR_NONE
  yanchor: YANCHOR_NONE
  pivot: PIVOT_CENTER
  parent: "play_button"
  inherit_alpha: true
}
nodes {
  position {
    x: 0.0
    y: -210.0
    z: 0.0
  }
  size {
    x: 340.0
    y: 100.0
    z: 0.0
  }
  color {
    x: 0.68
    y: 0.88
    z: 0.80
    w: 1.0
  }
  type: TYPE_BOX
  blend_mode: BLEND_MODE_ALPHA
  id: "shop_button"
  xanchor: XANCHOR_NONE
  yanchor: YANCHOR_NONE
  pivot: PIVOT_CENTER
  adjust_mode: ADJUST_MODE_FIT
  parent: "content_container"
  inherit_alpha: true
}
nodes {
  position {
    x: 0.0
    y: 0.0
    z: 0.0
  }
  scale {
    x: 1.3
    y: 1.3
    z: 1.0
  }
  size {
    x: 200.0
    y: 60.0
    z: 0.0
  }
  color {
    x: 0.20
    y: 0.35
    z: 0.28
    w: 1.0
  }
  type: TYPE_TEXT
  text: "SHOP"
  font: "system_font"
  id: "shop_text"
  xanchor: XANCHOR_NONE
  yanchor: YANCHOR_NONE
  pivot: PIVOT_CENTER
  parent: "shop_button"
  inherit_alpha: true
}
nodes {
  position {
    x: -285.0
    y: 550.0
    z: 0.0
  }
  size {
    x: 76.0
    y: 76.0
    z: 0.0
  }
  color {
    x: 0.83
    y: 0.85
    z: 0.94
    w: 1.0
  }
  type: TYPE_BOX
  blend_mode: BLEND_MODE_ALPHA
  id: "sound_button"
  xanchor: XANCHOR_LEFT
  yanchor: YANCHOR_TOP
  pivot: PIVOT_CENTER
  adjust_mode: ADJUST_MODE_FIT
  parent: "bg"
  inherit_alpha: true
}
nodes {
  position {
    x: 0.0
    y: 0.0
    z: 0.0
  }
  size {
    x: 46.0
    y: 46.0
    z: 0.0
  }
  color {
    x: 0.26
    y: 0.28
    z: 0.42
    w: 1.0
  }
  type: TYPE_BOX
  blend_mode: BLEND_MODE_ALPHA
  texture: "main/icon_music"
  id: "sound_icon"
  xanchor: XANCHOR_NONE
  yanchor: YANCHOR_NONE
  pivot: PIVOT_CENTER
  parent: "sound_button"
  inherit_alpha: true
}
nodes {
  position {
    x: 285.0
    y: 550.0
    z: 0.0
  }
  size {
    x: 76.0
    y: 76.0
    z: 0.0
  }
  color {
    x: 0.94
    y: 0.90
    z: 0.82
    w: 1.0
  }
  type: TYPE_BOX
  blend_mode: BLEND_MODE_ALPHA
  id: "settings_button"
  xanchor: XANCHOR_RIGHT
  yanchor: YANCHOR_TOP
  pivot: PIVOT_CENTER
  adjust_mode: ADJUST_MODE_FIT
  parent: "bg"
  inherit_alpha: true
}
nodes {
  position {
    x: 0.0
    y: 0.0
    z: 0.0
  }
  size {
    x: 46.0
    y: 46.0
    z: 0.0
  }
  color {
    x: 0.38
    y: 0.34
    z: 0.25
    w: 1.0
  }
  type: TYPE_BOX
  blend_mode: BLEND_MODE_ALPHA
  texture: "main/icon_gear"
  id: "settings_icon"
  xanchor: XANCHOR_NONE
  yanchor: YANCHOR_NONE
  pivot: PIVOT_CENTER
  parent: "settings_button"
  inherit_alpha: true
}
material: "/builtins/materials/gui.material"
adjust_reference: ADJUST_REFERENCE_PARENT
"""

with open("c:/Users/MadKalmar/Scroll to Fit/main/menu.gui", "w") as f:
    f.write(new_gui)

print("menu.gui updated successfully!")
