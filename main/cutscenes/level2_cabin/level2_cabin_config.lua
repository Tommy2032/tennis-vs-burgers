-- level2_cabin_config.lua
-- Timings, audio gains, colors and parameters for the Level 2 cabin cutscene.
local M = {}

-- Runner -> side-view camera move (main/cutscenes/level2_cabin/l2cabin_trail.lua + level2_cabin_ext.gui_script)
M.WHIP = {
    SWING_S      = 0.35,     -- s: the swing (ease-in) up to the whip-pan cut
    BLUR_ALPHA   = 0.9,      -- speed-line strength at the cut
    SETTLE_S     = 0.30,     -- s: the side view keeps panning and settles (ease-out)
    SETTLE_PX    = 700,      -- px the side view still has to pan when it first appears
}

-- The side-view scene (level2_cabin_ext.gui_script). t = 0 when the whip-pan has settled; times in s.
M.EXT = {
    GROUND_Y   = -230,       -- gui y (from the screen centre) of the ground line
    DECK_H     = 46,         -- px: the porch deck is this much above the ground
    CAM0       = 520,        -- world x of the left screen edge once settled
    CAM1       = 650,        -- ... after the slow truck to the right
    TRUCK_S    = 2.0,
    DOOR_X     = 1180,       -- world x of the door centre (door leaf 130 x 270)
    LANTERN_X  = 1050,
    WINDOW_X   = 920,
    TOM_SPEED  = 640,        -- px/s; Tom is at world x = 440 + TOM_SPEED * t
    T = {
        jump0 = 0.22, jump1 = 0.52,         -- Tom hops the porch steps
        grab = 0.96, yank = 1.07, dive = 1.22, gone = 1.42,
        close1 = 1.40, close2 = 1.46, slam = 1.46,   -- the door swings shut (frame 2 -> 1 -> closed) and slams
        b_skid = 1.25, b_stop = 1.59,       -- the burger skids to the door (run at B_SPEED, ends at x = B_END)
        b_stunned = 1.72, rattle = 2.12, pull = 2.48, bolt = 2.40,
        bang_end = 3.56, wind = 3.76, hit = 3.85, bounce = 4.05, angry = 4.35, peek_end = 4.80,
        fade = 4.68, fade_s = 0.24, ends = 4.95,
        BANGS = { 2.66, 2.88, 3.04, 3.18, 3.40, 3.56 },   -- fists land on the peaks of l2cabin_door_thumps.wav (0.16 / 0.38 / 0.54 s)
    },
    B_SPEED = 760, B_RUN_X = 900, B_END = 1029,
}

M.T = {
    fade_in           = 0.4,         -- black -> room interior (the outside scene faded to black just before)
    burst_in          = 0.45,        -- (unused: Tom is already at the door when the interior starts)
    door_slam         = 0.25,        -- Tom pressed against the closed door, bracing
    bolt_latch        = 0.35,        -- bolt slides closed with clack
    slide_down        = 0.75,        -- Tom slides back down door to floor
    racket_drop       = 0.3,         -- racket falls flat on floor
    panting_initial   = 2.8,         -- initial ragged heavy breathing
    burger_pass       = 3.2,         -- shadow passes window + muffled growl
    door_thumps       = 0.45,        -- two muffled heavy thumps on the door
    flinch_hold       = 1.4,         -- Tom flinches and holds breath in terror
    panting_resume    = 2.8,         -- panting resumes, Tom relaxes slightly
    wardrobe_rattle   = 0.65,        -- mysterious rattle / knock from inside wardrobe
    wardrobe_burst    = 0.35,        -- wardrobe doors fling wide open + Bob leaps out!
    scare_scream      = 2.2,         -- Tom's terrified scream + Bob jump scare hold
    dialog_delay      = 0.6,         -- delay before subtitle line
    dialog_duration   = 3.2,         -- subtitle duration
    hold_after        = 0.5,         -- hold before end fade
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
    growl = 0.55,
    whoosh = 0.8, rattle = 0.9, step = 0.5, skid = 0.8,
    racket_drop = 0.55,
    bob_boo = 1.0,
    tom_scream = 1.0,
    bob_talk = 0.9,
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
