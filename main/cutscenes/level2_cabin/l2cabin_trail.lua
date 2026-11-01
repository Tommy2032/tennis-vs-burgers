-- l2cabin_trail.lua: the occluded roadside cabin, automatic clearing approach and cutscene handover for Level 2.
-- The cabin exists in the runner view only on the guaranteed final segment. Input stops at ENTRY_AT_M;
-- hero runs smoothly towards the cabin clearing until CUT_AT_M (a few meters short of the house),
-- where a whip transition hands over directly to the side-view cabin cutscene.
local cfg = require "main.level2.level2_config"
local view = require "main.level2.l2_view"
local run_m = require "main.level2.l2_run"

local V = cfg.VIEW
local L2 = cfg.LEVEL2
local F = L2.FINALE
local CH = L2.CHASER

local M = {}

local cabin_go = nil
local cabin_sprite = nil
local cabin_smoke = nil
local cabin_open = nil
local entry = nil

local function smooth(t)
    t = math.max(0, math.min(1, t))
    return t * t * (3 - 2 * t)
end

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

local function set_door(open)
    if cabin_open == open then return end
    cabin_open = open
    pcall(sprite.play_flipbook, cabin_sprite, open and "cabin_exterior_open" or "cabin_exterior")
end

function M.entry_at() return F.ENTRY_AT_M end

function M.start_entry(director)
    init_refs()
    local run = director.run
    if not run or run.state ~= "run" or run.cabin_entry then return end
    run.cabin_entry = true
    run.turn_req = nil
    run.hero.stumble_t = nil
    run.hero.jump_t, run.hero.y, run.hero.slide_t, run.hero.buffer = nil, 0, nil, nil
    run.chase.c = 0
    director.touch = nil
    director.swing = nil
    director.ch.target, director.ch.until_t = CH.HIDDEN_PX, nil
    director.ch.next_rand = director.time + 999
    director.snd.music_to = 0
    local d0 = run.d
    local cut_m = F.CUT_AT_M or 191
    local v0 = math.max(run.v or 10, 8)
    local len = math.max(1, cut_m - d0)
    entry = {
        t = 0,
        a0 = director.cam_ang,
        d0 = d0,
        lat0 = run.lat,
        v0 = v0,
        length = len,
        sent = false,
        whip_sent = false,
    }
    msg.post("controller:/loader#loader", "preload_level2_cabin")
    pcall(sound.play, "#snd_turn", { gain = 0.5, speed = 1.3 })
end

local function finish_entry(director)
    if not entry or entry.sent then return end
    entry.sent = true
    local run = director.run
    run.state, run.crash_t, run.v = "finish", 0, 0
    run.hero.jump_t, run.hero.y, run.hero.slide_t, run.hero.buffer = nil, 0, nil, nil
    director.touch = nil
    msg.post("controller:/loader#loader", "show_level2_cabin")
end

function M.update(director, dt)
    init_refs()
    local run = director.run
    if not run then return end

    if not run.cabin_entry and entry then
        entry = nil
        set_door(false)
    end

    local final_seg = run.seg and not run.seg.dead and run.seg.spec.d0 == F.TURN_AT_M
    if final_seg and not run.cabin_preload then
        run.cabin_preload = true
        msg.post("controller:/loader#loader", "preload_level2_cabin")
    end

    if run.cabin_entry and entry and not entry.sent then
        director.touch = nil
        entry.t = entry.t + dt
        local cut_m = F.CUT_AT_M or 191
        local u = math.min(1, entry.t * entry.v0 / entry.length)
        run.d = entry.d0 + entry.length * u
        run.s = run.d - run.seg.d_start
        local target_lat = F.APPROACH_LAT or 2.8
        run.lat = entry.lat0 + (target_lat - entry.lat0) * smooth(u)
        local cam_rad = F.ENTRY_CAMERA_RAD or 0.16
        director.cam_ang = entry.a0 - cam_rad * smooth(u)
        run.chase.c = 0
        director.ch.target, director.ch.until_t = CH.HIDDEN_PX, nil
        director.ch.next_rand = director.time + 999

        -- Trigger the whip transition slightly before reaching CUT_AT_M
        local whip_lead_m = 2.8
        if not entry.whip_sent and (run.d >= cut_m - whip_lead_m or u >= 0.75) then
            entry.whip_sent = true
            pcall(msg.post, "#l2_fade", "whip", { t = 0.35, alpha = 0.9 })
        end

        -- Cut to the side-view cutscene unconditionally a few meters short of the cabin
        if run.d >= cut_m or u >= 1 then
            run.d = cut_m
            run.s = run.d - run.seg.d_start
            finish_entry(director)
        end
    end

    -- A right-hand cabin on the final straight only. It is never drawn on the approach side of the blind corner.
    local d_to_cabin = L2.GOAL_M - run.d
    if final_seg and not director.swing and d_to_cabin > -15 and d_to_cabin < 65 then
        local s_cabin = L2.GOAL_M - run.seg.d_start
        local wx, wy = run_m.point(run.seg, s_cabin, F.HOUSE_LAT)
        local cx, cz = view.to_cam(wx, wy)
        if cz > V.NEAR and cz < V.FAR then
            pcall(msg.post, cabin_go, "enable")
            set_door(run.cabin_entry == true)
            local sx, sy, s = view.project(cx, 0, cz)
            local scale_k = s * 0.32
            go.set_position(vmath.vector3(math.floor(sx + 0.5), math.floor(sy + 0.5), depth_order(cz)), cabin_go)
            go.set_scale(vmath.vector3(scale_k, scale_k, 1), cabin_go)
            local fg = fog_at(cz)
            pcall(sprite.set_constant, cabin_sprite, "tint", vmath.vector4(1, 1, 1, fg))
            pcall(sprite.set_constant, cabin_smoke, "tint", vmath.vector4(1, 1, 1, fg))
            pcall(sprite.play_flipbook, cabin_smoke, "cabin_smoke_" .. (math.floor(director.time * 6) % 3))
            if director.lights then
                local dwx, dwy = run_m.point(run.seg, s_cabin, F.DOOR_LAT)
                director.lights[#director.lights + 1] = { x = dwx, y = dwy, z = cz, r = 7.5, i = -1.2 }
            end
            return
        end
    end
    pcall(msg.post, cabin_go, "disable")
end

return M
