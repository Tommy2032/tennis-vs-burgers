#!/usr/bin/env node
// tools/render_app_icon.js
// Dev-only: renders tools/app_icon.svg into every app icon size
// (assets/app_icons/icon_<size>.png and assets/icons/color/icon_<size>.png).
// Run:  cd tools && node render_app_icon.js
'use strict';
const fs = require('fs');
const path = require('path');
const { Resvg } = require('@resvg/resvg-js');

const ROOT = path.resolve(__dirname, '..');
const SIZES = [36, 48, 57, 72, 76, 96, 114, 120, 144, 152, 167, 180, 192, 512, 1024];
const OUT_DIRS = ['assets/app_icons', 'assets/icons/color'];

const svg = fs.readFileSync(path.join(__dirname, 'app_icon.svg'), 'utf8');
for (const size of SIZES) {
    const png = new Resvg(svg, { fitTo: { mode: 'width', value: size } }).render().asPng();
    for (const dir of OUT_DIRS) fs.writeFileSync(path.join(ROOT, dir, `icon_${size}.png`), png);
}
console.log(`wrote ${SIZES.length} sizes to ${OUT_DIRS.join(', ')}`);
