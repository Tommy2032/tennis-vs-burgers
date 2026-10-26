-- audio_settings.lua: Master / Music / SFX volumes (0..1), saved with the rest of the settings.
-- New sounds use the sound groups below; the old game sounds are all in the default "master" group and are not touched.
--
--   local audio = require "main.audio_settings"
--   audio.apply()                      -- push the saved volumes to the sound groups (call in init of a screen)
--   audio.set("music", 0.5)            -- saves and applies
--
-- There is no volume UI yet: the values default to 1 and only the intro and Level 2 groups follow them.
local M = {}

local SAVE_APP, SAVE_NAME = "scroll_to_fit", "save"
local KEYS = { master = "volume_master", music = "volume_music", sfx = "volume_sfx" }

-- sound group -> which volumes multiply it
M.GROUPS = {
    intro_music = "music",
    intro_sfx = "sfx",
    l2_music = "music",
    l2_sfx = "sfx",
    l2_amb = "sfx",
}

local function load_data()
    local ok, data = pcall(function() return sys.load(sys.get_save_file(SAVE_APP, SAVE_NAME)) end)
    if ok and type(data) == "table" then return data end
    return {}
end

function M.get(kind)
    local v = load_data()[KEYS[kind]]
    if type(v) ~= "number" then return 1 end
    return math.max(0, math.min(1, v))
end

-- Gain of a group: master * its own volume
function M.group_gain(group)
    local kind = M.GROUPS[group]
    return M.get("master") * (kind and M.get(kind) or 1)
end

-- only groups that exist now (a group appears once a sound component of it is loaded); the engine logs a warning for
-- the others, which pcall cannot catch
function M.apply()
    local ok, list = pcall(sound.get_groups)
    local have = {}
    if ok then for _, g in ipairs(list) do have[g] = true end end
    for group in pairs(M.GROUPS) do
        if not ok or have[hash(group)] then pcall(sound.set_group_gain, group, M.group_gain(group)) end
    end
end

function M.set(kind, value)
    if not KEYS[kind] then return end
    local data = load_data()
    data[KEYS[kind]] = math.max(0, math.min(1, value))
    pcall(sys.save, sys.get_save_file(SAVE_APP, SAVE_NAME), data)
    M.apply()
end

return M
