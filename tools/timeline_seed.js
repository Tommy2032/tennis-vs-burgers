#!/usr/bin/env node
const path = require('path');
const { lua, lauxlib, lualib, to_luastring } = require('fengari');

const ROOT = path.resolve(__dirname, '..').split(path.sep).join('/');
const SEED = parseInt(process.argv[2] || '1', 10);
const T_START = parseFloat(process.argv[3] || '0');
const T_END = parseFloat(process.argv[4] || '30');

const L = lauxlib.luaL_newstate();
lualib.luaL_openlibs(L);

const pre = `
package.path = "${ROOT}/?.lua;${ROOT}/tools/?.lua;${ROOT}/tools/legacy/?.lua;" .. package.path
vmath = {
  vector3 = function(x, y, z) return { x = x or 0, y = y or 0, z = z or 0 } end,
  vector4 = function(x, y, z, w) return { x = x or 0, y = y or 0, z = z or 0, w = w or 0 } end,
}
cfg = require "main.level1.level1_config"
rules = require "main.level1.l1_rules"
gen = require "main.level1.level1_spawner"
lib = require "l1_sim_lib"
SEED = ${SEED}
T_START = ${T_START}
T_END = ${T_END}
`;

if (lauxlib.luaL_dostring(L, to_luastring(pre)) !== lua.LUA_OK) {
  console.error(lua.lua_tojsstring(L, -1));
  process.exit(1);
}

const script = `
local DT = rules.DT
local v = cfg.ESCAPE.SCROLL_SPEED
local goal_px = cfg.LEVEL.GOAL_M * cfg.PX_PER_M
local max_t = goal_px / v
local steps = math.ceil(max_t / DT)

local list, st, cor = gen.generate_level(SEED, cfg)
local tut_h, rest_h = 0, 0
local tut_px = cfg.TUTORIAL.TRAIL_M * cfg.PX_PER_M
for _, h in ipairs(list) do
  if h.kind ~= "fries" or h.car_lane == nil then
    if h.at_y < tut_px then tut_h = tut_h + 1 else rest_h = rest_h + 1 end
  end
end
print(string.format("=== SEED %d: %d hazards (tut: %d, rest: %d), valid=%s (reason=%s), reserve=%.2f s, traps=%d ===",
  SEED, st.hazards, tut_h, rest_h, tostring(st.valid), tostring(st.reason), st.margin, st.traps or 0))
print(string.format("  rejected: corridor=%d, rules=%d, trap=%d, gap=%d",
  st.rejected.corridor, st.rejected.rules, st.rejected.trap, st.rejected.gap))

local occ = {}
local occ_info = {}
for s = 1, steps do
  occ[s] = { false, false, false, false }
  occ_info[s] = { {}, {}, {}, {} }
end

for _, hz in ipairs(list) do
  local wins = rules.windows_of(hz, cfg)
  for _, w in ipairs(wins) do
    local s0 = math.max(1, math.floor(w.t0 / DT) + 1)
    local s1 = math.min(steps, math.ceil(w.t1 / DT))
    for s = s0, s1 do
      occ[s][w.lane] = true
      table.insert(occ_info[s][w.lane], { kind = hz.kind, id = hz.id, t0 = w.t0, t1 = w.t1, at_y = hz.at_y })
    end
  end
end

print("--- CORRIDOR MOVES ---")
for i, m in ipairs(cor.moves) do
  print(string.format("  move #%d: s0=%d (%.2fs), s1=%d (%.2fs), a=%d -> b=%d (jump %d)",
    i, m.s0, (m.s0-1)*DT, m.s1, (m.s1-1)*DT, m.a, m.b, math.abs(m.b - m.a)))
end
for i, hz in ipairs(list) do
  local w_str = ""
  for _, w in ipairs(rules.windows_of(hz, cfg)) do
    w_str = w_str .. string.format("[lane %d: %.2f..%.2f s (warn %.2f)] ", w.lane, w.t0, w.t1, w.warn)
  end
  print(string.format("  #%02d %-12s at_y=%6.1f px (lane %d%s): %s",
    hz.id or i, hz.kind, hz.at_y, hz.lane, hz.car_lane and (" car_lane " .. hz.car_lane) or "", w_str))
end

print("--- DETECTED HAZARD COMBINATIONS ---")
for s = 1, steps do
  local t = (s - 1) * DT
  local l1, l2, l3, l4 = occ[s][1], occ[s][2], occ[s][3], occ[s][4]
  if l1 and l2 and l3 and l4 then
    print(string.format("  [ALL 4 LANES BLOCKED] at t=%.2f s (dist=%.1f px)", t, t * v))
  elseif l2 and l3 then
    local k2 = occ_info[s][2][1] and occ_info[s][2][1].kind or "?"
    local k3 = occ_info[s][3][1] and occ_info[s][3][1].kind or "?"
    local sh_status = (l1 and "L1(BLOCKED)" or "L1(free)") .. " " .. (l4 and "L4(BLOCKED)" or "L4(free)")
    print(string.format("  [LANES 2 & 3 BLOCKED] at t=%.2f s (dist=%.1f px): L2=%s, L3=%s | Shoulders: %s",
      t, t * v, k2, k3, sh_status))
  end
end

-- Corridor timeline:
local s_start = math.max(1, math.floor(T_START / DT) + 1)
local s_end = math.min(steps, math.ceil(T_END / DT))

print(string.format("=== TIMELINE: t = %.1f s to %.1f s ===", (s_start - 1) * DT, (s_end - 1) * DT))

-- print time header in seconds every 1.0s
local time_hdr = "Time (s) : "
for s = s_start, s_end do
  local t = (s - 1) * DT
  if math.abs(t - math.floor(t)) < 0.01 then
    time_hdr = time_hdr .. tostring(math.floor(t) % 10)
  else
    time_hdr = time_hdr .. " "
  end
end
print(time_hdr)

local cor_line = "CORRIDOR : "
for s = s_start, s_end do
  local lane = rules.corridor_lane_at(cor, s)
  cor_line = cor_line .. tostring(lane)
end
print(cor_line)

local short_names = {
  parked_car = "P",
  fries = "F",
  oncoming_car = "O",
  pizza = "Z"
}

for lane = 1, 4 do
  local line = string.format("Lane %d (%-3s): ", lane, lane == 1 and "ShL" or (lane == 2 and "Onc" or (lane == 3 and "Fwd" or "ShR")))
  for s = s_start, s_end do
    local cell = "."
    if occ[s][lane] then
      local inf = occ_info[s][lane][1]
      cell = inf and (short_names[inf.kind] or "?") or "#"
    end
    line = line .. cell
  end
  print(line)
end
print("Legend: P=parked car, F=fries grab reach, O=oncoming car, Z=pizza attack, .=free")
`;

if (lauxlib.luaL_dostring(L, to_luastring(script)) !== lua.LUA_OK) {
  console.error(lua.lua_tojsstring(L, -1));
  process.exit(1);
}
