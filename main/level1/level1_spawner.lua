-- level1_spawner.lua
-- Road hazard generator of the Level 1 chase (100 m). The rules, windows and checks live in l1_rules.lua (shared with the
-- game's runtime net and with tools/level1_safe_sim.js, which runs this very file in a Lua VM for thousands of seeds).
--
-- TWO PARTS.
--   1. THE TEACHING ZONE (0 .. TUTORIAL.TRAIL_M). No dice for the order: cfg.TUTORIAL.LESSONS lists the hazard groups in the
--      order they are met (parked car, fries on the right shoulder, fries on the left shoulder, pizza, oncoming car, a small
--      exam). Each one is placed so that the calm gap from the previous one is gap_s (+- a seeded jitter); the parked car's
--      side, the car models and the exact gaps are the seed's. A fries car is a dead end for anyone already on its shoulder
--      (the hands close the only way out), so where the dead-end rule says so a plain parked car stands right in front of it.
--   2. THE VARIED PART (zone .. GOAL - FINISH_CLEAR_M). A plan of events (all five types at least once, in random order,
--      never three of one type in a row, gaps shrinking = a ramp up) is placed one by one at the first spot where every
--      fairness rule holds, and the closure rule (every state the hero can reach by ANY admissible choice must have a way
--      on) is kept for the whole level. A level that does not hold the variety rules (5 types, 3 different combinations of
--      two types close together) is thrown away and generated again with the next attempt of the same seed.
-- THE TRAIL. When the level is finished, l1_rules.safest_route computes the safest route through all of it; its first
-- TRAIL_M metres are the trail the game draws (the only guidance), the whole route is what the corridor bot of the tests follows.-- Everything is scheduled by DISTANCE (at_y = chase distance when the hazard reaches the hero's row): the hero cannot stop
-- (the road scrolls at a constant speed), so a late player never shifts an attack onto the route.
--
-- The road has 4 running lanes (sim index, left to right on the screen, camera angle 0, forward = up):
--   1 left shoulder  (LEFT_SHOULDER_X)   parked cars facing the oncoming way; fries in their window reach lane 2
--   2 oncoming lane  (ONCOMING_LANE_X)   oncoming cars rush down the screen
--   3 forward lane   (FORWARD_LANE_X)    the hero starts here; manholes with the pizza; fries of lane-4 cars reach it
--   4 right shoulder (RIGHT_SHOULDER_X)  parked cars facing our way
--
-- Hazard list entries:
--   { kind = "parked_car",   lane = 1 | 4, x, at_y, anim }
--   { kind = "fries",        lane = 2 | 3 (the lane it reaches), car_lane = 1 | 4, x, at_y (= its car's), win_dy,
--                            anim (= its car's: the art is drawn in that model's window) }
--   { kind = "oncoming_car", lane = 2, x, at_y, anim, speed }
--   { kind = "pizza",        lane = 3, x, at_y }
-- Every entry has `id` = its index in the sorted list (the runtime net's key); the teaching zone's entries also carry
-- `lesson` (a..f) and `lesson_id`.
--
-- Extra rules (l1_rules.validate_add): a pizza attack and a fries grab on different lanes never overlap in time; around a
-- pizza attack (+-PIZZA_BYPASS_S) the oncoming lane (its bypass) is free; every hazard is readable at least
-- MIN_REACTION_S + one lane change before it is dangerous; nothing dangerous after GOAL_M - FINISH_CLEAR_M.
local rules = require "main.level1.l1_rules"

local M = {}
local DT = rules.DT

M.create_rng = rules.create_rng
M.lane_move_time = rules.lane_move_time
M.hazard_windows = rules.hazard_windows
M.passable = rules.passable
M.reaction_margin = rules.reaction_margin
M.windows_of = rules.windows_of

-- a safe route through a generated level (used by the test autopilot): list of { t, lane }, or nil
function M.safe_route(hazards, cfg)
    local ok, moves = rules.passable(hazards, cfg.LEVEL.GOAL_M * cfg.PX_PER_M, cfg,
        { margin = 0.15, reaction = cfg.SPAWN.MIN_REACTION_S, want_path = true })
    return ok and moves or nil
end

-- the extra rules for a complete list (see the header); returns ok, reason, info { min_warn = s }
function M.validate(hazards, cfg, end_t)
    local wins, min_warn = {}, 1e9
    for _, hz in ipairs(hazards) do
        for _, w in ipairs(rules.windows_of(hz, cfg)) do
            wins[#wins + 1] = w
            min_warn = math.min(min_warn, w.t0 - w.warn)
        end
    end
    local ok, why = rules.validate_add({}, wins, cfg, end_t)
    if not ok then return false, why, { min_warn = min_warn } end
    local v = cfg.ESCAPE.SCROLL_SPEED
    local n = math.ceil(cfg.LEVEL.GOAL_M * cfg.PX_PER_M / v / DT) + 80
    local blocked = rules.blocked_of(hazards, n, cfg, cfg.SPAWN.MIN_MARGIN)
    local fok, fs = rules.free_lanes_ok(blocked, 1, n, cfg)
    if not fok then
        return false, "free_lanes_step_" .. tostring(fs), { min_warn = min_warn }
    end
    return true, nil, { min_warn = min_warn }
end

local PARKED_R = { "sedan_normal", "lancer_normal", "hatchback_normal", "ignis_brown_damaged" }
local FACING_DOWN = { "sedan_oncoming", "lancer_oncoming", "hatchback_oncoming", "ignis_brown_oncoming" }
local KINDS = { "oncoming", "parked_r", "parked_l", "fries_r", "fries_l", "pizza" }
-- the five hazard types of the variety rules (a car with fries is "fries", a parked_r / parked_l is "parked")
local TYPES = { "parked", "fries_l", "fries_r", "pizza", "oncoming" }

local function pick(rng, list) return list[math.floor(rng() * #list) + 1] end

local function pick_weighted(rng, w, list)
    local total = 0
    for _, k in ipairs(list) do total = total + (w[k] or 0) end
    local r = rng() * total
    for _, k in ipairs(list) do
        r = r - (w[k] or 0)
        if r < 0 then return k end
    end
    return list[#list]
end

-- one hazard group at at_y (1 or 2 entries); `kind` = oncoming | parked_r | parked_l | fries_r | fries_l | pizza
local function make_group(rng, at_y, cfg, kind)
    local sc, LX, F = cfg.SPAWN, cfg.LANES, cfg.FRIES
    if kind == "oncoming" then
        local sp = sc.ONCOMING_SPEED * (0.94 + rng() * 0.08)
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

-- min distance along the road: same lane gap, opposite shoulder car stagger, and fries stagger
local function gap_ok(list, cand, sc)
    local min_gap = sc.MIN_SAME_LANE_GAP or 360.0
    local opp_stagger = sc.OPPOSITE_STAGGER_PX or 380.0
    local fries_stagger = sc.FRIES_STAGGER_PX or 380.0

    for _, c in ipairs(cand) do
        local c_shoulder = (c.lane == 1 or c.lane == 4) and c.lane or c.car_lane
        for _, h in ipairs(list) do
            -- Same lane gap for parked / oncoming
            if c.kind ~= "fries" and h.kind ~= "fries" and h.lane == c.lane then
                if math.abs(h.at_y - c.at_y) < min_gap then return false end
            end
            -- Opposite shoulder parked cars must never overlap in distance (minimum stagger OPPOSITE_STAGGER_PX)
            local h_shoulder = (h.lane == 1 or h.lane == 4) and h.lane or h.car_lane
            if c_shoulder and h_shoulder and ((c_shoulder == 1 and h_shoulder == 4) or (c_shoulder == 4 and h_shoulder == 1)) then
                if math.abs(h.at_y - c.at_y) < opp_stagger then return false end
            end
            -- Fries stagger (fries_l and fries_r must never overlap in distance)
            if c.kind == "fries" and h.kind == "fries" and c.lane ~= h.lane then
                if math.abs(h.at_y - c.at_y) < fries_stagger then return false end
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

-- copy of the frontier (sets of the steps >= from)
local function copy_sets(sets, from)
    local out = {}
    for s, set in pairs(sets) do
        if s >= from then
            local c = {}
            for k in pairs(set) do c[k] = true end
            out[s] = c
        end
    end
    return out
end

-- ── hazard events (the unit of the lessons and of the variety rules) ────────
-- one event per hazard group: a car with fries is "fries_l" / "fries_r", a plain parked car "parked". Its time span is the
-- span of the windows in the driving lanes (2-3), or of all of them when it has none (a plain parked car).
local function span_of(hzs, cfg)
    local t0, t1, a0, a1 = 1e9, -1e9, 1e9, -1e9
    for _, hz in ipairs(hzs) do
        for _, w in ipairs(rules.windows_of(hz, cfg)) do
            a0, a1 = math.min(a0, w.t0), math.max(a1, w.t1)
            if w.lane == 2 or w.lane == 3 then t0, t1 = math.min(t0, w.t0), math.max(t1, w.t1) end
        end
    end
    if t1 < t0 then return a0, a1 end
    return t0, t1
end

function M.events_of(hazards, cfg)
    local with_fries = {}
    for _, h in ipairs(hazards) do if h.kind == "fries" then with_fries[h.at_y .. ":" .. h.car_lane] = h end end
    local ev = {}
    for _, h in ipairs(hazards) do
        local ty, grp = nil, { h }
        if h.kind == "fries" then ty = h.car_lane == 4 and "fries_r" or "fries_l"
        elseif h.kind == "pizza" then ty = "pizza"
        elseif h.kind == "oncoming_car" then ty = "oncoming"
        elseif not with_fries[h.at_y .. ":" .. h.lane] then ty = "parked" end
        if ty then
            local t0, t1 = span_of(grp, cfg)
            ev[#ev + 1] = { type = ty, hz = h, at_y = h.at_y, t0 = t0, t1 = t1, lesson = h.lesson, lesson_id = h.lesson_id }
        end
    end
    table.sort(ev, function(a, b) return a.t0 < b.t0 end)
    return ev
end

-- the variety rules over the events from `from_px` on: { types (set), per_type, n, max_run, combos (keys), n_combos, ok }
-- A combination = two events of different types one after the other with at most VARIETY.COMBO_GAP_S between them.
function M.variety_report(hazards, cfg, from_px)
    local VR = cfg.SPAWN.VARIETY
    local evs = {}
    for _, e in ipairs(M.events_of(hazards, cfg)) do
        if e.at_y >= from_px then evs[#evs + 1] = e end
    end
    local r = { n = #evs, types = {}, per_type = {}, max_run = 0, combos = {}, n_combos = 0 }
    for _, ty in ipairs(TYPES) do r.per_type[ty] = 0 end
    local run = 0
    for i, e in ipairs(evs) do
        r.types[e.type] = true
        r.per_type[e.type] = r.per_type[e.type] + 1
        run = (i > 1 and evs[i - 1].type == e.type) and run + 1 or 1
        r.max_run = math.max(r.max_run, run)
        local nx = evs[i + 1]
        if nx and nx.type ~= e.type and nx.t0 - e.t1 <= VR.COMBO_GAP_S then
            local a, b = e.type, nx.type
            if a > b then a, b = b, a end
            if not r.combos[a .. "+" .. b] then r.combos[a .. "+" .. b] = true; r.n_combos = r.n_combos + 1 end
        end
    end
    local all = true
    for _, ty in ipairs(TYPES) do if not r.types[ty] then all = false end end
    r.all_types = all
    r.ok = all and r.max_run <= VR.MAX_SAME_RUN and r.n_combos >= VR.MIN_COMBOS
    return r
end

-- the teaching zone's order check: every lesson of cfg.TUTORIAL.LESSONS appears, in that order, with the kind the table asks
-- for. Returns ok, the smallest calm gap (s) between a lesson and the one before it, and the same without the entries that
-- follow the passive parked car (it never attacks, so the gap after it is only the room the next car needs)
function M.lessons_report(hazards, cfg)
    local TC = cfg.TUTORIAL
    local by_id = {}
    for _, e in ipairs(M.events_of(hazards, cfg)) do
        if e.lesson_id then by_id[e.lesson_id] = e end
    end
    local ok, prev, min_gap, min_active = true, nil, 1e9, 1e9
    local want = { parked = "parked", fries_r = "fries_r", fries_l = "fries_l", pizza = "pizza", oncoming = "oncoming",
                   parked_r = "parked", parked_l = "parked" }
    for _, L in ipairs(TC.LESSONS) do
        local e = by_id[L.id]
        if not e or e.type ~= want[L.kind] then ok = false
        elseif prev then
            if e.t0 < prev.t1 then ok = false end                -- out of order
            min_gap = math.min(min_gap, e.t0 - prev.t1)
            if prev.type ~= "parked" then min_active = math.min(min_active, e.t0 - prev.t1) end
        end
        prev = e or prev
    end
    return ok, min_gap, min_active
end
local function lerp(a, b, k) return a + (b - a) * k end

-- Hazard schedule for the Level 1 chase. Returns the list (sorted by at_y), stats and the safest route of the whole run\n-- (lane-by-time moves; the trail is its first TRAIL_M metres).
-- stats { hazards, fries, pizza, oncoming, parked, objects, margin, min_warn, fallbacks, passable, valid, reason,
--         traps (dead ends reachable by admissible choices), corridor_ok, moves (lane changes of the whole route),
--         route (the trail), zone / varied (counts per section), variety, lessons_ok, lesson_gap_min, attempts }
local function build(seed, attempt, cfg)
    local sc, TC = cfg.SPAWN, cfg.TUTORIAL
    local VR = sc.VARIETY
    local rng = rules.create_rng(seed + attempt * 104729)
    local ctx = rules.context(cfg)
    local v = ctx.v
    local px_per_m = cfg.PX_PER_M
    local goal_px = cfg.LEVEL.GOAL_M * px_per_m
    local end_px = goal_px - sc.FINISH_CLEAR_M * px_per_m       -- nothing dangerous after this: the way to the sedan is free
    local end_t = end_px / v
    local zone_px = TC.TRAIL_M * px_per_m
    local zone_t = zone_px / v
    local n = math.ceil(goal_px / v / DT) + 80
    local margin = sc.MIN_MARGIN
    local rejected = { corridor = 0, rules = 0, trap = 0, gap = 0 }
    local hazards, wins_all = {}, {}
    -- a failed attempt returns nil, reason; M.last_fail keeps what it had placed (for the tools)
    local function fail(why)
        M.last_fail = { why = why, hazards = hazards, rejected = rejected }
        return nil, why
    end

    local function windows_of_group(grp)
        local cw = {}
        for _, hz in ipairs(grp) do
            for _, w in ipairs(rules.windows_of(hz, cfg)) do cw[#cw + 1] = w end
        end
        return cw
    end
    local function commit(grp, cw)
        for _, w in ipairs(cw) do wins_all[#wins_all + 1] = w end
        for _, hz in ipairs(grp) do hazards[#hazards + 1] = hz end
    end

    -- the closure variants: the dead-end check runs under three widenings of the windows (the generation margin and
    -- thinner ones): a different widening changes which lanes a player dares to enter, and the level must be free of traps
    -- in all of them
    local margins = { margin, 0.15, sc.MIN_MARGIN_THIN or 0.10 }
    local V = {}
    for i, m in ipairs(margins) do
        V[i] = { m = m, blocked = rules.new_blocked(n), sets = { [1] = { [rules.state_key(3, ctx.R)] = true } } }
    end
    local front = 1
    local function advance(t)
        local f_target = math.max(1, math.floor((t - sc.LOOK_BACK_S) / DT) + 1)
        if f_target > front then
            for _, var in ipairs(V) do rules.closure(ctx, var.blocked, var.sets, front, f_target, n) end
            front = f_target
        end
    end

    -- a group is accepted only if: its windows start late enough, keep every rule
    -- and leave no dead end (a player who dodged "the wrong way" must still have a way on)
    local in_zone = true
    local function try_place(grp)
        local cw = windows_of_group(grp)
        local s_hi = 0
        for _, w in ipairs(cw) do
            local s0, s1 = rules.step_range(w, margin, n)
            if s0 < front + ctx.R + ctx.MA + 8 then
                rejected.corridor = rejected.corridor + 1
                return false
            end
            if s1 > s_hi then s_hi = s1 end
        end
        if not rules.validate_add(wins_all, cw, cfg, end_t, in_zone and { max_screen = TC.MAX_SCREEN } or nil) then rejected.rules = rejected.rules + 1; return false end
        local dead
        for _, var in ipairs(V) do
            for _, w in ipairs(cw) do rules.mark(var.blocked, n, w, var.m, 1) end
            if not dead then
                local s_to = math.min(n, s_hi + math.ceil(sc.LOOK_AHEAD_S / DT))
                if not rules.free_lanes_ok(var.blocked, front, s_to, n, cfg) then
                    dead = true
                else
                    dead = rules.closure(ctx, var.blocked, copy_sets(var.sets, front), front, s_to, n, { stop = true })
                end
            end
        end
        if dead then
            for _, var in ipairs(V) do for _, w in ipairs(cw) do rules.mark(var.blocked, n, w, var.m, -1) end end
            rejected.trap = rejected.trap + 1
            return false
        end
        commit(grp, cw)
        return true
    end

    -- ── 1. the teaching zone ──
    local cursor
    for _, L in ipairs(TC.LESSONS) do
        local kind = L.kind
        if kind == "parked" then kind = rng() < 0.5 and "parked_r" or "parked_l" end
        local jit = (rng() * 2 - 1) * TC.GAP_JITTER_S
        local T = cursor and (cursor + (L.gap_s or 0) + jit) or (TC.START_S + math.abs(jit))
        advance(cursor or 0)
        -- A fries car is a dead end for anyone already standing on its shoulder (the hands close the only way out 0.65 s
        -- after the car arrives), unless that shoulder is blocked before it. So a fries lesson is tried alone first; if the
        -- dead-end rule says no, a plain parked car (known from lesson a) stands right in front of it on the same shoulder.
        local variants = (kind == "fries_r" or kind == "fries_l") and { false, true } or { false }
        local placed = false
        for _, with_support in ipairs(variants) do
            local grp = make_group(rng, 0, cfg, kind)
            local sup
            if with_support then
                sup = make_group(rng, 0, cfg, kind == "fries_r" and "parked_r" or "parked_l")[1]
                grp[#grp + 1] = sup
            end
            local r0 = span_of(grp, cfg)                                 -- span at at_y = 0 (driving-lane windows)
            for push = 0, math.ceil(TC.MAX_PUSH_S / 0.1) do
                local at = (T + push * 0.1 - r0) * v
                for _, hz in ipairs(grp) do hz.at_y, hz.lesson, hz.lesson_id = at, L.lesson, L.id end
                if sup then sup.at_y, sup.support, sup.lesson_id = at - TC.SUPPORT_DY, true, L.id .. "_support" end
                if not gap_ok(hazards, grp, sc) then
                    rejected.gap = rejected.gap + 1
                elseif try_place(grp) then
                    cursor = select(2, span_of(grp, cfg))
                    placed = true
                    break
                end
            end
            if placed then break end
        end
        if not placed then return fail("lesson_" .. L.id) end
    end
    local lessons_end_t = cursor
    if lessons_end_t > zone_t - 0.4 then return fail("zone_too_short") end
    local zone_n = #hazards
    local varied_px = lessons_end_t * v                                  -- the varied part starts after the last lesson

    -- ── 2. the varied part ──
    in_zone = false

    local cursor2
    local OFFS = {}
    for j = 0, 12 do
        OFFS[#OFFS + 1] = j * 0.2
        if j > 0 then OFFS[#OFFS + 1] = -j * 0.2 end
    end
    local function shuffled(list)
        local out = {}
        for _, x in ipairs(list) do out[#out + 1] = x end
        for i = #out, 2, -1 do
            local j = math.floor(rng() * i) + 1
            out[i], out[j] = out[j], out[i]
        end
        return out
    end
    -- place one event of type `ty` at the first spot near cursor2 + target that every rule accepts
    local function place_event(ty, target, first)
        local kind = ty
        if ty == "parked" then kind = rng() < 0.5 and "parked_r" or "parked_l" end
        advance(cursor2)
        local variants = (kind == "fries_r" or kind == "fries_l") and { false, true } or { false }
        for _, with_support in ipairs(variants) do
            local grp = make_group(rng, 0, cfg, kind)
            local sup
            if with_support then
                sup = make_group(rng, 0, cfg, kind == "fries_r" and "parked_r" or "parked_l")[1]
                grp[#grp + 1] = sup
            end
            local r0 = span_of(grp, cfg)
            for _, off in ipairs(OFFS) do
                local gap = target + off
                if gap >= (first and VR.FIRST_GAP_S * 0.7 or -VR.MAX_OVERLAP_S) then
                    local at = (cursor2 + gap - r0) * v
                    for _, hz in ipairs(grp) do hz.at_y = at end
                    if sup then sup.at_y, sup.support = at - TC.SUPPORT_DY, true end
                    if gap_ok(hazards, grp, sc) then
                        if try_place(grp) then cursor2 = select(2, span_of(grp, cfg)) return true end
                    else
                        rejected.gap = rejected.gap + 1
                    end
                end
            end
        end
        return false
    end

    -- the plan: the hardest types first (a fries car needs room for its support car), random order inside the groups, then
    -- extras while they fit. If an event finds no place, the whole varied part is taken back and planned again in another
    -- order (the lessons stay): much cheaper than generating the level again.
    local snap = { front = front, h = #hazards, w = #wins_all, sets = {} }
    for i, var in ipairs(V) do snap.sets[i] = copy_sets(var.sets, 0) end
    local function rollback()
        for i = snap.w + 1, #wins_all do
            for _, var in ipairs(V) do rules.mark(var.blocked, n, wins_all[i], var.m, -1) end
        end
        for i = #wins_all, snap.w + 1, -1 do wins_all[i] = nil end
        for i = #hazards, snap.h + 1, -1 do hazards[i] = nil end
        for i, var in ipairs(V) do var.sets = copy_sets(snap.sets[i], 0) end
        front = snap.front
    end
    local last_lesson = TC.LESSONS[#TC.LESSONS].kind
    local why_part2
    for retry = 1, VR.PART2_RETRIES do
        if retry > 1 then rollback() end
        cursor2 = lessons_end_t
        local order = {}
        for _, grp in ipairs({ shuffled({ "fries_l", "fries_r" }), shuffled({ "pizza", "oncoming" }) }) do
            for _, ty in ipairs(grp) do order[#order + 1] = ty end
        end
        if order[1] == last_lesson then order[1], order[2] = order[2], order[1] end
        local extra = VR.EXTRAS[1] + math.floor(rng() * (VR.EXTRAS[2] - VR.EXTRAS[1] + 1))
        for _ = 1, extra do
            local ty = pick_weighted(rng, sc.WEIGHTS, KINDS)
            ty = (ty == "parked_r" or ty == "parked_l") and "parked" or ty
            local k = #order
            if not (k >= 2 and order[k] == ty and order[k - 1] == ty) then order[#order + 1] = ty end
        end
        why_part2 = nil
        for i, ty in ipairs(order) do
            local target = (i == 1) and VR.FIRST_GAP_S or lerp(VR.GAP_S[1], VR.GAP_S[2], (i - 1) / math.max(1, #order - 1))
            target = target + (rng() * 2 - 1) * VR.GAP_JITTER_S
            if not place_event(ty, target, i == 1) then
                if i <= 4 then why_part2 = "variety_place_" .. ty end
                break
            end
        end
        -- a parked car is wanted too, unless the support cars of the fries cars already are one
        if not why_part2 and not M.variety_report(hazards, cfg, lessons_end_t * v).types.parked then
            if not place_event("parked", VR.GAP_S[2], false) then why_part2 = "variety_place_parked" end
        end
        if not why_part2 then break end
    end
    if why_part2 then return fail(why_part2) end    table.sort(hazards, function(a, b)
        if a.at_y ~= b.at_y then return a.at_y < b.at_y end
        return a.kind == "parked_car" and b.kind ~= "parked_car"     -- a car before its fries
    end)
    for i, hz in ipairs(hazards) do hz.id = i end

    -- ── 3. the checks of the finished level (the generation made them true; they prove it) ──
    local vr = M.variety_report(hazards, cfg, lessons_end_t * v)
    if not vr.ok then return fail("variety") end
    local lok, lgap, lgap_active = M.lessons_report(hazards, cfg)

    local st = count(hazards)
    st.objects = #hazards
    st.fallbacks = 0
    st.rejected = rejected
    st.variety, st.lessons_ok, st.lesson_gap_min, st.lesson_gap_active = vr, lok, lgap, lgap_active
    local zone_hz, varied_hz = {}, {}
    for _, hz in ipairs(hazards) do
        if hz.lesson then zone_hz[#zone_hz + 1] = hz else varied_hz[#varied_hz + 1] = hz end
    end
    st.zone, st.varied = count(zone_hz), count(varied_hz)

    -- the SAFEST route through the whole finished level (dynamic programme, l1_rules.safest_route): its first TRAIL_M metres
    -- are the trail the game draws; the corridor bot of the tests follows all of it
    local s_run = math.floor(end_t / DT)
    local full = rules.safest_route(hazards, cfg, { s_end = s_run, lane0 = 3 })
    if not full then return fail("no_route") end
    full.s_end = s_run
    st.moves = #full.moves
    st.trail_t = lessons_end_t + TC.TRAIL_TAIL_S                  -- the trail ends here (s of hero time)
    st.trail_m = st.trail_t * v / px_per_m
    st.route = rules.route_stats(full, hazards, cfg, math.floor(st.trail_t / DT) + 1)
    st.zone_hazards = zone_n
    local ok, reason, info = M.validate(hazards, cfg, end_t)
    st.valid, st.reason, st.min_warn = ok, reason, info.min_warn
    st.margin = rules.reaction_margin(hazards, goal_px, cfg)
    st.traps = 0
    for _, m in ipairs(margins) do st.traps = st.traps + rules.level_traps(ctx, rules.blocked_of(hazards, n, cfg, m), n, 3) end
    -- the route against the windows with a smaller margin (a different widening than the generation used)
    local occ0 = rules.corridor_occ(full, n, 0)
    st.corridor_ok = true
    for _, hz in ipairs(hazards) do
        for _, w in ipairs(rules.windows_of(hz, cfg)) do
            if rules.window_hits_corridor(w, occ0, 0.1, n) then st.corridor_ok = false end
        end
    end
    st.passable = st.margin >= 0 and ok and st.traps == 0 and st.corridor_ok and lok
    return hazards, st, full
end

function M.generate_level(seed, cfg)
    local VR = cfg.SPAWN.VARIETY
    local why
    local reasons = {}
    for attempt = 0, VR.MAX_ATTEMPTS - 1 do
        local hz, st, cor = build(seed, attempt, cfg)
        if hz then
            st.attempts = attempt + 1
            st.attempt_fail = reasons
            return hz, st, cor
        end
        why = st                                     -- a failed build returns nil, reason
        reasons[why] = (reasons[why] or 0) + 1
    end
    -- nothing held the rules: an empty (so trivially safe) level, flagged invalid, so a bug never traps the player
    local st = count({})
    st.objects, st.fallbacks, st.rejected, st.moves = 0, 0, {}, 0
    st.valid, st.reason, st.min_warn, st.margin, st.traps = false, "attempts: " .. tostring(why), 1e9, 0, 0
    st.corridor_ok, st.passable, st.attempts, st.attempt_fail = true, false, VR.MAX_ATTEMPTS, reasons
    return {}, st, { start_lane = 3, s_start = 1, moves = {} }
end

return M
