-- l2_tunnel.lua: the hollow-tree tunnel of Level 2, layout and camera envelope (pure Lua, numbers in level2_config TUNNEL).
-- The tunnel is built in depth: a gate (tn_gate), arch rings every RING_STEP_M along the trunk (tn_ring_a/b/c) and an exit
-- ring (tn_exit); the director projects each ring by its own depth (l2_view) so the inside visibly recedes. Rings nearer
-- than the near plane fade out (alpha), so no giant shape or hard edge crosses the screen. Rules and the roots obstacle
-- (l2_rules / OBST.roots) are not touched here.
local cfg = require "main.level2.level2_config"

local T = cfg.TUNNEL
local M = {}

local function clamp01(v) return v < 0 and 0 or (v > 1 and 1 or v) end
local function smooth(t) t = clamp01(t); return t * t * (3 - 2 * t) end
M.smooth = smooth

-- the rings between the gate (s_gate) and the exit (s_exit), m along the segment: { { s, img, exit } ... }, the last is the exit ring
function M.layout(s_gate, s_exit)
    local n = math.max(2, math.floor((s_exit - s_gate) / T.RING_STEP_M + 0.5))
    local step = (s_exit - s_gate) / n
    local rings = {}
    for i = 1, n do
        local last = i == n
        rings[i] = { s = s_gate + step * i, img = last and "tn_exit" or T.RING_IMGS[(i * 2) % #T.RING_IMGS + 1], exit = last }
    end
    return rings, step
end

-- 0 (cut) .. 1 (opaque): a ring this close to the camera fades out between RING_FADE_Z[1] and [2]
function M.alpha(z, gate)
    local f = gate and T.GATE_FADE_Z or T.RING_FADE_Z
    return smooth((z - f[1]) / (f[2] - f[1]))
end

-- the interior is less foggy than the open forest nearby; far away the fog takes over so nothing pops in at RING_FAR_Z
function M.fog(z, fog) return fog * (T.FOG_IN + (1 - T.FOG_IN) * smooth((z - T.FOG_RAMP_Z[1]) / (T.FOG_RAMP_Z[2] - T.FOG_RAMP_Z[1]))) end

-- the hero is inside while his s is between the gate and the exit of the tunnel of his segment
function M.inside(seg, s)
    local tn = seg and seg.tn
    return tn ~= nil and s >= tn.gate and s <= tn.exit
end

-- eased 0..1 camera envelope: rises in ENTER_S after the hero passes the gate, falls in EXIT_S after the exit
function M.step(e, inside, dt)
    local rate = dt / (inside and T.CAM.ENTER_S or T.CAM.EXIT_S)
    if inside then return math.min(1, e + rate) end
    return math.max(0, e - rate)
end

return M
