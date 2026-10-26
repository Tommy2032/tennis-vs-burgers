-- start_points.lua: test-mode start points ("Story" in the menu with [test] mode = 1, see common/test_config.lua).
-- The start menu (main/start_points_screen.lua) is built from this table, in this order.
--   id        = unique name
--   label     = localization key of the button
--   available = false: greyed out with "Soon", taps are ignored. Set to true once the content exists.
--   mode      = game_mode.STORY (default) or game_mode.FREE
--   level     = story level for game_mode.set(mode, level)
--   loader    = message to controller:/loader#loader, args = its message table
--               show_intro { story = true } -> cutscene 1, then Level 1 (the normal Story flow)
--               show_level1                 -> Level 1 right away (main/level1/level1_director.script), no cutscene
--               show_game                   -> Free Play gameplay, same as the Free Play button of the main menu
--               show_level2                 -> Level 2 (main/level2/), the night forest runner
local game_mode = require "main.game_mode"

local M = {}

M.POINTS = {
    { id = "cutscene1", label = "start_cutscene1", available = true,  mode = game_mode.LEVEL1, level = 1, loader = "show_intro", args = { story = true } },
    { id = "level1",    label = "start_level1",    available = true,  mode = game_mode.LEVEL1, level = 1, loader = "show_level1" },
    -- TODO: cutscene 2 needs its own proxy and a loader message (like show_intro); put that message name here
    { id = "cutscene2", label = "start_cutscene2", available = false, level = 2, loader = "show_cutscene2" },
    -- Level 2: the night forest runner (main/level2/, its own proxy)
    { id = "level2",    label = "start_level2",    available = true,  mode = game_mode.LEVEL2, level = 2, loader = "show_level2" },
    { id = "free_play", label = "start_free_play", available = true,  mode = game_mode.FREE, level = 1, loader = "show_game" },
}

return M
