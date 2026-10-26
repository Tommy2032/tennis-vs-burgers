#!/usr/bin/env node
// tools/render_icon.js
// Dev-only: renders the app icon (a burger monster chomping a tennis racket) in the game's toon style:
// burger/racket palette from render_sprites.js, dark ink outline, cool cel shadow, soft highlight.
// Writes assets/app_icons/icon_<size>.png for every size game.project uses (+ 512 for Google Play)
// and tools/preview_icon.png (big icon + small sizes side by side).
// Run:  cd tools && node render_icon.js
'use strict';
const fs = require('fs');
const path = require('path');
const { Resvg } = require('@resvg/resvg-js');

const ROOT = path.resolve(__dirname, '..');
const SIZES = [36, 48, 57, 72, 76, 96, 114, 120, 144, 152, 167, 180, 192, 512, 1024];

// ═══ PALETTE (same as render_sprites.js / render_chomp.js) ═════════════════════
const INK = '#1c1f2e';
const LW = 14;                       // ink width at 1024 px
const SHADOW_TINT = [46, 34, 86];
const C = {
    bun: '#e8952e', bottomBun: '#e19a42', seed: '#fbf0d2', lettuce: '#4fb33c', cheese: '#ffc632',
    patty: '#6e3b1f', bump: '#4e2711', maw: '#5c1717', throat: '#250810', palate: '#7a2430', crumb: '#f4d193',
    tongue: '#e46a78', groove: '#b8455a', tooth: '#fbf4e2', ketchup: '#d8332a', mustard: '#f2b417',
    frame: '#d8413a', strings: '#f4f0cf', stringLine: '#cfc79a', grip: '#2a2a2e', ball: '#d9ea3a',
    bgIn: '#5fd3c2', bgOut: '#1b7f93',
};
// ═══════════════════════════════════════════════════════════════════════════════

const hex = (h) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const toHex = (c) => '#' + c.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => toHex(hex(a).map((v, i) => v + ((typeof b === 'string' ? hex(b) : b)[i] - v) * t));
const shade = (c) => mix(c, SHADOW_TINT, 0.36);
const light = (c) => mix(c, '#ffffff', 0.38);
const f = (n) => (+n.toFixed(1)).toString();
const P = (pts, close = true) => 'M' + pts.map(p => f(p[0]) + ' ' + f(p[1])).join(' L') + (close ? ' Z' : '');
const ink = (w = LW) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

let uid = 0;
// Cel-shaded shape: base fill, a shadow crescent on the side away from the top-left light, ink outline.
function cel(d, base, o = {}) {
    const id = 'c' + (uid++), off = o.off ?? 26, w = o.lw ?? LW;
    let s = `<clipPath id="${id}"><path d="${d}"/></clipPath>`;
    s += `<path d="${d}" fill="${o.noShadow ? base : shade(base)}"/>`;
    if (!o.noShadow) s += `<g clip-path="url(#${id})"><path d="${d}" fill="${base}" transform="translate(${-off} ${-off * (o.offY ?? 1)})"/>${o.inner || ''}</g>`;
    else if (o.inner) s += `<g clip-path="url(#${id})">${o.inner}</g>`;
    if (w) s += `<path d="${d}" fill="none" ${ink(w)}/>`;
    return s;
}
const gloss = (cx, cy, rx, ry, rot, op = 0.45) => `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" transform="rotate(${rot} ${f(cx)} ${f(cy)})" fill="#ffffff" opacity="${op}"/>`;

function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

// ═══ PIECES ════════════════════════════════════════════════════════════════════
function background() {
    let s = `<defs><radialGradient id="bg" cx="0.5" cy="0.45" r="0.75"><stop offset="0" stop-color="${C.bgIn}"/><stop offset="1" stop-color="${C.bgOut}"/></radialGradient></defs>`;
    s += `<rect width="1024" height="1024" fill="url(#bg)"/>`;
    // sunburst rays
    const cx = 512, cy = 520, R = 900, N = 18;
    for (let i = 0; i < N; i++) {
        const a0 = (i / N) * Math.PI * 2, a1 = a0 + Math.PI / N;
        s += `<path d="${P([[cx, cy], [cx + Math.cos(a0) * R, cy + Math.sin(a0) * R], [cx + Math.cos(a1) * R, cy + Math.sin(a1) * R]])}" fill="#ffffff" opacity="0.07"/>`;
    }
    s += `<ellipse cx="512" cy="866" rx="350" ry="52" fill="${INK}" opacity="0.28"/>`;
    return s;
}

function bottomHalf() {
    let s = '';
    // bottom bun
    s += cel('M170 700 Q168 660 220 655 L804 655 Q856 660 854 700 C850 800 720 852 512 852 C304 852 174 800 170 700 Z', C.bottomBun,
        { inner: gloss(330, 730, 110, 26, -6, 0.35) });
    // patty: lumpy band
    {
        const top = [], bot = [], r = rng(5);
        for (let i = 0; i <= 24; i++) {
            const x = 158 + (708 * i) / 24;
            top.push([x, 628 + (r() - 0.5) * 8]);
            bot.push([x, 722 + Math.sin(i * 1.3) * 6 + (r() - 0.5) * 6 - 14 * Math.pow(Math.abs(i - 12) / 12, 4)]);
        }
        const d = P([...top, [876, 676], ...bot.reverse(), [148, 676]]);
        let bumps = '';
        const rb = rng(9);
        for (let i = 0; i < 14; i++) bumps += `<ellipse cx="${f(190 + i * 49 + rb() * 10)}" cy="${f(700 + rb() * 14)}" rx="13" ry="7" fill="${C.bump}" opacity="0.8"/>`;
        s += cel(d, C.patty, { off: 16, inner: bumps });
    }
    // cheese drips
    for (const [x, w, h] of [[250, 70, 92], [430, 60, 70], [600, 80, 100], [770, 60, 76]]) {
        const d = `M${x - w} 650 L${x + w} 650 L${x + w * 0.35} ${650 + h * 0.7} Q${x + w * 0.1} ${650 + h} ${x - w * 0.15} ${650 + h * 0.85} Z`;
        s += cel(d, C.cheese, { off: 10, lw: LW * 0.85 });
    }
    return s;
}

function mouth() {
    let s = '';
    // dark cavity, throat, fat tongue
    const cav = 'M180 520 C180 420 330 390 512 390 C694 390 844 420 844 520 C844 600 720 650 512 650 C304 650 180 600 180 520 Z';
    s += cel(cav, C.maw, { noShadow: true, inner: `<ellipse cx="512" cy="500" rx="240" ry="62" fill="${C.throat}"/>` });
    const tongue = 'M260 610 C250 545 360 520 450 530 C560 540 610 575 600 615 C590 650 290 655 260 610 Z';
    s += cel(tongue, C.tongue, { off: 14, lw: LW * 0.85,
        inner: `<path d="M300 575 Q420 560 560 590" fill="none" stroke="${C.groove}" stroke-width="7" stroke-linecap="round"/>` + gloss(360, 560, 50, 16, -8, 0.5) });
    return s;
}

function lettuceLip() {
    // wavy frill: flat top edge (the lip inside the mouth), frilly lower edge over the patty
    const top = [], bot = [];
    for (let i = 0; i <= 60; i++) {
        const u = i / 60, x = 140 + 744 * u, arc = Math.sin(u * Math.PI);
        top.push([x, 628 - 18 * arc + 6 * Math.sin(i * 1.7)]);
        bot.push([x, 668 + 18 * arc + 14 * Math.sin(i * 1.05) + 5 * Math.sin(i * 2.3)]);
    }
    return cel(P([...top, ...bot.reverse()]), C.lettuce, { off: 12,
        inner: `<path d="${P(top.map(p => [p[0], p[1] + 12]), false)}" fill="none" stroke="${light(C.lettuce)}" stroke-width="6" opacity="0.7"/>` });
}

// teeth along an arc: y(x) gives the gum line, dir = -1 points up, +1 points down
function teeth(x0, x1, n, yAt, dir, lenMin, lenMax, seed) {
    const r = rng(seed);
    let s = '';
    for (let i = 0; i < n; i++) {
        const cx = x0 + (x1 - x0) * (i + 0.5) / n + (r() - 0.5) * 8;
        const w = ((x1 - x0) / n) * 0.47, len = lenMin + r() * (lenMax - lenMin), y = yAt(cx);
        const lean = (cx - 512) * 0.04;
        const d = `M${f(cx - w)} ${f(y)} L${f(cx + w)} ${f(y)} Q${f(cx + w * 0.7 + lean)} ${f(y + dir * len * 0.6)} ${f(cx + lean)} ${f(y + dir * len)} Q${f(cx - w * 0.7 + lean)} ${f(y + dir * len * 0.6)} ${f(cx - w)} ${f(y)} Z`;
        s += cel(d, C.tooth, { off: 9, lw: LW * 0.75 });
    }
    return s;
}

// Racket in local coords (x along the shaft, head centred at 0,0), placed by a transform.
function racket(cx, cy, deg) {
    const RX = 178, RY = 132;
    let s = `<g transform="translate(${cx} ${cy}) rotate(${deg})">`;
    // shaft + grip
    s += cel(`M240 -16 L470 -22 Q492 0 470 22 L240 16 Z`, C.grip, { off: 8 });
    for (let x = 320; x <= 450; x += 26) s += `<path d="M${x} -20 L${x + 14} 20" stroke="#4a4a52" stroke-width="5" stroke-linecap="round"/>`;
    s += cel(`M462 -26 Q500 -24 500 0 Q500 24 462 26 Z`, C.grip, { off: 6, lw: LW * 0.8 });
    // throat
    const th = `M${RX - 34} -70 L270 -14 L270 14 L${RX - 34} 70`;
    s += `<path d="${th}" fill="none" stroke="${INK}" stroke-width="${30 + LW}" stroke-linejoin="round"/>`;
    s += `<path d="${th}" fill="none" stroke="${C.frame}" stroke-width="30" stroke-linejoin="round"/>`;
    // strings
    let g = '';
    for (let x = -RX; x <= RX; x += 28) g += `<line x1="${x}" y1="${-RY}" x2="${x}" y2="${RY}" stroke="${C.stringLine}" stroke-width="5"/>`;
    for (let y = -RY; y <= RY; y += 28) g += `<line x1="${-RX}" y1="${y}" x2="${RX}" y2="${y}" stroke="${C.stringLine}" stroke-width="5"/>`;
    s += `<clipPath id="strings"><ellipse rx="${RX - 6}" ry="${RY - 6}"/></clipPath>`;
    s += `<ellipse rx="${RX}" ry="${RY}" fill="${C.strings}" opacity="0.92"/><g clip-path="url(#strings)">${g}</g>`;
    // frame ring: ink, red, highlight, then a bite notch on the top edge
    s += `<ellipse rx="${RX}" ry="${RY}" fill="none" stroke="${INK}" stroke-width="${36 + LW}"/>`;
    s += `<ellipse rx="${RX}" ry="${RY}" fill="none" stroke="${C.frame}" stroke-width="36"/>`;
    s += `<path d="M${-RX + 20} 60 A${RX} ${RY} 0 0 0 ${RX - 20} 60" fill="none" stroke="${shade(C.frame)}" stroke-width="14" stroke-linecap="round" transform="translate(4 8)"/>`;
    s += `<path d="M${-RX * 0.62} ${-RY * 0.82} A${RX} ${RY} 0 0 1 ${RX * 0.35} ${-RY * 0.93}" fill="none" stroke="${light(C.frame)}" stroke-width="9" stroke-linecap="round"/>`;
    s += '</g>';
    return s;
}

function topBun() {
    const g = [];
    // underside: crumb lip and dark palate (the open upper jaw)
    g.push(cel('M188 470 Q512 548 836 470 Q840 500 800 512 Q512 572 224 512 Q184 500 188 470 Z', C.crumb, { off: 0, noShadow: true, lw: LW }));
    g.push(`<path d="M250 494 Q512 548 774 494" fill="none" stroke="${C.palate}" stroke-width="16" stroke-linecap="round"/>`);
    // dome
    const dome = 'M176 468 C160 250 330 150 512 150 C694 150 864 250 848 468 Q840 496 800 494 Q512 530 224 494 Q184 496 176 468 Z';
    let seeds = '';
    const r = rng(7);
    for (let i = 0; i < 26; i++) {
        const x = 230 + r() * 560, y = 190 + r() * 240;
        const nx = (x - 512) / 330, ny = (y - 340) / 190;
        if (nx * nx + ny * ny > 0.9) continue;
        if (Math.hypot(x - 410, y - 330) < 100 || Math.hypot(x - 620, y - 330) < 100) continue;   // keep the eyes clear
        seeds += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="15" ry="8" transform="rotate(${Math.round(r() * 180)} ${f(x)} ${f(y)})" fill="${C.seed}" stroke="${INK}" stroke-width="4"/>`;
    }
    g.push(cel(dome, C.bun, { off: 40, inner: gloss(330, 250, 120, 50, -28, 0.42) + gloss(250, 330, 32, 18, -50, 0.55) + seeds }));
    // hungry angry eyes looking at the racket
    for (const [ex, ey, side] of [[410, 330, -1], [620, 330, 1]]) {
        g.push(`<ellipse cx="${ex}" cy="${ey}" rx="58" ry="64" fill="#ffffff" ${ink()}/>`);
        g.push(`<ellipse cx="${ex + 16}" cy="${ey + 22}" rx="27" ry="31" fill="${INK}"/>`);
        g.push(`<circle cx="${ex + 6}" cy="${ey + 10}" r="9" fill="#ffffff"/>`);
        // brow: slants down toward the middle; also clips the top of the eye (squint)
        const bx0 = ex - side * 74, bx1 = ex + side * 70;
        g.push(`<path d="M${bx0} ${ey - 78} L${bx1} ${ey - 30} L${bx1} ${ey - 110} L${bx0} ${ey - 120} Z" fill="${C.bun}"/>`);
        g.push(`<path d="M${bx0} ${ey - 72} L${bx1} ${ey - 30}" stroke="${INK}" stroke-width="26" stroke-linecap="round"/>`);
    }
    return `<g transform="translate(0 -44) rotate(-4 512 480)">${g.join('')}</g>`;
}

function fx() {
    let s = '';
    // tennis ball flying in, top-right
    const bx = 860, by = 170, br = 64;
    s += `<g transform="rotate(-20 ${bx} ${by})">` + cel(`M${bx - br} ${by} A${br} ${br} 0 1 0 ${bx + br} ${by} A${br} ${br} 0 1 0 ${bx - br} ${by} Z`, C.ball, { off: 14,
        inner: `<path d="M${bx - 44} ${by - 46} Q${bx} ${by} ${bx - 44} ${by + 46} M${bx + 44} ${by - 46} Q${bx} ${by} ${bx + 44} ${by + 46}" fill="none" stroke="#ffffff" stroke-width="9" stroke-linecap="round"/>` + gloss(bx - 22, by - 26, 18, 10, -30, 0.6) }) + '</g>';
    for (const [x0, y0, x1, y1] of [[748, 120, 690, 88], [770, 200, 700, 196], [760, 270, 712, 300]]) {
        s += `<path d="M${x0} ${y0} L${x1} ${y1}" stroke="${INK}" stroke-width="${16 + LW * 0.6}" stroke-linecap="round"/><path d="M${x0} ${y0} L${x1} ${y1}" stroke="#ffffff" stroke-width="16" stroke-linecap="round"/>`;
    }
    // ketchup / mustard strings at the mouth corners
    for (const [x, col] of [[236, C.ketchup], [792, C.mustard]]) {
        const d = `M${x} 478 Q${x + (x < 512 ? -16 : 16)} 560 ${x + (x < 512 ? 6 : -6)} 615`;
        s += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${14 + LW * 0.7}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="14" stroke-linecap="round"/>`;
    }
    // red frame chips and crumbs flying off the bite
    for (const [x, y, sz, rot, col] of [[150, 420, 26, 20, C.frame], [118, 520, 18, -30, C.frame], [190, 360, 14, 60, C.crumb], [905, 430, 20, -20, C.frame], [930, 520, 14, 40, C.crumb]]) {
        s += `<path d="${P([[x - sz, y - sz * 0.4], [x + sz * 0.3, y - sz * 0.7], [x + sz, y + sz * 0.2], [x - sz * 0.2, y + sz * 0.7]])}" fill="${col}" ${ink(LW * 0.6)} transform="rotate(${rot} ${x} ${y})"/>`;
    }
    return s;
}

function iconSvg() {
    uid = 0;
    const upperGum = (x) => 468 + 30 * Math.sqrt(Math.max(0, 1 - ((x - 512) / 330) ** 2)) - 14;
    const lowerGum = (x) => 626 - 24 * Math.sqrt(Math.max(0, 1 - ((x - 512) / 340) ** 2));
    const body = [
        background(),
        bottomHalf(),
        mouth(),
        lettuceLip(),
        teeth(220, 804, 8, lowerGum, -1, 44, 62, 31),
        racket(560, 560, 38),
        topBun(),
        teeth(232, 792, 8, upperGum, 1, 58, 80, 53),
        fx(),
    ].join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">${body}</svg>`;
}

// ═══ OUTPUT ═════════════════════════════════════════════════════════════════════
function main() {
    const svg = iconSvg();
    const outDir = path.join(ROOT, 'assets/app_icons');
    fs.mkdirSync(outDir, { recursive: true });
    const pngs = {};
    for (const n of SIZES) {
        pngs[n] = new Resvg(svg, { fitTo: { mode: 'width', value: n } }).render().asPng();
        fs.writeFileSync(path.join(outDir, `icon_${n}.png`), pngs[n]);
    }
    // preview: 512 icon + a row of small sizes at 1:1 and the round-mask look
    const small = [192, 144, 96, 72, 48, 36];
    let x = 540, row = '';
    for (const n of small) {
        const b64 = pngs[n].toString('base64');
        row += `<image x="${x}" y="20" width="${n}" height="${n}" href="data:image/png;base64,${b64}"/>`;
        row += `<clipPath id="m${n}"><circle cx="${x + n / 2}" cy="${260 + n / 2}" r="${n / 2}"/></clipPath><image x="${x}" y="260" width="${n}" height="${n}" href="data:image/png;base64,${b64}" clip-path="url(#m${n})"/>`;
        x += n + 16;
    }
    const W = x + 4, H = 532;
    const prev = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#30364a"/><image x="10" y="10" width="512" height="512" href="data:image/png;base64,${pngs[512].toString('base64')}"/>${row}</svg>`;
    fs.writeFileSync(path.join(__dirname, 'preview_icon.png'), new Resvg(prev).render().asPng());
    console.log(`icon: ${SIZES.length} sizes -> ${path.relative(ROOT, outDir)}, preview -> tools/preview_icon.png`);
}

main();
