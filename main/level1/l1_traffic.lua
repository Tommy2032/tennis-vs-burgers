-- l1_traffic.lua: the rules of the Level 1 drive (the red sedan, main/level1/l1_drive.lua) - traffic, cruise, collisions,
-- and the generator of the traffic. Pure Lua (no engine API): the same file runs in the game and in the headless test
-- (tools/level1_drive_sim.lua, node tools/level1_safe_sim.js drive).
--
-- THE ROAD (camera angle 0, forward = up the screen). Road coordinate rs = px along the road from the start of the drive;
-- the sedan is at d.s. Three lanes: A oncoming (x = CAR.LANES[1]), B ours (2), C the right shoulder (3). Traffic never changes
-- lane (a car keeps its lane x).
--
-- TRAFFIC. kind: "slow" (our direction, slower than we are; single or a group of 2-3 one after another), "oncoming" (A, towards
-- us), "parked" (C, standing), "jam" (B, standing queue - not generated any more, the code stays).
-- EVERY car has its own adaptive cruise (step_traffic): it looks for the nearest car AHEAD in its lane - ours counts for the cars
-- behind us - follows it at TRAFFIC.MIN_GAP + speed * HEADWAY. That keeps traffic cars apart; it does NOT protect the player.
--
-- THE SEDAN (step_player). A finger leads it: input.finger_x = the wanted x (relative, computed by the scene), released ->
-- it settles to the nearest lane centre. The speed is automatic: cruise, slower on the shoulder (SHOULDER_SPEED_MULT), and
-- a SOFT BRAKE behind a car ahead that overlaps the body sideways: the speed eases off to MIN_FOLLOW_SPEED_MULT of the cruise
-- and no further - no stop, no safe gap. If the player does not leave the lane the sedan rear-ends the car. ANY contact with
-- ANY vehicle is a crash (ev.crash). d.warn = true when the impact is WARN_S away (if the lane is kept); the car ahead gets
-- c.alert (brake lights + pulse in the scene).
--
-- THE GENERATOR ("route first, hazards second", same family as the escape run: l1_rules). Time here is tau = s / CRUISE (road
-- run at cruise speed), the window model of l1_rules (3 lanes = sim lanes 2..4, lane 1 is always shut) with the HUMAN timing:
--   reaction HUMAN.REACTION_S between two lane changes, the real lane-change time of the finger control, readable >= 1 s.
-- A route (lane by tau, one lane per change, DWELL between changes) is kept all along; every hazard is placed so that the
-- route avoids its window (a slow car in our lane: the route detours into A or C for the time the car is beside it); on top of
-- that rules.closure proves that EVERY state a sensible player can be in stays alive (no trap). A candidate that breaks
-- either is thrown away. Runtime net (net_ok): an oncoming car that would leave the sedan, where it really is, no way out is
-- held back / dropped and counted.
local cfg = require "main.level1.level1_config"
local art = require "main.level1.l1_finale_art"
local rules = require "main.level1.l1_rules"

local M = {}
local CC, TC, SA = cfg.CAR, cfg.CAR.TRAFFIC, art.sedan
local SAME_ANIMS = { "sedan_normal", "lancer_normal", "hatchback_normal" }
local ONC_ANIMS = { "sedan_oncoming", "lancer_oncoming", "hatchback_oncoming", "ignis_brown_oncoming" }
local LANE_LSH, LANE_A, LANE_B, LANE_C = CC.LANES[1], CC.LANES[2], CC.LANES[3], CC.LANES[4]

local function lerp(a, b, k) return a + (b - a) * k end
local function clamp(x, a, b) return x < a and a or (x > b and b or x) end

-- half sizes (px) of a traffic car's box along / across the road
function M.car_half(anim)
    local sz = cfg.ROAD_VEHICLES.SPRITE_SIZES[anim] or cfg.ROAD_VEHICLES.SPRITE_SIZES.sedan_normal
    local s = cfg.car_scale(anim)
    return sz.h * s * 0.5 * 0.9, sz.w * s * 0.5 * 0.85
end
local car_half = M.car_half

-- half sizes of the sedan's box
function M.player_half()
    local s = cfg.car_scale("l1f_sedan_body")
    return SA.front * s * 0.92, SA.half_w * s * 0.9
end

-- sim lane (1 = LSH left shoulder, 2 = A oncoming, 3 = B ours, 4 = C right shoulder) of a world x
function M.sim_lane(x)
    local best, bl = 1e9, 3
    for i, lx in ipairs(CC.LANES) do
        local d = math.abs(lx - x)
        if d < best then best, bl = d, i end
    end
    return bl
end

-- time (s) from an oncoming car's beam showing at the top of the view to its contact with the sedan (at cruise)
function M.visible_time(it)
    local hh = car_half(it.anim)
    local hp = M.player_half()
    return (CC.VIEW_AHEAD + CC.BEAM_DY - hh - hp) / (CC.CRUISE + it.speed)
end

-- ═════════════════════════════════════════ the human timing (shared by generator, net and bot) ═════════════════════════════════════════
local ctx_cache
-- real time (s) the sedan needs to move one lane with the finger control (player.script-like lateral dynamics) + the finger's drag
local function lane_change_time()
    local dt, x, v, t = 1 / 60, 0, 0, 0
    local target = LANE_B - LANE_A
    while t < 3 do
        t = t + dt
        local want = clamp((target - x) * CC.FOLLOW_GAIN, -CC.MAX_LAT_SPEED, CC.MAX_LAT_SPEED)
        local dv = CC.LAT_ACCEL * dt
        v = v + clamp(want - v, -dv, dv)
        x = x + v * dt
        if math.abs(target - x) < 8 then break end
    end
    return t + CC.HUMAN.DRAG_S
end
M.lane_change_time = lane_change_time

function M.context()
    if ctx_cache then return ctx_cache end
    local DT, H = rules.DT, CC.HUMAN
    local s1 = math.max(1, math.ceil(lane_change_time() / DT))
    ctx_cache = { steps = { s1, s1 * 2, s1 * 3 }, v = CC.CRUISE, R = math.ceil(H.REACTION_S / DT),
                  MA = s1 + math.ceil(H.SAFETY_S / DT), lane_s = s1 * DT }
    return ctx_cache
end

-- ═════════════════════════════════════════ the world ═════════════════════════════════════════
function M.new_world(items, opts)
    opts = opts or {}
    return { cars = {}, items = items, next_i = 1, pending = {}, t = 0, nid = 0, wait_t = 0,
             noclamp = opts.noclamp, on_spawn = opts.on_spawn, on_remove = opts.on_remove, on_net = opts.on_net,
             stats = { spawned = 0, skipped = 0, deferred = 0, net_deferred = 0, clamps = 0, overlaps = 0, released = 0, bumps = 0,
                       net_dropped = 0 } }
end

local function make_car(it, rs)
    local hh, hw = car_half(it.anim)
    local speed = it.speed or 0
    return { kind = it.kind, x = it.x, rs = rs, dir = it.kind == "oncoming" and -1 or 1, v = speed, v_wish = speed,
             hh = hh, hw = hw, anim = it.anim, grp = it.grp, brake = (it.kind == "jam"), released = false, big = it.big,
             alert = false }
end

local function lateral_overlap(a, b)
    return math.abs(a.x - b.x) < a.hw + b.hw + TC.LATERAL_PAD
end

-- does a new car fit among the cars around it (so that its cruise keeps it clear of them)?
function M.can_place(w, c)
    for _, o in ipairs(w.cars) do
        if o.dir == c.dir and lateral_overlap(o, c) and not (c.grp and o.grp == c.grp) then     -- the cars of one group stand close
            local ahead = (o.rs - c.rs) * c.dir > 0
            local gap = math.abs(o.rs - c.rs) - o.hh - c.hh
            local need
            if ahead then
                need = TC.MIN_GAP + 60 + math.max(0, c.v_wish * c.v_wish - o.v * o.v) / (2 * TC.BRAKE * 0.7)
            else
                need = TC.MIN_GAP + 60 + math.max(0, o.v_wish * o.v_wish - c.v * c.v) / (2 * TC.BRAKE * 0.7)
            end
            if gap < need then return false end
        end
    end
    return true
end

-- ── the runtime net ─────────────────────────────────────────────────────────
-- adds the window of a car (existing or about to appear) to `blocked` (steps counted from NOW, sim lanes, the sedan at cruise)
local function net_mark(blocked, n, c, d, vp)
    local vel = c.dir * c.v
    local rel = vp - vel
    if rel < 5 then return end
    local d0 = c.rs - d.s
    local t1 = (d0 + c.hh + d.hh + 100) / rel
    if t1 <= 0 then return end
    local t0 = math.max(0, (d0 - c.hh - d.hh) / rel)
    rules.mark(blocked, n, { lane = M.sim_lane(c.x), t0 = t0, t1 = t1 }, CC.HUMAN.MARGIN_S, 1)
end

-- is there still a way on for the sedan (in the lane it really is in) with the car `cand` on the road? false = the car would
-- make a crash unavoidable (the player's own mistakes excluded: if the way was already shut without it, the car may come)
function M.net_ok(w, d, cand)
    local ctx = M.context()
    local DT = rules.DT
    local n = math.ceil(6.0 / DT)
    local vp = math.max(d.v, CC.CRUISE * 0.6)
    local lane = M.sim_lane(d.tx or d.x)
    local dwell = ctx.R
    if d.lane_since then dwell = clamp(math.floor((d.t - d.lane_since) / DT), 0, ctx.R) end
    local function alive(with_cand)
        local blocked = rules.new_blocked(n)
        for _, c in ipairs(w.cars) do net_mark(blocked, n, c, d, vp) end
        if with_cand then for _, c in ipairs(cand) do net_mark(blocked, n, c, d, vp) end end
        local sets = { [1] = { [rules.state_key(lane, dwell)] = true } }
        rules.closure(ctx, blocked, sets, 1, n, n)
        return sets[n] ~= nil and next(sets[n]) ~= nil
    end
    if alive(true) then return true end
    local was = alive(false)
    if was and TRACE_GEN then
        print(string.format('NETDBG lane=%d dwell=%d v=%.0f s=%.0f', lane, dwell, d.v, d.s))
        for _, c in ipairs(w.cars) do print(string.format('   car kind=%s lane=%d rs-s=%.0f v=%.0f hh=%.0f', c.kind, M.sim_lane(c.x), c.rs - d.s, c.v, c.hh)) end
        for _, c in ipairs(cand) do print(string.format('   CAND lane=%d rs-s=%.0f v=%.0f', M.sim_lane(c.x), c.rs - d.s, c.v)) end
        local bl = rules.new_blocked(n)
        for _, c in ipairs(w.cars) do net_mark(bl, n, c, d, vp) end
        for _, c in ipairs(cand) do net_mark(bl, n, c, d, vp) end
        for l = 1, 4 do local seg, o = '', nil for s = 1, n do local b = bl[s][l] > 0 if b and not o then seg = seg .. string.format(' [%.2f', (s - 1) * DT) elseif o and not b then seg = seg .. string.format(',%.2f]', (s - 1) * DT) end o = b end print('   lane ' .. l .. seg) end
    end
    return not was
end

local function add_car(w, c)
    w.nid = w.nid + 1
    c.id = w.nid
    w.cars[#w.cars + 1] = c
    w.stats.spawned = w.stats.spawned + 1
    if w.on_spawn then w.on_spawn(c) end
end

local function remove_pending(w, list)
    for _, m in ipairs(list) do
        for j = #w.pending, 1, -1 do if w.pending[j] == m then table.remove(w.pending, j) end end
    end
end

-- tries to bring in the item `it` (with the rest of its group); returns true if the pending list changed
local function try_spawn(w, d, it)
    local members = { it }
    if it.grp then
        members = {}
        for _, o in ipairs(w.pending) do if o.grp == it.grp then members[#members + 1] = o end end
        if it ~= members[1] then return false end                  -- handled with its first member
    end
    -- the members of one group come and go together (all at the same base, or none)
    local base = math.max(it.at, d.s) + CC.SPAWN_AHEAD
    local cars, fit = {}, true
    for k, m in ipairs(members) do
        cars[k] = make_car(m, base + (m.off or 0))
        if not M.can_place(w, cars[k]) then fit = false end
    end
    local held = false
    if fit and it.kind == "oncoming" and not d.done and not M.net_ok(w, d, cars) then
        held = true
        if not it.net_counted then
            it.net_counted = true
            w.stats.net_deferred = w.stats.net_deferred + 1
            if w.on_net then w.on_net(it, d) end
        end
    end
    if fit and not held then
        for _, c in ipairs(cars) do add_car(w, c) end
        remove_pending(w, members)
        return true
    elseif not fit and not it.deferred then
        it.deferred = true
        w.stats.deferred = w.stats.deferred + 1
    end
    if d.s > it.at + TC.SPAWN_DEFER_PX then
        w.stats.skipped = w.stats.skipped + #members
        w.stats['skipped_' .. it.kind] = (w.stats['skipped_' .. it.kind] or 0) + #members
        if held then w.stats.net_dropped = w.stats.net_dropped + #members end
        remove_pending(w, members)
        return true
    end
    return false
end

function M.spawn_due(w, d)
    local items = w.items
    while items[w.next_i] and d.s >= items[w.next_i].at do
        w.pending[#w.pending + 1] = items[w.next_i]
        w.next_i = w.next_i + 1
    end
    local i = 1
    while i <= #w.pending do
        if try_spawn(w, d, w.pending[i]) then i = 1 else i = i + 1 end
    end
end
-- the nearest car ahead of c (in c's lane, in its direction); ours counts for cars of our direction
local function lead_of(w, c, d)
    local best, bd
    for _, o in ipairs(w.cars) do
        if o ~= c and o.dir == c.dir and lateral_overlap(o, c) then
            local dist = (o.rs - c.rs) * c.dir
            if dist > 0 and (not bd or dist < bd) then best, bd = o, dist end
        end
    end
    if d and c.dir == 1 and math.abs(d.x - c.x) < d.hw + c.hw + TC.LATERAL_PAD then
        local dist = d.s - c.rs
        if dist > 0 and (not bd or dist < bd) then best, bd = d, dist end
    end
    return best, bd
end

function M.step_traffic(w, dt, d)
    w.t = w.t + dt
    -- a jam (standing queue; not generated any more) starts to move when we have been standing in front of it for JAM_WAIT_S
    local near_jam = false
    if d.v < 40 then
        for _, c in ipairs(w.cars) do
            if c.kind == "jam" and not c.released and c.rs > d.s and c.rs - d.s < 700 and math.abs(c.x - d.x) < c.hw + d.hw then near_jam = true end
        end
    end
    w.wait_t = near_jam and (w.wait_t + dt) or 0
    if w.wait_t >= CC.JAM_WAIT_S then
        w.wait_t = 0
        for _, c in ipairs(w.cars) do
            if c.kind == "jam" and not c.released then
                c.released = true
                c.v_wish = CC.CRUISE * CC.JAM_SPEED
                w.stats.released = w.stats.released + 1
            end
        end
    end

    for _, c in ipairs(w.cars) do
        if c.kind ~= "parked" and (c.v > 0 or c.v_wish > 0) then
            local lead, dist = lead_of(w, c, d)
            local vt, hard = c.v_wish, false
            if lead then
                local gap = dist - lead.hh - c.hh
                local want = TC.MIN_GAP + c.v * TC.HEADWAY
                if lead.grp and lead.grp == c.grp then want = TC.MIN_GAP * 0.5 end      -- a convoy keeps its planned gaps and speed
                if gap < want + TC.LOOK then vt = math.max(0, math.min(vt, lead.v + (gap - want) * TC.K)) end
                local dv = c.v - lead.v
                if dv > 0 and dv * dv / (2 * TC.BRAKE) > gap - TC.MIN_GAP * 0.5 then hard = true end
                if gap < TC.MIN_GAP * 0.5 then vt = math.min(vt, lead.v * 0.5) hard = true end
            end
            local prev = c.v
            if c.v < vt then c.v = math.min(vt, c.v + TC.ACCEL * dt)
            else c.v = math.max(vt, c.v - (hard and TC.BRAKE_MAX or TC.BRAKE) * dt) end
            c.brake = ((prev - c.v) / dt > TC.BRAKE_LIGHT_DECEL) or (c.kind == "jam" and not c.released) or (c.v < 8 and lead ~= nil)
            c.rs = c.rs + c.dir * c.v * dt
        end
    end

    if not w.noclamp then
        -- the safety net: a car never ends up inside the one ahead (the cruise makes it a no-event; counted)
        for _, c in ipairs(w.cars) do
            local lead, dist = lead_of(w, c, nil)       -- (the sedan is never pushed by the clamp)
            if lead and math.abs(lead.x - c.x) < lead.hw + c.hw then
                local min_d = lead.hh + c.hh
                if dist < min_d then
                    c.rs = lead.rs - c.dir * min_d
                    c.v = math.min(c.v, lead.v)
                    w.stats.clamps = w.stats.clamps + 1
                    if not w.stats.first_clamp then
                        w.stats.first_clamp = string.format("%s(v%.0f) behind %s(v%.0f) dist %.0f min %.0f t=%.1f", c.kind, c.v, lead.kind, lead.v, dist, min_d, w.t)
                    end
                end
            end
        end
    end

    -- hitbox intersections of two traffic cars (must stay 0)
    local cars = w.cars
    for i = 1, #cars do
        local a = cars[i]
        for j = i + 1, #cars do
            local b = cars[j]
            if math.abs(a.x - b.x) < a.hw + b.hw and math.abs(a.rs - b.rs) < a.hh + b.hh then
                w.stats.overlaps = w.stats.overlaps + 1
                if not w.stats.first_overlap then
                    w.stats.first_overlap = string.format("%s(v%.0f,%s) x %s(v%.0f,%s) gap %.0f t=%.1f", a.kind, a.v, tostring(a.released), b.kind, b.v, tostring(b.released), math.abs(a.rs - b.rs) - a.hh - b.hh, w.t)
                end
            end
        end
    end

    -- gone
    local i = 1
    while i <= #cars do
        local c = cars[i]
        if c.rs < d.s - CC.DESPAWN_BEHIND - c.hh or c.rs > d.s + CC.SPAWN_AHEAD + 3000 then
            if w.on_remove then w.on_remove(c) end
            table.remove(cars, i)
        else
            i = i + 1
        end
    end
end

-- ═════════════════════════════════════════ the sedan ═════════════════════════════════════════
function M.new_player(x, v)
    local hh, hw = M.player_half()
    return { s = 0, v = v or 120, x = x, vx = 0, tx = x, hw = hw, hh = hh, dir = 1, tilt = 0, shake = 0, braking = false,
             finger = false, settle_gain = CC.SETTLE_GAIN, shoulder_k = 0, t = 0, crashed = false, bump = 0, done = false,
             warn = false, warn_t = nil, lead = nil, cur_lane = M.sim_lane(x), lane_since = 0 }
end

local function nearest_lane_x(x)
    local best, bx = 1e9, LANE_B
    for _, lx in ipairs(CC.LANES) do
        if math.abs(lx - x) < best then best, bx = math.abs(lx - x), lx end
    end
    return bx
end
M.nearest_lane_x = nearest_lane_x

-- limits of the sedan's centre
function M.x_limits(d)
    return CC.ROAD_LEFT + d.hw + CC.EDGE_PAD, CC.ROAD_RIGHT - d.hw - CC.EDGE_PAD
end

-- inp: { finger_x = wanted x (the scene makes it relative to where the touch began) or nil when no finger }
-- Returns events { crash = car }
function M.step_player(w, d, dt, inp)
    local ev = {}
    d.t = d.t + dt
    local lo, hi = M.x_limits(d)
    -- lateral: finger -> follow; no finger -> settle to the nearest lane centre; the first PULL_OUT seconds are automatic
    local gain
    if d.t < CC.PULL_OUT then
        d.tx, gain = CC.LANES[CC.START_LANE], CC.SETTLE_GAIN
        d.finger = false
    elseif inp and inp.finger_x then
        d.tx, gain, d.finger = clamp(inp.finger_x, lo, hi), CC.FOLLOW_GAIN, true
    else
        if d.finger or d.tx == nil then d.tx = nearest_lane_x(d.x) end      -- released just now
        d.finger = false
        gain = CC.SETTLE_GAIN
    end
    if not d.crashed then
        local want = clamp((d.tx - d.x) * gain, -CC.MAX_LAT_SPEED, CC.MAX_LAT_SPEED)
        local dv = CC.LAT_ACCEL * dt
        d.vx = d.vx + clamp(want - d.vx, -dv, dv)
        d.x = d.x + d.vx * dt
        if d.x < lo then d.x, d.vx = lo, 0 elseif d.x > hi then d.x, d.vx = hi, 0 end
    end
    d.tilt = lerp(d.tilt, -clamp(d.vx / CC.MAX_LAT_SPEED, -1, 1) * CC.TILT_DEG, math.min(1, CC.TILT_SMOOTH * dt))
    local lane_now = M.sim_lane(d.x)
    if lane_now ~= d.cur_lane then d.cur_lane, d.lane_since = lane_now, d.t end

    -- the shoulders: left shoulder (< LANE_EDGE_LEFT) or right shoulder (> LANE_EDGE_BC)
    local sh_r = clamp((d.x - (CC.LANE_EDGE_BC - d.hw)) / (2 * d.hw), 0, 1)
    local sh_l = clamp(((CC.LANE_EDGE_LEFT + d.hw) - d.x) / (2 * d.hw), 0, 1)
    d.shoulder_k = math.max(sh_l, sh_r)
    d.shake = CC.SHOULDER_SHAKE_PX * d.shoulder_k * (d.v / CC.CRUISE)

    -- speed
    d.warn, d.warn_t = false, nil
    if d.crashed then
        d.v = math.max(0, d.v - CC.BRAKE_MAX * 1.5 * dt)
        d.braking = true
    else
        local vcap = CC.CRUISE * (1 - (1 - CC.SHOULDER_SPEED_MULT) * d.shoulder_k)
        local vt = vcap
        local lead, lead_gap
        for _, c in ipairs(w.cars) do
            c.alert = false
            -- a car of our direction ahead that overlaps the body sideways now (a lane change spans both lanes)
            if c.dir == 1 and c.rs > d.s and math.abs(c.x - d.x) < c.hw + d.hw + 4 then
                local g = c.rs - d.s - c.hh - d.hh
                if not lead_gap or g < lead_gap then lead, lead_gap = c, g end
            end
        end
        d.lead = lead
        if lead and lead.v < vcap then
            -- the SOFT brake: eases off towards max(the car's speed, MIN_FOLLOW_SPEED_MULT of the cruise); never a stop, no gap kept
            local fb = CC.CRUISE * CC.MIN_FOLLOW_SPEED_MULT
            local floor_v =math.min(vcap, lerp(fb, math.max(fb, vcap * 0.92), d.shoulder_k))     -- on the rough shoulder the car is slow already
            local k = clamp((CC.SOFT_LOOK - lead_gap) / (CC.SOFT_LOOK - CC.SOFT_FULL), 0, 1)
            k = k * k * (3 - 2 * k)
            vt = lerp(vcap, math.max(floor_v, lead.v), k)
            local closing = d.v - lead.v
            if closing > 1 then
                local ttc = math.max(0, lead_gap) / closing
                if ttc <= CC.WARN_S then d.warn, d.warn_t, lead.alert = true, ttc, true end
            end
        end
        local prev = d.v
        if d.v < vt then d.v = math.min(vt, d.v + CC.ACCEL * dt)
        else d.v = math.max(vt, d.v - CC.SOFT_BRAKE * dt) end
        d.braking = (prev - d.v) / math.max(dt, 1e-4) > CC.BRAKE_LIGHT_DECEL or d.warn
    end
    d.s = d.s + d.v * dt

    -- collisions with traffic: ANY contact with ANY vehicle is a crash
    if not d.crashed and not d.done then
        for _, c in ipairs(w.cars) do
            local dx, ds = d.x - c.x, d.s - c.rs
            if d.hw + c.hw - math.abs(dx) > 0 and d.hh + c.hh - math.abs(ds) > 0 then
                d.crashed = true
                d.crash_kind = c.kind
                d.crash_front = ds < 0              -- the sedan's nose hit it
                ev.crash = c
                break
            end
        end
    end
    return ev
end

-- ═════════════════════════════════════════ the generator ═════════════════════════════════════════
-- difficulty 0..1 by metre: easy start -> busy middle -> hardest last 100 m
local function difficulty(m)
    local E, H = CC.EASY_M, CC.HARD_FROM_M
    if m <= E then return CC.D_START end
    if m < E + 60 then return lerp(CC.D_START, CC.D_MID, (m - E) / 60) end
    if m < H then return CC.D_MID end
    return lerp(CC.D_MID, CC.D_END, clamp((m - H) / 40, 0, 1))
end
M.difficulty = difficulty

-- items: { kind, x, at = our distance when it appears SPAWN_AHEAD above us, off = extra px ahead (group members), speed, anim, grp }
-- Returns items (sorted by at), stats and the route { segs = { {x, s0, s1} ... } } (road px, for the debug overlay)
function M.generate_traffic(seed, l1_cfg)
    local rng = rules.create_rng(seed)
    local DT = rules.DT
    local ctx = M.context()
    local H = CC.HUMAN
    local ppm = l1_cfg.PX_PER_M
    local V = CC.CRUISE
    local goal = CC.GOAL_M * ppm
    local ahead = CC.SPAWN_AHEAD
    local hp = M.player_half()
    local first_t = CC.WARMUP_M * ppm / V
    local last_t = (goal - CC.FINISH_CLEAR_M * ppm - ahead) / V
    local n = math.ceil(goal / V / DT) + math.ceil(14 / DT)
    local blocked = rules.new_blocked(n)
    local blocked_ext = rules.new_blocked(n)       -- the same with lane B shut until the shoulder-passing player is clear too (t1)
    local items, wins, lane_cars = {}, {}, { [1] = {}, [2] = {}, [3] = {}, [4] = {} }
    local st = { cars = 0, slow = 0, group = 0, jam = 0, parked = 0, oncoming = 0, min_visible = 1e9, rejected = 0, detours = 0, why = {} }
    local grp = 0
    local function pick(list) return list[math.floor(rng() * #list) + 1] end
    local function step_of(t) return math.floor(t / DT) + 1 end

    -- ── the route (found at the end of the generation, see build_route): lane by step, one lane per change ──
    local moves = {}       -- { s0, s1, a, b }, sorted: the change starts at step s0 and has arrived at s1
    local st1x = ctx.steps[1]

    -- ── closure base: reachable states LB seconds before the chunk (their fate cannot depend on later chunks) ──
    local LB = ctx.R + ctx.MA + ctx.steps[1] + 4
    local base_step = 1
    local base_sets = { [1] = { [rules.state_key(3, ctx.R)] = true } }
    local base2_step = 1
    local base2_sets = { [1] = { [rules.state_key(3, ctx.R)] = true } }
    local function copy_sets(src)
        local out = {}
        for k, set in pairs(src) do
            local c = {}
            for key in pairs(set) do c[key] = true end
            out[k] = c
        end
        return out
    end

    -- ── the closure with HUMAN KNOWLEDGE (a copy of rules.closure, one change) ──
    -- LW[lane] = windows { a, b, k } in steps: k = the step from which the window is readable. A lane change is ADMISSIBLE
    -- when the windows readable at the moment of the decision leave the crossed lanes and the target free; a player cannot
    -- avoid what he cannot see. If such an admissible change meets a window that is not readable yet, that is a violation
    -- (a crash the level causes, not the player). Stays and the rest are as in rules.closure.
    local LW = { [1] = {}, [2] = {}, [3] = {}, [4] = {} }
    -- lane B is shut until a player passing in A (full speed) is clear; the longer t1 counts only for the way back from the shoulder
    local function fastwin(w)
        if w.lane == 3 and w.t1f then return { lane = 3, t0 = w.t0, t1 = w.t1f, warn = w.warn } end
        return w
    end
    local function lw_add(w)
        local a, b = rules.step_range(fastwin(w), H.MARGIN_S, n)
        local _, bc = rules.step_range(w, H.MARGIN_S, n)
        w.lw = { a = a, b = b, bc = bc, k = step_of(w.warn) }
        local list = LW[w.lane]
        list[#list + 1] = w.lw
    end
    local function lw_remove(w)
        local list = LW[w.lane]
        for i = #list, 1, -1 do if list[i] == w.lw then table.remove(list, i) end end
    end
    -- lane B windows with the longer end (bc): is B shut anywhere in [x0, x1]? known = only windows readable at step s
    local function ext_blocked(s, x0, x1, known)
        for _, q in ipairs(LW[3]) do
            if (not known or q.k <= s) and q.a <= x1 and q.bc >= x0 then return true end
        end
        return false
    end
    local function known_free(l, s, x0, x1)
        if l < 1 or l > 4 then return false end
        for _, q in ipairs(LW[l]) do
            if q.k <= s and q.a <= x1 and q.b >= x0 then return false end
        end
        return true
    end
    local key = rules.state_key
    local SH_K = CC.SHOULDER_SPEED_MULT * 0.92
    local function closure_k(sets, s_from, s_to, stop)
        local R, MA, st1 = ctx.R, ctx.MA, ctx.steps[1]
        if s_to > n then s_to = n end
        local nb = { {}, {}, {}, {} }
        local hi = math.min(n, s_to + R + MA + st1 + 12)
        for l = 1, 4 do
            local row, nxt = nb[l], 1e9
            row[hi + 1] = nxt
            for s = hi, s_from, -1 do
                if blocked[s][l] > 0 then nxt = s end
                row[s] = nxt
            end
        end
        local ndead, nviol = 0, 0
        for s = s_from, s_to - 1 do
            local cur = sets[s]
            if cur then
                local nxt = sets[s + 1]
                if not nxt then nxt = {}; sets[s + 1] = nxt end
                for k in pairs(cur) do
                    local a, d = math.floor(k / 64), k % 64
                    local alive = false
                    -- on the shoulder the sedan is slower: the same real reaction / lane change is fewer tau-steps there
                    local kc = (a == 4) and SH_K or 1
                    local Ra, MAa, st1a = R, math.ceil(MA * kc), math.max(1, math.ceil(st1 * kc))
                    if nb[a][s + 1] >= s + 1 + MAa then
                        nxt[key(a, math.min(R, d + ((a == 4 and s % 2 == 0) and 2 or 1)))] = true
                        alive = true
                    end
                    if d >= Ra then
                        for _, b in ipairs({ a - 1, a + 1 }) do
                            local s2 = s + st1a
                            if b >= 2 and b <= 4 and s2 <= n then
                                local lo, hi2 = math.min(a, b), math.max(a, b)
                                local adm = known_free(b, s, s2, s + Ra + MAa)
                                local from_shoulder = (a == 4 and b == 3)         -- back into B from the shoulder: the slow car must be clear too (its longer window)
                                if adm and from_shoulder then adm = not ext_blocked(s, s, s + Ra + MAa, true) end
                                if adm then
                                    for l = lo, hi2 do if not known_free(l, s, s, s2) then adm = false break end end
                                end
                                                if adm then
                                    local safe = true
                                    for l = lo, hi2 do if nb[l][s] <= s2 then safe = false break end end
                                    if safe and from_shoulder and ext_blocked(s, s, s2, false) then safe = false end
                                    if safe then
                                        local tgt = sets[s2]
                                        if not tgt then tgt = {}; sets[s2] = tgt end
                                        tgt[key(b, st1)] = true
                                        alive = true
                                    elseif b ~= 2 or not CC.HUMAN.NET_COVERS_A then          -- (a change into A that meets an oncoming car nobody could see: the runtime net holds that car back)
                                        nviol = nviol + 1
                                        if stop then return 2, a, b, s end
                                    end
                                end
                            end
                        end
                    end
                    if not alive and (a ~= 2 or not CC.HUMAN.NET_COVERS_A) then          -- (a state in A: an oncoming car that would trap it is held back by the runtime net)
                        ndead = ndead + 1
                        if stop then return 1, a, d, s end
                    end
                end
                sets[s] = nil
            end
        end
        return ndead + nviol, 0, 0, 0
    end
    -- ── windows of a car in the nominal frame (the sedan at CRUISE) ──
    local EXTRA_PASS = 110
    local function car_window(lane, at, t_sp, rs_off, vel, hh, beam)
        local rel = V - vel
        local d0 = ahead + rs_off
        local t0 = t_sp + (d0 - hh - hp) / rel
        local t1 = t_sp + (d0 + hh + hp + EXTRA_PASS) / rel
        local t1f = t1          -- cleared when passed at full speed (in the oncoming lane)
        if vel > 0 then
            -- passed on the shoulder (slower) it takes longer to get clear of the car
            local vc = V * CC.SHOULDER_SPEED_MULT * 0.92
            if vc > vel + 5 then t1 = math.max(t1, t_sp + (vc / V) * (d0 + hh + hp + EXTRA_PASS) / (vc - vel)) end
        end
        local warn = t_sp + math.max(0, (d0 - hh - CC.VIEW_AHEAD - (beam or 0)) / rel)
        return { lane = lane, t0 = t0, t1 = t1, t1f = t1f, warn = warn, need = (ctx.lane_s + H.REACTION_S + H.SAFETY_S) * ((lane == 4) and 0.67 or 1) }
    end

    local function spacing_ok(lane, rs0, t_sp, vel, hh, min_gap)
        for _, o in ipairs(lane_cars[lane]) do
            local tt = math.max(t_sp, o.t_sp)
            local pn, po = rs0 + vel * (tt - t_sp), o.rs0 + o.vel * (tt - o.t_sp)
            if math.abs(pn - po) - hh - o.hh < min_gap then return false end
        end
        return true
    end

    local ta, tb, step_a = 0, 0, 1
    local function accept(new_wins, new_items, recs)
        for _, w in ipairs(new_wins) do
            if w.t0 - w.warn < (w.need or H.MIN_VISIBLE_S) - 1e-6 then st.why.need = (st.why.need or 0) + 1 return false end
            if w.t1 > goal / V + 6 then return false end
        end
        -- never "oncoming wall + slow car + parked car" together: no window may have windows of BOTH other lanes within
        -- TRIPLE_S around it (the player needs the third lane to be free while he decides and moves)
        local Z = CC.HUMAN.TRIPLE_S
        for _, w in ipairs(new_wins) do
          if Z > 0 then
            local seen = {}
            for _, o in ipairs(wins) do
                if o.lane ~= w.lane and o.t0 - Z < w.t1 and o.t1 + Z > w.t0 then seen[o.lane] = true end
            end
            local cnt = 0
            for _ in pairs(seen) do cnt = cnt + 1 end
            if cnt >= 2 then st.why.triple = (st.why.triple or 0) + 1 return false end
            -- and the windows already there: would the new one complete a triple around any of them?
            for _, o in ipairs(wins) do
                if o.t0 - Z < w.t1 and o.t1 + Z > w.t0 and o.lane ~= w.lane then
                    local other
                    for _, o2 in ipairs(wins) do
                        if o2.lane ~= o.lane and o2.lane ~= w.lane and o2.t0 - Z < o.t1 and o2.t1 + Z > o.t0 then other = true end
                    end
                    if other then st.why.triple = (st.why.triple or 0) + 1 return false end
                end
            end
          end
        end
        -- no oncoming car becomes visible while a car of our lane is being passed (and no slow car shows up while an oncoming one
        -- is still pending): a player who pulled out into A to pass it would have no way back. (The runtime net is the last resort.)
        for _, w in ipairs(new_wins) do
            for _, o in ipairs(wins) do
                local a, b = w, o
                if (w.lane == 2 and o.lane == 3) or (w.lane == 3 and o.lane == 2) then
                    local onc, slow = (w.lane == 2) and w or o, (w.lane == 3) and w or o
                    -- trap interval: a car first readable at warn is seen at warn, the player pulls back at warn + REACTION and is in B lane_s later;
                    -- that is too late if the slow car still blocks B then (arrival in [t0, t1f]); H.CLEAR_AFTER_S = extra margin (more conservative if bigger)
                    local back = ctx.lane_s + H.REACTION_S
                    if onc.warn >= slow.t0 - H.COMMIT_S and onc.warn <= (slow.t1f or slow.t1) - back + H.CLEAR_AFTER_S then
                        st.why.pair = (st.why.pair or 0) + 1
                        return false
                    end
                end
                -- the same for the right shoulder: no parked car becomes readable while a slow car is being passed there (the way back
                -- into B is shut and the shoulder is a dead end); the shoulder is slower, so the times shrink to its tau-scale
                if (w.lane == 4 and o.lane == 3) or (w.lane == 3 and o.lane == 4) then
                    local par, slow = (w.lane == 4) and w or o, (w.lane == 3) and w or o
                    local kc = CC.SHOULDER_SPEED_MULT * 0.92
                    local backc = (ctx.lane_s + H.REACTION_S) * kc
                    if par.warn >= slow.t0 - H.COMMIT_S * kc and par.warn <= slow.t1 - backc + H.CLEAR_AFTER_S then
                        st.why.pair_c = (st.why.pair_c or 0) + 1
                        return false
                    end
                end
                -- the same for the left shoulder: no parked car becomes readable while oncoming is being passed/dodged
                if (w.lane == 1 and o.lane == 2) or (w.lane == 2 and o.lane == 1) then
                    local par, onc = (w.lane == 1) and w or o, (w.lane == 2) and w or o
                    local kc = CC.SHOULDER_SPEED_MULT * 0.92
                    local backc = (ctx.lane_s + H.REACTION_S) * kc
                    if par.warn >= onc.t0 - H.COMMIT_S * kc and par.warn <= onc.t1 - backc + H.CLEAR_AFTER_S then
                        st.why.pair_lsh = (st.why.pair_lsh or 0) + 1
                        return false
                    end
                end
            end
        end
        -- Solvability guarantee: never all 4 lanes blocked simultaneously at the same step
        for _, w in ipairs(new_wins) do
            local s0, s1 = rules.step_range(w, H.MARGIN_S, n)
            for s = s0, s1 do
                local b1 = blocked[s][1] + (w.lane == 1 and 1 or 0)
                local b2 = blocked[s][2] + (w.lane == 2 and 1 or 0)
                local b3 = blocked[s][3] + (w.lane == 3 and 1 or 0)
                local b4 = blocked[s][4] + (w.lane == 4 and 1 or 0)
                if b1 > 0 and b2 > 0 and b3 > 0 and b4 > 0 then
                    st.why.all_blocked = (st.why.all_blocked or 0) + 1
                    return false
                end
            end
        end
        local ok = true
        for _, w in ipairs(new_wins) do rules.mark(blocked, n, fastwin(w), H.MARGIN_S, 1); rules.mark(blocked_ext, n, w, H.MARGIN_S, 1); lw_add(w) end
        if ok then
            local sets = copy_sets(base_sets)
            local t_far = tb
            for _, w in ipairs(new_wins) do t_far = math.max(t_far, w.t1) end          -- the whole window (a long group) and a bit more
            local to_step = math.min(n, step_of(t_far) + math.ceil(4.5 / DT))
            local rc, ca, cb, cs = closure_k(sets, base_step, to_step, true)
            if rc > 0 and TRACE_GEN then print(string.format('TRACE_GEN reject lane %d t0=%.2f t1=%.2f warn=%.2f rc=%d a=%s d/b=%s s=%s base=%d', new_wins[1].lane, new_wins[1].t0, new_wins[1].t1, new_wins[1].warn, rc, tostring(ca), tostring(cb), tostring(cs), base_step)) end
            if rc > 0 then ok = false local lk = 'closure_L' .. new_wins[1].lane .. (rc == 1 and 'dead' or 'viol') .. ca; st.why[lk] = (st.why[lk] or 0) + 1 end
            if ok then
                -- a ROUTE still exists (the omniscient search of rules.closure: the route bot / build_route will find it)
                local s2 = copy_sets(base2_sets)
                rules.closure(ctx, blocked_ext, s2, base2_step, to_step, n)
                if not s2[to_step] or next(s2[to_step]) == nil then ok = false; st.why.route = (st.why.route or 0) + 1 end
            end
        end
        if not ok then
            for _, w in ipairs(new_wins) do rules.mark(blocked, n, fastwin(w), H.MARGIN_S, -1); rules.mark(blocked_ext, n, w, H.MARGIN_S, -1); lw_remove(w) end
            st.rejected = st.rejected + 1
            return false
        end
        for _, w in ipairs(new_wins) do if TRACE_GEN then print(string.format('ACCEPT lane %d t0=%.2f t1=%.2f t1f=%s warn=%.2f', w.lane, w.t0, w.t1, tostring(w.t1f and string.format('%.2f', w.t1f)), w.warn)) end end
        for _, w in ipairs(new_wins) do wins[#wins + 1] = w; st.min_visible = math.min(st.min_visible, w.t0 - w.warn) end
        for _, it in ipairs(new_items) do items[#items + 1] = it end
        for _, r in ipairs(recs) do lane_cars[r.lane][#lane_cars[r.lane] + 1] = r end
        return true
    end

    -- ── the route: found by a search over (lane, steps since the last change) through the PADDED windows, fewest changes ──
    local function build_route(pad_s)
        local DW = ctx.R
        local N = math.ceil(goal / V / DT) + 4
        local padb = rules.new_blocked(N + st1x)
        for _, w in ipairs(wins) do rules.mark(padb, N + st1x, w, pad_s, 1) end
        local cost, from = {}, {}
        for s = 1, N do cost[s], from[s] = {}, {} end
        cost[1][key(3, DW)] = 0
        local function relax(s2, k2, c2, s0, k0)
            local row = cost[s2]
            if not row[k2] or c2 < row[k2] - 1e-9 then row[k2] = c2; from[s2][k2] = { s0, k0 } end
        end
        for s = 1, N - 1 do
            for k, c in pairs(cost[s]) do
                local a, d = math.floor(k / 64), k % 64
                if padb[s + 1][a] <= 0 then relax(s + 1, key(a, d < DW and d + 1 or DW), c + (a == 3 and 0 or 0.02), s, k) end
                if d >= DW then
                    for _, b in ipairs({ a - 1, a + 1 }) do
                        local s2 = s + st1x
                        if b >= 1 and b <= 4 and s2 <= N then
                            local free = true
                            for q = s, s2 do if padb[q][a] > 0 or padb[q][b] > 0 then free = false break end end
                            if free then relax(s2, key(b, 0), c + 1, s, k) end
                        end
                    end
                end
            end
        end
        local best, bk = 1e18, nil
        for _, l in ipairs({ 3, 2, 4, 1 }) do
            for d = 0, DW do
                local c = cost[N][key(l, d)]
                if c and c < best then best, bk = c, key(l, d) end
            end
        end
        if not bk then return nil end
        local list, s, k = {}, N, bk
        while from[s][k] do
            local f = from[s][k]
            local a1, b1 = math.floor(f[2] / 64), math.floor(k / 64)
            if a1 ~= b1 then table.insert(list, 1, { s0 = f[1], s1 = s, a = a1, b = b1 }) end
            s, k = f[1], f[2]
        end
        return list
    end
    -- ── the chunks ──
    local last_b_speed = 0
    local t = first_t
    local last_b_alive = {}                -- B cars: { t_sp, rs0, vel } for the speed rule
    while t < last_t do
        ta, tb = t, math.min(last_t, t + CC.CHUNK_S)
        step_a = step_of(ta)
        local d = difficulty(ta * V / ppm)
        local function chance(range) return lerp(range[1], range[2], d) end

        -- a slow car (or a group) in our lane
        local function place_slow()
        for rep = 1, 2 do
          if rng() < chance(CC.SLOW_CHANCE) * (rep == 1 and 1 or 0.5) then
            for _ = 1, 5 do
                local count = 1
                if rng() < chance(CC.GROUP_CHANCE) then count = 2 + (rng() < 0.4 and 1 or 0) end
                local t_sp = ta + rng() * (tb - ta)
                local at = t_sp * V
                local vs = V * lerp(CC.SLOW_SPEED[1], CC.SLOW_SPEED[2], rng())
                for _, o in ipairs(last_b_alive) do                -- the car behind must not be faster than the one ahead of it
                    if t_sp - o.t_sp < 40 then vs = math.max(vs, o.vel) end
                end
                local members, recs, off = {}, {}, 0
                local prev_hh
                local g
                if count > 1 then grp = grp + 1; g = grp end
                local anim_wins = {}
                local good = true
                for i = 1, count do
                    local anim = pick(SAME_ANIMS)
                    local hh = car_half(anim)
                    if prev_hh then off = off + prev_hh + hh + lerp(CC.GROUP_GAP[1], CC.GROUP_GAP[2], rng()) end
                    members[i] = { kind = "slow", x = LANE_B, at = at, off = off, speed = vs, anim = anim, grp = g }
                    recs[i] = { lane = 3, rs0 = at + ahead + off, t_sp = t_sp, vel = vs, hh = hh }
                    if not spacing_ok(3, at + ahead + off, t_sp, vs, hh, 170) then good = false end
                    anim_wins[i] = car_window(3, at, t_sp, off, vs, hh, 0)
                    prev_hh = hh
                end
                if good then
                    local w = { lane = 3, t0 = anim_wins[1].t0, t1 = anim_wins[count].t1, t1f = anim_wins[count].t1f, warn = anim_wins[1].warn }
                    if accept({ w }, members, recs) then
                        st.slow = st.slow + count
                        if count > 1 then st.group = st.group + 1 end
                        last_b_alive[#last_b_alive + 1] = { t_sp = t_sp, vel = vs }
                        break
                    end
                end
            end
          end
        end
        end
        -- parked cars on either shoulder (left or right, a pair sometimes)
        local function place_parked()
        for rep = 1, 2 do
         if rng() < chance(CC.PARKED_CHANCE) * (rep == 1 and 1 or 0.6) then
            for _ = 1, 6 do
                local t_sp = ta + rng() * (tb - ta)
                local at = t_sp * V
                local count = 1
                if rng() < CC.PARKED_PAIR then count = 2 + (rng() < 0.5 and 1 or 0) + (rng() < 0.3 and 1 or 0) + (rng() < 0.15 and 1 or 0) end
                local members, recs, off, prev_hh, g = {}, {}, 0, nil, nil
                if count > 1 then grp = grp + 1; g = grp end
                local wins_p, good = {}, true
                local p_lane = (rng() < 0.4) and 1 or 4
                local p_x = (p_lane == 1) and LANE_LSH or LANE_C
                for i = 1, count do
                    local anim = (p_lane == 1) and pick(ONC_ANIMS) or pick(SAME_ANIMS)
                    local hh = car_half(anim)
                    if prev_hh then off = off + prev_hh + hh + 60 + rng() * 70 end
                    -- Finish clearance: no parked cars on either shoulder in the last 90 meters (prevents clipping)
                    if at + ahead + off > goal - 90 * ppm then good = false end
                    members[i] = { kind = "parked", x = p_x, at = at, off = off, speed = 0, anim = anim, grp = g }
                    recs[i] = { lane = p_lane, rs0 = at + ahead + off, t_sp = t_sp, vel = 0, hh = hh }
                    if not spacing_ok(p_lane, at + ahead + off, t_sp, 0, hh, CC.PARKED_GAP) then good = false end
                    wins_p[i] = car_window(p_lane, at, t_sp, off, 0, hh, 0)
                    prev_hh = hh
                end
                if good then
                    local w = { lane = p_lane, t0 = wins_p[1].t0, t1 = wins_p[count].t1, warn = wins_p[1].warn }
                    if accept({ w }, members, recs) then st.parked = st.parked + count break end
                end
            end
         end
        end
        end
        -- oncoming cars
        local function place_oncoming()
        local e = chance(CC.ONCOMING)
        local cnt = math.floor(e) + ((rng() < e - math.floor(e)) and 1 or 0)
        for _ = 1, cnt do
            for _ = 1, 6 do
                local t_sp = ta + rng() * (tb - ta)
                local at = t_sp * V
                local vo = CC.ONCOMING_SPEED
                -- a convoy of 2-3 cars one after another is ONE window (they come as a block)
                local count = 1
                if rng() < chance(CC.ONC_GROUP_CHANCE) then count = 2 + (rng() < 0.35 and 1 or 0) end
                local g
                if count > 1 then grp = grp + 1; g = grp end
                local members, recs, off, prev_hh, good, first_w, last_w = {}, {}, 0, nil, true, nil, nil
                for i = 1, count do
                    local anim = pick(ONC_ANIMS)
                    local hh = car_half(anim)
                    if prev_hh then off = off + prev_hh + hh + lerp(CC.ONC_GROUP_GAP[1], CC.ONC_GROUP_GAP[2], rng()) end
                    members[i] = { kind = "oncoming", x = LANE_A, at = at, off = off, speed = vo, anim = anim, grp = g }
                    recs[i] = { lane = 2, rs0 = at + ahead + off, t_sp = t_sp, vel = -vo, hh = hh }
                    if not spacing_ok(2, at + ahead + off, t_sp, -vo, hh, 330) then good = false end
                    local cw = car_window(2, at, t_sp, off, -vo, hh, CC.BEAM_DY)
                    first_w = first_w or cw
                    last_w = cw
                    prev_hh = hh
                end
                if good then
                    local w = { lane = 2, t0 = first_w.t0, t1 = last_w.t1, warn = first_w.warn, need = first_w.need }
                    if accept({ w }, members, recs) then
                        st.oncoming = st.oncoming + count
                        break
                    end
                end
            end
        end
        end

        -- the three kinds in a random order (so that no kind fills the road before the others get a turn)
        local order = { place_slow, place_parked, place_oncoming }
        for i = 3, 2, -1 do local j = math.floor(rng() * i) + 1; order[i], order[j] = order[j], order[i] end
        for _, f in ipairs(order) do f() end

        -- the closure base follows (final for everything older than LB steps before the next chunk)
        local nb = step_of(tb) - LB
        if nb > base_step then
            local sets = copy_sets(base_sets)
            closure_k(sets, base_step, nb, false)
            base_sets, base_step = sets, nb
            local s2 = copy_sets(base2_sets)
            rules.closure(ctx, blocked_ext, s2, base2_step, nb, n)
            base2_sets, base2_step = s2, nb
        end
        t = t + CC.CHUNK_S
    end

    table.sort(items, function(a, b) if a.at ~= b.at then return a.at < b.at end return (a.off or 0) < (b.off or 0) end)
    st.cars = #items
    -- the structural proof on the finished list: no trap anywhere, the route clear of every window
    if TRACE_GEN then
        local sets = { [1] = { [key(3, ctx.R)] = true } }
        for s_chk = 200, 300, 2 do
            closure_k(sets, (s_chk == 200) and 1 or (s_chk - 2), s_chk, false)
            local cnt = { 0, 0, 0, 0 }
            for k in pairs(sets[s_chk] or {}) do local a = math.floor(k / 64); cnt[a] = cnt[a] + 1 end
            local ds = {} for k in pairs(sets[s_chk] or {}) do ds[#ds + 1] = math.floor(k / 64) .. ':' .. (k % 64) end table.sort(ds) print(string.format('REACH t=%.2f A=%d B=%d C=%d  %s', (s_chk - 1) * DT, cnt[2], cnt[3], cnt[4], table.concat(ds, ' ')))
        end
    end
    local traps = closure_k({ [1] = { [key(3, ctx.R)] = true } }, 1, n, false)
    st.traps = traps
    moves = build_route(H.ROUTE_PAD_S) or build_route(0.25) or build_route(H.MARGIN_S)
    st.route_hits = moves and 0 or 1
    moves = moves or {}
    st.passable = (traps == 0 and st.route_hits == 0)
    st.moves = #moves
    -- the route as strips of road for the debug overlay (lane x, road px from, road px to)
    local segs, lane_s, from_s = {}, 3, 1
    local function lx(l) return CC.LANES[l] end
    for _, m in ipairs(moves) do
        segs[#segs + 1] = { lx(m.a), (from_s - 1) * DT * V, (m.s0 - 1) * DT * V }
        from_s, lane_s = m.s1, m.b
    end
    segs[#segs + 1] = { lx(lane_s), (from_s - 1) * DT * V, goal + 800 }
    st.min_visible = (st.min_visible < 1e8) and st.min_visible or 99
    return items, st, { segs = segs, moves = moves }
end

return M
