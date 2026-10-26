-- night_road_config.lua: every tunable of the Level 1 night road in one place.
-- Used only by background.script in game_mode.LEVEL1 (Free Play keeps the coastal ground).
--
-- Layout across the screen (widths are in main/lanes.lua, M.LEVEL1: LANE_W, FOREST_W):
--   forest | shoulder | lane 1 | lane 2 | shoulder | forest
-- Layers (z): road_night (base, -0.9) < road_glow (moon light, additive, -0.85) < shadows < game objects < HUD (GUI).
-- TODO(art): both layers are procedural placeholders (main/road_night.* and main/road_glow.* shaders, no textures);
--            replace with painted tiles if wanted. Only the colours / numbers below need to change for tuning.

local function c(r, g, b, a) return vmath.vector4(r, g, b, a or 1) end

local M = {}

-- ── Pattern ─────────────────────────────────────────────────────────────────
-- The ground never moves: the shaders draw world position + scroll offset, and the offset wraps at PERIOD,
-- so the pattern loops without a seam. PERIOD must be a multiple of DASH_PERIOD, TREE_CELL, PUDDLE_ROWS cell
-- height and SPARKLE_CELL (1280 = 8 dashes = 20 tree rows = 5 puddle rows = 80 sparkle rows).
M.PERIOD        = 1280
M.OVERSCAN      = 448     -- px of ground beyond the (rotated) view: camera shake, resize frames and the opening's
                          -- camera offset (main/level1/level1_config.lua CAM.STOP_VIEW_FRAC, up to ~320 px)

-- ── Night tone (base layer) ─────────────────────────────────────────────────
M.NIGHT_TINT    = c(0.86, 0.94, 1.10)   -- multiplied over the whole base layer: cold blue cast of the night
M.ASPHALT       = c(0.080, 0.110, 0.190)   -- wet asphalt before the moon light; the glow layer lifts it
M.SHOULDER      = c(0.120, 0.135, 0.175)   -- gravel: lighter and greyer than asphalt, but gets less moon light
M.FOREST        = c(0.006, 0.012, 0.020)   -- almost black
M.FOREST_CROWN  = c(0.014, 0.030, 0.048)   -- faint silhouettes of the tree crowns
M.TREE_CELL     = 64      -- px, size of one crown cell
M.TREE_VISIBILITY = 1.4   -- 0 = flat black forest, 1 = crowns as above, 2+ = clearly visible
M.GRAVEL_GRAIN  = 0.22    -- brightness noise of the shoulder (0 = smooth)
M.ASPHALT_GRAIN = 0.10

-- ── Markings ────────────────────────────────────────────────────────────────
M.LINE_COLOR    = c(0.55, 0.62, 0.74)   -- worn white paint in the cold light
M.LINE_W        = 5       -- px
M.EDGE_INSET    = 9       -- px from the road edge to the solid edge line (inside the asphalt)
M.DASH_PERIOD   = 160     -- px, dash + gap of the centre line
M.DASH_LEN      = 84      -- px of paint in each period

-- ── Moon light on the wet road (glow layer, additive) ───────────────────────
M.MOON_COLOR    = c(0.50, 0.66, 1.00)   -- cold reflection colour
M.MOON_X        = 330     -- world x of the reflection column (left lane / road centre)
M.STREAK_W      = 78      -- px, half width of the main streak
M.STREAK_STRENGTH = 0.46  -- peak brightness added by the streak
M.WET_SHEEN     = 0.17    -- brightness lifted over the whole road: it must be the lightest thing in the frame
M.SHOULDER_LIGHT = 0.30   -- share of the moon light the gravel shoulders get (forest gets none)
M.FLICKER       = 0.14    -- 0..1, how much the reflection shimmers (0 = perfectly steady)
M.FLICKER_PERIOD = 3.0    -- s for one shimmer cycle
M.MARK_GLOSS    = 0.50    -- extra glint on the road markings

-- ── Puddles ─────────────────────────────────────────────────────────────────
M.PUDDLE_DENSITY  = 0.42  -- chance of a puddle in each cell (cell = one lane wide, PERIOD / PUDDLE_ROWS tall)
M.PUDDLE_ROWS     = 5     -- cells per PERIOD along the road
M.PUDDLE_STRENGTH = 0.40  -- brightness of the reflection in a puddle
M.PUDDLE_SIZE_MIN = 0.45  -- fraction of the lane width
M.PUDDLE_SIZE_MAX = 0.85

-- ── Sparkles (glints in the moon streak) ────────────────────────────────────
M.SPARKLE_DENSITY  = 0.10 -- share of cells that glitter
M.SPARKLE_STRENGTH = 0.55
M.SPARKLE_CELL     = 16   -- px

return M
