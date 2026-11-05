-- version.lua: the version shown in the menu. The number lives in game.project ([project] version), the codename here.
-- Not localized.
local M = {}

M.CODENAME = "Turnaround"

function M.number()
    return sys.get_config_string("project.version", "0.6")
end

function M.label()
    local num = M.number()
    if num:find(M.CODENAME, 1, true) then
        return "version " .. num
    end
    return "version " .. num .. " - " .. M.CODENAME
end

return M
