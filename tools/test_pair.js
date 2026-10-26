'use strict';
const { lua, lauxlib, lualib, to_luastring } = require('fengari');
const L = lauxlib.luaL_newstate();
lualib.luaL_openlibs(L);
const code = `
package.path = './?.lua;./tools/?.lua;' .. package.path
vmath = { vector3 = function() return {} end, vector4 = function() return {} end }
cfg = require 'main.level1.level1_config'
rules = require 'main.level1.l1_rules'
sp = require 'main.level1.level1_spawner'

local g1 = { { kind = 'parked_car', lane = 4, x = cfg.LANES.RIGHT_SHOULDER_X, at_y = 3000, anim = 'sedan_normal' } }
local g2 = { { kind = 'oncoming_car', lane = 2, x = cfg.LANES.ONCOMING_LANE_X, at_y = 3050, anim = 'sedan_oncoming' } }
local w1 = rules.windows_of(g1[1], cfg)
local w2 = rules.windows_of(g2[1], cfg)
local wins = { w1[1], w2[1] }
for i, w in ipairs(wins) do
    local warn_t = w.t0 - w.warn
    print(string.format("Win %d (%s lane %d): t0=%.3f warn=%.3f warn_t=%.3f", i, w.kind, w.lane, w.t0, w.warn, warn_t))
end
local react_s = cfg.SPAWN.HUMAN_REACTION_S or 0.9
local need_warn = react_s + rules.lane_move_time(1, cfg.HERO) + (cfg.SPAWN.SAFETY_S or 0.3)
print("need_warn:", need_warn)
local ok, why = rules.validate_add({}, wins, cfg, 5000)
print('validate_add:', ok, why)
`;
const err = lauxlib.luaL_dostring(L, to_luastring(code));
if (err) console.error(lua.lua_tojsstring(L, -1));
