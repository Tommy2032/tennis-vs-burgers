// tools/l2gfx/ambush.js - Level 2 ambush obstacles:
// 1) hover_burger_0..3: Burger on a sleek original hoverboard (slide under)
// 2) tumble_burger_0..7: Somersaulting tumbling burger low to the ground (jump over)
// 3) hint_arrow_down / hint_arrow_up: Short action hint badges for first showcase appearance
'use strict';
const L = require('./lib');
const { INK, f2 } = L;

const BUN_TOP = '#e8952e', BUN_HI = '#ffe3a6', BUN_SH = '#a85d1b', BUN_BOT = '#e19a42';
const PATTY = '#6e3b1f', PATTY_SH = '#4a2513';
const CHEESE = '#ffc632', CHEESE_HI = '#fff08a';
const LETTUCE = '#4fb33c', LET_HI = '#8ccf5c', LET_SH = '#2c6d22';
const LIMB_SKIN = '#f1c39d', LIMB_SH = '#cf9c78';
const GLOVE_WHITE = '#ffffff', GLOVE_SH = '#c3ccd8';
const SNEAKER = '#ffffff', SNEAKER_DARK = '#3c4550';
const LIME_BOARD = '#d8f03a', LIME_SH = '#8eb512', BOARD_WHITE = '#f4f6fa';
const HOVER_CYAN = '#52ffbf', HOVER_GLOW = '#22d3ee';

const ink = w => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

// ── 1. Hoverboard Burger (leap_high) ──────────────────────────────────────────────────────────
// Width 68, Height 52. Canvas S=4. Anchor at bottom center of board (34, 50).
function hoverBurgerSvg(frame) {
  const W = 68, H = 54;
  const bob = Math.sin(frame * Math.PI * 0.5) * 1.5;
  const capePhase = frame * 1.6;
  const cx = 34, boardY = 46;

  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W * 4}" height="${H * 4}" viewBox="0 0 ${W} ${H}">`;
  svg += `<defs>
    <linearGradient id="bunGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${BUN_HI}"/>
      <stop offset="35%" stop-color="${BUN_TOP}"/>
      <stop offset="100%" stop-color="${BUN_SH}"/>
    </linearGradient>
    <linearGradient id="patGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${PATTY}"/>
      <stop offset="100%" stop-color="${PATTY_SH}"/>
    </linearGradient>
    <linearGradient id="boardGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${BOARD_WHITE}"/>
      <stop offset="60%" stop-color="${LIME_BOARD}"/>
      <stop offset="100%" stop-color="${LIME_SH}"/>
    </linearGradient>
    <radialGradient id="hoverGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="40%" stop-color="${HOVER_CYAN}"/>
      <stop offset="100%" stop-color="${HOVER_CYAN}" stop-opacity="0"/>
    </radialGradient>
  </defs>`;

  // Cape-like lettuce fluttering behind the burger
  const capeL = `M ${cx - 16} ${22 + bob} Q ${cx - 24 + Math.sin(capePhase) * 2} ${24 + bob} ${cx - 30} ${18 + bob + Math.cos(capePhase) * 3} Q ${cx - 22} ${30 + bob} ${cx - 14} ${28 + bob} Z`;
  const capeR = `M ${cx + 16} ${22 + bob} Q ${cx + 24 - Math.sin(capePhase) * 2} ${24 + bob} ${cx + 30} ${18 + bob + Math.sin(capePhase) * 3} Q ${cx + 22} ${30 + bob} ${cx + 14} ${28 + bob} Z`;
  svg += `<path d="${capeL}" fill="${LET_SH}" ${ink(1.2)}/>`;
  svg += `<path d="${capeR}" fill="${LET_SH}" ${ink(1.2)}/>`;

  // Arms spread wide to sides - trying to grab across the path!
  // Left arm
  svg += `<path d="M ${cx - 15} ${24 + bob} Q ${cx - 22} ${22 + bob} ${cx - 26} ${25 + bob}" fill="none" stroke="${LIMB_SKIN}" stroke-width="4.5" stroke-linecap="round"/>`;
  svg += `<path d="M ${cx - 26} ${25 + bob} L ${cx - 29} ${26 + bob}" fill="none" stroke="${GLOVE_WHITE}" stroke-width="5" stroke-linecap="round"/>`;
  // Left glove (claws/fingers grabbing)
  svg += `<ellipse cx="${cx - 29}" cy="${26 + bob}" rx="3.5" ry="4" fill="${GLOVE_WHITE}" ${ink(1.2)}/>`;
  svg += `<path d="M ${cx - 32} ${24 + bob} Q ${cx - 30} ${26 + bob} ${cx - 32} ${28 + bob}" fill="none" stroke="${GLOVE_SH}" stroke-width="1.2"/>`;

  // Right arm
  svg += `<path d="M ${cx + 15} ${24 + bob} Q ${cx + 22} ${22 + bob} ${cx + 26} ${25 + bob}" fill="none" stroke="${LIMB_SKIN}" stroke-width="4.5" stroke-linecap="round"/>`;
  svg += `<path d="M ${cx + 26} ${25 + bob} L ${cx + 29} ${26 + bob}" fill="none" stroke="${GLOVE_WHITE}" stroke-width="5" stroke-linecap="round"/>`;
  // Right glove
  svg += `<ellipse cx="${cx + 29}" cy="${26 + bob}" rx="3.5" ry="4" fill="${GLOVE_WHITE}" ${ink(1.2)}/>`;
  svg += `<path d="M ${cx + 32} ${24 + bob} Q ${cx + 30} ${26 + bob} ${cx + 32} ${28 + bob}" fill="none" stroke="${GLOVE_SH}" stroke-width="1.2"/>`;

  // Legs planted on hoverboard
  const legY = boardY - 3;
  svg += `<path d="M ${cx - 9} ${34 + bob} L ${cx - 11} ${legY}" stroke="${LIMB_SKIN}" stroke-width="4" stroke-linecap="round"/>`;
  svg += `<path d="M ${cx + 9} ${34 + bob} L ${cx + 11} ${legY}" stroke="${LIMB_SKIN}" stroke-width="4" stroke-linecap="round"/>`;
  // Sneakers on deck
  svg += `<rect x="${cx - 15}" y="${legY - 2}" width="8" height="4" rx="2" fill="${SNEAKER}" ${ink(1.1)}/>`;
  svg += `<rect x="${cx + 7}" y="${legY - 2}" width="8" height="4" rx="2" fill="${SNEAKER}" ${ink(1.1)}/>`;

  // Burger Stack: Bottom Bun
  svg += `<path d="M ${cx - 17} ${30 + bob} Q ${cx - 18} ${35 + bob} ${cx - 12} ${36 + bob} L ${cx + 12} ${36 + bob} Q ${cx + 18} ${35 + bob} ${cx + 17} ${30 + bob} Z" fill="${BUN_BOT}" ${ink(1.4)}/>`;

  // Patty with grill ridges
  svg += `<rect x="${cx - 18}" y="${25 + bob}" width="36" height="6" rx="3" fill="url(#patGrad)" ${ink(1.4)}/>`;
  svg += `<line x1="${cx - 12}" y1="${27 + bob}" x2="${cx - 10}" y2="${29 + bob}" stroke="${PATTY_SH}" stroke-width="1.2"/>`;
  svg += `<line x1="${cx - 3}" y1="${27 + bob}" x2="${cx - 1}" y2="${29 + bob}" stroke="${PATTY_SH}" stroke-width="1.2"/>`;
  svg += `<line x1="${cx + 7}" y1="${27 + bob}" x2="${cx + 9}" y2="${29 + bob}" stroke="${PATTY_SH}" stroke-width="1.2"/>`;

  // Cheese drips
  svg += `<path d="M ${cx - 17} ${25 + bob} L ${cx + 17} ${25 + bob} L ${cx + 15} ${28 + bob} Q ${cx + 11} ${30 + bob} ${cx + 8} ${26 + bob} Q ${cx + 2} ${31 + bob} ${cx - 3} ${26 + bob} Q ${cx - 8} ${30 + bob} ${cx - 12} ${26 + bob} Z" fill="${CHEESE}" ${ink(1.1)}/>`;

  // Lettuce ruffled frill
  let letD = `M ${cx - 20} ${23 + bob}`;
  for (let k = 0; k <= 8; k++) {
    const lx = cx - 20 + k * 5;
    const wave = Math.sin(k * 1.5 + frame) * 1.5;
    letD += ` Q ${lx + 2.5} ${21 + wave + bob} ${lx + 5} ${23 + bob}`;
  }
  letD += ` L ${cx + 20} ${25 + bob} L ${cx - 20} ${25 + bob} Z`;
  svg += `<path d="${letD}" fill="${LETTUCE}" ${ink(1.2)}/>`;

  // Top bun dome
  svg += `<path d="M ${cx - 19} ${22 + bob} Q ${cx - 20} ${7 + bob} ${cx} ${6 + bob} Q ${cx + 20} ${7 + bob} ${cx + 19} ${22 + bob} Z" fill="url(#bunGrad)" ${ink(1.5)}/>`;

  // Sesame seeds
  const seeds = [[cx - 10, 11 + bob], [cx - 3, 9 + bob], [cx + 6, 10 + bob], [cx + 12, 13 + bob], [cx - 6, 15 + bob], [cx + 3, 16 + bob]];
  for (const [sx, sy] of seeds) {
    svg += `<ellipse cx="${sx}" cy="${sy}" rx="1.6" ry="1.0" fill="#fbf0d2" stroke="${INK}" stroke-width="0.6" transform="rotate(-15 ${sx} ${sy})"/>`;
  }

  // Angry Face: eyes peeking from under top bun
  const eyeY = 19 + bob;
  // Left eye
  svg += `<ellipse cx="${cx - 7}" cy="${eyeY}" rx="3.0" ry="2.2" fill="#ffffff" ${ink(1.0)}/>`;
  svg += `<circle cx="${cx - 6}" cy="${eyeY + 0.3}" r="1.3" fill="${INK}"/>`;
  svg += `<circle cx="${cx - 6.5}" cy="${eyeY - 0.4}" r="0.5" fill="#ffffff"/>`;
  // Right eye
  svg += `<ellipse cx="${cx + 7}" cy="${eyeY}" rx="3.0" ry="2.2" fill="#ffffff" ${ink(1.0)}/>`;
  svg += `<circle cx="${cx + 6}" cy="${eyeY + 0.3}" r="1.3" fill="${INK}"/>`;
  svg += `<circle cx="${cx + 5.5}" cy="${eyeY - 0.4}" r="0.5" fill="#ffffff"/>`;
  // Angry scowl brow lines
  svg += `<path d="M ${cx - 10} ${eyeY - 2.5} L ${cx - 4} ${eyeY - 1.2}" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>`;
  svg += `<path d="M ${cx + 10} ${eyeY - 2.5} L ${cx + 4} ${eyeY - 1.2}" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>`;

  // Hoverboard: Original sleek design, rounded ends, lime + white, dark outline
  // Board deck
  const bW = 24, bH = 5;
  svg += `<path d="M ${cx - bW} ${boardY} Q ${cx - bW - 3} ${boardY + 1} ${cx - bW} ${boardY + bH} L ${cx + bW} ${boardY + bH} Q ${cx + bW + 3} ${boardY + 1} ${cx + bW} ${boardY} Z" fill="url(#boardGrad)" ${ink(1.4)}/>`;
  // White aerodynamic topsheet stripe
  svg += `<path d="M ${cx - bW + 4} ${boardY + 1} L ${cx + bW - 4} ${boardY + 1}" stroke="${BOARD_WHITE}" stroke-width="1.8" stroke-linecap="round"/>`;
  // Black rubber foot-traction grip pads
  svg += `<rect x="${cx - 15}" y="${boardY + 0.5}" width="8" height="1.6" rx="0.8" fill="#2a2a2e"/>`;
  svg += `<rect x="${cx + 7}" y="${boardY + 0.5}" width="8" height="1.6" rx="0.8" fill="#2a2a2e"/>`;

  // Two glowing hover thruster pods underneath
  const padL = cx - 14, padR = cx + 14, podY = boardY + bH;
  // Pad mounts
  svg += `<rect x="${padL - 4}" y="${podY - 1}" width="8" height="2.5" rx="1.2" fill="${LIME_SH}" ${ink(1.0)}/>`;
  svg += `<rect x="${padR - 4}" y="${podY - 1}" width="8" height="2.5" rx="1.2" fill="${LIME_SH}" ${ink(1.0)}/>`;
  // Glowing hover emitter discs
  svg += `<ellipse cx="${padL}" cy="${podY + 1.5}" rx="3.5" ry="1.2" fill="#ffffff" stroke="${HOVER_CYAN}" stroke-width="1.2"/>`;
  svg += `<ellipse cx="${padR}" cy="${podY + 1.5}" rx="3.5" ry="1.2" fill="#ffffff" stroke="${HOVER_CYAN}" stroke-width="1.2"/>`;

  // Downward hover energy glow rings
  const pulse = (frame % 2 === 0 ? 1.0 : 0.7);
  svg += `<ellipse cx="${padL}" cy="${podY + 3}" rx="${4 * pulse}" ry="1.5" fill="none" stroke="${HOVER_CYAN}" stroke-width="1.0" opacity="${0.8 * pulse}"/>`;
  svg += `<ellipse cx="${padR}" cy="${podY + 3}" rx="${4 * pulse}" ry="1.5" fill="none" stroke="${HOVER_CYAN}" stroke-width="1.0" opacity="${0.8 * pulse}"/>`;

  svg += `</svg>`;
  return svg;
}

// ── 2. Tumbling Somersault Burger (leap_low) ──────────────────────────────────────────────────
// 8 continuous rotation frames (0° to 315°), compact ball rolling along the ground.
// Width 42, Height 42. Canvas S=4. Anchor at bottom center (21, 41).
function tumbleBurgerSvg(frame) {
  const W = 42, H = 42;
  const cx = 21, cy = 21;
  const angleDeg = frame * 45; // bun over patty somersault
  const rad = angleDeg * Math.PI / 180;

  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W * 4}" height="${H * 4}" viewBox="0 0 ${W} ${H}">`;
  svg += `<defs>
    <linearGradient id="tBunGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${BUN_HI}"/>
      <stop offset="40%" stop-color="${BUN_TOP}"/>
      <stop offset="100%" stop-color="${BUN_SH}"/>
    </linearGradient>
  </defs>`;

  // Draw curled-up burger inside rotated coordinate system about (cx, cy)
  svg += `<g transform="rotate(${angleDeg} ${cx} ${cy})">`;

  // Curled bottom bun
  svg += `<path d="M ${cx - 15} ${cy + 7} Q ${cx - 16} ${cy + 15} ${cx} ${cy + 16} Q ${cx + 16} ${cy + 15} ${cx + 15} ${cy + 7} Z" fill="${BUN_BOT}" ${ink(1.4)}/>`;

  // Patty
  svg += `<rect x="${cx - 16}" y="${cy + 2}" width="32" height="6" rx="3" fill="${PATTY}" ${ink(1.4)}/>`;
  svg += `<line x1="${cx - 10}" y1="${cy + 4}" x2="${cx - 8}" y2="${cy + 6}" stroke="${PATTY_SH}" stroke-width="1.2"/>`;
  svg += `<line x1="${cx + 4}" y1="${cy + 4}" x2="${cx + 6}" y2="${cy + 6}" stroke="${PATTY_SH}" stroke-width="1.2"/>`;

  // Melted Cheese
  svg += `<path d="M ${cx - 15} ${cy + 2} L ${cx + 15} ${cy + 2} L ${cx + 13} ${cy + 5} Q ${cx + 7} ${cy + 7} ${cx} ${cy + 4} Q ${cx - 7} ${cy + 7} ${cx - 13} ${cy + 4} Z" fill="${CHEESE}" ${ink(1.1)}/>`;

  // Curled lettuce
  svg += `<path d="M ${cx - 17} ${cy - 1} Q ${cx - 10} ${cy + 2} ${cx} ${cy - 1} Q ${cx + 10} ${cy + 2} ${cx + 17} ${cy - 1} L ${cx + 16} ${cy + 2} L ${cx - 16} ${cy + 2} Z" fill="${LETTUCE}" ${ink(1.2)}/>`;

  // Curled Top Bun Dome
  svg += `<path d="M ${cx - 16} ${cy - 1} Q ${cx - 17} ${cy - 16} ${cx} ${cy - 16} Q ${cx + 17} ${cy - 16} ${cx + 16} ${cy - 1} Z" fill="url(#tBunGrad)" ${ink(1.5)}/>`;

  // Sesame seeds
  const seeds = [[cx - 8, cy - 10], [cx, cy - 12], [cx + 8, cy - 9], [cx - 4, cy - 6], [cx + 5, cy - 5]];
  for (const [sx, sy] of seeds) {
    svg += `<ellipse cx="${sx}" cy="${sy}" rx="1.4" ry="0.8" fill="#fbf0d2" stroke="${INK}" stroke-width="0.5" transform="rotate(-15 ${sx} ${sy})"/>`;
  }

  // Curled arms wrapping tightly around bun
  svg += `<path d="M ${cx - 14} ${cy + 2} Q ${cx - 18} ${cy - 5} ${cx - 12} ${cy - 9}" fill="none" stroke="${LIMB_SKIN}" stroke-width="3.5" stroke-linecap="round"/>`;
  svg += `<circle cx="${cx - 12}" cy="${cy - 9}" r="2.4" fill="${GLOVE_WHITE}" ${ink(1.0)}/>`;
  svg += `<path d="M ${cx + 14} ${cy + 2} Q ${cx + 18} ${cy - 5} ${cx + 12} ${cy - 9}" fill="none" stroke="${LIMB_SKIN}" stroke-width="3.5" stroke-linecap="round"/>`;
  svg += `<circle cx="${cx + 12}" cy="${cy - 9}" r="2.4" fill="${GLOVE_WHITE}" ${ink(1.0)}/>`;

  // Tucked knees & sneakers curled underneath
  svg += `<ellipse cx="${cx - 6}" cy="${cy + 13}" rx="3.5" ry="2.2" fill="${SNEAKER}" ${ink(1.1)}/>`;
  svg += `<ellipse cx="${cx + 6}" cy="${cy + 13}" rx="3.5" ry="2.2" fill="${SNEAKER}" ${ink(1.1)}/>`;

  // Face peeking out: clear & angry when upright / facing player (frames 0, 1, 7)
  const eyeY = cy - 3;
  svg += `<ellipse cx="${cx - 5.5}" cy="${eyeY}" rx="2.5" ry="1.8" fill="#ffffff" ${ink(0.9)}/>`;
  svg += `<circle cx="${cx - 4.8}" cy="${eyeY + 0.2}" r="1.1" fill="${INK}"/>`;
  svg += `<ellipse cx="${cx + 5.5}" cy="${eyeY}" rx="2.5" ry="1.8" fill="#ffffff" ${ink(0.9)}/>`;
  svg += `<circle cx="${cx + 4.8}" cy="${eyeY + 0.2}" r="1.1" fill="${INK}"/>`;
  svg += `<path d="M ${cx - 8} ${eyeY - 2.2} L ${cx - 3} ${eyeY - 1}" stroke="${INK}" stroke-width="1.2" stroke-linecap="round"/>`;
  svg += `<path d="M ${cx + 8} ${eyeY - 2.2} L ${cx + 3} ${eyeY - 1}" stroke="${INK}" stroke-width="1.2" stroke-linecap="round"/>`;

  svg += `</g>`;
  svg += `</svg>`;
  return svg;
}

// ── 3. Showcase Hint Icons ────────────────────────────────────────────────────────────────────
// Down-arrow badge (slide) and Up-arrow badge (jump)
function hintArrowSvg(dir) {
  const W = 28, H = 28;
  const isDown = dir === 'down';
  const arrowCol = isDown ? LIME_BOARD : '#ffc72e';
  const arrowHi = isDown ? '#ffffff' : '#fff08a';
  const arrowSh = isDown ? LIME_SH : '#d89a14';

  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W * 4}" height="${H * 4}" viewBox="0 0 ${W} ${H}">`;
  svg += `<defs>
    <radialGradient id="badgeGrad" cx="50%" cy="40%" r="60%">
      <stop offset="0%" stop-color="#24334a"/>
      <stop offset="100%" stop-color="#141c28"/>
    </radialGradient>
    <linearGradient id="arrowGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${arrowHi}"/>
      <stop offset="40%" stop-color="${arrowCol}"/>
      <stop offset="100%" stop-color="${arrowSh}"/>
    </linearGradient>
  </defs>`;

  // Rounded shield / bubble badge
  svg += `<rect x="2" y="2" width="24" height="24" rx="8" fill="url(#badgeGrad)" ${ink(1.6)}/>`;
  svg += `<rect x="3.5" y="3.5" width="21" height="21" rx="6.5" fill="none" stroke="#3b5072" stroke-width="1.0"/>`;

  // Chunky cartoon arrow
  const cx = 14;
  let d;
  if (isDown) {
    // Arrow pointing down
    d = `M ${cx - 3.5} 7 L ${cx + 3.5} 7 L ${cx + 3.5} 13.5 L ${cx + 8} 13.5 L ${cx} 21.5 L ${cx - 8} 13.5 L ${cx - 3.5} 13.5 Z`;
  } else {
    // Arrow pointing up
    d = `M ${cx} 6.5 L ${cx + 8} 14.5 L ${cx + 3.5} 14.5 L ${cx + 3.5} 21 L ${cx - 3.5} 21 L ${cx - 3.5} 14.5 L ${cx - 8} 14.5 Z`;
  }
  svg += `<path d="${d}" fill="url(#arrowGrad)" ${ink(1.4)}/>`;

  svg += `</svg>`;
  return svg;
}

function sprites() {
  const out = [];
  const S = 4; // Atlas scale: 4 atlas px per design px

  // 1) Hoverboard burger frames 0..3
  for (let i = 0; i < 4; i++) {
    out.push({
      name: 'hover_burger_' + i,
      S,
      svg: hoverBurgerSvg(i),
      anchor: [34 * S, 51.5 * S] // Anchor at base of board
    });
  }

  // 2) Tumbling burger frames 0..7
  for (let i = 0; i < 8; i++) {
    out.push({
      name: 'tumble_burger_' + i,
      S,
      svg: tumbleBurgerSvg(i),
      anchor: [21 * S, 37.5 * S] // Anchor at ground contact point of tumbling ball
    });
  }

  // 3) Hint icons
  out.push({
    name: 'hint_arrow_down',
    S,
    svg: hintArrowSvg('down'),
    anchor: [14 * S, 26 * S]
  });

  out.push({
    name: 'hint_arrow_up',
    S,
    svg: hintArrowSvg('up'),
    anchor: [14 * S, 26 * S]
  });

  return out;
}

module.exports = { sprites };
