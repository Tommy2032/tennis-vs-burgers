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
    -- 1. Катсцена 1: Том и бургер (корт/набережная)
    { id = "cutscene1",       label = "start_cutscene1",      available = true, mode = game_mode.LEVEL1, level = 1, loader = "show_intro",        args = { replay = true } },

    -- 2. Катсцена 2: Чёрная машина (ночное вступление)
    { id = "cutscene2",       label = "start_cutscene2",      available = true, mode = game_mode.LEVEL1, level = 1, loader = "show_story",        args = { replay = true } },

    -- 3. Уровень 1: Побег из багажника (бег по шоссе 100 м)
    { id = "level1_escape",   label = "start_level1_escape",  available = true, mode = game_mode.LEVEL1, level = 1, l1_restart = true,            loader = "show_level1", args = { from = "trunk" } },

    -- 4. Уровень 2: Сели в красную машинку и погнали (погоня на машине)
    { id = "level1_drive",    label = "start_level1_drive",   available = true, mode = game_mode.LEVEL1, level = 1, l1_restart = "getaway",       loader = "show_level1", args = { from = "getaway" } },

    -- 5. Уровень 3: Бег по лесу (раннер Level 2)
    { id = "level2_forest",   label = "start_level2_forest",  available = true, mode = game_mode.LEVEL2, level = 2, loader = "show_level2" },

    -- 6. Катсцена 3: Прибежали в дом (хижина лесничего)
    { id = "cutscene3_cabin", label = "start_cutscene3_cabin", available = true, mode = game_mode.LEVEL2, level = 2, loader = "show_level2_cabin" },

    -- 7. Катсцена 4: Чай и история Боба
    { id = "cutscene4_tea",        label = "start_cutscene4_tea",        available = true, mode = game_mode.LEVEL2, level = 2, loader = "show_cutscene4" },

    -- 8. Катсцена 5: Воспоминания Боба (Начало вторжения)
    { id = "cutscene5_flashback",  label = "start_cutscene5_flashback",  available = true, mode = game_mode.LEVEL2, level = 2, loader = "show_cutscene5" },

    -- 9. Уровень 5: Воспоминания Боба (Flashback Runner + Shooter)
    { id = "level5_flashback",     label = "start_level5",               available = true, mode = game_mode.LEVEL5, level = 5, loader = "show_level5" },

    -- 10. Свободная игра
    { id = "free_play",            label = "start_free_play",            available = true, mode = game_mode.FREE,   level = 1, loader = "show_game" },
}

return M
