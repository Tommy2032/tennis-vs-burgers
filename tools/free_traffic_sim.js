#!/usr/bin/env node
// tools/free_traffic_sim.js: headless proof that Free Play's oncoming-only traffic is fair (the REAL Lua of the game runs in fengari).
//
//   node tools/free_traffic_sim.js [seeds=2000] [first=1] [--verbose]
//
// Each seed is a 300 m run (86 s). See tools/free_traffic_sim.lua for what is simulated and what the bots are.
// From the project root (`cd tools && npm install` once). Seeds are split between worker processes.
'use strict';
const path = require('path');
const os = require('os');
const fs = require('fs');
const { fork } = require('child_process');

const ROOT = path.resolve(__dirname, '..').split(path.sep).join('/');
const args = process.argv.slice(2).filter(a => !a.startsWith('--'));
const VERBOSE = process.argv.includes('--verbose');
const N = +(args[0] && args[0] !== '__worker__' ? args[0] : 2000), FIRST = +(args[1] || 1);

function worker() {
    const { lua, lauxlib, lualib, to_luastring } = require('fengari');
    const first = +process.env.SIM_FIRST, count = +process.env.SIM_COUNT;
    const L = lauxlib.luaL_newstate();
    lualib.luaL_openlibs(L);
    const pre = `
package.path = "${ROOT}/?.lua;${ROOT}/tools/?.lua;" .. package.path
vmath = {
  vector3 = function(x, y, z) return { x = x or 0, y = y or 0, z = z or 0 } end,
  vector4 = function(x, y, z, w) return { x = x or 0, y = y or 0, z = z or 0, w = w or 0 } end,
}
hash = function(s) return s end
window = { get_size = function() return 720, 1280 end }   -- the smallest supported screen: 9:16 (taller ones only add distance)
lanes = require "main.lanes"
visual = require "main.visual_config"
FIRST, COUNT = ${first}, ${count}
RUN_M_ARG = ${+process.env.SIM_M || 600}                  -- metres per run (SIM_M=300 for the old length)
TU_OVERRIDE = { ${process.env.SIM_TU || ''} }   -- Free Play tuning (game_mode.lua), e.g. SIM_TU="CONVOY=false, BLOCK_EVERY_M=false"
CFG_OVERRIDE = { ${process.env.SIM_CFG || ''} }   -- e.g. SIM_CFG="STAGGER_S=0.6, MIN_HEADWAY_S=1.2" for tuning experiments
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
    const body = fs.readFileSync(path.join(__dirname, 'free_traffic_sim.lua'), 'utf8').replace(/^﻿/, '');
    if (lauxlib.luaL_dostring(L, to_luastring(pre + body)) !== lua.LUA_OK) {
        console.error(lua.lua_tojsstring(L, -1));
        process.exit(1);
    }
    lua.lua_getglobal(L, to_luastring('RESULT'));
    process.send(lua.lua_tojsstring(L, -1));
    process.exit(0);
}

function report(R, secs) {
    const n = R.length;
    const pct = (a, b) => (100 * a / b).toFixed(2) + '%';
    const survived = name => R.filter(r => !r.bots[name].dead).length;
    console.log(`Free Play traffic sim: ${n} seeds x ${+process.env.SIM_M || 600} m (${secs.toFixed(0)} s)`);
    console.log(`  road-block waves per run: ${(R.reduce((s, r) => s + r.blocks, 0) / n).toFixed(2)}, convoys per run: ${(R.reduce((s, r) => s + r.convoys, 0) / n).toFixed(2)}; ` +
        `road empty after a wave (min): ${Math.min(...R.map(r => r.min_clear ?? 1e9)).toFixed(2)} s (need >= 2)`);
    for (const name of ['road', 'random', 'beach']) {
        const s = survived(name);
        const causes = {};
        R.forEach(r => { if (r.bots[name].dead) causes[r.bots[name].cause] = (causes[r.bots[name].cause] || 0) + 1; });
        console.log(`  bot ${name.padEnd(6)} survived ${s}/${n} (${pct(s, n)})  deaths ${JSON.stringify(causes)}`);
    }
    const why = {}; R.forEach(r => { for (const k in r.why) why[k] = (why[k] || 0) + r.why[k]; });
    console.log(`  block attempts that failed (ticks): ${JSON.stringify(why)}`);
    const fin = a => a.filter(x => x !== null && Number.isFinite(x));
    const min = a => Math.min(...fin(a));
    const mean = a => fin(a).reduce((x, y) => x + y, 0) / fin(a).length;
    console.log(`  min visible warning, beam tip on screen -> nose at the player: ${min(R.map(r => r.min_warn_beam)).toFixed(3)} s (need >= ${1.3})`);
    console.log(`  min visible warning, car body only:                           ${min(R.map(r => r.min_warn_body)).toFixed(3)} s`);
    console.log(`  max cars on screen at once: ${Math.max(...R.map(r => r.max_screen))}, alive (incl. beam only): ${Math.max(...R.map(r => r.max_alive))}`);
    console.log(`  car overlaps (same lane, hitboxes): ${R.reduce((s, r) => s + r.overlaps, 0)}; smallest same-lane gap between hitboxes: ${min(R.map(r => r.min_gap)).toFixed(0)} px`);
    const newC = R.map(r => r.cars), oldC = R.map(r => r.legacy);
    console.log(`  cars per 300 m: new ${mean(newC).toFixed(1)} (lane 4: ${mean(R.map(r => r.lane_cars[0])).toFixed(1)}, lane 5: ${mean(R.map(r => r.lane_cars[1])).toFixed(1)}), old spawner ${mean(oldC).toFixed(1)}  -> ${(100 * mean(newC) / mean(oldC)).toFixed(0)}% of the old pressure`);
    const dead = [];
    R.forEach(r => { for (const name of ['road', 'random', 'beach']) if (r.bots[name].dead) dead.push(`seed ${r.seed} ${name}: ${r.bots[name].cause} ${r.bots[name].info}`); });
    if (dead.length) console.log('  deaths:\n    ' + dead.slice(0, VERBOSE ? 200 : 12).join('\n    ') + (dead.length > 12 && !VERBOSE ? `\n    ... ${dead.length - 12} more (--verbose)` : ''));
}

function master() {
    const K = Math.max(1, Math.min(os.cpus().length - 1, 12, N));
    const per = Math.ceil(N / K);
    let parts = [], pending = 0;
    const t0 = Date.now();
    for (let i = 0; i < K; i++) {
        const first = FIRST + i * per, count = Math.min(per, FIRST + N - first);
        if (count <= 0) break;
        pending++;
        const w = fork(__filename, ['__worker__'], { env: { ...process.env, SIM_FIRST: first, SIM_COUNT: count } });
        w.on('message', m => { parts.push(JSON.parse(m)); });
        w.on('exit', code => {
            if (code) { console.error('worker failed'); process.exit(1); }
            if (--pending === 0) report([].concat(...parts).sort((a, b) => a.seed - b.seed), (Date.now() - t0) / 1000);
        });
    }
}

if (process.argv[2] === '__worker__') worker(); else master();
