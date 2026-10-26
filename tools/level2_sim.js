#!/usr/bin/env node
// tools/level2_sim.js: headless check of Level 2 (the REAL Lua of the game runs in fengari, `cd tools && npm install` once).
//   node tools/level2_sim.js [seeds=1000] [first=1]
// A human-like bot (main/level2/l2_bot.lua: 0.9 s reaction, sees only what is on screen, swipes inside the turn window,
// jumps / slides with a +-0.1 s timing error) plays every seed to GOAL_M; plus static checks of every generated segment.
'use strict';
const path = require('path');
const os = require('os');
const { fork } = require('child_process');

const ROOT = path.resolve(__dirname, '..').split(path.sep).join('/');
const N = +(process.argv[2] || 1000), FIRST = +(process.argv[3] || 1);

function worker() {
    const { lua, lauxlib, lualib, to_luastring } = require('fengari');
    const L = lauxlib.luaL_newstate();
    lualib.luaL_openlibs(L);
    const pre = `
package.path = "${ROOT}/?.lua;" .. package.path
FIRST, COUNT, SIM_M = ${+process.env.SIM_FIRST}, ${+process.env.SIM_COUNT}, ${+process.env.SIM_M || 0}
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
    const body = require('fs').readFileSync(path.join(__dirname, process.env.SIM_LUA || 'level2_sim.lua'), 'utf8');
    if (lauxlib.luaL_dostring(L, to_luastring(pre + body)) !== lua.LUA_OK) {
        console.error(lua.lua_tojsstring(L, -1));
        process.exit(1);
    }
    lua.lua_getglobal(L, to_luastring('RESULT'));
    process.send(lua.lua_tojsstring(L, -1));
    process.exit(0);
}

const MIN_KEYS = new Set(['vis_min', 'slack_min', 'warn_min', 'calm_min', 'pre_window_min', 'straight_min', 'static_vis_s',
    'input_gap_min', 'item_gap_min', 'static_warn_min']);
function merge(a, b, key) {
    if (Array.isArray(a)) return a.concat(b);
    if (a && typeof a === 'object') { const o = { ...a }; for (const k of Object.keys(b)) o[k] = k in o ? merge(o[k], b[k], k) : b[k]; return o; }
    if (typeof a === 'number') return MIN_KEYS.has(key) ? Math.min(a, b) : a + b;
    return a;
}

function master() {
    const t0 = Date.now();
    const W = Math.max(1, Math.min(os.cpus().length, 8, N));
    const per = Math.ceil(N / W);
    let R = null, left = 0;
    for (let i = 0; i < W; i++) {
        const first = FIRST + i * per, count = Math.min(per, FIRST + N - first);
        if (count <= 0) continue;
        left++;
        const ch = fork(__filename, [], { env: { ...process.env, SIM_WORKER: '1', SIM_FIRST: first, SIM_COUNT: count } });
        ch.on('message', m => { const r = JSON.parse(m); R = R ? merge(R, r, '') : r; });
        ch.on('exit', code => { if (code) { console.error('worker failed'); process.exit(1); } if (--left === 0) report(R, (Date.now() - t0) / 1000); });
    }
}

function report(R, secs) {
    const fmt = x => (+x).toFixed(2);
    const H = R.human, S = R.sloppy;
    const per100 = 100 / H.metres;
    console.log(`Level 2: ${H.seeds} seeds (from ${FIRST}), ${H.metres.toFixed(0)} m human, ${secs.toFixed(0)} s`);
    for (const [name, B, spec] of [['HUMAN', H, '0.9 s reaction, +-0.1 s'], ['SLOPPY', S, '1.1 s reaction, +-0.16 s']]) {
        const alive = B.seeds - B.dead.length;
        console.log(`${name} bot (${spec}): survived ${alive} / ${B.seeds} (${(alive * 100 / B.seeds).toFixed(2)}%)` +
            (B.dead.length ? `  dead: ${B.dead.slice(0, 8).join(', ')}` : '') + (Object.keys(B.causes).length ? `  causes: ${JSON.stringify(B.causes)}` : '') +
            `; deaths at ${Object.entries(B.death_pat).sort().map(([k, v]) => k + ' ' + v).join(', ')}; stumbles ${B.stumbles}, clean ${B.clean}, late ${B.late}, near-miss ${B.near}, mean chase c ${(B.c_sum / B.c_n).toFixed(2)}`);
    }
    console.log(`turns per 100 m: L ${(R.turns.L * per100).toFixed(2)}, T ${(R.turns.T * per100).toFixed(2)}, FORK ${(R.turns.FORK * per100).toFixed(2)}, all ${((R.turns.L + R.turns.T + R.turns.FORK) * per100).toFixed(2)}`);
    console.log('inputs per 10 s by section (human): ' + Object.keys(H.sec_t).map(k => `${k} ${(H.sec_in[k] * 10 / Math.max(1e-9, H.sec_t[k])).toFixed(2)} (${H.sec_t[k].toFixed(0)} s)`).join(', '));
    console.log(`sprint: ${(H.sprint_t * 100 / H.time).toFixed(1)}% of the time; set-pieces per run ${(H.sets / H.seeds).toFixed(2)} (${Object.entries(H.piece).sort().map(([k, v]) => k + " " + (v / H.seeds).toFixed(2)).join(", ")}); sloppy ${(S.sets / S.seeds).toFixed(2)}`);
    console.log(`junction readable -> end of its window: min ${fmt(H.vis_min)} s in play; at max speed with sprint (static) ${fmt(R.static_vis_s)} s (need >= 1.5)`);
    console.log(`min warning (readable -> last valid input): static ${fmt(R.static_warn_min)} s, in play ${fmt(H.warn_min)} s (need >= 1.0)`);
    console.log(`bot's swipe -> end of window: min ${fmt(H.slack_min)} s; turn -> next window: min ${fmt(R.straight_min)} s (normal straights, need >= 2.15)`);
    console.log(`turn -> first obstacle: min ${fmt(R.calm_min)} s; last obstacle -> window opens: min ${fmt(R.pre_window_min)} s; last input -> window opens: min ${fmt(R.input_gap_min)} s (need >= 0.6)`);
    console.log(`inputs between items: min ${fmt(R.item_gap_min)} s (need >= 0.6); rule violations: ${R.viol.length}${R.viol.length ? '  ' + R.viol.slice(0, 10).join(', ') : ''}; segments checked ${R.segs}`);
    console.log(`balls per 100 m ${(H.balls * per100).toFixed(1)}; patterns used: ${Object.entries(H.pats).sort().map(([k, v]) => k + ' ' + v).join(', ')}`);
}

if (process.env.SIM_WORKER) worker(); else master();
