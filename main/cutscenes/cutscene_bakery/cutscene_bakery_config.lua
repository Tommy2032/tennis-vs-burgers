-- main/cutscenes/cutscene_bakery/cutscene_bakery_config.lua
-- Timing, framing, and styling constants for Cutscene 6 ("The Bakery Sanctuary: Window Dive")
-- Pure cinematic action edition: environmental visual storytelling, no text subtitles.

local M = {}

M.CANVAS = { w = 720, h = 1280 }

local v4 = vmath.vector4
M.COLORS = {
    white            = v4(1, 1, 1, 1),
    black            = v4(0, 0, 0, 1),
    gold             = v4(1.0, 0.82, 0.35, 1),
    amber_glow       = v4(1.0, 0.72, 0.28, 0.90),

    -- Highlight glow colors for interactive objects
    highlight_door   = v4(0.22, 0.60, 0.93, 0.95),       -- vivid cyan/blue pulse (#3898EC)
    highlight_window = v4(1.0, 0.76, 0.22, 0.95),       -- warm golden-amber pulse (#F6B93B)

    vignette         = v4(0, 0, 0, 0.55),

    -- Finish button colors (temporary main menu exit, ready for next level launch)
    btn_menu_bg      = v4(0.18, 0.54, 0.92, 0.95),
    btn_menu_text    = v4(1.0, 1.0, 1.0, 1.0),
    btn_menu_border  = v4(0.55, 0.82, 1.0, 0.80),
}

M.TIMINGS = {
    -- Phase 1: Exterior Desperate Sprint
    fade_in              = 1.00,
    sprint_dur           = 2.40,     -- Dramatic street chase run

    -- Phase 2 & 3: Interactive Door Highlight & Handle Rattle
    door_wait_timeout    = 3.20,     -- Timeout to tap door before auto-advance
    door_rattle_dur      = 1.10,     -- Frantic rattling handle duration
    door_fail_pause      = 0.50,     -- Shock pause when door doesn't budge

    -- Phase 4 & 5: Interactive Window Highlight, Smash & Glass Explosion
    window_wait_timeout  = 3.20,     -- Timeout to tap window before auto-advance
    smash_swing_dur      = 0.22,     -- Buttstock windup & swing
    glass_burst_dur      = 0.65,     -- Flying physical glass shards & shockwave

    -- Phase 6: Window Vault / Dive & Horde Wall Crash
    dive_dur             = 0.70,     -- Horizontal dive into the shattered window opening
    horde_crash_dur      = 0.45,     -- Horde slams into exterior bricks & locked door

    -- Outro: Exterior street aftermath (rain, shattered window, splat) -> fade to black
    outro_street_pause   = 0.75,     -- Tense aftermath beat on the street before fade out
    fade_out             = 0.80,     -- Smooth fade to black before menu button appears

    -- Camera Zoom & Pan constants
    cam_zoom_default     = 1.00,
    cam_zoom_focus       = 1.05,
}

-- Button labels (RU & EN fallback)
M.LINES = {
    ru = {
        btn_menu = "ОБОРОНА ПЕКАРНИ",
    },
    en = {
        btn_menu = "BAKERY DEFENSE",
    }
}

return M
