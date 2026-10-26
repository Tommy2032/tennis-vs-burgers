#!/usr/bin/env node
// tools/render_boat.js
// Dev-only: draws the fries-box fisher, the rod, the bow wave, the boat, the wake, the hook/line, the warning marker and the
// splash / sand puffs as SVG and rasterises them with resvg. Same ink colour and toon bands as
// render_sprites.js. Writes assets/boat/*.png, main/boat.atlas and new_sprites_preview.png.
//     cd tools && npm install && node render_boat.js   (run from the project root: node tools/render_boat.js)
'use strict';
const fs = require('fs');
const path = require('path');
const { Resvg } = require('@resvg/resvg-js');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'assets', 'boat');
fs.mkdirSync(OUT, { recursive: true });

const INK = '#1c1f2e';
const SW = 2.4;                       // ink line width, art px
const svg = (w, h, body) =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
const stroke = (w = SW) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

// ── Boat (bow points DOWN the screen: it sails down) ─────────────────────────
function boat(rot) {
    const hull = 'M48 188 C18 152 10 100 14 42 C15 22 28 12 48 12 C68 12 81 22 82 42 C86 100 78 152 48 188 Z';
    const inner = 'M48 172 C26 142 21 98 24 46 C25 30 34 22 48 22 C62 22 71 30 72 46 C75 98 70 142 48 172 Z';
    let planks = '';
    for (let y = 50; y < 170; y += 16) planks += `<path d="M${26 + (y > 120 ? (y - 120) * 0.35 : 0)} ${y} H${70 - (y > 120 ? (y - 120) * 0.35 : 0)}" stroke="#6e4220" stroke-width="1.4" opacity=".7"/>`;
    return svg(96, 192, `
    <g transform="rotate(${rot} 48 100)">
      <path d="${hull}" fill="#b5793e" ${stroke()}/>
      <path d="M48 188 C30 160 20 130 17 90 C14 60 20 30 40 16 C24 30 18 70 22 110 C26 150 38 172 48 188 Z" fill="#d9a064" opacity=".85"/>
      <path d="M48 188 C66 160 76 130 79 90 C82 60 76 30 56 16 C72 30 78 70 74 110 C70 150 58 172 48 188 Z" fill="#8a5528" opacity=".8"/>
      <path d="${inner}" fill="#7a4a24" ${stroke(2)}/>
      ${planks}
      <rect x="22" y="94" width="52" height="9" rx="3" fill="#c98f52" ${stroke(2)}/>
      <path d="M36 168 L48 184 L60 168 Z" fill="#c98f52" ${stroke(1.8)}/>
      <rect x="38" y="4" width="20" height="16" rx="4" fill="#4a4f5c" ${stroke()}/>
      <rect x="42" y="7" width="12" height="5" rx="2" fill="#8d94a6"/>
      <circle cx="48" cy="182" r="3" fill="#d8413a" ${stroke(1.6)}/>
    </g>`);
}

// ── Wake behind the stern (top of the boat), 3 frames ────────────────────────
function wake(f) {
    const o = [0, 6, 12][f];
    const blob = (x, y, rx, ry, op) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#f2fbff" opacity="${op}"/>`;
    return svg(96, 112, `
      <path d="M40 ${110 - o} C26 ${84 - o} 20 60 8 ${28 - o}" stroke="#e8f8ff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".75"/>
      <path d="M56 ${110 - o} C70 ${84 - o} 76 60 88 ${28 - o}" stroke="#e8f8ff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".75"/>
      ${blob(48, 100 - o, 14, 8, 0.9)}${blob(36, 76 - o * 0.6, 8, 5, 0.8)}${blob(60, 80 - o * 0.6, 9, 5, 0.8)}
      ${blob(26, 46 + o * 0.5, 6, 4, 0.55)}${blob(70, 50 + o * 0.5, 6, 4, 0.55)}${blob(48, 58 + o, 9, 5, 0.65)}`);
}

// ── French-fries box fisherman (top view with a little perspective; the carton face looks down the screen) ──
function fry(x, y, len, ang, tip) {
    // one golden stick seen from above/front: light top face, darker side, browned end
    const w = 7;
    return `<g transform="translate(${x} ${y}) rotate(${ang})">
      <rect x="${-w / 2}" y="${-len}" width="${w}" height="${len}" rx="1.6" fill="#e3a62c" ${stroke(1.6)}/>
      <rect x="${-w / 2 + 1}" y="${-len + 1}" width="${w * 0.5}" height="${len - 2}" rx="1.2" fill="#ffd96a"/>
      <rect x="${-w / 2 + 0.4}" y="${-len}" width="${w - 0.8}" height="${tip}" rx="1.6" fill="#b9741a" opacity=".85"/>
      <rect x="${w / 2 - 2}" y="${-len + 4}" width="1.6" height="${len - 8}" fill="#c98a22" opacity=".8"/>
    </g>`;
}
function fries(pose) {
    const t = { idle: [0, 0, 0, 1, 1], windup: [-6, 1, -12, 1.03, 0.97], cast: [5, -1, 9, 0.97, 1.03], reel: [2, 2, -3, 1.06, 0.94] }[pose];
    const eyeDy = pose === 'cast' ? 1.4 : 0;
    const sticks = [
        fry(30, 50, 34, -24, 8), fry(38, 50, 42, -12, 9), fry(47, 50, 30, -2, 7), fry(55, 50, 46, 7, 9),
        fry(63, 50, 36, 17, 8), fry(70, 50, 28, 26, 7), fry(43, 50, 36, -17, 8), fry(59, 50, 33, 12, 7),
    ].join('');
    const body = `
      <g transform="translate(${48 + t[0]} ${54 + t[1]}) rotate(${t[2]}) scale(${t[3]} ${t[4]}) translate(-48 -54)">
        <ellipse cx="52" cy="88" rx="36" ry="7" fill="#000" opacity=".2"/>
        ${sticks}
        <path d="M20 46 Q48 38 76 46 L82 86 Q48 92 14 86 Z" fill="#d8302a" ${stroke()}/>
        <path d="M76 46 L82 86 Q74 88 70 87 L68 45 Z" fill="#a82420" opacity=".85"/>
        <path d="M20 46 L14 86 Q22 88 26 87 L28 45 Z" fill="#b32a24" opacity=".8"/>
        <path d="M20 46 Q48 38 76 46" fill="none" stroke="#f26b5e" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M30 48 Q36 62 33 84" fill="none" stroke="#ff9a8c" stroke-width="2.6" opacity=".7" stroke-linecap="round"/>
        <path d="M24 80 Q48 85 72 80" fill="none" stroke="#8e1d19" stroke-width="1.6" opacity=".6"/>
        <path d="M47 46 L49 86" stroke="#9a2420" stroke-width="1.2" opacity=".5"/>
        <path d="M18 74 Q48 80 78 74 L79 82 Q48 88 17 82 Z" fill="#ffcf3a" opacity=".92"/>
        <ellipse cx="38" cy="62" rx="6" ry="7" fill="#fff" ${stroke(1.5)}/>
        <ellipse cx="58" cy="62" rx="6" ry="7" fill="#fff" ${stroke(1.5)}/>
        <circle cx="40" cy="${64 + eyeDy}" r="2.9" fill="${INK}"/><circle cx="60" cy="${64 + eyeDy}" r="2.9" fill="${INK}"/>
        <path d="M30 53 L43 58" ${stroke(2.2)} fill="none"/><path d="M66 53 L53 58" ${stroke(2.2)} fill="none"/>
        <path d="M40 72 Q48 77 58 71" ${stroke(1.9)} fill="none"/>
      </g>`;
    const hands = { idle: [[78, 66]], windup: [[78, 58]], cast: [[80, 62]], reel: [[78, 64]] }[pose]
        .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.5" fill="#f1c39d" ${stroke(1.6)}/>`).join('');
    return svg(96, 96, body + hands);
}

// ── Fishing rod, pointing right from its base at the canvas centre (80, 32). 3 bend frames ──
const ROD_TIP = [[70, 0], [67, 10], [60, 24]];   // tip offset from the base, art px, y down (mirrored in balance.lua)
function rod(bend) {
    const [tx, ty] = ROD_TIP[bend];
    const P0 = [80, 32], P2 = [80 + tx, 32 + ty], P1 = [80 + tx * 0.55, 32 + ty * 0.15];
    const pts = [];
    for (let i = 0; i <= 12; i++) {
        const t = i / 12, u = 1 - t;
        pts.push([u * u * P0[0] + 2 * u * t * P1[0] + t * t * P2[0], u * u * P0[1] + 2 * u * t * P1[1] + t * t * P2[1]]);
    }
    let ink = '', col = '';
    for (let i = 0; i < 12; i++) {
        const w = 5.6 - 3.4 * (i / 12);
        const seg = `M${pts[i][0]} ${pts[i][1]} L${pts[i + 1][0]} ${pts[i + 1][1]}`;
        ink += `<path d="${seg}" stroke="${INK}" stroke-width="${w + 2}" stroke-linecap="round"/>`;
        col += `<path d="${seg}" stroke="${i < 3 ? '#3a2a22' : '#9a6a32'}" stroke-width="${w}" stroke-linecap="round"/>`;
    }
    const guides = [4, 7, 10].map(i => `<circle cx="${pts[i][0]}" cy="${pts[i][1] + 2.4}" r="1.9" fill="none" stroke="#d6dde8" stroke-width="1.2"/>`).join('');
    const ry = pts[2][1] + 5.4;
    const reel = `<circle cx="94" cy="${ry}" r="5.2" fill="#c9d1dc" ${stroke(1.6)}/><circle cx="94" cy="${ry}" r="2" fill="#6b7384"/>
                  <path d="M89 ${ry + 3.6} L84 ${ry + 7.6}" ${stroke(1.8)}/>`;
    return svg(160, 64, ink + col + guides + reel);
}

// ── Bow wave: foam V spreading back (up the screen) from the nose, 3 frames ──
function bow(f) {
    const o = [0, 5, 10][f];
    const blob = (x, y, rx, ry, op) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#f2fbff" opacity="${op}"/>`;
    return svg(112, 80, `
      <path d="M56 ${72 - o * 0.3} C42 ${56 - o} 26 ${42 - o} 8 ${16 + o * 0.5}" stroke="#e8f8ff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".8"/>
      <path d="M56 ${72 - o * 0.3} C70 ${56 - o} 86 ${42 - o} 104 ${16 + o * 0.5}" stroke="#e8f8ff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".8"/>
      ${blob(56, 70, 13, 8, 0.95)}${blob(36, 52 - o * 0.7, 7, 4, 0.7)}${blob(76, 52 - o * 0.7, 7, 4, 0.7)}${blob(20, 30 + o * 0.5, 5, 3, 0.5)}${blob(92, 30 + o * 0.5, 5, 3, 0.5)}`);
}

// ── Hook, line, warning marker ───────────────────────────────────────────────
const hook = () => svg(32, 32, `
  <circle cx="16" cy="5" r="3.2" fill="none" ${stroke(2)}/>
  <path d="M16 8 V19 C16 28 5 28 5 20" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
  <path d="M16 8 V19 C16 28 5 28 5 20" fill="none" stroke="#d6dde8" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M5 20 L2 15 L8 16 Z" fill="#d6dde8" ${stroke(1.4)}/>
  <path d="M14 14 q-8 2 -9 9 q7 -2 9 -9 Z" fill="#d8413a" ${stroke(1.2)}/>`);
const line = () => svg(4, 64, `<rect x="0" y="0" width="4" height="64" fill="${INK}" opacity=".85"/><rect x="1" y="0" width="2" height="64" fill="#f6f0cc"/>`);
const ring = () => svg(128, 128, `
  <circle cx="64" cy="64" r="56" fill="#ff3b30" opacity=".16"/>
  <circle cx="64" cy="64" r="56" fill="none" stroke="${INK}" stroke-width="9" opacity=".55"/>
  <circle cx="64" cy="64" r="56" fill="none" stroke="#ff5a4a" stroke-width="5.5" stroke-dasharray="16 9" stroke-linecap="round"/>`);
const excl = () => svg(64, 64, `
  <circle cx="32" cy="32" r="26" fill="#ffd23c" ${stroke(3)}/>
  <path d="M10 22 A26 26 0 0 1 36 6 A22 22 0 0 0 14 30 Z" fill="#fff3a8" opacity=".8"/>
  <rect x="28" y="14" width="8" height="21" rx="4" fill="${INK}"/><circle cx="32" cy="44" r="4.6" fill="${INK}"/>`);

// ── Impact effects ───────────────────────────────────────────────────────────
function splash(f) {
    const r = [8, 18, 28, 34][f], op = [0.95, 0.9, 0.7, 0.35][f];
    let drops = '';
    for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + f * 0.2, d = r * (0.6 + (i % 2) * 0.4);
        drops += `<circle cx="${48 + Math.cos(a) * d}" cy="${48 + Math.sin(a) * d}" r="${Math.max(1.5, 5 - f)}" fill="#e8f8ff" opacity="${op}"/>`;
    }
    return svg(96, 96, `<circle cx="48" cy="48" r="${r}" fill="none" stroke="#e8f8ff" stroke-width="${5 - f}" opacity="${op}"/>
      <circle cx="48" cy="48" r="${r * 0.55}" fill="none" stroke="#9fd8f0" stroke-width="3" opacity="${op * 0.8}"/>${drops}`);
}
function sand(f) {
    const r = [10, 20, 28, 34][f], op = [0.95, 0.85, 0.6, 0.3][f];
    let puffs = '';
    for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2 + 0.4, d = r * 0.8;
        puffs += `<circle cx="${48 + Math.cos(a) * d}" cy="${48 + Math.sin(a) * d}" r="${6 + f * 2.5}" fill="${i % 2 ? '#e8d3a0' : '#d9bf86'}" opacity="${op}"/>`;
    }
    return svg(96, 96, `${puffs}<circle cx="48" cy="48" r="${r * 0.6}" fill="#f2e2b8" opacity="${op}"/>`);
}

// ── Output ───────────────────────────────────────────────────────────────────
const frames = {};   // name -> { svg, w, h }
const add = (name, s, w, h) => { frames[name] = { svg: s, w, h }; };
add('boat_0', boat(-1.6), 96, 192); add('boat_1', boat(1.6), 96, 192);
for (let i = 0; i < 3; i++) add(`wake_${i}`, wake(i), 96, 112);
for (const p of ['idle', 'windup', 'cast', 'reel']) add(`fries_${p}`, fries(p), 96, 96);
for (let i = 0; i < 3; i++) add(`rod_${i}`, rod(i), 160, 64);
for (let i = 0; i < 3; i++) add(`bow_${i}`, bow(i), 112, 80);
add('hook', hook(), 32, 32); add('line', line(), 4, 64);
add('warn_ring', ring(), 128, 128); add('warn_excl', excl(), 64, 64);
for (let i = 0; i < 4; i++) add(`splash_${i}`, splash(i), 96, 96);
for (let i = 0; i < 4; i++) add(`sand_${i}`, sand(i), 96, 96);

const png = {};
for (const [name, fr] of Object.entries(frames)) {
    const buf = new Resvg(fr.svg).render().asPng();
    png[name] = buf;
    fs.writeFileSync(path.join(OUT, name + '.png'), buf);
}

// Atlas: one flipbook per group (single-frame groups are one-image animations)
const anim = (id, names, fps, playback) => `animations {
  id: "${id}"
${names.map(n => `  images {\n    image: "/assets/boat/${n}.png"\n  }`).join('\n')}
  playback: ${playback}
  fps: ${fps}
  flip_horizontal: 0
  flip_vertical: 0
}
`;
let atlas = '';
atlas += anim('boat_sail', ['boat_0', 'boat_1'], 3, 'PLAYBACK_LOOP_FORWARD');
atlas += anim('boat_wake', ['wake_0', 'wake_1', 'wake_2'], 8, 'PLAYBACK_LOOP_FORWARD');
for (const p of ['idle', 'windup', 'cast', 'reel']) atlas += anim(`fries_${p}`, [`fries_${p}`], 1, 'PLAYBACK_NONE');
for (let i = 0; i < 3; i++) atlas += anim(`rod_${i}`, [`rod_${i}`], 1, 'PLAYBACK_NONE');
atlas += anim('boat_bow', [0, 1, 2].map(i => `bow_${i}`), 10, 'PLAYBACK_LOOP_FORWARD');
atlas += anim('hook', ['hook'], 1, 'PLAYBACK_NONE');
atlas += anim('line', ['line'], 1, 'PLAYBACK_NONE');
atlas += anim('warn_ring', ['warn_ring'], 1, 'PLAYBACK_NONE');
atlas += anim('warn_excl', ['warn_excl'], 1, 'PLAYBACK_NONE');
atlas += anim('splash', [0, 1, 2, 3].map(i => `splash_${i}`), 14, 'PLAYBACK_ONCE_FORWARD');
atlas += anim('sand', [0, 1, 2, 3].map(i => `sand_${i}`), 14, 'PLAYBACK_ONCE_FORWARD');
atlas += 'margin: 0\nextrude_borders: 2\ninner_padding: 0\n';
fs.writeFileSync(path.join(ROOT, 'main', 'boat.atlas'), atlas);

// ── One preview sheet: x1 row of everything, x4 rows of the key frames, sea | beach background ──
const W = 2200;
const bg = (w, h) => `<defs><linearGradient id="s" x1="0" x2="1"><stop offset="0" stop-color="#3b8fc4"/><stop offset=".55" stop-color="#5fb4d8"/><stop offset=".56" stop-color="#e8d3a0"/><stop offset="1" stop-color="#e2c88c"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#s)"/>`;
let y = 16, x = 16, rowH = 0, body = '';
const label = (t, ly) => `<text x="16" y="${ly}" font-family="Arial" font-size="18" fill="#10223a" font-weight="bold">${t}</text>`;
function place(name, k) {
    const fr = frames[name], w = fr.w * k, h = fr.h * k;
    if (x + w > W - 16) { x = 16; y += rowH + 12; rowH = 0; }
    body += `<image x="${x}" y="${y}" width="${w}" height="${h}" href="data:image/png;base64,${png[name].toString('base64')}" image-rendering="${k > 1 ? 'pixelated' : 'auto'}"/>`;
    x += w + 12; rowH = Math.max(rowH, h);
}
body += label('x1 (art px)', 24); y = 34;
for (const n of Object.keys(frames)) place(n, 1);
y += rowH + 28; x = 16; rowH = 0; body += label('x4', y - 6);
for (const n of ['fries_idle', 'fries_windup', 'fries_cast', 'fries_reel', 'rod_2', 'hook', 'warn_excl', 'splash_1', 'sand_1']) place(n, 4);
const H = y + rowH + 16;
const sheet = new Resvg(svg(W, H, bg(W, H) + body)).render().asPng();
fs.writeFileSync(path.join(ROOT, 'new_sprites_preview.png'), sheet);
console.log('boat sprites:', Object.keys(frames).length, 'preview', W + 'x' + H);
