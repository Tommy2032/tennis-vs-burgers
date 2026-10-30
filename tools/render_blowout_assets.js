'use strict';
const fs = require('fs');
const path = require('path');
const { Resvg } = require('@resvg/resvg-js');

const ROOT = path.resolve(__dirname, '..');

const svgDoc = (w, h, body) =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;

function raster(svg) {
    const r = new Resvg(svg, { fitTo: { mode: 'original' } }).render();
    return r.asPng();
}

// 1. Flat, punctured wheel (48x80): bulged deflated sidewalls, torn rubber chunks, scraped alloy rim
const wheelFlatSvg = svgDoc(48, 80, `
  <defs>
    <!-- Soft shadow around flattened contact patch -->
    <filter id="blur2"><feGaussianBlur stdDeviation="2"/></filter>
    
    <!-- Deflated rubber gradient -->
    <linearGradient id="flatRubber" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#2c3039"/>
      <stop offset="0.22" stop-color="#14161a"/>
      <stop offset="0.5" stop-color="#242830"/>
      <stop offset="0.78" stop-color="#121418"/>
      <stop offset="1" stop-color="#0a0b0d"/>
    </linearGradient>

    <!-- Scraped steel/alloy rim gradient -->
    <linearGradient id="scrapedRim" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#d0d6e0"/>
      <stop offset="0.3" stop-color="#8a94a6"/>
      <stop offset="0.7" stop-color="#586070"/>
      <stop offset="1" stop-color="#323842"/>
    </linearGradient>

    <!-- Sparkle / metal scratch -->
    <linearGradient id="scratch" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0"/>
      <stop offset="0.5" stop-color="#ffffff" stop-opacity="0.9"/>
      <stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
    </linearGradient>
  </defs>

  <!-- Shadow of deformed wide rubber contact patch -->
  <ellipse cx="24" cy="40" rx="22" ry="38" fill="#000000" opacity="0.5" filter="url(#blur2)"/>

  <!-- Splayed outward deflated tire body with asymmetrical bulge and rips -->
  <path d="M 12 6
           C 4 14, 2 30, 2 40
           C 2 52, 4 66, 13 74
           C 20 78, 28 78, 35 74
           C 44 66, 46 52, 46 40
           C 46 30, 44 14, 36 6
           C 29 2, 19 2, 12 6 Z"
        fill="url(#flatRubber)" stroke="#0c0d10" stroke-width="2.5"/>

  <!-- Torn tread slashes and rubber flaps -->
  <path d="M 6 22 L 20 26 M 5 38 L 22 41 M 7 54 L 19 57" stroke="#1c1e24" stroke-width="3" stroke-linecap="round"/>
  <path d="M 28 25 L 42 21 M 26 40 L 43 37 M 29 56 L 41 53" stroke="#1c1e24" stroke-width="3" stroke-linecap="round"/>
  
  <!-- Outer rubber tears / gashes on sidewall -->
  <path d="M 2 32 L 6 35 L 2 38" fill="#090a0d"/>
  <path d="M 46 42 L 41 45 L 46 49" fill="#090a0d"/>

  <!-- Inner exposed metal rim scraping the asphalt -->
  <rect x="18" y="16" width="12" height="48" rx="5" fill="url(#scrapedRim)" stroke="#22262e" stroke-width="1.8"/>
  <line x1="24" y1="18" x2="24" y2="62" stroke="#e8efff" stroke-width="1.5" opacity="0.75"/>
  <line x1="20" y1="28" x2="28" y2="30" stroke="#f0f4ff" stroke-width="1.2" opacity="0.9"/>
  <line x1="20" y1="46" x2="28" y2="48" stroke="#f0f4ff" stroke-width="1.2" opacity="0.9"/>

  <!-- Rim scrapes & asphalt friction scoring -->
  <path d="M 21 22 L 27 24 M 20 36 L 28 37 M 21 52 L 27 53" stroke="#ffffff" stroke-width="0.8" opacity="0.8"/>
`);

// 2. Road spikes / sharp debris cluster (64x64): sharp steel caltrops / jagged rebar hazard
const spikesSvg = svgDoc(64, 64, `
  <defs>
    <filter id="shadow"><feGaussianBlur stdDeviation="3"/></filter>
    
    <linearGradient id="steelGlint" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffffff"/>
      <stop offset="0.3" stop-color="#a0abbd"/>
      <stop offset="0.7" stop-color="#464d5c"/>
      <stop offset="1" stop-color="#181c24"/>
    </linearGradient>

    <linearGradient id="rustSpike" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0" stop-color="#2a2018"/>
      <stop offset="0.4" stop-color="#5a4232"/>
      <stop offset="0.8" stop-color="#8e7058"/>
      <stop offset="1" stop-color="#d4c0b0"/>
    </linearGradient>
  </defs>

  <!-- Shadow on asphalt -->
  <ellipse cx="32" cy="42" rx="26" ry="12" fill="#000000" opacity="0.65" filter="url(#shadow)"/>

  <!-- Base cluster plate / jagged metal bracket -->
  <path d="M 12 44 L 28 48 L 52 42 L 44 36 L 22 38 Z" fill="#20242e" stroke="#101216" stroke-width="1.5"/>

  <!-- Spike 1 (left caltrop point, pointing up-left) -->
  <path d="M 16 42 L 24 16 L 28 40 Z" fill="url(#steelGlint)" stroke="#0e1116" stroke-width="1.2"/>
  <line x1="24" y1="16" x2="22" y2="41" stroke="#ffffff" stroke-width="1.2" opacity="0.9"/>

  <!-- Spike 2 (central high vicious spike, pointing up) -->
  <path d="M 26 44 L 35 8 L 42 38 Z" fill="url(#steelGlint)" stroke="#0e1116" stroke-width="1.4"/>
  <line x1="35" y1="8" x2="34" y2="42" stroke="#ffffff" stroke-width="1.4" opacity="0.95"/>

  <!-- Spike 3 (right caltrop barb, pointing up-right) -->
  <path d="M 38 42 L 48 18 L 54 39 Z" fill="url(#rustSpike)" stroke="#120e0a" stroke-width="1.2"/>
  <line x1="48" y1="18" x2="46" y2="40" stroke="#f0e4d8" stroke-width="1.0" opacity="0.85"/>

  <!-- Spike 4 (forward angled barb) -->
  <path d="M 22 45 L 32 30 L 38 46 Z" fill="#4a5262" stroke="#12151b" stroke-width="1"/>

  <!-- Warning glint sparkle on main tip -->
  <circle cx="35" cy="8" r="2.5" fill="#ffffff"/>
  <circle cx="24" cy="16" r="1.8" fill="#ffffff"/>
`);

fs.writeFileSync(path.join(ROOT, 'assets', 'level1', 'car', 'l1_car_wheel_flat.png'), raster(wheelFlatSvg));
fs.writeFileSync(path.join(ROOT, 'assets', 'level1', 'finale', 'l1f_road_spikes.png'), raster(spikesSvg));
console.log('Successfully rendered l1_car_wheel_flat.png and l1f_road_spikes.png!');
