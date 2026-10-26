#!/usr/bin/env node
// tools/render_forest.js
// Dev-only: draws the forest at the right edge of the road for the end of Level 1 (main/level1/l1_ending.lua) as ONE SVG
// pass per sprite through resvg: a vertically tiling strip of dark firs seen from above + 3 single firs for the foreground
// (the hero runs "under" them). Ink and light as render_level1_finale.js (cold light from the top-left).
// Writes assets/level1/forest/*.png and main/level1/l1_forest.atlas.
//
//     node tools/render_forest.js        (from the project root; needs `cd tools && npm install` once)
'use strict';
const fs = require('fs');
const path = require('path');
const { Resvg } = require('@resvg/resvg-js');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'assets', 'level1', 'forest');
fs.mkdirSync(OUT, { recursive: true });

const INK = '#1c1f2e';
const G = { deep: '#10291f', dark: '#17382a', base: '#21503a', mid: '#2e6a45', hi: '#4a8c55' };

let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const f1 = v => Math.round(v * 10) / 10;

// one top-down fir: a pointed star (needles) in three shades, light from the top-left, a trunk dot in the middle
function fir(cx, cy, r, spikes) {
    const star = (rr, ox, oy, k) => {
        const pts = [];
        const n = spikes * 2, rot = rnd() * Math.PI;
        for (let i = 0; i < n; i++) {
            const a = rot + i * Math.PI / spikes;
            const rad = (i % 2 === 0 ? rr : rr * k) * (0.92 + rnd() * 0.16);
            pts.push(`${f1(cx + ox + Math.cos(a) * rad)},${f1(cy + oy + Math.sin(a) * rad)}`);
        }
        return pts.join(' ');
    };
    return `<ellipse cx="${f1(cx + r * 0.16)}" cy="${f1(cy + r * 0.22)}" rx="${f1(r * 1.02)}" ry="${f1(r * 0.9)}" fill="#05100b" opacity="0.38"/>` +
        `<polygon points="${star(r, 0, 0, 0.58)}" fill="${G.dark}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>` +
        `<polygon points="${star(r * 0.78, -r * 0.05, -r * 0.05, 0.6)}" fill="${G.base}"/>` +
        `<polygon points="${star(r * 0.5, -r * 0.1, -r * 0.1, 0.6)}" fill="${G.mid}"/>` +
        `<circle cx="${f1(cx - r * 0.12)}" cy="${f1(cy - r * 0.12)}" r="${f1(r * 0.12)}" fill="${G.hi}"/>`;
}
const doc = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
const save = (name, svg) => {
    const r = new Resvg(svg, { fitTo: { mode: 'original' }, font: { loadSystemFonts: false } }).render();
    fs.writeFileSync(path.join(OUT, name + '.png'), r.asPng());
};

// 1) edge strip 192x512, tiles vertically: a solid dark floor on the right, ragged crowns on the left; every crown that
//    crosses the top / bottom is drawn again one tile away so the seam is invisible
const W = 192, H = 512;
let body = `<rect x="84" y="0" width="${W - 84}" height="${H}" fill="${G.deep}"/>`;
const crowns = [];
for (let row = 0; row < 12; row++) {
    const y = (row + 0.5) * H / 12 + (rnd() - 0.5) * 14;
    crowns.push({ x: 40 + rnd() * 26, y, r: 30 + rnd() * 12 });        // the edge row
    if (row % 2 === 0) crowns.push({ x: 100 + rnd() * 40, y: y + 20, r: 34 + rnd() * 12 });
}
crowns.sort((a, b) => a.x - b.x);                                       // outer ones first, inner ones over them
for (const c of crowns) {
    const sp = 7 + Math.floor(rnd() * 3);
    for (const dy of [-H, 0, H]) {
        if (c.y + dy + c.r < 0 || c.y + dy - c.r > H) continue;
        body += fir(c.x, c.y + dy, c.r, sp);
    }
}
save('l1_forest_edge', doc(W, H, body));

// 2) three foreground firs, 144x144
const names = [];
[[60, 8], [54, 7], [64, 9]].forEach(([r, sp], i) => {
    seed = 100 + i * 31;
    save('l1_fir_' + 'abc'[i], doc(144, 144, fir(72, 72, r, sp)));
    names.push('l1_fir_' + 'abc'[i]);
});

const all = ['l1_forest_edge', ...names];
fs.writeFileSync(path.join(ROOT, 'main', 'level1', 'l1_forest.atlas'),
    all.map(n => `images {\n  image: "/assets/level1/forest/${n}.png"\n}\n`).join('') + 'margin: 0\nextrude_borders: 2\ninner_padding: 0\n');
console.log('forest: ' + all.join(', '));
