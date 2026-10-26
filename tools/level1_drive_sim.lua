-- tools/level1_drive_sim.lua: worker body of `node tools/level1_safe_sim.js drive` (see that file). Sets RESULT (JSON).
-- Runs the REAL rules of the game (main/level1/l1_traffic.lua: traffic cruise, spawn, soft brake, sedan, crash on ANY contact)
-- headless with two bots:
--   human  a human-like driver: reaction 0.9 s (a threat seen -> it acts 0.9 s later), sees only what is on the screen (cars in
--          the view, oncoming cars by their beams), predicts the cars with constant speeds, drags the car one lane at a time
--          (the same lane-change time as the game), goes back to its lane when that is free. Knows nothing of the generator.
--   route  follows the route the generator laid (the exact lane by distance): proves the route is drivable with the real physics
-- and checks: the sedan reaches the goal without a crash, traffic cars NEVER intersect (hitbox test every step), nothing is
-- dropped, how often the runtime net held an oncoming car back, overtakes per 100 m, the warning times.
local traffic = require "main.level1.l1_traffic"
local rules = require "main.level1.l1_rules"
local CC = cfg.CAR
local DT = 1 / 30
local goal = CC.GOAL_M * cfg.PX_PER_M
local V = CC.CRUISE
local T_MAX = goal / (V * 0.5)
local CAP = 30
local function push(list, x) if #list < CAP then list[#list + 1] = x end end
local ctx = traffic.context()
local hp, hwp = traffic.player_half()

local function lane_index(x)
  local best, bi = 1e9, 2
  for i, lx in ipairs(CC.LANES) do if math.abs(lx - x) < best then best, bi = math.abs(lx - x), i end end
  return bi
end

-- в”Ђв”Ђ the human bot в”Ђв”Ђ
local function new_human(rng)
  return { cur = 2, since_threat = nil, last_change = -10, t_exec = nil, want = nil, rng = rng, margin_min = 1e9 }
end

-- is lane `li` (1..3) free for the sedan over [t0, t1] s from now? (visible cars only, constant speeds). Returns true or the
-- time of the first conflict
local function lane_conflict(w, d, li, t0, t1, extra)
  local x = CC.LANES[li]
  local vp = (li == 3) and V * CC.SHOULDER_SPEED_MULT or V
  local first
  for _, c in ipairs(w.cars) do
    local ahead = c.rs - d.s
    local seen = ahead - c.hh <= CC.VIEW_AHEAD + (c.dir == -1 and CC.BEAM_DY or 0) and ahead + c.hh >= -420
    if seen and math.abs(c.x - x) < c.hw + d.hw + 8 then
      local tau = t0
      while tau <= t1 do
        local sp = d.s + vp * tau
        local rc = c.rs + c.dir * c.v * tau
        local pad = (c.dir == 1 and rc < sp) and (90 + extra) or (40 + extra)       -- cutting in front of a car needs room
        if math.abs(sp - rc) < hh_sum(c) + pad then
          if not first or tau < first then first = tau end
          break
        end
        tau = tau + 0.1
      end
    end
  end
  return first or true
end
function hh_sum(c) return c.hh + hp end

local function human_target(bot, w, d, t)
  local li = bot.cur
  local CH = ctx.lane_s
  local H = CC.HUMAN
  -- an action waiting for its moment
  if bot.t_exec and t >= bot.t_exec then
    local from = bot.cur
    -- decide NOW (fresh information): the lane that is free while crossing and for a while after
    local best, bestc = nil, -1
    local cand = {}
    if from == 2 then cand = { 1, 3 } elseif from == 1 then cand = { 2 } else cand = { 2 } end
    -- a threat in the lane we are in: leave it; prefer our lane (2), then the shoulder, then the oncoming lane
    local order = {}
    local stay_t = lane_conflict(w, d, from, 0, 3.0, 0)
    if stay_t == true then stay_t = 99 end
    if from == 2 then order = { 3, 1 } else order = { 2 } end
    if from == 2 and bot.rng() < 0.5 then order = { 1, 3 } end
    for _, to in ipairs(order) do
      local lo, hi = math.min(from, to), math.max(from, to)
      local ok = true
      local worst = 99
      for l = lo, hi do
        local c = lane_conflict(w, d, l, 0, CH + 0.1, 10)
        if c ~= true then ok = false worst = math.min(worst, c) end
      end
      if TRACE_SEED then print(string.format('  [cand] to=%d ok=%s worst=%.2f stay=%.2f', to, tostring(ok), worst, stay_t)) end
      if ok then
        local c2 = lane_conflict(w, d, to, CH, CH + 2.2, 0)
        if c2 == true then best = to break
        elseif c2 > bestc and c2 > stay_t + 0.4 and stay_t < CH + 0.3 then best, bestc = to, c2 end   -- a gamble only at the last moment: before that he waits for a clean gap
      end
    end
    bot.t_exec = nil
    bot.since_threat = nil
    if TRACE_SEED then print(string.format('  [bot] t=%.2f s=%.0f exec from %d best %s', t, d.s, from, tostring(best))) end
    if TRACE_SEED then for _, c in ipairs(w.cars) do print(string.format('     seen %s x=%.0f ahead=%.0f v=%.0f', c.kind, c.x, c.rs - d.s, c.v)) end end
    if best and best ~= from then
      bot.cur, bot.last_change = best, t
      return CC.LANES[best], true
    end
    bot.t_exec, bot.since_threat = t + 0.1, t - 5          -- nothing free right now: look again at once, the reaction time is spent
    return CC.LANES[bot.cur], false
  end
  -- watching: is the current lane (and the one we are changing into) going to be hit within 3 s?
  local thr = lane_conflict(w, d, li, 0, 3.0, 0)
  if t - bot.last_change < CH + 0.1 then
    -- still moving: nothing new
  elseif thr ~= true then
    if not bot.since_threat then bot.since_threat = t end
    if not bot.t_exec then bot.t_exec = math.max(bot.since_threat + H.REACTION_S, bot.last_change + H.REACTION_S) end
    bot.margin_min = math.min(bot.margin_min, thr - (bot.t_exec - t) - CH)
  else
    bot.since_threat = nil
    -- no threat: go back to our lane when it is free (with a little hesitation)
    if li ~= 2 and t - bot.last_change > 1.0 then
      local lo, hi = math.min(li, 2), math.max(li, 2)
      local ok = true
      for l = lo, hi do if lane_conflict(w, d, l, 0, CH + 3.0, 10) ~= true then ok = false end end
      if ok then bot.cur, bot.last_change = 2, t return CC.LANES[2], true end
    end
  end
  return CC.LANES[bot.cur], false
end

local function run_one(items, route, kind, rng)
  local w = traffic.new_world(items, { on_net = function(it, d) if TRACE_SEED then print(string.format('  [NET] %s t_item=%.2f player s=%.0f x=%.0f tx=%.0f v=%.0f', kind, it.at / V, d.s, d.x, d.tx, d.v)) end end })
  local d = traffic.new_player(CC.LANES[3], 120)
  local bot = new_human(rng)
  local res = { done = false, crashed = false, stuck = false, overtakes = 0, groups = 0, min_warn = 1e9 }
  local counted = {}
  local ring = {}
  local t = 0
  local fx = CC.LANES[2]
  local moves = route.moves
  while d.s < goal do
    t = t + DT
    if t > T_MAX then res.stuck = true break end
    if d.t >= CC.PULL_OUT then
      if kind == "route" then
        local step = math.floor(d.s / V / rules.DT) + 1
        local lane = 3
        for _, m in ipairs(moves) do if step >= m.s0 then lane = m.b end end
        fx = CC.LANES[lane - 1]
      else
        fx = human_target(bot, w, d, t)
      end
    end
    traffic.spawn_due(w, d)
    traffic.step_traffic(w, DT, d)
    local ev = traffic.step_player(w, d, DT, { finger_x = fx })
    if d.warn_t then res.min_warn = math.min(res.min_warn, d.warn_t) end
    for _, c in ipairs(w.cars) do
      if c.kind == "slow" and not counted[c.id] and c.rs + c.hh < d.s - hp then
        counted[c.id] = true
        res.overtakes = res.overtakes + 1
      end
    end
    ring[#ring + 1] = string.format("t=%.2f s=%.0f x=%.0f v=%.0f fx=%.0f cur=%d", t, d.s, d.x, d.v, fx, bot.cur)
    if #ring > 40 then table.remove(ring, 1) end
    if d.crashed then
      res.crashed = true res.crash_s = d.s res.crash_x = d.x res.crash_kind = ev.crash.kind
      if TRACE_SEED then
        print(string.format("TRACE seed %s %s crash with %s at rs=%.0f x=%.0f v=%.0f (player x=%.0f s=%.0f)", tostring(TRACE_SEED), kind, ev.crash.kind, ev.crash.rs, ev.crash.x, ev.crash.v, d.x, d.s))
        for _, line in ipairs(ring) do print("  " .. line) end
        for _, c in ipairs(w.cars) do print(string.format("  car %s x=%.0f rs=%.0f v=%.0f dir=%d", c.kind, c.x, c.rs, c.v, c.dir)) end
      end
      break
    end
  end
  res.done = d.s >= goal
  res.time = t
  res.stats = w.stats
  res.margin_min = bot.margin_min
  return res
end

local R = { seeds = 0, human_fail = {}, route_fail = {}, overlaps = 0, overlap_seeds = {}, skipped = 0, skipped_seeds = {},
            deferred = 0, net = 0, net_dropped = 0, net_seeds = {}, clamps = 0, clamp_seeds = {}, time_human = 0, time_human_max = 0,
            visible_min = 1e9, warn_min = 1e9, overtakes = 0, groups = 0, kinds = { cars = 0, slow = 0, group = 0, parked = 0, oncoming = 0 },
            why = {}, traps = 0, trap_seeds = {}, route_hits = 0, rejected = 0, detours = 0, margin_min = 1e9, moves = 0,
            third_slow = { a = 0, b = 0, c = 0 } }
TRACE_GEN = TRACE_SEED ~= nil
for seed = FIRST, FIRST + COUNT - 1 do
  local items, st, route = traffic.generate_traffic(seed, cfg)
  R.seeds = R.seeds + 1
  if TRACE_SEED == seed then for _, it in ipairs(items) do print(string.format('ITEM %s lane x=%.0f at_t=%.2f off=%.0f v=%.0f', it.kind, it.x, it.at / V, it.off or 0, it.speed)) end end
  for k in pairs(R.kinds) do R.kinds[k] = R.kinds[k] + st[k] end
  R.visible_min = math.min(R.visible_min, st.min_visible)
  R.traps = R.traps + st.traps
  if st.traps > 0 then push(R.trap_seeds, seed) end
  R.route_hits = R.route_hits + st.route_hits
  R.rejected = R.rejected + st.rejected
  for k, v in pairs(st.why) do R.why = R.why or {}; R.why[k] = (R.why[k] or 0) + v end
  R.moves = R.moves + st.moves
  -- slow cars by third of the drive (easy start -> hard end)
  for _, it in ipairs(items) do
    if it.kind == "slow" and (not it.grp or (it.off or 0) == 0) then
            local th = ({'a','b','c'})[math.min(3, math.floor((it.at + CC.SPAWN_AHEAD) / goal * 3) + 1)]; R.third_slow[th] = R.third_slow[th] + 1
    end
  end
  local rng = rules.create_rng(seed * 13 + 5)
  for _, kind in ipairs({ "human", "route" }) do
    local res = run_one(items, route, kind, rng)
    local s = res.stats
    R.overlaps = R.overlaps + s.overlaps
    if s.overlaps > 0 then push(R.overlap_seeds, seed) end
    R.skipped = R.skipped + s.skipped
    for k, v in pairs(s) do if string.sub(k, 1, 8) == 'skipped_' then R.why = R.why or {}; R.why['drop_' .. string.sub(k, 9)] = (R.why['drop_' .. string.sub(k, 9)] or 0) + v end end
    if s.skipped > 0 then push(R.skipped_seeds, seed) end
    R.deferred = R.deferred + s.deferred
    R.net = R.net + s.net_deferred
    R.net_dropped = R.net_dropped + s.net_dropped
    if s.net_deferred > 0 then push(R.net_seeds, seed .. ":" .. kind) end
    R.clamps = R.clamps + s.clamps
    if s.clamps > 0 then push(R.clamp_seeds, seed) end
    if kind == "human" then
      R.time_human = R.time_human + res.time
      R.time_human_max = math.max(R.time_human_max, res.time)
      R.overtakes = R.overtakes + res.overtakes
      R.warn_min = math.min(R.warn_min, res.min_warn)
      R.margin_min = math.min(R.margin_min, res.margin_min)
      if res.crashed or not res.done then push(R.human_fail, { seed = seed, crashed = res.crashed, stuck = res.stuck, s = res.crash_s, k = res.crash_kind }) end
    else
      if res.crashed or not res.done then push(R.route_fail, { seed = seed, crashed = res.crashed, stuck = res.stuck, s = res.crash_s, k = res.crash_kind }) end
    end
  end
end
R.drive = true
RESULT = tojson(R)

