'use strict';
const { lua, lauxlib, lualib, to_luastring } = require('fengari');
const L = lauxlib.luaL_newstate();
lualib.luaL_openlibs(L);
const code = `
package.path = './?.lua;./tools/?.lua;' .. package.path
vmath = { vector3 = function() return {} end, vector4 = function() return {} end }
cfg = require 'main.level1.level1_config'
sp = require 'main.level1.level1_spawner'

local tut_sum, rest_sum, total_sum = 0, 0, 0
local tut_px = 50 * cfg.PX_PER_M
for s = 1, 5 do
    local list, st, cor = sp.generate_level(s, cfg)
    local tut_hz, rest_hz = 0, 0
    for _, h in ipairs(list) do
        if h.at_y < tut_px then tut_hz = tut_hz + 1 else rest_hz = rest_hz + 1 end
    end
    tut_sum = tut_sum + tut_hz
    rest_sum = rest_sum + rest_hz
    total_sum = total_sum + st.hazards
    print(string.format("Seed %d: total=%d (tut=%d, rest=%d), fries=%d pizza=%d oncoming=%d parked=%d",
        s, st.hazards, tut_hz, rest_hz, st.fries or 0, st.pizza or 0, st.oncoming or 0, st.parked or 0))
    print("   rejected:", "corridor=" .. st.rejected.corridor, "rules=" .. st.rejected.rules, "trap=" .. st.rejected.trap, "gap=" .. st.rejected.gap)
end
print(string.format("Average over 20 seeds: total=%.1f (tut=%.1f, rest=%.1f)", total_sum / 20, tut_sum / 20, rest_sum / 20))
`;
const err = lauxlib.luaL_dostring(L, to_luastring(code));
if (err) console.error(lua.lua_tojsstring(L, -1));
