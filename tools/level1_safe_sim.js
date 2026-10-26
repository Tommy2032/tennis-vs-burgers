#!/usr/bin/env node
// tools/level1_safe_sim.js: headless proof that Level 1 always has a safe way (the REAL Lua of the game runs in fengari).
//
//   node tools/level1_safe_sim.js run    [seeds=2000] [first=1]   chase: generator + corridor bot + evil bot + faithful sim
//   node tools/level1_safe_sim.js legacy [seeds=500]  [first=1]   the generator BEFORE the rework (tools/legacy/) judged by the
//                                                                  same rules: where it left no way out
//   node tools/level1_safe_sim.js repro  <seed>                    one legacy seed in detail (windows, first death)
//   node tools/level1_safe_sim.js drive  [seeds=2000] [first=1]    the drive (tools/level1_drive_sim.lua)
//
// from the project root (`cd tools && npm install` once). Seeds are split between worker processes.
'use strict';
const path = require('path');
const os = require('os');
const { fork } = require('child_process');

const ROOT = path.resolve(__dirname, '..').split(path.sep).join('/');
const MODE = process.env.SIM_MODE || process.argv[2] || 'run';
const N = +(process.argv[3] || (MODE === 'legacy' ? 500 : 2000)), FIRST = +(process.argv[4] || 1);

// ── worker: runs one mode body in a Lua VM over [first, first+count) and sends back a JSON string ──────────────────
function worker() {
    const { lua, lauxlib, lualib, to_luastring } = require('fengari');
    const first = +process.env.SIM_FIRST, count = +process.env.SIM_COUNT;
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
lib = require "l1_sim_lib"
FIRST, COUNT = ${first}, ${count}
TRACE_SEED = ${process.env.SIM_TRACE || 'nil'}
function tojson(v)
  local t = type(v)
  if t == "table" then
    if #v > 0 or next(v) == nil then
      local out = {}
      for i, x in ipairs(v) do out[i] = tojson(x) end
      return "[" .. table.concat(out, ",") .. "]"
    end
    local out = {}
    for k, x in pairs(v) do out[#out + 1] = string.format("%q:%s", tostring(k), tojson(x)) end
    return "{" .. table.concat(out, ",") .. "}"
  elseif t == "string" then return string.format("%q", v)
  elseif t == "number" then if v ~= v or v == math.huge or v == -math.huge then return "null" end return tostring(v)
  else return tostring(v) end
end
`;
    const body = require('fs').readFileSync(path.join(__dirname, MODE === 'drive' ? 'level1_drive_sim.lua' : 'level1_run_sim.lua'), 'utf8')
        .replace('__LEGACY__', MODE === 'legacy' ? 'true' : 'false');
    if (lauxlib.luaL_dostring(L, to_luastring(pre + body)) !== lua.LUA_OK) {
        console.error(lua.lua_tojsstring(L, -1));
        process.exit(1);
    }
    lua.lua_getglobal(L, to_luastring('RESULT'));
    process.send(lua.lua_tojsstring(L, -1));
    process.exit(0);
}

// ── master: split the seeds, merge the results, print ───────────────────────────────────────────────────────────────
const MIN_KEYS = new Set(['mn', 'margin_min', 'warn_min', 'reaction_min', 'visible_min', 'gap_min', 'hop_gap_min', 'warn_min']);
const MAX_KEYS = new Set(['time_corridor_max', 'time_lazy_max', 'time_human_max']);
function merge(a, b, key) {
    if (Array.isArray(a)) return a.concat(b);
    if (a && typeof a === 'object') { const o = { ...a }; for (const k of Object.keys(b)) o[k] = k in o ? merge(o[k], b[k], MIN_KEYS.has(key) ? key : k) : b[k]; return o; }
    if (typeof a === 'number') return MIN_KEYS.has(key) ? Math.min(a, b) : (MAX_KEYS.has(key) ? Math.max(a, b) : a + b);
    return a;
}

function master() {
    if (MODE === 'repro') {
        const { lua, lauxlib, lualib, to_luastring } = require('fengari');
        const L = lauxlib.luaL_newstate(); lualib.luaL_openlibs(L);
        const pre = `package.path = "${ROOT}/?.lua;${ROOT}/tools/?.lua;${ROOT}/tools/legacy/?.lua;" .. package.path
vmath = { vector3 = function(x, y, z) return { x = x, y = y, z = z } end, vector4 = function(x, y, z, w) return { x = x, y = y, z = z, w = w } end }
cfg = require "main.level1.level1_config"; rules = require "main.level1.l1_rules"; lib = require "l1_sim_lib"; SEED = ${N}\n`;
        const body = require('fs').readFileSync(path.join(__dirname, 'level1_repro.lua'), 'utf8');
        if (lauxlib.luaL_dostring(L, to_luastring(pre + body)) !== lua.LUA_OK) { console.error(lua.lua_tojsstring(L, -1)); process.exit(1); }
        return;
    }
    const K = Math.max(1, Math.min(os.cpus().length - 1, 12, N));
    const per = Math.ceil(N / K);
    let parts = [], pending = 0;
    const t0 = Date.now();
    for (let i = 0; i < K; i++) {
        const first = FIRST + i * per, count = Math.min(per, FIRST + N - first);
        if (count <= 0) break;
        pending++;
        const w = fork(__filename, ['__worker__'], { env: { ...process.env, SIM_MODE: MODE, SIM_FIRST: first, SIM_COUNT: count } });
        w.on('message', m => { parts.push(JSON.parse(m)); });
        w.on('exit', code => {
            if (code) { console.error('worker failed'); process.exit(1); }
            if (--pending === 0) {
                let R = parts[0];
                for (let j = 1; j < parts.length; j++) R = merge(R, parts[j]);
                require(MODE === 'drive' ? './level1_drive_report.js' : './level1_run_report.js')(R, MODE, N, FIRST, (Date.now() - t0) / 1000);
            }
        });
    }
}

if (process.argv[2] === '__worker__') worker(); else master();
