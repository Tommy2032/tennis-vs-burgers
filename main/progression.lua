-- progression.lua: meta progression saved between launches (tutorial done, onboarding shown, Free Play record, skin
-- unlocks by the record). Numbers and keys: main/progression_config.lua.
--
-- Free Play run: weight_manager.script keeps progression.run.distance up to date (shared Lua state), game_manager.script
-- calls progression.finish_free_run() on death -> the record, new skins (the list of ids goes to the game over screen).
local cfg = require "main.progression_config"
local skins = require "main.skins"

local M = {}

M.run = { distance = 0 }       -- metres of the current Free Play run (written by weight_manager)

local function load_data()
    local ok, data = pcall(function() return sys.load(sys.get_save_file(cfg.SAVE_APP, cfg.SAVE_NAME)) end)
    if ok and type(data) == "table" then return data end
    return {}
end

local function save_data(data)
    pcall(sys.save, sys.get_save_file(cfg.SAVE_APP, cfg.SAVE_NAME), data)
end

-- The progress table of a save with every missing / damaged field set to its default (old saves have none of them)
local function progress_of(data)
    local p = type(data[cfg.KEY_PROGRESS]) == "table" and data[cfg.KEY_PROGRESS] or {}
    for k, default in pairs(cfg.DEFAULTS) do
        if type(p[k]) ~= type(default) then p[k] = default end
    end
    if p.free_best_m < 0 then p.free_best_m = 0 end
    data[cfg.KEY_PROGRESS] = p
    return p
end

local function get_field(key) return progress_of(load_data())[key] end

local function set_field(key, value)
    local data = load_data()
    local p = progress_of(data)
    if p[key] == value then return end
    p[key] = value
    save_data(data)
end

function M.is_tutorial_done() return get_field("tutorial_done") end
function M.set_tutorial_done() set_field("tutorial_done", true) end
function M.is_onboarding_done() return get_field("onboarding_done") end
function M.set_onboarding_done() set_field("onboarding_done", true) end
function M.is_level2_cabin_done() return get_field("level2_cabin_done") end
function M.set_level2_cabin_done()
    set_field("level2_cabin_done", true)
    M.advance_story_checkpoint("cutscene4")
end
function M.is_cutscene4_done() return get_field("cutscene4_done") end
function M.set_cutscene4_done()
    set_field("cutscene4_done", true)
    M.advance_story_checkpoint("cutscene5")
end
function M.is_cutscene5_done() return get_field("cutscene5_done") end
function M.set_cutscene5_done()
    set_field("cutscene5_done", true)
    M.advance_story_checkpoint("level4_flashback")
end
function M.is_cutscene6_done() return get_field("cutscene6_done") end
function M.set_cutscene6_done()
    set_field("cutscene6_done", true)
    M.advance_story_checkpoint("level5_bakery")
end
function M.is_level5_bakery_done() return get_field("level5_bakery_done") end
function M.set_level5_bakery_done()
    set_field("level5_bakery_done", true)
    M.advance_story_checkpoint("completed")
end
function M.bakery_best_score() return get_field("bakery_best_score") or 0 end
function M.save_bakery_score(score)
    local cur = M.bakery_best_score()
    if score > cur then
        set_field("bakery_best_score", score)
        return true
    end
    return false
end
function M.is_level4_done() return get_field("level4_done") or get_field("level5_done") end
function M.set_level4_done()
    set_field("level4_done", true)
    set_field("level5_done", true)
    M.advance_story_checkpoint("cutscene6")
end
function M.is_level5_done() return M.is_level5_bakery_done() end
function M.set_level5_done() M.set_level5_bakery_done() end

local CHECKPOINT_RANKS = {
    ["level1_escape"]    = 1,
    ["level1_drive"]     = 2,
    ["level2_forest"]    = 3,
    ["level2_cabin"]     = 4,
    ["cutscene4"]        = 5,
    ["cutscene5"]        = 6,
    ["level4_flashback"] = 7,
    ["cutscene6"]        = 8,
    ["level5_bakery"]    = 9,
    ["completed"]        = 10,
}

function M.get_story_checkpoint()
    return get_field("story_checkpoint") or "level1_escape"
end

function M.set_story_checkpoint(cp)
    set_field("story_checkpoint", cp)
end

function M.advance_story_checkpoint(cp)
    local cur = M.get_story_checkpoint()
    local cur_rank = CHECKPOINT_RANKS[cur] or 1
    local new_rank = CHECKPOINT_RANKS[cp] or 1
    if new_rank >= cur_rank then
        M.set_story_checkpoint(cp)
    end
end

function M.has_story_progress()
    local cp = M.get_story_checkpoint()
    return cp ~= "level1_escape" and cp ~= "completed"
end

function M.best_distance() return get_field("free_best_m") end

-- Record needed for a skin in metres, nil for skins that are open from the start
function M.threshold(skin_id) return cfg.SKIN_UNLOCK_M[skin_id] end

-- Opens every skin the saved record already covers (also fixes saves made before the thresholds existed).
-- Returns the ids that were opened just now.
function M.sync_unlocks()
    local best = M.best_distance()
    local opened = {}
    for _, s in ipairs(skins.get_list()) do
        local need = cfg.SKIN_UNLOCK_M[s.id]
        if need and best >= need and skins.unlock(s.id) then opened[#opened + 1] = s.id end
    end
    return opened
end

-- A Free Play run ended at `metres`: raises the record, returns the ids of the skins this run opened
function M.report_free_run(metres)
    metres = math.floor(tonumber(metres) or 0)
    if metres > M.best_distance() then set_field("free_best_m", metres) end
    return M.sync_unlocks()
end

-- Called once at the end of a Free Play run; returns the list of newly opened skin ids
function M.finish_free_run()
    local d = M.run.distance
    M.run.distance = 0
    return M.report_free_run(d)
end

-- Next goal for the Free Play HUD: the nearest threshold above the distance, then every GOAL_STEP_M
function M.next_goal(distance)
    local best
    for _, need in pairs(cfg.SKIN_UNLOCK_M) do
        if need > distance and (not best or need < best) then best = need end
    end
    if best then return best end
    return (math.floor(distance / cfg.GOAL_STEP_M) + 1) * cfg.GOAL_STEP_M
end

-- Test menu: back to a first launch (the language stays)
function M.reset()
    local data = load_data()
    data[cfg.KEY_PROGRESS] = nil
    for _, key in ipairs(cfg.RESET_KEYS) do data[key] = nil end
    progress_of(data)
    save_data(data)
    skins.reload()
    M.run.distance = 0
end

return M
