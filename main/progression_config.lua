-- progression_config.lua: everything the meta progression is tuned by - thresholds and save keys in ONE place.
-- Logic: main/progression.lua. The save file is the same one as the language, skin and best score.
local M = {}

M.SAVE_APP, M.SAVE_NAME = "scroll_to_fit", "save"

-- The progress lives in one table of the save file: save.progress = { tutorial_done, onboarding_done, free_best_m }
-- A missing table / field (old saves) gets the value from DEFAULTS, see progression.lua.
M.KEY_PROGRESS = "progress"
M.DEFAULTS = {
    tutorial_done     = false,   -- Story (the tutorial) was finished -> Free Play is open
    onboarding_done   = false,   -- the first-launch hints in the main menu were shown (or skipped)
    free_best_m       = 0,       -- best distance of ONE Free Play run, metres (Story is not counted)
    level2_cabin_done = false,   -- Level 2 forester's cabin cutscene finished
    cutscene4_done    = false,   -- Cutscene 4: Tea and Bob's story finished
    cutscene5_done    = false,   -- Cutscene 5: Bob's flashback finished
    cutscene6_done    = false,   -- Cutscene 6: Bakery chase finished
    level5_bakery_done= false,   -- Level 5: Bakery defense finished
    bakery_best_score = 0,       -- Level 5: Bakery defense best score record
    level4_done       = false,   -- Level 4: Bob's memories (flashback runner + shooter) finished
    level5_done       = false,   -- Alias for level4_done
    story_checkpoint  = "level1_escape", -- Current story milestone checkpoint for seamless resume
}

-- Other save keys (not inside `progress`) that the test menu's "Reset progress" wipes. The language is kept.
M.RESET_KEYS = { "skin", "skins_unlocked", "skins_seen", "intro_seen", "best_score" }

-- Skin id (main/skins.lua) -> best single Free Play run in metres that opens it. Tom is open from the start.
M.SKIN_UNLOCK_M = { bob7 = 250, stacey = 500 }

-- Free Play used to end with a win at 250 m, which makes the 500 m skin unreachable. With true the run goes on
-- past the old goal (the HUD goal becomes the next threshold), the only end is the death.
M.FREE_ENDLESS = true
-- HUD goal after the last threshold: the next multiple of this
M.GOAL_STEP_M = 250

return M
