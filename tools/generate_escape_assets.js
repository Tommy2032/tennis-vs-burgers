#!/usr/bin/env node
// tools/generate_escape_assets.js
// Generates:
// 1. burger_run_wrench (8 frames @ 160x160): burger running while holding the 4-way lug wrench
// 2. Door sprites for the burger car (top-down view, matching car palette & style)
// 3. Fries guard sprites (idle, telegraph, stretching arm, open hand, fist)
'use strict';
const fs = require('fs');
const path = require('path');
const { Resvg } = require('@resvg/resvg-js');

const S = require('./render_sprites.js');
const {
    OUTLINE_COLOR: INK, OUTLINE_PX, D2R, TAU, TS, TC, LIGHT, TO_CAM,
    add, sub, mul, dot, norm, lerp, rotX, rotY, rotZ, around, project,
    Scene, ellipsoid, capsule, stroke3d, poly3d, dot2d, pathD, merge, blend,
    BURGER, B_BASE, walkPose, render, bbox
} = S;

const ROOT = path.resolve(__dirname, '..');
const f1 = v => (Math.round(v * 10) / 10);
const f2 = v => (Math.round(v * 100) / 100);

// ═══════════════════════════════════════════════════════════════════════════════
// 1. BURGER RUN WITH WRENCH
// ═══════════════════════════════════════════════════════════════════════════════
function wrenchPts(center, ang, out = 0) {
    const c = [center[0] - 0.02 - out, center[1], center[2] + 0.02];
    const arms = [];
    for (let k = 0; k < 4; k++) {
        const a = (ang + k * 90) * D2R;
        arms.push([c[0], c[1] + Math.cos(a) * 0.14, c[2] + Math.sin(a) * 0.14]);
    }
    return { c, arms };
}

function drawWrench(sc, w, depth) {
    for (const end of w.arms) {
        stroke3d(sc, [w.c, end], '#1a1d24', 6.0, depth, { under: 0 });
        stroke3d(sc, [w.c, end], '#9aa3b2', 3.2, depth + 0.01);
        dot2d(sc, end, 0.018, 0.018, 0, '#5a6270', depth + 0.02, { stroke: 1.1 });
    }
    // Socket hub in center
    stroke3d(sc, [[w.c[0] + 0.04, w.c[1], w.c[2]], w.c], '#4a505b', 6.5, depth - 0.02, { under: 1.4 });
    dot2d(sc, w.c, 0.024, 0.024, 0, '#c2c9d6', depth + 0.03, { stroke: 1.2 });
}

function buildBurgerWrench(pose, C, V) {
    const sc = S.buildBurger(pose, C, V);

    // Find the right hand position in the current pose
    const shR = [0.40, -0.08, 0.27];
    const handR = add(shR, mul(norm(pose.armR), 0.12));
    
    // Hold wrench firmly in right hand, tilted forward menacingly
    const wrenchAngle = 25 + (pose.roll || 0) * 1.5;
    const w = wrenchPts(handR, wrenchAngle, 0);
    drawWrench(sc, w, 11.0); // Draw in front of armsFront (depth 10)

    return sc;
}

// scale and vertical offset of the burger frames exactly as render_sprites.js renderCharacter fits them (feet on footRow)
function burgerFit() {
    const ref = S.buildBurger(S.BURGER_POSE.walk(0, 8), BURGER.colors, BURGER.variants[0]);
    const big = { canvas: [BURGER.canvas[0] * 4, BURGER.canvas[1] * 4], footRow: BURGER.canvas[1] * 3 };
    let b = bbox(render(ref, big, 100, 0));
    let scale = 100 * BURGER.bodyPx / b.h;
    b = bbox(render(ref, big, scale, 0));
    scale *= BURGER.bodyPx / b.h;
    b = bbox(render(ref, big, scale, 0));
    return { scale, offY: -((b.y1 + 1) - big.footRow) };
}
function renderBurgerWrench() {
    const outDir = path.join(ROOT, 'assets/sprites3d/burger_wrench');
    fs.mkdirSync(outDir, { recursive: true });

    const cfg = { ...BURGER, anims: [{ name: 'walk', frames: 8, fps: 14 }] };
    const meta = JSON.parse(fs.readFileSync(path.join(__dirname, 'sprites3d_meta.json'), 'utf8'));
    const { scale, offY } = burgerFit();

    console.log('[Assets] Rendering 8 frames of burger_run_wrench...');
    for (let f = 0; f < 8; f++) {
        const pose = walkPose(f / 8);
        const sc = buildBurgerWrench(pose, BURGER.colors, BURGER.variants[0]);
        const img = render(sc, cfg, scale, offY);
        const filePath = path.join(outDir, `walk_${String(f).padStart(2, '0')}.png`);
        fs.writeFileSync(filePath, img.png);
    }
    console.log('[Assets] burger_run_wrench frames rendered successfully.');
}


// The same burger with the wrench for the hop over a car (Level 1 chase): telegraph / jump / land, the poses of
// render_sprites.js BURGER_POSE. Appends burger_telegraph_wrench / burger_jump_wrench / burger_land_wrench to
// main/burger3d.atlas (render_sprites.js rewrites that atlas: run this again after it; `node tools/generate_escape_assets.js --jump`).
function renderBurgerWrenchJump() {
    const { BURGER_POSE } = S;
    const outDir = path.join(ROOT, 'assets/sprites3d/burger_wrench');
    fs.mkdirSync(outDir, { recursive: true });
    const meta = JSON.parse(fs.readFileSync(path.join(__dirname, 'sprites3d_meta.json'), 'utf8'));
    const cfg = { ...BURGER };
    const { scale, offY } = burgerFit();   // the same alignment as the run frames
    const ANIMS = [
        { name: 'telegraph', pose: 'telegraph', id: 'burger_telegraph_wrench', frames: 6, fps: 12, playback: 'PLAYBACK_LOOP_FORWARD' },
        { name: 'jump', pose: 'jump', id: 'burger_jump_wrench', frames: 8, fps: 16, playback: 'PLAYBACK_ONCE_FORWARD' },
        { name: 'land', pose: 'land_recover', id: 'burger_land_wrench', frames: 8, fps: 15, playback: 'PLAYBACK_ONCE_FORWARD', hold: [1, 1, 1, 1, 1, 2, 2, 2] },
    ];
    let atlas = fs.readFileSync(path.join(ROOT, 'main/burger3d.atlas'), 'utf8');
    for (const a of ANIMS) {
        let block = 'animations {\n  id: "' + a.id + '"\n';
        for (let f = 0; f < a.frames; f++) {
            const pose = BURGER_POSE[a.pose](f, a.frames);
            const img = render(buildBurgerWrench(pose, BURGER.colors, BURGER.variants[0]), cfg, scale, offY);
            const name = `${a.name}_${String(f).padStart(2, '0')}.png`;
            fs.writeFileSync(path.join(outDir, name), img.png);
            for (let k = 0; k < (a.hold ? a.hold[f] : 1); k++) block += '  images {\n    image: "/assets/sprites3d/burger_wrench/' + name + '"\n  }\n';
        }
        block += `  playback: ${a.playback}\n  fps: ${a.fps}\n  flip_horizontal: 0\n  flip_vertical: 0\n}\n`;
        const re = new RegExp('animations \\{\\n  id: "' + a.id + '"[\\s\\S]*?\\n\\}\\n', 'g');
        atlas = re.test(atlas) ? atlas.replace(re, () => block) : atlas.replace(/margin: 0\n/, () => block + 'margin: 0\n');
    }
    fs.writeFileSync(path.join(ROOT, 'main/burger3d.atlas'), atlas);
    console.log('[Assets] burger wrench telegraph / jump / land rendered, atlas updated.');
}
// ═══════════════════════════════════════════════════════════════════════════════
// 2. CAR DOOR SPRITES (Strict top-down view, matching burger car palette)
// ═══════════════════════════════════════════════════════════════════════════════
// PAINT palette matching tools/render_level1.js
// Canvas size: 64 x 140. Pivot / Hinge is at (32, 10).
// Front door: length = 100 px, width = 18 px. Side mirror at the front.
// Rear door: length = 75 px, width = 18 px.
function renderDoor(kind, side = 'r') {
    const W = 64, H = 140;
    const isFront = kind === 'front';
    const isRight = side === 'r';
    const doorLen = isFront ? 104 : 76;
    const doorW = 16;
    const hx = 32, hy = 12; // Hinge origin on canvas

    // Mirror offset for front door
    const mirrorX = isRight ? hx + 12 : hx - 12;
    const mirrorPath = isRight 
        ? `M${hx + 4} ${hy + 4} L${hx + 18} ${hy + 8} Q${hx + 22} ${hy + 16} ${hx + 17} ${hy + 22} L${hx + 4} ${hy + 20} Z`
        : `M${hx - 4} ${hy + 4} L${hx - 18} ${hy + 8} Q${hx - 22} ${hy + 16} ${hx - 17} ${hy + 22} L${hx - 4} ${hy + 20} Z`;

    const bodyX = hx - doorW / 2;
    const handleY = hy + (isFront ? 68 : 46);
    const handleX = isRight ? bodyX + doorW - 4 : bodyX + 1;

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
      <defs>
        <linearGradient id="doorPaint" x1="${isRight ? 0 : 1}" y1="0" x2="${isRight ? 1 : 0}" y2="0">
          <stop offset="0" stop-color="#141a24"/>
          <stop offset="0.4" stop-color="#232b39"/>
          <stop offset="0.85" stop-color="#3d495c"/>
          <stop offset="1.0" stop-color="#4a5870"/>
        </linearGradient>
        <linearGradient id="windowSill" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#090d14"/>
          <stop offset="1" stop-color="#18202c"/>
        </linearGradient>
      </defs>

      <!-- Hinge pin indicator (subtle dark shadow) -->
      <circle cx="${hx}" cy="${hy}" r="5" fill="#0b0f16" stroke="#000" stroke-width="1.5"/>

      <!-- Side mirror if front door -->
      ${isFront ? `<path d="${mirrorPath}" fill="#232b39" stroke="${INK}" stroke-width="1.8"/>
                   <circle cx="${mirrorX}" cy="${hy + 14}" r="3" fill="#cfe0ff" opacity="0.6"/>` : ''}

      <!-- Main Door Panel -->
      <rect x="${bodyX}" y="${hy}" width="${doorW}" height="${doorLen}" rx="4" fill="url(#doorPaint)" stroke="${INK}" stroke-width="2.2"/>

      <!-- Inner door trim / window sill strip -->
      <rect x="${isRight ? bodyX + 2 : bodyX + doorW - 6}" y="${hy + 10}" width="4" height="${doorLen - 20}" rx="1.5" fill="url(#windowSill)"/>

      <!-- Highlight along outer door edge -->
      <path d="M${isRight ? bodyX + doorW - 1.5 : bodyX + 1.5} ${hy + 4} L${isRight ? bodyX + doorW - 1.5 : bodyX + 1.5} ${hy + doorLen - 6}" 
            stroke="#6b7c96" stroke-width="1.2" stroke-linecap="round" opacity="0.75"/>

      <!-- Door handle -->
      <rect x="${handleX}" y="${handleY}" width="3.5" height="14" rx="1.5" fill="#111620" stroke="#06080d" stroke-width="1"/>
      <line x1="${handleX + 1}" y1="${handleY + 2}" x2="${handleX + 1}" y2="${handleY + 12}" stroke="#7888a0" stroke-width="1" stroke-linecap="round" opacity="0.8"/>

      <!-- Weatherstrip rubber gasket at hinge -->
      <rect x="${bodyX + 2}" y="${hy - 1}" width="${doorW - 4}" height="3" rx="1" fill="#0b0e14"/>
    </svg>`;

    const r = new Resvg(svg, { fitTo: { mode: 'original' } }).render();
    return r.asPng();
}

function renderDoors() {
    const outDir = path.join(ROOT, 'assets/level1/car');
    fs.mkdirSync(outDir, { recursive: true });

    console.log('[Assets] Rendering open door sprites...');
    fs.writeFileSync(path.join(outDir, 'l1_door_front_r.png'), renderDoor('front', 'r'));
    fs.writeFileSync(path.join(outDir, 'l1_door_rear_r.png'), renderDoor('rear', 'r'));
    fs.writeFileSync(path.join(outDir, 'l1_door_rear_l.png'), renderDoor('rear', 'l'));
    console.log('[Assets] Door sprites rendered successfully.');
}

// ═══════════════════════════════════════════════════════════════════════════════
// 3. FRIES GUARD SPRITES (idle, telegraph, stretching arm, open claw, fist)
// ═══════════════════════════════════════════════════════════════════════════════
// Matching French fries fisherman vector art from tools/render_boat.js
function renderFriesGuardSprites() {
    const outDir = path.join(ROOT, 'assets/level1/fries_guard');
    fs.mkdirSync(outDir, { recursive: true });

    console.log('[Assets] Rendering fries guard sprites...');

    function fryStick(x, y, len, ang, tip = 8) {
        const w = 7;
        return `<g transform="translate(${x} ${y}) rotate(${ang})">
          <rect x="${-w / 2}" y="${-len}" width="${w}" height="${len}" rx="1.6" fill="#e3a62c" stroke="${INK}" stroke-width="1.6"/>
          <rect x="${-w / 2 + 1}" y="${-len + 1}" width="${w * 0.5}" height="${len - 2}" rx="1.2" fill="#ffd96a"/>
          <rect x="${-w / 2 + 0.4}" y="${-len}" width="${w - 0.8}" height="${tip}" rx="1.6" fill="#b9741a" opacity=".85"/>
          <rect x="${w / 2 - 2}" y="${-len + 4}" width="1.6" height="${len - 8}" fill="#c98a22" opacity=".8"/>
        </g>`;
    }

    const sticks = [
        fryStick(30, 50, 34, -24, 8), fryStick(38, 50, 42, -12, 9), fryStick(47, 50, 30, -2, 7), fryStick(55, 50, 46, 7, 9),
        fryStick(63, 50, 36, 17, 8), fryStick(70, 50, 28, 26, 7), fryStick(43, 50, 36, -17, 8), fryStick(59, 50, 33, 12, 7),
    ].join('');

    function cartonBody(squashX = 1, squashY = 1, anger = 0) {
        return `
        <g transform="translate(48 54) scale(${squashX} ${squashY}) translate(-48 -54)">
          <ellipse cx="52" cy="88" rx="36" ry="7" fill="#000" opacity=".2"/>
          ${sticks}
          <!-- Red Carton Box -->
          <path d="M20 46 Q48 38 76 46 L82 86 Q48 92 14 86 Z" fill="#d8302a" stroke="${INK}" stroke-width="2.2"/>
          <path d="M76 46 L82 86 Q74 88 70 87 L68 45 Z" fill="#a82420" opacity=".85"/>
          <path d="M20 46 L14 86 Q22 88 26 87 L28 45 Z" fill="#b32a24" opacity=".8"/>
          <path d="M20 46 Q48 38 76 46" fill="none" stroke="#f26b5e" stroke-width="2.4" stroke-linecap="round"/>
          <path d="M30 48 Q36 62 33 84" fill="none" stroke="#ff9a8c" stroke-width="2.6" opacity=".7" stroke-linecap="round"/>
          <path d="M24 80 Q48 85 72 80" fill="none" stroke="#8e1d19" stroke-width="1.6" opacity=".6"/>
          <path d="M47 46 L49 86" stroke="#9a2420" stroke-width="1.2" opacity=".5"/>
          <!-- Golden Arc on carton -->
          <path d="M18 74 Q48 80 78 74 L79 82 Q48 88 17 82 Z" fill="#ffcf3a" opacity=".92"/>
          
          <!-- Menacing Eyes -->
          <ellipse cx="38" cy="62" rx="${6 + anger}" ry="${7 + anger}" fill="#fff" stroke="${INK}" stroke-width="1.6"/>
          <ellipse cx="58" cy="62" rx="${6 + anger}" ry="${7 + anger}" fill="#fff" stroke="${INK}" stroke-width="1.6"/>
          <circle cx="39" cy="63" r="${2.8 + anger * 0.5}" fill="${INK}"/>
          <circle cx="59" cy="63" r="${2.8 + anger * 0.5}" fill="${INK}"/>
          <circle cx="37.5" cy="61.5" r="1.1" fill="#fff"/>
          <circle cx="57.5" cy="61.5" r="1.1" fill="#fff"/>
          
          <!-- Eyebrows -->
          <path d="M${28 - anger * 2} ${50 + anger * 4} L44 59" stroke="${INK}" stroke-width="2.8" stroke-linecap="round" fill="none"/>
          <path d="M${68 + anger * 2} ${50 + anger * 4} L52 59" stroke="${INK}" stroke-width="2.8" stroke-linecap="round" fill="none"/>
          <!-- Mouth -->
          ${anger > 0 
            ? `<path d="M36 76 Q48 84 60 76 Q48 72 36 76 Z" fill="#4a0f12" stroke="${INK}" stroke-width="1.8"/>
               <polygon points="42,75 45,78 48,75" fill="#fff"/><polygon points="50,75 53,78 56,75" fill="#fff"/>`
            : `<path d="M40 73 Q48 70 58 74" stroke="${INK}" stroke-width="2.0" fill="none"/>`}
        </g>`;
    }

    // 1) Idle Fries (hands at hips ready)
    const idleSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
      ${cartonBody(1, 1, 0)}
      <!-- Hands resting ready -->
      <circle cx="22" cy="68" r="5.5" fill="#f1c39d" stroke="${INK}" stroke-width="1.6"/>
      <circle cx="74" cy="68" r="5.5" fill="#f1c39d" stroke="${INK}" stroke-width="1.6"/>
    </svg>`;

    // 2) Telegraph Fries (tensed up, squashed and stretched, glowing/raised claw hands)
    const telegraphSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
      <!-- Glow aura for telegraph -->
      <ellipse cx="48" cy="56" rx="44" ry="38" fill="#ff4d3d" opacity="0.25"/>
      ${cartonBody(1.08, 0.94, 1.2)}
      <!-- Menacing raised hands with ready claw fingers -->
      <g stroke="${INK}" stroke-width="1.6" fill="#f1c39d">
        <circle cx="16" cy="52" r="6.2"/>
        <path d="M12 48 L8 44 M15 46 L13 41 M19 47 L21 42" stroke-linecap="round"/>
        <circle cx="80" cy="52" r="6.2"/>
        <path d="M84 48 L88 44 M81 46 L83 41 M77 47 L75 42" stroke-linecap="round"/>
      </g>
    </svg>`;

    // 3) Arm segment (64 px long, 24 px wide; repeats/stretches seamlessly along Y like pizza_arm)
    const armSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="64" viewBox="0 0 24 64">
      <defs>
        <linearGradient id="fryArm" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#b9741a"/>
          <stop offset="0.25" stop-color="#e3a62c"/>
          <stop offset="0.6" stop-color="#ffd96a"/>
          <stop offset="1" stop-color="#e3a62c"/>
        </linearGradient>
      </defs>
      <!-- Crunchy fry arm segment with segments / joints -->
      <rect x="3" y="0" width="18" height="64" rx="4" fill="url(#fryArm)" stroke="${INK}" stroke-width="2.0"/>
      <!-- Internal crunchy texture and stripes -->
      <line x1="7" y1="4" x2="7" y2="60" stroke="#fff" stroke-width="1.8" opacity="0.65" stroke-linecap="round"/>
      <line x1="16" y1="4" x2="16" y2="60" stroke="#a06012" stroke-width="1.4" opacity="0.75" stroke-linecap="round"/>
      <!-- Segment joint lines -->
      <path d="M4 20 Q12 24 20 20" stroke="${INK}" stroke-width="1.4" fill="none" opacity="0.6"/>
      <path d="M4 42 Q12 46 20 42" stroke="${INK}" stroke-width="1.4" fill="none" opacity="0.6"/>
    </svg>`;

    // 4) Open Hand Claw (reaching to grab hero)
    const handOpenSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48">
      <!-- Shadow -->
      <ellipse cx="24" cy="26" rx="16" ry="14" fill="#000" opacity="0.2"/>
      <!-- Palm -->
      <circle cx="24" cy="24" r="11" fill="#f1c39d" stroke="${INK}" stroke-width="2.2"/>
      <ellipse cx="24" cy="23" rx="6" ry="4" fill="#fcd7bc"/>
      <!-- 4 splayed fingers grabbing inward -->
      <path d="M16 16 L8 10 Q6 8 8 6 Q11 6 15 12 Z" fill="#f1c39d" stroke="${INK}" stroke-width="1.8"/>
      <path d="M22 13 L19 4 Q21 2 24 2 Q27 2 26 12 Z" fill="#f1c39d" stroke="${INK}" stroke-width="1.8"/>
      <path d="M28 14 L33 5 Q36 5 37 8 Q37 11 31 16 Z" fill="#f1c39d" stroke="${INK}" stroke-width="1.8"/>
      <path d="M32 22 L42 20 Q44 23 42 25 Q38 27 31 25 Z" fill="#f1c39d" stroke="${INK}" stroke-width="1.8"/>
      <!-- Finger pads -->
      <circle cx="8" cy="8" r="2.2" fill="#e89878"/>
      <circle cx="22" cy="4" r="2.2" fill="#e89878"/>
      <circle cx="35" cy="7" r="2.2" fill="#e89878"/>
      <circle cx="41" cy="23" r="2.2" fill="#e89878"/>
    </svg>`;

    // 5) Fist (clenched around hero)
    const handFistSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48">
      <!-- Shadow -->
      <ellipse cx="24" cy="26" rx="15" ry="13" fill="#000" opacity="0.25"/>
      <!-- Clenched fist -->
      <circle cx="24" cy="24" r="13" fill="#f1c39d" stroke="${INK}" stroke-width="2.4"/>
      <!-- Knuckles -->
      <path d="M14 18 Q24 14 34 18" stroke="${INK}" stroke-width="2.2" fill="none"/>
      <circle cx="16" cy="18" r="3.2" fill="#fcd7bc" stroke="${INK}" stroke-width="1.4"/>
      <circle cx="22" cy="16" r="3.4" fill="#fcd7bc" stroke="${INK}" stroke-width="1.4"/>
      <circle cx="28" cy="16" r="3.4" fill="#fcd7bc" stroke="${INK}" stroke-width="1.4"/>
      <circle cx="34" cy="19" r="3.0" fill="#fcd7bc" stroke="${INK}" stroke-width="1.4"/>
      <!-- Thumb curled over fingers -->
      <path d="M12 28 Q18 32 28 26 Q30 22 26 21 Q18 21 12 28 Z" fill="#e89878" stroke="${INK}" stroke-width="1.8"/>
    </svg>`;

    const r = (svg) => new Resvg(svg, { fitTo: { mode: 'original' } }).render().asPng();
    fs.writeFileSync(path.join(outDir, 'fries_guard_idle.png'), r(idleSvg));
    fs.writeFileSync(path.join(outDir, 'fries_guard_telegraph.png'), r(telegraphSvg));
    fs.writeFileSync(path.join(outDir, 'fries_arm.png'), r(armSvg));
    fs.writeFileSync(path.join(outDir, 'fries_hand_open.png'), r(handOpenSvg));
    fs.writeFileSync(path.join(outDir, 'fries_hand_fist.png'), r(handFistSvg));

    console.log('[Assets] Fries guard sprites rendered successfully.');
}

function main() {
    if (process.argv.includes('--jump')) { renderBurgerWrenchJump(); return; }
    renderBurgerWrench();
    renderBurgerWrenchJump();
    renderDoors();
    renderFriesGuardSprites();
    console.log('[Assets] All assets generated successfully!');
}

main();
