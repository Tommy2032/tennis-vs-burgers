'use strict';
// prints the merged result of tools/level1_run_sim.lua (called by level1_safe_sim.js)
module.exports = function report(R, mode, N, FIRST, secs) {
    const per100 = 1; // GOAL_M = 100 m
    const ids = (l, f) => l.slice(0, 12).map(f).join(', ') + (l.length > 12 ? ', ...' : '');
    const legacy = R.legacy;
    console.log(`${legacy ? 'LEGACY (generator before the rework)' : 'RUN (new generator)'}: ${R.seeds} seeds (from ${FIRST}), 100 m, in ${secs.toFixed(0)} s`);
    let s = 'hazards per 100 m (avg / min):';
    for (const k of ['hazards', 'fries', 'pizza', 'oncoming', 'parked']) s += `  ${k} ${(R.sum[k] / R.seeds * per100).toFixed(1)} / ${R.mn[k]}`;
    console.log(s);
    if (R.trail_m_sum !== undefined && !legacy) {
        const avg = (o, k) => (o[k] / R.seeds).toFixed(1);
        const row = o => ['fries', 'pizza', 'oncoming', 'parked'].map(k => `${k} ${avg(o, k)}`).join('  ');
        console.log(`teaching zone (the trail): length ${(R.trail_m_sum / R.seeds).toFixed(1)} m avg (${R.trail_m_min.toFixed(1)}..${R.trail_m_max.toFixed(1)}), hazards per level: ${row(R.zone_sum)}`);
        console.log(`varied part: hazards per level: ${row(R.varied_sum)}`);
        console.log(`TRAIL: min clearance to any danger window ${R.trail_clear_min.toFixed(2)} s; lane changes on the trail avg ${(R.trail_changes_sum / R.seeds).toFixed(1)} (min ${R.trail_changes_min}, max ${R.trail_changes_max}); trail-following bot died before the trail's end: ${R.trail_dead.length} / ${R.seeds}  ${ids(R.trail_dead, x => x.seed + ':' + x.cause)}`);
        console.log(`LESSONS a-f in order with the right kinds: bad ${R.lessons_bad.length} / ${R.seeds}  ${ids(R.lessons_bad, x => x)}; smallest calm gap between lessons ${R.lesson_gap_min.toFixed(2)} s (without the one after the passive parked car: ${R.lesson_gap_active.toFixed(2)} s)`);
        const vt = ['parked', 'fries_l', 'fries_r', 'pizza', 'oncoming'].map(k => `${k} ${(R.vtype_sum[k] / R.seeds).toFixed(1)} (min ${R.vtype_min[k]})`).join('  ');
        console.log(`VARIETY of the varied part: levels failing the rules ${R.variety_bad.length} / ${R.seeds}  ${ids(R.variety_bad, x => x)}; events per type: ${vt}; combinations avg ${(R.combos_sum / R.seeds).toFixed(1)} (min ${R.combos_min}, kinds: ${Object.keys(R.combo_kinds).sort().map(k => k + ' ' + R.combo_kinds[k]).join(', ')}); longest same-type run ${R.max_run}`);
        console.log(`generation attempts per level: avg ${(R.attempts_sum / R.seeds).toFixed(2)}, max ${R.attempts_max}`);
    }    if (!legacy) console.log(`safest-route lane changes per level (whole run): ${(R.moves / R.seeds).toFixed(1)}`);
    console.log(`reaction reserve (extra widening of every danger window that still passes): min ${R.margin_min.toFixed(2)} s, avg ${(R.margin_sum / R.seeds).toFixed(2)} s; min warning ${R.warn_min.toFixed(2)} s`);
    console.log(`levels with NO way through (spacetime search with the corrected windows, margin 0.1 s): ${R.no_route.length} / ${R.seeds}  ${ids(R.no_route, x => x)}`);
    console.log(`levels with a DEAD END reachable by admissible choices (exact closure, margin 0.1 s): ${R.dead_ends_total} / ${R.seeds}  ${ids(R.traps, x => x.seed)}`);
    if (!legacy) {
        console.log(`route-following bot (whole run) in the FAITHFUL sim (frame-by-frame scripts): died ${R.corr_dead.length} / ${R.seeds}  ${ids(R.corr_dead, x => x.seed + ':' + x.cause)}`);
        if (R.human_runs) {
            console.log(`HUMAN bot in the FAITHFUL sim (reaction 0.9s, screen-visible only, 1-lane moves): died ${R.human_dead.length} / ${R.human_runs} (survival ${(((R.human_runs - R.human_dead.length) / R.human_runs) * 100).toFixed(2)}%) ${ids(R.human_dead, x => x.seed + ':' + x.cause)}`);
        }
        console.log(`route vs windows (margin 0.1 s): ${R.corridor_bad.length} levels with a collision; rule violations ${R.rule_viol.length}`);
        console.log(`generator rejections: corridor ${R.rej.corridor || 0}, rules ${R.rej.rules || 0}, dead end ${R.rej.trap || 0}, spacing ${R.rej.gap || 0}`);
    }
    if (!legacy) console.log(`burger hops on the corridor: ${(R.hop_n / R.seeds).toFixed(1)} per level, the hero is in the hopping burger's lane for ${(R.hop_in * 100 / Math.max(1, R.hop_n)).toFixed(0)}% of them; MIN gap hero box <-> burger box at a hop apex ${R.hop_gap_min.toFixed(1)} px (rest 85 px; > 0 = never touches); the hero never waits: the road scrolls at a constant speed, the burgers cannot close in`);
    console.log(`EVIL bot (random admissible lane choices), ${R.evil_runs} runs: TRAPS (no admissible move) ${R.evil_traps.length}  ${ids(R.evil_traps, x => x.seed)}`);
    console.log(`evil bot replayed in the faithful sim: killed ${R.evil_dead.length} times although the model said safe  ${ids(R.evil_dead, x => x.seed + ':' + x.cause)}`);
    console.log(`runtime net: asked ${R.net_asked} times, cancelled ${R.net_denied}`);
    R.worst.sort((a, b) => a.margin - b.margin || b.hazards - a.hazards);
    console.log('tightest seeds (reserve s / hazards): ' + R.worst.slice(0, 6).map(w => `${w.seed} (${w.margin.toFixed(2)} / ${w.hazards})`).join('  '));
};
