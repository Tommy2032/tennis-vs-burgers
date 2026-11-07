-- l1_drive.lua: the last part of Level 1 - the player drives the red sedan to CAR.GOAL_M.
-- Part of main/level1/level1_director.script (functions take the director's `self`); numbers: CAR in level1_config.lua.
-- The rules (traffic, cruise, collisions, generator) are in main/level1/l1_traffic.lua - pure Lua, shared with the headless
-- test (node tools/level1_safe_sim.js drive). This file is the scene: input, objects, sounds, lights, camera of the road.
--
-- Top-down like the run: the sedan sits at CAR.SCREEN_Y, the road scrolls at the car's speed (the same ground scrollers as
-- stage 1 and the chase). Control: a FINGER LEADS THE CAR. While it is down the car follows its horizontal movement
-- (relative to where the touch began - no jump to the touch point), sideways speed capped, the body yawing into the move.
-- Released, the car settles to the centre of the nearest lane. PC: mouse button held, or the arrows / A / D. Three lanes:
-- oncoming (left), ours, and the right SHOULDER (slower, rough: shaky), where cars may be parked; the car goes no further.
-- The speed is automatic (adaptive cruise: it follows the nearest car ahead that overlaps the body sideways, i.e. both
-- lanes during a lane change).
--
-- Collisions: head-on with an oncoming car = defeat (game over, cause "car"); every other car is solid: from behind the sedan
-- is held at its bumper (speed lost, shake), sideways it is pushed off.
local visual = require "main.visual_config"
local cfg = require "main.level1.level1_config"
local art = require "main.level1.l1_finale_art"
local traffic = require "main.level1.l1_traffic"
local finish = require "main.level1.l1_finish"
local ending = require "main.level1.l1_ending"
local sfx = require "main.sfx"
local progression = require "main.progression"

local M = {}
local CC = cfg.CAR
local SA = art.sedan
local WEIGHT = "/weight_manager#weight_manager"
local FADE = "#l1_fade"
local VEHICLE_FACTORY = "#vehicle_factory"
local HIDDEN_Y = -4000
local BRAKE_TINT = vmath.vector4(1.0, 0.12, 0.08, 0)

local function v3(x, y, z) return vmath.vector3(x, y, z or 0) end
local function lerp(a, b, k) return a + (b - a) * k end
local function clamp01(k) return math.max(0, math.min(1, k)) end
local function ease_inout(k) k = clamp01(k) return -(math.cos(math.pi * k) - 1) * 0.5 end
M.generate_traffic = traffic.generate_traffic

-- ── traffic objects ─────────────────────────────────────────────────────────
local function on_spawn(self, c)
    local s = cfg.car_scale(c.anim)
    local id = factory.create(VEHICLE_FACTORY, v3(c.x, HIDDEN_Y, 0), nil, nil, v3(s, s, 1))
    local body = msg.url(nil, id, "body")
    pcall(sprite.play_flipbook, body, hash(c.anim))
    go.set(body, "tint", cfg.PROP_TINT)
    c.go = id
    local sz = cfg.ROAD_VEHICLES.SPRITE_SIZES[c.anim] or cfg.ROAD_VEHICLES.SPRITE_SIZES.sedan_normal
    if c.dir == 1 then
        -- brake lights: the two glows of l1_vehicle at the rear (red, additive); alpha follows c.brake
        c.lights = { msg.url(nil, id, "beacon_b"), msg.url(nil, id, "beacon_r") }
        for i, u in ipairs(c.lights) do
            go.set(u, "position", v3((i == 1 and -1 or 1) * sz.w * 0.3, -sz.h * 0.47, 0.04))
            go.set(u, "scale", v3(0.3, 0.3, 1))
            go.set(u, "tint", BRAKE_TINT)
        end
    else
        msg.post(msg.url(nil, id, "beacon_b"), "disable")
        msg.post(msg.url(nil, id, "beacon_r"), "disable")
        -- an oncoming car's headlights light the road BEAM_DY ahead of it: the player sees it coming before the car itself
        -- (a body-less l1_vehicle: its two beacon glows, stretched along the road, warm white)
        local beam = factory.create(VEHICLE_FACTORY, v3(c.x, HIDDEN_Y, 0), nil, nil, v3(CC.BEAM_SCALE[1], CC.BEAM_SCALE[2], 1))
        msg.post(msg.url(nil, beam, "body"), "disable")
        for _, n in ipairs({ "beacon_b", "beacon_r" }) do go.set(msg.url(nil, beam, n), "tint", CC.BEAM_TINT) end
        c.beam = beam
    end
end

local function on_remove(self, c)
    pcall(go.delete, c.go)
    if c.beam then pcall(go.delete, c.beam) end
end

-- ── DEBUG_SAFE_PATH: the corridor on the road (lane B green, the shoulder past each jam) ─────────────────────────────
local function debug_start(self)
    if not cfg.DEBUG_SAFE_PATH then return end
    local d = self.drive
    local goal = CC.GOAL_M * cfg.PX_PER_M
    local segs, from = {}, 0
    for _, z in ipairs(d.corridor.shoulder) do
        segs[#segs + 1] = { CC.LANES[2], from, z[1] }
        segs[#segs + 1] = { CC.LANES[3], z[1], z[2] }
        from = z[2]
    end
    segs[#segs + 1] = { CC.LANES[2], from, goal + 800 }
    d.dbg = {}
    for _, sg in ipairs(segs) do
        local len = sg[3] - sg[2]
        if len > 1 then
            local id = factory.create("#fx_factory", v3(sg[1], HIDDEN_Y, visual.Z_SHADOW + 0.02), nil, nil, v3(14 / 16, len / 16, 1))
            go.set(msg.url(nil, id, "sprite"), "tint", vmath.vector4(0.2, 1.0, 0.35, 0.4))
            d.dbg[#d.dbg + 1] = { id = id, x = sg[1], mid = (sg[2] + sg[3]) * 0.5, len = len }
        end
    end
end

local function debug_update(self)
    local d = self.drive
    if not d.dbg then return end
    for _, q in ipairs(d.dbg) do
        local y = d.y + (q.mid - d.p.s)
        if y > visual.VIEW_BOTTOM - q.len and y < visual.VIEW_TOP + q.len then go.set_position(v3(q.x, y, visual.Z_SHADOW + 0.02), q.id)
        else go.set_position(v3(q.x, HIDDEN_Y, 0), q.id) end
    end
end

-- ── lifecycle ───────────────────────────────────────────────────────────────
function M.enter(self)
    local seed = (CC.SEED or (self.seed or 1) + 1)
    local items, st, corridor = M.generate_traffic(seed, cfg)
    print(string.format("[level1] drive seed %d: %d cars (%d slow, %d jams, %d parked, %d oncoming), bypass zones free %s",
        seed, st.cars, st.slow, st.jam, st.parked, st.oncoming, tostring(st.bypass_ok)))
    local x0, y0 = self.sedan_x + self.sedan_off.x, self.sedan_y + self.sedan_off.y
    local d = {
        p = traffic.new_player(x0, 120), start_y = y0, y = y0, t = 0, end_t = nil, done = false, corridor = corridor,
        keys = { left = false, right = false }, touch = nil, bump_shake = 0, crash_t = 0, crash_dir = 1,
    }
    d.w = traffic.new_world(items, { on_spawn = function(c) on_spawn(self, c) end, on_remove = function(c) on_remove(self, c) end })
    self.drive = d
    self.drive_done = false
    msg.post(".", "acquire_input_focus")
    finish.lights(self, 1.0, 0.45, 0.85)
    msg.post(WEIGHT, "set_distance", { distance = 0, total = CC.GOAL_M })
    debug_start(self)
end

-- ── input ───────────────────────────────────────────────────────────────────
function M.on_input(self, action_id, action)
    local d = self.drive
    if not d then return end
    if action_id == hash("touch") then
        if action.pressed then
            d.touch = { x0 = action.x, car0 = d.p.x }
        elseif action.released then
            d.touch = nil
        elseif d.touch and action.x then
            d.touch.x = action.x
        end
        if action.pressed then d.touch.x = action.x end
    elseif action_id == nil and d.touch and action.x then
        d.touch.x = action.x                            -- the mouse moves with the button held
    elseif action_id == hash("skin_left") or action_id == hash("car_left") then
        if action.pressed then d.keys.left = true elseif action.released then d.keys.left = false end
    elseif action_id == hash("skin_right") or action_id == hash("car_right") then
        if action.pressed then d.keys.right = true elseif action.released then d.keys.right = false end
    end
end

-- the wanted x of the finger, or nil while there is none
local function finger_x(d, dt)
    local p = d.p
    if d.touch and d.touch.x then
        return d.touch.car0 + visual.screen_dx_to_world(d.touch.x - d.touch.x0) * CC.FINGER_GAIN
    end
    local dir = (d.keys.right and 1 or 0) - (d.keys.left and 1 or 0)
    if dir ~= 0 then
        d.key_x = (d.key_x or p.x) + dir * CC.KEY_SPEED * dt
        return d.key_x
    end
    d.key_x = nil
    return nil
end

-- ── events ──────────────────────────────────────────────────────────────────
local function crash(self, c)
    local d = self.drive
    local p = d.p
    d.crash_t = 0
    d.crash_dir = (c.x < p.x) and 1 or -1
    sfx.play("l1_wrench_hit", { gain = 1.0, speed = 0.6 })
    sfx.play("l1_door_slam", { gain = 1.0 })
    sfx.release("l1_engine_loop", "drive")
    d.bump_shake = CC.SHAKE_PX * 2
    pcall(msg.post, "/hud#game_gui", "deactivate_powerup")
    timer.delay(1.3, false, function()
        pcall(msg.post, "/game_manager#game_manager", "show_game_over", { cause = "car" })
    end)
end

-- the goal: controls off, no new traffic (the cars already on the road drive on), the ending cutscene (l1_ending.lua)
local function finish_level(self)
    local d = self.drive
    d.done = true
    d.p.done = true
    msg.post(WEIGHT, "set_distance", { distance = CC.GOAL_M, total = CC.GOAL_M })
    ending.start(self)
end

local function complete_level(self)
    local d = self.drive
    d.end_t = 0
    msg.post(FADE, "fade", { alpha = 1, t = cfg.ENDING.FADE })
    -- The hero runs into the forest and the screen goes black: the story goes on with Level 2 (the night forest runner,
    -- main/level2/), its own proxy, which fades in from black. The Story (= Level 1) counts as the tutorial: Free Play opens here.
    progression.set_tutorial_done()
    progression.advance_story_checkpoint("level2_forest")
    timer.delay(cfg.ENDING.FADE + CC.END_DELAY, false, function()
        sfx.release("l1_engine_loop", "drive")
        local ok = pcall(function() msg.post("controller:/loader#loader", "show_level2") end)
        if not ok then pcall(function() msg.post("main:/loader", "show_level2") end) end
    end)
end

function M.place_traffic(self)
    local d = self.drive
    local p = d.p
    for _, c in ipairs(d.w.cars) do
        local y = d.y + (c.rs - p.s)
        if c.go then
            go.set_position(v3(c.x, y, visual.z_for(y - c.hh)), c.go)
            if c.lights then
                BRAKE_TINT.w = c.brake and 0.9 or 0
                for _, u in ipairs(c.lights) do go.set(u, "tint", BRAKE_TINT) end
            end
        end
        if c.beam then go.set_position(v3(c.x, y - c.hh - CC.BEAM_DY * 0.55, visual.Z_SHADOW + 0.01), c.beam) end
    end
end

function M.tick(self, k, dt)
    local d = self.drive
    local p, w = d.p, d.w
    local raw = self.raw_dt or dt
    local step = math.min(raw, 1 / 20)            -- a hitch must not make the rules jump
    d.t = d.t + raw

    -- ── the ending cutscene (after the goal): the traffic on the road drives on, nothing new appears, no rules ──
    if d.ending then
        traffic.step_traffic(w, step, p)
        if ending.tick(self, raw) and not d.end_t then complete_level(self) end
        M.place_traffic(self)
        ending.forest_tick(self)
        if d.end_t then
            d.end_t = d.end_t + raw
            if d.end_t > cfg.ENDING.FADE + CC.END_DELAY then self.drive_done = true end
        end
        return
    end

    -- ── the rules ──
    traffic.spawn_due(w, p)
    traffic.step_traffic(w, step, p)
    local ev = traffic.step_player(w, p, step, (not d.done and not p.crashed) and { finger_x = finger_x(d, step) } or nil)
    if ev.crash then crash(self, ev.crash) end
    if ev.bump then
        d.bump_shake = CC.BUMP_SHAKE_PX
        sfx.play("l1_door_slam", { gain = 0.7 })
    elseif ev.side then
        d.bump_shake = CC.BUMP_SHAKE_PX * 0.6
        sfx.play("l1_door_slam", { gain = 0.45 })
    end

    -- ── the sedan ──
    self.set_scroll(self, p.v)
    if p.crashed then
        d.crash_t = d.crash_t + raw
        self.sedan_rot = self.sedan_rot + d.crash_dir * 260 * raw * math.max(0, 1 - d.crash_t / 0.8)
    else
        self.sedan_rot = p.tilt
    end
    -- the car glides from where it stood to its place on the screen while it speeds up
    d.y = lerp(d.start_y, CC.SCREEN_Y, ease_inout(d.t / 1.6))
    self.sedan_x, self.sedan_y = p.x, d.y
    self.sedan_off.x, self.sedan_off.y = 0, 0
    d.bump_shake = math.max(0, d.bump_shake - 10 * raw)
    self.sedan_shake = math.max(d.bump_shake, p.shake)
    finish.place_sedan(self)
    finish.lights(self, 1.0, p.braking and 1.0 or 0.45, 0.85)
    if not p.crashed and not d.done then
        sfx.loop("l1_engine_loop", "drive", 0.35 + 0.4 * p.v / CC.CRUISE)
        if p.shoulder_k > 0.35 and p.v > 80 then
            d.crunch_t = (d.crunch_t or 0) + raw
            if d.crunch_t > 0.28 then
                d.crunch_t = 0
                sfx.play("l1_shoulder_crunch", { gain = 0.35 * p.shoulder_k, jitter = 0.08 })
            end
        else
            d.crunch_t = 0
        end
    end

    M.place_traffic(self)
    ending.forest_tick(self)
    debug_update(self)

    -- ── the burgers (thrown aside at the getaway) stay on the road and fall behind ──
    for bi = 1, 4 do
        local b = self.blist[bi]
        if b.y > HIDDEN_Y + 1 then
            local ny = b.y - p.v * raw
            if ny < visual.VIEW_BOTTOM - 200 then ny = HIDDEN_Y end
            self.set_burger(self, bi, b.x, ny)
        end
    end
    self.send_burgers(self)

    -- ── distance / goal ──
    local m = p.s / cfg.PX_PER_M
    if m >= 360 then
        for _, c in ipairs(w.cars) do
            if c.dir == 1 and c.rs > p.s then
                c.v_wish = CC.CRUISE * 1.5
            end
        end
    end
    if not d.done then msg.post(WEIGHT, "set_distance", { distance = math.min(m, CC.GOAL_M), total = CC.GOAL_M }) end
    if not d.done and not p.crashed and m >= CC.GOAL_M then finish_level(self) end
end

function M.leave(self)
    msg.post(".", "release_input_focus")
    local d = self.drive
    ending.cleanup(self)
    if d and d.dbg then for _, q in ipairs(d.dbg) do pcall(go.delete, q.id) end end
end

return M
