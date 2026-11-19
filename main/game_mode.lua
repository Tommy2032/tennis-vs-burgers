-- game_mode.lua: which mode the game proxy runs in (shared Lua state, [script] shared_state = 1).
-- The menu sets it before asking the loader for a scene; game_manager reads the tuning in init.
-- "free"  = Free Play: the original level, FREE values below are the values it always had.
-- "story" = Story mode: same game.collection and mechanics, gentler spawner numbers per level.
local lanes = require "main.lanes"

local M = {}

-- "level1" = Story Level 1: the same game.collection, but main/level1/level1_director.script plays the opening
-- (drive past the crash site and checkpoint, diagonal inset, fade, hero out of the trunk, screen flip; numbers in
-- main/level1/level1_config.lua) and the spawner stays off for now (no obstacles yet).
M.FREE, M.STORY, M.LEVEL1 = "free", "story", "level1"
-- "level2" = Story Level 2: the night forest runner in its own proxy (main/level2/, loader message show_level2)
M.LEVEL2 = "level2"
-- "level4" = Level 4: Bob's Flashback (Runner + Shooter)
M.LEVEL4 = "level4"
M.LEVEL5_BAKERY = "level5_bakery"
M.LEVEL5 = M.LEVEL5_BAKERY

M.mode = M.FREE
M.level = 1

-- Spawner tuning. Every key must exist in FREE; story levels override only what differs.
local FREE = {
    first_wave_delay    = 0.6,    -- s before the first crate row
    spawn_interval      = 2.4,    -- s between rows at the start (shrinks 2% per row)
    fall_speed          = 180.0,  -- px/s of a row at the start (grows 2% per row)
    hp_scale            = 1.0,    -- crate HP multiplier on top of balance.CRATE_HP_MULT
    row_fill            = 0.85,   -- chance of a crate in a non-golden lane
    junk_from_wave      = 3,      -- donuts between rows from this row on
    traffic_first_delay = 6.0,    -- s before the first car
    traffic_density     = 1.0,    -- car spawn pressure multiplier
    boat_extra_delay    = 0.0,    -- s added to balance.BOAT.FIRST_DELAY
    no_spawn            = false,  -- true: no crates, donuts, traffic or boats at all
    -- Free Play gets harder with the distance run (main/free_traffic.lua); story levels switch all three off (false)
    RAMP          = { from_m = 0, to_m = 600, ease = "out",          -- oncoming cars: values at from_m -> values at to_m
                      speed = { 1.0, 1.6 },                          -- speed multiplier
                      freq  = { 1.32, 2.64 } },                      -- spawn-frequency (density) multiplier (+32% over the original)
    BLOCK_EVERY_M = { 120, 200 },   -- m between "road blocked" waves (both road lanes at once)
    BLOCK         = { from_m = 100,       -- first wave at 100 m (+0..20)
                      cars_per_lane = { 1, 1 }, gap_s = 0.8,   -- cars of one lane in a wave, their time gap (a wave must fit into FUTURE_S)
                      stagger_s = 0.25,   -- sidewalk AND parking free: the second lane starts this long after the first
                      stagger_single_s = 0.75,   -- only one of them free: the lane next to it is hit this much later
                      lead_s = 0.4,       -- no earlier car within this long before the wave reaches the player
                      after_s = 0.3,      -- the way out must stay free this long after the last car
                      clear_s = 2.0,      -- the road stays empty this long after the wave
                      min_speed = 1000 }, -- px/s: the wave rushes in (a slower car would be on its way for > 2 s)
    CONVOY        = { from_m = 50, every_m = { 60, 140 },   -- first at 50 m (+0..20), then every 60-140 m
                      cars = { 3, 5 }, gap_s = 0.6,         -- 3-5 cars one after another in ONE lane, same speed
                      min_speed = 450 },
}

-- Level 1 (main/level1/): obstacles are not designed yet, so nothing spawns
local LEVEL1 = { no_spawn = true }

local STORY_LEVELS = {
    -- Level 1: tutorial-like. Fewer, softer crates, later and lighter traffic, the boat comes late.
    [1] = {
        first_wave_delay    = 1.5,
        spawn_interval      = 3.0,
        fall_speed          = 150.0,
        hp_scale            = 0.6,
        row_fill            = 0.55,
        junk_from_wave      = 6,
        traffic_first_delay = 14.0,
        traffic_density     = 0.6,
        boat_extra_delay    = 15.0,
        RAMP = false, BLOCK_EVERY_M = false, BLOCK = false, CONVOY = false,
    },
}

-- Level 1 retry: "play again" after a defeat sets l1_restart; the director then skips the opening (stages 1-3 and the
-- inset) and starts at stage 4, the hero climbing out of the trunk. l1_attempt counts the retries (it changes the seed).
-- l1_restart: false | true (= "trunk": a defeat on foot) | "boarding" (a crash of the drive: restart from getting into the red sedan).
-- l1_crashes = crashes of the drive in a row (2 or more: cutscene 2 can be skipped with a tap); reset by a start from the menu.
M.l1_restart = false
M.l1_attempt = 0
M.l1_crashes = 0

function M.set(mode, level)
    M.mode = mode
    M.level = level or 1
    M.l1_restart, M.l1_attempt, M.l1_crashes = false, 0, 0       -- a start from the menu always plays the whole opening
    -- Level 1 and Level 4 run on the 4-lane layout (shoulder/curb | 4 lanes | shoulder/curb); Free play runs on the coast
    lanes.set_layout((mode == M.LEVEL1 or mode == M.LEVEL4 or mode == "level5") and "level1" or "default")
end

function M.is_story() return M.mode == M.STORY end
function M.is_level1() return M.mode == M.LEVEL1 end
function M.is_level2() return M.mode == M.LEVEL2 end
function M.is_level4() return M.mode == M.LEVEL4 end
function M.is_level5() return M.mode == M.LEVEL5_BAKERY or M.mode == "level5" end
function M.is_level5_bakery() return M.mode == M.LEVEL5_BAKERY end

-- Flat table of numbers for the current mode/level (a new table: call once, in init)
function M.tuning()
    local t = {}
    for k, v in pairs(FREE) do t[k] = v end
    local over = (M.is_story() and STORY_LEVELS[M.level]) or (M.is_level1() and LEVEL1)
    if over then
        for k, v in pairs(over) do t[k] = v end
    end
    return t
end

return M
