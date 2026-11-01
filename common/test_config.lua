-- test_config.lua
-- Settings of the test mode (small window; dimming filter over the game can be toggled via F1).
--
-- The mode is switched in game.project, no code changes needed:
--   [test]
--   mode = 1   -- 1 = test mode on, 0 = off (the project behaves as before)
--   mode = 2   -- Shorts recording: 9:16 window that fits the monitor, no filter
-- Release builds always ignore test mode (1): it works only in debug builds.
-- Recording mode (2) only resizes the window and does nothing on phones.

local M = {}

local MODE = sys.get_config_int("test.mode", 0)
M.TEST_MODE = MODE == 1 and sys.get_engine_info().is_debug
M.RECORD_MODE = MODE == 2

-- Recording window for YouTube Shorts (1080x1920, 9:16). 960 high = exactly half of 1920,
-- so the capture upscales cleanly and fits a 1080p monitor with the title bar.
-- On a 1440p monitor use 1280 (720x1280, native), on 4K use 1920 (1080x1920).
-- Width follows display.width / display.height (720x1280 is already 9:16).
M.RECORD_WINDOW_HEIGHT = 960
M.RECORD_WINDOW_X = 40
M.RECORD_WINDOW_Y = 40

-- Window height in test mode: a third of the PC screen height.
-- Defold cannot read the monitor resolution, so this is a constant: 360 = 1080 / 3 (1080p).
-- For a 1440p monitor use 480, for 4K use 720. Width follows display.width / display.height.
M.TEST_WINDOW_HEIGHT = 360
-- Window position in test mode (top-left corner, screen pixels)
M.TEST_WINDOW_X = 80
M.TEST_WINDOW_Y = 80

-- Dimming filter
M.FILTER_COLOR = vmath.vector3(0, 0, 0)
M.FILTER_ALPHA = 0.5
M.FILTER_START_ENABLED = false
-- Highest GUI render order (0..15), so the filter is drawn over every other GUI and sprite
M.FILTER_RENDER_ORDER = 15
-- Toggle action, bound to F1 in /input/game.input_binding
M.FILTER_TOGGLE_ACTION = hash("filter_toggle")

return M
