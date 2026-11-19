# tools/apply_level5_fixes.py
import os

gui_script_path = os.path.join(os.path.dirname(__file__), "..", "main", "level_bakery", "level_bakery.gui_script")
with open(gui_script_path, "r", encoding="utf-8") as f:
    code = f.read()

# 1. Update reload scrub
old_p = code.find("-- 1:1 Synchronized Shotgun Reload Animation Scrubbing")
end_p = code.find("if self.bob_frame ~= current_frame then", old_p)

new_scrub = """-- 1:1 Synchronized Shotgun Reload Animation Scrubbing (16 uniform frames)
    local P = self.reload_progress
    local frame_idx = math.min(16, math.max(1, math.floor(P * 16) + 1))
    local current_frame = string.format("l5_bob_reload_%02d", frame_idx)

    -- Eject sound when spent hulls pop out (frames 6-7, P around 0.38)
    if not self.eject_sound_played and P >= 0.38 then
        self.eject_sound_played = true
        play_sound("shell_pop", 0.75)
    end

    -- Insert sound when fresh shells seated flush (frames 14-15, P around 0.88)
    if not self.insert_sound_played and P >= 0.88 then
        self.insert_sound_played = true
        play_sound("shell_pop", 0.95)
    end
    """

code = code[:old_p] + new_scrub + code[end_p:]

# 2. Update street_bg to cinematic
code = code.replace('"level_bakery", "l5_street_bg"', '"level_bakery", "l5_street_bg_cinematic"')

# 3. Update enemy_pool to remove black shadow and set pivot
old_pool_start = code.find("self.enemy_layer = make_box(self.cam, {0, 0}, {720, 1280})")
old_pool_end = code.find("-- Splats & FX Pool", old_pool_start)

new_pool = """self.enemy_layer = make_box(self.cam, {0, 0}, {720, 1280})
    self.enemy_pool = {}
    for i = 1, 16 do
        local e_node = make_box(self.enemy_layer, {0, 0}, {220, 220})
        gui.set_visible(e_node, false)
        local spr = make_box(e_node, {0, -110}, {220, 220}, "level_bakery", "l5_burger_run_01")
        gui.set_pivot(spr, gui.PIVOT_S)
        table.insert(self.enemy_pool, {
            node = e_node,
            sprite = spr,
            active = false
        })
    end

    """

code = code[:old_pool_start] + new_pool + code[old_pool_end:]

# 4. Update splat_pool
code = code.replace(
    'local s_node = make_box(self.enemy_layer, {0, 0}, {180, 150}, "level_bakery")',
    'local s_node = make_box(self.enemy_layer, {0, 0}, {180, 150}, "level_bakery", "l5_burger_splat")'
)

# 5. Update Bob container and muzzle flash
code = code.replace(
    'self.bob_container = make_box(self.cam, {0, -330}, {460, 500})\n    self.bob_sprite = make_box(self.bob_container, {0, 0}, {460, 500}, "level_bakery", "l5_bob_aim_center")',
    'self.bob_container = make_box(self.cam, {0, -400}, {440, 440})\n    self.bob_sprite = make_box(self.bob_container, {0, 0}, {440, 440}, "level_bakery", "l5_bob_aim_center")'
)

with open(gui_script_path, "w", encoding="utf-8") as f:
    f.write(code)

print("level_bakery.gui_script updated successfully!")
