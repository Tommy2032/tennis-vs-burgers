-- visual_config.lua
-- Proportions, camera zoom, Y-sorting, shadows and tints: one place to tune the look.
-- Every size derives from LANE_W (one road lane in lanes.lua), so changing a zone width
-- rescales the world. Go scales are computed from the measured opaque size of the art,
-- and collision boxes in the .go files are given in art pixels (~85% of the opaque art),
-- so hitboxes follow these constants automatically.

local lanes = require "main.lanes"

local M = {}

-- в”Ђв”Ђ Camera / look-ahead в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
M.DESIGN_W   = lanes.SCREEN_WIDTH   -- 720, the zones fill this width
M.DESIGN_H   = 1280
M.WORLD_ZOOM = 1.0                  -- camera projection only (orthographic_zoom); < 1 shows more road ahead
M.DEBUG_ZONES = false               -- true: background.script draws zone borders and lane-centre dots
M.VIEW_W     = M.DESIGN_W / M.WORLD_ZOOM
M.VIEW_H     = M.DESIGN_H / M.WORLD_ZOOM
M.CAM_X      = M.DESIGN_W * 0.5
M.CAM_Y      = M.VIEW_H * 0.5       -- world y = 0 is the bottom edge of the screen
-- Real visible world area: fit width (fit height on screens wider than 9:16), centred on CAM_Y,
-- so tall phones see extra road above and below [0, VIEW_H]. Read once at load (phones don't resize);
-- M.view_bounds() gives the live values.
local function window_aspect()
    local ok, w, h = pcall(window.get_size)
    if not ok or not w or w <= 0 or not h or h <= 0 then return M.DESIGN_H / M.DESIGN_W end
    return h / w
end
function M.view_bounds()
    local real_h = math.max(M.DESIGN_H, M.DESIGN_W * window_aspect()) / M.WORLD_ZOOM
    return M.CAM_Y - real_h * 0.5, M.CAM_Y + real_h * 0.5
end
M.VIEW_BOTTOM, M.VIEW_TOP = M.view_bounds()

-- Horizontal counterpart: screens wider than 9:16 fit height and show world x outside [0, DESIGN_W].
-- side_extra_w() is that extra width on each side (0 on tall screens), live, for decor only.
function M.view_left_right()
    local real_w = math.max(M.DESIGN_W, M.DESIGN_H / window_aspect()) / M.WORLD_ZOOM
    return M.CAM_X - real_w * 0.5, M.CAM_X + real_w * 0.5
end
function M.view_left() return (M.view_left_right()) end
function M.view_right() local _, r = M.view_left_right() return r end
function M.side_extra_w() return math.max(0, -M.view_left()) end
M.VIEW_EXTRA = M.VIEW_TOP - M.VIEW_H   -- world px shown above VIEW_H (and below 0)
M.CAMERA     = "/camera"
M.CAMERA_URL = "/camera#camera"
M.PLAYER_SCREEN_FRAC = 0.22         -- player rests this high above the bottom of the screen

-- в”Ђв”Ђ Scale rules (relative units) в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
M.LANE_W     = lanes.zones[lanes.ONCOMING].width
M.CAR_W      = 0.6 * M.LANE_W
M.CAR_L      = 1.05 * M.LANE_W
M.PLAYER_H   = 0.75 * M.LANE_W
M.PLAYER_W   = 0.45 * M.LANE_W      -- approximate: the art keeps its aspect, the height wins
M.BURGER_H   = 0.55 * M.LANE_W
M.BURGER_W   = 0.45 * M.LANE_W      -- approximate, as for the player
M.CRATE_SIZE = 0.45 * M.LANE_W
M.LANE_JITTER = 0                   -- px, random x offset from the lane centre for spawned objects

-- в”Ђв”Ђ Sprite set в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
-- true: volumetric sprites from tools/render_sprites.js (main/player3d.atlas, main/burger3d.atlas),
-- swapped in at runtime by player.script / burger.script. false: the old flat sprites in main.atlas.
-- The new frames are rendered at the old pixel density, canvas layout and feet row, so ART below,
-- the go scales and the collision boxes (in art pixels) are the same for both sets.
M.SPRITES_3D = true
local ANIM_3D = {
    idle = "player_idle", run = "player_run_up", lean_left = "player_lean_left", lean_right = "player_lean_right",
    serve = "tennis_serve", hit = "player_hit_react", relief = "player_safe_relief",
    b_run = "burger_run", b_telegraph = "burger_telegraph", b_jump = "burger_jump", b_land = "burger_land",
    b_devour = "devour",
}
-- The flat set has no run/lean/react frames: those fall back to idle or are skipped (nil)
local ANIM_FLAT = {
    idle = "player_idle", run = "player_idle", lean_left = "player_idle", lean_right = "player_idle",
    serve = "tennis_serve", b_run = "burger_run", b_devour = "devour",
}
M.ANIM = {}
for k, v in pairs(M.SPRITES_3D and ANIM_3D or ANIM_FLAT) do M.ANIM[k] = hash(v) end

-- Opaque part of the source art, px in the PNG: w, h, and the offsets (y up) from the
-- image centre to the visual centre and to the bottom edge ("feet").
-- Both sprite sets share these. The 3D frames measure 162 (player, with the racket) and
-- 124 (burger, with the arms) wide; w is kept at the old value because it feeds lane clamping,
-- near-miss distances and shadow widths, which must not change.
local ART = {
    car    = { w = 72,  h = 134, foot = -70 },   -- sedan_normal.png 96x200
    player = { w = 120, h = 174, foot = -112 },  -- player_idle_back.png 256x256
    burger = { w = 98,  h = 110, foot = -62 },   -- burger_walk_1.png 128x128
    crate  = { w = 248, h = 236, foot = -124 },  -- crate_*.png 256x256
    boat   = { w = 72,  h = 176, foot = -88 },   -- assets/boat/boat_0.png 96x192 (tools/render_boat.js)
}
local CRATE_SPRITE_SCALE = 0.633    -- sprite component scale inside obstacle.go

-- Uniform scale that fits the art into the target box (art aspect is kept, images untouched).
-- Cars are 1.86:1, so they fit CAR_W x CAR_L by length and end up ~0.56 LANE_W wide.
-- Player and burger are scaled by height (readability), their width follows the art (~0.5 LANE_W).
local function fit(a, w, h) return math.min(w / a.w, h / a.h) end
M.CAR_SCALE    = fit(ART.car, M.CAR_W, M.CAR_L)
M.PLAYER_SCALE = M.PLAYER_H / ART.player.h
M.BURGER_SCALE = M.BURGER_H / ART.burger.h
M.BOAT_SCALE   = 0.62                  -- go scale of the fries boat (the sea strip is only ~50 px wide)
M.CRATE_SCALE  = M.CRATE_SIZE / ART.crate.w / CRATE_SPRITE_SCALE   -- go scale of a crate

-- Real on-screen sizes and feet offsets (world px)
local function size(a, s) return { w = a.w * s, h = a.h * s, foot = a.foot * s } end
M.SIZE = {
    car    = size(ART.car, M.CAR_SCALE),
    player = size(ART.player, M.PLAYER_SCALE),
    burger = size(ART.burger, M.BURGER_SCALE),
    crate  = size(ART.crate, M.CRATE_SCALE * CRATE_SPRITE_SCALE),
    boat   = size(ART.boat, M.BOAT_SCALE),
}

-- в”Ђв”Ђ Layout derived from the sizes в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
-- Gap between the player's and a burger's hitboxes at rest (same as before the rescale):
-- one donut push (60 px) is survivable, two are not.
M.REST_GAP     = 85
M.PLAYER_Y     = M.PLAYER_SCREEN_FRAC * M.VIEW_H
M.PLAYER_Y_MIN = M.PLAYER_Y - 150
-- hitbox edges from the go position (see the boxes in player.go / burger.go)
local PLAYER_HIT_BELOW = (25 + 74) * M.PLAYER_SCALE
local BURGER_HIT_ABOVE = (46.75 - 7) * M.BURGER_SCALE
M.BURGER_Y     = M.PLAYER_Y - M.REST_GAP - PLAYER_HIT_BELOW - BURGER_HIT_ABOVE
M.BALL_SPAWN_DX = 0.2 * M.SIZE.player.w    -- racket side, above the head (not on the hair)
M.BALL_SPAWN_DY = 0.6 * M.SIZE.player.h

M.BOAT_SPAWN_Y     = M.VIEW_TOP + M.SIZE.boat.h * 0.5 + 60
M.CAR_SPAWN_TOP    = M.VIEW_TOP + M.SIZE.car.h * 0.5 + 20
M.CAR_SPAWN_LOW    = M.VIEW_BOTTOM - (M.SIZE.car.h * 0.5 + 30)
M.CAR_DESPAWN_TOP  = M.CAR_SPAWN_TOP + 100
M.ROAD_LENGTH      = (M.VIEW_TOP - M.VIEW_BOTTOM) + M.SIZE.car.h
M.DESPAWN_BOTTOM   = M.VIEW_BOTTOM   -- objects below this (minus their size) are off screen
M.CAR_MIN_GAP      = M.SIZE.car.h + 85   -- centre-to-centre distance between cars in a lane
-- Parked cars: occupied slot blocks the player within this half range of y
lanes.PARKED_BLOCK_HALF = M.SIZE.car.h * 0.5 + M.SIZE.player.h * 0.5

-- в”Ђв”Ђ HUD (GUI px, design 720x1280) в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
-- Safe area (status bar / punch-hole camera on top, gesture bar at the bottom), in GUI units.
-- Core Defold has no insets API; the defold-safearea extension (global `safearea`) is used when
-- it is in the build, otherwise the fixed margins below.
M.SAFE_TOP_MIN    = 48
M.SAFE_BOTTOM_MIN = 32
-- GUI units per window pixel under the Fit adjust mode
local function gui_units_per_px()
    local ok, w, h = pcall(window.get_size)
    if not ok or not w or w <= 0 or not h or h <= 0 then return 1 end
    return 1 / math.min(w / M.DESIGN_W, h / M.DESIGN_H)
end
function M.safe_insets()
    local top, bottom = M.SAFE_TOP_MIN, M.SAFE_BOTTOM_MIN
    if type(safearea) == "table" and type(safearea.get_insets) == "function" then
        local ok, ins = pcall(safearea.get_insets)
        if ok and type(ins) == "table" then
            local k = gui_units_per_px()
            top = math.max(top, (ins.top or 0) * k)
            bottom = math.max(bottom, (ins.bottom or 0) * k)
        end
    end
    return top, bottom
end
-- GUI units the window has above the 1280 design height (fit width on tall screens; 0 otherwise)
function M.gui_extra_h()
    return math.max(0, M.DESIGN_W * window_aspect() - M.DESIGN_H)
end
M.HUD_SAFE_TOP, M.HUD_SAFE_BOTTOM = M.safe_insets()
M.HUD_STRIP_H   = 60     -- thin and see-through: cars under the HUD must stay visible
M.HUD_BACK      = vmath.vector4(0.05, 0.07, 0.10, 0.30)
M.HUD_TEXT      = vmath.vector4(1, 1, 1, 1)
M.HUD_OUTLINE   = vmath.vector4(0, 0, 0, 1)
-- Crates and donuts appear just below the HUD strip
M.ROW_SPAWN_Y = M.VIEW_TOP - (M.HUD_SAFE_TOP + M.HUD_STRIP_H) / M.WORLD_ZOOM - M.CRATE_SIZE * 0.5 - 10

-- в”Ђв”Ђ Y-sorting в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
-- z = Z_BASE - foot_y * Z_SCALE: lower objects overlap higher ones.
M.Z_BASE   = 0.0
M.Z_SCALE  = 0.0001
M.Z_WATER  = -0.95    -- sea layer under everything (water.material), the ground is see-through over it
M.Z_GROUND = -0.9     -- background tiles (parking overlay and arrows sit just above)
M.Z_WAVES  = -0.5     -- shoreline foam
M.Z_SHADOW = -0.3     -- every drop shadow, below all objects
M.Z_FX     = 0.6      -- floating texts; balls fly at 0.5, a jumping burger gets +0.2

function M.z_for(foot_y) return M.Z_BASE - foot_y * M.Z_SCALE end
function M.z_of(kind, y) return M.z_for(y + M.SIZE[kind].foot) end

function M.lane_x(zone_id)
    if M.LANE_JITTER > 0 then
        return lanes.center(zone_id) + (math.random() * 2 - 1) * M.LANE_JITTER
    end
    return lanes.center(zone_id)
end

-- в”Ђв”Ђ Shadows (light from the top-left) в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
M.SHADOW_TEX   = 64                 -- ball_shadow.png size
M.SHADOW_ALPHA = 0.35
M.SHADOW_FACTORY = "/game_manager#shadow_factory"
-- w, h of the ellipse and its offset from the object's position
local function feet_shadow(kind, wk, hk)
    local s = M.SIZE[kind]
    return { w = s.w * wk, h = s.w * hk, dx = 4, dy = s.foot + 3 }
end
M.SHADOW = {
    player = feet_shadow("player", 0.9, 0.3),
    burger = feet_shadow("burger", 0.9, 0.3),
    crate  = feet_shadow("crate", 1.05, 0.3),
    car    = { w = M.SIZE.car.w * 1.02, h = M.SIZE.car.h * 0.96, dx = 5, dy = -6 },
}

function M.shadow_spawn(kind, pos)
    local sh = M.SHADOW[kind]
    local ok, id = pcall(factory.create, M.SHADOW_FACTORY,
        vmath.vector3(pos.x + sh.dx, pos.y + sh.dy, M.Z_SHADOW), nil, nil,
        vmath.vector3(sh.w / M.SHADOW_TEX, sh.h / M.SHADOW_TEX, 1))
    if ok then
        pcall(go.set, msg.url(nil, id, "sprite"), "tint", vmath.vector4(0, 0, 0, M.SHADOW_ALPHA))
        return id
    end
end

function M.shadow_follow(id, kind, pos)
    if not id then return end
    local sh = M.SHADOW[kind]
    pcall(go.set_position, vmath.vector3(pos.x + sh.dx, pos.y + sh.dy, M.Z_SHADOW), id)
end

function M.shadow_delete(id)
    if id then pcall(go.delete, id) end
end

-- в”Ђв”Ђ Tints (no art edits) в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
M.CAR_TINT    = vmath.vector4(1.08, 1.08, 1.08, 1)   -- moving cars: the danger, highest contrast
M.PARKED_TINT = vmath.vector4(0.80, 0.80, 0.84, 1)   -- parked cars are decor, keep them quieter
M.GROUND_DESAT      = 0.0    -- 0..1, desaturates the ground (0 = original colours)
M.GROUND_BRIGHTNESS = 1.0

-- в”Ђв”Ђ Ground remap в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
-- coastal_bg.png has the zone borders painted at fixed x. ground.fp stretches each painted
-- strip onto the zone widths from lanes.lua. If the art can't be remapped (atlas unreadable or
-- the image rotated in it), ground.fp draws flat zone colours from lanes.lua instead: the
-- painted PNG is never shown at its own widths, which put the drawn road off the logical lanes.
-- coastal_bg lives alone in ground.atlas so the packer keeps it unrotated.
-- Art x of the borders (measured):
local ART_W = 720
local ART_SHORE  = 43
local ART_BROWN  = { 201, 209 }    -- beach | sidewalk border
local ART_CURB   = { 358, 366 }    -- sidewalk | road curb
local ART_CENTRE = 517.5           -- dashed centre line
local ART_EDGE   = 671.5           -- right road edge line
M.BROWN_LINE_W = 4                 -- px on screen (art has 8): thinner than the curb
M.CURB_W       = 14                -- px on screen (art has 8): the curb is the strong border
M.GROUND_SCALE = 1 / M.WORLD_ZOOM + 0.002   -- tiles cover the zoomed-out view
M.SHORE_BLEND  = 28    -- px past the sea|beach border over which the sand fades in over the water

-- ── Water layer (water.material) ─────────────────────────────────────────────
-- One quad from the left edge of the view to just past the shoreline, resized with the window.
M.WATER_OVERSCAN = 96          -- px beyond each view edge (camera shake, resize frames)
M.WATER_PERIOD   = 512         -- world px per repeat of water_noise.png (base layer)
M.WATER_TEX      = 256         -- water_noise.png size, the sprite is scaled from it
M.WATER_DEPTH_PX = 420         -- shore -> deep colour distance
M.WATER_SURF_PX  = 22          -- how far the swash runs up the sand
M.WATER_FOAM_PX  = 14          -- width of the foam at the swash edge
M.WATER_SURF_PERIOD = 4.5      -- s per run-up of the surf
-- uv scale and own drift (world px/s, + x = toward the shore) of each texture layer in water.fp
M.WATER_LAYERS = {
    { scale = 1.0,  vx = 14,  vy = 6 },    -- ripples 1
    { scale = 2.3,  vx = 8,   vy = -11 },  -- ripples 2
    { scale = 0.37, vx = 22,  vy = 0 },    -- swell
    { scale = 3.1,  vx = 18,  vy = 3 },    -- foam noise
}
M.TILE_H       = 1280 * M.GROUND_SCALE
M.GROUND_TILES = 3   -- bg/park/arrows/wave tiles stacked in game.collection: covers views up to 1.5 tiles tall
M.TILE_WRAP_Y  = M.VIEW_BOTTOM - M.TILE_H * 0.5   -- a tile whose centre drops here is fully below the view

-- 8 segments (screen_a, art_a, screen_b, art_b) for ground.fp
function M.ground_segments()
    local z = lanes.zones
    local b = z[lanes.BEACH].x_max
    local c = z[lanes.SIDEWALK].x_max
    local knots = {
        { 0, 0 },
        { z[lanes.SEA].x_max, ART_SHORE },
        { b - M.BROWN_LINE_W * 0.5, ART_BROWN[1] },
        { b + M.BROWN_LINE_W * 0.5, ART_BROWN[2] },
        { c - M.CURB_W * 0.5, ART_CURB[1] },
        { c + M.CURB_W * 0.5, ART_CURB[2] },
        { z[lanes.ONCOMING].x_max, ART_CENTRE },
        { z[lanes.SAME_DIR].x_max, ART_EDGE },
        { M.DESIGN_W, ART_W },
    }
    local segs = {}
    for i = 1, #knots - 1 do
        local a, k = knots[i], knots[i + 1]
        segs[i] = vmath.vector4(a[1], a[2], k[1], k[2])
    end
    return segs
end

-- Zone borders for ground.fp: zones0 = sea|beach, beach|sidewalk, sidewalk|road, oncoming|same_dir;
-- zones1 = (same_dir|parking, curb width, brown line width, tile centre y for the dashes)
function M.ground_zones(tile_y)
    local z = lanes.zones
    return vmath.vector4(z[lanes.SEA].x_max, z[lanes.BEACH].x_max, z[lanes.SIDEWALK].x_max, z[lanes.ONCOMING].x_max),
        vmath.vector4(z[lanes.SAME_DIR].x_max, M.CURB_W, M.BROWN_LINE_W, tile_y or 0)
end

-- Atlas u per art pixel for coastal_bg (0 = remap off, ground.fp draws flat zone colours)
function M.ground_uv_per_px(sprite_url)
    local ok, k = pcall(function()
        local atlas = resource.get_atlas(go.get(sprite_url, "image"))
        local tex = resource.get_texture_info(atlas.texture)
        for _, a in ipairs(atlas.animations) do
            if a.id == "coastal_bg" then
                local g = atlas.geometries[a.frame_start]
                local lo, hi = math.huge, -math.huge
                for i = 1, #g.uvs, 2 do
                    lo = math.min(lo, g.uvs[i]); hi = math.max(hi, g.uvs[i])
                end
                local span = hi - lo
                if span <= 2 then span = span * tex.width end   -- normalised uvs
                if math.abs(span - ART_W) > 4 then return 0 end  -- rotated in the atlas: skip
            end
        end
        return 1 / tex.width
    end)
    if not ok or not k or k == 0 then
        print("[visual_config] ground remap is off (" .. tostring(k) .. "): drawing flat zone colours")
        return 0
    end
    return k
end

-- в”Ђв”Ђ Camera helpers в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
-- Fit width: the whole design width is always visible, extra height shows more road.
-- Screens wider than 9:16 fit height instead: the water layer fills the left side, city columns the right.
M.zoom_mul = 1.0   -- temporary extra zoom (Level 1 screen flip punches in); shared state, background.script reapplies it each frame
function M.camera_zoom()
    local w, h = window.get_size()
    if not w or w <= 0 or not h or h <= 0 then return M.WORLD_ZOOM * M.zoom_mul end
    local l1_test = rawget(_G, "L1_TEST")
    local tz = l1_test and l1_test.z or 1   -- TMPTEST: html5 pane has devicePixelRatio 2
    return M.WORLD_ZOOM * math.min(w / M.DESIGN_W, h / M.DESIGN_H) * M.zoom_mul * tz
end

function M.apply_camera()
    pcall(go.set, M.CAMERA_URL, "orthographic_zoom", M.camera_zoom())
end

-- action.x / action.dx (0..DESIGN_W across the window) -> world x
local function visible_w()
    local w = window.get_size()
    if not w or w <= 0 then return M.VIEW_W end
    return w / M.camera_zoom()
end
function M.screen_to_world_x(sx) return M.CAM_X + (sx / M.DESIGN_W - 0.5) * visible_w() end
function M.screen_dx_to_world(dx) return dx / M.DESIGN_W * visible_w() end

return M
