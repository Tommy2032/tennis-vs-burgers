#!/usr/bin/env node
// tools/render_tutorial_assets.js
// Generates the route trail chevron of the teaching zone (assets/tutorial/tutorial_chevron.png; packed in story_intro.atlas).
'use strict';
const fs = require('fs');
const path = require('path');
const { Resvg } = require('@resvg/resvg-js');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'assets', 'tutorial');
fs.mkdirSync(OUT, { recursive: true });

function renderPng(svg, outFile) {
    const r = new Resvg(svg, { fitTo: { mode: 'original' }, font: { loadSystemFonts: false } }).render();
    fs.writeFileSync(outFile, r.asPng());
    console.log(`Rendered: ${outFile} (${r.width}x${r.height})`);
}

// 1. Tutorial Chevron: pointing UP (48x48), glowing cool cyan/white
const chevronSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48">
  <defs>
    <filter id="glow" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="3" result="blur" />
      <feComposite in="SourceGraphic" in2="blur" operator="over" />
    </filter>
  </defs>
  <!-- outer dark rim for road contrast -->
  <path d="M 6 36 L 24 16 L 42 36 L 36 40 L 24 26 L 12 40 Z" fill="#081824" opacity="0.85" />
  <!-- soft cyan glow -->
  <path d="M 8 35 L 24 18 L 40 35 L 35 38.5 L 24 27 L 13 38.5 Z" fill="#2fe0f0" filter="url(#glow)" opacity="0.9" />
  <!-- bright core -->
  <path d="M 10 34 L 24 20 L 38 34 L 34 37 L 24 28 L 14 37 Z" fill="#ffffff" />
</svg>`;

renderPng(chevronSvg, path.join(OUT, 'tutorial_chevron.png'));
