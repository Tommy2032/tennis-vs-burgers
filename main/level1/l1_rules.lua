-- l1_rules.lua: the ONE rule book of the Level 1 chase, shared by the game, the generator and the headless simulations.
-- Pure Lua (no engine API, no LuaJIT `bit`): runs in the game (LuaJIT / Lua 5.1 in HTML5) and in tools/level1_*_sim.js
-- (fengari). Every number comes from main/level1/level1_config.lua (HERO, ESCAPE, FRIES, PIZZA, ROAD_VEHICLES, SPAWN).
--
-- THE MODEL. The road has 4 running lanes (sim index, screen left to right, camera angle 0, forward = up the screen):
--   1 left shoulder   2 oncoming lane   3 forward lane (the hero starts here)   4 right shoulder
-- The hero cannot stop or slow down: the ground scrolls at ESCAPE.SCROLL_SPEED, so TIME and DISTANCE are the same thing
-- (hero time t = chase distance / SCROLL_SPEED) and every hazard is scheduled by distance (at_y). Laterally he follows the
-- finger with player.script's controller (lane_move_time simulates it). Each hazard blocks a lane for a time window
-- (hazard_windows): a car while its box overlaps the hero's box, fries while its hands are out, the pizza from its trigger
-- to the end of its grab.
--
-- THE GUARANTEE (constructive, see level1_spawner.lua): the generator first lays a safe CORRIDOR (make_corridor: lane by
-- time, smooth changes, each executable with the hero's real lane-change time and MIN_REACTION_S between changes), then
-- places hazards whose windows never touch it. On top of that every free state must be a LIVE state (closure): whatever
-- admissible lane the player picks, a way on remains. That is what the evil bot of tools/level1_safe_sim.js checks.
--
-- THE RUNTIME NET (rt_*): the same windows are registered while the level runs; an attack that would leave the hero (in the
-- lane he really is) no way out is cancelled and logged with the seed - that is a signal to fix the generator.
local M = {}

M.DT = 0.05
local DT = M.DT

-- Park-Miller "minimal standard" PRNG: exact in doubles, identical in LuaJIT, Lua 5.1 (HTML5) and the simulation VM
function M.create_rng(seed)
    local s = math.floor(math.abs(seed or 1)) % 2147483646 + 1
    return function()
        s = (s * 16807) % 2147483647
        return (s - 1) / 2147483646
    end
end

-- ── hero ────────────────────────────────────────────────────────────────────
-- Time (s) for the hero to move k lanes and settle there: player.script's update() at 60 fps (desired speed =
-- to_target * MOVE_GAIN capped by MAX_V; ACCEL while speeding up in the same direction, DECEL otherwise - also from rest).
local move_cache = {}
function M.lane_move_time(k, hero, lane_w)
    if k == 0 then return 0 end
    lane_w = lane_w or 151.2
    local key = k .. ":" .. hero.MOVE_GAIN .. ":" .. lane_w
    if move_cache[key] then return move_cache[key] end
    local dt, x, v, t = 1 / 60, 0, 0, 0
    local target = k * lane_w
    while t < 5 do
        t = t + dt
        local to = target - x
        local desired = math.max(-hero.MAX_V, math.min(hero.MAX_V, to * hero.MOVE_GAIN))
        local speeding_up = desired * v > 0 and math.abs(desired) > math.abs(v)
        local max_dv = (speeding_up and hero.ACCEL or hero.DECEL) * dt
        v = v + math.max(-max_dv, math.min(max_dv, desired - v))
        x = x + v * dt
        if (v > 0 and x > target) or (math.abs(to) < 0.3 and math.abs(v) < 20) then x, v = target, 0 end
        if math.abs(target - x) < 2 then break end     -- settled: inside the target lane and no longer moving fast
    end
    move_cache[key] = t
    return t
end

-- steps needed to move k = 1..3 lanes, and the dwell (steps) after which the next change is allowed
function M.context(cfg)
    local sc = cfg.SPAWN
    local react_s = sc.HUMAN_REACTION_S or sc.MIN_REACTION_S or 0.9
    local ctx = { steps = {}, v = cfg.ESCAPE.SCROLL_SPEED }
    for k = 1, 3 do ctx.steps[k] = math.max(1, math.ceil(M.lane_move_time(k, cfg.HERO) / DT)) end
    ctx.R = math.ceil(react_s / DT)
    ctx.MA = ctx.steps[1] + math.ceil((sc.SAFETY_S or 0.3) / DT)
    return ctx
end

function M.lane_x_list(cfg)
    local L = cfg.LANES
    return { L.LEFT_SHOULDER_X, L.ONCOMING_LANE_X, L.FORWARD_LANE_X, L.RIGHT_SHOULDER_X }
end

-- sim lane (1..4) of a world x; the nearest lane centre
function M.lane_of_x(cfg, x)
    local xs, best, bl = M.lane_x_list(cfg), 1e9, 3
    for i = 1, 4 do
        local d = math.abs(x - xs[i])
        if d < best then best, bl = d, i end
    end
    return bl
end

-- ── hazard windows ──────────────────────────────────────────────────────────
-- half length (px along the road) of a car's collision box (l1_hazard_car.go: half 38 x 65 art px) at its game scale
local function car_half_len(cfg, anim, is_bus)
    return 65 * cfg.car_scale(anim, is_bus)
end
M.car_half_len = car_half_len

-- the hero's box along the road relative to his go y: [lo, hi]
local function hero_span(cfg)
    local H = cfg.HERO
    return H.HIT_DY - H.HIT_HALF_H, H.HIT_DY + H.HIT_HALF_H
end

-- Danger windows of one hazard: calls mark(lane, t0, t1, warn_t, kind, at_y, car_lane) with hero times in seconds
-- (warn_t = when it becomes readable: on screen, or the start of its telegraph)
function M.hazard_windows(hz, cfg, mark)
    local v = cfg.ESCAPE.SCROLL_SPEED
    local lo, hi = hero_span(cfg)
    local vis = cfg.SPAWN.VISIBLE_DY or 850
    if hz.kind == "parked_car" then
        local hl = car_half_len(cfg, hz.anim)
        mark(hz.lane, (hz.at_y - hl - hi) / v, (hz.at_y + hl - lo) / v, (hz.at_y - vis) / v, hz.kind, hz.at_y, hz.lane)
    elseif hz.kind == "oncoming_car" then
        local hl = car_half_len(cfg, hz.anim)
        local rel = v + (hz.speed or cfg.SPAWN.ONCOMING_SPEED or 330.0)
        local t = hz.at_y / v
        mark(2, t - (hl + hi) / rel, t + (hl - lo) / rel, t - vis / rel, hz.kind, hz.at_y, nil)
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
        -- readable: it leans out of the window from the moment its car is on screen (VISIBLE_DY)
        local warn = (wy - vis) / v
        for _ = 1, 4 do
            local a0 = t_tel + F.TELEGRAPH_TIME
            local a1 = a0 + g.reach_t + F.HOLD_TIME + g.retract_t
            local w0, w1 = math.max(a0, g0), math.min(a1, g1)
            if w0 < w1 then mark(hz.lane, w0, w1, warn, hz.kind, hz.at_y, hz.car_lane) end
            -- another attack after COOLDOWN while the window is still in trigger range
            local nt = a1 + F.COOLDOWN
            local dy = wy - v * nt
            if dy > F.TRIGGER_DY or dy < -F.REACH_BEHIND then break end
            t_tel, warn = nt, nt
        end
    elseif hz.kind == "pizza" then
        local P = cfg.PIZZA
        local t_trig = (hz.at_y - P.REACH_Y - v * P.GRAB_WINDOW) / v
        local t_end = (hz.at_y + P.REACH_BEHIND) / v
        mark(3, t_trig, math.max(t_end, t_trig + P.GRAB_WINDOW + P.GRAB_ACTIVE), (hz.at_y - P.ALERT_CELLS * P.CELL_PX) / v, hz.kind, hz.at_y, nil)
    end
end

-- list of windows { lane, t0, t1, warn, kind, at_y, car_lane } of one hazard
function M.windows_of(hz, cfg)
    local list = {}
    M.hazard_windows(hz, cfg, function(lane, t0, t1, warn, kind, at_y, car_lane)
        list[#list + 1] = { lane = lane, t0 = t0, t1 = t1, warn = warn, kind = kind, at_y = at_y or hz.at_y, car_lane = car_lane or hz.car_lane }
    end)
    return list
end

-- ── blocked table: blocked[step][lane] = number of windows covering it (counts: a candidate can be taken back) ──
function M.new_blocked(n)
    local b = {}
    for s = 1, n + 1 do b[s] = { 0, 0, 0, 0 } end
    return b
end

local function step_range(w, margin, n)
    local s0 = math.max(1, math.floor((w.t0 - margin) / DT) + 1)
    local s1 = math.min(n, math.ceil((w.t1 + margin) / DT) + 1)
    return s0, s1
end
M.step_range = step_range

function M.mark(blocked, n, w, margin, delta)
    local s0, s1 = step_range(w, margin, n)
    for s = s0, s1 do blocked[s][w.lane] = blocked[s][w.lane] + delta end
end

function M.blocked_of(hazards, n, cfg, margin)
    local blocked = M.new_blocked(n)
    for _, hz in ipairs(hazards) do
        for _, w in ipairs(M.windows_of(hz, cfg)) do M.mark(blocked, n, w, margin, 1) end
    end
    return blocked
end

-- ── closure: what can the hero reach, and does anything dead end? ───────────
-- THE PLAYER MODEL (what "any admissible choice" means). A state is (lane a, dwell d): d = steps since arriving, capped at
-- R = MIN_REACTION_S in steps (a lane change is allowed once d >= R). A sensible but arbitrary player:
--   * STAYS only while his lane is free for the next MA steps (MA = the longest lane change + 2: he starts moving the moment
--     a danger is that close; waiting longer is not a choice, it is a mistake);
--   * CHANGES lane (k lanes take steps[k]; every lane crossed free from the start to the end of the change) only into a lane
--     that stays free for R + MA steps after he arrives (he sees a hazard that is about to start there and does not go in:
--     after the dwell he still has MA steps to leave again).
-- A state with no stay and no change is DEAD: a trap built by the level, not by the player's mistake. The generator accepts
-- a chunk only if no dead state is reachable; tools/level1_safe_sim.js runs the same player at random (evil bot).
-- `sets[s]` = the reachable states at step s (key = a * 64 + d).
local function key(a, d) return a * 64 + d end
M.state_key = key

-- advance sets from step s_from to s_to. opts.stop = return at the first dead state.
-- Returns dead ({s, lane} or nil), count of dead states. sets[s] for s < s_to are dropped.
function M.closure(ctx, blocked, sets, s_from, s_to, n, opts)
    local R, MA, steps = ctx.R, ctx.MA, ctx.steps
    local dead, ndead = nil, 0
    if s_to > n then s_to = n end
    -- nb[l][s] = the first blocked step >= s in lane l (1e9: none up to the end of the table)
    local hi = math.min(n, s_to + R + MA + 12)
    local nb = { {}, {}, {}, {} }
    for l = 1, 4 do
        local row, nxt = nb[l], 1e9
        row[hi + 1] = nxt
        for s = hi, s_from, -1 do
            if blocked[s][l] > 0 then nxt = s end
            row[s] = nxt
        end
    end
    for s = s_from, s_to - 1 do
        local cur = sets[s]
        if cur then
            local nxt = sets[s + 1]
            if not nxt then nxt = {}; sets[s + 1] = nxt end
            for k in pairs(cur) do
                local a, d = math.floor(k / 64), k % 64
                local alive = false
                if nb[a][s + 1] >= s + 1 + MA then
                    nxt[key(a, d < R and d + 1 or R)] = true
                    alive = true
                end
                if d >= R then
                    -- Rule 4 & 5: human timing model - 1-lane changes only (b = a - 1 or a + 1)
                    for _, b in ipairs({ a - 1, a + 1 }) do
                        if b >= 1 and b <= 4 then
                            local s2 = s + steps[1]
                            if s2 <= n and nb[b][s2] >= s2 + R + MA then
                                local lo, hi2 = math.min(a, b), math.max(a, b)
                                local clear = true
                                for l = lo, hi2 do
                                    if nb[l][s] <= s2 then clear = false break end
                                end
                                if clear then
                                    local tgt = sets[s2]
                                    if not tgt then tgt = {}; sets[s2] = tgt end
                                    tgt[key(b, 0)] = true
                                    alive = true
                                end
                            end
                        end
                    end
                end
                if not alive then
                    ndead = ndead + 1
                    if not dead then dead = { s = s, lane = a } end
                    if opts and opts.stop then return dead, ndead end
                end
            end
            sets[s] = nil
        end
    end
    return dead, ndead
end
-- the whole level from the start: dead states reachable by admissible choices (0 = no trap). Returns ndead, first dead
function M.level_traps(ctx, blocked, n, start_lane)
    local sets = { [1] = { [key(start_lane or 3, ctx.R)] = true } }
    local dead, nd = M.closure(ctx, blocked, sets, 1, n, n)
    return nd, dead
end

-- ── the corridor ────────────────────────────────────────────────────────────
-- A route laid BEFORE any hazard: { moves = { {s0, s1, a, b} ... }, start_lane }. s0 = step a lane change starts, s1 = step
-- the hero has arrived (s0 + steps[1]). Changes are strictly 1 lane only, dwell >= MIN_DWELL_S (>= 1.4 s).
-- lane0 = the lane it starts in (default 3; after the teaching zone: the lane the trail ends in)
function M.make_corridor(rng, cfg, ctx, s_start, s_end, lane0)
    local CR = cfg.SPAWN.CORRIDOR
    local lane, s = lane0 or 3, s_start
    local moves = {}
    local min_dwell = math.ceil((CR.MIN_DWELL_S or 1.6) / DT)
    local dmin = math.max(ctx.R + math.ceil((CR.EXTRA_S or 0.5) / DT), min_dwell)
    local dmax = math.max(dmin, math.ceil((CR.DWELL_S and CR.DWELL_S[2] or 4.0) / DT))
    while true do
        s = s + dmin + math.floor(rng() * (dmax - dmin + 1))
        if s > s_end then break end
        -- Rule 5: lane changes of 1 lane only; no 2- or 3-lane jumps
        local cands = {}
        if lane > 1 then cands[#cands + 1] = lane - 1 end
        if lane < 4 then cands[#cands + 1] = lane + 1 end
        local b = cands[math.floor(rng() * #cands) + 1]
        moves[#moves + 1] = { s0 = s, s1 = s + ctx.steps[1], a = lane, b = b }
        lane, s = b, s + ctx.steps[1]
    end
    return { moves = moves, start_lane = lane0 or 3, s_start = s_start, s_end = s_end }
end

-- lane of the corridor at a step (while changing: the lane it leaves until s1)
function M.corridor_lane_at(cor, s)
    local lane = cor.start_lane
    for _, m in ipairs(cor.moves) do
        if s >= m.s1 then lane = m.b elseif s >= m.s0 then return m.a, m end
    end
    return lane
end

-- occupancy: occ[step][lane] = true where the corridor is (a change occupies every lane it crosses); pad = steps around
function M.corridor_occ(cor, n, pad)
    local occ = {}
    for s = 1, n + 1 do occ[s] = { false, false, false, false } end
    local function fill(s0, s1, l0, l1)
        for s = math.max(1, s0 - pad), math.min(n, s1 + pad) do
            for l = l0, l1 do occ[s][l] = true end
        end
    end
    local lane, from = cor.start_lane, cor.s_from or 1
    for _, m in ipairs(cor.moves) do
        fill(from, m.s0, lane, lane)
        local lo, hi = math.min(m.a, m.b), math.max(m.a, m.b)
        fill(m.s0, m.s1, lo, hi)
        lane, from = m.b, m.s1
    end
    fill(from, n, lane, lane)
    return occ
end

-- the corridor as a lane-by-time route for the autopilot / bot: list of { t = start of the change (s), lane = target }
function M.corridor_route(cor)
    local list = {}
    for _, m in ipairs(cor.moves) do list[#list + 1] = { t = (m.s0 - 1) * DT, lane = m.b } end
    return list
end

-- does a window touch the corridor?
function M.window_hits_corridor(w, occ, margin, n)
    local s0, s1 = step_range(w, margin, n)
    for s = s0, s1 do
        if occ[s][w.lane] then return true end
    end
    return false
end

-- ── the SAFEST route (the trail of the teaching zone) ───────────────────────
-- Computed from a finished hazard list, no randomness. A dynamic programme over (step, lane, dwell) with the SAME windows,
-- hero timings and 1-lane changes as the generator and the bots. Hard rules: a lane window (widened by HARD_MARGIN_S) is
-- never entered; both lanes of a change are free for HARD_MARGIN_S + CHANGE_PAD_S around it; one lane per change;
-- DWELL_S between changes. Soft costs (cfg.TUTORIAL.ROUTE): the time clearance to every window of the lane the hero is in
-- (and a little for the neighbour lanes), W_CHANGE per change, a change starting far from "hazard on screen +
-- HUMAN_REACTION_S" (so it starts early, not at the last moment), W_VOLUNTARY for a change that no hazard asks for, a
-- little for the shoulders. Equal safety: the lane he is in stays (a change always costs).
-- p: { s_end = last step of the route (the zone), lane0 = 3, wins = precomputed windows (optional) }
-- Returns route { moves = { {s0, s1, a, b} }, start_lane, s_start = 1, s_end, end_lane, cost, relaxed, min_clear (s),
-- changes } or nil if no route exists even with the pad removed.
function M.safest_route(hazards, cfg, p)
    local RC = cfg.TUTORIAL.ROUTE
    local sc = cfg.SPAWN
    local ctx = M.context(cfg)
    local react = sc.HUMAN_REACTION_S or sc.MIN_REACTION_S or 0.9
    local lane0 = p.lane0 or 3
    local s_end = p.s_end
    local n = s_end + math.ceil(RC.TAIL_S / DT)
    local steps1 = ctx.steps[1]
    local DW = math.ceil(RC.DWELL_S / DT)
    local hm = RC.HARD_MARGIN_S
    local wins = {}
    for _, hz in ipairs(hazards) do
        for _, w in ipairs(M.windows_of(hz, cfg)) do
            if w.t0 - hm < n * DT then wins[#wins + 1] = w end
        end
    end
    table.sort(wins, function(a, b) return a.t0 < b.t0 end)

    -- soft clearance cost per lane and step
    local prox = { {}, {}, {}, {} }
    for l = 1, 4 do for s = 1, n + 1 do prox[l][s] = (l == 1 or l == 4) and RC.W_SHOULDER or 0 end end
    for _, w in ipairs(wins) do
        local s0 = math.max(1, math.floor((w.t0 - RC.CLEAR_S) / DT) + 1)
        local s1 = math.min(n + 1, math.ceil((w.t1 + RC.CLEAR_S) / DT) + 1)
        for dl = -1, 1 do
            local l = w.lane + dl
            if l >= 1 and l <= 4 then
                local wt = (dl == 0) and RC.W_PROX or RC.ADJ_W
                for s = s0, s1 do
                    local t = (s - 1) * DT
                    local f = 1 - math.max(0, w.t0 - t, t - w.t1) / RC.CLEAR_S
                    if f > 0 then prox[l][s] = prox[l][s] + wt * f * f end
                end
            end
        end
    end

    -- the window a change out of lane `a` at time t is about (first one not over yet), and what the change costs
    local function change_cost(a, s)
        local t = (s - 1) * DT
        for _, w in ipairs(wins) do
            if w.lane == a and w.t1 + hm > t then
                if w.t0 - t < 9.0 then return RC.W_CHANGE + RC.W_TIME * math.abs(t - (w.warn + react)) end
                break
            end
        end
        return RC.W_CHANGE + RC.W_VOLUNTARY
    end

    local function solve(pad_s)
        local hard, pad = M.new_blocked(n), M.new_blocked(n)
        for _, w in ipairs(wins) do
            M.mark(hard, n, w, hm, 1)
            M.mark(pad, n, w, hm + pad_s, 1)
        end
        if hard[1][lane0] > 0 then return nil end
        local cost, from = {}, {}
        for s = 1, n do cost[s], from[s] = {}, {} end
        cost[1][key(lane0, DW)] = 0
        local function relax(s2, k2, c2, s1, k1)
            local row = cost[s2]
            if not row[k2] or c2 < row[k2] - 1e-9 then row[k2] = c2; from[s2][k2] = { s1, k1 } end
        end
        for s = 1, n - 1 do
            for k, c in pairs(cost[s]) do
                local a, d = math.floor(k / 64), k % 64
                if hard[s + 1][a] <= 0 then
                    relax(s + 1, key(a, d < DW and d + 1 or DW), c + prox[a][s + 1], s, k)
                end
                if d >= DW then
                    for _, b in ipairs({ a - 1, a + 1 }) do
                        local s2 = s + steps1
                        if b >= 1 and b <= 4 and s2 <= n then
                            local free, c2 = true, c + change_cost(a, s)
                            for q = s, s2 do
                                if pad[q][a] > 0 or pad[q][b] > 0 then free = false break end
                                if q > s then c2 = c2 + 0.5 * (prox[a][q] + prox[b][q]) end
                            end
                            if free then relax(s2, key(b, 0), c2, s, k) end
                        end
                    end
                end
            end
        end
        -- best final state (lane order 3, 2, 4, 1 breaks exact ties)
        local best, bk = 1e18, nil
        for _, l in ipairs({ 3, 2, 4, 1 }) do
            for d = 0, DW do
                local c = cost[n][key(l, d)]
                if c and c < best - 1e-9 then best, bk = c, key(l, d) end
            end
        end
        if not bk then return nil end
        local moves, s, k = {}, n, bk
        while from[s][k] do
            local f = from[s][k]
            local a1, b1 = math.floor(f[2] / 64), math.floor(k / 64)
            if a1 ~= b1 then table.insert(moves, 1, { s0 = f[1], s1 = s, a = a1, b = b1 }) end
            s, k = f[1], f[2]
        end
        return { moves = moves, start_lane = lane0, s_start = 1, s_end = s_end, cost = best, relaxed = pad_s < RC.CHANGE_PAD_S }
    end

    local route = solve(RC.CHANGE_PAD_S) or solve(RC.CHANGE_PAD_S * 0.5) or solve(0)
    if not route then return nil end
    route.end_lane = #route.moves > 0 and route.moves[#route.moves].b or lane0
    route.changes = #route.moves
    return route
end

-- measure a route over the steps 1..s_end: the moves started in that range, the smallest time clearance (s) to a window of
-- the lane(s) the hero is in (-1 = inside a window), and the lane he ends in
function M.route_stats(route, hazards, cfg, s_end)
    local kept = {}
    for _, m in ipairs(route.moves) do if m.s0 <= s_end then kept[#kept + 1] = m end end
    local part = { moves = kept, start_lane = route.start_lane }
    local wins = {}
    for _, hz in ipairs(hazards) do
        for _, w in ipairs(M.windows_of(hz, cfg)) do wins[#wins + 1] = w end
    end
    local min_clear = 1e9
    for s = 1, s_end do
        local t = (s - 1) * DT
        local la, m = M.corridor_lane_at(part, s)
        local lo, hi = la, la
        if m then lo, hi = math.min(m.a, m.b), math.max(m.a, m.b) end
        for _, w in ipairs(wins) do
            if w.lane >= lo and w.lane <= hi then
                local gap = (t >= w.t0 and t <= w.t1) and -1 or math.max(w.t0 - t, t - w.t1)
                if gap < min_clear then min_clear = gap end
            end
        end
    end
    return { changes = #kept, min_clear = min_clear, end_lane = #kept > 0 and kept[#kept].b or route.start_lane }
end
-- ── extra rules between windows (incremental: a candidate against what stands) ──
-- Returns ok, reason. need_warn: a hazard must be readable this long before it is dangerous.
function M.validate_add(existing, cand, cfg, end_t, opts)
    local sc = cfg.SPAWN
    local react_s = sc.HUMAN_REACTION_S or sc.MIN_REACTION_S or 0.9
    local need_warn = react_s + M.lane_move_time(1, cfg.HERO) + (sc.SAFETY_S or 0.3)
    local margin = sc.MIN_MARGIN or 0.30

    for _, a in ipairs(cand) do
        if a.t0 - a.warn < need_warn then return false, "warning" end
        if end_t and a.t1 > end_t then return false, "finish" end
    end

    local function pair_ok(a, b)
        -- Rule 1: Opposite-shoulder ban (minimum stagger between any left and right shoulder car)
        local sh_a = (a.lane == 1 or a.lane == 4) and a.lane or a.car_lane
        local sh_b = (b.lane == 1 or b.lane == 4) and b.lane or b.car_lane
        if sh_a and sh_b and ((sh_a == 1 and sh_b == 4) or (sh_a == 4 and sh_b == 1)) then
            if a.at_y and b.at_y and math.abs(a.at_y - b.at_y) < (sc.OPPOSITE_STAGGER_PX or 380) then
                return false, "opposite_shoulder"
            end
        end

        -- Rule 1: Fries stagger (fries_l and fries_r grab zones must never overlap in distance + margin)
        if a.kind == "fries" and b.kind == "fries" and a.lane ~= b.lane then
            if a.at_y and b.at_y and math.abs(a.at_y - b.at_y) < (sc.FRIES_STAGGER_PX or 380) then
                return false, "fries_stagger"
            end
            if not (a.t1 + margin < b.t0 or a.t0 - margin > b.t1) then
                return false, "fries_stagger"
            end
        end

        -- Rule 3: Forbidden combinations within the same distance/time window (± margin):
        local overlap = not (a.t1 + margin < b.t0 or a.t0 - margin > b.t1)
        if overlap then
            -- oncoming(lane 2) + fries_r(lane 3)
            if (a.kind == "oncoming_car" and b.kind == "fries" and b.lane == 3) or
               (b.kind == "oncoming_car" and a.kind == "fries" and a.lane == 3) then
                return false, "forbidden_oncoming_fries_r"
            end

            -- oncoming(lane 2) + pizza(lane 3)
            if (a.kind == "oncoming_car" and b.kind == "pizza") or
               (b.kind == "oncoming_car" and a.kind == "pizza") then
                return false, "forbidden_oncoming_pizza"
            end

            -- fries_l(lane 2) + fries_r(lane 3)
            if (a.kind == "fries" and a.lane == 2 and b.kind == "fries" and b.lane == 3) or
               (b.kind == "fries" and b.lane == 2 and a.kind == "fries" and a.lane == 3) then
                return false, "forbidden_fries_l_fries_r"
            end

            -- fries_l(lane 2) + pizza(lane 3)
            if (a.kind == "fries" and a.lane == 2 and b.kind == "pizza") or
               (b.kind == "fries" and b.lane == 2 and a.kind == "pizza") then
                return false, "forbidden_fries_l_pizza"
            end

            -- pizza bypass: oncoming lane must be free around pizza (+-PIZZA_BYPASS_S)
            if a.kind == "pizza" and b.lane == 2 then
                if b.t0 < a.t1 + sc.PIZZA_BYPASS_S and b.t1 > a.t0 - sc.PIZZA_BYPASS_S then
                    return false, "pizza_bypass"
                end
            end
        end

        return true
    end

    for _, a in ipairs(cand) do
        for _, b in ipairs(existing) do
            local ok, why = pair_ok(a, b)
            if not ok then return false, why end
            ok, why = pair_ok(b, a)
            if not ok then return false, why end
        end
        for _, b in ipairs(cand) do
            if a ~= b then
                local ok, why = pair_ok(a, b)
                if not ok then return false, why end
            end
        end
    end

    -- Rule 7: Density cap: at most 2 lane-blocking hazards within any HUMAN_REACTION_S + 1.0 s window
    local win_len = sc.MAX_BLOCKING_WINDOW_S or 1.9
    local max_blocking = sc.MAX_BLOCKING_IN_WINDOW or 2
    local all_w = {}
    for _, w in ipairs(existing) do all_w[#all_w + 1] = w end
    for _, w in ipairs(cand) do all_w[#all_w + 1] = w end

    -- (a) At most 2 hazards starting within any win_len window
    for _, w1 in ipairs(all_w) do
        local count = 0
        local seen_kinds = {}
        for _, w2 in ipairs(all_w) do
            if w2.t0 >= w1.t0 and w2.t0 <= w1.t0 + win_len then
                local k = (w2.at_y or 0) .. ":" .. w2.kind
                if not seen_kinds[k] then
                    seen_kinds[k] = true
                    count = count + 1
                end
            end
        end
        if count > max_blocking then return false, "density_window" end
    end

    -- (b) At most 2 lane-blocking hazards active simultaneously at any time
    for _, w1 in ipairs(all_w) do
        for _, sample_t in ipairs({ w1.t0, (w1.t0 + w1.t1) * 0.5, w1.t1 }) do
            local count = 0
            local seen_kinds = {}
            for _, w2 in ipairs(all_w) do
                if w2.t0 <= sample_t and w2.t1 >= sample_t then
                    local k = (w2.at_y or 0) .. ":" .. w2.kind
                    if not seen_kinds[k] then
                        seen_kinds[k] = true
                        count = count + 1
                    end
                end
            end
            if count > max_blocking then return false, "density_simultaneous" end
        end
    end

    -- (c) At most MAX_ACTIVE_ON_SCREEN hazards visible on screen at once
    local max_screen = (opts and opts.max_screen) or sc.MAX_ACTIVE_ON_SCREEN or 3
    for _, w1 in ipairs(all_w) do
        local count = 0
        local seen_kinds = {}
        for _, w2 in ipairs(all_w) do
            if w2.warn <= w1.warn and w2.t1 >= w1.warn then
                local k = (w2.at_y or 0) .. ":" .. (w2.kind == "fries" and "parked_car" or w2.kind)   -- a car and its fries are one object
                if not seen_kinds[k] then
                    seen_kinds[k] = true
                    count = count + 1
                end
            end
        end
        if count > max_screen then return false, "max_active_on_screen" end
    end

    return true
end

-- Rule 2: Free-lane rule validator: at every step, at least 1 free lane (and >= 2 in first 30%)
function M.free_lanes_ok(blocked, s0, s1, n, cfg)
    if type(n) == "table" and cfg == nil then
        cfg = n
        n = #blocked
    end
    n = n or #blocked
    cfg = cfg or require "main.level1.level1_config"
    local sc = cfg.SPAWN
    local early_limit = math.floor(n * (sc.EASY_FRAC or 0.30))
    local early_req = sc.EARLY_FREE_LANES or 2
    s0 = s0 or 1
    s1 = s1 or n
    for s = s0, math.min(s1, #blocked) do
        local free_count = 0
        local row = blocked[s]
        if row then
            for l = 1, 4 do
                if row[l] <= 0 then free_count = free_count + 1 end
            end
            local req = (s <= early_limit) and early_req or 1
            if free_count < req then return false, s end
        end
    end
    return true
end

-- ── the spacetime route search (independent of the closure; used for the reaction reserve and the autopilot) ──
-- Returns true if the hero (starting in lane 3) can get through every hazard up to max_px.
-- p: { margin = s, reaction = s (min time between two lane changes), want_path = bool }
function M.passable(hazards, max_px, cfg, p)
    local v = cfg.ESCAPE.SCROLL_SPEED
    local n = math.ceil(max_px / v / DT) + 2
    local blocked = M.blocked_of(hazards, n, cfg, p.margin or 0)
    if blocked[1][3] > 0 then return false end
    local steps = {}
    for k = 1, 3 do steps[k] = math.max(1, math.ceil(M.lane_move_time(k, cfg.HERO) / DT)) end
    local react = math.ceil((p.reaction or 0) / DT)
    local dwell = { [1] = { -1, -1, 1e6, -1 } }
    local from = { [1] = {} }
    for s = 2, n do
        local row, any, frow = {}, false, {}
        for b = 1, 4 do
            local best = -1
            if blocked[s][b] <= 0 then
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
                                    if blocked[q][l] > 0 then clear = false break end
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

-- widest window widening (s) that is still passable (with the reaction rule): the level's reaction reserve
function M.reaction_margin(hazards, max_px, cfg)
    local q = { margin = 0, reaction = cfg.SPAWN.MIN_REACTION_S }
    if not M.passable(hazards, max_px, cfg, q) then return -1 end
    local lo, hi = 0, 1.0
    for _ = 1, 10 do
        q.margin = (lo + hi) * 0.5
        if M.passable(hazards, max_px, cfg, q) then lo = q.margin else hi = q.margin end
    end
    return lo
end

-- ── the runtime net ─────────────────────────────────────────────────────────
-- rt_init(hazards, cfg, seed) registers the level's windows (director, once). rt_attack_ok(id, hero_x, dist) is asked by a
-- hazard right before it starts an attack that is dangerous (fries: telegraph, pizza: the pop-up, oncoming car: spawn).
-- It answers "is there still a way on for a hero standing in the lane he is in, with this attack counted in?". If not, the
-- hazard is cancelled for good and the case is logged: with correct generation it never happens.
-- Everything is tied to the DISTANCE of the chase (dist px -> hero time dist / SCROLL_SPEED), never to a timer.
M.rt = nil
M.rt_denied = 0

function M.rt_init(hazards, cfg, seed)
    local rt = { cfg = cfg, seed = seed, ctx = M.context(cfg), wins = {}, cancelled = {}, denied = 0, asked = 0 }
    for i, hz in ipairs(hazards) do rt.wins[i] = M.windows_of(hz, cfg) end
    rt.n_hz = #hazards
    M.rt = rt
    M.rt_denied = 0
end

function M.rt_clear() M.rt = nil end

-- the director tells the net where the chase is (px of road run) every frame; scripts ask without knowing it
function M.rt_dist(d) if M.rt then M.rt.dist = d end end

-- horizon in seconds the net looks ahead
local RT_HORIZON = 4.5

function M.rt_attack_ok(id, hero_x, dist, label)
    local rt = M.rt
    if not rt or not id or id <= 0 or not rt.wins[id] then return true end
    dist = dist or rt.dist or 0
    if rt.cancelled[id] then return false end
    rt.asked = rt.asked + 1
    local cfg = rt.cfg
    local sc = cfg.SPAWN
    local v = rt.ctx.v
    local now = dist / v
    local hero_lane = M.lane_of_x(cfg, hero_x)
    local n = math.ceil(RT_HORIZON / DT) + 2
    local base = now - DT
    local blocked = M.new_blocked(n)
    for i = 1, rt.n_hz do
        if not rt.cancelled[i] then
            for _, w in ipairs(rt.wins[i]) do
                if w.t1 + sc.MIN_MARGIN > now and w.t0 - sc.MIN_MARGIN < now + RT_HORIZON then
                    M.mark(blocked, n, { lane = w.lane, t0 = w.t0 - base, t1 = w.t1 - base }, sc.MIN_MARGIN * 0.5, 1)
                end
            end
        end
    end

    -- Rule 2 check: does this leave at least 1 free walkable lane across the horizon?
    for s = 1, n do
        local free_count = 0
        for l = 1, 4 do
            if blocked[s][l] <= 0 then free_count = free_count + 1 end
        end
        if free_count == 0 then
            rt.cancelled[id] = true
            rt.denied = rt.denied + 1
            M.rt_denied = rt.denied
            if M.rt_log then
                M.rt_log(string.format("[l1_rules] SAFETY NET: %s #%d cancelled at dist %.0f (all lanes blocked), seed %s",
                    label or "attack", id, dist, tostring(rt.seed)))
            end
            return false
        end
    end

    -- Reachability from hero's actual position under human 1-lane moves:
    local sets = { [1] = { [key(hero_lane, rt.ctx.R)] = true } }
    M.closure(rt.ctx, blocked, sets, 1, n, n)
    local alive = sets[n] and next(sets[n]) ~= nil
    if alive then return true end

    rt.cancelled[id] = true
    rt.denied = rt.denied + 1
    M.rt_denied = rt.denied
    if M.rt_log then
        M.rt_log(string.format("[l1_rules] SAFETY NET: %s #%d cancelled at dist %.0f (hero lane %d x=%.0f trapped), seed %s - fix generator",
            label or "attack", id, dist, hero_lane, hero_x, tostring(rt.seed)))
    end
    return false
end

return M
