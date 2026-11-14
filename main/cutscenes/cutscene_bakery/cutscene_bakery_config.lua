-- main/cutscenes/cutscene_bakery/cutscene_bakery_config.lua
-- Timing, framing, and styling constants for Cutscene 6 ("The Bakery Sanctuary")
-- Matches the benchmark quality, typographic hierarchy, and UI standards of Cutscene 4 & 5.

local M = {}

M.CANVAS = { w = 720, h = 1280 }

local v4 = vmath.vector4
M.COLORS = {
    white            = v4(1, 1, 1, 1),
    black            = v4(0, 0, 0, 1),
    gold             = v4(1.0, 0.82, 0.35, 1),
    amber_glow       = v4(1.0, 0.72, 0.28, 0.90),

    -- UI dialog colors: Distinct Blue Scheme for Bob (#3898EC / #D6EEFF)
    panel_base       = v4(0.059, 0.059, 0.086, 0.92),
    panel_bob        = v4(0.045, 0.065, 0.105, 0.94),
    panel_bob_border = v4(0.22, 0.60, 0.93, 0.50),       -- light blue accent border #3898EC
    panel_grad       = v4(0, 0, 0, 0.85),

    badge_bob        = v4(0.22, 0.60, 0.93, 1.0),        -- vivid cyan/blue badge for Bob (#3898EC)
    badge_bob_text   = v4(1.0, 1.0, 1.0, 1.0),
    text_bob         = v4(0.88, 0.94, 1.0, 1.0),         -- soft light-blue tinted dialogue text (#D6EEFF)

    text_outline     = v4(0.02, 0.03, 0.05, 0.95),
    text_shadow      = v4(0, 0, 0, 0.85),
    text_sub         = v4(0.72, 0.76, 0.84, 1),
    arrow            = v4(1, 1, 1, 0.95),
    vignette         = v4(0, 0, 0, 0.65),

    muzzle_flash     = v4(1.0, 0.92, 0.60, 0.95),
}

M.TIMINGS = {
    -- Phase 1: Threshold Standoff
    fade_in           = 1.00,
    line1_type_speed  = 0.035,
    line1_auto_wait   = 2.80,

    -- Phase 2: Breach & Shotgun Blast
    blast_transition  = 0.35,
    shotgun_pause     = 0.30,
    line2_type_speed  = 0.035,
    line2_auto_wait   = 2.50,

    -- Phase 3: Slam & Iron Bolt
    slam_transition   = 0.40,
    door_slam_delay   = 0.20,
    bolt_delay        = 0.45,
    thumps_delay      = 0.75,
    line3_type_speed  = 0.035,
    line3_auto_wait   = 3.00,

    -- Phase 4: Sanctuary & Monologue
    sanctuary_fade    = 0.70,
    line4_type_speed  = 0.035,
    line4_auto_wait   = 3.20,
    line5_type_speed  = 0.038,
    line5_auto_wait   = 3.40,

    -- Camera Zoom & Pan constants (Ken Burns motion)
    cam_zoom_default  = 1.00,
    cam_zoom_focus    = 1.12,
}

-- Dialogue lines (RU & EN fallback)
M.LINES = {
    ru = {
        name_bob = "БОБ",
        line1 = "Вот она... Старая городская пекарня! Дверь, откройся же!",
        line2 = "Назад, куски горелого фарша!",
        line3 = "Успел... Толстые дубовые двери и кованый засов. Здесь вы меня не достанете.",
        line4 = "Настоящий хлеб, мука и чистые дрожжи... В этом месте есть то, чего эти чудовища боятся больше всего на свете.",
        line5 = "Пора забаррикадировать все окна и приготовиться к решающей обороне.",
        btn_next = "ПРОДОЛЖИТЬ",
        btn_menu = "В МЕНЮ",
        title_complete = "ВОСПОМИНАНИЕ ПЕРЕЖИТО",
        sub_complete = "Боб прорвался сквозь осаду и укрылся в старой пекарне",
    },
    en = {
        name_bob = "BOB",
        line1 = "There it is... The old city bakery! Door, open up!",
        line2 = "Get back, you burnt patties!",
        line3 = "Made it... Solid oak door and an iron bolt. You won't get through here.",
        line4 = "Real bread, artisan flour and pure yeast... This place holds the one thing these monsters fear most.",
        line5 = "Time to barricade every window and prepare for the final defense.",
        btn_next = "CONTINUE",
        btn_menu = "MAIN MENU",
        title_complete = "MEMORY SURVIVED",
        sub_complete = "Bob broke through the horde and reached the bakery sanctuary",
    }
}

return M
