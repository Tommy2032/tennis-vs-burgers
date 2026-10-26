#!/usr/bin/env node
// tools/level1_chunk_sim.js
// Headless simulation and verification test for Level 1 chunk-based road hazards spawner.
// Simulates 1000 random seeds to verify that 100% of generated runs are beatable,
// reports statistics: pass percentage, avg/min hazards, and minimum reaction margin.
'use strict';

const LANES = {
    SHOULDER_L: 133.2, // Zone 2
    ONCOMING:   284.4, // Zone 3
    FORWARD:    435.6, // Zone 4
    SHOULDER_R: 586.8, // Zone 5
};
const LANE_LIST = [LANES.SHOULDER_L, LANES.ONCOMING, LANES.FORWARD, LANES.SHOULDER_R];
const LANE_W = 151.2;

// Physics from player.script & visual_config.lua
const HERO = {
    RUN_SPEED: 180.0,       // px/s world scroll
    SPEED_M_S: 3.5,         // m/s
    PX_PER_M:  180.0 / 3.5, // ~51.43 px/m
    MAX_LATERAL_V: 1500.0,  // px/s
    ACCEL: 9000.0,          // px/s^2
    DECEL: 14000.0,         // px/s^2
    HALF_W: 30.0,           // px
    HALF_H: 30.0,           // px
    START_X: LANES.FORWARD, // starts in forward driving lane after escape
};

// Hazard properties
const HAZARD = {
    ONCOMING_SPEED: 420.0,  // px/s down relative to road (+ 180 road scroll = 600 px/s on screen)
    CAR_HALF_W: 55.0,
    CAR_HALF_H: 110.0,
    FRIES_REACH_LANES: [3, 2], // reaches from index 3 (SHOULDER_R) into index 2 (FORWARD)
    FRIES_TELEGRAPH: 0.50,  // s
    FRIES_ACTIVE: 0.35,     // s
    FRIES_TRIGGER_DY: 90.0, // px ahead when fries notices hero and begins telegraph
};

// Configuration
const CONFIG = {
    TOTAL_M: 100.0,
    WARMUP_M: 15.0,
    CHUNK_M: 12.0,
    MIN_SAME_LANE_GAP: 320.0, // px
    MIN_REACTION_MARGIN: 0.40, // s
};

// Seeded PRNG (Mulberry32)
function createRng(seed) {
    let s = (seed >>> 0) || 1;
    return function() {
        s = (s + 0x6D2B79F5) | 0;
        let t = Math.imul(s ^ (s >>> 15), 1 | s);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

// Generate level chunks for a given seed
function generateLevel(seed) {
    const rng = createRng(seed);
    const pxPerM = HERO.PX_PER_M;
    const totalPx = CONFIG.TOTAL_M * pxPerM;
    const warmupPx = CONFIG.WARMUP_M * pxPerM;
    const chunkPx = CONFIG.CHUNK_M * pxPerM;

    const hazards = [];
    let curDist = warmupPx;
    let chunkIndex = 0;
    let denseCount = 0;

    while (curDist < totalPx - 150) {
        chunkIndex++;
        const chunkStart = curDist;
        const chunkEnd = Math.min(totalPx, curDist + chunkPx);
        const progress = Math.min(1.0, (chunkStart - warmupPx) / (totalPx - warmupPx));

        // Density scaling: earlier chunks have fewer objects
        const isBreather = (denseCount >= 2);
        let maxHazards = isBreather ? 1 : (progress > 0.6 ? 2 : 1);
        if (isBreather) {
            denseCount = 0;
        } else {
            denseCount++;
        }

        const chunkHazards = [];
        const attempts = 15;
        let success = false;

        for (let att = 0; att < attempts; att++) {
            chunkHazards.length = 0;
            const hazardCount = Math.floor(rng() * maxHazards) + (isBreather ? 0 : 1);

            for (let h = 0; h < hazardCount; h++) {
                const typeRoll = rng();
                const atY = chunkStart + 80 + rng() * (chunkEnd - chunkStart - 160);

                if (typeRoll < 0.45) {
                    // Oncoming car in ONCOMING lane
                    chunkHazards.push({
                        type: 'oncoming_car',
                        lane: 1, // ONCOMING lane (index 1)
                        x: LANES.ONCOMING,
                        atY: atY,
                    });
                } else if (typeRoll < 0.75) {
                    // Parked car on SHOULDER_R
                    chunkHazards.push({
                        type: 'parked_car',
                        lane: 3, // SHOULDER_R
                        x: LANES.SHOULDER_R,
                        atY: atY,
                    });
                } else {
                    // Parked car with fries guard reaching into FORWARD lane
                    chunkHazards.push({
                        type: 'fries_car',
                        lane: 3, // SHOULDER_R
                        x: LANES.SHOULDER_R,
                        atY: atY,
                        fries: true,
                    });
                }
            }

            // Enforce same-lane minimum gap
            let gapOk = true;
            for (let i = 0; i < chunkHazards.length; i++) {
                for (let j = i + 1; j < chunkHazards.length; j++) {
                    if (chunkHazards[i].lane === chunkHazards[j].lane &&
                        Math.abs(chunkHazards[i].atY - chunkHazards[j].atY) < CONFIG.MIN_SAME_LANE_GAP) {
                        gapOk = false;
                        break;
                    }
                }
            }

            // Check that hazards do not block all lanes at once
            // (e.g. oncoming in lane 1 + fries reaching lanes 2 and 3 leaves lane 0 SHOULDER_L open!)
            if (gapOk) {
                // Verify chunk passability with hero lateral solver
                const combined = hazards.concat(chunkHazards);
                const testResult = verifyPassability(combined, chunkEnd);
                if (testResult.pass && testResult.minMargin >= CONFIG.MIN_REACTION_MARGIN) {
                    success = true;
                    break;
                }
            }
        }

        // If high density failed to solve after attempts, fall back to a safe single hazard or empty
        if (!success) {
            chunkHazards.length = 0;
            // Place at most one safe parked car
            chunkHazards.push({
                type: 'parked_car',
                lane: 3,
                x: LANES.SHOULDER_R,
                atY: chunkStart + (chunkEnd - chunkStart) * 0.5,
            });
            denseCount = 0;
        }

        for (const hz of chunkHazards) {
            hazards.push(hz);
        }

        curDist += chunkPx;
    }

    return hazards;
}

// Lateral move time between two lane indices
function laneMoveTime(fromIdx, toIdx) {
    if (fromIdx === toIdx) return 0;
    const dist = Math.abs(fromIdx - toIdx) * LANE_W;
    // t = 2 * sqrt(d / ACCEL) when d/2 reached before v_max
    const dHalf = dist * 0.5;
    const tAcc = Math.sqrt((2 * dHalf) / HERO.ACCEL);
    const vPeak = HERO.ACCEL * tAcc;
    if (vPeak <= HERO.MAX_LATERAL_V) {
        return tAcc * 2;
    }
    const tToV = HERO.MAX_LATERAL_V / HERO.ACCEL;
    const dAcc = 0.5 * HERO.ACCEL * tToV * tToV;
    const dCruise = dist - 2 * dAcc;
    return tToV * 2 + dCruise / HERO.MAX_LATERAL_V;
}

// Simulates player path through all hazards up to maxDistPx
function verifyPassability(hazards, maxDistPx) {
    // Discretize along distance / time
    // At each distance step (e.g. 20 px ~ 0.11 s), determine accessible lanes
    const stepPx = 25.0;
    const dt = stepPx / HERO.RUN_SPEED;
    const steps = Math.ceil(maxDistPx / stepPx);

    // Dynamic programming / reachability:
    // reach[step][laneIdx] = { reachable: bool, minMargin: float }
    let curReachable = [
        { ok: false, margin: 999 },
        { ok: false, margin: 999 },
        { ok: true,  margin: 999 }, // starts at LANES.FORWARD (lane index 2)
        { ok: false, margin: 999 }
    ];

    let globalMinMargin = 999;

    for (let s = 1; s <= steps; s++) {
        const curY = s * stepPx;
        const curT = curY / HERO.RUN_SPEED;
        const nextReachable = [
            { ok: false, margin: 999 },
            { ok: false, margin: 999 },
            { ok: false, margin: 999 },
            { ok: false, margin: 999 }
        ];

        // 1. Check danger in each lane at (curY, curT)
        const laneBlocked = [false, false, false, false];
        const laneMargin = [999, 999, 999, 999];

        for (const hz of hazards) {
            if (hz.type === 'parked_car') {
                // Stationary parked car in lane 3 (SHOULDER_R)
                const dy = Math.abs(curY - hz.atY);
                if (dy < HAZARD.CAR_HALF_H + HERO.HALF_H) {
                    laneBlocked[3] = true;
                    laneMargin[3] = 0;
                } else if (dy < HAZARD.CAR_HALF_H + HERO.HALF_H + 80) {
                    const m = (dy - (HAZARD.CAR_HALF_H + HERO.HALF_H)) / HERO.RUN_SPEED;
                    laneMargin[3] = Math.min(laneMargin[3], m);
                }
            } else if (hz.type === 'fries_car') {
                // Parked car in lane 3 + fries reaching into lane 2 and 3
                const dyCar = Math.abs(curY - hz.atY);
                if (dyCar < HAZARD.CAR_HALF_H + HERO.HALF_H) {
                    laneBlocked[3] = true;
                    laneMargin[3] = 0;
                }

                // Fries trigger: hero approaches within TRIGGER_DY
                const reachDist = curY - hz.atY;
                // Hero within reach Y window
                if (reachDist >= -HAZARD.FRIES_TRIGGER_DY && reachDist <= 70) {
                    // Telegraph and active grab
                    const timeInZone = (reachDist + HAZARD.FRIES_TRIGGER_DY) / HERO.RUN_SPEED;
                    if (timeInZone >= HAZARD.FRIES_TELEGRAPH &&
                        timeInZone <= HAZARD.FRIES_TELEGRAPH + HAZARD.FRIES_ACTIVE) {
                        laneBlocked[2] = true; // FORWARD lane blocked by reaching arm
                        laneBlocked[3] = true; // SHOULDER_R blocked by fries
                        laneMargin[2] = 0;
                        laneMargin[3] = 0;
                    }
                }
            } else if (hz.type === 'oncoming_car') {
                // Oncoming car travels down in lane 1 (ONCOMING)
                // At t = hz.atY / RUN_SPEED, oncoming car was spawned at view top
                // Its position at curT:
                const spawnT = hz.atY / HERO.RUN_SPEED;
                const timeSinceSpawn = curT - spawnT;
                // In world coords, car starts at spawn and travels down at ONCOMING_SPEED
                const carY = hz.atY - HAZARD.ONCOMING_SPEED * timeSinceSpawn;
                const dyOncoming = Math.abs(curY - carY);
                if (dyOncoming < HAZARD.CAR_HALF_H + HERO.HALF_H) {
                    laneBlocked[1] = true;
                    laneMargin[1] = 0;
                } else if (dyOncoming < HAZARD.CAR_HALF_H + HERO.HALF_H + 120) {
                    const m = (dyOncoming - (HAZARD.CAR_HALF_H + HERO.HALF_H)) / (HERO.RUN_SPEED + HAZARD.ONCOMING_SPEED);
                    laneMargin[1] = Math.min(laneMargin[1], m);
                }
            }
        }

        // 2. Propagate reachability across lanes considering lateral move times
        let anyReachable = false;
        let stepMinMargin = 999;
        for (let targetLane = 0; targetLane < 4; targetLane++) {
            if (laneBlocked[targetLane]) continue;

            for (let srcLane = 0; srcLane < 4; srcLane++) {
                if (!curReachable[srcLane].ok) continue;

                const tMove = laneMoveTime(srcLane, targetLane);
                if (tMove <= dt * 1.5) { // Can transition within the time step
                    nextReachable[targetLane].ok = true;
                    // Available spare time in this lane before a hazard hits it
                    const m = laneMargin[targetLane];
                    nextReachable[targetLane].margin = Math.min(curReachable[srcLane].margin, m);
                    if (m < 50) stepMinMargin = Math.min(stepMinMargin, m);
                    anyReachable = true;
                }
            }
        }

        if (!anyReachable) {
            return { pass: false, minMargin: 0, failedAtY: curY };
        }

        curReachable = nextReachable;
        if (stepMinMargin < 50) {
            globalMinMargin = Math.min(globalMinMargin, stepMinMargin);
        }
    }

    return { pass: true, minMargin: globalMinMargin };
}

// ═══════════════════════════════════════════════════════════════════════════════
// TEST RUNNER
// ═══════════════════════════════════════════════════════════════════════════════
function run1000Seeds() {
    console.log('====================================================');
    console.log(' Level 1 Simulation Auto-Test: 1000 Headless Seeds  ');
    console.log('====================================================');

    const TOTAL_SEEDS = 1000;
    let passedCount = 0;
    let totalHazards = 0;
    let minHazards = 999;
    let maxHazards = 0;
    let minReactionMargin = 999;

    const startTime = Date.now();

    for (let seed = 1; seed <= TOTAL_SEEDS; seed++) {
        const hazards = generateLevel(seed);
        const res = verifyPassability(hazards, CONFIG.TOTAL_M * HERO.PX_PER_M);

        if (res.pass) {
            passedCount++;
            totalHazards += hazards.length;
            minHazards = Math.min(minHazards, hazards.length);
            maxHazards = Math.max(maxHazards, hazards.length);
            minReactionMargin = Math.min(minReactionMargin, res.minMargin);
        } else {
            console.error(`FAILED SEED: ${seed} at Y=${res.failedAtY}`);
        }
    }

    const elapsed = Date.now() - startTime;
    const avgHazards = (totalHazards / passedCount).toFixed(1);
    const passRate = ((passedCount / TOTAL_SEEDS) * 100).toFixed(1);

    console.log(`\nResults (${elapsed} ms):`);
    console.log(`- Total Seeds Tested:       ${TOTAL_SEEDS}`);
    console.log(`- Pass Rate:               ${passRate}% (${passedCount}/${TOTAL_SEEDS})`);
    console.log(`- Avg Hazards per 100m:    ${avgHazards}`);
    console.log(`- Min Hazards per 100m:    ${minHazards}`);
    console.log(`- Max Hazards per 100m:    ${maxHazards}`);
    console.log(`- Min Reaction Margin:     ${minReactionMargin.toFixed(3)} s (Goal >= ${CONFIG.MIN_REACTION_MARGIN} s)`);
    console.log('====================================================\n');

    if (passedCount !== TOTAL_SEEDS) {
        process.exit(1);
    }
}

if (require.main === module) {
    run1000Seeds();
}

module.exports = {
    generateLevel,
    verifyPassability,
    CONFIG,
    HERO,
    LANES
};
