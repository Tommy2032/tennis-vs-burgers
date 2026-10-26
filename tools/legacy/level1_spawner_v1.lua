-- level1_spawner.lua
-- Chunk-based road hazard generator of the Level 1 chase (100 m), with guaranteed passability.
-- Pure Lua (no engine API, no LuaJIT `bit`): the same file runs in the game and in the headless simulation
-- (tools/level1_spawner_sim.js runs it for 1000 seeds in a Lua VM).
--
-- The road has 4 running lanes (sim index, left to right on the screen, camera angle 0, forward = up):
--   1 left shoulder  (LEFT_SHOULDER_X)   parked cars facing the oncoming way; fries in their window reach lane 2
--   2 oncoming lane  (ONCOMING_LANE_X)   oncoming cars rush down the screen
--   3 forward lane   (FORWARD_LANE_X)    the hero starts here; manholes with the pizza; fries of lane-4 cars reach it
--   4 right shoulder (RIGHT_SHOULDER_X)  parked cars facing our way
-- Every hazard is scheduled by `at_y` = chase distance (px) at which it reaches the hero's row (for fries: its car's).
--
-- Hazard list entries:
--   { kind = "parked_car",   lane = 1 | 4, x, at_y, anim }
--   { kind = "fries",        lane = 2 | 3 (the lane it reaches), car_lane = 1 | 4, x, at_y (= its car's), win_dy,
--                            anim (= its car's: the art is drawn in that model's window) }
--   { kind = "oncoming_car", lane = 2, x, at_y, anim, speed }
--   { kind = "pizza",        lane = 3, x, at_y }
--
-- The model of the hero (cfg.HERO, from player.script / player.go): he runs at the constant scroll speed (he cannot stop or
-- slow down, so a route never makes him wait and the burgers behind him never close in: nothing in the chase pushes him
-- back); laterally he follows the finger with player.script's controller, simulated here for the lane-change times.
-- Each hazard blocks a lane for a time window: a car while its box overlaps the hero's box along the road, the fries while
-- its hands are out (the hands follow the hero only REACH_DY along the road), the pizza from its trigger to the end of its
-- grab. A spacetime search over DT steps finds a route: a lane change crosses every lane in between, all of them free for
-- its whole duration, and two lane changes are at least SPAWN.MIN_REACTION_S apart (time to see the next hazard). Windows
-- are widened by SPAWN.MIN_MARGIN s on both sides, so a route never needs frame-perfect timing.
-- Extra rules (checked for every candidate chunk and once more for the whole level, see M.validate):
--   * at no time are all 4 lanes blocked;
--   * a pizza attack and a fries grab on different lanes never overlap in time;
--   * around a pizza attack (+-SPAWN.PIZZA_BYPASS_S) the oncoming lane (its bypass) is free of cars and fries;
--   * every hazard is readable (on screen / telegraphed) at least MIN_REACTION_S + one lane change before it is dangerous;
--   * nothing dangerous after GOAL_M - FINISH_CLEAR_M (the way to the red sedan and its boarding zone is free);
--   * after 2-3 dense chunks a light one.
local M = {}

-- Park-Miller "minimal standard" PRNG: exact in doubles, identical in LuaJIT, Lua 5.1 (HTML5) and the simulation VM
function M.create_rng(seed)
    local s = math.floor(math.abs(seed or 1)) % 2147483646 + 1
    return function()
        s = (s * 16807) % 2147483647
        return (s - 1) / 2147483646
    end
end

local LANE_W = 151.2
local DT = 0.05

-- Time (s) for the hero to move k lanes and settle there: player.script's update() at 60 fps (desired speed =
-- to_target * MOVE_GAIN capped by MAX_V; ACCEL while speeding up in the same direction, DECEL otherwise - also from rest).
local move_cache = {}
function M.lane_move_time(k, hero)
    if k == 0 then return 0 end
    local key = k .. ":" .. hero.MOVE_GAIN
    if move_cache[key] then return move_cache[key] end
    local dt, x, v, t = 1 / 60, 0, 0, 0
    local target = k * LANE_W
    while t < 5 do
        t = t + dt
        local to = target - x
        local desired = math.max(-hero.MAX_V, math.min(hero.MAX_V, to * hero.MOVE_GAIN))
        local speeding_up = desired * v > 0 and math.abs(desired) > math.abs(v)
        local max_dv = (speeding_up and hero.ACCEL or hero.DECEL) * dt
        v = v + math.max(-max_dv, math.min(max_dv, desired - v))
        x = x + v * dt
        if (v > 0 and x > target) or (math.abs(to) < 0.3 and math.abs(v) < 20) then x, v = target, 0 end
        -- settled: the hero's box is inside the target lane and he is no longer moving fast
        if math.abs(target - x) < 2 then break end
    end
    move_cache[key] = t
    return t
end

-- half length (px along the road) of a car's collision box (l1_hazard_car.go: half 38 x 65 art px) at its game scale
local function car_half_len(cfg, anim, is_bus)
    return 65 * cfg.car_scale(anim, is_bus)
end

-- the hero's box along the road relative to his go y: [lo, hi]
local function hero_span(cfg)
    local H = cfg.HERO
    return H.HIT_DY - H.HIT_HALF_H, H.HIT_DY + H.HIT_HALF_H
end

-- Danger windows of one hazard: calls mark(lane, t0, t1, warn_t, kind) with hero times in seconds
-- (warn_t = when it becomes readable: on screen, or the start of its telegraph)
function M.hazard_windows(hz, cfg, mark)
    local v = cfg.ESCAPE.SCROLL_SPEED
    local lo, hi = hero_span(cfg)
    local vis = cfg.SPAWN.VISIBLE_DY
    if hz.kind == "parked_car" then
        local hl = car_half_len(cfg, hz.anim)
        mark(hz.lane, (hz.at_y - hl - hi) / v, (hz.at_y + hl - lo) / v, (hz.at_y - vis) / v, hz.kind)
    elseif hz.kind == "oncoming_car" then
        local hl = car_half_len(cfg, hz.anim)
        local rel = v + (hz.speed or 420.0)
        local t = hz.at_y / v
        mark(2, t - (hl + hi) / rel, t + (hl - lo) / rel, t - vis / rel, hz.kind)
    elseif hz.kind == "fries" then
        local F = cfg.FRIES
        local g = cfg.fries_geometry(hz.car_lane)
        local wy = hz.at_y + hz.win_dy            -- window row passes the hero's row at wy / v
        -- the hands reach the hero's box only while the window row is within this of the box centre
        local reach = F.REACH_DY + F.HAND_GAP * 0.5 + F.HAND_R + cfg.HERO.HIT_HALF_H
        local g0 = (wy - cfg.HERO.HIT_DY - reach) / v
        local g1 = (wy - cfg.HERO.HIT_DY + reach) / v
        local t_trig = (wy - F.TRIGGER_DY) / v
        local t_tel = t_trig + F.ATTACK_DELAY      -- telegraph of the first attack
        -- readable: it leans out of the window from the moment its car is on screen; counted (conservatively) from
        -- the trigger, as when it still rose out of the window
        local warn = t_trig
        for _ = 1, 4 do
            local a0 = t_tel + F.TELEGRAPH_TIME
            local a1 = a0 + g.reach_t + F.HOLD_TIME + g.retract_t
            local w0, w1 = math.max(a0, g0), math.min(a1, g1)
            if w0 < w1 then mark(hz.lane, w0, w1, warn, hz.kind) end
            -- another attack after COOLDOWN while the window is still in trigger range
            local nt = a1 + F.COOLDOWN
            local dy = wy - v * nt
            if dy > F.TRIGGER_DY or dy < -F.REACH_BEHIND then break end
            t_tel, warn = nt, nt
        end
    elseif hz.kind == "pizza" then
        local P = cfg.PIZZA
        local t_trig = (hz.at_y - P.REACH_Y - v * P.GRAB_WINDOW) / v
        mark(3, t_trig, t_trig + P.GRAB_WINDOW + P.GRAB_ACTIVE, (hz.at_y - P.ALERT_CELLS * P.CELL_PX) / v, hz.kind)
    end
end

-- blocked[step][lane] for a hazard list; margin (s) widens every window on both sides
local function build_blocked(hazards, n, cfg, margin)
    local blocked = {}
    for s = 1, n do blocked[s] = { false, false, false, false } end
    local function mark(lane, t0, t1)
        local s0 = math.max(1, math.floor((t0 - margin) / DT) + 1)
        local s1 = math.min(n, math.ceil((t1 + margin) / DT) + 1)
        for s = s0, s1 do blocked[s][lane] = true end
    end
    for _, hz in ipairs(hazards) do M.hazard_windows(hz, cfg, mark) end
    return blocked
end

-- Spacetime search. Returns true if the hero (starting in lane 3) can get through every hazard up to max_px.
-- p: { margin = s, reaction = s (min time between two lane changes), want_path = bool }
local function passable(hazards, max_px, cfg, p)
    local v = cfg.ESCAPE.SCROLL_SPEED
    local n = math.ceil(max_px / v / DT) + 2
    local blocked = build_blocked(hazards, n, cfg, p.margin or 0)
    if blocked[1][3] then return false end
    local steps = {}          -- steps needed to move k lanes
    for k = 1, 3 do steps[k] = math.max(1, math.ceil(M.lane_move_time(k, cfg.HERO) / DT)) end
    local react = math.ceil((p.reaction or 0) / DT)
    -- dwell[s][l]: the hero can be in lane l at step s, having arrived dwell steps ago (-1: cannot). More dwell is never
    -- worse (it allows the next move sooner), so keeping the largest one per (step, lane) is exact.
    local dwell = { [1] = { -1, -1, 1e6, -1 } }
    local from = { [1] = {} }
    for s = 2, n do
        local row, any, frow = {}, false, {}
        for b = 1, 4 do
            local best = -1
            if not blocked[s][b] then
                if dwell[s - 1][b] >= 0 then best = dwell[s - 1][b] + 1; frow[b] = { s - 1, b } end
                for a = 1, 4 do
                    if a ~= b then
                        local k = math.abs(a - b)
                        local s0 = s - steps[k]
                        if s0 >= 1 and dwell[s0][a] >= react and best < 0 then
                            local lo, hi = math.min(a, b), math.max(a, b)
                            local clear = true
                            for q = s0, s do
                                for l = lo, hi do
                                    if blocked[q][l] then clear = false break end
                                end
                                if not clear then break end
                            end
                            if clear then best = 0; frow[b] = { s0, a } end
                        end
                    end
                end
            end
            row[b] = best
            any = any or best >= 0
        end
        if not any then return false end
        dwell[s] = row
        from[s] = frow
    end
    if not p.want_path then return true end
    -- one safe route: { { t = start of a lane change (s), lane = target lane }, ... } (prefers ending in lane 3)
    local lane
    for _, l in ipairs({ 3, 2, 4, 1 }) do if dwell[n][l] >= 0 then lane = l break end end
    local moves, s = {}, n
    while s > 1 do
        local f = from[s][lane]
        if f[2] ~= lane then table.insert(moves, 1, { t = (f[1] - 1) * DT, lane = lane }) end
        s, lane = f[1], f[2]
    end
    return true, moves
end
M.passable = passable

-- a safe route through a generated level (used by the test autopilot): list of { t, lane }, or nil
function M.safe_route(hazards, cfg)
    local ok, moves = passable(hazards, cfg.LEVEL.GOAL_M * cfg.PX_PER_M, cfg,
        { margin = 0.15, reaction = cfg.SPAWN.MIN_REACTION_S, want_path = true })
    return ok and moves or nil
end

-- widest window widening (s) that is still passable (with the reaction rule): the level's reaction reserve
function M.reaction_margin(hazards, max_px, cfg)
    local q = { margin = 0, reaction = cfg.SPAWN.MIN_REACTION_S }
    if not passable(hazards, max_px, cfg, q) then return -1 end
    local lo, hi = 0, 1.0
    for _ = 1, 10 do
        q.margin = (lo + hi) * 0.5
        if passable(hazards, max_px, cfg, q) then lo = q.margin else hi = q.margin end
    end
    return lo
end

-- The extra rules (see the header). Returns ok, reason, info { min_warn = s }.
function M.validate(hazards, cfg, end_t)
    local sc = cfg.SPAWN
    local wins = {}
    local min_warn = 1e9
    local need_warn = sc.MIN_REACTION_S + M.lane_move_time(1, cfg.HERO)
    for _, hz in ipairs(hazards) do
        M.hazard_windows(hz, cfg, function(lane, t0, t1, warn, kind)
            wins[#wins + 1] = { lane = lane, t0 = t0, t1 = t1, kind = kind }
            min_warn = math.min(min_warn, t0 - warn)
        end)
    end
    if min_warn < need_warn then return false, "warning", { min_warn = min_warn } end
    for _, a in ipairs(wins) do
        if end_t and a.t1 > end_t then return false, "finish", { min_warn = min_warn } end
        if a.kind == "pizza" then
            for _, b in ipairs(wins) do
                -- the bypass (oncoming lane) is free around the attack
                if b.lane == 2 and b.t0 < a.t1 + sc.PIZZA_BYPASS_S and b.t1 > a.t0 - sc.PIZZA_BYPASS_S then
                    return false, "pizza_bypass", { min_warn = min_warn }
                end
                -- no fries grab on another lane at the same time
                if b.kind == "fries" and b.lane ~= a.lane and b.t0 < a.t1 + sc.MIN_MARGIN and b.t1 > a.t0 - sc.MIN_MARGIN then
                    return false, "pizza_fries", { min_warn = min_warn }
                end
            end
        end
    end
    -- never all 4 lanes at once (with the margin)
    if #wins > 0 then
        local v = cfg.ESCAPE.SCROLL_SPEED
        local t_max = 0
        for _, w in ipairs(wins) do t_max = math.max(t_max, w.t1) end
        local n = math.ceil(t_max / DT) + 4
        local blocked = build_blocked(hazards, n, cfg, sc.MIN_MARGIN)
        for s = 1, n do
            local b = blocked[s]
            if b[1] and b[2] and b[3] and b[4] then return false, "all_lanes", { min_warn = min_warn } end
        end
    end
    return true, nil, { min_warn = min_warn }
end

local PARKED_R = { "sedan_normal", "lancer_normal", "hatchback_normal", "ignis_brown_damaged" }
local FACING_DOWN = { "sedan_oncoming", "lancer_oncoming", "hatchback_oncoming", "ignis_brown_oncoming" }

local function pick(rng, list) return list[math.floor(rng() * #list) + 1] end

-- one random hazard group at at_y (1 or 2 entries); kinds are weighted by SPAWN.WEIGHTS
local function make_group(rng, at_y, cfg)
    local sc, LX, F = cfg.SPAWN, cfg.LANES, cfg.FRIES
    local w = sc.WEIGHTS
    local order = { "oncoming", "parked_r", "parked_l", "fries_r", "fries_l", "pizza" }
    local total = 0
    for _, k in ipairs(order) do total = total + (w[k] or 0) end
    local r = rng() * total
    local kind = order[#order]
    for _, k in ipairs(order) do
        r = r - (w[k] or 0)
        if r < 0 then kind = k break end
    end
    if kind == "oncoming" then
        local sp = sc.ONCOMING_SPEED * (0.9 + rng() * 0.25)
        return { { kind = "oncoming_car", lane = 2, x = LX.ONCOMING_LANE_X, at_y = at_y, anim = pick(rng, FACING_DOWN), speed = sp } }
    elseif kind == "parked_r" then
        return { { kind = "parked_car", lane = 4, x = LX.RIGHT_SHOULDER_X, at_y = at_y, anim = pick(rng, PARKED_R) } }
    elseif kind == "parked_l" then
        return { { kind = "parked_car", lane = 1, x = LX.LEFT_SHOULDER_X, at_y = at_y, anim = pick(rng, FACING_DOWN) } }
    elseif kind == "pizza" then
        return { { kind = "pizza", lane = 3, x = LX.FORWARD_LANE_X, at_y = at_y } }
    end
    -- a parked car with the fries in its road-side window (the front of a right-shoulder car is up, of a left one down)
    local car_lane = kind == "fries_r" and 4 or 1
    local g = cfg.fries_geometry(car_lane)
    local car = { kind = "parked_car", lane = car_lane, x = g.car_x, at_y = at_y,
                  anim = pick(rng, car_lane == 4 and PARKED_R or FACING_DOWN) }
    return { car, { kind = "fries", lane = g.target_lane, car_lane = car_lane, x = g.win_x, at_y = at_y, anim = car.anim,
                    win_dy = (car_lane == 4 and 1 or -1) * F.WINDOW_DY } }
end

-- min distance along the road between two objects that stand in the same lane (fries belong to their car)
local function gap_ok(list, cand, min_gap)
    for _, c in ipairs(cand) do
        if c.kind ~= "fries" then
            for _, h in ipairs(list) do
                if h.kind ~= "fries" and h.lane == c.lane and math.abs(h.at_y - c.at_y) < min_gap then return false end
            end
        end
    end
    return true
end

-- hazards (not objects) of a list: a car with fries counts once, as fries
local function count(list)
    local st = { hazards = 0, fries = 0, pizza = 0, oncoming = 0, parked = 0 }
    local with_fries = {}
    for _, h in ipairs(list) do if h.kind == "fries" then with_fries[h.at_y .. ":" .. h.car_lane] = true end end
    for _, h in ipairs(list) do
        if h.kind == "fries" then st.fries = st.fries + 1
        elseif h.kind == "pizza" then st.pizza = st.pizza + 1
        elseif h.kind == "oncoming_car" then st.oncoming = st.oncoming + 1
        elseif not with_fries[h.at_y .. ":" .. h.lane] then st.parked = st.parked + 1 end
    end
    st.hazards = st.fries + st.pizza + st.oncoming + st.parked
    return st
end
M.count = count

local function concat(a, b)
    local all = {}
    for _, h in ipairs(a) do all[#all + 1] = h end
    for _, h in ipairs(b) do all[#all + 1] = h end
    return all
end

-- Hazard schedule for the Level 1 chase. Returns the list (sorted by at_y) and stats
-- { hazards, fries, pizza, oncoming, parked, objects, margin, min_warn, fallbacks, passable, valid, reason }.
function M.generate_level(seed, cfg)
    local sc = cfg.SPAWN
    local rng = M.create_rng(seed)
    local v = cfg.ESCAPE.SCROLL_SPEED
    local px_per_m = cfg.PX_PER_M
    local goal_px = cfg.LEVEL.GOAL_M * px_per_m
    local start_px = sc.WARMUP_M * px_per_m
    local end_px = goal_px - sc.FINISH_CLEAR_M * px_per_m       -- nothing dangerous after this: the way to the sedan is free
    local end_t = end_px / v
    local chunk_px = sc.CHUNK_M * px_per_m
    local p = { margin = sc.MIN_MARGIN, reaction = sc.MIN_REACTION_S }

    local hazards, dense, fallbacks = {}, 0, 0
    local dense_limit = sc.DENSE_RUN[1] + math.floor(rng() * (sc.DENSE_RUN[2] - sc.DENSE_RUN[1] + 1))
    local cur = start_px
    while cur < end_px - 60 do
        local c0, c1 = cur, math.min(end_px, cur + chunk_px)
        local progress = (c0 - start_px) / math.max(1, end_px - start_px)
        local breather = dense >= dense_limit
        local g = breather and sc.GROUPS_LIGHT or (progress < sc.EASY_FRAC and sc.GROUPS_EASY or sc.GROUPS_DENSE)

        local placed = false
        for att = 1, 40 do
            local want = g[1] + math.floor(rng() * (g[2] - g[1] + 1))
            if att > 28 then want = math.max(1, want - 1) end      -- too tight: one group less
            local cand = {}
            local fit = true
            for _ = 1, want do
                local at = c0 + 40 + rng() * math.max(20, c1 - c0 - 80)
                local grp = make_group(rng, at, cfg)
                if gap_ok(hazards, grp, sc.MIN_SAME_LANE_GAP) and gap_ok(cand, grp, sc.MIN_SAME_LANE_GAP) then
                    for _, h in ipairs(grp) do cand[#cand + 1] = h end
                else
                    fit = false
                end
            end
            if fit and #cand > 0 then
                local all = concat(hazards, cand)
                if M.validate(all, cfg, end_t) and passable(all, c1 + 400, cfg, p) then
                    hazards = all
                    placed = true
                    break
                end
            end
        end
        if not placed then
            -- safe fallback: one parked car on a shoulder in the middle of the chunk (if it fits)
            for _, lane in ipairs({ 4, 1 }) do
                local car = { kind = "parked_car", lane = lane, x = lane == 4 and cfg.LANES.RIGHT_SHOULDER_X or cfg.LANES.LEFT_SHOULDER_X,
                              at_y = (c0 + c1) * 0.5, anim = lane == 4 and PARKED_R[1] or FACING_DOWN[1] }
                local all = concat(hazards, { car })
                if gap_ok(hazards, { car }, sc.MIN_SAME_LANE_GAP) and M.validate(all, cfg, end_t) and passable(all, c1 + 400, cfg, p) then
                    hazards = all
                    break
                end
            end
            fallbacks = fallbacks + 1
        end
        if breather then
            dense = 0
            dense_limit = sc.DENSE_RUN[1] + math.floor(rng() * (sc.DENSE_RUN[2] - sc.DENSE_RUN[1] + 1))
        else
            dense = dense + 1
        end
        cur = cur + chunk_px
    end

    table.sort(hazards, function(a, b)
        if a.at_y ~= b.at_y then return a.at_y < b.at_y end
        return a.kind == "parked_car" and b.kind ~= "parked_car"     -- a car before its fries
    end)
    local st = count(hazards)
    st.objects = #hazards
    st.fallbacks = fallbacks
    local ok, reason, info = M.validate(hazards, cfg, end_t)
    st.valid, st.reason, st.min_warn = ok, reason, info.min_warn
    st.margin = M.reaction_margin(hazards, goal_px, cfg)
    st.passable = st.margin >= 0 and ok
    return hazards, st
end

return M
