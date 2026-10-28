-- l2cabin_trail.lua: roadside cabin projection and finish entry sequence for Level 2.
-- Placed at the goal distance (L2.GOAL_M = 200 m) on the trail's right side.
local cfg = require "main.level2.level2_config"
local view = require "main.level2.l2_view"
local run_m = require "main.level2.l2_run"

local V = cfg.VIEW
local L2 = cfg.LEVEL2
local CH = L2.CHASER

local M = {}

local cabin_go = nil
local cabin_sprite = nil
local cabin_smoke = nil
local entry = nil

local function ease_out(t) return 1 - (1 - t) ^ 3 end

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

function M.start_entry(director)
    init_refs()
    local run = director.run
    if not run or run.cabin_entry then return end
    run.cabin_entry = true
    run.hero.stumble_t = nil
    director.touch = nil
    director.snd.music_to = 0
    entry = {
        t = 0,
        dur = 2.4,
        d0 = run.d,
        lat0 = run.lat,
        v0 = math.max(run.v or 10, 8),
        opened = false,
        entered = false,
        faded = false,
    }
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

    -- 1. Hero Cabin Entry Sequence (run.cabin_entry)
    if run.cabin_entry and entry then
        director.touch = nil
        entry.t = entry.t + dt
        local k = math.min(1, entry.t / entry.dur)
        local fwd_v = entry.v0 * (1 - 0.35 * k)
        run.d = entry.d0 + entry.t * fwd_v
        if run.seg then run.s = run.d - run.seg.d_start end

        -- Turn off path to the cabin porch (lat from lat0 -> 3.8)
        local steer_k = math.min(1, k / 0.7)
        run.lat = entry.lat0 + (3.8 - entry.lat0) * ease_out(steer_k)

        -- Hero climbs porch steps
        if k >= 0.45 and k <= 0.85 then
            local step_k = math.min(1, (k - 0.45) / 0.35)
            run.hero.y = step_k * 0.42
        end

        -- Cabin door swings open
        if k >= 0.32 and not entry.opened then
            entry.opened = true
            pcall(sprite.play_flipbook, cabin_sprite, "cabin_exterior_open")
        end

        -- Burger peeks at bottom of screen
        director.ch.target = CH.STUMBLE_PX + 12
        director.ch.until_t = director.time + 1.0

        -- Tom dashes in: hide hero
        if k >= 0.82 and not entry.entered then
            entry.entered = true
            director.hero_bb.on = false
            pcall(msg.post, director.hero_bb, "disable")
            pcall(msg.post, director.hero_sh, "disable")
        end

        -- Fade to black begins
        if k >= 0.65 and not entry.faded then
            entry.faded = true
            pcall(msg.post, "#l2_fade", "fade_out", { t = 0.75 })
        end

        -- Complete: switch to the cutscene in the forester's cabin
        if k >= 1.0 then
            run.cabin_entry = nil
            entry = nil
            pcall(msg.post, cabin_go, "disable")
            msg.post("controller:/loader#loader", "show_level2_cabin")
            return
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

            local smoke_frame = math.floor(director.time * 6) % 4
            pcall(sprite.play_flipbook, cabin_smoke, "cabin_smoke_" .. smoke_frame)
            return
        end
    end
    pcall(msg.post, cabin_go, "disable")
end

return M
