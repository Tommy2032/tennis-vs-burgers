-- balance.lua
-- Tunables for the crate HP multiplier and the fries-box boat (sea hazard). Shared Lua state also
-- carries the boat bookkeeping (count, active) because boats, game_manager and player live in one VM.

local M = {}

-- ?????? Crates ?????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????
M.CRATE_HP_MULT = 2          -- every crate needs this many times more hits than the base HP table

-- ?????? Fries-box boat ?????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????????
M.BOAT = {
    -- spawning (game_manager)
    FIRST_DELAY    = 12.0,   -- s into the run before the first boat can appear
    INTERVAL_START = 12.8,   -- s between boats at the start of a run (+25% frequency)
    INTERVAL_END   = 7.2,   -- s between boats at the end of the ramp
    RAMP_DURATION  = 71.0,   -- s to reach INTERVAL_END
    MAX_BOATS      = 2,      -- boats on screen at once
    SPEED          = 260.0,  -- px/s sailing down the sea strip, towards the player (never slows down)
    SPEED_PER_WAVE = 2.0,    -- px/s added per wave
    SPEED_MAX      = 340.0,
    -- when to cast: the boat is this far ABOVE the player (px) and the player stands on the beach
    CAST_DY_MIN    = 120.0,
    CAST_DY_MAX    = 380.0,
    CAST_RANGE     = 520.0,  -- px: max distance from the rod tip to the player
    COOLDOWN       = 2.0,    -- s between casts of the same boat
    CASTS_PER_BOAT = 2,      -- casts one boat may make
    -- aiming (the boat and the player both move)
    AIM_LEAD       = 0.85,   -- 1 = perfect prediction of the player's velocity, < 1 can be dodged by a late turn
    AIM_ERROR      = 26.0,   -- px, random aim error radius
    -- timing
    WINDUP_TIME    = 0.4,    -- s: rod swings back, warning marker blinks on the predicted spot
    WHIP_TIME      = 0.12,   -- s of the rod whip at the start of the throw
    THROW_TIME     = 0.45,   -- s the hook spends in the air
    THROW_ARC      = 70.0,   -- px peak height of the arc (visual only)
    HOOK_RADIUS    = 42.0,   -- px: player within this distance of the landing point is caught
    MISS_PAUSE     = 0.25,   -- s the hook lies on the sand after a miss before it is dragged back
    DRAG_SPEED     = 380.0,  -- px/s the hook is dragged along the ground towards the boat at first
    DRAG_ACCEL     = 500.0,  -- px/s^2 added while dragging (the boat keeps sailing away)
    DRAG_CATCH_R   = 30.0,   -- px: a hook dragged over the player also catches
    PULL_TIME      = 0.95,   -- s the caught player is hauled to the boat before game over
    -- rope (verlet) and rod
    ROPE_POINTS    = 10,
    ROPE_GRAVITY   = 1400.0, -- px/s^2 sag
    SLACK_FLIGHT   = 1.04,   -- rope length / distance while the hook flies
    SLACK_GROUND   = 1.30,   -- ... while it lies on the sand
    SLACK_DRAG     = 1.12,
    ROD_DX         = 30.0,   -- art px from the boat centre to the rod pivot (x scaled by BOAT_SCALE)
    ROD_DY         = 16.0,   -- art px, up
    ROD_TIPS       = { {70, 0}, {67, -10}, {60, -24} },  -- tip offset from the pivot per bend frame (art px, y up); see render_boat.js
}

-- ?????? Sidewalk manhole with the pizza monster ?????????????????????????????????????????????????????????????????????????????????????????????????????????
-- One "cell" = CELL_PX world px (about one crate row at game start). All times in seconds.
M.MANHOLE = {
    -- spawning (game_manager): between crate rows, on the sidewalk, every Nth wave
    FIRST_WAVE     = 1,      -- first manhole appears after this wave
    EVERY_WAVES    = 1,      -- one manhole every N waves (= every 4th cell along the run)
    SCALE          = 0.72,   -- go scale (rim = 86 px wide, sidewalk is 115 px)
    JITTER_X       = 14.0,   -- px random offset from the sidewalk centre
    -- telegraph
    CELL_PX        = 180.0,
    ALERT_CELLS    = 2,      -- the lid starts rattling when the player is this many cells below it
    ALERT_X        = 170.0,  -- px: rattle only when the player is this close sideways
    ATTACK_NEAR_X  = 92.0,   -- px: the pizza only pops out when the player is this close sideways at attack time
    -- attack
    GRAB_WINDOW    = 0.30,   -- s from the lid flying off to the first grab check (the attack starts early enough
                             --   that the hole is REACH_Y from the player at that moment)
    GRAB_ACTIVE    = 0.25,   -- s the hands keep grabbing after the window
    REACH_X        = 62.0,   -- px: player centre within this sideways distance of the hole is caught
    REACH_Y        = 95.0,   -- px: ... and the hole is at most this far above the player
    REACH_BEHIND   = 60.0,   -- px: ... or this far below him
    EMERGE_TIME    = 0.26,   -- s of the rise (stretch -> squash with overshoot)
    -- grab sequence
    T_SQUASH       = 0.14,   -- player is pulled to the hole and squashed
    T_RESIST       = 0.30,   -- two jerks upward
    T_SINK         = 0.26,   -- both drop into the shaft, stretched and shrinking
    T_HAND         = 0.10,   -- the last hand / cheese
    HITSTOP        = 0.07,   -- real seconds of freeze at the grab
    GAMEOVER_DELAY = 0.45,   -- s after the lid has settled
    -- miss sequence
    T_MISS         = 0.70,   -- s the pizza flails and fumes
    T_DIVE         = 0.30,
    LID_RETURN     = 0.34,   -- s the lid takes to fly back
    -- lid physics
    LID_SPEED_X    = 175.0,
    LID_SPEED_UP   = 520.0,
    GRAVITY        = 1900.0,
    -- shake strengths (world px) and fx budget
    SHAKE_LID      = 4.0,
    SHAKE_GRAB     = 11.0,
    SHAKE_SLAM     = 18.0,
    FX_CAP         = 70,
}
M.MANHOLE.fx_alive = 0

-- Runtime state (not tunables)
M.active = true     -- false after game over / win / death: boats stop casting
M.count  = 0        -- boats currently alive

return M
