-- l2_rules.lua: Level 2 path generator, "route first, hazards second" (pure Lua, own seeded RNG: a seed always gives the
-- same level; the game and tools/level2_sim.js share it).
--
-- The level is a chain of SECTIONS (20-60 m: warmup, flow, combo, set-piece, breather, calm) laid out ahead in distance
-- (g.secs), shaped by an intensity curve (rises to 1 at PACE.FULL_M). Waves: flow, flow | combo, combo | set-piece,
-- breather. A flow section may be a SPRINT (downhill burst: the speed is +SPRINT.MULT inside it; M.speed(g, d)).
--
-- The path is a chain of straight segments. A segment spec is in its own local terms (it does not know which way it
-- points: that is decided when the hero turns into it, so a T-junction's two branches share one spec):
--   spec = { k, d0, len, quick, J = { kind = "L" | "T" | "FORK", left, right (open), blocked = side | nil },
--            obst = { { kind, s, img, pat } }, balls = { { s, h } }, bend = { amp, lambda, phase } }
-- s = metres from the segment start (the previous junction's centre; segment 1 starts where the hero starts), len = s of
-- this segment's junction centre. Rules (numbers in level2_config.lua RULES):
--   1. straight lengths, junction kinds and obstacle density follow the intensity at the segment's distance
--   2. a straight is long enough to react: from the turn to its window at least HUMAN_REACTION_S + TURN_SWING_S +
--      MIN_STRAIGHT_EXTRA_S (EXTRA_QUICK_S for a "double turn" straight, which carries no obstacles) at the max speed there
--   3. obstacles come from hand-made PATTERNS (config): free ones inside the straight, "head" ones HEAD_S after a turn,
--      "tail" ones TAIL_CLEAR_S before a window; nothing else near a turn; no obstacle inside a window
--   4. gaps in seconds at the speed there (sprint included); items inside a pattern >= MIN_ITEM_GAP_S apart
--   5. junction visibility: the window ends at the wall; the junction is readable from RULES.READ_Z, which is checked
--      against the max speed (sprint included) in M.visible_before_window_end_s (>= 1.5 s before the window ends)
local cfg = require "main.level2.level2_config"
local hero = require "main.level2.l2_hero"

local R, L2, V, OB = cfg.RULES, cfg.LEVEL2, cfg.VIEW, cfg.OBST
local SEC, PACE, SP = R.SECTIONS, R.PACE, L2.SPRINT
local SC = cfg.SHOWCASE and cfg.SHOWCASE.ON and cfg.SHOWCASE    -- the fixed opening with every obstacle (or nil)
if _G.L2_TEST and _G.L2_TEST.sc == "tunnel" then SC = cfg.SHOWCASE_TUNNEL end    -- dev: html5 ?l2&sc=tunnel (a long run-up into a full-length tunnel)
local H = V.PATH_HALF
local M = {}

local function rng(seed)
    local s = math.floor(seed) % 2147483646 + 1
    return function()
        s = (s * 16807) % 2147483647
        return (s - 1) / 2147483646
    end
end

local function rand(g, a, b) return a + (b - a) * g.r() end
local function lerp(a, b, k) return a + (b - a) * k end
local function clamp01(x) return x < 0 and 0 or (x > 1 and 1 or x) end

local function weighted(g, w)
    local keys, total = {}, 0
    for k, v in pairs(w) do if v > 0 then keys[#keys + 1] = k; total = total + v end end
    table.sort(keys)   -- pairs order is not stable: keep seeds reproducible
    local x = g.r() * total
    for _, k in ipairs(keys) do
        x = x - w[k]
        if x <= 0 then return k end
    end
    return keys[#keys]
end

function M.stage_at(d)
    local st = R.STAGES[1]
    for _, s in ipairs(R.STAGES) do if d >= s.from then st = s end end
    return st
end

-- ── intensity and sections ───────────────────────────────────────────────────────────────────────────────────────────
function M.intensity(d)
    return lerp(PACE.I_MIN, 1, clamp01(d / PACE.FULL_M))
end

local function push(g, kind, len, extra)
    local s = { kind = kind, d0 = g.sec_end, d1 = g.sec_end + len, n = #g.secs + 1 }
    if extra then for k, v in pairs(extra) do s[k] = v end end
    g.secs[#g.secs + 1] = s
    g.sec_end = s.d1
end

-- ── set-pieces: a piece = { type, items = { { kind, off (m from the section start), ... } }, deco } built when planned ──────
local APP, SW, SPD = OB.APPROACH, OB.SWING, R.SETPIECES

-- the last moment (s before the item's centre) an input still clears it
function M.last_valid_s(kind)
    local def = OB[kind]
    if def.action == "slide" then return 0.04 end
    return def.pit and 0.15 or 0.13
end

local function choose_piece(g, d)
    local P = g.plan
    local ids = {}
    for id, def in pairs(SPD) do
        if d >= def.from and id ~= P.last_piece and not (id == "stampede" and d - P.last_stamp < def.every_m) then ids[#ids + 1] = id end
    end
    table.sort(ids, function(a, b) if SPD[a].from ~= SPD[b].from then return SPD[a].from < SPD[b].from end return a < b end)
    if #ids == 0 then return nil end
    for _, id in ipairs(ids) do if not g.seen_piece[id] then return id end end   -- one new idea at a time
    return ids[1 + math.floor(g.r() * #ids)]
end

-- over (showcase): fields that replace SPD[id]'s, plus kinds / offs (fixed items) and sec_len
local function build_piece(g, id, d0, over)
    local def = SPD[id]
    if over then
        def = {}
        for k, v in pairs(SPD[id]) do def[k] = v end
        for k, v in pairs(over) do def[k] = v end
    end
    local piece = { type = id, items = {}, deco = {} }
    local len = rand(g, def.len[1], def.len[2])
    if id == "stampede" and not def.kinds then piece.items = nil; return piece, len end   -- no fixed items: combo patterns at the top intensity
    local n = def.kinds and #def.kinds or def.n[1] + math.floor(g.r() * (def.n[2] - def.n[1] + 1))
    local off = hero.speed_at(d0) * cfg.RULES.FIRST_ITEM_S
    for i = 1, n do
        if def.offs then off = def.offs[i] end
        local v = hero.speed_at(d0 + off)
        local it = {}
        if id == "roll" then
            it = { kind = "roll" }
            if g.r() < def.mixed_branch and i > 1 then it = { kind = "branch" } end
        elseif id == "vine" then
            it = { kind = g.r() < def.swinger_chance and "swinger" or "vine" }
            it.blocked = true                         -- there is no "free" phase: it always blocks (grammar by height band)
            it.phi = g.r() < 0.5 and 0 or math.pi     -- swinging toward / away from him as he arrives (always at the low point)
            it.Pm = v * SW.T_S
        elseif id == "bridge" then it = { kind = "gap" }
        elseif id == "tunnel" then it = { kind = "roots" }
        elseif id == "ambush" then
            it = { kind = g.r() < def.high_chance and "leap_high" or "leap_low", side = g.r() < 0.5 and -1 or 1 }
        end
        if def.kinds then it.kind = def.kinds[i] end
        it.off, it.img = off, OB[it.kind].img[1]
        local ap = APP[it.kind]
        if ap then it.c, it.B = ap.c, math.min(ap.burst_s * v, APP.READ_AHEAD_M / (1 + ap.c)) end
        piece.items[#piece.items + 1] = it
        if not def.offs then off = off + v * rand(g, def.gap[1], def.gap[2]) end
    end
    local last = piece.items[#piece.items].off
    len = def.sec_len or last + R.TAIL_ITEM_M
    if id == "bridge" then
        local a, b = math.max(0, piece.items[1].off - def.pre_m), last + def.post_m
        piece.bridge = { off0 = a, off1 = b }
        for o = a, b, def.post_step_m do
            piece.deco[#piece.deco + 1] = { kind = "post", off = o, lat = -(H + 0.55) }
            piece.deco[#piece.deco + 1] = { kind = "post", off = o, lat = H + 0.55 }
        end
    elseif id == "tunnel" then
        piece.deco[#piece.deco + 1] = { kind = "arch", off = 3 }
        piece.deco[#piece.deco + 1] = { kind = "exit", off = len - 2 }                     -- the warm light at the way out
        for k = -1, 1, 2 do piece.deco[#piece.deco + 1] = { kind = "fly", off = len - 4 - 3 * (k + 1), lat = k * 2.4, lift = 1.2 } end
        for i = 1, def.flies do piece.deco[#piece.deco + 1] = { kind = "fly", off = 4 + (len - 6) * (i - 0.5) / def.flies, lat = rand(g, -2.2, 2.2), lift = rand(g, 0.3, 1.9) } end
    elseif id == "ambush" then
        for _, it in ipairs(piece.items) do
            piece.deco[#piece.deco + 1] = { kind = "bush", off = it.off + it.c * it.B, lat = it.side * APP[it.kind].lat, item = it }
        end
    end
    return piece, len
end

local function plan_more(g)
    local P = g.plan
    local d = g.sec_end
    if SC and P.sc <= #SC.SECTIONS then                      -- the showcase opening, as written
        local e = SC.SECTIONS[P.sc]
        P.sc = P.sc + 1
        if e[1] == "setpiece" then
            local piece, len = build_piece(g, e[2], d, e)
            push(g, "setpiece", len, { piece = piece, stampede = e[2] == "stampede", calm = 0 })
            g.seen_piece[e[2]] = true
            P.last_set, P.last_piece = g.sec_end, e[2]
            if e[2] == "stampede" then P.last_stamp = d end
        else
            push(g, e[1], e[2])
        end
        if P.sc > #SC.SECTIONS then P.step = 4 end            -- then a breather and the normal waves
        return
    end
    if #g.secs == 0 then push(g, "warmup", SEC.WARMUP_M); return end
    local I = M.intensity(d)
    local step = P.step
    P.step = step % 4 + 1
    if step == 1 then
        local sprint = d >= SP.FROM_M and d - P.last_sprint >= SP.MIN_GAP_M and g.r() < SP.CHANCE
        if sprint then
            P.last_sprint = d
            push(g, "flow", rand(g, SP.LEN_M[1], SP.LEN_M[2]), { sprint = true })
        else
            push(g, "flow", rand(g, SEC.FLOW[1], SEC.FLOW[2]))
        end
    elseif step == 2 then
        if I >= SEC.COMBO_FROM_I then push(g, "combo", rand(g, SEC.COMBO[1], SEC.COMBO[2]))
        else push(g, "flow", rand(g, SEC.FLOW[1], SEC.FLOW[2])) end
    elseif step == 3 then
        local id = (d >= SEC.SETPIECE_FROM_M and d - P.last_set >= P.next_set - SEC.PIECE_LEAD_M) and choose_piece(g, d + SEC.CALM_M)
        if id then
            P.last_set, P.next_set = d, rand(g, SEC.SETPIECE_EVERY_M[1], SEC.SETPIECE_EVERY_M[2])
            P.last_piece = id
            g.seen_piece[id] = true
            if id == "stampede" then P.last_stamp = d end
            push(g, "calm", SEC.CALM_M)
            local piece, len = build_piece(g, id, g.sec_end)
            push(g, "setpiece", len, { piece = piece, stampede = id == "stampede", calm = SEC.CALM_M })
        else
            push(g, "combo", rand(g, SEC.COMBO[1], SEC.COMBO[2]))
        end
    else
        push(g, "breather", lerp(SEC.BREATHER[1], SEC.BREATHER[2], I))
    end
end

local function ensure(g, d)
    while g.sec_end < d + SEC.LOOKAHEAD_M do plan_more(g) end
end

function M.section_at(g, d)
    ensure(g, d)
    local secs = g.secs
    local i = g.sidx
    if secs[i].d0 > d then i = 1 end
    while secs[i].d1 <= d and secs[i + 1] do i = i + 1 end
    g.sidx = i
    return secs[i]
end

-- speed (m/s) at distance d: the ramp, times the sprint envelope inside a sprint section
function M.speed(g, d)
    local v = hero.speed_at(d)
    local sec = M.section_at(g, d)
    if sec.sprint then
        local k = math.min(d - sec.d0, sec.d1 - d) / SP.EASE_M
        v = v * (1 + SP.MULT * clamp01(k))
    end
    return v
end

-- 0..1 sprint envelope at d (for the visuals)
function M.sprint_env(g, d)
    local sec = M.section_at(g, d)
    if not sec.sprint then return 0 end
    return clamp01(math.min(d - sec.d0, sec.d1 - d) / SP.EASE_M)
end

-- s metres reached after t seconds of running from segment position s0 (segment starting at distance d0)
function M.s_after(g, d0, s0, t)
    local s, dt = s0, 0.02
    local n = math.floor(t / dt)
    for _ = 1, n do s = s + M.speed(g, d0 + s) * dt end
    return s + M.speed(g, d0 + s) * (t - n * dt)
end

-- seconds to run from s0 to s1
function M.time_between(g, d0, s0, s1)
    local t, s, dt = 0, s0, 0.02
    while s < s1 do s = s + M.speed(g, d0 + s) * dt; t = t + dt end
    return t
end

-- 0..1 darkness in the hollow-tree tunnel at distance d (fades in and out over the piece's fade_m)
function M.dark_env(g, d)
    local sec = M.section_at(g, d)
    if sec.kind == "setpiece" and sec.piece and sec.piece.type == "tunnel" then
        return clamp01(math.min(d - sec.d0, sec.d1 - d) / SPD.tunnel.fade_m)
    end
    return 0
end

-- A pendulum's state when the hero is at run_s (extra_m: more distance the phase has run, the swing carries on after a crash).
-- The phase runs with his distance (o.Pm m per swing), so what he sees on arrival is fixed by the plan: o.phi.
-- Both obstacles ALWAYS block (the answer never depends on the phase): the vine's bar is level at head height whatever the
-- sway, the log crosses his lane low whatever the swing. Returns
--   th    angle (rad, + = to the right for the vine, forward along the path for the log)
--   lat   the bar's lateral shift (m, vine) - always inside the band, the bar spans the whole path
--   dx    how far the log is from o.s along the path (m): the hitbox moves with it
--   lo, hi  the danger band above the ground at the centre line (m): vine bar body / log bottom and top
function M.phase(o, run_s, extra_m) return o.phi - 2 * math.pi * (o.s - run_s - (extra_m or 0)) / o.Pm end

function M.pend(o, run_s, extra_m) return M.pend_phase(o, M.phase(o, run_s, extra_m)) end

-- the same for a given phase (rad): the director's test hook shows a fixed phase, the contact sheet reads all six
function M.pend_phase(o, phase)
    local s = math.sin(phase)
    if o.kind == "vine" then
        local V = SW.VINE
        local th = V.SWAY_RAD * s
        local arm = V.BOUGH_M - 1.35
        return th, arm * math.sin(th), 0, V.BAR_BOTTOM_M, V.BAR_TOP_M
    end
    local G = SW.LOG
    local th = math.asin(G.AMP_M / G.ROPE_M) * s
    local rise = G.ROPE_M * (1 - math.cos(th))
    local c = G.PIVOT_M - G.ROPE_M + rise
    return th, 0, G.ROPE_M * math.sin(th), c - G.RADIUS_M, c + G.RADIUS_M
end

-- the top of the danger band of a swinging log (the hero clears it with his feet above this)
function M.pend_top(o, run_s) local _, _, _, _, hi = M.pend(o, run_s); return hi end

-- the largest speed that can occur near d (fairness distances use this)
local function vmax(d) return hero.speed_at(d) * (1 + SP.MULT) end

-- shortest straight (centre to centre) for a segment starting at distance d0 (rule 2)
function M.min_len(d0, quick)
    local v = vmax(d0 + 60)
    local extra = quick and R.EXTRA_QUICK_S or R.MIN_STRAIGHT_EXTRA_S
    return H + v * (R.HUMAN_REACTION_S + L2.TURN_SWING_S + extra) + L2.TURN_WINDOW_M
end

-- the end of the turn window (the wall), as s of the segment
function M.wall_s(len) return len + H - L2.WALL_GAP_M end

function M.new(seed)
    local g = { r = rng(seed or 1), k = 0, d0 = 0, last_kind = nil, same = 0, secs = {}, sec_end = 0, sidx = 1,
                seen = {}, last_side = nil }
    g.seen_piece = {}
    g.plan = { step = 1, last_sprint = -1e9, last_set = 0, next_set = 0, last_piece = nil, last_stamp = -1e9, sc = 1 }
    g.plan.next_set = rand(g, SEC.SETPIECE_EVERY_M[1], SEC.SETPIECE_EVERY_M[2])
    return g
end

local function pick_junction(g, st, quick)
    local w = {}
    for k, v in pairs(st.J) do w[k] = v end
    if quick then w = { L = 1 } end
    if g.last_kind and g.same >= R.MAX_SAME_J then
        local others = 0
        for k, v in pairs(w) do if k ~= g.last_kind then others = others + v end end
        if others > 0 then w[g.last_kind] = 0 end
    end
    local kind = weighted(g, w)
    if kind == g.last_kind then g.same = g.same + 1 else g.last_kind, g.same = kind, 1 end
    local side = g.r() < 0.5 and "left" or "right"
    if kind == "L" and g.last_side and (quick or g.r() < PACE.ZIGZAG) then
        side = g.last_side == "left" and "right" or "left"       -- left, then right soon after
    end
    if kind == "L" then
        g.last_side = side
        return { kind = "L", left = side == "left", right = side == "right" }
    end
    if kind == "T" then g.last_side = nil; return { kind = "T", left = true, right = true } end
    g.last_side = side == "left" and "right" or "left"           -- the way to go is the open one
    return { kind = "FORK", left = true, right = true, blocked = side }
end

local function ball_arc(balls, s_log, v)
    local span = v * L2.JUMP_S
    for _, f in ipairs({ -0.32, -0.16, 0, 0.16, 0.32 }) do
        local u = 0.5 + f
        balls[#balls + 1] = { s = s_log + f * span, h = 4 * L2.JUMP_H * u * (1 - u) + 0.5 }
    end
end

-- ── patterns ─────────────────────────────────────────────────────────────────────────────────────────────────────────
-- positions (s) of a pattern's items when its first item is at s0
local function layout(pat, s0, v_at)
    local out, s = {}, s0
    for i, it in ipairs(pat.items) do
        if i > 1 then s = s + v_at(s) * it[2] end
        out[i] = s
    end
    return out
end

-- a pattern of `anchor` for distance d: a never-used one first (one new idea at a time), else weighted. nil if none.
local function pick_pattern(g, anchor, d, multi, maxlen)
    local fresh, all, total = {}, {}, 0
    for _, p in ipairs(R.PATTERNS) do
        if p.anchor == anchor and d >= p.from and (not multi or #p.items >= 2) and (not maxlen or #p.items <= maxlen) then
            all[#all + 1] = p
            total = total + p.w
            if not g.seen[p.id] then fresh[#fresh + 1] = p end
        end
    end
    if #all == 0 then return nil end
    if #fresh > 0 then return fresh[1] end
    local x = g.r() * total
    for _, p in ipairs(all) do
        x = x - p.w
        if x <= 0 then return p end
    end
    return all[#all]
end

local function add_items(g, spec, pat, xs)
    g.seen[pat.id] = true
    for i, it in ipairs(pat.items) do
        local kind = it[1]
        spec.obst[#spec.obst + 1] = { kind = kind, s = xs[i], img = OB[kind].img[1 + math.floor(g.r() * #OB[kind].img)], pat = pat.id }
    end
end

local function sec_kind_ok(sec) return sec.kind == "flow" or sec.kind == "combo" or sec.kind == "setpiece" end

-- the next segment; d0 = the distance run at its start
function M.next(g, d0)
    g.k = g.k + 1
    local I0 = M.intensity(d0)
    local st = M.stage_at(d0)
    local spec = { k = g.k, d0 = d0, obst = {}, balls = {} }
    local quick = g.k > 1 and I0 >= PACE.QUICK_FROM_I and g.r() < PACE.QUICK_CHANCE
    spec.quick = quick
    local lo, hi
    if g.k == 1 then lo, hi = R.FIRST_SEG_M[1], R.FIRST_SEG_M[2]
    else
        lo, hi = lerp(PACE.LEN_CALM[1], PACE.LEN_HARD[1], I0), lerp(PACE.LEN_CALM[2], PACE.LEN_HARD[2], I0)
    end
    spec.len = math.max(rand(g, lo, hi), M.min_len(d0, quick))
    if quick then spec.len = M.min_len(d0, true) + rand(g, 0, 4) end
    local scj = SC and SC.JUNCTIONS[g.k]
    if scj then
        quick, spec.quick = false, false
        spec.len = math.max(scj.at - d0, M.min_len(d0, false))
        st = { J = { [scj.kind] = 1 } }
    end
    -- a set-piece (with the calm before it) is never cut by a junction: the straight is stretched to hold it all
    do
        local v1 = vmax(d0 + spec.len)
        for _ = 1, 6 do
            ensure(g, d0 + spec.len + 160)
            local moved = false
            for _, sec in ipairs(g.secs) do
                if sec.kind == "setpiece" and sec.d1 > d0 + 2 then
                    local a, b = sec.d0 - sec.calm - d0, sec.d1 - d0
                    if spec.len + H + 2 > a and spec.len - L2.TURN_WINDOW_M - 4 < b then
                        spec.len = b + L2.TURN_WINDOW_M + 4 + v1
                        moved = true
                    end
                end
            end
            if not moved then break end
        end
        if quick and spec.len > M.min_len(d0, true) + 4 then quick = false; spec.quick = false end
    end
    -- Reserve a fair straight before the guaranteed final corner. Either this segment ends at the corner, or the next
    -- one has enough room for a readable turn window; never let the random route skip or crowd the finale.
    local turn_at = L2.FINALE and L2.FINALE.TURN_AT_M
    if turn_at and d0 < turn_at then
        local remaining = turn_at - d0
        if remaining >= M.min_len(d0, false) and
            (spec.len >= remaining or spec.len + M.min_len(d0 + spec.len, false) >= remaining) then
            spec.len = remaining
        end
    end
    if turn_at and d0 + spec.len == turn_at then
        quick, spec.quick = false, false
        spec.J = { kind = "L", left = true, right = false }
    else
        spec.J = pick_junction(g, st, quick)
    end
    local B = R.BEND
    if turn_at and d0 >= turn_at then
        -- Final straight to the cabin at GOAL_M: straight approach, extends well past the finish
        local goal_s = (L2.GOAL_M or 200) - d0
        spec.len = math.max(spec.len, goal_s + 60)
        spec.bend = { amp = 0, lambda = 50, phase = 0 }
    elseif g.r() < B.CHANCE then
        spec.bend = { amp = rand(g, B.AMP[1], B.AMP[2]) * (g.r() < 0.5 and -1 or 1), lambda = rand(g, B.LAMBDA[1], B.LAMBDA[2]), phase = g.r() * 6.2832 }
    else
        spec.bend = { amp = 0, lambda = 50, phase = 0 }
    end

    -- obstacles (rules 3, 4)
    local v_at = function(s) return M.speed(g, d0 + s) end
    local win = spec.len - L2.TURN_WINDOW_M                       -- s where the window opens
    local I = M.intensity(d0 + spec.len * 0.5)
    local function gap_s(tbl, sec)
        local bonus = (sec.kind == "combo" or sec.kind == "setpiece") and 0.1 or 0
        local k = clamp01(I + bonus)
        return rand(g, lerp(tbl[1][1], tbl[2][1], k), lerp(tbl[1][2], tbl[2][2], k))
    end
    if not quick then
        local s_lo = (g.k == 1) and (SC and 0 or R.FIRST_M) or M.s_after(g, d0, 0, R.FIRST_OBST_AFTER_TURN_S)
        local s_hi = win - v_at(spec.len) * R.CLEAR_BEFORE_WINDOW_S - 0.5
        -- clear zone before the goal (Level 2 cabin at GOAL_M)
        local clear_goal_from = (cfg.LEVEL2.GOAL_M or 200) - (cfg.LEVEL2.CLEAR_GOAL_M or 50)
        local s_goal_clear = clear_goal_from - d0
        if s_goal_clear < s_hi then s_hi = math.max(0, s_goal_clear) end
        local cursor = s_lo
        -- head pattern (turn -> action soon after); the showcase segments only carry their own set-pieces
        if g.k > 1 and not scj then
            local hs = M.s_after(g, d0, 0, R.HEAD_S)
            if (d0 + hs) < clear_goal_from and sec_kind_ok(M.section_at(g, d0 + hs)) and g.r() < PACE.HEAD_CHANCE * I then
                local pat = pick_pattern(g, "head", d0 + hs)
                if pat then
                    local xs = layout(pat, hs, v_at)
                    if xs[#xs] < s_hi - 8 then
                        add_items(g, spec, pat, xs)
                        cursor = xs[#xs] + v_at(xs[#xs]) * gap_s(PACE.GAP_COMBO, { kind = "combo" })
                    end
                end
            end
        end
        -- tail pattern (action -> turn soon after): reserves the end of the straight
        local tail_first
        do
            local ts = win - v_at(win) * R.TAIL_CLEAR_S
            if not scj and sec_kind_ok(M.section_at(g, d0 + ts)) and g.r() < PACE.TAIL_CHANCE * I then
                local pat = pick_pattern(g, "tail", d0 + ts)
                if pat then
                    -- items are laid out backwards from the last one
                    local back, s = { ts }, ts
                    for i = #pat.items, 2, -1 do s = s - v_at(s) * pat.items[i][2]; table.insert(back, 1, s) end
                    if back[1] > cursor + 10 then
                        add_items(g, spec, pat, back)
                        tail_first = back[1]
                    end
                end
            end
        end
        if tail_first then s_hi = math.min(s_hi, tail_first - v_at(tail_first) * 1.6) end
        -- the middle, section by section
        local s = cursor
        local guard = 0
        while s <= s_hi and guard < 60 do
            guard = guard + 1
            local sec = M.section_at(g, d0 + s)
            if sec.kind == "flow" or sec.kind == "warmup" then
                local kind = g.r() < 0.5 and "log" or "branch"
                local pat = { id = kind, items = { { kind, 0 } } }
                add_items(g, spec, pat, { s })
                s = s + v_at(s) * gap_s(PACE.GAP_FLOW, sec)
            elseif sec.kind == "setpiece" and sec.piece.items then
                local pc = sec.piece
                local made = {}
                if sec.stampede and not spec.tight then spec.tight = { s0 = sec.d0 - d0, s1 = sec.d1 - d0 } end
                for _, it in ipairs(pc.items) do
                    if (sec.d0 + it.off) < clear_goal_from then
                        local o = { kind = it.kind, s = sec.d0 + it.off - d0, img = it.img, pat = "sp_" .. pc.type, c = it.c, B = it.B,
                                    phi = it.phi, Pm = it.Pm, blocked = it.blocked, side = it.side }
                        spec.obst[#spec.obst + 1] = o
                        made[it] = o
                    end
                end
                spec.deco = spec.deco or {}
                for _, dc in ipairs(pc.deco) do
                    spec.deco[#spec.deco + 1] = { kind = dc.kind, s = sec.d0 + dc.off - d0, lat = dc.lat, lift = dc.lift, type = pc.type,
                                                 obst = dc.item and made[dc.item] or nil }
                end
                if pc.bridge then spec.bridge = { s0 = sec.d0 + pc.bridge.off0 - d0, s1 = sec.d0 + pc.bridge.off1 - d0 } end
                if pc.type == "tunnel" then spec.tunnel = { s0 = sec.d0 - d0, s1 = sec.d1 - d0 } end
                g.seen[sec.piece.type] = true
                s = sec.d1 - d0 + 0.1
            elseif sec.kind == "combo" or sec.kind == "setpiece" then
                if sec.stampede and not spec.tight then spec.tight = { s0 = sec.d0 - d0, s1 = sec.d1 - d0 } end
                local pat = pick_pattern(g, "free", d0 + s, true)
                local xs = pat and layout(pat, s, v_at)
                if pat and xs[#xs] <= s_hi then
                    add_items(g, spec, pat, xs)
                    s = xs[#xs] + v_at(xs[#xs]) * gap_s(PACE.GAP_COMBO, sec)
                else
                    s = s + v_at(s) * 0.8                 -- no room for a pattern here: look a bit further on
                end
            else                                           -- breather / calm: nothing, skip to the next section
                s = math.max(s + 1, sec.d1 - d0)
            end
        end
    end
    table.sort(spec.obst, function(a, b) return a.s < b.s end)

    -- balls: the lead row after the junction (k >= 2), arcs over logs, low ones under branches, rows in free stretches
    local BL = R.BALLS
    if g.k > 1 then
        for i = 0, BL.LEAD - 1 do spec.balls[#spec.balls + 1] = { s = H + 1.0 + i * BL.STEP_M, h = BL.H } end
    end
    local busy = { { 0, (g.k > 1) and (H + 1.0 + BL.LEAD * BL.STEP_M) or 6 } }
    for _, o in ipairs(spec.obst) do
        if OB[o.kind].action == "jump" then ball_arc(spec.balls, o.s, v_at(o.s))
        else for _, x in ipairs({ -1.2, 0, 1.2 }) do spec.balls[#spec.balls + 1] = { s = o.s + x, h = BL.LOW_H } end end
        busy[#busy + 1] = { o.s - 5, o.s + 5 }
    end
    busy[#busy + 1] = { spec.len - L2.TURN_WINDOW_M, spec.len + H }
    for i = 1, #busy - 1 do
        local a, b = busy[i][2] + 2, busy[i + 1][1] - 2
        local n = BL.ROW[1] + math.floor(g.r() * (BL.ROW[2] - BL.ROW[1] + 1))
        if b - a >= (n - 1) * BL.STEP_M and g.r() < BL.ROW_CHANCE then
            local s0 = (a + b) * 0.5 - (n - 1) * BL.STEP_M * 0.5
            for j = 0, n - 1 do spec.balls[#spec.balls + 1] = { s = s0 + j * BL.STEP_M, h = BL.H } end
        end
    end
    table.sort(spec.balls, function(x, y) return x.s < y.s end)
    return spec
end

-- bend offset (m, to the right of the centre line) at s; the shader l2_ground.fp has the same function
function M.bend(spec, s)
    local b = spec.bend
    if not b or b.amp == 0 then return 0 end
    local E0, E1 = R.BEND.EDGE_M, R.BEND.RAMP_M
    local e1 = math.min(1, math.max(0, (s - E0) / E1))
    local e2 = math.min(1, math.max(0, (spec.len - E0 - s) / E1))
    return b.amp * math.sin(6.2831853 * s / b.lambda + b.phase) * e1 * e2
end

-- static check of rule 5: seconds from "readable" to the end of the window at the max speed (sprint included)
function M.visible_before_window_end_s()
    -- readable when the junction's near edge is READ_Z from the camera = READ_Z - CAM_D ahead of the hero;
    -- the window ends at the wall (len + H - WALL_GAP_M)
    local ahead_near = R.READ_Z - V.CAM_D
    return (ahead_near + 2 * H - L2.WALL_GAP_M) / (L2.SPEED_MAX * (1 + SP.MULT))
end

return M
