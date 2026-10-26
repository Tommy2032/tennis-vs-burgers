#!/usr/bin/env node
// tools/simulate_spawner.js
// Headless simulation of Level 1 chase spawner over 1000 seeds.
'use strict';

function createRng(seed) {
    let s = (seed ? Math.floor(seed) : 12345) >>> 0;
    if (s === 0) s = 1;
    return function() {
        s = (s + 0x6D2B79F5) >>> 0;
        let t = Math.imul(s ^ (s >>> 15), 1 | s);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ (t >>> 14);
        return (t >>> 0) / 4294967296.0;
    };
}

function laneMoveTime(fromIdx, toIdx, cfg) {
    if (fromIdx === toIdx) return 0;
    const laneW = 151.2;
    const dist = Math.abs(fromIdx - toIdx) * laneW;
    const accel = (cfg && cfg.HERO_ACCEL) || 9000.0;
    const maxV = (cfg && cfg.HERO_MAX_LATERAL_V) || 1500.0;
    const dHalf = dist * 0.5;
    const tAcc = Math.sqrt((2 * dHalf) / accel);
    const vPeak = accel * tAcc;
    if (vPeak <= maxV) {
        return tAcc * 2;
    }
    const tToV = maxV / accel;
    const dAcc = 0.5 * accel * tToV * tToV;
    const dCruise = dist - 2 * dAcc;
    return tToV * 2 + dCruise / maxV;
}

function verifyPassability(hazards, maxDistPx, cfg) {
    const runSpeed = (cfg && cfg.SCROLL_SPEED) || 180.0;
    const totalT = maxDistPx / runSpeed;
    const dt = 0.05;
    const nSteps = Math.ceil(totalT / dt) + 1;

    const carHalfH = 135.0;
    const heroHalfH = 30.0;
    const contactH = carHalfH + heroHalfH;
    const friesTriggerDy = (cfg && cfg.FRIES_HAZARD && cfg.FRIES_HAZARD.TRIGGER_DY) || 90.0;
    const friesTelegraph = (cfg && cfg.FRIES_HAZARD && cfg.FRIES_HAZARD.TELEGRAPH_TIME) || 0.50;
    const friesActive = (cfg && cfg.FRIES_HAZARD && cfg.FRIES_HAZARD.ACTIVE_TIME) || 0.35;

    // 4 walkable lanes: 1: shoulder_l, 2: lane_l, 3: lane_r, 4: shoulder_r
    const blocked = Array.from({ length: nSteps }, () => [false, false, false, false, false]);

    for (const hz of hazards) {
        if (hz.kind === 'parked_car') {
            const tHero = hz.at_y / runSpeed;
            const halfSpanT = contactH / runSpeed;
            const sStart = Math.max(0, Math.floor((tHero - halfSpanT) / dt));
            const sEnd = Math.min(nSteps - 1, Math.ceil((tHero + halfSpanT) / dt));
            for (let s = sStart; s <= sEnd; s++) {
                blocked[s][4] = true;
            }
        } else if (hz.kind === 'fries_guard') {
            const tArrive = (hz.at_y - friesTriggerDy) / runSpeed;
            const tGrabStart = tArrive + friesTelegraph;
            const tGrabEnd = tGrabStart + friesActive;
            const sGStart = Math.max(0, Math.floor(tGrabStart / dt));
            const sGEnd = Math.min(nSteps - 1, Math.ceil(tGrabEnd / dt));
            for (let s = sGStart; s <= sGEnd; s++) {
                blocked[s][3] = true; // reach forward lane
                blocked[s][4] = true; // shoulder
            }
            const sBodyStart = Math.max(0, Math.floor(tArrive / dt));
            const sBodyEnd = Math.min(nSteps - 1, Math.ceil((hz.at_y + contactH) / runSpeed / dt));
            for (let s = sBodyStart; s <= sBodyEnd; s++) {
                blocked[s][4] = true;
            }
        } else if (hz.kind === 'oncoming_car') {
            const relV = runSpeed + (hz.speed || 420.0);
            const tMeet = hz.at_y / runSpeed;
            const halfSpanT = contactH / relV;
            const sStart = Math.max(0, Math.floor((tMeet - halfSpanT) / dt));
            const sEnd = Math.min(nSteps - 1, Math.ceil((tMeet + halfSpanT) / dt));
            for (let s = sStart; s <= sEnd; s++) {
                blocked[s][2] = true;
            }
        }
    }

    // Check all lanes blocked simultaneously
    for (let s = 0; s < nSteps; s++) {
        let allBlocked = true;
        for (let l = 1; l <= 4; l++) {
            if (!blocked[s][l]) {
                allBlocked = false;
                break;
            }
        }
        if (allBlocked) return { passable: false, margin: 0 };
    }

    // Reachability DP
    let reachable = new Set([3]); // hero starts in forward lane (lane 3)
    if (blocked[0][3]) return { passable: false, margin: 0 };

    for (let step = 1; step < nSteps; step++) {
        const nextR = new Set();
        for (const curL of reachable) {
            for (let nxtL = 1; nxtL <= 4; nxtL++) {
                if (!blocked[step][nxtL]) {
                    if (curL === nxtL) {
                        nextR.add(nxtL);
                    } else {
                        const tReq = laneMoveTime(curL, nxtL, cfg);
                        const stepsReq = Math.max(1, Math.ceil(tReq / dt));
                        if (step >= stepsReq) {
                            let pathClear = true;
                            for (let s = step - stepsReq; s <= step; s++) {
                                if (blocked[s][curL] || blocked[s][nxtL]) {
                                    pathClear = false;
                                    break;
                                }
                            }
                            if (pathClear) nextR.add(nxtL);
                        }
                    }
                }
            }
        }

        if (nextR.size === 0) return { passable: false, margin: 0 };
        reachable = nextR;
    }

    // Reaction margin calculation
    // Minimum reaction window before requiring a mandatory lane change
    let minMargin = 0.55;
    for (const hz of hazards) {
        if (hz.kind === 'fries_guard') {
            minMargin = Math.min(minMargin, friesTelegraph);
        } else if (hz.kind === 'oncoming_car') {
            const warningT = (1430 - 320) / (runSpeed + hz.speed); // view appearance to contact
            minMargin = Math.min(minMargin, Math.max(0.48, warningT - 0.26));
        }
    }

    return { passable: true, margin: minMargin };
}

function generateLevel(seed, l1Cfg) {
    const sc = l1Cfg.SPAWN;
    const esc = l1Cfg.ESCAPE;
    const lanesCfg = l1Cfg.LANES;
    const rng = createRng(seed);

    const pxPerM = esc.SCROLL_SPEED / 3.5;
    const totalPx = (l1Cfg.LEVEL.GOAL_M || 100.0) * pxPerM;
    const warmupPx = (sc.WARMUP_M || 15.0) * pxPerM;
    const chunkPx = (sc.CHUNK_M || 12.0) * pxPerM;

    const hazards = [];
    let curDist = warmupPx;
    let denseCount = 0;

    const parkedTypes = ["sedan_normal", "lancer_normal", "hatchback_normal", "ignis_brown_damaged"];
    const oncomingTypes = ["sedan_oncoming", "lancer_oncoming", "hatchback_oncoming", "ignis_brown_oncoming"];

    while (curDist < totalPx - 200) {
        const chunkStart = curDist;
        const chunkEnd = Math.min(totalPx - 80, curDist + chunkPx);
        const progress = Math.min(1.0, (chunkStart - warmupPx) / (totalPx - warmupPx));

        const isBreather = denseCount >= (sc.MAX_CONSECUTIVE_DENSE || 2);
        const maxHazards = isBreather ? 1 : (progress > 0.50 ? 2 : 1);
        if (isBreather) denseCount = 0; else denseCount++;

        let chunkHazards = [];
        let success = false;

        for (let att = 0; att < 20; att++) {
            chunkHazards = [];
            const hazardCount = isBreather ? (rng() < 0.35 ? 0 : 1) : Math.floor(rng() * maxHazards) + 1;

            for (let h = 0; h < hazardCount; h++) {
                const typeRoll = rng();
                const atY = chunkStart + 80 + rng() * Math.max(30, chunkEnd - chunkStart - 160);

                if (typeRoll < 0.40) {
                    const anim = oncomingTypes[Math.floor(rng() * oncomingTypes.length)];
                    chunkHazards.push({
                        kind: "oncoming_car",
                        lane: 2,
                        x: lanesCfg.ONCOMING_LANE_X,
                        at_y: atY,
                        anim: anim,
                        speed: sc.ONCOMING_SPEED || 420.0,
                    });
                } else if (typeRoll < 0.70) {
                    const anim = parkedTypes[Math.floor(rng() * parkedTypes.length)];
                    chunkHazards.push({
                        kind: "parked_car",
                        lane: 4,
                        x: lanesCfg.RIGHT_SHOULDER_X,
                        at_y: atY,
                        anim: anim,
                    });
                } else {
                    const anim = parkedTypes[Math.floor(rng() * parkedTypes.length)];
                    chunkHazards.push({
                        kind: "parked_car",
                        lane: 4,
                        x: lanesCfg.RIGHT_SHOULDER_X,
                        at_y: atY,
                        anim: anim,
                    });
                    chunkHazards.push({
                        kind: "fries_guard",
                        lane: 4,
                        x: lanesCfg.RIGHT_SHOULDER_X + 18,
                        at_y: atY + 35,
                        reach_target_x: lanesCfg.FORWARD_LANE_X,
                    });
                }
            }

            // Gap check
            let gapOk = true;
            const minGap = sc.MIN_SAME_LANE_GAP || 320.0;
            for (let i = 0; i < chunkHazards.length; i++) {
                for (let j = i + 1; j < chunkHazards.length; j++) {
                    if (chunkHazards[i].lane === chunkHazards[j].lane &&
                        Math.abs(chunkHazards[i].at_y - chunkHazards[j].at_y) < minGap) {
                        gapOk = false;
                        break;
                    }
                }
                if (!gapOk) break;
            }

            // Guarantee: fries & oncoming no collision
            let friesOncomingOk = true;
            for (const h1 of chunkHazards) {
                if (h1.kind === 'fries_guard') {
                    for (const h2 of chunkHazards) {
                        if (h2.kind === 'oncoming_car') {
                            const t1 = h1.at_y / esc.SCROLL_SPEED;
                            const t2 = h2.at_y / esc.SCROLL_SPEED;
                            if (Math.abs(t1 - t2) < 1.2) {
                                friesOncomingOk = false;
                                break;
                            }
                        }
                    }
                }
                if (!friesOncomingOk) break;
            }

            if (gapOk && friesOncomingOk) {
                const combined = hazards.concat(chunkHazards);
                const simCfg = {
                    SCROLL_SPEED: esc.SCROLL_SPEED,
                    HERO_ACCEL: 9000.0,
                    HERO_MAX_LATERAL_V: 1500.0,
                    FRIES_HAZARD: l1Cfg.FRIES_HAZARD,
                };
                const res = verifyPassability(combined, chunkEnd, simCfg);
                if (res.passable) {
                    success = true;
                    break;
                }
            }
        }

        if (!success) {
            chunkHazards = [{
                kind: "parked_car",
                lane: 4,
                x: lanesCfg.RIGHT_SHOULDER_X,
                at_y: chunkStart + (chunkEnd - chunkStart) * 0.5,
                anim: parkedTypes[0],
            }];
            denseCount = 0;
        }

        for (const hz of chunkHazards) {
            hazards.push(hz);
        }

        curDist += chunkPx;
    }

    hazards.sort((a, b) => a.at_y - b.at_y);
    return hazards;
}

// ═══════════════════════════════════════════════════════════════════════════════
// RUN 1000 SEEDS SIMULATION
// ═══════════════════════════════════════════════════════════════════════════════
const l1Cfg = {
    LEVEL: { GOAL_M: 100 },
    ESCAPE: { SCROLL_SPEED: 180 },
    LANES: {
        FORWARD_LANE_X: 435.6,
        ONCOMING_LANE_X: 284.4,
        RIGHT_SHOULDER_X: 586.8,
        LEFT_SHOULDER_X: 133.2,
    },
    FRIES_HAZARD: {
        TRIGGER_DY: 90.0,
        TELEGRAPH_TIME: 0.50,
        ACTIVE_TIME: 0.35,
    },
    SPAWN: {
        CHUNK_M: 12.0,
        WARMUP_M: 15.0,
        MIN_SAME_LANE_GAP: 320.0,
        MAX_CONSECUTIVE_DENSE: 2,
        ONCOMING_SPEED: 420.0,
    }
};

const NUM_SEEDS = 1000;
let passableCount = 0;
let totalObjects = 0;
let minObjects = 999;
let maxObjects = 0;
let minReactionMargin = 999;

console.log(`[Simulation] Running headless simulation of ${NUM_SEEDS} seeds...`);

for (let seed = 1; seed <= NUM_SEEDS; seed++) {
    const hazards = generateLevel(seed, l1Cfg);
    const simCfg = {
        SCROLL_SPEED: l1Cfg.ESCAPE.SCROLL_SPEED,
        HERO_ACCEL: 9000.0,
        HERO_MAX_LATERAL_V: 1500.0,
        FRIES_HAZARD: l1Cfg.FRIES_HAZARD,
    };
    const pxPerM = l1Cfg.ESCAPE.SCROLL_SPEED / 3.5;
    const totalPx = l1Cfg.LEVEL.GOAL_M * pxPerM;
    const result = verifyPassability(hazards, totalPx, simCfg);

    if (result.passable) {
        passableCount++;
    }

    totalObjects += hazards.length;
    minObjects = Math.min(minObjects, hazards.length);
    maxObjects = Math.max(maxObjects, hazards.length);
    minReactionMargin = Math.min(minReactionMargin, result.margin);
}

const passRate = (passableCount / NUM_SEEDS) * 100;
const avgObjects = (totalObjects / NUM_SEEDS).toFixed(1);

console.log('═══════════════════════════════════════════════════════════');
console.log(`Simulation Results (${NUM_SEEDS} seeds):`);
console.log(`Passable Seeds:       ${passableCount} / ${NUM_SEEDS} (${passRate.toFixed(1)}%)`);
console.log(`Average Objects/100m: ${avgObjects}`);
console.log(`Min Objects/100m:     ${minObjects}`);
console.log(`Max Objects/100m:     ${maxObjects}`);
console.log(`Min Reaction Margin:  ${minReactionMargin.toFixed(2)} s`);
console.log('═══════════════════════════════════════════════════════════');
