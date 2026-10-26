-- reach_limb.lua
-- Shared module for extending/stretching arms with hands (used by Pizza in manhole.script and Fries in l1_fries_hazard.script).
local M = {}

local PI = math.pi
local V3 = vmath.vector3

-- Calculates geometric transform for a stretching arm segment between shoulder (sx0, sy0) and hand (hx, hy)
-- Returns:
--   mid_x, mid_y: center point of the arm segment
--   arm_sy: vertical stretch scale factor (normalized to 64px segment length)
--   ang: rotation angle in radians pointing from shoulder towards hand
function M.calc_limb(sx0, sy0, hx, hy)
    local dx = hx - sx0
    local dy = hy - sy0
    local dist = math.max(math.sqrt(dx * dx + dy * dy), 1.0)
    local ang = math.atan2(dy, dx) - PI * 0.5
    local arm_sy = dist / 64.0
    local mid_x = (sx0 + hx) * 0.5
    local mid_y = (sy0 + hy) * 0.5
    return mid_x, mid_y, arm_sy, ang
end

-- Sets transform (position, scale, rotation) on a game object limb part
function M.apply_part(id, x, y, z, sx, sy, rot_rad)
    if not id then return end
    go.set_position(V3(x, y, z), id)
    go.set_scale(V3(sx, sy, 1), id)
    go.set_rotation(vmath.quat_rotation_z(rot_rad or 0), id)
end

return M
