import os

def main():
    root = r"c:\Users\MadKalmar\Scroll to Fit"
    main_dir = os.path.join(root, "main")
    
    # 1. Create background.script
    bg_script_path = os.path.join(main_dir, "background.script")
    with open(bg_script_path, "w") as f:
        f.write("""go.property("scroll_speed", 180.0)

function init(self)
    self.h = 1280
    self.bg1_y = 640
    self.bg2_y = 640 + self.h
    go.set_position(vmath.vector3(360, self.bg1_y, -0.9), "#bg1")
    go.set_position(vmath.vector3(360, self.bg2_y, -0.9), "#bg2")
end

function update(self, dt)
    self.bg1_y = self.bg1_y - self.scroll_speed * dt
    self.bg2_y = self.bg2_y - self.scroll_speed * dt
    
    if self.bg1_y <= 640 - self.h then
        self.bg1_y = self.bg2_y + self.h
    end
    if self.bg2_y <= 640 - self.h then
        self.bg2_y = self.bg1_y + self.h
    end
    
    go.set_position(vmath.vector3(360, self.bg1_y, -0.9), "#bg1")
    go.set_position(vmath.vector3(360, self.bg2_y, -0.9), "#bg2")
end
""")

    # 2. Create background.go
    bg_go_path = os.path.join(main_dir, "background.go")
    with open(bg_go_path, "w") as f:
        f.write("""components {
  id: "background"
  component: "/main/background.script"
}
embedded_components {
  id: "bg1"
  type: "sprite"
  data: "default_animation: \\"coastal_bg\\"\\n"
  "material: \\"/builtins/materials/sprite.material\\"\\n"
  "textures {\\n"
  "  sampler: \\"texture_sampler\\"\\n"
  "  texture: \\"/main/main.atlas\\"\\n"
  "}\\n"
  ""
  position {
    x: 360.0
    y: 640.0
    z: -0.9
  }
}
embedded_components {
  id: "bg2"
  type: "sprite"
  data: "default_animation: \\"coastal_bg\\"\\n"
  "material: \\"/builtins/materials/sprite.material\\"\\n"
  "textures {\\n"
  "  sampler: \\"texture_sampler\\"\\n"
  "  texture: \\"/main/main.atlas\\"\\n"
  "}\\n"
  ""
  position {
    x: 360.0
    y: 1920.0
    z: -0.9
  }
}
""")

    # 3. Modify game.collection to use background.go
    gc_path = os.path.join(main_dir, "game.collection")
    with open(gc_path, "r") as f:
        gc_data = f.read()
    
    # We will replace the embedded_instances for "background" with an instance pointing to background.go
    import re
    # This regex matches the entire embedded_instances block for "background"
    embedded_pattern = r"embedded_instances\s*\{\s*id:\s*\"background\"[\s\S]*?scale3\s*\{[^}]*\}\s*\}"
    replacement = """instances {
  id: "background"
  prototype: "/main/background.go"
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
  scale3 {
    x: 1.0
    y: 1.0
    z: 1.0
  }
}"""
    gc_data = re.sub(embedded_pattern, replacement, gc_data)
    with open(gc_path, "w") as f:
        f.write(gc_data)

    # 4. Add coastal_bg.png to main.atlas
    atlas_path = os.path.join(main_dir, "main.atlas")
    with open(atlas_path, "r") as f:
        atlas_data = f.read()
    
    if "coastal_bg.png" not in atlas_data:
        # insert before the first animations { block or at the end of images
        images_block = 'images {\n  image: "/assets/coastal_bg.png"\n}\n'
        anim_idx = atlas_data.find("animations {")
        if anim_idx != -1:
            atlas_data = atlas_data[:anim_idx] + images_block + atlas_data[anim_idx:]
        else:
            atlas_data += images_block
            
        with open(atlas_path, "w") as f:
            f.write(atlas_data)

    print("Defold configuration patched successfully!")

if __name__ == "__main__":
    main()
