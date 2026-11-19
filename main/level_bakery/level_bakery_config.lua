-- main/level_bakery/level_bakery_config.lua
-- Tuning constants and wave progression for Level 5: Bakery Defense (45s gallery shooter)

local M = {}

M.CANVAS = { w = 720, h = 1280 }

local v4 = vmath.vector4
M.COLORS = {
    white           = v4(1, 1, 1, 1),
    black           = v4(0, 0, 0, 1),
    gold            = v4(1.0, 0.85, 0.35, 1),
    timer_green     = v4(0.25, 0.85, 0.40, 1),
    timer_orange    = v4(1.0, 0.65, 0.20, 1),
    timer_red       = v4(0.95, 0.25, 0.25, 1),

    btn_retry_bg    = v4(0.85, 0.25, 0.20, 0.95),
    btn_retry_border= v4(1.0, 0.55, 0.50, 0.85),
    btn_menu_bg     = v4(0.20, 0.55, 0.90, 0.95),
    btn_menu_border = v4(0.55, 0.82, 1.0, 0.80),
    btn_text        = v4(1.0, 1.0, 1.0, 1.0),
}

M.GAMEPLAY = {
    survival_time        = 45.0,  -- Total survival match duration in seconds
    shotgun_max_ammo     = 2,     -- 2 shells per load (classic double-barrel)
    dry_fire_delay       = 0.20,  -- Cooldown on empty trigger click

    -- Interactive Reload Slider
    reload_track_width   = 380.0, -- Active travel width of reload slider (px)
    reload_snap_time     = 0.70,  -- Automatic return / lock-and-load duration (seconds)

    -- Window Spawn & Depth Coordinates (relative to camera root)
    spawn_y_start        = 60.0, -- Distant street horizon
    spawn_y_sill         = -320.0,-- Windowsill breach line (reach here = defeat!)
    spawn_x_min          = -230.0,-- Left window side
    spawn_x_max          = 230.0, -- Right window side
    scale_start          = 0.32,  -- Scale in distance
    scale_sill           = 1.05,  -- Scale when reaching windowsill

    -- Cola Splash Mechanics
    cola_burst_radius    = 135.0, -- Splash radius affecting nearby monsters
    cola_slow_factor     = 0.55,  -- Speed reduced to 55%
    cola_slow_duration   = 1.60,  -- Seconds enemies stay slowed
}

-- Enemy archetypes
M.ENEMIES = {
    burger = {
        name        = "burger",
        hp          = 1,
        time_to_sill= 3.40,
        flipbook    = "l5_burger_run_anim",
        flip_slowed = "l5_burger_slowed",
        splat_fb    = "l5_burger_splat",
        base_w      = 220,
        base_h      = 220,
        can_be_slowed = true,
    },
    fries = {
        name        = "fries",
        hp          = 1,
        time_to_sill= 2.30,
        flipbook    = "l5_fries_run_anim",
        flip_slowed = "l5_fries_slowed",
        splat_fb    = "l5_fries_splat",
        base_w      = 220,
        base_h      = 220,
        can_be_slowed = true,
        zigzag_amp  = 0, -- Strict straight forward sprint towards player
    },
    pizza = {
        name        = "pizza",
        hp          = 2,       -- Heavy armored tank slice (2 shots)
        time_to_sill= 4.30,
        flipbook    = "l5_pizza_walk_anim",
        flip_slowed = "l5_pizza_walk_anim", -- Immune to cola slow!
        splat_fb    = "l5_pizza_splat",
        base_w      = 220,
        base_h      = 220,
        can_be_slowed = false, -- PIZZA IS IMMUNE TO SLOW
    },
    cola = {
        name        = "cola",
        hp          = 1,
        time_to_sill= 2.75,
        flipbook    = "l5_cola_rush_anim",
        flip_slowed = "l5_cola_rush_anim",
        splat_fb    = "l5_cola_burst",
        base_w      = 110,
        base_h      = 170,
        is_explosive= true,
    },
}

-- 45-Second Spawn Timeline Schedule: { time, type, lane_x }
-- Lanes: -160 (left), -60 (center-left), 60 (center-right), 160 (right)
M.SPAWN_WAVES = {
    -- Phase 1 (0..15s): Introductory single spawns, learning the 2-shot rhythm
    { t = 1.0,  type = "burger", x = 0 },
    { t = 3.5,  type = "cola",   x = -120 },
    { t = 5.8,  type = "burger", x = 140 },
    { t = 8.0,  type = "fries",  x = -60 },
    { t = 10.5, type = "burger", x = -150 },
    { t = 11.8, type = "cola",   x = 80 },
    { t = 13.5, type = "pizza",  x = 0 },

    -- Phase 2 (15..30s): Mixed waves, tactical cola exploding
    { t = 15.5, type = "burger", x = -140 },
    { t = 16.2, type = "fries",  x = 120 },
    { t = 18.0, type = "cola",   x = 0 },
    { t = 18.6, type = "burger", x = 40 },
    { t = 20.2, type = "pizza",  x = -130 },
    { t = 21.5, type = "fries",  x = 80 },
    { t = 23.0, type = "burger", x = -70 },
    { t = 23.8, type = "cola",   x = 150 },
    { t = 25.0, type = "burger", x = 160 },
    { t = 26.5, type = "pizza",  x = 60 },
    { t = 27.2, type = "fries",  x = -150 },
    { t = 28.8, type = "burger", x = 0 },

    -- Phase 3 (30..45s): Final Climax Horde!
    { t = 30.5, type = "cola",   x = -90 },
    { t = 31.0, type = "burger", x = -130 },
    { t = 31.8, type = "fries",  x = 140 },
    { t = 33.0, type = "pizza",  x = -50 },
    { t = 33.6, type = "burger", x = 80 },
    { t = 35.0, type = "cola",   x = 120 },
    { t = 35.4, type = "burger", x = -160 },
    { t = 36.8, type = "fries",  x = 30 },
    { t = 37.5, type = "pizza",  x = 130 },
    { t = 38.8, type = "burger", x = -80 },
    { t = 39.5, type = "fries",  x = -140 },
    { t = 40.2, type = "cola",   x = 0 },
    { t = 41.0, type = "burger", x = 150 },
    { t = 41.8, type = "fries",  x = -60 },
    { t = 42.5, type = "burger", x = 50 },
}

M.LINES = {
    ru = {
        hud_timer      = "ВРЕМЯ",
        victory_title  = "ОБОРОНА ВЫДЕРЖАНА!",
        victory_desc   = "Орда монстров отступила в ночной дождь!",
        defeat_title   = "РУЖЬЁ ОТОБРАНО!",
        defeat_desc    = "Монстры прорвались на подоконник!",
        btn_retry      = "ПОВТОРИТЬ",
        btn_menu       = "В ГЛАВНОЕ МЕНЮ",
        btn_next       = "ПРОДОЛЖИТЬ",
    },
    en = {
        hud_timer      = "TIME",
        victory_title  = "DEFENSE HELD!",
        victory_desc   = "The monster horde retreated into the night rain!",
        defeat_title   = "SHOTGUN SNATCHED!",
        defeat_desc    = "Monsters breached the windowsill!",
        btn_retry      = "RETRY",
        btn_menu       = "MAIN MENU",
        btn_next       = "CONTINUE",
    }
}

return M
