-- version.lua: the version shown in the menu. The number lives in game.project ([project] version), the codename here.
-- Not localized.
local M = {}

M.CODENAME = "continental silver"

function M.number()
    return sys.get_config_string("project.version", "0.5")
end

function M.label()
    return "version " .. M.number() .. " - " .. M.CODENAME
end

return M
