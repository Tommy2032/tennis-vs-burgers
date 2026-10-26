-- free_traffic.lua: the rules of Free Play traffic. Pure Lua (no engine API besides visual_config / lanes), so the same
-- file runs in the game (game_manager.script) and in the headless test (tools/free_traffic_sim.lua).
--
-- ALL moving cars drive TOWARDS the player (down the screen) in the two road zones lanes.ONCOMING and lanes.SAME_DIR
-- (the second one keeps its old name, it is the right-hand road lane). Speeds are SCREEN speeds (px/s): the car is
-- already on top of the scrolling ground, so the closing speed IS the speed of the car.
--
-- WHAT KEEPS IT FAIR (every number is in CFG):
--  * WARNING. A car is spawned above the screen with its headlight beam (BEAM_ART_H long) already reaching down to the
--    top edge: the beam tip comes on screen first, the body follows. The speed is capped per car type so that the time from
--    the beam tip entering the screen to the car's nose touching the player's hitbox (player at its HIGHEST resting y, the
--    worst case) is >= MIN_WARNING_S, on the smallest screen (9:16, 1280 px tall; taller screens only add distance).
--    REQUIRED_WARNING_S = REACTION_S + LANE_CHANGE_S is what a human needs; MIN_WARNING_S must stay above it.
--    The speed is no longer capped for this: a faster car gets a longer beam and spawns higher (spawn_for, beam_k), so
--    the warning stays >= MIN_WARNING_S at any speed.
--  * DISTANCE RAMP (tune.RAMP): car speed and spawn frequency grow with the metres run (ramp). CONVOYS (tune.CONVOY) and
--    ROAD-BLOCK waves (tune.BLOCK, BLOCK_EVERY_M) are planned in one go (try_convoy / try_block); the numbers are in game_mode.lua.
--  * SPACING IN A LANE. A new car is not allowed closer than MIN_HEADWAY_S (at the burger row) behind the previous one, and a
--    faster car behind a slower one is slowed down so that it never catches it before it leaves the screen
--    (>= MIN_SAFE_DISTANCE between centres, which is more than a car length).
--  * STAGGER BETWEEN THE TWO ROAD LANES. The time windows in which the cars of the two lanes cover the player's row never
--    come closer than STAGGER_S (x COMBO_MULT while a parked car blocks the parking slot or a pizza manhole is at the
--    player's row), so the road is never closed across and a free neighbour lane is always one step away.

local lanes = require "main.lanes"
local visual = require "main.visual_config"
local balance = require "main.balance"

local M = {}

M.ZONES = { lanes.ONCOMING, lanes.SAME_DIR }   -- the road lanes (both carry oncoming traffic in Free Play)

M.CFG = {
    -- spawn chance per lane (checked every CHECK_INTERVAL s): 0 for MIN_GAP s after a spawn, then rising to 1 (as before)
    CHECK_INTERVAL    = 0.25,  -- s
    MIN_GAP           = 2.5,   -- s after a spawn in a lane when spawning is impossible (at density 1)
    RAMP_TIME         = 6.0,   -- s after MIN_GAP until the per-check chance reaches 1 (at density 1)
    CURVE_POWER       = 2.0,   -- chance = ((t - MIN_GAP) / RAMP_TIME) ^ CURVE_POWER
    BURST_CHANCE      = 0.12,  -- chance that a spawn event becomes a 2-3 car burst
    BURST_GAP_MIN     = 1.3,   -- s, shortest gap between burst cars (>= MIN_HEADWAY_S, or the spawn is skipped)
    BURST_GAP_MAX     = 2.2,   -- s, longest gap between burst cars
    BURST_COOLDOWN    = 5.0,   -- s of no spawns in the lane after a burst
    BASE_DENSITY      = 1.0,   -- global traffic multiplier
    MAX_DENSITY       = 1.6,   -- density multiplier reached at the end of the ramp
    RAMP_DURATION     = 71.0,  -- s (one full run) to reach MAX_DENSITY, ease-out curve
    -- speed (screen px/s): (BASE_SPEED + wave * SPEED_PER_WAVE) * type mult * jitter, then capped
    BASE_SPEED        = 520,
    SPEED_PER_WAVE    = 8,
    SPEED_JITTER      = 0.10,  -- +/- fraction on top of the type multiplier
    MAX_SPEED         = 1100,  -- px/s, hard cap (the warning cap below can lower it per type)
    -- warning
    BEAM_ART_H        = 440,   -- art px, headlight beam length (assets/traffic/car_beam.png is 128x440); BEAM_LEN is the world size
    BEAM_FRONT_ART    = 46,    -- art px from the car centre to where the beam starts (shortest hitbox half length)
    MIN_WARNING_S     = 1.3,   -- s, beam tip on screen -> nose at the player (worst case: highest player y)
    REACTION_S        = 0.9,   -- s, human reaction
    LANE_CHANGE_S     = 0.3,   -- s, one lane across (player.script: ACCEL 9000, MAX 1500 -> ~0.25 s)
    -- spacing
    MIN_HEADWAY_S     = 1.2,   -- s between two cars of one lane at the burger row (a burger needs time to land and hop again)
    MIN_SAFE_DISTANCE = visual.CAR_MIN_GAP,  -- px, centre distance two cars of one lane keep until the first one leaves
    STAGGER_S         = 0.5,   -- s between the player-row windows of the two lanes
    COMBO_MULT        = 1.3,   -- stagger multiplier while the parking slot / sidewalk beside the road is blocked
    DESPAWN_BELOW     = 250,   -- px below the view bottom where a car is deleted (traffic_car.script)
    -- what can take away the way out of a road lane (see road_flanks_blocked)
    SCROLL_MIN        = 180.0, -- world scroll px/s (weight_manager: 180 * (1 + 0.5 * progress)): where a parked car can be soon
    SCROLL_MAX        = 270.0,
    PIZZA_ABOVE       = balance.MANHOLE.ALERT_CELLS * balance.MANHOLE.CELL_PX + balance.MANHOLE.REACH_Y,  -- px above the player's row
    PIZZA_BELOW       = balance.MANHOLE.REACH_BEHIND + 40,                                                -- px below it
    FUTURE_S          = 2.9,   -- s: shortest time a parked car / manhole that is not spawned yet needs to reach the player's row
                               --    ((CAR_SPAWN_TOP - row) / SCROLL_MAX = 3.6 s, (manhole spawn - strike zone) / 320 px/s = 3.0 s)
    STRIKE_ABOVE      = balance.MANHOLE.REACH_Y + 70,        -- px above the row: a pizza here can hit a player standing on the sidewalk
    STRIKE_BELOW      = balance.MANHOLE.REACH_BEHIND + 40,
}
local CFG = M.CFG
CFG.REQUIRED_WARNING_S = CFG.REACTION_S + CFG.LANE_CHANGE_S
M.BEAM_LEN   = CFG.BEAM_ART_H * visual.CAR_SCALE   -- px
M.BEAM_FRONT = CFG.BEAM_FRONT_ART * visual.CAR_SCALE

-- Car types: mult * base speed, weight for the random pick, oncoming sprite, hitbox half size (art px, see traffic_car.go: 35 x 61)
M.CAR_TYPES = {
    { name = "slow",        mult = 0.6,  weight = 25, anim = "truck_oncoming",       hw = 35, hl = 61 },
    { name = "normal",      mult = 1.0,  weight = 50, anim = "sedan_oncoming",       hw = 35, hl = 61 },
    { name = "fast",        mult = 1.5,  weight = 25, anim = "hatchback_oncoming",   hw = 35, hl = 61 },
    { name = "ignis_khaki", mult = 1.0,  weight = 25, anim = "ignis_khaki_oncoming", hw = 33, hl = 46 },
    { name = "ignis_brown", mult = 1.0,  weight = 25, anim = "ignis_brown_oncoming", hw = 33, hl = 46 },
    { name = "lancer",      mult = 1.15, weight = 25, anim = "lancer_oncoming",      hw = 35, hl = 58 },
    { name = "gazelle",     mult = 0.7,  weight = 12, anim = "gazelle_oncoming",     hw = 36, hl = 74 },
}
local TOTAL_WEIGHT = 0
for _, t in ipairs(M.CAR_TYPES) do TOTAL_WEIGHT = TOTAL_WEIGHT + t.weight end

function M.pick_type(rng)
    local r = rng() * TOTAL_WEIGHT
    for _, t in ipairs(M.CAR_TYPES) do
        r = r - t.weight
        if r <= 0 then return t end
    end
    return M.CAR_TYPES[#M.CAR_TYPES]
end

-- ── Geometry (world px) ──────────────────────────────────────────────────────
-- Read from visual_config on every call of new_state, so a window resize between runs is picked up.
function M.geometry()
    local S = visual.CAR_SCALE
    local ps = visual.PLAYER_SCALE
    local g = {}
    g.view_top = visual.VIEW_TOP
    g.spawn_y = visual.VIEW_TOP + M.BEAM_LEN + M.BEAM_FRONT          -- beam tip exactly at the top edge of the view
    g.despawn_y = visual.DESPAWN_BOTTOM - CFG.DESPAWN_BELOW
    g.road_len = g.spawn_y - g.despawn_y
    g.player_y = visual.PLAYER_Y                                      -- the highest the player ever stands
    g.player_top = g.player_y + (-25 + 74) * ps                       -- player.go: box half height 74, centre 25 below the origin
    g.player_bottom = g.player_y + (-25 - 74) * ps
    g.burger_y = visual.BURGER_Y
    g.car_scale = S
    return g
end

-- hitbox half length of a car type, world px
function M.half_len(t) return t.hl * visual.CAR_SCALE end
function M.half_wid(t) return t.hw * visual.CAR_SCALE end

-- Spawn height and beam stretch of a car at `speed`. The beam tip is at the top edge of the view; when the speed is so high
-- that the usual beam would give less than MIN_WARNING_S, the beam (and so the spawn height) grows with the speed instead
-- of the speed being capped: warning = (y - half_len - player_top) / speed >= MIN_WARNING_S for every speed.
function M.spawn_for(g, t, speed)
    local need = speed * CFG.MIN_WARNING_S + M.half_len(t) + g.player_top - g.view_top - M.BEAM_FRONT
    local beam = math.max(M.BEAM_LEN, need)
    return g.view_top + beam + M.BEAM_FRONT, beam / M.BEAM_LEN
end

-- Seconds after the spawn when the car covers the player's row (hitboxes overlap in y); y = its spawn height
function M.row_window(g, t, speed, y)
    local hl = M.half_len(t)
    return (y - hl - g.player_top) / speed, (y + hl - g.player_bottom) / speed
end

-- Seconds after the spawn when the car's centre reaches the burgers' row
function M.burger_arrival(g, speed, y) return (y - g.burger_y) / speed end

-- ── State ────────────────────────────────────────────────────────────────────
function M.new_state()
    local st = { g = M.geometry(), lanes = {} }
    -- staggered initial values: the two lanes don't spawn in sync
    st.lanes[M.ZONES[1]] = { last_t = -2.0, last_speed = 600, last_y = st.g.spawn_y, last_arr = -math.huge, cooldown_until = 0, cars = {} }
    st.lanes[M.ZONES[2]] = { last_t = -5.0, last_speed = 450, last_y = st.g.spawn_y, last_arr = -math.huge, cooldown_until = 0, cars = {} }
    st.pending = {}        -- cars of a convoy / road-block wave waiting for their spawn tick: { t, car }
    st.events = nil        -- set by the planners, returned (and cleared) by tick: { block = true }
    return st
end

-- Distance ramp (tune.RAMP, game_mode.lua): returns the speed multiplier and the frequency multiplier at `dist` metres.
-- No RAMP (Story): 1 and nil (density then falls back to the old time ramp).
function M.ramp(R, dist)
    if not R then return 1, nil end
    local p = math.max(0, math.min((dist - R.from_m) / (R.to_m - R.from_m), 1))
    if R.ease == "out" then p = 1 - (1 - p) * (1 - p) end
    return R.speed[1] + (R.speed[2] - R.speed[1]) * p, R.freq[1] + (R.freq[2] - R.freq[1]) * p
end

function M.density(tune_density, traffic_time, freq_mult)
    if freq_mult then return CFG.BASE_DENSITY * tune_density * freq_mult end
    local p = math.min(traffic_time / CFG.RAMP_DURATION, 1)
    return CFG.BASE_DENSITY * tune_density * (1 + (CFG.MAX_DENSITY - 1) * (1 - (1 - p) * (1 - p)))
end

-- Chance (0..1) that a spawn is attempted in this lane now
function M.chance(st, zone, now, density)
    local lane = st.lanes[zone]
    if now < lane.cooldown_until then return 0 end
    local x = ((now - lane.last_t) * density - CFG.MIN_GAP) / CFG.RAMP_TIME
    return x > 0 and math.min(x ^ CFG.CURVE_POWER, 1) or 0
end

-- Base speed of the current wave (before the type multiplier)
function M.base_speed(wave) return CFG.BASE_SPEED + wave * CFG.SPEED_PER_WAVE end

-- The two ways out of a road lane besides the other road lane: the parking slot (blocked while a parked car stands at the
-- player's row) and the sidewalk (a pizza manhole near the row). now / t_lo / t_hi are on one clock (seconds);
-- parked = { [id] = y } (lanes.parked), manholes = list of { y0, fall, t0 } (expired ones are removed).
function M.parked_blocks(now, g, parked, t_lo, t_hi)
    local dl, dh = math.max(0, t_lo - now), math.max(0, t_hi - now)
    for _, cy in pairs(parked) do
        if cy - CFG.SCROLL_MAX * dh <= g.player_y + lanes.PARKED_BLOCK_HALF
            and cy - CFG.SCROLL_MIN * dl >= g.player_y - lanes.PARKED_BLOCK_HALF then
            return true
        end
    end
    return false
end

-- above / below (optional): how far above / below the player's row a manhole counts as "near" (default PIZZA_ABOVE / BELOW;
-- the block waves and the sim bots use the short STRIKE_* range: a pizza that can actually hit a player standing there)
function M.pizza_near(now, g, manholes, t_lo, t_hi, above, below)
    local dl, dh = math.max(0, t_lo - now), math.max(0, t_hi - now)
    for i = #manholes, 1, -1 do
        local m = manholes[i]
        local y_hi = m.y0 - m.fall * (now + dl - m.t0)
        if y_hi < -400 then
            table.remove(manholes, i)
        else
            local y_lo = m.y0 - m.fall * (now + dh - m.t0)
            if y_lo <= g.player_y + (above or CFG.PIZZA_ABOVE) and y_hi >= g.player_y - (below or CFG.PIZZA_BELOW) then return true end
        end
    end
    return false
end

function M.road_flanks_blocked(now, g, parked, manholes, t_lo, t_hi)
    return M.parked_blocks(now, g, parked, t_lo, t_hi) or M.pizza_near(now, g, manholes, t_lo, t_hi)
end

local function other_zone(zone) return zone == M.ZONES[1] and M.ZONES[2] or M.ZONES[1] end

local function rand_in(rng, r) return r[1] + rng() * (r[2] - r[1]) end
local function rand_int(rng, r) return r[1] + math.floor(rng() * (r[2] - r[1] + 1)) end

local function prune(lane, now)
    for i = #lane.cars, 1, -1 do
        if lane.cars[i].t1 < now - 1 then table.remove(lane.cars, i) end
    end
end

-- A car of type t spawned now in `lane` at `speed`: lowers the speed (10% steps) until it neither starts closer than
-- MIN_SAFE_DISTANCE behind the previous car of the lane nor catches it before it leaves the screen. The spawn height
-- depends on the speed (spawn_for), so the conditions are checked at the height of every tried speed.
-- Returns speed, y, beam_k or nil.
local function fit_follow(g, lane, now, t, speed)
    if now < lane.last_t then return nil end
    local lead_y = lane.last_y - lane.last_speed * (now - lane.last_t)   -- where the previous car is now
    local leave_s = lead_y > g.despawn_y and (lead_y - g.despawn_y) / lane.last_speed or 0
    for _ = 1, 10 do
        local y, k = M.spawn_for(g, t, speed)
        if y - lead_y >= CFG.MIN_SAFE_DISTANCE and speed * leave_s <= y - g.despawn_y - CFG.MIN_SAFE_DISTANCE then
            return speed, y, k
        end
        speed = speed * 0.9
    end
    return nil
end

-- Tries to spawn a car in this road zone. Returns { zone, type, speed, y, beam_k } or nil (a rule said no: try again later).
-- ctx (optional): ctx.road_flanks_blocked(t_lo, t_hi) -> true while a parked car blocks the parking slot or a pizza
-- manhole is at the player's row anywhere in [t_lo, t_hi] (absolute seconds, same clock as `now`); ctx.speed_mult (ramp).
function M.try_spawn(st, zone, now, wave, rng, ctx)
    local g = st.g
    local lane, other = st.lanes[zone], st.lanes[other_zone(zone)]
    if now < lane.cooldown_until then return nil end
    local sm = ctx and ctx.speed_mult or 1

    local t = M.pick_type(rng)
    local speed = M.base_speed(wave) * sm * t.mult * (1 + (rng() * 2 - 1) * CFG.SPEED_JITTER)
    speed = math.min(speed, CFG.MAX_SPEED * sm)

    -- room behind the previous car, and a faster follower must not catch it before it leaves the screen
    local y, k
    speed, y, k = fit_follow(g, lane, now, t, speed)
    if not speed then return nil end

    -- time headway at the burger row
    local arr = now + M.burger_arrival(g, speed, y)
    if arr - lane.last_arr < CFG.MIN_HEADWAY_S then return nil end

    -- stagger against the other road lane (windows at the player's row)
    local w0, w1 = M.row_window(g, t, speed, y)
    local t0, t1 = now + w0, now + w1
    local margin = CFG.STAGGER_S
    if ctx and ctx.road_flanks_blocked and ctx.road_flanks_blocked(t0 - margin, t1 + margin) then margin = margin * CFG.COMBO_MULT end
    prune(other, now)
    for _, c in ipairs(other.cars) do
        if t0 < c.t1 + margin and c.t0 < t1 + margin then return nil end
    end

    prune(lane, now)
    lane.cars[#lane.cars + 1] = { t0 = t0, t1 = t1 }
    lane.last_t, lane.last_speed, lane.last_y, lane.last_arr = now, speed, y, arr
    return { zone = zone, type = t, speed = speed, y = y, beam_k = k }
end

-- ── Convoys and road-block waves ─────────────────────────────────────────────
-- Both put several cars of one lane (convoy) or of both lanes (block) on the road at once. Their cars are planned right
-- away (windows at the player's row are registered, so the normal rules keep every other car away) and released by tick at
-- their spawn tick. All cars of one lane drive at ONE speed and spawn at ONE height, `step` seconds (a whole number of ticks)
-- apart, so they never overlap: step * speed >= MIN_SAFE_DISTANCE.

-- Plans the cars of one lane and returns their windows { t0, t1 } list; queues them in st.pending
-- lift_s: spawn this much "earlier" up the road (higher y, longer beam), so the lane is reached lift_s later than a car
-- spawned at the same moment at y (a block wave: all beams appear together, the lanes are hit one after another)
local function plan_lane(st, zone, t_first, step, types, speed, y, k, windows, tag, lift_s)
    local g, lane = st.g, st.lanes[zone]
    if lift_s and lift_s > 0 then
        y = y + speed * lift_s
        k = (y - g.view_top - M.BEAM_FRONT) / M.BEAM_LEN
    end
    prune(lane, t_first)
    for i, t in ipairs(types) do
        local ts = t_first + (i - 1) * step
        local w0, w1 = M.row_window(g, t, speed, y)
        windows[#windows + 1] = { t0 = ts + w0, t1 = ts + w1, lane = lane }
        st.pending[#st.pending + 1] = { t = ts, car = { zone = zone, type = t, speed = speed, y = y, beam_k = k, tag = tag } }
    end
    local ts_last = t_first + (#types - 1) * step
    lane.last_t, lane.last_speed, lane.last_y = ts_last, speed, y
    lane.last_arr = ts_last + M.burger_arrival(g, speed, y)
    lane.burst_left = nil
end

local function pick_types(rng, n)
    local types, big = {}, nil
    for i = 1, n do
        types[i] = M.pick_type(rng)
        if not big or types[i].hl > big.hl then big = types[i] end
    end
    return types, big
end

local function step_for(speed, min_gap_s)
    local ticks = math.ceil(math.max(min_gap_s, CFG.MIN_SAFE_DISTANCE * 1.15 / speed) / CFG.CHECK_INTERVAL - 1e-9)
    local step = ticks * CFG.CHECK_INTERVAL
    assert(step * speed >= CFG.MIN_SAFE_DISTANCE, "free_traffic: convoy cars would overlap")
    return step
end

-- CONVOY: 3-5 cars in one lane, same speed, small fixed gap. The other road lane stays free for the whole convoy.
local function try_convoy(st, now, wave, rng, ctx)
    local C, g = ctx.CONVOY, st.g
    local zone = M.ZONES[1 + math.floor(rng() * 2)]
    local lane, other = st.lanes[zone], st.lanes[other_zone(zone)]
    if now < lane.cooldown_until or now < other.cooldown_until then return false end
    local types, big = pick_types(rng, rand_int(rng, C.cars))
    local sm = ctx.speed_mult or 1
    local speed = M.base_speed(wave) * sm * (1 + (rng() * 2 - 1) * CFG.SPEED_JITTER)
    speed = math.max(C.min_speed, math.min(speed, CFG.MAX_SPEED * sm))
    local y, k
    speed, y, k = fit_follow(g, lane, now, big, speed)
    if not speed or speed < C.min_speed then return false end
    local step = step_for(speed, C.gap_s)

    local w0, w1 = M.row_window(g, types[1], speed, y)
    local _, last_w1 = M.row_window(g, types[#types], speed, y)
    local T0, T1 = now + w0, now + (#types - 1) * step + last_w1
    local margin = CFG.STAGGER_S
    if ctx.road_flanks_blocked and ctx.road_flanks_blocked(T0 - margin, T1 + margin) then margin = margin * CFG.COMBO_MULT end
    prune(other, now)
    local clear = true
    for _, c in ipairs(other.cars) do
        if T0 < c.t1 + margin and c.t0 < T1 + margin then clear = false; break end
    end
    if not clear then return false end
    local windows = {}
    plan_lane(st, zone, now, step, types, speed, y, k, windows, "convoy")
    for _, w in ipairs(windows) do lane.cars[#lane.cars + 1] = { t0 = w.t0, t1 = w.t1 } end
    st.n_convoy = (st.n_convoy or 0) + 1
    return true
end

local function fail(st, why)
    st.why = st.why or {}
    st.why[why] = (st.why[why] or 0) + 1
    return false
end

-- BLOCK: both road lanes get one car each, all beams appear at once and the lanes are hit one after another, so the player
-- must leave the road: onto the beach (walkable, never holds a parked car or a pizza manhole) via the sidewalk, or into the
-- parking slot when no parked car is there. Pizza manholes come every wave and sit on the sidewalk, so the sidewalk itself is
-- a transit (the lid rattles before it fires, as always), not a guaranteed free zone.
-- Order of the lanes: when the parking slot is free for the whole wave the lanes are close together (stagger_s) and either
-- lane has a one-step way out (sidewalk / parking). Otherwise the RIGHT lane is hit first and the left one stagger_single_s
-- later, so a player in the right lane can cross the left one on the way to the sidewalk and the beach.
-- Only planned when no earlier car is still on its way; the road then stays empty for clear_s (cooldown_until).
-- Warning = the usual beam: >= MIN_WARNING_S for every car (block cars rush in at min_speed or more).
local function try_block(st, now, wave, rng, ctx)
    local B, g = ctx.BLOCK, st.g
    local za, zb = M.ZONES[1], M.ZONES[2]
    if rng() < 0.5 then za, zb = zb, za end
    local la, lb = st.lanes[za], st.lanes[zb]
    if now < la.cooldown_until or now < lb.cooldown_until then return fail(st, "cooldown") end
    local n = rand_int(rng, B.cars_per_lane)
    local types_a, big_a = pick_types(rng, n)
    local types_b, big_b = pick_types(rng, n)
    local big = big_a.hl >= big_b.hl and big_a or big_b
    local sm = ctx.speed_mult or 1
    local speed = M.base_speed(wave) * sm * (1 + (rng() * 2 - 1) * 0.05)
    speed = math.max(B.min_speed, math.min(speed, CFG.MAX_SPEED * sm))
    local s1 = fit_follow(g, la, now, big, speed)
    local s2 = s1 and fit_follow(g, lb, now, big, s1)
    local s3 = s2 and fit_follow(g, la, now, big, s2)
    if s3 ~= s2 or not s2 or s2 < B.min_speed then return fail(st, "speed/follow") end
    speed = s2
    local y, k = M.spawn_for(g, big, speed)
    local step = step_for(speed, B.gap_s)
    local function ticks(s) return math.max(1, math.floor(s / CFG.CHECK_INTERVAL + 0.5)) * CFG.CHECK_INTERVAL end

    -- the windows first (nothing is queued yet), with the longest stagger: the real wave lies inside this span
    local stagger = ticks(B.stagger_single_s)
    local W0, W1 = math.huge, -math.huge
    local function span(types, lift_s)
        for i, t in ipairs(types) do
            local w0, w1 = M.row_window(g, t, speed, y)
            local ts = now + (i - 1) * step + lift_s
            W0, W1 = math.min(W0, ts + w0), math.max(W1, ts + w1)
        end
    end
    span(types_a, 0)
    span(types_b, stagger)
    prune(la, now); prune(lb, now)
    for _, lane in ipairs({ la, lb }) do
        for _, c in ipairs(lane.cars) do
            if c.t1 >= W0 - B.lead_s then return fail(st, "earlier car") end      -- an earlier car is still on its way (or in the wave)
        end
    end

    -- a parked car that does not exist yet cannot reach the player's row sooner than FUTURE_S: the check is only worth
    -- something inside that horizon. (A parked car that squeezes a player out of the slot after the wave lands him on the
    -- empty road: clear_s.)
    local park_free = W1 + B.after_s <= now + CFG.FUTURE_S
        and not (ctx.parking_blocked and ctx.parking_blocked(W0 - B.lead_s, W1 + B.after_s))
    if park_free then
        stagger = ticks(B.stagger_s)                       -- (za / zb stay as drawn at random)
    elseif za ~= M.ZONES[2] then
        za, zb, la, lb, types_a, types_b = zb, za, lb, la, types_b, types_a   -- right lane first
    end
    local windows = {}
    plan_lane(st, za, now, step, types_a, speed, y, k, windows, "block")
    plan_lane(st, zb, now, step, types_b, speed, y, k, windows, "block", stagger)
    local W1_real = -math.huge
    for _, w in ipairs(windows) do
        w.lane.cars[#w.lane.cars + 1] = { t0 = w.t0, t1 = w.t1 }
        W1_real = math.max(W1_real, w.t1)
    end
    for _, lane in ipairs({ la, lb }) do
        lane.cooldown_until = math.max(lane.cooldown_until, W1_real + B.clear_s - CFG.MIN_WARNING_S)   -- next car reaches the row >= MIN_WARNING_S after its spawn
    end
    st.n_block = (st.n_block or 0) + 1
    st.block_ends = st.block_ends or {}
    st.block_ends[#st.block_ends + 1] = W1_real
    st.events = { block = true }
    return true
end

local JOB_TIMEOUT_S = 12.0    -- a convoy / block that could not be placed in this time is skipped (next one 30 m later)

-- One spawner tick (every CHECK_INTERVAL s of traffic time). Returns a list of the cars to create ({ zone, type, speed, y,
-- beam_k }) or nil, and an events table ({ block = true } when a road-block wave was just planned) or nil.
-- A spawn event sometimes becomes a burst of 2-3 cars; the follow-up cars go through the same rules and are skipped when one
-- says no. ctx: dist (m), speed_mult and the tuning tables RAMP / BLOCK / BLOCK_EVERY_M / CONVOY (game_mode.lua), see above.
function M.tick(st, now, density, wave, rng, ctx)
    ctx = ctx or {}
    local out
    local dist = ctx.dist or 0

    -- a due convoy / block holds back the normal spawns until it is placed
    if st.next_block_m == nil then
        st.next_block_m = ctx.BLOCK_EVERY_M and (ctx.BLOCK.from_m + rng() * 20) or math.huge
        st.next_convoy_m = ctx.CONVOY and (ctx.CONVOY.from_m + rng() * 20) or math.huge
    end
    if not st.job then
        if dist >= st.next_block_m then st.job, st.job_since = "block", now
        elseif dist >= st.next_convoy_m then st.job, st.job_since = "convoy", now end
    end
    if st.job then
        local ok
        if st.job == "block" then ok = try_block(st, now, wave, rng, ctx) else ok = try_convoy(st, now, wave, rng, ctx) end
        local key = st.job == "block" and "next_block_m" or "next_convoy_m"
        if ok then
            st[key] = dist + rand_in(rng, st.job == "block" and ctx.BLOCK_EVERY_M or ctx.CONVOY.every_m)
            st.job = nil
        elseif now - st.job_since > JOB_TIMEOUT_S then
            st[key] = dist + 30
            st.job = nil
        end
    end

    for _, zone in ipairs(M.ZONES) do
        local lane = st.lanes[zone]
        local s
        if st.job then
            lane.burst_left = nil
        elseif lane.burst_left then
            if now >= lane.burst_next then
                s = M.try_spawn(st, zone, now, wave, rng, ctx)
                lane.burst_left = lane.burst_left - 1
                lane.burst_next = now + CFG.BURST_GAP_MIN + rng() * (CFG.BURST_GAP_MAX - CFG.BURST_GAP_MIN)
                if lane.burst_left <= 0 then
                    lane.burst_left, lane.cooldown_until = nil, now + CFG.BURST_COOLDOWN
                end
            end
        elseif rng() < M.chance(st, zone, now, density) then
            s = M.try_spawn(st, zone, now, wave, rng, ctx)
            if s and rng() < CFG.BURST_CHANCE then
                lane.burst_left = 1 + math.floor(rng() * 2)
                lane.burst_next = now + CFG.BURST_GAP_MIN + rng() * (CFG.BURST_GAP_MAX - CFG.BURST_GAP_MIN)
            end
        end
        if s then
            out = out or {}
            out[#out + 1] = s
        end
    end

    -- cars of a convoy / block whose spawn tick has come
    if #st.pending > 0 then
        local keep = {}
        for _, p in ipairs(st.pending) do
            if p.t <= now + 1e-6 then
                out = out or {}
                out[#out + 1] = p.car
            else
                keep[#keep + 1] = p
            end
        end
        st.pending = keep
    end

    local ev = st.events
    st.events = nil
    return out, ev
end

return M
