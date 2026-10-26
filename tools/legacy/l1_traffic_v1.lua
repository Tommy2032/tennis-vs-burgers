-- l1_traffic.lua: traffic of the Level 1 drive (the red sedan, main/level1/l1_drive.lua), generated in chunks and verified.
-- Pure Lua (no engine API): the same file runs in the game and in the headless simulation (tools/level1_spawner_sim.js).
--
-- items: { kind = "slow" | "oncoming", at = road px (our distance) when it appears SPAWN_AHEAD above us, speed, anim }
--
-- Verification ("ideal driver"): adaptive cruise behind a slower car of our lane, overtakes only when the oncoming lane is
-- free for the whole pass + OVERTAKE_MARGIN (>= reaction + one lane change), returns when our lane is clear. The level
-- fails if the ideal driver collides or crawls. Our lane is never deadly (rear-ending only costs speed), so both lanes are
-- never blocked at once. Reaction: an oncoming car's headlight beam (BEAM_DY ahead of it) shows at the top of the view
-- VIEW_AHEAD above us; from then until it would hit a car in its lane there must be MIN_REACTION_S + LANE_TIME.
local cfg = require "main.level1.level1_config"
local art = require "main.level1.l1_finale_art"
local spawner = require "main.level1.level1_spawner"

local M = {}
local CC = cfg.CAR
local SA = art.sedan
local SAME_ANIMS = { "sedan_normal", "lancer_normal", "hatchback_normal" }
local ONC_ANIMS = { "sedan_oncoming", "lancer_oncoming", "hatchback_oncoming", "ignis_brown_oncoming" }

local function lerp(a, b, k) return a + (b - a) * k end

-- half sizes (px) of a traffic car's box along / across the road
function M.car_half(anim)
    local sz = cfg.ROAD_VEHICLES.SPRITE_SIZES[anim] or cfg.ROAD_VEHICLES.SPRITE_SIZES.sedan_normal
    local s = cfg.car_scale(anim)
    return sz.h * s * 0.5 * 0.9, sz.w * s * 0.5 * 0.85
end
local car_half = M.car_half

-- time (s) from an oncoming car's beam showing at the top of the view to its contact with a car of its lane (at cruise)
function M.visible_time(it)
    local half = car_half(it.anim)
    return (CC.VIEW_AHEAD + CC.BEAM_DY - SA.front) / (CC.CRUISE + it.speed), half
end

-- ideal driver over a schedule: returns ok, time, overtakes, reaction (min spare s of an overtake beyond its pass)
local function verify(items, goal_px)
    local dt = 0.05
    local s, v, lane = 0, 0, 2                  -- lane 1 = oncoming lane, 2 = ours
    local cars, ni = {}, 1
    local our_h = SA.front
    local t, overtakes, reaction = 0, 0, 1e9
    local passing                               -- the slow car being overtaken
    local function lead()
        local best
        for _, c in ipairs(cars) do
            if c.kind == "slow" and c.rs > s and (not best or c.rs < best.rs) then best = c end
        end
        return best
    end
    while s < goal_px do
        t = t + dt
        if t > goal_px / (CC.CRUISE * 0.45) then return false, t, overtakes, reaction end
        while items[ni] and s >= items[ni].at do
            local it = items[ni]
            cars[#cars + 1] = { kind = it.kind, rs = s + CC.SPAWN_AHEAD, v = it.speed, half = (car_half(it.anim)) }
            ni = ni + 1
        end
        local l = lead()
        local in_ours = lane == 2
        -- desired speed (adaptive cruise behind the lead while in our lane)
        local vt = CC.CRUISE
        if l and in_ours then
            local gap = l.rs - s - l.half - our_h
            local want = CC.MIN_GAP + v * CC.HEADWAY
            if gap < want + 200 then vt = math.min(CC.CRUISE, l.v + (gap - want) * 1.5) end
        end
        if v < vt then v = math.min(vt, v + CC.ACCEL * dt) else v = math.max(math.max(0, vt), v - CC.BRAKE_MAX * dt) end
        -- overtaking decision: the whole pass must fit before any oncoming car arrives (also the ones that appear
        -- meanwhile: an item spawns SPAWN_AHEAD above us when our distance reaches its `at`)
        if in_ours and l and (l.rs - s) < 900 then
            local pass_px = (l.rs - s) + l.half + our_h * 2 + CC.MIN_GAP * 2
            local pass_t0 = pass_px / math.max(60, CC.CRUISE - l.v) + 2 * CC.LANE_TIME
            local pass_t = pass_t0 + CC.OVERTAKE_MARGIN
            local free, spare = true, 1e9
            local function check(dist, cv, half)
                local arrive = (dist - half - our_h) / (CC.CRUISE + cv)
                if arrive < pass_t then free = false end
                spare = math.min(spare, arrive - pass_t0)
            end
            for _, c in ipairs(cars) do
                if c.kind == "oncoming" and c.rs > s - 200 then check(c.rs - s, c.v, c.half) end
            end
            for j = ni, #items do
                local it = items[j]
                if it.at > s + CC.CRUISE * pass_t then break end
                if it.kind == "oncoming" then
                    -- it appears after (it.at - s) / v s, SPAWN_AHEAD above us, and closes in from there
                    local wait = (it.at - s) / math.max(v, 60)
                    check(CC.SPAWN_AHEAD + wait * it.speed, it.speed, (car_half(it.anim)))
                end
            end
            if free then
                lane, overtakes = 1, overtakes + 1
                passing = l
                reaction = math.min(reaction, spare)
            end
        elseif lane == 1 then
            -- back into our lane once we are past the car we overtake and nothing is beside or just ahead in it
            local clear = not passing or s > passing.rs + passing.half + our_h + CC.MIN_GAP
            for _, c in ipairs(cars) do
                if c.kind == "slow" and math.abs(c.rs - s) < c.half + our_h + CC.MIN_GAP then clear = false end
            end
            if clear then lane, passing = 2, nil end
        end
        s = s + v * dt
        for _, c in ipairs(cars) do
            c.rs = c.rs + (c.kind == "slow" and c.v or -c.v) * dt
            -- collisions of the ideal driver (must never happen)
            local cl = c.kind == "slow" and 2 or 1
            if cl == lane and math.abs(c.rs - s) < c.half + our_h - 4 then return false, t, overtakes, reaction end
        end
    end
    return true, t, overtakes, reaction
end
M.verify = verify

function M.generate_traffic(seed, l1_cfg)
    local rng = spawner.create_rng(seed)
    local ppm = l1_cfg.PX_PER_M
    local goal = CC.GOAL_M * ppm
    local last = goal - CC.FINISH_CLEAR_M * ppm - CC.SPAWN_AHEAD
    local chunk = CC.CHUNK_M * ppm
    local items, rerolls = {}, 0
    local c0 = CC.WARMUP_M * ppm
    while c0 < last do
        local c1 = math.min(last, c0 + chunk)
        for _ = 1, 25 do
            local cand = {}
            if rng() < CC.SLOW_CHANCE then
                cand[#cand + 1] = { kind = "slow", at = c0 + rng() * (c1 - c0) * 0.5,
                    speed = CC.CRUISE * lerp(CC.SLOW_SPEED[1], CC.SLOW_SPEED[2], rng()), anim = SAME_ANIMS[math.floor(rng() * #SAME_ANIMS) + 1] }
            end
            local n = CC.ONCOMING[1] + math.floor(rng() * (CC.ONCOMING[2] - CC.ONCOMING[1] + 1))
            for _ = 1, n do
                cand[#cand + 1] = { kind = "oncoming", at = c0 + rng() * (c1 - c0), speed = CC.ONCOMING_SPEED * (0.9 + rng() * 0.25),
                    anim = ONC_ANIMS[math.floor(rng() * #ONC_ANIMS) + 1] }
            end
            -- same-lane spacing at the moment they appear
            local all = {}
            for _, it in ipairs(items) do all[#all + 1] = it end
            for _, it in ipairs(cand) do all[#all + 1] = it end
            table.sort(all, function(a, b) return a.at < b.at end)
            local ok = true
            for i = 2, #all do
                for j = i - 1, 1, -1 do
                    if all[i].at - all[j].at > CC.MIN_CAR_GAP then break end
                    if all[i].kind == all[j].kind then ok = false end
                end
            end
            if ok and verify(all, math.min(goal, c1 + CC.SPAWN_AHEAD * 2)) then
                items = all
                break
            end
            rerolls = rerolls + 1
        end
        c0 = c0 + chunk
    end
    local ok, t, overtakes, reaction = verify(items, goal)
    local st = { cars = #items, slow = 0, oncoming = 0, rerolls = rerolls, ideal_time = t, overtakes = overtakes,
                 reaction = reaction, min_visible = 1e9 }
    for _, it in ipairs(items) do
        st[it.kind] = st[it.kind] + 1
        if it.kind == "oncoming" then st.min_visible = math.min(st.min_visible, (M.visible_time(it))) end
    end
    local need = l1_cfg.SPAWN.MIN_REACTION_S + CC.LANE_TIME
    st.passable = ok and st.min_visible >= need and (overtakes == 0 or reaction >= need)
    return items, st
end

return M
