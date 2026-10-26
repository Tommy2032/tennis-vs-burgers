-- tools/level1_run_sim.lua: worker body of `node tools/level1_safe_sim.js run | legacy` (see that file). Sets RESULT (JSON).
local legacy = __LEGACY__
if legacy then   -- the numbers the old generator ran with
  local S = cfg.SPAWN
  S.CHUNK_M, S.GROUPS_EASY, S.GROUPS_DENSE, S.DENSE_RUN = 6.0, { 1, 2 }, { 2, 3 }, { 2, 3 }
end
local gen = legacy and require("level1_spawner_v1") or require("main.level1.level1_spawner")
local ctx = rules.context(cfg)
local DT = rules.DT
local v = cfg.ESCAPE.SCROLL_SPEED
local goal_px = cfg.LEVEL.GOAL_M * cfg.PX_PER_M
local n = math.ceil(goal_px / v / DT) + 80
local KINDS = { "hazards", "fries", "pizza", "oncoming", "parked" }
local CAP = 40

-- the burgers' hops (burger.script, tuned by cfg.BURGER_JUMP): a car in a lane makes that lane's burger hop; the burger's rest
-- position never changes, so the only effect on the chase is the burger's hitbox rising toward the hero while he is in that
-- lane. The hero never has to wait (the road scrolls at a constant speed), so the burgers never close in; what is left is
-- the gap at the apex of a hop: gap(u) = REST_GAP - (JUMP_HEIGHT + growth of the box) * h(u), h = 1 - |2u-1|^HANG.
local BS, PS = 0.55 * 151.2 / 110, 0.75 * 151.2 / 174                  -- visual_config: BURGER_SCALE, PLAYER_SCALE
local REST_GAP = 85
local D_ROW = REST_GAP + 99 * PS + 39.75 * BS                            -- hero row - burger row (visual.BURGER_Y)
local BJ = cfg.BURGER_JUMP
local HOP_H = BJ.HEIGHT_K * 110 * BS
local HOP_GROW = 39.75 * BS * (BJ.PEAK_SCALE - 1)
local HANG, BURGER_HIT_H = 3.2, 47 * 2 * BS
local function hop_flight(len, vv) return math.max(BJ.MIN_S, math.min(BJ.MAX_S, (len + BURGER_HIT_H) / vv * BJ.MARGIN)) end
local function hops(list, lane_at)
  local n, in_lane, gap_min = 0, 0, 1e9
  for _, hz in ipairs(list) do
    if hz.kind == "parked_car" or hz.kind == "oncoming_car" then
      local vv = hz.kind == "oncoming_car" and (v + hz.speed) or v
      local size = cfg.ROAD_VEHICLES.SPRITE_SIZES[hz.anim] or cfg.ROAD_VEHICLES.SPRITE_SIZES.sedan_normal
      local T = hop_flight(size.h * cfg.car_scale(hz.anim), vv)
      local tb = hz.kind == "oncoming_car" and (hz.at_y / v + D_ROW / vv) or (hz.at_y + D_ROW) / v
      n = n + 1
      local inl = false
      for i = 0, 40 do
        local u = i / 40
        if lane_at(tb + (u - 0.5) * T) == hz.lane then
          inl = true
          gap_min = math.min(gap_min, REST_GAP - (HOP_H + HOP_GROW) * (1 - math.abs(2 * u - 1) ^ HANG))
        end
      end
      if inl then in_lane = in_lane + 1 end
    end
  end
  return n, in_lane, gap_min
end

local R = { seeds = 0, sum = {}, mn = {}, moves = 0, no_route = {}, traps = {}, corr_dead = {}, corridor_bad = {}, rule_viol = {},
            human_runs = 0, human_dead = {},
            evil_runs = 0, evil_traps = {}, evil_dead = {}, dead_causes = {}, net_asked = 0, net_denied = 0, rej = {},
            worst = {}, trail_dead = {}, lessons_bad = {}, variety_bad = {}, zone_sum = {}, varied_sum = {}, trail_m_sum = 0, trail_m_min = 1e9, trail_m_max = 0,
            trail_clear_min = 1e9, trail_changes_sum = 0, trail_changes_min = 1e9, trail_changes_max = 0, attempts_sum = 0, attempts_max = 0,
            lesson_gap_min = 1e9, lesson_gap_active = 1e9, combos_sum = 0, combos_min = 1e9, max_run = 0, vtype_sum = {}, vtype_min = {}, combo_kinds = {}, hop_n = 0, hop_in = 0, hop_gap_min = 1e9, dead_ends_total = 0, margin_min = 1e9, margin_sum = 0, warn_min = 1e9 }
for _, k in ipairs(KINDS) do R.sum[k], R.mn[k], R.zone_sum[k], R.varied_sum[k] = 0, 1e9, 0, 0 end
local function push(list, x) if #list < CAP then list[#list + 1] = x end end

for seed = FIRST, FIRST + COUNT - 1 do
  local list, st, cor = gen.generate_level(seed, cfg)
  R.seeds = R.seeds + 1
  for _, k in ipairs(KINDS) do R.sum[k] = R.sum[k] + st[k]; R.mn[k] = math.min(R.mn[k], st[k]) end
  if st.zone then
    for _, k in ipairs(KINDS) do
      R.zone_sum[k] = R.zone_sum[k] + st.zone[k]
      R.varied_sum[k] = R.varied_sum[k] + st.varied[k]
    end
    R.trail_m_sum, R.trail_m_min, R.trail_m_max = R.trail_m_sum + st.trail_m, math.min(R.trail_m_min, st.trail_m), math.max(R.trail_m_max, st.trail_m)
    R.trail_clear_min = math.min(R.trail_clear_min, st.route.min_clear)
    R.trail_changes_sum = R.trail_changes_sum + st.route.changes
    R.trail_changes_min, R.trail_changes_max = math.min(R.trail_changes_min, st.route.changes), math.max(R.trail_changes_max, st.route.changes)
    R.attempts_sum, R.attempts_max = R.attempts_sum + st.attempts, math.max(R.attempts_max, st.attempts)
    if not st.lessons_ok then push(R.lessons_bad, seed) end
    R.lesson_gap_min = math.min(R.lesson_gap_min, st.lesson_gap_min)
    R.lesson_gap_active = math.min(R.lesson_gap_active, st.lesson_gap_active)
    local vr = st.variety
    if not vr.ok then push(R.variety_bad, seed) end
    R.combos_sum, R.combos_min = R.combos_sum + vr.n_combos, math.min(R.combos_min, vr.n_combos)
    R.max_run = math.max(R.max_run, vr.max_run)
    for ty, c in pairs(vr.per_type) do
      R.vtype_sum[ty] = (R.vtype_sum[ty] or 0) + c
      R.vtype_min[ty] = math.min(R.vtype_min[ty] or 1e9, c)
    end
    for key in pairs(vr.combos) do R.combo_kinds[key] = (R.combo_kinds[key] or 0) + 1 end
  end  R.margin_min = math.min(R.margin_min, st.margin); R.margin_sum = R.margin_sum + st.margin
  R.warn_min = math.min(R.warn_min, st.min_warn)
  if not st.valid then push(R.rule_viol, seed) end
  if cor then R.moves = R.moves + #cor.moves end
  if st.corridor_ok == false then push(R.corridor_bad, seed) end
  -- (1) is there ANY way through? the rule book's windows, margin 0.1 s, reaction rule
  if not rules.passable(list, goal_px, cfg, { margin = 0.1, reaction = cfg.SPAWN.MIN_REACTION_S }) then push(R.no_route, seed) end
  -- (2) dead ends reachable by admissible choices (exact closure), margin 0.1 s (the generator used 0.25)
  local blocked = rules.blocked_of(list, n, cfg, 0.1)
  local nd, first = rules.level_traps(ctx, blocked, n, 3)
  if nd > 0 then
    R.dead_ends_total = R.dead_ends_total + 1
    push(R.traps, { seed = seed, nd = nd, t = (first.s - 1) * DT, lane = first.lane })
  end
  -- (3) the corridor bot in the faithful sim (new generator only)
  if cor then
    local res = lib.faithful_run(list, cfg, lib.corridor_policy(rules, cfg, cor))
    if res.dead then
      push(R.corr_dead, { seed = seed, cause = res.cause, t = res.t, id = res.id })
      if res.t < st.trail_t then push(R.trail_dead, { seed = seed, cause = res.cause, t = res.t }) end
    end
  end
  if cor then
    local xs_lane = function(t) local s = math.floor(t / DT) + 1 return (rules.corridor_lane_at(cor, s)) end
    local hn, hi, hg = hops(list, xs_lane)
    R.hop_n, R.hop_in, R.hop_gap_min = R.hop_n + hn, R.hop_in + hi, math.min(R.hop_gap_min, hg)
  end
  -- (3b) Human bot in the faithful sim (sees on screen, reacts after HUMAN_REACTION_S, 1-lane moves, no foreknowledge)
  if not legacy then
    R.human_runs = R.human_runs + 1
    local hpol = lib.human_bot_policy(rules, cfg, list)
    local hres = lib.faithful_run(list, cfg, hpol)
    if hres.dead then push(R.human_dead, { seed = seed, cause = hres.cause, t = hres.t, id = hres.id }) end
  end
  -- (4) evil bots: random admissible choices in the window model, replayed in the faithful sim
  local rng = rules.create_rng(seed * 7 + 3)
  rules.rt_init(list, cfg, seed)
  for run = 1, 3 do
    local plan, trap = lib.evil_bot(rules, ctx, blocked, n, rng, 0.04 + 0.05 * run)
    R.evil_runs = R.evil_runs + 1
    if trap then
      push(R.evil_traps, { seed = seed, t = (trap.s - 1) * DT, lane = trap.lane })
    else
      local pol = lib.plan_policy(rules, cfg, plan)
      local res = lib.faithful_run(list, cfg, pol)
      if res.dead then
        push(R.evil_dead, { seed = seed, cause = res.cause, t = res.t, kind = res.kind })
        R.dead_causes[res.cause] = (R.dead_causes[res.cause] or 0) + 1
      end
      -- the runtime net is asked about every hazard just before its first window opens, with the bot where it stands
      for i, hz in ipairs(list) do
        local t0 = 1e9
        for _, w in ipairs(rules.windows_of(hz, cfg)) do t0 = math.min(t0, w.t0) end
        R.net_asked = R.net_asked + 1
        if not rules.rt_attack_ok(hz.id or i, pol(t0 - 0.2), (t0 - 0.2) * v, hz.kind) then R.net_denied = R.net_denied + 1 end
      end
    end
  end
  for k, c in pairs(st.rejected or {}) do R.rej[k] = (R.rej[k] or 0) + c end
  push(R.worst, { seed = seed, margin = st.margin, hazards = st.hazards })
end
-- only the 6 tightest
table.sort(R.worst, function(a, b) if a.margin ~= b.margin then return a.margin < b.margin end return a.hazards > b.hazards end)
while #R.worst > 6 do table.remove(R.worst) end
R.legacy = legacy
RESULT = tojson(R)
