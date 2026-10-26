-- tools/level1_repro.lua: one seed of the LEGACY generator in detail (`node tools/level1_safe_sim.js repro <seed>`).
-- Shows what the old verdict said, what the corrected rule book says, and what the frame-by-frame sim does to the old route.
do   -- the numbers the old generator ran with
  local S = cfg.SPAWN
  S.CHUNK_M, S.GROUPS_EASY, S.GROUPS_DENSE, S.DENSE_RUN = 6.0, { 1, 2 }, { 2, 3 }, { 2, 3 }
end
local gen = require("level1_spawner_v1")
local list, st = gen.generate_level(SEED, cfg)
local ctx = rules.context(cfg)
local v, DT = cfg.ESCAPE.SCROLL_SPEED, rules.DT
local goal_px = cfg.LEVEL.GOAL_M * cfg.PX_PER_M
local n = math.ceil(goal_px / v / DT) + 80
print(string.format("LEGACY seed %d: %d hazards; the OLD generator's own verdict: passable=%s, rules ok=%s, reaction reserve %.2f s",
  SEED, st.hazards, tostring(st.passable), tostring(st.valid), st.margin))
for i, hz in ipairs(list) do
  for _, w in ipairs(rules.windows_of(hz, cfg)) do
    print(string.format("  #%02d %-12s lane %d  danger %.2f .. %.2f s  (readable from %.2f s)", i, hz.kind, w.lane, w.t0, w.t1, w.warn))
  end
end
local blocked = rules.blocked_of(list, n, cfg, 0.1)
local nd, first = rules.level_traps(ctx, blocked, n, 3)
print(string.format("corrected rule book: dead ends reachable by admissible choices: %d%s", nd,
  first and string.format(", the first at t=%.2f s in lane %d", (first.s - 1) * DT, first.lane) or ""))
local ok = rules.passable(list, goal_px, cfg, { margin = 0.1, reaction = cfg.SPAWN.MIN_REACTION_S })
print("corrected rule book: any way through at all (reaction rule, margin 0.1 s): " .. tostring(ok))
-- where does every route die? the shortest horizon with no way through
if not ok then
  local lo, hi = 0, goal_px
  for _ = 1, 14 do
    local mid = (lo + hi) / 2
    if rules.passable(list, mid, cfg, { margin = 0.1, reaction = cfg.SPAWN.MIN_REACTION_S }) then lo = mid else hi = mid end
  end
  local t_dead = hi / v
  print(string.format("every route is dead by t=%.2f s (%.1f m). Lanes blocked around it (margin 0.1 s):", t_dead, hi / cfg.PX_PER_M))
  for i, hz in ipairs(list) do
    for _, w in ipairs(rules.windows_of(hz, cfg)) do
      if w.t1 + 0.1 > t_dead - 1.2 and w.t0 - 0.1 < t_dead + 0.1 then
        print(string.format("    #%02d %-12s lane %d  %.2f .. %.2f s", i, hz.kind, w.lane, w.t0, w.t1))
      end
    end
  end
end
local route = gen.safe_route(list, cfg)
if route then
  local xs = rules.lane_x_list(cfg)
  local pol = function(t) local lane = 3 for _, mv in ipairs(route) do if mv.t <= t then lane = mv.lane end end return xs[lane] end
  local res = lib.faithful_run(list, cfg, pol)
  local s = "the old generator's safe route:"
  for _, mv in ipairs(route) do s = s .. string.format("  t=%.2f->lane %d", mv.t, mv.lane) end
  print(s)
  print("... played in the frame-by-frame sim: " .. (res.dead
    and string.format("DEAD at t=%.2f s (%.0f m) by %s (hazard #%s %s), hero x=%.0f", res.t, res.dist / cfg.PX_PER_M, res.cause, tostring(res.id), tostring(res.kind), res.x)
    or "survives"))
end
