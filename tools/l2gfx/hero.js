// l2gfx/hero.js - the hero of Level 2 seen from behind: the Level 1 3D models (tools/render_sprites.js = Tom,
// render_fat_player.js = Bob #7, render_girl_player.js = Stacey) rendered with the runner camera (TILT_DEG above the
// horizon, behind him) in the same toon shading and ink. Frames: run (RUN), jump (3), slide (2).
// sprites(S) -> [{ name, svg (S px per design px), anchor: [x, y] canvas px of the ground point under him }]
'use strict';
const L = require('./lib');

const TILT_DEG = 24;            // camera pitch for the runner view (Level 1: 50, nearly top-down)
const BODY_H = 41;              // design px: opaque height of run frame 0 (the hero is ~1.6 m, 25 px / m)
const CANVAS = [64, 64];        // design px, generous: frames are cropped to their opaque area afterwards
const FOOT_ROW = 58;            // design px from the top: the ground point
const RUN = 12;

// skin id -> model file + colour / feature overrides (Tom wears the headband and white sneakers of the Level 2 Tom)
const SKINS = {
  tom: { file: 'render_sprites.js', headband: true, colors: { shoe: '#f4f3ef', sole: '#9aa3b5', sock: '#ffffff', band: '#43c3b1' } },
  bob7: { file: 'render_fat_player.js' },
  stacey: { file: 'render_girl_player.js' },
};

function poses(M) {
  const { merge, P_BASE, runPose } = M;
  const run = f => runPose(f / RUN);
  const jump = [
    // take-off: crouched, arms swung back
    merge(P_BASE, { pitch: -14, bob: -0.02, legL: { a: 30, k: 70 }, legR: { a: 18, k: 60 },
      armL: { up: [-0.45, -0.6, -0.6], fore: [-0.2, -0.3, -0.9] }, armR: { up: [0.5, -0.6, -0.6], fore: [0.3, -0.2, -0.9], racket: [0.5, -0.3, -0.6], face: 70 } }),
    // apex: knees tucked, arms up and out
    merge(P_BASE, { pitch: -6, legL: { a: 62, k: 135 }, legR: { a: 48, k: 125 }, headTilt: 6,
      armL: { up: [-0.9, 0.1, 0.35], fore: [-0.5, 0.3, 0.8] }, armR: { up: [0.9, 0.1, 0.35], fore: [0.4, 0.4, 0.8], racket: [0.3, 0.5, 0.9], face: 60 } }),
    // falling: legs reaching down, arms balancing
    merge(P_BASE, { pitch: -4, legL: { a: 18, k: 30 }, legR: { a: -4, k: 18 },
      armL: { up: [-0.95, 0.05, -0.1], fore: [-0.6, 0.2, 0.3] }, armR: { up: [0.95, 0.05, -0.1], fore: [0.6, 0.3, 0.3], racket: [0.6, 0.5, 0.4], face: 60 } }),
  ];
  const slide = [0, 1].map(i => merge(P_BASE, {
    // leaning far back, legs shooting forward, the left hand trailing on the ground, the racket held up
    pitch: 58 + i * 3, bob: 0, headTilt: -30, legL: { a: 34, k: 34 + i * 4 }, legR: { a: 22, k: 64 - i * 8 },
    armL: { up: [-0.55, -0.5, -0.65], fore: [-0.35, -0.7, -0.5] },
    armR: { up: [0.75, 0.1, 0.55], fore: [0.3, 0.55, 0.75], racket: [0.15, 0.6, 0.8], face: 40 },
  }));
  // the two hits of the hanging obstacles (see level2_director: pend_fail): the vine bar clotheslines him (thrown backwards,
  // legs flying forward and up, arms out), the log sweeps his feet away (pitched forward, legs thrown up behind him)
  const clothes = [
    merge(P_BASE, { pitch: 38, bob: -0.04, headTilt: -22, legL: { a: 48, k: 52 }, legR: { a: 62, k: 40 },
      armL: { up: [-1.0, 0.25, 0.55], fore: [-0.7, 0.5, 0.9] }, armR: { up: [1.0, 0.25, 0.55], fore: [0.7, 0.5, 0.9], racket: [0.9, 0.4, 0.7], face: 50 } }),
    merge(P_BASE, { pitch: 82, bob: 0.14, headTilt: -30, legL: { a: 74, k: 20 }, legR: { a: 84, k: 12 },
      armL: { up: [-1.0, 0.4, 0.1], fore: [-0.9, 0.5, 0.2] }, armR: { up: [1.0, 0.4, 0.1], fore: [0.9, 0.5, 0.2], racket: [1.0, 0.2, 0.2], face: 50 } }),
  ];
  const swept = [
    merge(P_BASE, { pitch: -42, bob: 0.02, legL: { a: -50, k: 70 }, legR: { a: -30, k: 88 },
      armL: { up: [-0.6, 0.3, 0.9], fore: [-0.4, 0.5, 1.0] }, armR: { up: [0.6, 0.3, 0.9], fore: [0.4, 0.5, 1.0], racket: [0.4, 0.5, 0.9], face: 50 } }),
    merge(P_BASE, { pitch: -72, bob: 0.0, headTilt: 12, legL: { a: -78, k: 40 }, legR: { a: -62, k: 70 },
      armL: { up: [-0.8, 0.5, 1.0], fore: [-0.6, 0.6, 1.0] }, armR: { up: [0.8, 0.5, 1.0], fore: [0.6, 0.6, 1.0], racket: [0.6, 0.7, 1.0], face: 50 } }),
  ];
  return { run, jump, slide, clothes, swept };
}

// S = atlas px per design px
function sprites(S) {
  const out = [];
  for (const [id, sk] of Object.entries(SKINS)) {
    const M = L.loadModel(sk.file, TILT_DEG, { outline: 2.6 * S / 5 });
    if (sk.headband !== undefined) M.PLAYER.headband = sk.headband;
    const C = Object.assign({}, M.PLAYER.colors, sk.colors || {});
    const P = poses(M);
    const W = CANVAS[0] * S, H = CANVAS[1] * S, foot = FOOT_ROW * S;
    const svgAt = (pose, scale) => M.buildPlayer(pose, C).svg({ W, H, s: scale, pt: q => [W / 2 + q.x * scale, foot - q.y * scale] });
    // fit: run frame 0 is BODY_H design px tall (measured, twice: the ink does not scale)
    let scale = 100;
    for (let k = 0; k < 2; k++) {
      const b = L.bbox(L.raster(svgAt(P.run(0), scale)));
      scale *= BODY_H * S / (b.y1 - b.y0 + 1);
    }
    const add = (name, pose) => out.push({ name: `${id}_${name}`, svg: svgAt(pose, scale), anchor: [W / 2, foot] });
    for (let f = 0; f < RUN; f++) add(`run_${f}`, P.run(f));
    P.jump.forEach((p, i) => add(`jump_${i}`, p));
    P.slide.forEach((p, i) => add(`slide_${i}`, p));
    P.clothes.forEach((p, i) => add(`clothes_${i}`, p));
    P.swept.forEach((p, i) => add(`swept_${i}`, p));
  }
  return out;
}

module.exports = { sprites, RUN, SKINS };
