-- menu_intro.lua: settings and state of the menu's start-up effects (menu.gui_script).
--   * on app launch the menu is black-and-white and turns to colour over DESAT_TIME seconds (the render script
--     main/render/tvb.render_script does the desaturation, this file only says how long);
--   * the version badge under the top edge has a soft looping shimmer on its background pill.
-- Times are in seconds.
local M = {}

M.MENU_INTRO = {
    DESAT_TIME = 2.0,          -- grey -> colour, ease in-out (cubic)
    ONBOARDING_DELAY = 0.3,    -- first-launch hints start this long after the colour is back
}

M.SHIMMER = {
    PERIOD = 3.6,              -- one gentle sweep + pause
    SWEEP = 1.8,               -- time the pale highlight needs to cross the badge
    BAND_HALF_WIDTH = 0.24,    -- soft wide sheen across the pill
    SLANT = 0.42,              -- band tilt along the badge height
    FROM = -0.35,              -- band position (0 = left edge, 1 = right edge)
    TO = 1.35,
}

-- The Lua state survives menu reloads, so this stays true once the launch effect has played: coming back to the menu
-- from a level shows colour right away.
M.launch_played = false

return M
