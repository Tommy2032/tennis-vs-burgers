'use strict';
// prints the merged result of tools/level1_drive_sim.lua (called by level1_safe_sim.js)
module.exports = function report(R, mode, N, FIRST, secs) {
    const ids = (l, f) => l.slice(0, 12).map(f).join(', ') + (l.length > 12 ? ', ...' : '');
    const m100 = R.seeds * 4;      // 400 m per seed, in units of 100 m
    console.log(`DRIVE: ${R.seeds} seeds (from ${FIRST}), 400 m, in ${secs.toFixed(0)} s`);
    console.log(`cars per 100 m: oncoming ${(R.kinds.oncoming / m100).toFixed(1)}, slow ${(R.kinds.slow / m100).toFixed(1)} (groups ${(R.kinds.group / m100).toFixed(2)}), parked ${(R.kinds.parked / m100).toFixed(1)}  (items per level ${(R.kinds.cars / R.seeds).toFixed(0)})`);
    console.log(`slow cars/groups by third of the drive: ${['a','b','c'].map(k => (R.third_slow[k] / R.seeds).toFixed(1)).join(' / ')} per level`);
    console.log(`HUMAN bot (reaction 0.9 s, sees only the screen): survived ${R.seeds - R.human_fail.length} / ${R.seeds} (${((R.seeds - R.human_fail.length) / R.seeds * 100).toFixed(2)} %)  failed: ${ids(R.human_fail, x => x.seed + (x.crashed ? ':crash:' + x.k + '@' + Math.round(x.s) : ':stuck'))}`);
    console.log(`ROUTE bot (the generator's own route, real physics): failed ${R.route_fail.length} / ${R.seeds}  ${ids(R.route_fail, x => x.seed + ':' + x.k + '@' + Math.round(x.s))}`);
    console.log(`overtakes per 100 m (human bot): ${(R.overtakes / m100).toFixed(2)}; time avg ${(R.time_human / R.seeds).toFixed(1)} s, max ${R.time_human_max.toFixed(1)} s`);
    console.log(`min warning: any hazard readable >= ${R.visible_min.toFixed(2)} s before contact (beams included); the soft-brake warning (red glow) came min ${R.warn_min > 1e8 ? '-' : R.warn_min.toFixed(2)} s before an impact; bot's smallest margin at the start of an evasion ${R.margin_min.toFixed(2)} s`);
    console.log(`structure: traps ${R.traps} ${ids(R.trap_seeds, x => x)}, route hits a hazard window ${R.route_hits}, candidates thrown away ${(R.rejected / R.seeds).toFixed(0)} per level, route lane changes ${(R.moves / R.seeds).toFixed(1)} per level`);
    console.log('rejections by rule (per level): ' + Object.entries(R.why || {}).map(([k, v]) => k + ' ' + (v / R.seeds).toFixed(1)).join(', '));
    console.log(`TRAFFIC hitbox intersections between two traffic cars: ${R.overlaps} ${ids(R.overlap_seeds, x => x)}; clamp acted ${R.clamps}`);
    console.log(`runtime net: oncoming spawns held back ${R.net} (dropped ${R.net_dropped}) in ${ids(R.net_seeds, x => x)}; items dropped ${R.skipped} ${ids(R.skipped_seeds, x => x)}; deferred (did not fit yet) ${R.deferred}`);
};
