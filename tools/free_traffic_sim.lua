-- tools/free_traffic_sim.lua: worker body of `node tools/free_traffic_sim.js` (see that file). Sets RESULT (JSON).
-- Runs the REAL spawner of Free Play (main/free_traffic.lua: spawn chance, speeds, warning cap, spacing, stagger, bursts)
-- headless over FIRST .. FIRST+COUNT-1 seeds, 300 m each (3.5 m/s), together with the surroundings that matter for fairness:
-- the waves (manholes with pizza on the sidewalk), the parked cars in the parking lane, the scroll speed.
-- NOT modelled: crates, donuts, burgers, the fries boat (they are not about cars).
--
-- Bots (all of them see the world through a 0.9 s reaction delay: a car is "known" REACTION_S after it was spawned, the
-- beam is on screen from the moment of the spawn; they move one lane at a time with the real controller of player.script):
--   road    sits on a road lane (4 / 5) and leaves it only when a car is about to come: the careful bot, must survive ~100%
--   random  wanders to a random lane every 2.5 s (the lane next to it, one at a time), still dodges what it knows
--   beach   never leaves the beach (sanity: 100%, a death here would be a bug of the sim)
-- It also measures: the visible warning of every car (beam tip on screen -> nose at the player's hitbox, and the body only),
-- cars on screen, overlaps of cars of one lane (hitboxes), and counts the cars per 300 m against the OLD spawner (legacy).
local FT = require "main.free_traffic"
local CFG = FT.CFG
for k, v in pairs(CFG_OVERRIDE or {}) do CFG[k] = v end

local DT = 1 / 30
local RUN_M, RUN_SPEED = RUN_M_ARG or 600, 3.5
local TU = require("main.game_mode").tuning()                 -- Free Play tuning: RAMP, BLOCK, CONVOY
for k, v in pairs(TU_OVERRIDE or {}) do TU[k] = v end
local T_END = RUN_M / RUN_SPEED
local TRAFFIC_DELAY = 6.0
local g = FT.geometry()
local PS, CS = visual.PLAYER_SCALE, visual.CAR_SCALE
local P_HW, P_HH = 37 * PS, 74 * PS
local P_CY = g.player_y - 25 * PS                      -- centre of the player's hitbox
local WALK_HALF_W = visual.SIZE.player.w * 0.5
local PARKING_WALL_X = lanes.zones[lanes.PARKING].x_min - WALK_HALF_W

local function new_rng(seed)
    local s = (seed * 7919 + 12345) % 2147483647
    if s == 0 then s = 1 end
    s = s + 0.0
    local function r() s = (s * 48271.0) % 2147483647.0; return s / 2147483647.0 end
    for _ = 1, 8 do r() end
    return r
end

local function scroll_at(t) return 180.0 * (1 + 0.5 * math.min(RUN_SPEED * t / 250, 1)) end

-- в”Ђв”Ђ the player's lateral controller (player.script, fed with the lane centre as the swipe target) в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
local ACCEL, DECEL, MAX_RUN = 9000.0, 14000.0, 1500.0
local function ctl_step(bot, dt, ratio)
    local move_speed = 0.32 + ratio * 0.23
    local to_target = bot.target_x - bot.px
    local desired = to_target * move_speed * 60.0
    if desired > MAX_RUN then desired = MAX_RUN elseif desired < -MAX_RUN then desired = -MAX_RUN end
    local speeding_up = (desired * bot.vx > 0) and (math.abs(desired) > math.abs(bot.vx))
    local max_dv = (speeding_up and ACCEL or DECEL) * dt
    local dv = desired - bot.vx
    if dv > max_dv then dv = max_dv elseif dv < -max_dv then dv = -max_dv end
    bot.vx = bot.vx + dv
    bot.px = bot.px + bot.vx * dt
    if (bot.vx > 0 and bot.px > bot.target_x) or (bot.vx < 0 and bot.px < bot.target_x)
        or (math.abs(to_target) < 0.3 and math.abs(bot.vx) < 20.0) then
        bot.px, bot.vx = bot.target_x, 0.0
    end
end

-- time to cross a distance d from rest (px), measured on the controller itself
local TRAVEL = {}
do
    local b = { px = 0, vx = 0, target_x = 400 }
    local t, k = 0, 0
    while b.px < 399 and t < 3 do
        ctl_step(b, 1 / 240, 0.0)
        t = t + 1 / 240
        while k < 400 and b.px >= k do TRAVEL[k] = t; k = k + 1 end
    end
end
local function travel_time(d)
    if d <= 0 then return 0 end
    return TRAVEL[math.min(399, math.floor(d))] or 3
end

local HIT_HALF = 41 * CS + P_HW                         -- |dx| below this = inside a car's lane hit zone (approx.)
local LANEZ = { lanes.BEACH, lanes.SIDEWALK, lanes.ONCOMING, lanes.SAME_DIR, lanes.PARKING }
local function lane_x(z) return lanes.center(z) end

-- в”Ђв”Ђ the old spawner, only to count its cars per run (pressure comparison) в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
local function legacy_count(seed, wave_at)
    local rng = new_rng(seed + 100000)
    local TYPES = { { 0.6, 25 }, { 1.0, 50 }, { 1.5, 25 }, { 1.0, 25 }, { 1.0, 25 }, { 1.15, 25 }, { 0.7, 12 } }
    local total = 0
    for _, t in ipairs(TYPES) do total = total + t[2] end
    local function mult()
        local r = rng() * total
        for _, t in ipairs(TYPES) do r = r - t[2]; if r <= 0 then return t[1] end end
        return 1
    end
    local lanes_s = { [4] = { last_t = -2.0, last_speed = 600, cd = 0 }, [5] = { last_t = -5.0, last_speed = 450, cd = 0 } }
    local ROAD = visual.ROAD_LENGTH
    local MIN_SAFE = visual.CAR_MIN_GAP
    local n, bursts = 0, {}
    local function try(zone, now, wave)
        local lane, other = lanes_s[zone], lanes_s[zone == 4 and 5 or 4]
        if now - other.last_t < 1.0 then return false end
        local gap0 = lane.last_speed * (now - lane.last_t)
        if gap0 < MIN_SAFE then return false end
        local base = zone == 4 and math.min(520 + wave * 8, 1100) or math.min(380 + wave * 6, 850)
        local speed = base * mult() * (1 + (rng() * 2 - 1) * 0.10)
        local denom = ROAD + MIN_SAFE - gap0
        if denom > 0 then speed = math.min(speed, lane.last_speed * ROAD / denom) end
        lane.last_t, lane.last_speed = now, speed
        n = n + 1
        return true
    end
    local now = 0
    while now < T_END do
        now = now + 0.25
        for i = #bursts, 1, -1 do
            local b = bursts[i]
            if now >= b.t then
                try(b.zone, now, wave_at(now))
                b.left = b.left - 1
                b.t = now + 0.8 + rng() * 0.8
                if b.left <= 0 then lanes_s[b.zone].cd = now + 5.0; table.remove(bursts, i) end
            end
        end
        if now >= TRAFFIC_DELAY then
            local dens = FT.density(1.0, now)
            for _, zone in ipairs({ 4, 5 }) do
                local lane = lanes_s[zone]
                local bursting = false
                for _, b in ipairs(bursts) do if b.zone == zone then bursting = true end end
                if not bursting and now >= lane.cd then
                    local x = ((now - lane.last_t) * dens - 2.5) / 6.0
                    local chance = x > 0 and math.min(x ^ 2, 1) or 0
                    if rng() < chance and try(zone, now, wave_at(now)) and rng() < 0.12 then
                        bursts[#bursts + 1] = { zone = zone, left = 1 + math.floor(rng() * 2), t = now + 0.8 + rng() * 0.8 }
                    end
                end
            end
        end
    end
    return n
end

-- в”Ђв”Ђ one seed в”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђв”Ђ
local function run_seed(seed)
    local rng = new_rng(seed)
    local st = FT.new_state()
    local cars, parked, manholes = {}, {}, {}
    local pcars = {}
    local res = { seed = seed, cars = 0, min_warn_beam = math.huge, min_warn_body = math.huge, max_screen = 0, max_alive = 0,
                  overlaps = 0, min_gap = math.huge, lane_cars = { 0, 0 }, rejected = 0 }

    -- waves: the first after 0.6 s, then spawn_interval (2.4, x0.98 per wave, min 1.3); manhole every wave
    local wave, interval, fall, next_wave = 0, 2.4, 180.0, 0.6
    local wave_times = {}
    local function wave_at(t)
        local w = 0
        for _, wt in ipairs(wave_times) do if wt <= t then w = w + 1 else break end end
        return w
    end
    -- the wave schedule does not depend on anything else: precompute it for legacy_count
    do
        local nw, iv = 0.6, 2.4
        while nw < T_END + 5 do
            wave_times[#wave_times + 1] = nw
            iv = math.max(1.3, iv * 0.98)
            nw = nw + iv
        end
    end

    local bots = {}
    local start_zone = (seed % 2 == 0) and lanes.ONCOMING or lanes.SAME_DIR
    for _, name in ipairs({ "road", "random", "beach" }) do
        local z = name == "beach" and lanes.BEACH or start_zone
        bots[#bots + 1] = { name = name, lane = z, px = lane_x(z), vx = 0, target_x = lane_x(z), dead = false, home = z,
                            home_t = 0, think_t = 0, deaths = nil, log = {} }
    end

    local now = 0
    local traffic_time, next_tick = 0, 0.25
    local dist_scrolled, next_slot = 0, 0
    local slot_h = 256 * visual.GROUND_SCALE
    local pid = 0
    local density_id = 0

    local ctx = {
        road_flanks_blocked = function(a, b) return FT.road_flanks_blocked(traffic_time, g, parked, manholes, a, b) end,
        parking_blocked  = function(a, b) return FT.parked_blocks(traffic_time, g, parked, a, b) end,
        RAMP = TU.RAMP, BLOCK = TU.BLOCK, BLOCK_EVERY_M = TU.BLOCK_EVERY_M, CONVOY = TU.CONVOY,
    }
    local windows = {}                                          -- every car: { t0, t1 } at the player row, absolute s

    local lane_ok
    lane_ok = function(z, t_a, t_b)
        if z == lanes.BEACH then return true end
        if z == lanes.SIDEWALK then return not FT.pizza_near(now, g, manholes, t_a, t_b, CFG.STRIKE_ABOVE, CFG.STRIKE_BELOW) end
        -- the slot is only a refuge if the parked cars leave it alone AND the road lane beside it stays clear (a parked car squeezes the player out into it)
        if z == lanes.PARKING then return not FT.parked_blocks(now, g, parked, t_a, t_b) end
        for _, c in ipairs(cars) do
            if c.zone == z and c.t_spawn <= now - CFG.REACTION_S then
                local tc0 = now + (c.y - c.hl - g.player_top) / c.speed
                local tc1 = now + (c.y + c.hl - g.player_bottom) / c.speed
                if tc0 < t_b + 0.05 and tc1 > t_a - 0.05 then return false end
            end
        end
        return true
    end
    local function t_enter(bot, z)
        local d = math.abs(lane_x(z) - bot.px) - HIT_HALF
        return travel_time(d)
    end
    local function neighbours(z)
        local out = {}
        for i, lz in ipairs(LANEZ) do
            if lz == z then
                if LANEZ[i - 1] then out[#out + 1] = LANEZ[i - 1] end
                if LANEZ[i + 1] then out[#out + 1] = LANEZ[i + 1] end
            end
        end
        return out
    end
    local function lane_index(z) for i, lz in ipairs(LANEZ) do if lz == z then return i end end end

    local function think(bot)
        local cur = bot.lane
        if bot.name == "beach" then return end
        if bot.name == "random" and now >= bot.home_t then
            bot.home = LANEZ[1 + math.floor(rng() * #LANEZ)]
            bot.home_t = now + 2.5
        end
        local H_HERE, H_STAY = 0.7, 0.6   -- (the spawner keeps >= STAGGER_S between the lanes: a 0.6 s stay is what it guarantees)
        local here_ok = lane_ok(cur, now, now + H_HERE)
        local nb = neighbours(cur)
        local best, best_d
        for _, n in ipairs(nb) do
            local te = t_enter(bot, n)
            local fits = lane_ok(n, now, now + te + H_STAY)   -- from NOW: the bot may already be moving, te is measured from rest
            if fits then
                local d = math.abs(lane_index(n) - lane_index(bot.home))
                if not best or d < best_d then best, best_d = n, d end
            end
        end
        if not here_ok and not best then
            -- no free neighbour: 2-3 lanes in one go (a road-block wave: across the road, over the sidewalk to the beach).
            -- The lanes in between are only crossed (a short window each), the last one is a stay.
            local ci = lane_index(cur)
            for _, dir in ipairs({ -1, 1 }) do
                for hops = 2, 3 do
                    local last = LANEZ[ci + hops * dir]
                    if last then
                        local ok = true
                        for h = 1, hops do
                            local z = LANEZ[ci + h * dir]
                            local d = math.abs(lane_x(z) - bot.px)
                            local a = now + travel_time(d - HIT_HALF)
                            if h < hops then
                                ok = ok and lane_ok(z, a - 0.05, now + travel_time(d + HIT_HALF) + 0.05)
                            else
                                ok = ok and lane_ok(z, a - 0.05, a + H_STAY)
                            end
                        end
                        if ok then
                            local d = math.abs(lane_index(last) - lane_index(bot.home))
                            if not best or d < best_d then best, best_d = last, d end
                            break
                        end
                    end
                end
            end
        end
        if not here_ok then
            if best then bot.lane = best; bot.target_x = lane_x(best); bot.log[#bot.log + 1] = string.format('%.2f flee %d>%d', now, cur, best) else
                local why = {}
                for _, n in ipairs(nb) do why[#why + 1] = string.format("%d:%s(te%.2f)", n, tostring(lane_ok(n, now, now + t_enter(bot, n) + H_STAY)), t_enter(bot, n)) end
                bot.log[#bot.log + 1] = string.format('%.2f stuck in %d [%s]', now, cur, table.concat(why, " ")) end
        elseif bot.home ~= cur and best and best_d < math.abs(lane_index(cur) - lane_index(bot.home)) then
            bot.lane = best; bot.target_x = lane_x(best); bot.log[#bot.log + 1] = string.format('%.2f home %d>%d', now, cur, best)
        end
    end

    while now < T_END do
        now = now + DT
        local ratio = math.min(RUN_SPEED * now / 250, 1)
        local scroll = scroll_at(now)

        -- waves and manholes
        if now >= next_wave then
            wave = wave + 1
            local y = math.max(visual.ROW_SPAWN_Y + fall * interval * 0.5, visual.VIEW_TOP + 120)
            manholes[#manholes + 1] = { y0 = y, fall = fall, t0 = now }
            fall = math.min(320, fall * 1.02)
            interval = math.max(1.3, interval * 0.98)
            next_wave = now + interval
        end
        -- parked cars
        dist_scrolled = dist_scrolled + scroll * DT
        if dist_scrolled >= next_slot then
            next_slot = next_slot + slot_h
            if rng() <= 0.8 then
                pid = pid + 1
                pcars[#pcars + 1] = { id = pid, speed = scroll }
                parked[pid] = visual.CAR_SPAWN_TOP
            end
        end
        for i = #pcars, 1, -1 do
            local pc = pcars[i]
            parked[pc.id] = parked[pc.id] - pc.speed * DT
            if parked[pc.id] < -300 then parked[pc.id] = nil; table.remove(pcars, i) end
        end

        -- traffic
        while next_tick <= now do
            traffic_time = next_tick
            next_tick = next_tick + 0.25
            if traffic_time >= TRAFFIC_DELAY then
                ctx.dist = RUN_SPEED * traffic_time
                local sm, fm = FT.ramp(TU.RAMP, ctx.dist)
                ctx.speed_mult = sm
                local dens = FT.density(1.0, traffic_time, fm)
                local new = FT.tick(st, traffic_time, dens, wave, rng, ctx)
                if new then
                    for _, s in ipairs(new) do
                        local t = s.type
                        local hl = FT.half_len(t)
                        local car = { zone = s.zone, type = t, speed = s.speed, y = s.y, hl = hl, hw = FT.half_wid(t),
                                      x = lane_x(s.zone), t_spawn = traffic_time }
                        cars[#cars + 1] = car
                        local w0, w1 = FT.row_window(g, t, s.speed, s.y)
                        windows[#windows + 1] = { t0 = traffic_time + w0, t1 = traffic_time + w1, zone = s.zone, tag = s.tag, ts = traffic_time }
                        res.cars = res.cars + 1
                        res.lane_cars[s.zone == lanes.ONCOMING and 1 or 2] = res.lane_cars[s.zone == lanes.ONCOMING and 1 or 2] + 1
                        -- warning (exact, the speed is constant): beam tip on screen from the spawn, nose at the player's hitbox
                        local warn_beam = (s.y - hl - g.player_top) / s.speed
                        local body_in = (s.y - (visual.VIEW_TOP + visual.SIZE.car.h * 0.5)) / s.speed
                        res.min_warn_beam = math.min(res.min_warn_beam, warn_beam)
                        res.min_warn_body = math.min(res.min_warn_body, warn_beam - body_in)
                    end
                end
            end
        end
        for i = #cars, 1, -1 do
            local c = cars[i]
            c.y = c.y - c.speed * DT
            if c.y < g.despawn_y then table.remove(cars, i) end
        end
        local on_screen = 0
        for i, a in ipairs(cars) do
            if a.y - visual.SIZE.car.h * 0.5 < visual.VIEW_TOP and a.y + visual.SIZE.car.h * 0.5 > visual.VIEW_BOTTOM then
                on_screen = on_screen + 1
            end
            for j = i + 1, #cars do
                local b = cars[j]
                if a.zone == b.zone then
                    local gap = math.abs(a.y - b.y) - (a.hl + b.hl)
                    if gap < res.min_gap then res.min_gap = gap end
                    if gap < 0 then res.overlaps = res.overlaps + 1 end
                end
            end
        end
        res.max_screen = math.max(res.max_screen, on_screen)
        res.max_alive = math.max(res.max_alive, #cars)

        -- bots
        local parked_now = false
        for _, cy in pairs(parked) do if math.abs(cy - g.player_y) < lanes.PARKED_BLOCK_HALF then parked_now = true end end
        for _, bot in ipairs(bots) do
            if not bot.dead then
                if now >= bot.think_t then think(bot); bot.think_t = now + 0.1 end
                local tx = bot.target_x
                if parked_now then tx = math.min(tx, PARKING_WALL_X) end
                local saved = bot.target_x
                bot.target_x = tx
                ctl_step(bot, DT, ratio)
                bot.target_x = saved
                -- hits
                if lanes.zone_at(bot.px) ~= lanes.PARKING then
                    for _, c in ipairs(cars) do
                        if math.abs(c.y - P_CY) < c.hl + P_HH and math.abs(c.x - bot.px) < c.hw + P_HW then
                            bot.dead, bot.cause = true, "car"
                            local ws = {}
                            for _, w in ipairs(windows) do if w.t1 > now - 1.5 and w.t0 < now + 1.5 then ws[#ws + 1] = string.format("z%d %s sp%.2f [%.2f..%.2f]", w.zone, w.tag or "-", w.ts, w.t0 - now, w.t1 - now) end end
                            bot.wins = table.concat(ws, " | ")
                            bot.info = string.format("t=%.1f lane=%d px=%.0f car z%d y=%.0f v=%.0f log: %s WINS %s", now, bot.lane, bot.px, c.zone, c.y, c.speed, table.concat(bot.log, "; ", math.max(1, #bot.log - 6)), bot.wins)
                            break
                        end
                    end
                end
                if not bot.dead and lanes.zone_at(bot.px) == lanes.SIDEWALK then
                    for _, m in ipairs(manholes) do
                        local my = m.y0 - m.fall * (now - m.t0)
                        if my > g.player_y - 60 and my < g.player_y + 95 and math.abs(bot.px - lanes.center(lanes.SIDEWALK)) < 62 then
                            bot.dead, bot.cause = true, "pizza"
                            bot.info = string.format("t=%.1f lane=%d", now, bot.lane)
                        end
                    end
                end
            end
        end
    end

    res.legacy = legacy_count(seed, wave_at)
    res.blocks, res.convoys = st.n_block or 0, st.n_convoy or 0
    res.why = st.why or {}
    -- the road must be empty for >= 2 s after a block wave: the nearest car window that starts after the wave ended
    res.min_clear = math.huge
    for _, e in ipairs(st.block_ends or {}) do
        for _, w in ipairs(windows) do
            if w.t0 > e then res.min_clear = math.min(res.min_clear, w.t0 - e) end
        end
    end
    res.bots = {}
    for _, b in ipairs(bots) do res.bots[b.name] = b.dead and { dead = true, cause = b.cause, info = b.info } or { dead = false } end
    return res
end

local out = {}
for seed = FIRST, FIRST + COUNT - 1 do out[#out + 1] = run_seed(seed) end
RESULT = tojson(out)

