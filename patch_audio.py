import os
import re

def append_sound_to_go(filepath, sound_id, wav_path):
    with open(filepath, "a") as f:
        f.write(f"""
embedded_components {{
  id: "{sound_id}"
  type: "sound"
  data: "sound: \\"{wav_path}\\"\\n"
  "looping: 0\\n"
  "group: \\"master\\"\\n"
  "gain: 1.0\\n"
  "pan: 0.0\\n"
  "speed: 1.0\\n"
  "loopcount: 0\\n"
  ""
  position {{
    x: 0.0
    y: 0.0
    z: 0.0
  }}
  rotation {{
    x: 0.0
    y: 0.0
    z: 0.0
    w: 1.0
  }}
}}""")

def append_music_to_go(filepath, sound_id, wav_path):
    with open(filepath, "a") as f:
        f.write(f"""
embedded_components {{
  id: "{sound_id}"
  type: "sound"
  data: "sound: \\"{wav_path}\\"\\n"
  "looping: 1\\n"
  "group: \\"master\\"\\n"
  "gain: 0.6\\n"
  "pan: 0.0\\n"
  "speed: 1.0\\n"
  "loopcount: 0\\n"
  ""
  position {{
    x: 0.0
    y: 0.0
    z: 0.0
  }}
  rotation {{
    x: 0.0
    y: 0.0
    z: 0.0
    w: 1.0
  }}
}}""")


# 1. Update GO files
append_sound_to_go(r"c:\Users\MadKalmar\Scroll to Fit\main\player.go", "sound_step", "/assets/audio/sfx_step.wav")
append_sound_to_go(r"c:\Users\MadKalmar\Scroll to Fit\main\player.go", "sound_hit", "/assets/audio/sfx_racket_hit.wav")

append_sound_to_go(r"c:\Users\MadKalmar\Scroll to Fit\main\obstacle.go", "sound_crate_hit", "/assets/audio/sfx_crate_hit.wav")
append_sound_to_go(r"c:\Users\MadKalmar\Scroll to Fit\main\obstacle.go", "sound_shatter", "/assets/audio/sfx_crate_shatter.wav")

append_music_to_go(r"c:\Users\MadKalmar\Scroll to Fit\main\game_manager.go", "sound_music", "/assets/audio/bgm_loop.wav")

# 2. Update player.script
player_script = r"c:\Users\MadKalmar\Scroll to Fit\main\player.script"
with open(player_script, "r") as f:
    ps = f.read()

# Add sound_hit
ps = ps.replace('timer.delay(HIT_DELAY, false, function()', 'timer.delay(HIT_DELAY, false, function()\n        pcall(function() sound.play("#sound_hit") end)')

# Add sound_step in update
step_logic = """
    -- Calculate drag velocity: swipe_speed = |player_dx| / dt
    self.swipe_speed = math.abs(self.player_dx or 0.0) / math.max(0.001, dt)

    if self.swipe_speed > 20.0 and not self.is_serving then
        self.step_timer = (self.step_timer or 0) + dt
        if self.step_timer > 0.25 then
            self.step_timer = 0
            pcall(function() sound.play("#sound_step") end)
        end
    else
        self.step_timer = 0
    end
"""
ps = ps.replace('    -- Calculate drag velocity: swipe_speed = |player_dx| / dt\n    self.swipe_speed = math.abs(self.player_dx or 0.0) / math.max(0.001, dt)', step_logic)

with open(player_script, "w") as f:
    f.write(ps)

# 3. Update obstacle.script
obstacle_script = r"c:\Users\MadKalmar\Scroll to Fit\main\obstacle.script"
with open(obstacle_script, "r") as f:
    os_sc = f.read()

os_sc = os_sc.replace('self.hp = self.hp - 1', 'self.hp = self.hp - 1\n        pcall(function() sound.play("#sound_crate_hit") end)')
os_sc = os_sc.replace('self.is_destroyed = true', 'self.is_destroyed = true\n\n            pcall(function() sound.play("#sound_shatter") end)')

with open(obstacle_script, "w") as f:
    f.write(os_sc)

# 4. Update game_manager.script
gm_script = r"c:\Users\MadKalmar\Scroll to Fit\main\game_manager.script"
with open(gm_script, "r") as f:
    gm = f.read()

# find function init(self)
gm = re.sub(r'(function init\(self\)\s+)', r'\1pcall(function() sound.play("#sound_music") end)\n    ', gm)

with open(gm_script, "w") as f:
    f.write(gm)

print("Patching audio successful!")
