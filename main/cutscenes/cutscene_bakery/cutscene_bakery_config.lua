-- main/cutscenes/cutscene_bakery/cutscene_bakery_config.lua
-- Timing constants for the visual-only Cutscene 6 animation.

local M = {}

M.CANVAS = { w = 720, h = 1280 }

M.TIMINGS = {
    fade_in       = 1.10,
    doorstep_hold = 0.80,
    run_duration  = 7.60,
    enter_duration = 0.95,
    entry_end     = 8.70,
    door_slam     = 0.35,
}

return M
