-- l2_view.lua: the low-res frame of Level 2 and the pseudo-3D projection (pure Lua, shared by the director and the
-- render script). The frame is VIEW.RT_W px wide; its height follows the window's aspect, so tall phones see more sky.
--
-- Camera: a position on the ground plane (world metres) and a heading (it turns 90 degrees at junctions). A point
-- z m in front of the camera and x m to its right lands at
--   screen x = cx + x * fx / z           (fx = PX_PER_M * CAM_D: at the hero's depth 1 m = PX_PER_M px)
--   screen y = horizon - fy / z          (fy = (horizon - HERO_Y) * CAM_D: the hero's feet land on HERO_Y)
--   scale    = CAM_D / z                 (the art is drawn for the hero's depth)
-- main/level2/l2_ground.fp does the same per pixel for the ground.
local cfg = require "main.level2.level2_config"

local V = cfg.VIEW
local M = { ox = 0, oy = 0 }

function M.rt_size(win_w, win_h)
    local w = V.RT_W
    local h = math.max(64, math.floor(w * win_h / math.max(1, win_w) + 0.5))
    return w, h
end

-- GFX: the render target is K times finer than the design frame (everything else still counts in design pixels)
M.K = cfg.GFX.cur.RT_W / V.RT_W

function M.target_size(win_w, win_h)
    local w, h = M.rt_size(win_w, win_h)
    return math.floor(w * M.K + 0.5), math.floor(h * M.K + 0.5)
end

-- HUD at native resolution (GFX.HUD_NATIVE): its own pass at window size; one HUD pixel = HS window pixels (an integer)
function M.hud_scale(win_w)
    return math.max(1, math.floor(win_w / (cfg.GFX.cur.HUD_DESIGN_W or V.RT_W)))
end

function M.hud_size(win_w, win_h)
    local hs = M.hud_scale(win_w)
    return win_w / hs, win_h / hs
end

-- snaps a design-pixel position to the target's pixel grid
function M.snap(v) return math.floor(v * M.K + 0.5) / M.K end

-- (re)computes the frame for a window size; returns true when it changed
function M.setup(win_w, win_h)
    local w, h = M.rt_size(win_w, win_h)
    if w == M.w and h == M.h then return false end
    M.w, M.h = w, h
    M.cx0 = w * 0.5
    M.hero_y = V.HERO_Y
    M.horizon_base = math.min(V.HERO_Y + V.GROUND_PX, math.floor(h * V.MAX_HORIZON_FRAC))
    M.tilt_px, M.zoom = 0, 1
    M.horizon0 = M.horizon_base
    M.fx = V.PX_PER_M * V.CAM_D
    M.fy = (M.horizon0 - V.HERO_Y) * V.CAM_D
    M.shake(0, 0)
    return true
end

-- the path tilts down (sprint): the horizon rises by px, the hero's feet stay put (fy follows). zoom < 1 = a wider field of
-- view (the FOV kick): the whole picture shrinks about the hero's feet; billboards scale with it (project's third result)
function M.set_pitch(px, zoom)
    px = math.floor(px + 0.5)
    zoom = math.floor(zoom * 100 + 0.5) / 100
    if px == M.tilt_px and zoom == M.zoom then return end
    M.tilt_px, M.zoom = px, zoom
    M.horizon0 = math.floor(V.HERO_Y + zoom * (M.horizon_base + px - V.HERO_Y) + 0.5)
    M.fx = V.PX_PER_M * V.CAM_D * zoom
    M.fy = (M.horizon0 - V.HERO_Y) * V.CAM_D
    M.shake(M.ox, M.oy)
end

-- screen shake: the whole picture (ground and billboards) moves by whole pixels; bob = the camera's tiny run bob (design px)
M.bob = 0
function M.shake(dx, dy)
    M.ox, M.oy = dx, dy
    M.cx, M.horizon = M.cx0 + dx, M.horizon0 + dy + M.bob
end

function M.set_bob(b)
    b = math.floor(b * M.K + 0.5) / M.K
    if b ~= M.bob then M.bob = b; M.shake(M.ox, M.oy) end
end

function M.set_camera(x, y, ang)
    M.camx, M.camy, M.ang = x, y, ang
    M.hx, M.hy = math.cos(ang), math.sin(ang)
end

-- camera space of a world point: x m to the right, z m in front
function M.to_cam(px, py)
    local rx, ry = px - M.camx, py - M.camy
    return rx * M.hy - ry * M.hx, rx * M.hx + ry * M.hy
end

-- Unified projection: world lateral x (m), height above ground y (m), distance in front of camera z (m)
-- If called with 2 arguments (x, z), y defaults to 0 (ground level).
-- Returns screen x (px), screen y (px), scale
function M.project(x, y, z)
    if not z then z = y; y = 0 end
    local sx = M.cx + x * M.fx / z
    local sy = M.horizon - (M.fy - (y or 0) * M.fx) / z
    local s = M.zoom * V.CAM_D / z
    return sx, sy, s
end

-- camera space of a world point: x m to the right, z m in front
function M.project_world(wx, wy, h)
    local cx, cz = M.to_cam(wx, wy)
    return M.project(cx, h or 0, cz)
end

M.setup(720, 1280)
M.set_camera(0, -V.CAM_D, math.pi * 0.5)

return M
