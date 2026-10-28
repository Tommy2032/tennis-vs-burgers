-- level2_cabin_config.lua
-- Timings, audio gains, colors and parameters for the Level 2 cabin cutscene.
local M = {}

M.T = {
    fade_in           = 1.0,         -- black -> room interior
    burst_in          = 0.45,        -- Tom rushes through door
    door_slam         = 0.25,        -- door slams shut + shake
    bolt_latch        = 0.35,        -- bolt slides closed with clack
    slide_down        = 0.75,        -- Tom slides back down door to floor
    racket_drop       = 0.3,         -- racket falls flat on floor
    panting_initial   = 2.8,         -- initial ragged heavy breathing
    burger_pass       = 3.2,         -- shadow passes window + muffled growl
    door_thumps       = 0.45,        -- two muffled heavy thumps on the door
    flinch_hold       = 1.4,         -- Tom flinches and holds breath in terror
    panting_resume    = 3.5,         -- panting resumes, gradually calming
    dialog_delay      = 0.6,         -- delay before subtitle line
    dialog_duration   = 3.2,         -- subtitle duration
    hold_after        = 1.0,         -- hold before end fade
    fade_out          = 1.0,         -- fade to black
    tbc_fade_in       = 0.6,         -- "To be continued" screen fades in
    skip_fade         = 0.35,        -- quick fade when skipping
}

M.AUDIO = {
    breathing = 0.95,                -- loud and close (main sound of the scene)
    door_slam = 0.85,
    bolt_clack = 0.80,
    creak = 0.45,
    fireplace = 0.35,
    door_thumps = 0.75,
    growl_muffled = 0.40,
    racket_drop = 0.55,
}

M.COLORS = {
    black        = vmath.vector4(0, 0, 0, 1),
    white        = vmath.vector4(1, 1, 1, 1),
    text_gold    = vmath.vector4(1.0, 0.82, 0.35, 1),
    text_sub     = vmath.vector4(0.85, 0.88, 0.92, 0.85),
    panel_bg     = vmath.vector4(0.04, 0.05, 0.08, 0.75),
    panel_btn    = vmath.vector4(0.18, 0.45, 0.28, 1),
    panel_btn_hi = vmath.vector4(0.24, 0.60, 0.36, 1),
    subtitle_bg  = vmath.vector4(0.02, 0.03, 0.05, 0.78),
}

M.SUBTITLES = {
    speaker = "speaker_hero",
    line    = "l2cabin_line_1",       -- "...Кажется, оторвался." / "...I think I lost them."
}

return M
