// tools/build_style6_master_animations.js
// Master Animation Frame Builder for Cutscene 5 and Cutscene 4 (Variant B)
// High-fidelity comic-noir character animation generator using Resvg.

const fs = require('fs');
const path = require('path');
const { Resvg } = require('./node_modules/@resvg/resvg-js');

const ROOT = path.resolve(__dirname, '..');
const C5_OUT = path.join(ROOT, 'assets', 'cutscenes', 'cutscene5');
const C4_OUT = path.join(ROOT, 'assets', 'cutscenes', 'cutscene4');

fs.mkdirSync(C5_OUT, { recursive: true });
fs.mkdirSync(C4_OUT, { recursive: true });

// Palette
const INK = '#140c06';
const ARM_OUTLINE = '#2B1B12';
const ARM_STROKE = 2.4;
const SKIN = '#f2c49b', SKIN_D = '#d79c72', SKIN_L = '#ffe0bf';
const SHIRT = '#ece8de', SHIRT_D = '#bdb5a5';
const HAIR = '#6e4426', HAIR_D = '#47291a', HAIR_L = '#9a6338';
const BOB_BAND = '#3898ec', BOB_BAND_D = '#1e68b3', BOB_BAND_L = '#78bdf7';
const BOB_SHIRT = '#f4f2ec', BOB_SHIRT_D = '#ded8cb';
const BOB_SHORTS = '#203554', BOB_SHORTS_D = '#142236';

function renderSvgToPng(svgStr, outPath, width = 340, height = 480) {
    const resvg = new Resvg(svgStr, {
        fitTo: { mode: 'width', value: width }
    });
    const pngData = resvg.render();
    fs.writeFileSync(outPath, pngData.asPng());
    console.log(`Rendered: ${path.basename(outPath)} (${width}x${height})`);
}

// =============================================================================
// 1. CUTSCENE 4: BOB HD AT TABLE (c4_bob_hd_talk, serious, sip) - 340x480
// =============================================================================
function buildBobTableSvg(pose) {
    const isTalk = pose === 'talk';
    const isSerious = pose === 'serious';
    const isSip = pose === 'sip';

    const eyeR = isSerious ? 4.2 : 4.6;
    const brows = isSerious ? `
      <path d="M -34 -8 Q -20 -18 -6 -10" stroke="${HAIR_D}" stroke-width="4.8" fill="none" stroke-linecap="round"/>
      <path d="M 6 -10 Q 20 -18 34 -8" stroke="${HAIR_D}" stroke-width="4.8" fill="none" stroke-linecap="round"/>
      <path d="M -7 -14 L -4 -7 M 4 -7 L 7 -14" stroke="${SKIN_D}" stroke-width="1.8" fill="none"/>
    ` : `
      <path d="M -32 -9 Q -18 -15 -8 -11" stroke="${HAIR_D}" stroke-width="4.5" fill="none" stroke-linecap="round"/>
      <path d="M 8 -11 Q 18 -15 32 -9" stroke="${HAIR_D}" stroke-width="4.5" fill="none" stroke-linecap="round"/>
    `;

    const mouth = isTalk ? `
      <path d="M -10 22 Q 0 20 10 22 Q 8 26 0 26 Q -8 26 -10 22 Z" fill="#2d1212" stroke="${INK}" stroke-width="2.2"/>
      <ellipse cx="0" cy="24" rx="4" ry="1.5" fill="#a0444c"/>
    ` : (isSerious ? `
      <path d="M -13 24 Q 0 21 13 24" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M -8 28 Q 0 26 8 28" fill="none" stroke="${SKIN_D}" stroke-width="1.8" stroke-linecap="round"/>
    ` : `
      <ellipse cx="0" cy="23" rx="5" ry="3.5" fill="#2d100d" stroke="${INK}" stroke-width="2"/>
    `);

    // Arms layout
    let armsSvg = '';
    if (isSip) {
        armsSvg = `
          <!-- Arms lifting blue ceramic mug to lips -->
          <path d="M 60 250 Q 30 290 35 340 Q 40 360 60 350 Q 100 320 150 280 L 150 260 Q 80 305 60 325 Q 55 285 85 250 Z" fill="url(#bSkin)" stroke="${ARM_OUTLINE}" stroke-width="${ARM_STROKE}"/>
          <g transform="translate(340 0) scale(-1 1)">
            <path d="M 60 250 Q 30 290 35 340 Q 40 360 60 350 Q 100 320 150 280 L 150 260 Q 80 305 60 325 Q 55 285 85 250 Z" fill="url(#bSkin)" stroke="${ARM_OUTLINE}" stroke-width="${ARM_STROKE}"/>
          </g>
          <!-- Blue Table Mug -->
          <g transform="translate(170 270) rotate(-6)">
            <rect x="-24" y="-22" width="48" height="46" rx="6" fill="#294d7a" stroke="${ARM_OUTLINE}" stroke-width="2.4"/>
            <ellipse cx="0" cy="-22" rx="24" ry="7" fill="#3b689e" stroke="${ARM_OUTLINE}" stroke-width="2"/>
            <ellipse cx="0" cy="-21" rx="19" ry="5" fill="#2c1409"/>
            <path d="M 24 -10 C 36 -10 36 10 24 10" fill="none" stroke="#3b689e" stroke-width="4.5" stroke-linecap="round"/>
          </g>
        `;
    } else {
        armsSvg = `
          <!-- Natural resting arms on table -->
          <path d="M 40 250 C 20 280 25 320 45 350 C 65 375 110 380 160 375 L 160 350 C 120 355 85 350 70 335 C 55 315 50 285 70 250 Z" fill="url(#bSkin)" stroke="${ARM_OUTLINE}" stroke-width="${ARM_STROKE}"/>
          <g transform="translate(340 0) scale(-1 1)">
            <path d="M 40 250 C 20 280 25 320 45 350 C 65 375 110 380 160 375 L 160 350 C 120 355 85 350 70 335 C 55 315 50 285 70 250 Z" fill="url(#bSkin)" stroke="${ARM_OUTLINE}" stroke-width="${ARM_STROKE}"/>
          </g>
          <!-- Mug resting on table -->
          <g transform="translate(170 365)">
            <ellipse cx="0" cy="18" rx="28" ry="8" fill="#0c0e14" opacity="0.45"/>
            <rect x="-22" y="-20" width="44" height="40" rx="5" fill="#294d7a" stroke="${ARM_OUTLINE}" stroke-width="2.2"/>
            <ellipse cx="0" cy="-20" rx="22" ry="7" fill="#3b689e" stroke="${ARM_OUTLINE}" stroke-width="2"/>
            <ellipse cx="0" cy="-19" rx="18" ry="5" fill="#2c1409"/>
            <path d="M 22 -8 C 34 -8 34 10 22 10" fill="none" stroke="#3b689e" stroke-width="4" stroke-linecap="round"/>
          </g>
        `;
    }

    return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 480" width="340" height="480">
      <defs>
        <linearGradient id="bShirt" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#ffffff"/>
          <stop offset="60%" stop-color="${BOB_SHIRT}"/>
          <stop offset="100%" stop-color="${BOB_SHIRT_D}"/>
        </linearGradient>
        <radialGradient id="bFace" cx="0.45" cy="0.45" r="0.6">
          <stop offset="0%" stop-color="${SKIN_L}"/>
          <stop offset="60%" stop-color="${SKIN}"/>
          <stop offset="100%" stop-color="${SKIN_D}"/>
        </radialGradient>
        <linearGradient id="bSkin" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${SKIN_L}"/>
          <stop offset="50%" stop-color="${SKIN}"/>
          <stop offset="100%" stop-color="${SKIN_D}"/>
        </linearGradient>
      </defs>

      <!-- Torso and White Shirt #7 -->
      <path d="M 80 180 Q 170 195 260 180 L 290 380 Q 170 400 50 380 Z" fill="url(#bShirt)" stroke="${INK}" stroke-width="3"/>
      <!-- Blue chest stripe -->
      <path d="M 68 215 Q 170 195 272 215 L 274 245 Q 170 225 66 245 Z" fill="${BOB_BAND}" stroke="${INK}" stroke-width="2"/>
      <text x="170" y="315" text-anchor="middle" font-family="Arial Black, Impact, Arial" font-weight="900" font-size="52" fill="#14161f" stroke="#ffffff" stroke-width="1.6">7</text>

      <!-- Neck -->
      <path d="M 135 125 L 130 185 L 210 185 L 205 125 Z" fill="${SKIN_D}" stroke="${INK}" stroke-width="2.2"/>

      <!-- Head -->
      <g transform="translate(170 115)">
        <!-- Chubby Cheeks & Face Contour -->
        <path d="M -48 6 C -56 22 -36 48 0 49 C 36 48 56 22 48 6 C 54 -18 36 -46 0 -47 C -36 -46 -54 -18 -48 6 Z" fill="url(#bFace)" stroke="${INK}" stroke-width="2.6"/>
        
        <!-- Ears -->
        <ellipse cx="-48" cy="4" rx="9" ry="13" fill="${SKIN}" stroke="${INK}" stroke-width="2.2"/>
        <ellipse cx="48" cy="4" rx="9" ry="13" fill="${SKIN}" stroke="${INK}" stroke-width="2.2"/>

        <!-- Hair Back & Tuft -->
        <path d="M -46 -6 Q -52 -44 -20 -58 Q 0 -68 22 -58 Q 50 -46 46 -6 Q 36 -32 20 -38 Q 24 -24 14 -22 Q 10 -40 -6 -40 Q -2 -24 -12 -22 Q -22 -38 -36 -32 Q -30 -16 -40 -12 Z" fill="${HAIR}" stroke="${INK}" stroke-width="2.4"/>

        <!-- Blue Headband -->
        <path d="M -46 -18 C -24 -26 24 -26 46 -18 L 47 -4 C 24 -12 -24 -12 -47 -4 Z" fill="${BOB_BAND}" stroke="${INK}" stroke-width="2.4"/>
        <line x1="-45" y1="-11" x2="45" y2="-11" stroke="${BOB_BAND_L}" stroke-width="1.8"/>

        <!-- Forehead Hair Strands -->
        <path d="M -26 -18 Q -16 -8 -18 0 M -8 -18 Q 0 -6 -2 2 M 12 -18 Q 20 -8 18 0" stroke="${HAIR}" stroke-width="3" fill="none" stroke-linecap="round"/>

        <!-- Eyes -->
        <ellipse cx="-18" cy="4" rx="10" ry="9.5" fill="#fff" stroke="${INK}" stroke-width="2.2"/>
        <circle cx="-16" cy="5" r="${eyeR}" fill="#3d2616"/><circle cx="-16" cy="5" r="2.0" fill="#110b06"/>
        <circle cx="-13" cy="3" r="1.6" fill="#fff"/>

        <ellipse cx="18" cy="4" rx="10" ry="9.5" fill="#fff" stroke="${INK}" stroke-width="2.2"/>
        <circle cx="20" cy="5" r="${eyeR}" fill="#3d2616"/><circle cx="20" cy="5" r="2.0" fill="#110b06"/>
        <circle cx="23" cy="3" r="1.6" fill="#fff"/>

        <!-- Brows & Mouth -->
        ${brows}
        <path d="M -1 4 Q -3 13 0 15 Q 3 16 5 14" fill="none" stroke="${SKIN_D}" stroke-width="2.6" stroke-linecap="round"/>
        ${mouth}
      </g>

      <!-- Arms and Table mug on top of torso -->
      ${armsSvg}
    </svg>
    `;
}

// =============================================================================
// 2. CUTSCENE 5: BOB WAKE ANIMATION (c5_bob_wake_01..04) - 340x480
// =============================================================================
function buildBobWakeFrameSvg(frameIdx) {
    // 0: sleeping, 1: alarm shock eyes open, 2: yawning arms up, 3: sitting on bed edge
    let headY = 140;
    let headTilt = 0;
    let eyesSvg = '';
    let armsSvg = '';
    let duvetY = 250;

    if (frameIdx === 0) {
        headY = 160;
        headTilt = 8;
        eyesSvg = `
          <path d="M -26 4 Q -16 12 -6 4" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>
          <path d="M 6 4 Q 16 12 26 4" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>
        `;
        armsSvg = `
          <path d="M 80 290 Q 170 305 260 290" stroke="${INK}" stroke-width="2.5" fill="none"/>
        `;
        duvetY = 220;
    } else if (frameIdx === 1) {
        headY = 135;
        headTilt = -4;
        eyesSvg = `
          <ellipse cx="-16" cy="4" rx="11" ry="12" fill="#fff" stroke="${INK}" stroke-width="2.2"/>
          <circle cx="-15" cy="4" r="4.2" fill="#3d2616"/><circle cx="-13" cy="2" r="1.5" fill="#fff"/>
          <ellipse cx="16" cy="4" rx="11" ry="12" fill="#fff" stroke="${INK}" stroke-width="2.2"/>
          <circle cx="17" cy="4" r="4.2" fill="#3d2616"/><circle cx="19" cy="2" r="1.5" fill="#fff"/>
        `;
        duvetY = 240;
    } else if (frameIdx === 2) {
        headY = 120;
        headTilt = 0;
        eyesSvg = `
          <path d="M -26 4 Q -16 12 -6 4" stroke="${INK}" stroke-width="3.2" fill="none" stroke-linecap="round"/>
          <path d="M 6 4 Q 16 12 26 4" stroke="${INK}" stroke-width="3.2" fill="none" stroke-linecap="round"/>
          <ellipse cx="0" cy="26" rx="14" ry="16" fill="#2d1212" stroke="${INK}" stroke-width="2.4"/>
          <ellipse cx="0" cy="33" rx="8" ry="6" fill="#c05c65"/>
        `;
        armsSvg = `
          <!-- Stretching arms high out of bed -->
          <path d="M 100 230 C 60 180 50 110 70 70 C 80 50 100 55 105 80 C 110 115 125 180 135 225 Z" fill="${SKIN}" stroke="${INK}" stroke-width="2.4"/>
          <g transform="translate(340 0) scale(-1 1)">
            <path d="M 100 230 C 60 180 50 110 70 70 C 80 50 100 55 105 80 C 110 115 125 180 135 225 Z" fill="${SKIN}" stroke="${INK}" stroke-width="2.4"/>
          </g>
        `;
        duvetY = 260;
    } else {
        headY = 110;
        headTilt = 0;
        eyesSvg = `
          <ellipse cx="-16" cy="4" rx="9" ry="8" fill="#fff" stroke="${INK}" stroke-width="2"/>
          <circle cx="-15" cy="4" r="3.8" fill="#3d2616"/><circle cx="-13" cy="2" r="1.4" fill="#fff"/>
          <ellipse cx="16" cy="4" rx="9" ry="8" fill="#fff" stroke="${INK}" stroke-width="2"/>
          <circle cx="17" cy="4" r="3.8" fill="#3d2616"/><circle cx="19" cy="2" r="1.4" fill="#fff"/>
          <path d="M -10 23 Q 0 28 10 23" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
        `;
        armsSvg = `
          <!-- Hands on knees / rubbing face -->
          <path d="M 85 220 Q 70 290 95 330 C 110 335 120 315 115 290 C 110 260 115 230 125 210 Z" fill="${SKIN}" stroke="${INK}" stroke-width="2.4"/>
          <g transform="translate(340 0) scale(-1 1)">
            <path d="M 85 220 Q 70 290 95 330 C 110 335 120 315 115 290 C 110 260 115 230 125 210 Z" fill="${SKIN}" stroke="${INK}" stroke-width="2.4"/>
          </g>
        `;
        duvetY = 320;
    }

    return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 480" width="340" height="480">
      <!-- Bed Headboard -->
      <rect x="40" y="80" width="260" height="150" rx="6" fill="#52321a" stroke="${INK}" stroke-width="3"/>
      <rect x="55" y="95" width="230" height="30" rx="3" fill="#6d4223" stroke="${INK}" stroke-width="2"/>
      <rect x="55" y="135" width="230" height="30" rx="3" fill="#6d4223" stroke="${INK}" stroke-width="2"/>

      <!-- Pillow -->
      <ellipse cx="170" cy="180" rx="100" ry="40" fill="#f5f2ea" stroke="${INK}" stroke-width="2.5"/>

      <!-- Stretching arms if any -->
      ${armsSvg}

      <!-- Bob Torso in Bed -->
      <path d="M 100 200 Q 170 215 240 200 L 255 350 Q 170 370 85 350 Z" fill="#f4f2ec" stroke="${INK}" stroke-width="2.8"/>

      <!-- Bob Head -->
      <g transform="translate(170 ${headY}) rotate(${headTilt})">
        <path d="M -46 6 C -54 22 -36 46 0 47 C 36 46 54 22 46 6 C 52 -18 36 -44 0 -45 C -36 -44 -52 -18 -46 6 Z" fill="${SKIN}" stroke="${INK}" stroke-width="2.6"/>
        <path d="M -44 -16 C -24 -24 24 -24 44 -16 L 45 -2 C 24 -10 -24 -10 -45 -2 Z" fill="${BOB_BAND}" stroke="${INK}" stroke-width="2.2"/>
        <path d="M -44 -4 Q -50 -42 -18 -56 Q 0 -66 20 -56 Q 48 -44 44 -4 Z" fill="${HAIR}" stroke="${INK}" stroke-width="2.4"/>
        ${eyesSvg}
        <path d="M -1 4 Q -3 13 0 15 Q 3 16 5 14" fill="none" stroke="${SKIN_D}" stroke-width="2.6" stroke-linecap="round"/>
      </g>

      <!-- Cozy Blue Duvet -->
      <path d="M 20 ${duvetY} Q 170 ${duvetY - 40} 320 ${duvetY} L 325 470 L 15 470 Z" fill="#29558a" stroke="${INK}" stroke-width="3"/>
      <path d="M 20 ${duvetY} Q 170 ${duvetY - 40} 320 ${duvetY} L 315 ${duvetY + 30} Q 170 ${duvetY - 10} 25 ${duvetY + 30} Z" fill="#4b7cb5" stroke="${INK}" stroke-width="2"/>
    </svg>
    `;
}

// =============================================================================
// 3. CUTSCENE 5: BOB EXERCISE / READY CYCLE (c5_bob_exercise_01..05) - 340x480
// =============================================================================
function buildBobExerciseFrameSvg(frameIdx) {
    // 0: overhead reach, 1: side stretch, 2: athletic stance flex, 3: reach for briefcase, 4: upright holding briefcase
    let armsG = '';
    let torsoTilt = 0;
    let briefcaseG = '';

    if (frameIdx === 0) {
        // Overhead stretch
        armsG = `
          <path d="M 85 190 C 50 140 45 60 70 20 C 85 5 105 10 110 35 C 115 75 125 140 135 185 Z" fill="${SKIN}" stroke="${INK}" stroke-width="2.4"/>
          <g transform="translate(340 0) scale(-1 1)">
            <path d="M 85 190 C 50 140 45 60 70 20 C 85 5 105 10 110 35 C 115 75 125 140 135 185 Z" fill="${SKIN}" stroke="${INK}" stroke-width="2.4"/>
          </g>
        `;
    } else if (frameIdx === 1) {
        // Side stretch
        torsoTilt = -8;
        armsG = `
          <path d="M 75 190 C 35 150 25 90 40 50 C 55 35 75 40 85 65 C 95 105 115 155 125 195 Z" fill="${SKIN}" stroke="${INK}" stroke-width="2.4"/>
          <path d="M 245 190 C 265 170 285 150 270 120 C 255 100 235 110 230 135 C 220 165 220 185 225 200 Z" fill="${SKIN}" stroke="${INK}" stroke-width="2.4"/>
        `;
    } else if (frameIdx === 2) {
        // Hands on hips athletic flex
        armsG = `
          <path d="M 82 195 C 55 225 50 260 62 290 C 70 305 90 305 105 295 L 102 270 C 88 275 80 260 88 235 Z" fill="${SKIN}" stroke="${INK}" stroke-width="2.4"/>
          <g transform="translate(340 0) scale(-1 1)">
            <path d="M 82 195 C 55 225 50 260 62 290 C 70 305 90 305 105 295 L 102 270 C 88 275 80 260 88 235 Z" fill="${SKIN}" stroke="${INK}" stroke-width="2.4"/>
          </g>
        `;
    } else if (frameIdx === 3) {
        // Reaching down to briefcase
        torsoTilt = 6;
        armsG = `
          <path d="M 235 195 C 255 235 270 285 280 340 L 255 345 C 245 295 235 250 220 205 Z" fill="${SKIN}" stroke="${INK}" stroke-width="2.4"/>
          <path d="M 90 195 C 75 225 75 255 85 280 L 105 275 C 98 255 95 235 105 205 Z" fill="${SKIN}" stroke="${INK}" stroke-width="2.4"/>
        `;
        briefcaseG = `
          <g transform="translate(250 340)">
            <rect x="0" y="0" width="70" height="52" rx="5" fill="#804e28" stroke="${INK}" stroke-width="2.4"/>
            <rect x="25" y="-12" width="20" height="12" rx="3" fill="none" stroke="#d9a84e" stroke-width="3"/>
          </g>
        `;
    } else {
        // Standing upright holding briefcase
        armsG = `
          <path d="M 240 195 C 255 235 260 280 265 325 L 245 328 C 240 285 235 245 225 205 Z" fill="${SKIN}" stroke="${INK}" stroke-width="2.4"/>
          <path d="M 82 195 C 60 225 55 260 68 285 L 90 280 C 80 260 82 235 98 205 Z" fill="${SKIN}" stroke="${INK}" stroke-width="2.4"/>
        `;
        briefcaseG = `
          <g transform="translate(235 325)">
            <rect x="0" y="0" width="72" height="54" rx="5" fill="#804e28" stroke="${INK}" stroke-width="2.4"/>
            <line x1="0" y1="20" x2="72" y2="20" stroke="#4a2810" stroke-width="2.2"/>
            <rect x="26" y="-12" width="20" height="12" rx="3" fill="none" stroke="#d9a84e" stroke-width="3"/>
          </g>
        `;
    }

    return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 480" width="340" height="480">
      <!-- Shadow -->
      <ellipse cx="170" cy="465" rx="105" ry="12" fill="#0b1020" opacity="0.4"/>

      <!-- Legs -->
      <path d="M 115 310 C 100 350 105 400 112 435 L 146 435 C 150 400 152 350 150 310 Z" fill="${SKIN}" stroke="${INK}" stroke-width="2.4"/>
      <path d="M 190 310 C 188 350 190 400 194 435 L 228 435 C 232 400 236 350 225 310 Z" fill="${SKIN}" stroke="${INK}" stroke-width="2.4"/>
      <!-- Socks & Sneakers -->
      <rect x="108" y="432" width="40" height="12" rx="2" fill="#fff" stroke="${INK}" stroke-width="2"/>
      <path d="M 100 444 L 152 444 L 156 458 C 144 464 108 464 96 454 Z" fill="#fff" stroke="${INK}" stroke-width="2.2"/>
      <rect x="190" y="432" width="40" height="12" rx="2" fill="#fff" stroke="${INK}" stroke-width="2"/>
      <path d="M 184 444 L 236 444 L 240 458 C 228 464 192 464 180 454 Z" fill="#fff" stroke="${INK}" stroke-width="2.2"/>

      <!-- Blue Shorts -->
      <path d="M 98 255 Q 170 240 242 255 L 250 320 Q 210 330 185 322 L 170 312 L 155 322 Q 130 330 90 320 Z" fill="${BOB_SHORTS}" stroke="${INK}" stroke-width="2.6"/>

      <!-- Torso with tilt -->
      <g transform="translate(170 200) rotate(${torsoTilt}) translate(-170 -200)">
        <path d="M 135 150 Q 170 162 205 150 L 255 180 C 275 220 265 270 235 285 Q 170 295 105 285 C 75 270 65 220 85 180 Z" fill="#f4f2ec" stroke="${INK}" stroke-width="2.8"/>
        <path d="M 80 182 Q 170 168 260 182 L 261 204 Q 170 190 79 204 Z" fill="${BOB_BAND}" stroke="${INK}" stroke-width="1.8"/>
        <text x="170" y="255" text-anchor="middle" font-family="Arial Black, Impact, Arial" font-weight="900" font-size="44" fill="#14161f" stroke="#ffffff" stroke-width="1.5">7</text>

        <!-- Arms -->
        ${armsG}

        <!-- Head -->
        <g transform="translate(170 100)">
          <path d="M -46 6 C -54 22 -36 46 0 47 C 36 46 54 22 46 6 C 52 -18 36 -44 0 -45 C -36 -44 -52 -18 -46 6 Z" fill="${SKIN}" stroke="${INK}" stroke-width="2.6"/>
          <path d="M -44 -16 C -24 -24 24 -24 44 -16 L 45 -2 C 24 -10 -24 -10 -45 -2 Z" fill="${BOB_BAND}" stroke="${INK}" stroke-width="2.2"/>
          <path d="M -44 -4 Q -50 -42 -18 -56 Q 0 -66 20 -56 Q 48 -44 44 -4 Z" fill="${HAIR}" stroke="${INK}" stroke-width="2.4"/>
          <!-- Friendly open eyes -->
          <ellipse cx="-16" cy="4" rx="9" ry="8.5" fill="#fff" stroke="${INK}" stroke-width="2"/>
          <circle cx="-15" cy="5" r="4.0" fill="#3d2616"/><circle cx="-13" cy="3" r="1.5" fill="#fff"/>
          <ellipse cx="16" cy="4" rx="9" ry="8.5" fill="#fff" stroke="${INK}" stroke-width="2"/>
          <circle cx="17" cy="5" r="4.0" fill="#3d2616"/><circle cx="19" cy="3" r="1.5" fill="#fff"/>
          <path d="M -12 22 Q 0 30 12 22" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>
        </g>
      </g>

      <!-- Briefcase if picked up -->
      ${briefcaseG}
    </svg>
    `;
}

// =============================================================================
// 4. CUTSCENE 5: BYSTANDER RUN CYCLE (c5_bystander_run_01..08) - 260x360
// =============================================================================
function buildBystanderRunSvg(frameIdx) {
    // 8-frame run cycle parameters (legs, arms, vertical bounce)
    const phases = [
        { rLeg: 40, lLeg: -35, rArm: -45, lArm: 40, yOff: 0 },
        { rLeg: 20, lLeg: -15, rArm: -20, lArm: 20, yOff: 8 },
        { rLeg: -20, lLeg: 15, rArm: 20, lArm: -20, yOff: 4 },
        { rLeg: -45, lLeg: 40, rArm: 45, lArm: -45, yOff: -8 },
        { rLeg: -35, lLeg: 40, rArm: 40, lArm: -45, yOff: 0 },
        { rLeg: -15, lLeg: 20, rArm: 20, lArm: -20, yOff: 8 },
        { rLeg: 15, lLeg: -20, rArm: -20, lArm: 20, yOff: 4 },
        { rLeg: 40, lLeg: -45, rArm: -45, lArm: 45, yOff: -8 }
    ];
    const p = phases[frameIdx % 8];

    return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 360" width="260" height="360">
      <!-- Shadow -->
      <ellipse cx="130" cy="340" rx="${60 - Math.abs(p.yOff)}" ry="8" fill="#0b1020" opacity="0.4"/>

      <g transform="translate(130 ${180 + p.yOff})">
        <!-- Back Left Leg (Dark Blue trousers) -->
        <g transform="rotate(${p.lLeg} 0 40)">
          <path d="M -15 30 L -25 90 L -5 90 L 5 30 Z" fill="#203045" stroke="${INK}" stroke-width="2.2"/>
          <path d="M -25 90 L -35 140 L -15 140 L -5 90 Z" fill="#203045" stroke="${INK}" stroke-width="2.2"/>
          <!-- Shoe -->
          <polygon points="-38,138 -8,138 -2,152 -45,152" fill="#111" stroke="${INK}" stroke-width="1.8"/>
        </g>

        <!-- Back Left Arm (Terrified waving) -->
        <g transform="rotate(${p.lArm} -25 -40)">
          <path d="M -30 -40 L -55 -10 L -42 -2 L -20 -35 Z" fill="#b03020" stroke="${INK}" stroke-width="2.2"/>
          <circle cx="-52" cy="-4" r="8" fill="${SKIN}" stroke="${INK}" stroke-width="1.8"/>
        </g>

        <!-- Torso in Coral/Red Jacket -->
        <path d="M -35 -50 L 30 -50 L 25 40 L -30 40 Z" fill="#b03020" stroke="${INK}" stroke-width="2.5"/>
        <line x1="-5" y1="-50" x2="-5" y2="40" stroke="#751810" stroke-width="2.4"/>

        <!-- Front Right Leg -->
        <g transform="rotate(${p.rLeg} 0 40)">
          <path d="M -10 30 L -18 90 L 5 90 L 12 30 Z" fill="#2c4260" stroke="${INK}" stroke-width="2.4"/>
          <path d="M -18 90 L -24 140 L -2 140 L 5 90 Z" fill="#2c4260" stroke="${INK}" stroke-width="2.4"/>
          <polygon points="-28,138 2,138 8,152 -34,152" fill="#111" stroke="${INK}" stroke-width="2"/>
        </g>

        <!-- Front Right Arm -->
        <g transform="rotate(${p.rArm} 25 -40)">
          <path d="M 20 -40 L 45 -10 L 32 -2 L 10 -35 Z" fill="#c03828" stroke="${INK}" stroke-width="2.2"/>
          <circle cx="40" cy="-4" r="8" fill="${SKIN}" stroke="${INK}" stroke-width="1.8"/>
        </g>

        <!-- Head Looking Back in Horror (facing left while running right!) -->
        <g transform="translate(-5 -70) scale(-1 1)">
          <circle cx="0" cy="0" r="22" fill="${SKIN}" stroke="${INK}" stroke-width="2.2"/>
          <path d="M -20 -10 Q 0 -30 20 -10 Q 22 15 15 20 Q -5 22 -20 -10 Z" fill="#2a1810" stroke="${INK}" stroke-width="2"/>
          <!-- Terrified wide eye -->
          <ellipse cx="8" cy="0" rx="6" ry="7" fill="#fff" stroke="${INK}" stroke-width="1.6"/>
          <circle cx="10" cy="0" r="2.2" fill="#000"/>
          <!-- Screaming open mouth -->
          <ellipse cx="12" cy="12" rx="5" ry="8" fill="#24070a" stroke="${INK}" stroke-width="1.6"/>
          <!-- Flying sweat drop -->
          <circle cx="-14" cy="-12" r="2.5" fill="#74b9ff"/>
        </g>
      </g>
    </svg>
    `;
}

// =============================================================================
// 5. CUTSCENE 5: BOB SHOCK SEQUENCE (c5_bob_shock_01..04) - 480x480
// =============================================================================
function buildBobShockFrameSvg(frameIdx) {
    // 0: alert looking out, 1: eyes widening, 2: jaw drops + hands to cheeks, 3: peak horror speedlines
    const eyeScales = [1.0, 1.3, 1.6, 1.8];
    const jawY = [0, 4, 12, 16];
    const sweatCount = [0, 1, 3, 5];
    const sc = eyeScales[frameIdx];

    return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 480" width="480" height="480">
      <defs>
        <radialGradient id="shkAura" cx="0.5" cy="0.4" r="0.55">
          <stop offset="0%" stop-color="#3898ec" stop-opacity="${0.15 + frameIdx * 0.08}"/>
          <stop offset="100%" stop-color="#0b1020" stop-opacity="0"/>
        </radialGradient>
      </defs>

      <rect width="480" height="480" fill="url(#shkAura)"/>

      <!-- Torso -->
      <path d="M 195 195 Q 240 210 285 195 L 390 230 C 425 285 435 385 425 480 L 55 480 C 45 385 55 285 90 230 Z" fill="#f4f2ec" stroke="${INK}" stroke-width="3.2"/>
      <path d="M 85 240 Q 240 215 395 240 L 398 275 Q 240 250 82 275 Z" fill="${BOB_BAND}" stroke="${INK}" stroke-width="2"/>
      <text x="240" y="360" text-anchor="middle" font-family="Arial Black, Impact, Arial" font-weight="900" font-size="54" fill="#14161f" stroke="#ffffff" stroke-width="1.8">7</text>

      <!-- Hands clutching cheeks if frame >= 2 -->
      ${frameIdx >= 2 ? `
        <path d="M 90 270 C 65 210 95 160 180 155 L 186 172 C 125 178 95 215 125 270 Z" fill="${SKIN}" stroke="${INK}" stroke-width="${ARM_STROKE}"/>
        <path d="M 390 270 C 415 210 385 160 300 155 L 294 172 C 355 178 385 215 355 270 Z" fill="${SKIN}" stroke="${INK}" stroke-width="${ARM_STROKE}"/>
      ` : ''}

      <!-- Head -->
      <g transform="translate(240 135)">
        <path d="M -48 6 C -56 22 -36 48 0 49 C 36 48 56 22 48 6 C 54 -18 36 -46 0 -47 C -36 -46 -54 -18 -48 6 Z" fill="${SKIN}" stroke="${INK}" stroke-width="2.6"/>
        <path d="M -46 -18 C -24 -26 24 -26 46 -18 L 47 -4 C 24 -12 -24 -12 -47 -4 Z" fill="${BOB_BAND}" stroke="${INK}" stroke-width="2.4"/>
        <path d="M -46 -6 Q -52 -44 -20 -58 Q 0 -68 22 -58 Q 50 -46 46 -6 Z" fill="${HAIR}" stroke="${INK}" stroke-width="2.4"/>

        <!-- Shock Eyes scaled -->
        <g transform="translate(-18 4) scale(${sc})">
          <ellipse cx="0" cy="0" rx="9" ry="10" fill="#fff" stroke="${INK}" stroke-width="1.8"/>
          <circle cx="0" cy="0" r="3.2" fill="#2d1212"/><circle cx="2" cy="-2" r="1.2" fill="#fff"/>
        </g>
        <g transform="translate(18 4) scale(${sc})">
          <ellipse cx="0" cy="0" rx="9" ry="10" fill="#fff" stroke="${INK}" stroke-width="1.8"/>
          <circle cx="0" cy="0" r="3.2" fill="#2d1212"/><circle cx="2" cy="-2" r="1.2" fill="#fff"/>
        </g>

        <!-- Eyebrows raised -->
        <path d="M -32 ${-12 - frameIdx * 3} Q -18 ${-22 - frameIdx * 3} -6 ${-14 - frameIdx * 3}" stroke="${HAIR_D}" stroke-width="4.5" fill="none" stroke-linecap="round"/>
        <path d="M 6 ${-14 - frameIdx * 3} Q 18 ${-22 - frameIdx * 3} 32 ${-12 - frameIdx * 3}" stroke="${HAIR_D}" stroke-width="4.5" fill="none" stroke-linecap="round"/>

        <!-- Gaping Mouth -->
        <g transform="translate(0 ${20 + jawY[frameIdx]})">
          <ellipse cx="0" cy="0" rx="${10 + frameIdx * 3}" ry="${8 + frameIdx * 4}" fill="#24070a" stroke="${INK}" stroke-width="2.2"/>
          <rect x="-8" y="-4" width="16" height="4" rx="1.5" fill="#fff"/>
          <ellipse cx="0" cy="6" rx="6" ry="3" fill="#e84118"/>
        </g>
      </g>

      <!-- Sweat Beads -->
      ${sweatCount[frameIdx] >= 1 ? '<circle cx="140" cy="90" r="4" fill="#74b9ff"/>' : ''}
      ${sweatCount[frameIdx] >= 3 ? '<circle cx="340" cy="90" r="4.5" fill="#74b9ff"/><circle cx="150" cy="140" r="3" fill="#74b9ff"/>' : ''}
      ${sweatCount[frameIdx] >= 5 ? '<circle cx="330" cy="140" r="3" fill="#74b9ff"/><circle cx="240" cy="60" r="4" fill="#74b9ff"/>' : ''}
    </svg>
    `;
}

// =============================================================================
// 6. CUTSCENE 5: BOB DOOR KICK ANIMATION (c5_bob_door_01..05) - 340x480
// =============================================================================
function buildBobDoorFrameSvg(frameIdx) {
    // 0: stance with shotgun, 1: leg winding up back, 2: boot slam impact, 3: stepping through splintered door, 4: heroic stride out
    let rightLeg = '';
    let shotgunRot = 0;
    let impactSparks = '';

    if (frameIdx === 0) {
        // Combat stance
        rightLeg = `<path d="M 190 310 C 195 360 200 405 205 445 L 240 445 C 240 405 235 360 220 310 Z" fill="${SKIN}" stroke="${INK}" stroke-width="2.4"/>`;
        shotgunRot = -12;
    } else if (frameIdx === 1) {
        // Leg cocked back to kick
        rightLeg = `<path d="M 190 310 Q 220 330 250 340 L 255 375 Q 210 365 185 340 Z" fill="${SKIN}" stroke="${INK}" stroke-width="2.4"/>`;
        shotgunRot = -20;
    } else if (frameIdx === 2) {
        // KICK IMPACT! Boot extended high into door lock
        rightLeg = `
          <path d="M 190 310 Q 240 280 290 270 L 295 305 Q 235 315 180 340 Z" fill="${SKIN}" stroke="${INK}" stroke-width="2.6"/>
          <!-- Heavy Boot slamming door -->
          <polygon points="285,260 325,260 325,295 280,295" fill="#fff" stroke="${INK}" stroke-width="2.4"/>
          <rect x="320" y="260" width="8" height="35" rx="2" fill="#b02020"/>
        `;
        shotgunRot = -5;
        impactSparks = `
          <!-- Door kick sparks & impact lines -->
          <path d="M 320 280 L 340 250 M 320 280 L 340 310 M 320 280 L 335 280" stroke="#f1c40f" stroke-width="3.5" fill="none"/>
          <polygon points="310,240 320,250 315,255" fill="#8c5830"/>
          <polygon points="325,300 335,315 320,320" fill="#6d4223"/>
        `;
    } else if (frameIdx === 3) {
        // Stepping through broken door
        rightLeg = `<path d="M 190 310 C 210 355 225 405 235 450 L 268 450 C 260 405 240 355 215 310 Z" fill="${SKIN}" stroke="${INK}" stroke-width="2.4"/>`;
        shotgunRot = 0;
    } else {
        // Heroic stride out with shotgun smoking
        rightLeg = `<path d="M 185 310 C 205 355 220 405 230 450 L 265 450 C 255 405 235 355 210 310 Z" fill="${SKIN}" stroke="${INK}" stroke-width="2.4"/>`;
        shotgunRot = 15;
    }

    return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 480" width="340" height="480">
      <!-- Ground Shadow -->
      <ellipse cx="170" cy="460" rx="110" ry="14" fill="#0b1020" opacity="0.45"/>

      <!-- Left Leg (Plant foot) -->
      <path d="M 115 310 C 100 355 102 405 106 450 L 140 450 C 145 405 145 355 142 310 Z" fill="${SKIN}" stroke="${INK}" stroke-width="2.4"/>
      <rect x="100" y="445" width="44" height="15" rx="3" fill="#fff" stroke="${INK}" stroke-width="2"/>
      <rect x="96" y="455" width="48" height="6" fill="#182438"/>

      <!-- Right Leg (Dynamic) -->
      ${rightLeg}

      <!-- Blue Shorts -->
      <path d="M 98 255 Q 170 240 242 255 L 250 320 Q 210 330 185 322 L 170 312 L 155 322 Q 130 330 90 320 Z" fill="${BOB_SHORTS}" stroke="${INK}" stroke-width="2.6"/>

      <!-- Torso with #7 jersey -->
      <path d="M 100 170 Q 170 185 240 170 L 255 280 Q 170 295 85 280 Z" fill="#f4f2ec" stroke="${INK}" stroke-width="2.8"/>
      <path d="M 80 185 Q 170 170 260 185 L 261 210 Q 170 195 79 210 Z" fill="${BOB_BAND}" stroke="${INK}" stroke-width="1.8"/>
      <text x="170" y="260" text-anchor="middle" font-family="Arial Black, Impact, Arial" font-weight="900" font-size="44" fill="#14161f" stroke="#ffffff" stroke-width="1.5">7</text>

      <!-- Head with determined combat face -->
      <g transform="translate(170 105)">
        <path d="M -46 6 C -54 22 -36 46 0 47 C 36 46 54 22 46 6 C 52 -18 36 -44 0 -45 C -36 -44 -52 -18 -46 6 Z" fill="${SKIN}" stroke="${INK}" stroke-width="2.6"/>
        <path d="M -44 -16 C -24 -24 24 -24 44 -16 L 45 -2 C 24 -10 -24 -10 -45 -2 Z" fill="${BOB_BAND}" stroke="${INK}" stroke-width="2.2"/>
        <path d="M -44 -4 Q -50 -42 -18 -56 Q 0 -66 20 -56 Q 48 -44 44 -4 Z" fill="${HAIR}" stroke="${INK}" stroke-width="2.4"/>
        <!-- Fierce combat eyes -->
        <ellipse cx="-16" cy="4" rx="9" ry="8" fill="#fff" stroke="${INK}" stroke-width="2"/>
        <circle cx="-14" cy="5" r="3.6" fill="#111"/>
        <ellipse cx="16" cy="4" rx="9" ry="8" fill="#fff" stroke="${INK}" stroke-width="2"/>
        <circle cx="18" cy="5" r="3.6" fill="#111"/>
        <!-- Angry brows -->
        <path d="M -28 0 L -6 -6 M 6 -6 L 28 0" stroke="${HAIR_D}" stroke-width="4.5" stroke-linecap="round"/>
        <!-- Clenched teeth -->
        <rect x="-10" y="22" width="20" height="7" rx="2" fill="#fff" stroke="${INK}" stroke-width="2"/>
        <line x1="-5" y1="22" x2="-5" y2="29" stroke="${INK}" stroke-width="1.2"/>
        <line x1="0" y1="22" x2="0" y2="29" stroke="${INK}" stroke-width="1.2"/>
        <line x1="5" y1="22" x2="5" y2="29" stroke="${INK}" stroke-width="1.2"/>
      </g>

      <!-- Double-Barrel Shotgun held across arms -->
      <g transform="translate(170 230) rotate(${shotgunRot})">
        <!-- Stock -->
        <path d="M -90 10 L -40 2 L -40 18 L -90 26 Z" fill="#6d4223" stroke="${INK}" stroke-width="2.2"/>
        <!-- Receiver & Barrels -->
        <rect x="-40" y="5" width="45" height="12" rx="2" fill="#2d3436" stroke="${INK}" stroke-width="2"/>
        <rect x="5" y="6" width="100" height="9" fill="#636e72" stroke="${INK}" stroke-width="2"/>
        <rect x="5" y="3" width="100" height="4" fill="#7f8c8d"/>
        <!-- Muzzle Smoke if frame 4 -->
        ${frameIdx === 4 ? `
          <circle cx="115" cy="5" r="8" fill="#dfe6e9" opacity="0.7"/>
          <circle cx="128" cy="3" r="12" fill="#b2bec3" opacity="0.6"/>
        ` : ''}
      </g>

      <!-- Muscular arms gripping shotgun -->
      <path d="M 85 190 Q 110 230 140 240 L 135 260 Q 95 245 75 200 Z" fill="${SKIN}" stroke="${INK}" stroke-width="2.4"/>
      <path d="M 235 190 Q 210 230 180 240 L 185 260 Q 225 245 245 200 Z" fill="${SKIN}" stroke="${INK}" stroke-width="2.4"/>

      <!-- Door Kick Sparks -->
      ${impactSparks}
    </svg>
    `;
}

// =============================================================================
// MAIN BUILD EXECUTION
// =============================================================================
function buildAll() {
    console.log('=== Building Cutscene 4 HD Bob Frames ===');
    renderSvgToPng(buildBobTableSvg('talk'), path.join(C4_OUT, 'c4_bob_hd_talk.png'), 340, 480);
    renderSvgToPng(buildBobTableSvg('serious'), path.join(C4_OUT, 'c4_bob_hd_serious.png'), 340, 480);
    renderSvgToPng(buildBobTableSvg('sip'), path.join(C4_OUT, 'c4_bob_hd_sip.png'), 340, 480);

    console.log('\n=== Building Cutscene 5 Bob Wake Animation (4 frames) ===');
    for (let i = 0; i < 4; i++) {
        renderSvgToPng(buildBobWakeFrameSvg(i), path.join(C5_OUT, `c5_bob_wake_${String(i+1).padStart(2, '0')}.png`), 340, 480);
    }

    console.log('\n=== Building Cutscene 5 Bob Exercise Animation (5 frames) ===');
    for (let i = 0; i < 5; i++) {
        renderSvgToPng(buildBobExerciseFrameSvg(i), path.join(C5_OUT, `c5_bob_exercise_${String(i+1).padStart(2, '0')}.png`), 340, 480);
    }

    console.log('\n=== Building Cutscene 5 Bystander Run Animation (8 frames) ===');
    for (let i = 0; i < 8; i++) {
        renderSvgToPng(buildBystanderRunSvg(i), path.join(C5_OUT, `c5_bystander_run_${String(i+1).padStart(2, '0')}.png`), 260, 360);
    }

    console.log('\n=== Building Cutscene 5 Bob Shock Animation (4 frames) ===');
    for (let i = 0; i < 4; i++) {
        renderSvgToPng(buildBobShockFrameSvg(i), path.join(C5_OUT, `c5_bob_shock_${String(i+1).padStart(2, '0')}.png`), 480, 480);
    }

    console.log('\n=== Building Cutscene 5 Bob Door Kick Animation (5 frames) ===');
    for (let i = 0; i < 5; i++) {
        renderSvgToPng(buildBobDoorFrameSvg(i), path.join(C5_OUT, `c5_bob_door_${String(i+1).padStart(2, '0')}.png`), 340, 480);
    }

    // Clean up 13 dummy tom files from cutscene5
    console.log('\n=== Removing 13 dummy Tom files from Cutscene 5 ===');
    const c5Files = fs.readdirSync(C5_OUT);
    for (const f of c5Files) {
        if (f.startsWith('c5_tom_')) {
            fs.unlinkSync(path.join(C5_OUT, f));
            console.log(`Deleted dummy: ${f}`);
        }
    }

    console.log('\nALL ANIMATION FRAMES BUILT SUCCESSFULLY!');
}

buildAll();
