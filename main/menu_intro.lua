-- menu_intro.lua: settings and state of the menu's start-up effects (menu.gui_script).
--   * on app launch the menu is black-and-white and turns to colour over DESAT_TIME seconds (the render script
--     main/render/tvb.render_script does the desaturation, this file only says how long);
--   * the version label under the top edge has a looping silver shimmer.
-- Times are in seconds.
local M = {}

M.MENU_INTRO = {
    DESAT_TIME = 2.0,          -- grey -> colour, ease in-out (cubic)
    ONBOARDING_DELAY = 0.3,    -- first-launch hints start this long after the colour is back
}

M.SHIMMER = {
    PERIOD = 2.5,              -- one sweep + pause
    SWEEP = 1.3,               -- time the highlight needs to cross the text; the rest of the period is a pause
    BAND_HALF_WIDTH = 0.13,    -- of the text width
    SLANT = 0.45,              -- band tilt: shift along the text per text-height
    FROM = -0.3,               -- band position (0 = left edge of the text, 1 = right edge) at the start/end of a sweep
    TO = 1.3,
}

-- The Lua state survives menu reloads, so this stays true once the launch effect has played: coming back to the menu
-- from a level shows colour right away.
M.launch_played = false

return M
