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

    btn_retry_bg    = v4(0.96, 0.52, 0.14, 1.0),
    btn_retry_border= v4(1.0, 0.65, 0.25, 0.85),
    btn_menu_bg     = v4(0.13, 0.16, 0.24, 0.95),
    btn_menu_border = v4(0.40, 0.50, 0.65, 0.60),
    btn_text        = v4(1.0, 1.0, 1.0, 1.0),

    card_bg         = v4(0.042, 0.052, 0.082, 0.97),
    card_border     = v4(0.92, 0.65, 0.26, 0.65),
    chase_bg        = v4(0.02, 0.025, 0.04, 1.0),
    chase_border    = v4(0.85, 0.60, 0.22, 0.50),
    defeat_title    = v4(1.0, 0.32, 0.28, 1.0),
    subtitle_text   = v4(0.86, 0.89, 0.95, 0.95),
    score_label     = v4(0.96, 0.78, 0.32, 1.0),
    score_value     = v4(1.0, 0.88, 0.25, 1.0),
    pbar_bg         = v4(0.08, 0.10, 0.16, 0.90),
    pbar_fill       = v4(1.0, 0.76, 0.20, 1.0),
}

M.GAMEPLAY = {
    survival_time        = 45.0,
    shotgun_max_ammo     = 2,
    shot_interval        = 0.12,
    shot_recovery_time   = 0.22,
    dry_fire_delay       = 0.20,

    reload_track_width   = 320.0,
    reload_snap_time     = 0.50,
    reload_fast_snap_time= 0.30,
    reload_fast_max_time = 1.40,

    spawn_y_start        = 60.0,
    spawn_y_sill         = -320.0,
    spawn_x_min          = -230.0,
    spawn_x_max          = 230.0,
    scale_start          = 0.32,
    scale_sill           = 1.05,
    danger_threshold     = 0.76,

    cola_burst_radius    = 135.0,
    cola_slow_factor     = 0.55,
    cola_slow_duration   = 1.60,

    -- Scoring & Competition
    points_burger        = 100,
    points_fries         = 125,
    points_pizza_hit     = 100,
    points_pizza_kill    = 150,
    points_cola          = 75,
    danger_bonus         = 50,
}

-- Enemy archetypes
M.ENEMIES = {
    burger = {
        name        = "burger",
        hp          = 1,
        time_to_sill= 3.40,
        flipbook    = "l5_burger_run_anim",
        flip_slowed = "l5_burger_run_anim",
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
        zigzag_amp  = 34,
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

-- Hand-authored tactical groups. Cola appears together with targets worth slowing;
-- gaps between groups leave room for a deliberate two-shell reload.
M.SPAWN_WAVES = {
    -- Phase 1: learn the shot / reload rhythm, then the first cola combo.
    { t = 1.0,  type = "burger", x = 0 },
    { t = 3.6,  type = "burger", x = -185 },
    { t = 3.6,  type = "burger", x = -65 },
    { t = 3.75, type = "cola",   x = -125 },
    { t = 7.4,  type = "fries",  x = 170 },
    { t = 7.8,  type = "burger", x = 85 },
    { t = 10.2, type = "pizza",  x = -30 },

    -- Phase 2: tanks cover flankers; cola controls each packed lane.
    { t = 13.4, type = "pizza",  x = -150 },
    { t = 13.8, type = "fries",  x = 175 },
    { t = 16.4, type = "burger", x = -195 },
    { t = 16.4, type = "burger", x = -55 },
    { t = 16.55,type = "cola",   x = -125 },
    { t = 19.6, type = "fries",  x = -195 },
    { t = 19.85,type = "fries",  x = 185 },
    { t = 20.1, type = "burger", x = 0 },
    { t = 23.1, type = "pizza",  x = 70 },
    { t = 23.25,type = "burger", x = 190 },
    { t = 23.35,type = "cola",   x = 135 },
    { t = 26.0, type = "burger", x = -200 },
    { t = 26.0, type = "burger", x = -50 },
    { t = 26.15,type = "cola",   x = -125 },
    { t = 26.45,type = "fries",  x = 175 },

    -- Phase 3: alternating flanks and a final group that must be cleared.
    { t = 29.5, type = "pizza",  x = -145 },
    { t = 29.8, type = "fries",  x = 175 },
    { t = 30.1, type = "burger", x = 40 },
    { t = 32.7, type = "burger", x = -200 },
    { t = 32.7, type = "burger", x = -65 },
    { t = 32.85,type = "cola",   x = -135 },
    { t = 33.1, type = "fries",  x = 170 },
    { t = 35.8, type = "pizza",  x = 115 },
    { t = 36.0, type = "fries",  x = -185 },
    { t = 36.25,type = "burger", x = -10 },
    { t = 38.7, type = "burger", x = -115 },
    { t = 38.7, type = "burger", x = 115 },
    { t = 38.85,type = "cola",   x = 0 },
    { t = 41.0, type = "fries",  x = -155 },
    { t = 41.0, type = "fries",  x = 155 },
    { t = 41.4, type = "burger", x = 0 },
}

M.LINES = {
    ru = {
        hud_timer      = "ВРЕМЯ",
        hud_score      = "СЧЁТ: %d",
        hud_combo      = "СЕРИЯ x%d",
        victory_title  = "ОБОРОНА ВЫДЕРЖАНА!",
        victory_desc   = "Орда монстров отступила в ночной дождь!",
        defeat_title   = "РУЖЬЁ ОТОБРАНО!",
        defeat_desc    = "Монстры прорвались на подоконник!",
        defeat_desc_burger = "Бургер ворвался и вырвал ружьё из рук!",
        defeat_desc_pizza  = "Пицца проломила окно и повалила Боба!",
        defeat_desc_fries  = "Картошка проскользнула на прилавок!",
        defeat_desc_cola   = "Шипящая кола залила витрину пекарни!",
        final_score_label  = "ФИНАЛЬНЫЙ СЧЁТ",
        survived_time      = "ВРЕМЯ: %ds / %ds",
        new_record_badge   = "★ НОВЫЙ РЕКОРД! ★",
        btn_retry      = "ПОВТОРИТЬ",
        btn_menu       = "В ГЛАВНОЕ МЕНЮ",
        btn_next       = "ПРОДОЛЖИТЬ",
        reload_prompt  = ">>> ТЯНИ БЕГУНОК ДЛЯ ПЕРЕЗАРЯДКИ >>>",
        empty          = "ПУСТО!",
        loaded         = "ЗАРЯЖЕНО",
        hit            = "ПОПАЛ!",
        slow           = "ЛИПНЕТ!",
        fast_reload    = "ЧЁТКО!",
        final_wave     = "ФИНАЛЬНАЯ ВОЛНА!",
        danger_bonus   = "РИСК +%d",
        stat_score     = "СЧЁТ: %d",
        stat_best      = "РЕКОРД: %d",
        stat_kills     = "УБИТО: %d",
        stat_acc       = "ТОЧНОСТЬ: %d%%",
        stat_combo     = "СЕРИЯ: x%d",
        rank_s         = "РАНГ S ★★★",
        rank_a         = "РАНГ A ★★☆",
        rank_b         = "РАНГ B ★☆☆",
        rank_c         = "РАНГ C ☆☆☆",
    },
    en = {
        hud_timer      = "TIME",
        hud_score      = "SCORE: %d",
        hud_combo      = "COMBO x%d",
        victory_title  = "DEFENSE HELD!",
        victory_desc   = "The monster horde retreated into the night rain!",
        defeat_title   = "SHOTGUN SNATCHED!",
        defeat_desc    = "Monsters breached the windowsill!",
        defeat_desc_burger = "Burger broke in and snatched the shotgun!",
        defeat_desc_pizza  = "Pizza smashed the window and tackled Bob!",
        defeat_desc_fries  = "Fries slipped past and stole the weapon!",
        defeat_desc_cola   = "Fizzy Cola flooded the bakery counter!",
        final_score_label  = "FINAL SCORE",
        survived_time      = "SURVIVED: %ds / %ds",
        new_record_badge   = "★ NEW RECORD! ★",
        btn_retry      = "RETRY",
        btn_menu       = "MAIN MENU",
        btn_next       = "CONTINUE",
        reload_prompt  = ">>> DRAG THE HANDLE TO RELOAD >>>",
        empty          = "EMPTY!",
        loaded         = "LOADED",
        hit            = "HIT!",
        slow           = "STICKY!",
        fast_reload    = "NICE!",
        final_wave     = "FINAL WAVE!",
        danger_bonus   = "RISK +%d",
        stat_score     = "SCORE: %d",
        stat_best      = "BEST: %d",
        stat_kills     = "KILLS: %d",
        stat_acc       = "ACCURACY: %d%%",
        stat_combo     = "COMBO: x%d",
        rank_s         = "RANK S ★★★",
        rank_a         = "RANK A ★★☆",
        rank_b         = "RANK B ★☆☆",
        rank_c         = "RANK C ☆☆☆",
    }
}

return M
