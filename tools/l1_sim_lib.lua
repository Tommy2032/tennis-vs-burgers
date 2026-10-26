-- tools/l1_sim_lib.lua: headless test library for the Level 1 chase (run by tools/level1_safe_sim.js in fengari).
-- NOT part of the game. Two independent views of the same level:
--   * the WINDOW MODEL (main/level1/l1_rules.lua) the generator and the runtime net use;
--   * the FAITHFUL SIM below: a frame-by-frame re-implementation of what the scripts really do (player.script's lateral
--     controller at 60 fps, l1_fries_hazard.script's state machine and hand geometry, manhole.script's alert / pop-up / grab
--     rules, l1_hazard_car boxes). It does not use the windows at all. If a route that the model calls safe kills the hero
--     here, the model (and so the generator) is wrong.
local M = {}

-- ── faithful sim ────────────────────────────────────────────────────────────
local function clamp(x, a, b) return math.max(a, math.min(b, x)) end
local function lerp(a, b, k) return a + (b - a) * k end
local function ease_out(k) return 1 - (1 - k) * (1 - k) end
local function ease_in(k) return k * k end

-- new hazard runtime states
local function make_entity(hz, cfg)
    local e = { hz = hz, kind = hz.kind }
    if hz.kind == "fries" then
        e.g = cfg.fries_geometry(hz.car_lane)
        e.state, e.t = "idle", 0
    elseif hz.kind == "pizza" then
        e.state, e.t = "sleep", 0
    end
    return e
end


-- one run. policy(t, hero) -> target_x (world). Returns { dead = bool, t, cause, id } (first death) or { dead = false }.
-- opts.dt (1/60), opts.t_end (s)
function M.faithful_run(hazards, cfg, policy, opts)
    opts = opts or {}
    local H, F, P = cfg.HERO, cfg.FRIES, cfg.PIZZA
    local v = cfg.ESCAPE.SCROLL_SPEED
    local dt = opts.dt or (1 / 60)
    local t_end = opts.t_end or (cfg.LEVEL.GOAL_M * cfg.PX_PER_M / v)
    local ents = {}
    for i, hz in ipairs(hazards) do ents[i] = make_entity(hz, cfg) end
    local hero = { x = opts.start_x or cfg.LANES.FORWARD_LANE_X, vx = 0, target = nil }
    local t = 0
    local trace = opts.trace
    while t < t_end do
        t = t + dt
        local dist = v * t
        hero.target = policy(t, hero)
        -- player.script update(): desired speed = to_target * MOVE_GAIN, capped; ACCEL while speeding up, DECEL otherwise
        local to = hero.target - hero.x
        local desired = clamp(to * H.MOVE_GAIN, -H.MAX_V, H.MAX_V)
        local speeding_up = desired * hero.vx > 0 and math.abs(desired) > math.abs(hero.vx)
        local max_dv = (speeding_up and H.ACCEL or H.DECEL) * dt
        hero.vx = hero.vx + clamp(desired - hero.vx, -max_dv, max_dv)
        hero.x = hero.x + hero.vx * dt
        if (hero.vx > 0 and hero.x > hero.target) or (hero.vx < 0 and hero.x < hero.target) or (math.abs(to) < 0.3 and math.abs(hero.vx) < 20) then
            hero.x, hero.vx = hero.target, 0
        end
        local hx, hy = hero.x, H.HIT_DY       -- hero box centre (hero go at row 0)

        for i, e in ipairs(ents) do
            local hz = e.hz
            local dead
            if hz.kind == "parked_car" or hz.kind == "oncoming_car" then
                local s = cfg.car_scale(hz.anim)
                local dy
                if hz.kind == "parked_car" then dy = hz.at_y - dist
                else dy = (v + (hz.speed or 420)) * (hz.at_y / v - t) end
                if math.abs(hero.x - hz.x) < 38 * s + H.HIT_HALF_W and math.abs(dy - hy) < 65 * s + H.HIT_HALF_H then dead = "car" end
            elseif hz.kind == "fries" then
                local g = e.g
                local wy = hz.at_y + hz.win_dy - dist           -- window row above the hero's row
                local in_reach = wy <= F.TRIGGER_DY and wy >= -F.REACH_BEHIND
                e.t = e.t + dt
                local st = e.state
                local function hand_touch()
                    -- hands: x lerps from the window to the far point along the nearest lane, y follows the hero within REACH_DY
                    local k = e.k or 0
                    local hxp = lerp(g.win_x, g.far_x, k)
                    if g.side == 1 then hxp = math.max(hxp, g.lane_min + F.HAND_R) else hxp = math.min(hxp, g.lane_max - F.HAND_R) end
                    local ty = clamp(hy, wy - F.REACH_DY, wy + F.REACH_DY)
                    local hyp = lerp(wy, ty, k)
                    for _, sgn in ipairs({ -1, 1 }) do
                        local cy = hyp + sgn * F.HAND_GAP * 0.5
                        local dxx = math.max(math.abs(hxp - hx) - H.HIT_HALF_W, 0)
                        local dyy = math.max(math.abs(cy - hy) - H.HIT_HALF_H, 0)
                        if dxx * dxx + dyy * dyy <= F.HAND_R * F.HAND_R then return true end
                    end
                    return false
                end
                if st == "idle" then
                    if in_reach then e.state, e.t = "delay", 0 end
                elseif st == "delay" then
                    if e.t >= F.ATTACK_DELAY then e.state, e.t = "telegraph", 0 end
                elseif st == "telegraph" then
                    if e.t >= F.TELEGRAPH_TIME then e.state, e.t = "reach", 0 end
                elseif st == "reach" then
                    e.k = ease_out(clamp(e.t / g.reach_t, 0, 1))
                    if hand_touch() then dead = "fries" end
                    if e.t >= g.reach_t then e.state, e.t = "hold", 0 end
                elseif st == "hold" then
                    e.k = 1 - 0.08 * math.abs(math.sin(e.t * 18))
                    if hand_touch() then dead = "fries" end
                    if e.t >= F.HOLD_TIME then e.state, e.t = "retract", 0 end
                elseif st == "retract" then
                    local u = clamp(e.t / g.retract_t, 0, 1)
                    e.k = 1 - ease_in(u)
                    if hand_touch() then dead = "fries" end
                    if e.t >= g.retract_t then e.state, e.t = "out", 0 end
                elseif st == "out" then
                    if e.t >= F.COOLDOWN and in_reach then e.state, e.t = "telegraph", 0 end
                end
            elseif hz.kind == "pizza" then
                local dy = hz.at_y - dist
                local dx = hero.x - hz.x
                local st = e.state
                if st == "sleep" then
                    if dy <= P.ALERT_CELLS * P.CELL_PX and dy > -P.REACH_BEHIND then e.state, e.t = "alert", 0 end
                end
                if e.state == "alert" then
                    if dy <= P.REACH_Y + v * P.GRAB_WINDOW and math.abs(dx) <= P.ATTACK_NEAR_X then
                        e.state, e.t = "attack", 0
                    elseif dy < -P.REACH_BEHIND then
                        e.state = "empty"
                    end
                elseif e.state == "attack" then
                    e.t = e.t + dt
                    if e.t >= P.GRAB_WINDOW and e.t <= P.GRAB_WINDOW + P.GRAB_ACTIVE
                        and math.abs(dx) <= P.REACH_X and dy <= P.REACH_Y and dy >= -P.REACH_BEHIND then
                        dead = "pizza"
                    end
                    if e.t > P.GRAB_WINDOW + P.GRAB_ACTIVE then e.state = "miss" end
                end
            end
            if dead then return { dead = true, t = t, cause = dead, id = hz.id or i, kind = hz.kind, dist = dist, x = hero.x } end
        end
        if trace then trace(t, hero) end
    end
    return { dead = false, t = t }
end

-- the lane-by-time policy of a corridor: target = centre of the lane the corridor wants at hero time t
function M.corridor_policy(rules, cfg, cor)
    local xs = rules.lane_x_list(cfg)
    return function(t)
        local s = math.floor(t / rules.DT) + 1
        local lane = cor.start_lane
        for _, m in ipairs(cor.moves) do
            if s >= m.s0 then lane = m.b else break end
        end
        return xs[lane]
    end
end

-- ── evil bot (window model): random ADMISSIBLE choices ───────────────────────
-- The player of l1_rules.closure, with dice: it stays while its lane is free for the next MA steps (it MUST move when a
-- hazard is that close) and changes lane only into a lane that stays free for R + MA steps after it arrives, once it has
-- dwelt R steps and every lane crossed is clear. With probability p_move it takes a random such change even when it could
-- stay. It returns its decisions (for the faithful replay) and the trap it ran into, if any (no admissible choice at all).
function M.evil_bot(rules, ctx, blocked, n, rng, p_move)
    local R, MA, steps = ctx.R, ctx.MA, ctx.steps
    local function free(l, s, need)
        for q = s, math.min(n, s + need - 1) do
            if blocked[q][l] > 0 then return false end
        end
        return true
    end
    local lane, dwell, s = 3, R, 1
    local plan = { { s = 1, lane = 3 } }
    local arrive_s, arrive_lane = nil, nil
    while s < n do
        if arrive_s and s >= arrive_s then lane, dwell, arrive_s = arrive_lane, 0, nil end
        if arrive_s then
            s = s + 1                                 -- in transit: the path was checked when the change started
        else
            local stay_ok = free(lane, s + 1, MA)
            local moves = {}
            if dwell >= R then
                for b = 1, 4 do
                    if math.abs(b - lane) == 1 then                 -- one lane per change: the player model of l1_rules.closure
                        local k = math.abs(b - lane)
                        local s2 = s + steps[k]
                        if s2 <= n and free(b, s2, R + MA) then
                            local clear = true
                            for l = math.min(b, lane), math.max(b, lane) do
                                if not free(l, s, s2 - s + 1) then clear = false break end
                            end
                            if clear then moves[#moves + 1] = b end
                        end
                    end
                end
            end
            if not stay_ok and #moves == 0 then return plan, { s = s, lane = lane } end
            if #moves > 0 and (not stay_ok or rng() < p_move) then
                local b = moves[math.floor(rng() * #moves) + 1]
                plan[#plan + 1] = { s = s, lane = b }
                arrive_s, arrive_lane = s + steps[math.abs(b - lane)], b
            else
                dwell = math.min(R, dwell + 1)
            end
            s = s + 1
        end
    end
    return plan, nil
end
function M.plan_policy(rules, cfg, plan)
    local xs = rules.lane_x_list(cfg)
    return function(t)
        local s = math.floor(t / rules.DT) + 1
        local lane = plan[1].lane
        for _, p in ipairs(plan) do
            if p.s <= s then lane = p.lane else break end
        end
        return xs[lane]
    end
end

function M.human_bot_policy(rules, cfg, hazards)
    local xs = rules.lane_x_list(cfg)
    local v = cfg.ESCAPE.SCROLL_SPEED
    local sc = cfg.SPAWN
    local react_s = sc.HUMAN_REACTION_S or 0.9
    local visible_dy = sc.VISIBLE_DY or 850
    local min_dwell = sc.MIN_DWELL_S or 1.6
    local move_time = rules.lane_move_time(1, cfg.HERO)

    local hz_wins = {}
    for i, hz in ipairs(hazards) do
        hz_wins[i] = rules.windows_of(hz, cfg)
    end

    local current_lane = 3
    local target_lane = 3
    local last_decision_t = -10.0
    local seen_t = {}

    return function(t, hero)
        local dist = v * t
        -- 1. On-screen visibility: visible when dy <= visible_dy
        for i, hz in ipairs(hazards) do
            if not seen_t[i] then
                local dy
                if hz.kind == "oncoming_car" then
                    dy = (v + (hz.speed or sc.ONCOMING_SPEED or 330.0)) * (hz.at_y / v - t)
                else
                    dy = hz.at_y - dist
                end
                if dy <= visible_dy then
                    seen_t[i] = t
                end
            end
        end

        current_lane = rules.lane_of_x(cfg, hero.x)

        -- In transit: let the hero move unless enough time elapsed to adjust
        local in_position = math.abs(hero.x - xs[target_lane]) < 25
        if not in_position and (t - last_decision_t) < 0.4 then
            return xs[target_lane]
        end

        local function hazard_threatens(lane, from_t, to_t)
            for i, wins in ipairs(hz_wins) do
                if seen_t[i] and t >= seen_t[i] + react_s then
                    for _, w in ipairs(wins) do
                        if w.lane == lane and w.t1 >= from_t and w.t0 <= to_t then
                            return true, w
                        end
                    end
                end
            end
            return false, nil
        end

        local lookahead_s = react_s + move_time + (sc.SAFETY_S or 0.3)
        local target_threatened = hazard_threatens(target_lane, t, t + lookahead_s)

        if not target_threatened and (target_lane == 2 or target_lane == 3) then
            return xs[target_lane]
        end

        local want_road = (target_lane == 1 or target_lane == 4) and (t - last_decision_t >= min_dwell)

        if target_threatened or want_road then
            local candidates = {}
            if target_lane > 1 then candidates[#candidates + 1] = target_lane - 1 end
            if target_lane < 4 then candidates[#candidates + 1] = target_lane + 1 end

            local best_lane = nil
            local best_score = -1e9

            for _, cand_lane in ipairs(candidates) do
                local arrive_t = t + move_time
                local threatened = hazard_threatens(cand_lane, t, arrive_t + lookahead_s)
                if not threatened then
                    local free_until = 1e9
                    for i, wins in ipairs(hz_wins) do
                        if seen_t[i] and t >= seen_t[i] + react_s then
                            for _, w in ipairs(wins) do
                                if w.lane == cand_lane and w.t1 >= arrive_t then
                                    if w.t0 < free_until then free_until = w.t0 end
                                end
                            end
                        end
                    end
                    local score = free_until - arrive_t
                    if cand_lane == 2 or cand_lane == 3 then
                        score = score + 50.0
                    end
                    if cand_lane == 3 then
                        score = score + 5.0
                    end
                    if score > best_score then
                        best_score = score
                        best_lane = cand_lane
                    end
                end
            end

            if best_lane and (target_threatened or (want_road and best_score > 50)) then
                target_lane = best_lane
                last_decision_t = t
            end
        end

        return xs[target_lane]
    end
end

return M
