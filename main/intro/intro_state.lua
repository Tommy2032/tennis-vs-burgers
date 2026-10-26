-- intro_state.lua: the "intro already seen" flag (save file key `intro_seen`, same file as the language, skin and best score).
local M = {}

local SAVE_APP, SAVE_NAME, KEY = "scroll_to_fit", "save", "intro_seen"

local function load_data()
    local ok, data = pcall(function() return sys.load(sys.get_save_file(SAVE_APP, SAVE_NAME)) end)
    if ok and type(data) == "table" then return data end
    return {}
end

function M.is_seen()
    return load_data()[KEY] == true
end

-- Other keys of the save file are kept
function M.mark_seen()
    local data = load_data()
    if data[KEY] == true then return end
    data[KEY] = true
    pcall(sys.save, sys.get_save_file(SAVE_APP, SAVE_NAME), data)
end

return M
