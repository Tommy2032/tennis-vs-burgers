-- skins.lua: player skins. All skins share the same animation ids and frame grid,
-- only the atlas differs. The selected id and the unlocked set are stored in the same
-- save file as the best score (keys `skin`, `skins_unlocked`).
--
-- Adding a skin = one entry in SKINS + its atlas (+ "<id>_noracket" flipbooks, optional), and two one-line registrations
-- (Defold needs resources to be referenced statically):
--   * menu.gui: a `textures` entry named `gui_texture` -> the atlas (preview in the Skin screen);
--   * player.script and main/story/level1_intro.script: a go.property named `go_property`
--     with resource.atlas(<atlas>).
local M = {}

local SAVE_APP, SAVE_NAME = "scroll_to_fit", "save"

-- Logical animation -> atlas animation id. A skin may override any of them in `anims`;
-- a missing id falls back along FALLBACK (see M.anim_table).
local DEFAULT_ANIMS = {
    idle        = "player_idle",
    run         = "player_run_up",
    lean_left   = "player_lean_left",
    lean_right  = "player_lean_right",
    serve       = "tennis_serve",
    hit         = "player_hit_react",
    relief      = "player_safe_relief",
    -- story intro (Level 1). Not drawn yet: they fall back until the frames exist
    fall        = "player_fall",
    dust_off    = "player_dust_off",
    look_around = "player_look_around",
    -- Level 1 opening, placeholder hop out of the trunk for skins without climb_art (main/level1/level1_director.script)
    climb_out   = "player_climb_out",
}
local FALLBACK = {
    run = "idle", lean_left = "run", lean_right = "run", serve = "idle", hit = "idle", relief = "idle",
    fall = "hit", dust_off = "relief", look_around = "idle", climb_out = "idle",
}

local SKINS = {
    {
        id = "tom",                    -- guy in green pants
        name_key = "skin_tom",
        gui_texture = "player3d",      -- texture name in menu.gui (preview)
        go_property = "atlas_3d",      -- go.property in player.script / level1_intro.script
        locked = false,
        anims = {},                    -- overrides of DEFAULT_ANIMS
        hitbox = nil,                  -- {w, h} in art px if it differs from player.go (37 x 74)
        -- Level 1: the drawn climb out of the trunk (tools/render_level1.js, 120 frames in clips A-D, with and without
        -- the racket). Factory ids on /level1_director; a skin without it does the placeholder hop (climb_out).
        climb_art = { racket = "climb_factory", noracket = "climb_noracket_factory" },
        -- the skin's frames without the racket, same ids (tools/render_sprites.js -> main/player3d_noracket.atlas),
        -- loaded by the Level 1 director while the hero has none (player.script "set_noracket_atlas")
        noracket_art = { factory = "noracket_factory", texture = "/main/player3d_noracket.a.texturesetc" },
    },
    {
        id = "bob7",                   -- fat guy
        name_key = "skin_bob7",
        gui_texture = "fat_player3d",
        go_property = "atlas_fat",
        locked = true,
        anims = {},
        hitbox = { w = 44, h = 74 },
    },
    {
        id = "stacey",                 -- girl
        name_key = "skin_stacey",
        gui_texture = "girl_player3d",
        go_property = "atlas_girl",
        locked = true,
        anims = {},
        hitbox = nil,
    },
}

M.DEFAULT_ID = SKINS[1].id
M.PREVIEW_ANIM = DEFAULT_ANIMS.idle

local selected_id    -- cache, loaded lazily
local unlocked_ids   -- cache: id -> true (unlocked by unlock(), saved)

local function load_data()
    local ok, data = pcall(function() return sys.load(sys.get_save_file(SAVE_APP, SAVE_NAME)) end)
    if ok and type(data) == "table" then return data end
    return {}
end

-- Other keys of the save file (best_score, language, ...) are kept
local function save_key(key, value)
    local data = load_data()
    data[key] = value
    pcall(sys.save, sys.get_save_file(SAVE_APP, SAVE_NAME), data)
end

local function get_unlocked()
    if not unlocked_ids then
        local saved = load_data().skins_unlocked
        unlocked_ids = type(saved) == "table" and saved or {}
    end
    return unlocked_ids
end

function M.get_list() return SKINS end

-- Forgets the cached selection / unlocks (the save file was changed from outside, e.g. progress reset)
function M.reload()
    selected_id, unlocked_ids = nil, nil
end

-- "NEW" badge in the Skin shop: a skin that needed unlocking and that the player has not looked at yet.
-- Only the look depends on it (save key `skins_seen`); nothing about unlocking or selecting changes.
function M.is_new(id)
    local s = M.get(id)
    if not s or not s.locked or not M.is_unlocked(id) then return false end
    local seen = load_data().skins_seen
    return not (type(seen) == "table" and seen[id] == true)
end

function M.mark_seen(id)
    if not M.is_new(id) then return end
    local seen = load_data().skins_seen
    if type(seen) ~= "table" then seen = {} end
    seen[id] = true
    save_key("skins_seen", seen)
end

function M.get(id)
    for _, s in ipairs(SKINS) do
        if s.id == id then return s end
    end
    return nil
end

function M.is_unlocked(id)
    local s = M.get(id)
    return s ~= nil and (not s.locked or get_unlocked()[id] == true)
end

-- TODO(shop): call from the purchase / reward flow once skins have a price.
function M.unlock(id)
    if not M.get(id) or M.is_unlocked(id) then return false end
    get_unlocked()[id] = true
    save_key("skins_unlocked", unlocked_ids)
    return true
end

-- Saved / equipped skin id for Free Play (falls back to DEFAULT_ID if unknown, locked or corrupted)
function M.get_equipped_id()
    if not selected_id then
        local saved = load_data().skin
        selected_id = (type(saved) == "string" and M.is_unlocked(saved)) and saved or M.DEFAULT_ID
    end
    return selected_id
end

-- Active skin id for current mode. Story mode (level1, level2, story) is strictly Tom;
-- other characters are only playable in Free Play (once unlocked).
function M.get_selected_id()
    local game_mode = package.loaded["main.game_mode"] or require "main.game_mode"
    if game_mode and game_mode.mode and game_mode.mode ~= game_mode.FREE then
        return M.DEFAULT_ID
    end
    return M.get_equipped_id()
end

function M.get_selected() return M.get(M.get_selected_id()) end

-- Selects and saves a skin (for Free Play; only unlocked skins allowed)
function M.set_selected(id)
    if not M.is_unlocked(id) then return false end
    selected_id = id
    save_key("skin", id)
    return true
end

-- Hashed animation table for a skin drawn from `atlas` (resource hash of the atlas in use).
-- Ids missing from the atlas fall back along FALLBACK (fall -> hit -> idle, ...).
-- Call once in init: it reads the atlas, never per frame.
function M.anim_table(skin, atlas)
    local present
    pcall(function()
        local a = resource.get_atlas(atlas)
        present = {}
        for _, anim in ipairs(a.animations) do present[anim.id] = true end
    end)
    local function name_of(key)
        return (skin and skin.anims and skin.anims[key]) or DEFAULT_ANIMS[key]
    end
    local out = {}
    for key in pairs(DEFAULT_ANIMS) do
        local k, name = key, name_of(key)
        -- no atlas info: trust the names (play_flipbook is pcall'ed by the callers)
        while present and not present[name] and FALLBACK[k] do
            k = FALLBACK[k]
            name = name_of(k)
        end
        out[key] = hash(name)
    end
    return out
end

return M
