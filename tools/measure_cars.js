'use strict';
const fs = require('fs');
const path = require('path');
const { Resvg } = require('@resvg/resvg-js');

const ROOT = path.resolve(__dirname, '..');
const images = [
    'sedan_damaged.png',
    'ignis_brown_damaged.png',
    'hatchback_normal.png',
    'lancer_normal.png',
    'gazelle_oncoming.png',
    'sedan_normal.png'
];

for (const img of images) {
    const p = path.join(ROOT, 'assets', img);
    const b64 = 'data:image/png;base64,' + fs.readFileSync(p).toString('base64');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="200"><image width="96" height="200" href="${b64}"/></svg>`;
    const r = new Resvg(svg).render();
    const px = r.pixels;
    let minX = 96, maxX = 0, minY = 200, maxY = 0;
    for (let y = 0; y < 200; y++) {
        for (let x = 0; x < 96; x++) {
            const a = px[(y * 96 + x) * 4 + 3];
            if (a > 10) {
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
                if (y < minY) minY = y;
                if (y > maxY) maxY = y;
            }
        }
    }
    const opaqueW = maxX - minX + 1;
    const opaqueH = maxY - minY + 1;
    console.log(img, `bbox: x=[${minX}, ${maxX}] y=[${minY}, ${maxY}] opaque: ${opaqueW} x ${opaqueH}`);
}
