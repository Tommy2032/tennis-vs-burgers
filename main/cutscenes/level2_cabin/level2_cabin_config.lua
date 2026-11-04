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
    TRUCK_S    = 2.8,
    DOOR_X     = 1180,       -- world x of the door centre (door leaf 130 x 270)
    LANTERN_X  = 1050,
    WINDOW_X   = 920,
    TOM_SPEED  = 640,        -- px/s; Tom is at world x = 440 + TOM_SPEED * t
    T = {
        jump0 = 0.22, jump1 = 0.52,         -- Tom hops the porch steps
        grab = 0.95, yank = 1.08, dive = 1.20, gone = 1.40,
        close1 = 1.39, close2 = 1.45, slam = 1.45,   -- the door swings shut and slams
        b_skid = 1.20, b_stop = 1.55,       -- burger skids to the door
        rattle = 1.85, pull = 2.30,         -- burger shakes/pulls door handle
        angry = 2.70,                       -- burger gets furious, growls
        wind = 3.10, hit = 3.90,            -- burger winds up and shoulder-bashes door
        fade = 3.90, fade_s = 0.15, ends = 4.05, -- comic slash transition at peak of bash
    },
    B_SPEED = 760, B_RUN_X = 900, B_END = 1029,
}

-- Interior timings grouped around anchor points and comic panel beats
M.T = {
    -- Phase A: At the door & catch breath (0.00 - 9.60 s)
    impact_hold       = 0.60,        -- Match-cut reveal on Burger bash impact
    bolt_lock         = 0.50,        -- Tom throws heavy bolt latch
    thumps_interval   = 0.22,        -- 4 rapid burger thumps
    thumps_count      = 4,           -- 4 thumps total = ~0.88s + 0.22s pause = 1.10s
    slide_down        = 0.50,        -- Tom slides down door in crouch
    sit_floor         = 0.50,        -- Tom sits on floor against door
    dialog_delay      = 0.60,        -- Delay after breathing starts before subtitle appears
    panting_initial   = 2.70,        -- Breathing & subtitle reading before sudden thump
    final_thump       = 0.50,        -- Sudden heavy final thud, Tom flinches, sub hides
    freeze_hold       = 1.60,        -- Tom freezes in terror
    relax_breath      = 1.00,        -- Single deep exhale, relaxes slightly

    -- Comic transition wipe parameters
    comic_wipe_in     = 0.32,        -- Slow comic diagonal slash in
    comic_wipe_hold   = 0.08,        -- Hold at screen coverage for camera cut
    comic_wipe_out    = 0.28,        -- Comic diagonal slash out revealing new shot

    -- Beat 1: Camera on Wardrobe -> Bob jumps out -> "БУ-У-У!"
    wardrobe_rattle   = 1.00,        -- Mysterious rattle from wardrobe
    wardrobe_burst    = 0.35,        -- Wardrobe doors burst open + Bob leaps out
    bob_scream_hold   = 1.80,        -- Bob screams "БУ-У-У!" alone
    bob_shout_shrink  = 0.18,        -- Bob's shout window collapses

    -- Beat 2: Camera on Tom -> Tom screams "А-А-А-А!"
    tom_scream_hold   = 2.00,        -- Tom screams "А-А-А-А!" alone
    tom_shout_shrink  = 0.18,        -- Tom's shout window collapses

    -- Beat 3: Camera on Bob -> Bob calms Tom down
    bob_tea_step      = 0.40,        -- Bob steps gently with tea
    calm_typing_speed = 0.038,       -- Typewriter speed for Bob's tea line (~2.3s)
    calm_read_pause   = 2.40,        -- Reading pause after Bob's tea line
    sub_fade          = 0.30,        -- Subtitle fade duration

    -- Beat 4: Camera on Tom -> Tom gets up
    tom_breath_recov  = 0.80,        -- Tom catches breath, realizing he is safe
    rise_crouch       = 0.65,        -- Step 1: push off floor in rising crouch
    rise_stand        = 0.55,        -- Step 2: straighten legs and stand
    rise_exhale       = 0.60,        -- Step 3: relief exhale

    -- Beat 5: Wide shot -> Walk & Handshake
    walk_duration     = 1.80,        -- Walk towards each other to center
    handshake_start   = 0.25,        -- Handshake pose before introduction sub
    name_typing_speed = 0.045,       -- Typewriter speed for "My name is Bob." (~0.7s)
    name_read_pause   = 2.60,        -- Perception pause for Bob's name
    name_fade         = 0.40,        -- Subtitle fade out

    fade_out          = 1.30,        -- Fade to black
    fade_hold         = 0.40,        -- Hold black before TBC
    tbc_fade_in       = 0.60,        -- "To be continued" screen fades in
    skip_fade         = 0.25,        -- Quick fade when skipping
}

M.AUDIO = {
    breathing = 0.95,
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
    speaker = "l2cabin_speaker",
    line    = "l2cabin_line_1",       -- "...Кажется, оторвался." / "...I think I lost them."
}

return M
