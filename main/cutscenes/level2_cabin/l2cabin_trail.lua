-- l2cabin_trail.lua: roadside cabin projection and finish entry sequence for Level 2.
-- Placed at the goal distance (L2.GOAL_M = 200 m) on the trail's right side.
local cfg = require "main.level2.level2_config"
local view = require "main.level2.l2_view"
local run_m = require "main.level2.l2_run"

local V = cfg.VIEW
local L2 = cfg.LEVEL2
local CH = L2.CHASER
local WP = require("main.cutscenes.level2_cabin.level2_cabin_config").WHIP

local M = {}

local cabin_go = nil
local cabin_sprite = nil
local cabin_smoke = nil
local entry = nil

local function ease_out(t) return 1 - (1 - t) ^ 3 end
local function ease_in(t) return t * t * t end

local function fog_at(z)
    local f = (z - V.FOG_NEAR) / (V.FOG_FAR - V.FOG_NEAR)
    if f <= 0 then return 0 end
    if f >= 1 then return 1 end
    return math.floor(f * 8 + 0.5) / 8
end

local function depth_order(z)
    return 0.5 - math.min(z, V.FAR) / V.FAR * 0.9
end

local function init_refs()
    if not cabin_go then
        cabin_go = msg.url("/cabin_trail")
        cabin_sprite = msg.url("/cabin_trail#sprite")
        cabin_smoke = msg.url("/cabin_trail#smoke")
        pcall(msg.post, cabin_go, "disable")
    end
end

-- The goal approach: at WHIP.SWING_AT_M the input is off and the runner camera swings right (ease-in, SWING_S) towards the
-- cabin while the speed lines build up (l2_fade.gui_script). At the peak it whip-pan cuts to the side-view scene
-- (level2_cabin_ext.gui_script), which keeps panning and settles, so it reads as one camera move: no black fade here.
function M.swing_at() return WP.SWING_AT_M or L2.GOAL_M end

function M.start_entry(director)
    init_refs()
    local run = director.run
    if not run or run.cabin_entry then return end
    run.cabin_entry = true
    run.hero.stumble_t = nil
    director.touch = nil
    director.snd.music_to = 0
    director.swing = nil
    entry = {
        t = 0,
        a0 = director.cam_ang,
        d0 = run.d,
        lat0 = run.lat,
        v0 = math.max(run.v or 10, 8),
        sent = false,
        shot = 0,
    }
    msg.post("controller:/loader#loader", "preload_level2_cabin")
    pcall(msg.post, "#l2_fade", "whip", { t = WP.SWING_S, alpha = WP.BLUR_ALPHA })
    pcall(sound.play, "#snd_turn", { gain = 0.5, speed = 1.3 })
end

function M.update(director, dt)
    init_refs()
    local run = director.run
    if not run then return end

    -- Reset entry if a new run was started
    if not run.cabin_entry and entry then
        entry = nil
        pcall(sprite.play_flipbook, cabin_sprite, "cabin_exterior")
    end

    -- 1. The swing towards the cabin (run.cabin_entry); the hero keeps running, drifting towards the porch
    if run.cabin_entry and entry then
        director.touch = nil
        entry.t = entry.t + dt
        local kr = entry.t / WP.SWING_S                 -- unclamped: if the cabin scene is still loading the camera keeps turning
        local k = math.min(1, kr)
        run.d = entry.d0 + entry.t * entry.v0 * (1 - 0.2 * k)
        if run.seg then run.s = run.d - run.seg.d_start end
        run.lat = entry.lat0 + (WP.STEER_LAT - entry.lat0) * ease_out(k)
        director.cam_ang = entry.a0 - WP.SWING_RAD * (ease_in(k) + 3 * math.max(0, kr - 1))
        director.ch.target = CH.STUMBLE_PX + 12
        director.ch.until_t = director.time + 1.0

        local tst = rawget(_G, "L2_TEST")
        if tst and tst.shots and entry.shot < 2 and k >= (entry.shot == 0 and 0.12 or 0.97) then   -- TMPTEST: screenshots at the swing start and peak
            entry.shot = entry.shot + 1
            pcall(html5.run, "window.__shot=" .. entry.shot .. ";Module.pauseMainLoop()")
        end

        if k >= 1 and not entry.sent then
            entry.sent = true
            msg.post("controller:/loader#loader", "show_level2_cabin")
        end
    end

    -- 2. Roadside Cabin Drawing (visible in the last ~50m before goal)
    local goal_d = L2.GOAL_M
    local d_to_cabin = goal_d - run.d
    if d_to_cabin > -15 and d_to_cabin < 65 and run.seg then
        local s_cabin = goal_d - run.seg.d_start
        local lat_cabin = 3.8
        local wx, wy = run_m.point(run.seg, s_cabin, lat_cabin)
        local cx, cz = view.to_cam(wx, wy)
        if cz > V.NEAR and cz < V.FAR then
            pcall(msg.post, cabin_go, "enable")
            local sx, sy, s = view.project(cx, 0, cz)
            local scale_k = s * 0.8
            local z_depth = depth_order(cz)
            go.set_position(vmath.vector3(math.floor(sx + 0.5), math.floor(sy + 0.5), z_depth), cabin_go)
            go.set_scale(vmath.vector3(scale_k, scale_k, 1), cabin_go)

            local fg = fog_at(cz)
            pcall(sprite.set_constant, cabin_sprite, "tint", vmath.vector4(1, 1, 1, fg))
            pcall(sprite.set_constant, cabin_smoke, "tint", vmath.vector4(1, 1, 1, fg))

            local smoke_frame = math.floor(director.time * 6) % 3
            pcall(sprite.play_flipbook, cabin_smoke, "cabin_smoke_" .. smoke_frame)
            return
        end
    end
    pcall(msg.post, cabin_go, "disable")
end

return M
