// l2art/hero.js - the hero of Level 2 drawn as vector shapes (design canvas 42 x 46, feet on y = 44, body centre x = 19),
// then rasterised / quantised by raster.js. Back view for the run (10 frames), jump (3), slide (2), stumble (2); front view
// (2) for the eat sequence. Three skins share the poses: tom, bob7 (the big guy), stacey.
const R = require('./raster');

const HW = 42, HH = 46, HCX = 19, HF = 44;

const SKINS = {
  tom: {
    hair: ['#8A6249', '#6B5040', '#4A3529'], skin: ['#F9D6B6', '#F1C39D', '#CF9C78'], shirt: ['#FFFFFF', '#F3F1EC', '#C9C3B8'],
    bottom: ['#33694A', '#224A36', '#163426'], band: ['#7FE0D0', '#43C3B1', '#2A8C7E'], frame: ['#F06A62', '#D8413A', '#9E2A25'],
    shoe: ['#FFFFFF', '#E9EEF5', '#9FAABB'], sock: '#E9EEF5', width: 1, skirt: false, longHair: false, trim: null,
  },
  bob7: {
    hair: ['#8A6249', '#6B5040', '#4A3529'], skin: ['#F9D6B6', '#F1C39D', '#CF9C78'], shirt: ['#FFFFFF', '#F3F1EC', '#C9C3B8'],
    bottom: ['#2A8C7E', '#1F6B62', '#163426'], band: ['#7FE0D0', '#43C3B1', '#2A8C7E'], frame: ['#F06A62', '#D8413A', '#9E2A25'],
    shoe: ['#FFFFFF', '#E9EEF5', '#9FAABB'], sock: '#E9EEF5', width: 1.3, skirt: false, longHair: false, trim: '#43C3B1',
  },
  stacey: {
    hair: ['#A5765A', '#8A6249', '#6B5040'], skin: ['#F9D6B6', '#F1C39D', '#CF9C78'], shirt: ['#FFFFFF', '#F3F1EC', '#C9C3B8'],
    bottom: ['#F06A62', '#D8413A', '#9E2A25'], band: ['#FFC72E', '#FFB02E', '#C97E0C'], frame: ['#F06A62', '#D8413A', '#9E2A25'],
    shoe: ['#FFFFFF', '#E9EEF5', '#9FAABB'], sock: '#FFFFFF', width: 0.9, skirt: true, longHair: true, trim: null,
  },
};

const f = n => +n.toFixed(2);
const grad = (id, stops, x1 = 0, y1 = 0, x2 = 1, y2 = 0) =>
  `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a !== undefined ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`;
const rgrad = (id, cx, cy, r, stops) =>
  `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</radialGradient>`;

// pose: bob, crouch, shirtH, lean (deg), sway (x px), legs [{dx, lift, sole}], hands [{dx, dy, front}], band (flap), racket { ang, dx, dy },
//       front (face view), arms 'down' | 'up'
function heroSvg(skinId, pose = {}) {
  const S = SKINS[skinId], w = S.width;
  const bob = pose.bob || 0, cr = pose.crouch || 0, shH = pose.shirtH || 12, sway = pose.sway || 0;
  const hip = HF - 13 - bob + cr;                          // last row of the shorts
  const shTop = hip - 5 - shH;
  const hcy = shTop - 6.6;                                 // head centre
  const cx = HCX;
  const front = !!pose.front;
  const defs = [
    grad('shirt', [[0, S.shirt[0]], [0.45, S.shirt[1]], [1, S.shirt[2]]]),
    grad('bottom', [[0, S.bottom[0]], [0.55, S.bottom[1]], [1, S.bottom[2]]]),
    grad('legL', [[0, S.skin[0]], [0.5, S.skin[1]], [1, S.skin[2]]]),
    grad('skinH', [[0, S.skin[0]], [0.55, S.skin[1]], [1, S.skin[2]]]),
    grad('skinV', [[0, S.skin[0]], [1, S.skin[2]]], 0, 0, 0, 1),
    grad('band', [[0, S.band[0]], [0.5, S.band[1]], [1, S.band[2]]], 0, 0, 0, 1),
    grad('frame', [[0, S.frame[0]], [0.5, S.frame[1]], [1, S.frame[2]]], 0, 0, 1, 1),
    grad('shoe', [[0, S.shoe[0]], [0.6, S.shoe[1]], [1, S.shoe[2]]], 0, 0, 1, 1),
    rgrad('hair', 0.32, 0.28, 0.85, [[0, S.hair[0]], [0.5, S.hair[1]], [1, S.hair[2]]]),
    rgrad('face', 0.35, 0.3, 0.9, [[0, S.skin[0]], [0.6, S.skin[1]], [1, S.skin[2]]]),
  ].join('');
  let b = '';
  const ink = '#2A313A';

  // ---- legs
  const legs = pose.legs || [{ lift: 0 }, { lift: 0 }];
  const legSvg = [];
  legs.forEach((g, i) => {
    if (g.hidden) return;
    const side = i === 0 ? -1 : 1;
    const hx = cx + side * 2.6 * w, hy = hip + 0.5;
    const lift = g.lift || 0, dx = (g.dx || 0) + side * 0.4 * (lift / 7);
    const fx = hx + dx, fy = HF - lift - 2.2;              // ankle
    const sole = g.sole !== undefined ? g.sole : lift >= 3;
    const kneeX = (hx + fx) / 2 + side * 0.5 * (lift / 7) + (g.kx || 0), kneeY = (hy + fy) / 2;
    let s = `<path d="M${f(hx)} ${f(hy)} Q${f(kneeX)} ${f(kneeY)} ${f(fx)} ${f(fy)}" fill="none" stroke="${S.skin[1]}" stroke-width="${f(4.1 * w)}" stroke-linecap="round"/>`;
    s += `<path d="M${f(hx - side * 0.9)} ${f(hy + 1)} Q${f(kneeX - side * 0.9)} ${f(kneeY)} ${f(fx - side * 0.9)} ${f(fy)}" fill="none" stroke="${S.skin[0]}" stroke-width="1.1" stroke-linecap="round" opacity="0.8"/>`;
    s += `<path d="M${f(hx + side * 0.9)} ${f(hy + 1)} Q${f(kneeX + side * 0.9)} ${f(kneeY)} ${f(fx + side * 0.9)} ${f(fy)}" fill="none" stroke="${S.skin[2]}" stroke-width="0.8" stroke-linecap="round" opacity="0.7"/>`;
    s += `<path d="M${f(fx - 1.7 * w)} ${f(fy - 0.5)} L${f(fx + 1.7 * w)} ${f(fy - 0.5)}" stroke="${S.sock}" stroke-width="2.1" opacity="0.95"/>`;   // sock
    if (sole) {                                           // kicked back: the sole faces the camera
      s += `<rect x="${f(fx - 2.9 * w)}" y="${f(fy + 0.3)}" width="${f(5.8 * w)}" height="4.2" rx="1.6" fill="#56616D"/>`;
      s += `<rect x="${f(fx - 2.9 * w)}" y="${f(fy + 0.3)}" width="${f(5.8 * w)}" height="1.5" rx="0.7" fill="#FFFFFF"/>`;          // the sole flashes in the moonlight
      s += `<path d="M${f(fx - 1.9)} ${f(fy + 2.4)} h3.8 M${f(fx - 1.9)} ${f(fy + 3.4)} h3.8" stroke="#9FAABB" stroke-width="0.5"/><circle cx="${f(fx)}" cy="${f(fy + 3.9)}" r="0.5" fill="#2A313A"/>`;
    } else {                                              // planted: the heel of the shoe
      s += `<rect x="${f(fx - 2.6 * w)}" y="${f(fy + 0.2)}" width="${f(5.2 * w)}" height="2.8" rx="1.3" fill="url(#shoe)"/>`;
      s += `<rect x="${f(fx - 2.6 * w)}" y="${f(fy + 2.6)}" width="${f(5.2 * w)}" height="0.9" rx="0.4" fill="#3C4550"/>`;
    }
    legSvg.push(s);
  });
  b += legSvg.join('');

  // the upper body leans / sways as one group around the hips
  let up = '';
  const lean = pose.lean || 0;

  // ---- arms (behind the torso when swung forward)
  const hands = pose.hands || [{}, {}];
  const handPos = [null, null];
  const arm = (i, behind) => {
    const h = hands[i] || {};
    if (!!h.front !== behind) return '';
    const side = i === 0 ? -1 : 1;
    const sx = cx + side * 8.6 * w, sy = shTop + 2.8;
    const hx = sx + (h.dx || 0) + side * 0.6, hy = sy + 9.5 + (h.dy || 0);
    handPos[i] = [hx, hy];
    const bend = 1.6 + Math.abs(h.dy || 0) * 0.14, ex = (sx + hx) / 2 + side * bend, ey = (sy + hy) / 2 - (h.dy || 0) * 0.08;
    let s = `<path d="M${f(sx)} ${f(sy)} L${f(ex)} ${f(ey)}" fill="none" stroke="${S.skin[1]}" stroke-width="${f(3.1 * w)}" stroke-linecap="round"/>`;
    s += `<path d="M${f(ex)} ${f(ey)} L${f(hx)} ${f(hy)}" fill="none" stroke="${S.skin[1]}" stroke-width="${f(2.6 * w)}" stroke-linecap="round"/>`;
    s += `<path d="M${f(sx - 0.7)} ${f(sy + 1)} L${f(ex - 0.7)} ${f(ey)} L${f(hx - 0.6)} ${f(hy)}" fill="none" stroke="${S.skin[0]}" stroke-width="0.9" stroke-linecap="round" opacity="0.85"/>`;
    s += `<path d="M${f(ex + 0.9)} ${f(ey + 0.4)} L${f(hx + 0.8)} ${f(hy - 0.6)}" fill="none" stroke="${S.skin[2]}" stroke-width="0.8" stroke-linecap="round" opacity="0.8"/>`;
    s += `<circle cx="${f(ex)}" cy="${f(ey)}" r="1.3" fill="${S.skin[1]}"/>`;
    s += `<ellipse cx="${f(hx)}" cy="${f(hy)}" rx="1.9" ry="2.1" fill="url(#face)"/><path d="M${f(hx + side * 1.6)} ${f(hy - 0.6)} q${f(side * 0.9)} 0.8 ${f(side * 0.3)} 1.9" stroke="${S.skin[2]}" stroke-width="0.7" fill="none" stroke-linecap="round"/>`;
    s += `<path d="M${f(sx - side * 1.2)} ${f(sy - 1.8)} L${f(sx + side * 0.8)} ${f(sy + 3.4)}" stroke="${S.shirt[side < 0 ? 0 : 1]}" stroke-width="${f(4.0 * w)}" stroke-linecap="round"/>`;   // sleeve
    s += `<path d="M${f(sx - side * 0.2)} ${f(sy + 3.2)} h${f(2.4 * side)}" stroke="${S.shirt[2]}" stroke-width="0.7" opacity="0.8"/>`;
    return s;
  };
  up += arm(0, true) + arm(1, true);

  // ---- shorts / skirt
  if (S.skirt) {
    up += `<path d="M${f(cx - 6.5)} ${f(hip - 5.5)} L${f(cx + 6.5)} ${f(hip - 5.5)} L${f(cx + 9.4)} ${f(hip + 3.2)} Q${f(cx)} ${f(hip + 4.6)} ${f(cx - 9.4)} ${f(hip + 3.2)} Z" fill="url(#bottom)"/>`;
    for (const k of [-5, -2.2, 0.6, 3.4, 6]) up += `<path d="M${f(cx + k * 0.7)} ${f(hip - 4.5)} L${f(cx + k * 1.18)} ${f(hip + 3.6)}" stroke="${S.bottom[2]}" stroke-width="0.5" opacity="0.7"/>`;
    up += `<path d="M${f(cx - 9.2)} ${f(hip + 3.1)} Q${f(cx)} ${f(hip + 4.4)} ${f(cx + 9.2)} ${f(hip + 3.1)}" fill="none" stroke="${S.bottom[0]}" stroke-width="0.6"/>`;
  } else {
    up += `<path d="M${f(cx - 7 * w)} ${f(hip - 5.4)} L${f(cx + 7 * w)} ${f(hip - 5.4)} L${f(cx + 6.8 * w)} ${f(hip + 3.2)} L${f(cx + 0.5)} ${f(hip + 3.2)} L${f(cx)} ${f(hip + 0.4)} L${f(cx - 0.5)} ${f(hip + 3.2)} L${f(cx - 6.8 * w)} ${f(hip + 3.2)} Z" fill="url(#bottom)"/>`;
    up += `<path d="M${f(cx - 6.8 * w)} ${f(hip - 4.6)} Q${f(cx)} ${f(hip - 3.6)} ${f(cx + 6.8 * w)} ${f(hip - 4.6)}" fill="none" stroke="${S.bottom[2]}" stroke-width="0.9" opacity="0.8"/>`;   // waistband shadow
    up += `<path d="M${f(cx - 3.5 * w)} ${f(hip - 2)} q1 2 0.4 3.6 M${f(cx + 3.8 * w)} ${f(hip - 2.4)} q-0.8 2 -0.2 4" fill="none" stroke="${S.bottom[2]}" stroke-width="0.5" opacity="0.7"/>`;   // folds
  }
  // ---- shirt: shoulders narrow to the waist, folds, shoulder blades, spine
  const sw = 8.2 * w, ww = 6.6 * w;
  up += `<path d="M${f(cx - sw)} ${f(shTop + 1.2)} Q${f(cx - sw)} ${f(shTop - 0.2)} ${f(cx - sw + 2)} ${f(shTop - 0.4)} L${f(cx + sw - 2)} ${f(shTop - 0.4)} Q${f(cx + sw)} ${f(shTop - 0.2)} ${f(cx + sw)} ${f(shTop + 1.2)} L${f(cx + ww)} ${f(hip - 4.6)} L${f(cx - ww)} ${f(hip - 4.6)} Z" fill="url(#shirt)"/>`;
  up += `<path d="M${f(cx)} ${f(shTop + 1.5)} L${f(cx + 0.2)} ${f(hip - 5)}" stroke="${S.shirt[2]}" stroke-width="0.55" opacity="0.8"/>`;      // spine crease
  const fo = pose.fold || 0;                                // the folds swing with the stride
  up += `<path d="M${f(cx - 4.6 * w)} ${f(shTop + 3)} q${f(-1.6 - fo * 1.2)} 3 ${f(fo * 0.8)} 6 M${f(cx + 4.4 * w)} ${f(shTop + 3.4)} q${f(1.4 - fo * 1.2)} 3 ${f(fo * 0.8)} 5.6" fill="none" stroke="${S.shirt[2]}" stroke-width="0.7" opacity="0.8"/>`;   // shoulder blade folds
  up += `<path d="M${f(cx - 5.5 * w)} ${f(hip - 7.4 + fo)} q5 ${f(1.6 - fo * 1.4)} ${f(11 * w)} ${f(0.2 + fo * 1.2)}" fill="none" stroke="${S.shirt[2]}" stroke-width="0.65" opacity="0.7"/>`;
  up += `<path d="M${f(cx - 3 * w)} ${f(hip - 9.6 - fo * 0.6)} q4 ${f(1.2 + fo)} ${f(7 * w)} ${f(-0.4)}" fill="none" stroke="${S.shirt[1]}" stroke-width="0.5" opacity="0.8"/>`;
  up += `<path d="M${f(cx - sw + 0.4)} ${f(shTop + 1.4)} L${f(cx - ww + 0.2)} ${f(hip - 4.8)}" stroke="#E9EEF5" stroke-width="0.8" opacity="0.95"/>`;   // moon rim on the left side
  up += `<path d="M${f(cx + sw - 0.6)} ${f(shTop + 1.8)} L${f(cx + ww - 0.4)} ${f(hip - 4.8)}" stroke="#9FAABB" stroke-width="0.9" opacity="0.8"/>`;
  up += `<path d="M${f(cx - sw + 0.6)} ${f(shTop + 0.6)} L${f(cx + sw - 0.6)} ${f(shTop + 0.6)}" stroke="#FFFFFF" stroke-width="0.7" opacity="0.7"/>`;   // shoulder light
  up += `<path d="M${f(cx - ww)} ${f(hip - 5.2)} L${f(cx + ww)} ${f(hip - 5.2)}" stroke="${S.shirt[2]}" stroke-width="0.9"/>`;                      // hem shadow
  if (S.trim) up += `<path d="M${f(cx - ww)} ${f(hip - 5.6)} L${f(cx + ww)} ${f(hip - 5.6)}" stroke="${S.trim}" stroke-width="1.2"/>`;

  // ---- long hair behind the shoulders (stacey)
  if (S.longHair && !front) {
    up += `<path d="M${f(cx - 5.4)} ${f(hcy + 2)} Q${f(cx - 7.2)} ${f(shTop + 7)} ${f(cx - 4)} ${f(shTop + 10.5)} Q${f(cx)} ${f(shTop + 12)} ${f(cx + 4)} ${f(shTop + 10.5)} Q${f(cx + 7.2)} ${f(shTop + 7)} ${f(cx + 5.4)} ${f(hcy + 2)} Z" fill="url(#hair)"/>`;
    up += `<path d="M${f(cx - 2.6)} ${f(shTop + 2)} q-0.8 4 0 8 M${f(cx + 0.4)} ${f(shTop + 2)} q0.8 4 0 8.6 M${f(cx + 3.2)} ${f(shTop + 2.4)} q0.6 3.4 0 7" fill="none" stroke="${S.hair[2]}" stroke-width="0.55" opacity="0.8"/>`;
  }

  // ---- neck
  up += `<rect x="${f(cx - 1.9)}" y="${f(shTop - 2.2)}" width="3.8" height="3" rx="1" fill="${S.skin[2]}"/>`;

  // ---- head
  const hr = 5.6;
  if (front) {
    up += `<circle cx="${cx}" cy="${f(hcy)}" r="${hr}" fill="url(#face)"/>`;
    up += `<path d="M${f(cx - hr)} ${f(hcy - 0.4)} Q${f(cx - hr)} ${f(hcy - hr)} ${cx} ${f(hcy - hr)} Q${f(cx + hr)} ${f(hcy - hr)} ${f(cx + hr)} ${f(hcy - 0.4)} Q${f(cx + 3)} ${f(hcy - 2.4)} ${f(cx + 1)} ${f(hcy - 2.1)} Q${f(cx - 2)} ${f(hcy - 3)} ${f(cx - 4)} ${f(hcy - 1.6)} Z" fill="url(#hair)"/>`;
    up += `<path d="M${f(cx - 5.3)} ${f(hcy - 1.8)} Q${cx} ${f(hcy - 0.4)} ${f(cx + 5.3)} ${f(hcy - 1.8)}" fill="none" stroke="url(#band)" stroke-width="1.8"/>`;
    for (const dx of [-2.3, 2.3]) {
      up += `<ellipse cx="${f(cx + dx)}" cy="${f(hcy + 1.5)}" rx="1.35" ry="1.7" fill="#FFFFFF"/><circle cx="${f(cx + dx + (dx < 0 ? 0.2 : -0.2))}" cy="${f(hcy + 1.8)}" r="0.85" fill="#1F150E"/><circle cx="${f(cx + dx - 0.3)}" cy="${f(hcy + 1.3)}" r="0.3" fill="#FFFFFF"/>`;
    }
    up += `<path d="M${f(cx - 3.8)} ${f(hcy + 0.2)} l2.4 0.5 M${f(cx + 3.8)} ${f(hcy + 0.2)} l-2.4 0.5" stroke="#4A3529" stroke-width="0.55"/>`;
    up += `<ellipse cx="${cx}" cy="${f(hcy + 4)}" rx="1.4" ry="1.1" fill="#9E2A25"/><ellipse cx="${cx}" cy="${f(hcy + 4.4)}" rx="0.7" ry="0.4" fill="#F06A62"/>`;
    up += `<circle cx="${f(cx - 4)}" cy="${f(hcy + 3.2)}" r="0.9" fill="#F06A62" opacity="0.45"/><circle cx="${f(cx + 4)}" cy="${f(hcy + 3.2)}" r="0.9" fill="#F06A62" opacity="0.35"/>`;
  } else {
    up += `<ellipse cx="${f(cx - hr + 0.1)}" cy="${f(hcy + 0.8)}" rx="0.9" ry="1.5" fill="${S.skin[1]}"/><ellipse cx="${f(cx + hr - 0.1)}" cy="${f(hcy + 0.8)}" rx="0.9" ry="1.5" fill="${S.skin[2]}"/>`;   // ears
    up += `<ellipse cx="${cx}" cy="${f(hcy + 4.4)}" rx="2.6" ry="1.3" fill="${S.skin[2]}"/>`;                      // nape
    up += `<circle cx="${cx}" cy="${f(hcy)}" r="${hr}" fill="url(#hair)"/>`;
    // hair strands / highlights on the lit upper left
    up += `<path d="M${f(cx - 3.6)} ${f(hcy - 3)} Q${f(cx - 1)} ${f(hcy - 4.6)} ${f(cx + 1.6)} ${f(hcy - 4.2)}" fill="none" stroke="${S.hair[0]}" stroke-width="0.8" stroke-linecap="round" opacity="0.95"/>`;
    up += `<path d="M${f(cx - 4.4)} ${f(hcy - 0.4)} Q${f(cx - 4)} ${f(hcy - 2.4)} ${f(cx - 2.6)} ${f(hcy - 3.4)}" fill="none" stroke="#B88B6C" stroke-width="0.5" opacity="0.7"/>`;
    up += `<path d="M${f(cx + 0.4)} ${f(hcy - 2.8)} Q${f(cx + 2.6)} ${f(hcy - 1.4)} ${f(cx + 2.4)} ${f(hcy + 2.2)} M${f(cx - 1.8)} ${f(hcy - 1.8)} Q${f(cx - 1.6)} ${f(hcy + 1)} ${f(cx - 2.6)} ${f(hcy + 3.2)}" fill="none" stroke="${S.hair[2]}" stroke-width="0.55" opacity="0.8"/>`;
    for (const [ax, ay, bx, by, c, wd, op] of [[-4.8, 1.6, -3.2, -3.6, S.hair[0], 0.7, 0.9], [-2.2, 3.4, -1.4, -4.4, S.hair[0], 0.6, 0.8], [1.4, 3.6, 1.6, -4.2, S.hair[1], 0.6, 0.9], [3.8, 2.4, 3.4, -2.8, S.hair[2], 0.7, 0.9], [-0.4, 3.8, 0.2, -4.6, '#B88B6C', 0.45, 0.8]])
      up += `<path d="M${f(cx + ax)} ${f(hcy + ay)} Q${f(cx + (ax + bx) / 2 - 0.9)} ${f(hcy + (ay + by) / 2)} ${f(cx + bx)} ${f(hcy + by)}" fill="none" stroke="${c}" stroke-width="${wd}" stroke-linecap="round" opacity="${op}"/>`;
    // headband across the back of the head, the knot with two tails on the right
    up += `<path d="M${f(cx - 5.4)} ${f(hcy - 0.9)} Q${cx} ${f(hcy + 1.5)} ${f(cx + 5.4)} ${f(hcy - 0.9)}" fill="none" stroke="url(#band)" stroke-width="1.9"/>`;
    up += `<path d="M${f(cx - 5)} ${f(hcy - 0.5)} Q${cx} ${f(hcy + 1.9)} ${f(cx + 5)} ${f(hcy - 0.5)}" fill="none" stroke="${S.band[2]}" stroke-width="0.6" opacity="0.9"/><path d="M${f(cx - 5.2)} ${f(hcy - 1.4)} Q${cx} ${f(hcy + 0.9)} ${f(cx + 5.2)} ${f(hcy - 1.4)}" fill="none" stroke="${S.band[0]}" stroke-width="0.5" opacity="0.9"/>`;   // fold shading + highlight
    const fl = pose.band || 0;
    up += `<circle cx="${f(cx + 3.4)}" cy="${f(hcy + 0.7)}" r="0.9" fill="${S.band[1]}"/>`;
    up += `<path d="M${f(cx + 3.5)} ${f(hcy + 1)} q1.4 1.4 ${f(2.2 + fl * 0.4)} ${f(3 - fl * 1.4)}" fill="none" stroke="${S.band[1]}" stroke-width="1.0" stroke-linecap="round"/>`;
    up += `<path d="M${f(cx + 3.3)} ${f(hcy + 1)} q0.2 2 ${f(1.6 + fl * 0.3)} ${f(3.2 - fl)}" fill="none" stroke="${S.band[2]}" stroke-width="0.9" stroke-linecap="round"/>`;
    // moonlit rim along the upper-left edge of the hair
    up += `<path d="M${f(cx - 5.2)} ${f(hcy + 0.5)} A${hr} ${hr} 0 0 1 ${f(cx - 0.6)} ${f(hcy - hr + 0.1)}" fill="none" stroke="#9FAABB" stroke-width="0.55" opacity="0.75"/>`;
  }

  // ---- arms swung forward drawn in front of the torso, then the racket
  up += arm(0, false) + arm(1, false);
  const rhand = handPos[front ? 0 : 1];
  if (rhand && pose.racket !== false) {
    const r = pose.racket || {};
    const dir = front ? -1 : 1, ang = (r.ang || 0) * dir;
    const gx = rhand[0], gy = rhand[1];
    const cxr = gx + 3.4 * dir + (r.dx || 0), cyr = gy - 9.6 + (r.dy || 0);
    let s = `<g transform="rotate(${ang} ${f(gx)} ${f(gy)})">`;
    s += `<path d="M${f(gx)} ${f(gy)} L${f(cxr - 0.8 * dir)} ${f(cyr + 4.6)}" stroke="#2A313A" stroke-width="1.4" stroke-linecap="round"/>`;
    s += `<path d="M${f(gx)} ${f(gy)} L${f(cxr - 0.8 * dir)} ${f(cyr + 4.6)}" stroke="#56616D" stroke-width="0.4" stroke-linecap="round"/>`;
    s += `<ellipse cx="${f(cxr)}" cy="${f(cyr)}" rx="4.2" ry="5.4" fill="#3C4550"/>`;
    for (let k = -2; k <= 2; k++) s += `<path d="M${f(cxr + k * 1.45)} ${f(cyr - 5)} L${f(cxr + k * 1.45)} ${f(cyr + 5)}" stroke="#E9EEF5" stroke-width="0.5" opacity="0.95"/>`;
    for (let k = -3; k <= 3; k++) s += `<path d="M${f(cxr - 4.2)} ${f(cyr + k * 1.45)} L${f(cxr + 4.2)} ${f(cyr + k * 1.45)}" stroke="#C3CCD8" stroke-width="0.5" opacity="0.95"/>`;
    s += `<path d="M${f(gx - 0.4)} ${f(gy - 1.2)} l0.8 -2 M${f(gx - 0.4)} ${f(gy - 2.6)} l0.8 -2" stroke="#9FAABB" stroke-width="0.4"/>`;
    s += `<ellipse cx="${f(cxr)}" cy="${f(cyr)}" rx="4.2" ry="5.4" fill="none" stroke="url(#frame)" stroke-width="1.5"/>`;
    s += `<path d="M${f(cxr - 3.6)} ${f(cyr - 1.5)} A4.1 5.3 0 0 1 ${f(cxr - 1)} ${f(cyr - 5)}" fill="none" stroke="#FFC9C2" stroke-width="0.45" opacity="0.85"/>`;   // rim light on the frame
    s += `<circle cx="${f(gx)}" cy="${f(gy)}" r="1.6" fill="url(#face)"/></g>`;
    up += s;
  }
  const cyc = hip;                                         // pivot of the lean: the hips
  b += `<g transform="translate(${f(sway)} 0) rotate(${lean} ${cx} ${f(cyc)})">${up}</g>`;
  return R.svgDoc(HW, HH, b, defs);
}

// ---- poses
function runPose(i, n = 10) {
  const ph = i / n * Math.PI * 2, s = Math.sin(ph), c = Math.cos(ph);
  return {
    bob: 1.7 * Math.abs(c) - 0.4, lean: s * 3.6, sway: s * 1.3, band: s > 0 ? 1 : 0, fold: s,
    legs: [{ lift: Math.max(0, s) * 8.5, kx: -s * 0.5 }, { lift: Math.max(0, -s) * 8.5, kx: -s * 0.5 }],
    hands: [{ dy: -s * 5.2, dx: -s * 0.9 }, { dy: s * 3.2 - 0.4, dx: 0.7 }],
    racket: { ang: -s * 6 },
  };
}
const POSES = {};
for (let i = 0; i < 10; i++) POSES['run_' + i] = runPose(i);
POSES.jump_0 = { bob: 0, crouch: 2.5, shirtH: 11, legs: [{ lift: 3, dx: 0.4 }, { lift: 3, dx: -0.4 }], hands: [{ dy: -2, dx: -1.2 }, { dy: -2.5, dx: 1 }], lean: 0, racket: { ang: -8 } };
POSES.jump_1 = { bob: 3, legs: [{ lift: 8.5, dx: 0.8, kx: -0.6 }, { lift: 6.5, dx: -0.6 }], hands: [{ dy: -9, dx: -2 }, { dy: -8.5, dx: 2.4 }], lean: -2, band: 1, racket: { ang: -14 } };
POSES.jump_2 = { bob: 1.2, legs: [{ lift: 3.5 }, { lift: 2.2 }], hands: [{ dy: -4.5, dx: -2.4 }, { dy: -4, dx: 2.6 }], lean: 1.5, band: -1, racket: { ang: 4 } };
POSES.slide_0 = { crouch: 7, shirtH: 9, lean: -9, legs: [{ lift: 2, dx: -2.6, sole: true, kx: -1 }, { lift: 4, dx: 3, sole: true, kx: 1 }], hands: [{ dy: -1, dx: -2.8 }, { dy: -0.5, dx: 2.6 }], racket: { ang: 18 }, sway: 0.5 };
POSES.slide_1 = { crouch: 9, shirtH: 8, lean: -13, legs: [{ lift: 3, dx: -3, sole: true, kx: -1 }, { lift: 5, dx: 3.4, sole: true, kx: 1 }], hands: [{ dy: 1, dx: -3.4 }, { dy: 1.5, dx: 3.2 }], racket: { ang: 24 }, sway: 0.6 };
POSES.stumble_0 = { bob: 0, lean: 14, sway: 1, legs: [{ lift: 1, dx: -1.2 }, { lift: 7, dx: 2.4, sole: true }], hands: [{ dy: -6, dx: -4.4 }, { dy: -4, dx: 4.4 }], band: 1, racket: { ang: 28, dx: 1.5 } };
POSES.stumble_1 = { bob: 1, lean: -11, sway: -0.8, legs: [{ lift: 6, dx: -2, sole: true }, { lift: 0, dx: 1.5 }], hands: [{ dy: -5, dx: -4.8 }, { dy: -7, dx: 4 }], band: 2, racket: { ang: -26 } };
POSES.front_0 = { front: true, bob: 0, hands: [{ dy: 0.5, dx: -0.5 }, { dy: 0, dx: 0.5 }], racket: { ang: 6 } };
POSES.front_1 = { front: true, bob: 1, hands: [{ dy: -1, dx: -1.6 }, { dy: -4.5, dx: 1.8 }], racket: { ang: -8 }, legs: [{ lift: 0 }, { lift: 1 }] };

// frames of a skin: { name, svg }. tom keeps the id "tom" (ART.hero.tom = "tom"), the others use their id as the prefix.
function frames(skinId) {
  return Object.keys(POSES).map(k => ({ name: skinId + '_' + k, svg: heroSvg(skinId, POSES[k]) }));
}

const OPTS = { outline: '#0B0C0E', dither: 4, rim: { color: '#E9EEF5', amount: 0.42, not: (r, g, b) => (r + g + b) / 3 < 70 } };
module.exports = { HW, HH, HCX, HF, SKINS, POSES, heroSvg, frames, OPTS, ANCHOR: { ax: HCX, ay: 1 } };
