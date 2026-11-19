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
    -- ── 1. ИГРОВЫЕ УРОВНИ (LEVELS) ──────────────────────────────────────────
    -- Уровень 1: Побег из багажника (бег по шоссе 100 м)
    { id = "level1_escape",   category = "level", num = "01", tag = "tag_escape",  desc = "desc_level1_escape",
      label = "start_level1_escape",  available = true, mode = game_mode.LEVEL1, level = 1, l1_restart = true, loader = "show_level1", args = { from = "trunk" } },

    -- Уровень 2: Сели в красную машинку и погнали (погоня на машине)
    { id = "level1_drive",    category = "level", num = "02", tag = "tag_drive",   desc = "desc_level1_drive",
      label = "start_level1_drive",   available = true, mode = game_mode.LEVEL1, level = 1, l1_restart = "getaway", loader = "show_level1", args = { from = "getaway" } },

    -- Уровень 3: Бег по лесу (раннер Level 2)
    { id = "level2_forest",   category = "level", num = "03", tag = "tag_runner",  desc = "desc_level2_forest",
      label = "start_level2_forest",  available = true, mode = game_mode.LEVEL2, level = 2, loader = "show_level2" },

    -- Уровень 4: Воспоминания Боба (Flashback Runner + Shooter)
    { id = "level4_flashback", category = "level", num = "04", tag = "tag_shooter", desc = "desc_level4_flashback",
      label = "start_level4",          available = true, mode = game_mode.LEVEL4, level = 4, loader = "show_level4" },

    -- Уровень 5: Оборона пекарни (Bakery Defense 45s Shooter)
    { id = "level5_bakery",    category = "level", num = "05", tag = "tag_defense", desc = "desc_level5_bakery",
      label = "start_level5_bakery",   available = true, mode = game_mode.LEVEL5_BAKERY, level = 5, loader = "show_level5_bakery" },

    -- Свободная игра
    { id = "free_play",        category = "level", num = "06", tag = "tag_arcade",  desc = "desc_free_play",
      label = "start_free_play",       available = true, mode = game_mode.FREE,   level = 1, loader = "show_game" },

    -- ── 2. СЮЖЕТНЫЕ КАТСЦЕНЫ (CUTSCENES) ────────────────────────────────────
    -- Катсцена 1: Том и бургер (корт/набережная)
    { id = "cutscene1",       category = "cutscene", num = "01", tag = "tag_intro",    desc = "desc_cutscene1",
      label = "start_cutscene1",      available = true, mode = game_mode.LEVEL1, level = 1, loader = "show_intro", args = { replay = true } },

    -- Катсцена 2: Чёрная машина (ночное вступление)
    { id = "cutscene2",       category = "cutscene", num = "02", tag = "tag_ambush",   desc = "desc_cutscene2",
      label = "start_cutscene2",      available = true, mode = game_mode.LEVEL1, level = 1, loader = "show_story", args = { replay = true } },

    -- Катсцена 3: Прибежали в дом (хижина лесничего)
    { id = "cutscene3_cabin", category = "cutscene", num = "03", tag = "tag_cabin",    desc = "desc_cutscene3_cabin",
      label = "start_cutscene3_cabin", available = true, mode = game_mode.LEVEL2, level = 2, loader = "show_level2_cabin" },

    -- Катсцена 4: Чай и история Боба
    { id = "cutscene4_tea",   category = "cutscene", num = "04", tag = "tag_dialogue", desc = "desc_cutscene4_tea",
      label = "start_cutscene4_tea",   available = true, mode = game_mode.LEVEL2, level = 2, loader = "show_cutscene4" },

    -- Катсцена 5: Воспоминания Боба (Начало вторжения)
    { id = "cutscene5_flashback", category = "cutscene", num = "05", tag = "tag_invasion", desc = "desc_cutscene5_flashback",
      label = "start_cutscene5_flashback", available = true, mode = game_mode.LEVEL2, level = 2, loader = "show_cutscene5" },

    -- Катсцена 6: ночная пекарня, запертая дверь и погоня пиццы
    { id = "cutscene6_bakery", category = "cutscene", num = "06", tag = "tag_bakery", desc = "desc_cutscene6_bakery",
      label = "start_cutscene6_bakery", available = true, mode = game_mode.LEVEL4, level = 4, loader = "show_cutscene6" },

}

return M
