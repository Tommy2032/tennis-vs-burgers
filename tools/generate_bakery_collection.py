sounds = [
    ("snd_step", "/assets/audio/l2_step_1.wav", 0, 0.70, 1.0),
    ("snd_enemy_step", "/assets/audio/l2_step_3.wav", 0, 0.50, 1.2),
    ("snd_skid", "/assets/audio/l1_skid.wav", 0, 0.90, 1.0),
    ("snd_door_slam", "/main/cutscenes/level2_cabin/sounds/l2cabin_door_slam.wav", 0, 1.00, 0.95),
    ("snd_bolt_clack", "/main/cutscenes/level2_cabin/sounds/l2cabin_bolt_clack.wav", 0, 0.95, 1.0),
    ("snd_door_rattle", "/assets/audio/l1_knock.wav", 0, 0.85, 1.1),
    ("snd_glass", "/assets/audio/intro_glass.wav", 0, 1.00, 1.0),
    ("snd_impact", "/assets/audio/intro_impact.wav", 0, 1.00, 1.0),
    ("snd_jump", "/assets/audio/l2_jump.wav", 0, 0.85, 1.0),
    ("snd_land", "/assets/audio/l2_land.wav", 0, 0.80, 1.0),
    ("snd_whoosh", "/assets/audio/yank_whoosh.wav", 0, 0.85, 1.0),
    ("snd_cola_miss", "/assets/audio/sfx_cola_pop.wav", 0, 0.90, 1.0),
    ("snd_enemy_hit", "/assets/audio/l2_crash_hit.wav", 0, 0.95, 1.0),
    ("snd_burger_hit", "/assets/audio/sfx_burger_splat.wav", 0, 0.90, 1.0),
    ("snd_wind", "/assets/audio/intro_wind_loop.wav", 1, 0.35, 1.0),
    ("snd_ambient", "/main/cutscenes/level2_cabin/sounds/l2cabin_fireplace.wav", 1, 0.45, 0.9),
    ("snd_breath", "/main/cutscenes/level2_cabin/sounds/l2cabin_breathing.wav", 1, 0.55, 1.0),
]

lines = [
    'name: "cutscene_bakery"',
    'scale_along_z: 0',
    'embedded_instances {',
    '  id: "gui"',
    '  data: "components {\\n"',
    '  "  id: \\"gui\\"\\n"',
    '  "  component: \\"/main/cutscenes/cutscene_bakery/cutscene_bakery.gui\\"\\n"',
    '  "}\\n"',
    '  ""',
    '}',
    'embedded_instances {',
    '  id: "sfx"',
    '  data: "embedded_components {\\n"',
]

for i, (sid, spath, loop, gain, speed) in enumerate(sounds):
    if i > 0:
        lines.append('  "embedded_components {\\n"')
    lines.append(f'  "  id: \\"{sid}\\"\\n"')
    lines.append('  "  type: \\"sound\\"\\n"')
    lines.append(f'  "  data: \\"sound: \\\\\\"{spath}\\\\\\"\\\\n\\"\\n"')
    lines.append(f'  "  \\"looping: {loop}\\\\n\\"\\n"')
    lines.append('  "  \\"group: \\\\\\"master\\\\\\"\\\\n\\"\\n"')
    lines.append(f'  "  \\"gain: {gain}\\\\n\\"\\n"')
    lines.append('  "  \\"pan: 0.0\\\\n\\"\\n"')
    lines.append(f'  "  \\"speed: {speed}\\\\n\\"\\n"')
    lines.append('  "  \\"loopcount: 0\\\\n\\"\\n"')
    lines.append('  "  \\"\\"\\n"')
    lines.append('  "}\\n"')

lines.append('  ""')
lines.append('}')

dest = "main/cutscenes/cutscene_bakery/cutscene_bakery.collection"
with open(dest, "w", encoding="utf-8") as f:
    f.write("\n".join(lines) + "\n")

print(f"Cleanly updated {dest}.")
