-- tools/level2_sim.lua: worker body of `node tools/level2_sim.js` (seeds FIRST .. FIRST+COUNT-1). Sets RESULT (JSON).
-- Every seed: the real Level 2 rules (main/level2/l2_run.lua + l2_rules.lua) run frame by frame at 60 fps with two bots
-- (main/level2/l2_bot.lua) up to GOAL_M (+ a margin): the HUMAN one (0.9 s reaction) and a SLOPPY one (1.1 s), plus static
-- checks of every generated segment (fairness: warnings, calm before/after turns, spacing of required inputs).
local cfg = require "main.level2.level2_config"
local run_m = require "main.level2.l2_run"
local rules = require "main.level2.l2_rules"
local bot_m = require "main.level2.l2_bot"

local L2, R, V = cfg.LEVEL2, cfg.RULES, cfg.VIEW
local H = V.PATH_HALF
local DT = 1 / 60
local GOAL = (SIM_M and SIM_M > 0) and SIM_M or (L2.GOAL_M + 20)
local KINDS = { "warmup", "flow", "combo", "setpiece", "breather", "calm" }

local function new_stats()
    local t = { seeds = 0, dead = {}, causes = {}, stumbles = 0, metres = 0, balls = 0, near = 0, late = 0, clean = 0,
                vis_min = 1e9, slack_min = 1e9, warn_min = 1e9, sec_t = {}, sec_in = {}, c_sum = 0, c_n = 0, sprint_t = 0, time = 0,
                sets = 0, piece = {}, pats = {}, death_pat = {} }
    for _, k in ipairs(KINDS) do t.sec_t[k], t.sec_in[k] = 0, 0 end
    return t
end

local res = { human = new_stats(), sloppy = new_stats(), turns = { L = 0, T = 0, FORK = 0 },
              calm_min = 1e9, pre_window_min = 1e9, straight_min = 1e9, input_gap_min = 1e9, item_gap_min = 1e9,
              static_warn_min = 1e9, viol = {}, segs = 0 }

local function speed_of(g, d) return rules.speed(g, d) end

-- static rules on a generated segment (checked once per spec, on the human run)
local function check_spec(spec, seed, g)
    res.segs = res.segs + 1
    local v_end = speed_of(g, spec.d0 + spec.len)
    local exit_to_window = (spec.len - L2.TURN_WINDOW_M) / v_end
    local need = R.HUMAN_REACTION_S + L2.TURN_SWING_S + (spec.quick and R.EXTRA_QUICK_S or R.MIN_STRAIGHT_EXTRA_S)
    if spec.k > 1 and not spec.quick then res.straight_min = math.min(res.straight_min, (spec.len - L2.TURN_WINDOW_M - H) / v_end) end
    if spec.k > 1 and (spec.len - L2.TURN_WINDOW_M - H) / v_end < need - 1e-6 then
        res.viol[#res.viol + 1] = seed .. ":short" .. spec.k
    end
    local prev_t, prev_kind
    for i, o in ipairs(spec.obst) do
        local v = speed_of(g, spec.d0 + o.s)
        local t_o = rules.time_between(g, spec.d0, 0, o.s)       -- s from the turn
        if spec.k > 1 then
            if i == 1 then
                res.calm_min = math.min(res.calm_min, t_o)
                if t_o < R.HEAD_S - 1e-6 then res.viol[#res.viol + 1] = seed .. ":calm" .. spec.k end
            end
        end
        local last = rules.last_valid_s(o.kind)
        -- readable from 36 m ahead, but not before the camera has swung round (0.25 s after the turn)
        local s_vis = math.max(0, o.s - (o.B or (R.READ_Z - V.CAM_D)))
        local t_vis = rules.time_between(g, spec.d0, 0, s_vis)
        if spec.k > 1 then t_vis = math.max(L2.TURN_SWING_S, t_vis) end
        local warn = t_o - last - t_vis
        res.static_warn_min = math.min(res.static_warn_min, warn)
        if warn < R.MIN_WARN_S - 1e-6 then res.viol[#res.viol + 1] = seed .. ":warn" .. spec.k .. "/" .. i end
        if prev_t then
            local ideal_gap = (o.s - spec.obst[i - 1].s) / v - 0.0
            res.item_gap_min = math.min(res.item_gap_min, ideal_gap)
            if ideal_gap < R.MIN_INPUT_GAP_S - 1e-6 then res.viol[#res.viol + 1] = seed .. ":igap" .. spec.k .. "/" .. i end
        end
        prev_t = t_o
        local pre = (spec.len - L2.TURN_WINDOW_M - o.s) / v
        if i == #spec.obst then
            res.pre_window_min = math.min(res.pre_window_min, pre)
            -- jump / slide input (ideal moment: centre - lead) to the window opening
            local lead = (cfg.OBST[o.kind].action == "jump") and L2.JUMP_S * 0.5 or L2.SLIDE_S * 0.5
            if pre + lead < R.MIN_INPUT_GAP_S - 1e-6 then res.viol[#res.viol + 1] = seed .. ":turn_gap" .. spec.k end
            res.input_gap_min = math.min(res.input_gap_min, pre + lead)
        end
        if o.s >= spec.len - L2.TURN_WINDOW_M then res.viol[#res.viol + 1] = seed .. ":in_window" .. spec.k end
        if o.pat then res.human.pats[o.pat] = (res.human.pats[o.pat] or 0) + 1 end
    end
    if spec.quick and #spec.obst > 0 then res.viol[#res.viol + 1] = seed .. ":quick_obst" .. spec.k end
end

local function play(seed, st, opts, check)
    st.seeds = st.seeds + 1
    local run = run_m.new(seed)
    local bot = bot_m.new(seed * 7 + 3, opts)
    local checked = {}
    local frames, cap = 0, math.ceil(GOAL / L2.SPEED_START / DT) + 600
    local last_sec
    while run.d < GOAL and frames < cap do
        frames = frames + 1
        local spec = run.seg.spec
        if check and not checked[spec] and not run.seg.dead then checked[spec] = true; check_spec(spec, seed, run.g) end
        bot_m.step(bot, run)
        local evs = run_m.update(run, DT)
        local kind = run.section and run.section.kind or "flow"
        st.sec_t[kind] = (st.sec_t[kind] or 0) + DT
        st.time = st.time + DT
        if run.sprint > 0.5 then st.sprint_t = st.sprint_t + DT end
        for _, e in ipairs(evs) do
            if e.id == "turn" then
                local k = run.seg.prev and run.seg.prev.spec.J.kind
                if k and st == res.human then res.turns[k] = res.turns[k] + 1 end
                st.sec_in[kind] = st.sec_in[kind] + 1
            elseif e.id == "jump" or e.id == "slide" then st.sec_in[kind] = st.sec_in[kind] + 1
            elseif e.id == "stumble" then st.stumbles = st.stumbles + 1
            elseif e.id == "crash" then st.causes[e.a] = (st.causes[e.a] or 0) + 1
            elseif e.id == "setpiece" then st.sets = st.sets + 1; st.piece[e.a] = (st.piece[e.a] or 0) + 1 end
        end
        st.c_sum = st.c_sum + run.chase.c; st.c_n = st.c_n + 1
        if run.state ~= "run" then break end
    end
    if run.state ~= "run" or run.d < GOAL then
        st.dead[#st.dead + 1] = seed .. ":" .. tostring(run.cause or "timeout") .. "@" .. math.floor(run.d)
        local key = tostring(run.cause_pat or run.cause)
        st.death_pat[key] = (st.death_pat[key] or 0) + 1
    end
    st.metres = st.metres + math.min(run.d, GOAL)
    st.balls = st.balls + run.balls
    st.near, st.late, st.clean = st.near + (run.near_n or 0), st.late + (run.late_n or 0), st.clean + run.clean
    st.vis_min = math.min(st.vis_min, bot.stats.vis_min)
    st.slack_min = math.min(st.slack_min, bot.stats.slack_min)
    st.warn_min = math.min(st.warn_min, bot.stats.warn_min)
end

for seed = FIRST, FIRST + COUNT - 1 do
    play(seed, res.human, nil, true)
    play(seed, res.sloppy, { react = 1.1, react_spread = 0.1, jitter = 0.16, turn_spread = 0.55 }, false)
end
res.static_vis_s = rules.visible_before_window_end_s()
RESULT = tojson(res)
