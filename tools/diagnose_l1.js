#!/usr/bin/env node
const path = require('path');
const { lua, lauxlib, lualib, to_luastring } = require('fengari');

const ROOT = path.resolve(__dirname, '..').split(path.sep).join('/');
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
`;

if (lauxlib.luaL_dostring(L, to_luastring(pre)) !== lua.LUA_OK) {
  console.error(lua.lua_tojsstring(L, -1));
  process.exit(1);
}

const script = `
local DT = 0.1
local v = cfg.ESCAPE.SCROLL_SPEED
local goal_px = cfg.LEVEL.GOAL_M * cfg.PX_PER_M
local max_t = goal_px / v

local function analyze_seed(seed)
  local list, st, cor = gen.generate_level(seed, cfg)
  local steps = math.ceil(max_t / DT)
  -- occ[step][lane] = string of hazards blocking it
  local occ = {}
  local occ_kinds = {}
  for s = 1, steps do
    occ[s] = { false, false, false, false }
    occ_kinds[s] = { {}, {}, {}, {} }
  end

  for _, hz in ipairs(list) do
    local wins = rules.windows_of(hz, cfg)
    for _, w in ipairs(wins) do
      local s0 = math.max(1, math.floor(w.t0 / DT) + 1)
      local s1 = math.min(steps, math.ceil(w.t1 / DT))
      for s = s0, s1 do
        occ[s][w.lane] = true
        table.insert(occ_kinds[s][w.lane], hz.kind)
      end
    end
  end

  local all_blocked_moments = {}
  local l23_blocked_moments = {}
  local opposite_shoulder_overlap = {}

  -- check opposite shoulder cars overlap in distance/time
  local left_cars, right_cars = {}, {}
  for _, hz in ipairs(list) do
    if hz.kind == "parked_car" then
      if hz.lane == 1 then table.insert(left_cars, hz)
      elseif hz.lane == 4 then table.insert(right_cars, hz) end
    end
  end

  for _, lc in ipairs(left_cars) do
    for _, rc in ipairs(right_cars) do
      if math.abs(lc.at_y - rc.at_y) < 300 then
        table.insert(opposite_shoulder_overlap, { lc = lc.at_y, rc = rc.at_y, diff = math.abs(lc.at_y - rc.at_y) })
      end
    end
  end

  for s = 1, steps do
    if occ[s][1] and occ[s][2] and occ[s][3] and occ[s][4] then
      table.insert(all_blocked_moments, { t = (s - 1) * DT, kinds = occ_kinds[s] })
    elseif occ[s][2] and occ[s][3] then
      table.insert(l23_blocked_moments, { t = (s - 1) * DT, kinds = occ_kinds[s], s1 = occ[s][1], s4 = occ[s][4] })
    end
  end

  return {
    all_blocked = all_blocked_moments,
    l23_blocked = l23_blocked_moments,
    opposite_shoulder = opposite_shoulder_overlap,
    hazards = list,
    st = st,
    cor = cor
  }
end

SEEDS_TO_CHECK = 500
results = {}
for seed = 1, SEEDS_TO_CHECK do
  local res = analyze_seed(seed)
  if #res.all_blocked > 0 or #res.opposite_shoulder > 0 or #res.l23_blocked > 0 then
    print(string.format("Seed %d: all_blocked=%d, l23_blocked=%d, opp_shoulder=%d",
      seed, #res.all_blocked, #res.l23_blocked, #res.opposite_shoulder))
  end
end
`;

if (lauxlib.luaL_dostring(L, to_luastring(script)) !== lua.LUA_OK) {
  console.error(lua.lua_tojsstring(L, -1));
  process.exit(1);
}
