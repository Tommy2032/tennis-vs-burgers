-- l1_drive.lua: the last part of Level 1 - the player drives the red sedan to CAR.GOAL_M.
-- Part of main/level1/level1_director.script (functions take the director's `self`); numbers: CAR in level1_config.lua.
--
-- Top-down like the run: the car sits at CAR.SCREEN_Y, the road scrolls at the car's speed (the same ground scrollers as
-- stage 1 and the chase; lanes from level1_config LANES). Control is ONLY a swipe left / right (keys: arrows, A / D):
-- one lane per swipe, eased over LANE_TIME with the body yawing into the move; a swipe during a lane change is buffered
-- (one). The speed is automatic: the car speeds up to CRUISE; a slower car ahead in our lane makes it brake smoothly and
-- keep MIN_GAP + speed * HEADWAY behind it (adaptive cruise, brake lights while braking); once the lane is free it speeds
-- up again. Oncoming cars use the left lane.
--
-- Collisions (checked here, boxes ~ the opaque art): head-on with an oncoming car = defeat (game over, cause "car" - the
-- usual run-over screen of the game); rear-ending a slower car only costs speed (BUMP_KEEP) and a shake - the adaptive
-- cruise makes it rare (only when cutting back in too close).
--
-- Traffic: main/level1/l1_traffic.lua lays it out in chunks of CHUNK_M (pure Lua, deterministic per seed) and verifies it
-- with a simulated "ideal driver"; a failing chunk is re-rolled. Staying in our lane is always safe. Every oncoming car
-- carries a headlight glow BEAM_DY ahead of it, so it is seen early enough to swipe back (checked there too).
local visual = require "main.visual_config"
local cfg = require "main.level1.level1_config"
local art = require "main.level1.l1_finale_art"
local traffic = require "main.level1.l1_traffic"
local finish = require "main.level1.l1_finish"
local sfx = require "main.sfx"

local M = {}
local CC = cfg.CAR
local SA = art.sedan
local WEIGHT = "/weight_manager#weight_manager"
local FADE = "#l1_fade"
local VEHICLE_FACTORY = "#vehicle_factory"
local HIDDEN_Y = -4000

local function v3(x, y, z) return vmath.vector3(x, y, z or 0) end
local function lerp(a, b, k) return a + (b - a) * k end
local function clamp01(k) return math.max(0, math.min(1, k)) end
local function ease_inout(k) k = clamp01(k) return -(math.cos(math.pi * k) - 1) * 0.5 end
local car_half = traffic.car_half
M.generate_traffic = traffic.generate_traffic

-- ═════════════════════════════════════════ RUNTIME ═════════════════════════════════════════

local function lane_x(i) return CC.LANES[i] end

function M.enter(self)
    local seed = (CC.SEED or (self.seed or 1) + 1)
    local st
    self.traffic_items, st = M.generate_traffic(seed, cfg)
    print(string.format("[level1] drive: %d cars (%d slower, %d oncoming), ideal driver %.1f s, %d overtakes, passable %s",
        st.cars, st.slow, st.oncoming, st.ideal_time, st.overtakes, tostring(st.passable)))
    local d = {
        s = 0, v = 120, lane = CC.START_LANE, x = self.sedan_x + self.sedan_off.x, y = self.sedan_y + self.sedan_off.y,
        cars = {}, next_i = 1, tilt = 0, crashed = false, done = false, end_t = nil, bump = 0,
        start_x = self.sedan_x + self.sedan_off.x, start_y = self.sedan_y + self.sedan_off.y, t = 0,
    }
    d.change = { from = d.start_x, to = lane_x(d.lane), t = 0, len = CC.PULL_OUT, dir = 1 }
    self.drive = d
    self.drive_done = false
    msg.post(".", "acquire_input_focus")
    finish.lights(self, 1.0, 0.45, 0.85)
    msg.post(WEIGHT, "set_distance", { distance = 0, total = CC.GOAL_M })
end

local function start_change(d, dir)
    local to = d.lane + dir
    if to < 1 or to > #CC.LANES then return false end
    d.change = { from = d.x, to = lane_x(to), t = 0, len = CC.LANE_TIME, dir = dir }
    d.lane = to
    return true
end

local function swipe(self, dir)
    local d = self.drive
    if not d or d.crashed or d.done then return end
    if d.change then d.buffered = dir return end
    start_change(d, dir)
end

function M.on_input(self, action_id, action)
    local d = self.drive
    if not d then return end
    if action_id == hash("touch") then
        if action.pressed then
            d.touch = { x = action.x, t = 0, fired = false }
        elseif action.released then
            d.touch = nil
        elseif d.touch and not d.touch.fired then
            local dx = action.x - d.touch.x
            if math.abs(dx) >= CC.SWIPE_PX and d.touch.t <= CC.SWIPE_TIME then
                d.touch.fired = true
                swipe(self, dx < 0 and -1 or 1)
            end
        end
    elseif action.pressed and (action_id == hash("skin_left") or action_id == hash("car_left")) then
        swipe(self, -1)
    elseif action.pressed and (action_id == hash("skin_right") or action_id == hash("car_right")) then
        swipe(self, 1)
    end
end

local function spawn_car(self, it, rs)
    local d = self.drive
    local x = it.kind == "slow" and lane_x(2) or lane_x(1)
    local s = cfg.car_scale(it.anim)
    local id = factory.create(VEHICLE_FACTORY, v3(x, HIDDEN_Y, 0), nil, nil, v3(s, s, 1))
    local body = msg.url(nil, id, "body")
    pcall(sprite.play_flipbook, body, hash(it.anim))
    go.set(body, "tint", cfg.PROP_TINT)
    msg.post(msg.url(nil, id, "beacon_b"), "disable")
    msg.post(msg.url(nil, id, "beacon_r"), "disable")
    local half_h, half_w = car_half(it.anim)
    -- an oncoming car's headlights light the road BEAM_DY ahead of it: the player sees it coming before the car itself
    -- (a body-less l1_vehicle: its two beacon glows, stretched along the road, warm white)
    local beam
    if it.kind == "oncoming" then
        beam = factory.create(VEHICLE_FACTORY, v3(x, HIDDEN_Y, 0), nil, nil, v3(CC.BEAM_SCALE[1], CC.BEAM_SCALE[2], 1))
        msg.post(msg.url(nil, beam, "body"), "disable")
        for _, n in ipairs({ "beacon_b", "beacon_r" }) do go.set(msg.url(nil, beam, n), "tint", CC.BEAM_TINT) end
    end
    d.cars[#d.cars + 1] = { id = id, beam = beam, kind = it.kind, x = x, rs = rs, v = it.speed, half_h = half_h, half_w = half_w }
end

local function crash(self, c)
    local d = self.drive
    d.crashed = true
    d.crash_t = 0
    d.crash_dir = (c.x < d.x) and 1 or -1
    sfx.play("l1_wrench_hit", { gain = 1.0, speed = 0.6 })
    sfx.play("l1_door_slam", { gain = 1.0 })
    sfx.release("l1_engine_loop", "drive")
    self.sedan_shake = CC.SHAKE_PX * 2
    pcall(msg.post, "/hud#game_gui", "deactivate_powerup")
    timer.delay(1.3, false, function()
        pcall(msg.post, "/game_manager#game_manager", "show_game_over", { cause = "car" })
    end)
end

local function finish_level(self)
    local d = self.drive
    d.done = true
    d.end_t = 0
    msg.post(FADE, "fade", { alpha = 1, t = CC.FADE_OUT })
    -- TODO(level1_end): what follows Level 1 (cutscene 3 / Level 2). For now: the game's win screen with
    -- "Level 1 complete" and the distance of the whole level (run + drive); its buttons replay Level 1 / go to the menu.
    timer.delay(CC.FADE_OUT + CC.END_DELAY, false, function()
        sfx.release("l1_engine_loop", "drive")
        pcall(msg.post, "/game_over#game_over", "show_level_complete", {
            final_distance = cfg.LEVEL.GOAL_M + CC.GOAL_M, title_key = "l1_complete_title" })
    end)
end

function M.tick(self, k, dt)
    local d = self.drive
    local raw = self.raw_dt or dt
    d.t = d.t + raw
    if d.touch then d.touch.t = d.touch.t + raw end

    -- ── speed: adaptive cruise ──
    if d.crashed then
        d.crash_t = d.crash_t + raw
        d.v = math.max(0, d.v - CC.BRAKE_MAX * 1.5 * raw)
        self.sedan_rot = self.sedan_rot + d.crash_dir * 260 * raw * math.max(0, 1 - d.crash_t / 0.8)
    else
        local vt = CC.CRUISE
        local lead, gap
        for _, c in ipairs(d.cars) do
            -- a car ahead in the lane we are in or moving into
            if c.kind == "slow" and c.rs > d.s and math.abs(c.x - d.x) < c.half_w + SA.half_w * self.sedan_s then
                local g = c.rs - d.s - c.half_h - SA.front * self.sedan_s
                if not gap or g < gap then lead, gap = c, g end
            end
        end
        if d.done then vt = CC.CRUISE end
        local want = lead and (CC.MIN_GAP + d.v * CC.HEADWAY)
        if lead and gap < want + 220 then vt = math.max(0, math.min(CC.CRUISE, lead.v + (gap - want) * 1.5)) end
        local prev = d.v
        if d.v < vt then
            d.v = math.min(vt, d.v + CC.ACCEL * raw)
        else
            local hard = lead and gap < CC.MIN_GAP
            d.v = math.max(vt, d.v - (hard and CC.BRAKE_MAX or CC.BRAKE) * raw)
        end
        d.braking = (prev - d.v) / math.max(raw, 1e-4) > CC.BRAKE_LIGHT_DECEL
    end
    d.s = d.s + d.v * raw
    self.set_scroll(self, d.v)

    -- ── lane changes (pull-out from the shoulder is the first one) ──
    if d.change then
        local ch = d.change
        ch.t = ch.t + raw
        local u = clamp01(ch.t / ch.len)
        d.x = lerp(ch.from, ch.to, ease_inout(u))
        if not d.crashed then self.sedan_rot = -ch.dir * CC.TILT_DEG * math.sin(math.pi * u) end
        if u >= 1 then
            d.change = nil
            if d.buffered then
                local b = d.buffered
                d.buffered = nil
                start_change(d, b)
            end
        end
    elseif not d.crashed then
        self.sedan_rot = self.sedan_rot * math.max(0, 1 - 10 * raw)
    end
    -- the car glides from where it stood to its place on the screen while it speeds up
    d.y = lerp(d.start_y, CC.SCREEN_Y, ease_inout(d.t / 1.6))
    self.sedan_x, self.sedan_y = d.x, d.y
    self.sedan_off.x, self.sedan_off.y = 0, 0
    self.sedan_shake = math.max(0, self.sedan_shake - 10 * raw)
    finish.place_sedan(self)
    finish.lights(self, 1.0, d.braking and 1.0 or 0.45, 0.85)
    if not d.crashed and not d.done then sfx.loop("l1_engine_loop", "drive", 0.35 + 0.4 * d.v / CC.CRUISE) end

    -- ── traffic: appear SPAWN_AHEAD above us, move, collide, go ──
    local items = self.traffic_items
    while items[d.next_i] and d.s >= items[d.next_i].at do
        local it = items[d.next_i]
        local rs = d.s + CC.SPAWN_AHEAD
        for _, c in ipairs(d.cars) do                       -- never on top of a car of the same lane
            if c.kind == it.kind and math.abs(c.rs - rs) < CC.MIN_CAR_GAP then rs = c.rs + CC.MIN_CAR_GAP end
        end
        spawn_car(self, it, rs)
        d.next_i = d.next_i + 1
    end
    local our_h, our_w = SA.front * self.sedan_s * 0.92, SA.half_w * self.sedan_s * 0.9
    local i = 1
    while i <= #d.cars do
        local c = d.cars[i]
        c.rs = c.rs + (c.kind == "slow" and c.v or -c.v) * raw
        local y = d.y + (c.rs - d.s)
        if y < visual.VIEW_BOTTOM - CC.DESPAWN_BEHIND or y > visual.VIEW_TOP + CC.SPAWN_AHEAD + 400 then
            pcall(go.delete, c.id)
            if c.beam then pcall(go.delete, c.beam) end
            table.remove(d.cars, i)
        else
            go.set_position(v3(c.x, y, visual.z_for(y - c.half_h)), c.id)
            if c.beam then go.set_position(v3(c.x, y - c.half_h - CC.BEAM_DY * 0.55, visual.Z_SHADOW + 0.01), c.beam) end
            if not d.crashed and not d.done and math.abs(c.x - d.x) < c.half_w + our_w and math.abs(c.rs - d.s) < c.half_h + our_h then
                if c.kind == "oncoming" then
                    crash(self, c)
                elseif d.bump <= 0 then
                    d.v = math.min(d.v, c.v * CC.BUMP_KEEP)    -- rear-ended a slower car: speed lost, no defeat
                    c.rs = c.rs + 24
                    d.bump = 0.6
                    self.sedan_shake = CC.SHAKE_PX
                    sfx.play("l1_door_slam", { gain = 0.7 })
                end
            end
            i = i + 1
        end
    end
    d.bump = math.max(0, d.bump - raw)

    -- ── the burgers (thrown aside at the getaway) stay on the road and fall behind ──
    for bi = 1, 4 do
        local b = self.blist[bi]
        if b.y > HIDDEN_Y + 1 then
            local ny = b.y - d.v * raw
            if ny < visual.VIEW_BOTTOM - 200 then ny = HIDDEN_Y end
            self.set_burger(self, bi, b.x, ny)
        end
    end
    self.send_burgers(self)

    -- ── distance / goal ──
    local m = d.s / cfg.PX_PER_M
    if not d.done then msg.post(WEIGHT, "set_distance", { distance = math.min(m, CC.GOAL_M), total = CC.GOAL_M }) end
    if not d.done and not d.crashed and m >= CC.GOAL_M then finish_level(self) end
    if d.done then
        d.end_t = d.end_t + raw
        if d.end_t > CC.FADE_OUT + CC.END_DELAY then self.drive_done = true end
    end
end

function M.leave(self)
    msg.post(".", "release_input_focus")
end

return M
