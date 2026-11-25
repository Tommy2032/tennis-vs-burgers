-- main/cutscenes/cutscene5/cutscene5_config.lua
-- Timing, framing, and styling constants for Cutscene 5 ("Bob's Flashback: Nov 13")
-- Built to match the benchmark quality and UI standards of Cutscene 4 and Cutscene 1.

local M = {}

M.CANVAS = { w = 720, h = 1280 }

-- Stage positions in source pixels measured from the top-left of the artwork.
M.STAGING = {
    clock = { 489, 648, 77, 77 },
    sleep = { 152, 680, 306, 432 },
    yawn = { 167, 681, 306, 432 },
    blanket = { 250, 930, 500, 480 },
    exercise = { 420, 934, 480, 678 },
    briefcase = { 642, 1197, 91, 74 },
    doorway_start = { 360, 1120, 340, 480 },
    doorway_ready = { 346, 888, 380, 480 },
    doorway_exit = { 360, 748 },
}

local v4 = vmath.vector4
M.COLORS = {
    white            = v4(1, 1, 1, 1),
    black            = v4(0, 0, 0, 1),
    gold             = v4(1.0, 0.82, 0.35, 1),

    -- UI dialog colors: Distinct Blue Scheme for Bob (#3898EC / #D6EEFF)
    panel_base       = v4(0.059, 0.059, 0.086, 0.90),
    panel_bob        = v4(0.045, 0.065, 0.105, 0.92),
    panel_bob_border = v4(0.22, 0.60, 0.93, 0.45),       -- light blue accent border #3898EC
    panel_grad       = v4(0, 0, 0, 0.80),                -- bottom gradient under panel

    badge_bob        = v4(0.22, 0.60, 0.93, 1.0),        -- vivid cyan/blue badge for Bob (#3898EC)
    badge_bob_text   = v4(1.0, 1.0, 1.0, 1.0),           -- crisp white text on blue badge
    text_bob         = v4(0.84, 0.93, 1.0, 1.0),         -- soft light-blue tinted dialogue text (#D6EEFF)

    text_outline     = v4(0.02, 0.03, 0.05, 0.95),
    text_shadow      = v4(0, 0, 0, 0.85),
    text_sub         = v4(0.72, 0.76, 0.84, 1),
    arrow            = v4(1, 1, 1, 0.95),
    vignette         = v4(0, 0, 0, 0.60),
    speedlines       = v4(1, 1, 1, 0.75),
}

M.TIMINGS = {
    -- Phase 1: Morning routine (0–5s)
    fade_in           = 1.00,
    alarm_wait        = 0.68,
    yawn_hold         = 0.38,
    exercise_pose     = 0.48,
    line1b_type_speed = 0.035,
    line1b_auto_wait  = 2.20,

    -- Phase 2: Invasion & street chaos (5–10s)
    street_fade       = 0.50,
    skid_wait         = 0.40,
    roar_wait         = 0.80,
    line2a_type_speed = 0.035,
    line2a_auto_wait  = 2.20,
    bystander_run_dur = 1.10,
    line2b_type_speed = 0.035,
    line2b_auto_wait  = 2.40,
    line2c_type_speed = 0.035,
    line2c_auto_wait  = 2.20,
    line2d_type_speed = 0.035,
    line2d_auto_wait  = 2.20,
    shock_zoom        = 0.80,
    shock_scale       = 1.18,
    shock_hold        = 1.00,

    -- Phase 3: Safe and weapon (10–17s)
    safe_fade         = 0.45,
    line3a_type_speed = 0.035,
    line3a_auto_wait  = 2.00,
    keypad_wait       = 1.10,
    safe_open_dur     = 0.40,
    line3b_type_speed = 0.035,
    line3b_auto_wait  = 2.00,
    shotgun_pop_dur   = 0.50,
    shotgun_clack_wait= 0.60,
    line3c_type_speed = 0.035,
    line3c_auto_wait  = 2.20,

    -- Phase 4: Bob approaches, kicks down door, and steps outside
    door_approach_dur  = 1.05,
    door_windup        = 0.14,
    door_impact_hold   = 0.24,
    door_leaf_fly      = 0.42,
    door_lunge_hold    = 0.20,
    door_exit_walk     = 0.95,
    door_street_hold   = 0.40,
    line4a_type_speed = 0.035,
    line4a_auto_wait  = 2.00,
    line4b_type_speed = 0.035,
    line4b_auto_wait  = 2.40,
    hero_hold         = 1.20,

    -- Outro & Final Screen
    fade_out          = 1.20,
    fade_hold         = 0.40,
    tbc_fade_in       = 0.80,
    skip_fade         = 0.30,
}

return M
