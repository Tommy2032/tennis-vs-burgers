-- l2_run.lua: the rules of one Level 2 run (pure Lua, no engine calls): the game (level2_director.script) draws it and
-- feeds it input, tools/level2_sim.js runs it headless with a human-like bot (main/level2/l2_bot.lua).
--
-- World: a flat plane, metres; segments are placed when the hero turns into them: seg = { spec (l2_rules), sx, sy (start =
-- previous junction centre), ang (direction, radians; 90 deg = "up" at the start), dx, dy, d_start (distance run at its
-- start), prev, next (spec of the segment behind its junction), barrier (s of a wall he runs into: a closed side or a
-- blocked branch), dead (turned into the trees: no path) }.
-- run.s = metres along the current segment, run.d = metres run in total.
--
-- Turning: the window opens TURN_WINDOW_M before the junction centre and closes at the wall (rules.wall_s). A left /
-- right swipe in it is kept (the last one counts); at the centre the hero turns that way. A swipe after the centre turns
-- at once (he is then off the new centre line by the overshoot, eased back in LATE_EASE_S). No swipe = he runs into the
-- wall; a closed side or a blocked branch = he turns and runs into the trees / the thicket. Swipes outside windows: nothing.
--
-- Events (run.events, cleared every update): { id, ... } with id = land, jump, slide, turn (side, ok), turn_req (side),
-- stumble, crash (cause: trees | thicket | caught), ball.
local cfg = require "main.level2.level2_config"
local hero = require "main.level2.l2_hero"
local rules = require "main.level2.l2_rules"

local L2, OB, R, V = cfg.LEVEL2, cfg.OBST, cfg.RULES, cfg.VIEW
local H = V.PATH_HALF
local M = {}

local HALF_PI = math.pi * 0.5

local function ev(run, id, a, b) run.events[#run.events + 1] = { id = id, a = a, b = b } end

local function place(spec, x, y, ang, d_start)
    return { spec = spec, sx = x, sy = y, ang = ang, dx = math.cos(ang), dy = math.sin(ang), d_start = d_start }
end
M.place = place

-- world point of segment `seg` at s metres along it, `lat` metres right of its (bent) centre line
function M.point(seg, s, lat)
    local c = rules.bend(seg.spec, s) + (lat or 0)
    return seg.sx + seg.dx * s + seg.dy * c, seg.sy + seg.dy * s - seg.dx * c
end

function M.new(seed)
    local run = { g = rules.new(seed), hero = hero.new(), d = 0, t = 0, s = 0, state = "run", balls = 0, events = {},
                  turn_since = 99, lat = 0, chase = { c = 0, recover = 0 }, clean = 0, sprint = 0 }
    run.combo = { n = 0, mult = 1 }
    run.v = rules.speed(run.g, 0)
    run.section = rules.section_at(run.g, 0)
    run.seg = place(rules.next(run.g, 0), 0, 0, HALF_PI, 0)
    run.seg.next = rules.next(run.g, run.seg.spec.len)
    return run
end

-- the turn window of the current segment: s_open, s_wall (nil when there is no junction ahead)
function M.window(run)
    local seg = run.seg
    if seg.dead or seg.barrier then return nil end
    local len = seg.spec.len
    return len - L2.TURN_WINDOW_M, rules.wall_s(len)
end

function M.input(run, act)
    if run.state ~= "run" or run.cabin_entry then return end
    if act == "up" or act == "down" then
        hero.input(run.hero, act)
        ev(run, act == "up" and "jump" or "slide")
        return
    end
    local a, b = M.window(run)
    if a and run.s >= a and run.s < b then
        run.turn_req = act
        run.turn_slack = (run.seg.spec.len - run.s) / run.v      -- s before the centre (negative: after it)
        ev(run, "turn_req", act)
    end
end

-- chase pressure: a clean action pushes the burger back, a late one lets it gain; slack = s to the edge of the valid window
local function action_result(run, kind, slack)
    local P, c = L2.PRESSURE, run.chase
    local late = slack < ((kind == "turn") and P.TURN_LATE_S or P.LATE_S)
    local near = slack < ((kind == "turn") and P.TURN_NEAR_S or P.NEAR_S)
    if late then
        c.c = math.min(1, c.c + P.LATE)
        run.late_n = (run.late_n or 0) + 1
    else
        c.c = math.max(0, c.c + P.CLEAN)
        run.clean = run.clean + 1
        local cb = run.combo
        cb.n = cb.n + 1
        local mult = 1
        for i, need in ipairs(L2.COMBO.STEPS) do if cb.n >= need then mult = i + 1 end end
        if mult > cb.mult then cb.mult = mult; ev(run, "combo_up", mult) end
        if c.recover > 0 then
            c.recover = c.recover - 1
            if c.recover == 0 then c.c = math.min(c.c, P.RECOVER_C); ev(run, "recovered") end
        end
    end
    ev(run, "action_ok", kind, slack)
    if near then
        run.near_n = (run.near_n or 0) + 1
        run.balls = run.balls + L2.COMBO.NEAR_BONUS
        ev(run, "near_miss", kind, slack)
    end
end

local function combo_reset(run)
    local cb = run.combo
    if cb.n > 0 then ev(run, "combo_lost", cb.mult) end
    cb.n, cb.mult = 0, 1
end

local function crash(run, cause)
    run.state, run.cause, run.crash_t = "crash", cause, 0
    run.hero.jump_t, run.hero.y, run.hero.slide_t = nil, 0, nil
    ev(run, "crash", cause)
end

local function do_turn(run)
    local seg, side = run.seg, run.turn_req
    run.turn_req = nil
    local spec = seg.spec
    local over = run.s - spec.len
    local jx, jy = M.point(seg, spec.len, 0)
    local ang = seg.ang + (side == "left" and HALF_PI or -HALF_PI)
    local d_start = run.d - over
    local new
    if spec.J[side] then
        new = place(seg.next, jx, jy, ang, d_start)
        if spec.J.blocked == side then new.barrier, new.blocked = L2.BARRIER_S, true
        else new.next = rules.next(run.g, d_start + new.spec.len) end
    else
        local stub = { k = spec.k + 1, d0 = d_start, len = 0, J = {}, obst = {}, balls = {}, bend = { amp = 0, lambda = 50, phase = 0 } }
        new = place(stub, jx, jy, ang, d_start)
        new.dead, new.barrier = true, H - L2.WALL_GAP_M
    end
    new.prev = seg
    seg.prev = nil                         -- keep one segment behind
    new.from_side = side
    run.seg, run.s = new, 0
    -- he was `over` past the centre along the old direction: in the new frame that is sideways
    run.late = { off = (side == "left") and over or -over, t = 0 }
    run.lat = run.late.off
    run.turn_since = 0
    local ok = spec.J[side] and not (spec.J.blocked == side)
    ev(run, "turn", side, ok)
    if ok then action_result(run, "turn", run.turn_slack or 1) end
    run.turn_slack = nil
end

-- nil = he is clear of it, or "stumble" / "caught". A vine bar blocks everything but a slide (a jump runs into it: his feet would
-- be inside its band); a swinging log blocks until his feet are above ITS TOP right now (it rises as it swings).
local function hit(run, o)
    local h = run.hero
    local def = OB[o.kind]
    if def.action == "jump" then
        local top = def.swing and rules.pend_top(o, run.s) or def.h
        if h.y >= top then return nil end
        return (h.y > OB.CLIPPED_JUMP_Y or h.jump_t) and "stumble" or "caught"
    else
        if h.slide_t then return nil end
        if h.slide_end_t and h.t - h.slide_end_t < OB.SLIDE_GRACE_S then return "stumble" end
        if h.buffer and h.buffer.act == "down" then return "stumble" end
        return "caught"
    end
end

local function smooth(t) return t * t * (3 - 2 * t) end

-- s of margin an action has at this moment while the hero overlaps an obstacle (he is clear right now)
local function slack_of(run, o)
    local h = run.hero
    local def = OB[o.kind]
    if def.action == "jump" then
        if not h.jump_t then return 0 end
        local ht = def.swing and rules.pend_top(o, run.s) or def.h
        local u1 = (1 - math.sqrt(1 - ht / L2.JUMP_H)) / 2          -- jump phase at which the arc rises above the thing
        local u = h.jump_t / L2.JUMP_S
        return math.max(0, math.min(u - u1, 1 - u1 - u) * L2.JUMP_S)
    end
    if not h.slide_t then return 0 end
    return math.max(0, math.min(h.slide_t, L2.SLIDE_S - h.slide_t))
end

local function update_inner(run, dt)
    if run.state ~= "run" then
        run.crash_t = run.crash_t + dt
        return run.events
    end
    run.t = run.t + dt
    run.turn_since = run.turn_since + dt
    local h = run.hero
    if hero.update(h, dt) then ev(run, "land") end
    -- the plan (sections, sprints) is indexed by pd = the segment's planned start + s, so it lines up with what the
    -- generator assumed even though run.d drifts by the overshoot of late turns
    local pd = run.seg.spec.d0 + run.s
    run.pd = pd
    run.v = rules.speed(run.g, pd)
    local sec = rules.section_at(run.g, pd)
    if sec ~= run.section then
        local was = run.section
        run.section = sec
        ev(run, "section", sec.kind, sec.sprint and 1 or 0)
        if sec.kind == "setpiece" then
            run.sets = (run.sets or 0) + 1
            ev(run, "setpiece", sec.piece.type)
        end
        if was and was.stampede and not sec.stampede then
            run.chase.c = math.min(run.chase.c, R.SETPIECES.stampede.end_c)
            ev(run, "stampede_end")
        end
        if sec.stampede then ev(run, "stampede_start") end
    end
    if sec.stampede then run.chase.c = math.max(run.chase.c, R.SETPIECES.stampede.c) end
    run.sprint = rules.sprint_env(run.g, pd)
    local P = L2.PRESSURE
    run.chase.c = math.min(math.max(run.chase.c, 0), 1)
    if run.chase.recover == 0 and run.chase.c < P.CAP then run.chase.c = math.min(P.CAP, run.chase.c + P.DRIFT_S * dt) end
    -- The last straight is a guaranteed breakaway: the burger is close at the corner, snags in roots, then falls back.
    local F = L2.FINALE
    if F and run.seg.spec.d0 == F.TURN_AT_M then
        local c = run.chase
        if not c.snag_t then
            c.snag_t, c.snag_from = 0, math.max(c.c, F.SNAG_C)
            ev(run, "burger_snag")
        end
        if c.snag_t < F.SNAG_S then
            c.snag_t = c.snag_t + dt
            c.c = c.snag_from * math.max(0, 1 - c.snag_t / F.SNAG_S)
        end
    end
    local ds = run.v * dt
    run.s, run.d = run.s + ds, run.d + ds
    if run.late then
        local L = run.late
        L.t = L.t + dt
        local k = math.min(1, L.t / L2.LATE_EASE_S)
        run.lat = L.off * (1 - smooth(k))
        if k >= 1 then run.late, run.lat = nil, 0 end
    end

    local seg = run.seg
    local spec = seg.spec
    if seg.barrier then
        if run.s >= seg.barrier then crash(run, seg.dead and "trees" or "thicket"); return run.events end
    else
        if run.turn_req and run.s >= spec.len then
            do_turn(run)
            seg, spec = run.seg, run.seg.spec
        elseif run.s >= rules.wall_s(spec.len) then
            crash(run, "trees")
            return run.events
        end
    end

    -- obstacles
    local reach = (OB.HERO_DEPTH) * 0.5
    for _, o in ipairs(spec.obst) do
        if not o.done then
            local dz = o.s - run.s
            if o.kind == "swinger" then dz = dz + select(3, rules.pend(o, run.s)) end      -- the log's hitbox swings with it
            local half = OB[o.kind].depth * 0.5 + reach
            if dz < -1 then o.done = true
            elseif math.abs(dz) <= half then
                local grade = hit(run, o)
                if grade then
                    o.done = true
                    local c = run.chase
                    if grade == "stumble" and c.recover == 0 and c.c < L2.PRESSURE.CAUGHT_C then
                        c.recover, c.c = L2.PRESSURE.RECOVER_ACTIONS, L2.PRESSURE.STUMBLE_C
                        run.stumbles = (run.stumbles or 0) + 1
                        combo_reset(run)
                        hero.stumble(h)
                        ev(run, "stumble", o.kind)
                    else
                        run.cause_pat = o.pat
                        run.cause_kind = o.kind          -- which obstacle (the director picks the fall animation by it)
                        crash(run, "caught")
                        return run.events
                    end
                else
                    local sl = slack_of(run, o)
                    if not o.slack or sl < o.slack then o.slack = sl end
                end
            elseif dz < -half and o.slack then
                o.done = true                       -- passed cleanly
                action_result(run, o.kind, o.slack)
            end
        end
    end

    -- balls
    local top = h.y + hero.height(h) + 0.1
    for _, b in ipairs(spec.balls) do
        if not b.got and math.abs(b.s - run.s) <= R.BALLS.PICK_M and b.h >= h.y - 0.2 and b.h <= top then
            b.got = true
            run.balls = run.balls + run.combo.mult
            ev(run, "ball", run.combo.mult)
        end
    end
    return run.events
end

-- advances the run; returns the events since the last call (inputs given in between included: jump, slide, turn_req)
function M.update(run, dt)
    update_inner(run, dt)
    local evs = run.events
    run.events = {}
    return evs
end

-- the hero's world position and the direction he runs (radians)
function M.hero_pos(run)
    return M.point(run.seg, run.s, run.lat)
end

return M
