-- version.lua: reads [project] version from game.project and formats the menu badge label
-- (e.g. "0.7 Fondness -TEST-" -> "version 0.7 - FONDNESS -TEST-").
-- Not localized.
local M = {}

function M.number()
    return sys.get_config_string("project.version", "0.7")
end

function M.label()
    local raw = M.number() or ""
    -- Strip any leftover legacy codename suffix and whitespace
    local clean = raw:gsub("%s*%-?%s*[Tt][Uu][Rr][Nn][Aa][Rr][Oo][Uu][Nn][Dd]%s*$", "")
    clean = clean:match("^%s*(.-)%s*$") or ""
    if clean == "" then
        return "version 0.7 -"
    end
    -- Keep the numeric version in front, then the release name (e.g. "FONDNESS -TEST-")
    local num, name = clean:match("^v?(%d+[%d%.]*)%s+(.+)$")
    if name then
        return "version " .. num .. " - " .. name:upper()
    end
    -- Numeric version only
    local only_num = clean:match("^v?(%d+[%d%.]*)$")
    if only_num then
        return "version " .. only_num
    end
    return "version " .. clean
end

return M
