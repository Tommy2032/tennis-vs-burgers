-- test_config.lua
-- Settings of the test mode.
--
-- The mode is switched in game.project, no code changes needed:
--   [test]
--   mode = 0   -- off (normal game for release)
--   mode = 1   -- test mode 1: mini window (360px) + dimming filter (debug only)
--   mode = 2   -- test mode 2: window height 950px, no dimming, full story + scene test menu
--   mode = 3   -- test mode 3: mini window (360px) like test 1, no dimming, full story + scene test menu (like test 2)
--   mode = 4   -- test mode 4: fullscreen for smartphones (native full resolution), no dimming, test menu button active

local M = {}

local MODE = sys.get_config_int("test.mode", 0)
M.MODE = MODE
local is_debug = sys.get_engine_info().is_debug

-- Mode 1: 360px window + dimming filter (debug only)
M.TEST_MODE_1 = MODE == 1 and is_debug
-- Mode 2: 950px window, no dimming filter, full story + separate test menu button
M.TEST_MODE_2 = MODE == 2
-- Mode 3: 360px window (like test 1), no dimming filter, full story + separate test menu button (like test 2)
M.TEST_MODE_3 = MODE == 3
-- Mode 4: fullscreen for smartphones (native display resolution), no dimming, test button remains active
M.TEST_MODE_4 = MODE == 4
-- Any test mode active (1, 2, 3 or 4)
M.TEST_MODE = M.TEST_MODE_1 or M.TEST_MODE_2 or M.TEST_MODE_3 or M.TEST_MODE_4
M.RECORD_MODE = false

-- Test mode 1 window settings (360 = 1080 / 3)
M.TEST_WINDOW_HEIGHT = 360
M.TEST_WINDOW_X = 80
M.TEST_WINDOW_Y = 80

-- Test mode 2 window settings (height 950 px, aspect ratio 9:16 -> 534x950)
M.TEST2_WINDOW_HEIGHT = 950
M.TEST2_WINDOW_X = 40
M.TEST2_WINDOW_Y = 40

-- Dimming filter (only for Mode 1)
M.FILTER_COLOR = vmath.vector3(0, 0, 0)
M.FILTER_ALPHA = 0.5
M.FILTER_START_ENABLED = M.TEST_MODE_1
-- Highest GUI render order (0..15), so the filter is drawn over every other GUI and sprite
M.FILTER_RENDER_ORDER = 15
-- Toggle action, bound to F1 in /input/game.input_binding
M.FILTER_TOGGLE_ACTION = hash("filter_toggle")

return M
