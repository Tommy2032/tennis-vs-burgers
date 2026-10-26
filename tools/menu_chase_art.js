// menu_chase_art.js - the menu's pixel window: a burger with a butterfly net chases the tennis player (160x90, 12 fps).
// Used by render_menu_pixel.js:  const art = require('./menu_chase_art')({ Canvas, hex, C });  art.render() -> { main, variant }
//
// Everything is drawn procedurally at the real low resolution (no SVG: anti-aliasing would break the pixel look), from
// POSES, not hand-copied frames: a run cycle (two-bone leg IK, arm swing opposite to the legs, bounce on push-off,
// squash and stretch on the buns), a keyframed timeline and a small chain simulation for the net's mesh bag, which lags
// behind the hoop. Parts are drawn one by one and each gets a 1 px dark outline; light comes from the top-left
// (3 tones per colour).
//
// Loop (72 frames = 6 s): run + glance back -> anticipation (net over the head) -> swing (smear) -> catch (bag drapes over
// the hero, "!", dust) -> struggle -> the burger pulls the net back, triumph -> pixel wipe.
// Variant (every 3rd loop, 'chase_b'): the hero ducks, the net whooshes over him, the burger stumbles and falls, the hero
// runs off. Frames identical to the main loop's are shared (same image in the atlas).
module.exports = function build({ Canvas, hex, C }) {
  const FW = 160, FH = 90, N = 72, GROUND = 78;
  const LW = 72, LH = 64, OX = 36, OY = 54;            // sprite layer; (OX, OY) = feet centre
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const eIO = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const eIn = t => { t = clamp(t, 0, 1); return t * t; };
  const eOut = t => { t = clamp(t, 0, 1); return 1 - (1 - t) * (1 - t); };
  const rad = d => d * Math.PI / 180;
  // piecewise-linear keyframes [[t, v], ...]
  function key(t, ks, ease) {
    if (t <= ks[0][0]) return ks[0][1];
    for (let i = 1; i < ks.length; i++) if (t <= ks[i][0]) { const k = (t - ks[i - 1][0]) / (ks[i][0] - ks[i - 1][0]); return lerp(ks[i - 1][1], ks[i][1], ease ? ease(k) : k); }
    return ks[ks.length - 1][1];
  }

  // ------------------------------------------------------------ palettes: [light, base, dark]
  const P = {
    bun: ['#ffc766', '#e8952e', '#b8691b'], bbun: ['#f2b058', '#d98a2c', '#a95f1a'],
    pat: ['#8a4a26', '#6e3b1f', '#45240f'], che: ['#ffe27a', '#ffc632', '#d99a14'],
    let: ['#a6e873', '#58b83f', '#2f7d2a'], limb: ['#b9784a', '#8a5530', '#5c381d'],
    glove: ['#ffffff', '#f3ece0', '#c9bfae'], shoe: ['#ffffff', '#e8ecf2', '#aeb6c3'],
    skin: ['#f9d6b6', '#f1c39d', '#cf9c78'], skinB: ['#e8bd98', '#cf9c78', '#a87858'],
    hair: ['#7a5230', '#5b3a20', '#3c2412'], band: ['#7fe0d0', '#43c3b1', '#2a8c7e'],
    shirt: ['#ffffff', '#f3f1ec', '#c9c3b8'], shirtB: ['#e9e6df', '#c9c3b8', '#a39d92'],
    shorts: ['#2f8450', '#1f5a36', '#133a22'], shortsB: ['#1f5a36', '#164429', '#0e2d1a'],
    frame: ['#f06a62', '#d8413a', '#9e2a25'], grip: ['#4a4a52', '#2a2a2e', '#17171a'],
    metal: ['#f4f7fa', '#cfd6df', '#8e99a6'],
  };
  const OUT_B = '#21120a', OUT_H = '#1c1f2e';

  // ------------------------------------------------------------ shape toolkit (draw into a temp layer T, then outline)
  const tone = (nx, ny, pal) => { const m = Math.hypot(nx, ny) || 1, d = (nx * -0.62 + ny * -0.78) / m; return d > 0.5 ? pal[0] : d < -0.25 ? pal[2] : pal[1]; };
  function ell(T, cx, cy, rx, ry, pal, clip) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
      if (u * u + v * v > 1) continue;
      if (clip && !clip(x, y)) continue;
      T.px(x, y, tone(u, v, pal));
    }
  }
  function cap(T, x0, y0, x1, y1, r, pal) {
    const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
      const px = x + 0.5, py = y + 0.5, t = clamp(((px - x0) * dx + (py - y0) * dy) / l2, 0, 1), qx = x0 + dx * t, qy = y0 + dy * t;
      const d = Math.hypot(px - qx, py - qy);
      if (d <= r) T.px(x, y, tone(px - qx, py - qy, pal));
    }
  }
  function box(T, x, y, w, h, pal) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) T.px(x + i, y + j, h >= 3 && j === 0 ? pal[0] : (h >= 3 && j === h - 1 ? pal[2] : pal[1]));
  }
  // part: draw into a temp layer, add a 1 px outline (4-neighbourhood) and composite onto the sprite
  function part(S, outline, fn) {
    const T = new Canvas(LW, LH); fn(T);
    const d = T.d, a = (x, y) => (x < 0 || y < 0 || x >= LW || y >= LH) ? 0 : d[(y * LW + x) * 4 + 3];
    for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) if (!a(x, y) && (a(x - 1, y) || a(x + 1, y) || a(x, y - 1) || a(x, y + 1))) S.px(x, y, outline);
    for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) { const i = (y * LW + x) * 4; if (d[i + 3]) S.px(x, y, [d[i], d[i + 1], d[i + 2]], d[i + 3] / 255); }
  }
  // two-bone IK; bend: +1 knee forward (+x) / -1 elbow back
  function ik(hx, hy, fx, fy, l1, l2, bend) {
    let dx = fx - hx, dy = fy - hy, d = Math.hypot(dx, dy) || 0.01; const mx = (l1 + l2) * 0.985;
    if (d > mx) { dx *= mx / d; dy *= mx / d; d = mx; fx = hx + dx; fy = hy + dy; }
    const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
    const kx = hx + dx * a / d + (dy / d) * h * bend, ky = hy + dy * a / d - (dx / d) * h * bend;
    return { k: [kx, ky], f: [fx, fy] };
  }
  const ink = (T, x, y, col = '#14161c', a = 1) => T.px(x, y, col, a);

  // ------------------------------------------------------------ run cycle shared by both characters
  // psi = leg phase: foot x = A cos psi (forward at 0, backward at pi), on the ground for sin>0, lifted while swinging forward
  const foot = (psi, A, lift) => [A * Math.cos(psi), -Math.max(0, -Math.sin(psi)) * lift];
  const bounceOf = (phi, A) => A * (1 + Math.cos(2 * phi)) / 2;     // highest at push-off, lowest mid-stance

  // ------------------------------------------------------------ BURGER sprite
  // o: sq (squash 1=normal), lean (px at the top, + forward), up (px lifted), phi (run phase) | stand, hands {F:[x,y], B:[x,y]} or free
  //    mood: angry|grit|happy|shock|dizzy|oops; mouth: none|grit|grin|open
  function burgerSprite(o) {
    const S = new Canvas(LW, LH), sq = o.sq || 1, wx = 1 / Math.sqrt(sq), lean = o.lean || 0, up = o.up || 0;
    const sy = y => -9 + (y + 9) * sq - up;                           // body y, anchored at the bottom of the bottom bun
    const lx = y => lean * clamp((-9 - y) / 22, 0, 1.3);               // lean shear by height
    const X = (x, y) => OX + x * wx + lx(y), Y = y => OY + sy(y);
    const legs = [];
    if (o.stand) { legs.push({ far: true, f: [-4.5, 0], lift: 0 }, { far: false, f: [4, o.frontFoot || 0], lift: o.frontFoot ? 0 : 0 }); }
    else for (let i = 0; i < 2; i++) { const psi = o.phi + i * Math.PI, f = foot(psi, 5.5, 4.5); legs.push({ far: i === 1, f: [f[0], f[1]] }); }
    const hipY = OY - 9.5 - up;
    const leg = (L) => {
      const hx = OX + (L.far ? -3.4 : 3.4) + lean * 0.1, g = ik(hx, hipY, OX + L.f[0] + (L.far ? -1 : 1), OY + L.f[1] - (o.dangle || 0), 5, 5, 1);
      part(S, OUT_B, T => {
        cap(T, hx, hipY, g.k[0], g.k[1], 1.25, L.far ? P.limb : P.limb); cap(T, g.k[0], g.k[1], g.f[0], g.f[1] - 1.2, 1.25, P.limb);
        const sx = g.f[0] + 0.6, sY = g.f[1] - 1;
        ell(T, sx + 1, sY - 0.4, 3.5, 2.1, P.shoe);
        T.rect(Math.round(sx - 2), Math.round(sY + 1), 7, 1, '#3a414a');
        T.px(Math.round(sx + 1), Math.round(sY - 1), '#e0483f'); T.px(Math.round(sx + 2), Math.round(sY - 1), '#e0483f');
      });
    };
    const arm = (sh, hand, glove) => {
      const g = ik(sh[0], sh[1], hand[0], hand[1], 5.2, 5.2, o.elbow == null ? -1 : o.elbow);
      part(S, OUT_B, T => {
        cap(T, sh[0], sh[1], g.k[0], g.k[1], 1.15, P.limb); cap(T, g.k[0], g.k[1], g.f[0], g.f[1], 1.15, P.limb);
        ell(T, g.f[0], g.f[1], 2.2, 2.2, P.glove);
      });
    };
    const shB = [X(0, -15) + 7 - 0, OY + sy(-15.5)], shF = [X(0, -15) + 11.5, OY + sy(-15)];
    const free = ph => { const a = Math.sin(ph); return [shB[0] + 3 + a * 6, shB[1] + 5.5 - Math.abs(a) * 1.5 + Math.max(0, -Math.cos(ph)) * -2]; };
    // far leg, back arm
    leg(legs[0]);
    arm(shB, o.hands && o.hands.B ? [OX + o.hands.B[0], OY + o.hands.B[1]] : free(o.phi + Math.PI / 2 + 0.2));
    // bottom bun
    part(S, OUT_B, T => { ell(T, X(0, -10.6), Y(-10.6), 11.6 * wx, 3.7 * sq, P.bbun); });
    // patty + cheese (+ drips)
    part(S, OUT_B, T => {
      ell(T, X(0, -15.2), Y(-15.2), 12.3 * wx, 2.5 * sq, P.pat);
      for (const bx of [-7, -1, 6]) T.px(Math.round(X(bx, -15)), Math.round(Y(-14.6)), '#2c180a');
      ell(T, X(0, -17.6), Y(-17.6), 12.8 * wx, 1.5 * sq, P.che);
      const dr = (bx, len) => { cap(T, X(bx, -17.6), Y(-17.6), X(bx, -17.6 + len), Y(-17.6 + len), 1.1 * wx, P.che); };
      dr(5.5, 4.2 + (o.drip || 0)); dr(-7, 2.4);
    });
    // lettuce frill
    part(S, OUT_B, T => {
      for (let x = -14; x <= 14; x++) {
        const top = -21 + Math.sin(x * 0.85 + 1) * 1.3, bot = -18;
        for (let y = Math.floor(Y(top)); y <= Math.round(Y(bot)); y++) {
          const yy = y - OY, c = (y === Math.floor(Y(top))) ? P.let[0] : (y >= Math.round(Y(bot)) ? P.let[2] : P.let[1]);
          T.px(Math.round(X(x * wx, bot)), y, c);
        }
      }
    });
    // top bun with sesame, highlight and face
    part(S, OUT_B, T => {
      ell(T, X(0, -22.2), Y(-22.2), 12.7 * wx, 9.8 * sq, P.bun, (x, y) => y <= Y(-19.4));
      [[-6.5, -27.5, 0], [-1, -29.6, 1], [4.5, -28, 0], [-10, -23.5, 1], [9.5, -24.5, 1], [0.5, -26, 0]].forEach(([sx, sYy, v]) => {
        const px = Math.round(X(sx, sYy)), py = Math.round(Y(sYy)); T.px(px, py, '#fbf0d2'); if (v) T.px(px, py + 1, '#fbf0d2'); else T.px(px + 1, py, '#e6d3a0');
      });
      [[-9, -26], [-8, -27.6], [-6.5, -29.2], [-4, -30.4]].forEach(([hx, hy]) => T.px(Math.round(X(hx, hy)), Math.round(Y(hy)), '#fff0c4'));
      // face (looks right)
      const ex = Math.round(X(0, -24.5)), ey = Math.round(Y(-24.5)), mood = o.mood || 'angry';
      const eye = (x, y, lookx) => {
        if (mood === 'happy') { T.px(x, y + 1, '#1a1008'); T.px(x + 1, y, '#1a1008'); T.px(x + 2, y, '#1a1008'); T.px(x + 3, y + 1, '#1a1008'); return; }
        if (mood === 'dizzy') { T.px(x, y, '#1a1008'); T.px(x + 2, y, '#1a1008'); T.px(x + 1, y + 1, '#1a1008'); T.px(x, y + 2, '#1a1008'); T.px(x + 2, y + 2, '#1a1008'); return; }
        const big = mood === 'shock' || mood === 'oops';
        T.rect(x, y, 3, big ? 4 : 3, '#ffffff'); T.px(x, y, '#e6e0d6'); T.px(x + 2, y + (big ? 3 : 2), '#e6e0d6');
        T.rect(x + (lookx > 0 ? 1 : 0) + (mood === 'shock' ? 0 : 0), y + 1, 2, big ? 2 : 2, '#1a1008');
      };
      eye(ex + 1, ey, 1); eye(ex + 6, ey, 1);
      const brow = (x0, y0, x1, y1) => { T.line(x0, y0, x1, y1, '#2a150a'); T.line(x0, y0 + 1, x1, y1 + 1, '#2a150a'); };
      if (mood === 'angry') { brow(ex, ey - 2, ex + 4, ey - 1); brow(ex + 5, ey - 1, ex + 9, ey - 3); }
      else if (mood === 'grit') { brow(ex, ey - 2, ex + 4, ey - 1); brow(ex + 5, ey - 1, ex + 9, ey - 2); }
      else if (mood === 'shock' || mood === 'oops') { T.line(ex + 1, ey - 2, ex + 3, ey - 2, '#2a150a'); T.line(ex + 6, ey - 2, ex + 8, ey - 2, '#2a150a'); }
      const my = ey + 5, mouth = o.mouth || 'grit';
      if (mouth === 'grit') { T.rect(ex + 3, my, 6, 2, '#2a0f0f'); T.rect(ex + 4, my, 4, 1, '#ffffff'); }
      else if (mouth === 'grin') { T.rect(ex + 2, my - 1, 8, 3, '#2a0f0f'); T.rect(ex + 3, my - 1, 6, 1, '#ffffff'); T.rect(ex + 5, my + 1, 3, 1, '#e46a78'); }
      else if (mouth === 'open') { T.rect(ex + 4, my - 1, 4, 3, '#2a0f0f'); T.rect(ex + 5, my + 1, 2, 1, '#e46a78'); }
    });
    leg(legs[1]);
    // front arm, last so the hand covers the pole
    arm(shF, o.hands && o.hands.F ? [OX + o.hands.F[0], OY + o.hands.F[1]] : free(o.phi + Math.PI * 1.2));
    return S;
  }

  // ------------------------------------------------------------ HERO sprite
  // o: pose run|duck|trap|stand, phi, up, lean, look (+1 forward / -1 glancing back), racketAng (deg), wiggle
  function heroSprite(o) {
    const S = new Canvas(LW, LH), pose = o.pose || 'run', up = o.up || 0, lean = o.lean == null ? 2.5 : o.lean, look = o.look || 1;
    let hipY = OY - 13.2 - up, torsoLen = 12, sh, head, hip;
    if (pose === 'duck') { hipY = OY - 7.5; torsoLen = 9; }
    if (pose === 'trap') { hipY = OY - 9.5 - up; torsoLen = 11; }
    const tl = pose === 'duck' ? 8 : lean;                           // torso lean at the shoulder
    hip = [OX - 0.5, hipY]; sh = [hip[0] + tl, hipY - torsoLen];
    head = [sh[0] + (pose === 'duck' ? 3.5 : 1.8), sh[1] - 4.8 + (pose === 'duck' ? 1.5 : 0)];
    const legAt = (i) => {
      let f;
      if (pose === 'run') { const psi = o.phi + i * Math.PI; f = foot(psi, 7, 5.5); }
      else if (pose === 'duck') f = i ? [-3, 0] : [5, 0];
      else f = i ? [-4, 0] : [4, 0];
      const g = ik(hip[0] + (i ? -1.2 : 1.2), hip[1] + 1.5, OX + f[0], OY + f[1] - 1, 7.6, 7.6, 1);
      return g;
    };
    const drawLeg = (i) => {
      const g = legAt(i), pal = i ? P.skinB : P.skin;
      part(S, OUT_H, T => {
        cap(T, hip[0] + (i ? -1.2 : 1.2), hip[1] + 1.5, g.k[0], g.k[1], 2.0, pal); cap(T, g.k[0], g.k[1], g.f[0], g.f[1] - 1.5, 1.7, pal);
        T.rect(Math.round(g.f[0] - 1.5), Math.round(g.f[1] - 4), 3, 1, '#ffffff');            // sock
        ell(T, g.f[0] + 1.6, g.f[1] - 0.6, 3.9, 2.0, P.shoe);
        T.rect(Math.round(g.f[0] - 2), Math.round(g.f[1] + 0.6), 8, 1, '#3a414a');
        T.px(Math.round(g.f[0] + 3), Math.round(g.f[1] - 1), '#43c3b1');
      });
    };
    const armTarget = (i) => {                                        // i=0 near (racket) arm, 1 far
      if (o.arms) return o.arms[i];
      if (pose === 'run') { const a = Math.sin(o.phi + (i ? 0 : Math.PI) + 0.4); return [sh[0] + 3 + a * 5.5, sh[1] + 6 - Math.max(0, a) * 2.5 + 1]; }
      return [sh[0] + 5, sh[1] + 3];
    };
    const drawArm = (i) => {
      const t = armTarget(i), g = ik(sh[0] - 0.5, sh[1] + 1.5, t[0], t[1], 5, 5.2, -1), pal = i ? P.skinB : P.skin, sl = i ? P.shirtB : P.shirt;
      part(S, OUT_H, T => {
        cap(T, g.k[0], g.k[1], g.f[0], g.f[1], 1.5, pal);
        cap(T, sh[0] - 0.5, sh[1] + 1.5, g.k[0], g.k[1], 2.0, sl);
        ell(T, g.f[0], g.f[1], 1.7, 1.7, pal);
      });
      return g.f;
    };
    // far arm, far leg
    drawArm(1); drawLeg(1);
    // torso + shorts
    part(S, OUT_H, T => {
      cap(T, hip[0] + 0.3, hip[1] - 2.2, sh[0], sh[1] + 1.5, 4.1, P.shirt);
      T.rect(Math.round(hip[0] - 1), Math.round(hip[1] - 3), 3, 1, '#c9c3b8');                  // shirt fold
      T.px(Math.round(sh[0] + 1), Math.round(sh[1] + 3), '#43c3b1');
      ell(T, hip[0] + 0.4, hip[1] + 0.2, 4.9, 3.5, P.shorts);
      T.px(Math.round(hip[0] + 4), Math.round(hip[1] + 2), '#e8f5ec');                           // stripe
    });
    drawLeg(0);
    // head
    part(S, OUT_H, T => {
      const hx = head[0], hy = head[1], d = look;
      ell(T, hx, hy, 4.9, 4.8, P.skin);
      ell(T, hx - 1.6 * d, hy - 1.2, 5.1, 4.2, P.hair, (x, y) => (d > 0 ? x + 0.5 < hx + 1.5 : x + 0.5 > hx - 1.5) || y + 0.5 < hy - 2.5);
      T.rect(Math.round(hx - 5), Math.round(hy - 2.2), 10, 2, '#43c3b1');                         // headband
      T.px(Math.round(hx - 5 * d), Math.round(hy - 2.2), '#2a8c7e');
      const ex = Math.round(hx + 2.4 * d - (d > 0 ? 0 : 1));
      const ey = Math.round(hy + 0.2), wide = o.look === -1 || pose === 'trap';       // glance / trapped: wide eyes
      T.px(ex, ey, '#ffffff'); T.px(ex, ey + 1, '#ffffff'); T.px(ex + d, ey, '#14161c'); T.px(ex + d, ey + 1, '#14161c');
      if (wide) { T.px(ex, ey - 1, '#ffffff'); T.px(ex + d, ey - 1, '#14161c'); }
      T.line(ex - 1 * d, ey - 2 + (pose === 'trap' ? -1 : 0), ex + 2 * d, ey - 2 + (pose === 'trap' ? -1 : 0), '#3c2412');   // brow
      T.px(Math.round(hx + 4.9 * d - (d > 0 ? 0 : 1)), Math.round(hy + 1), '#e3ad86');           // nose
      T.px(Math.round(hx + 3 * d - (d > 0 ? 0 : 1)), Math.round(hy + 3), pose === 'trap' || o.look === -1 ? '#7a2d2d' : '#b5675a');
      T.px(Math.round(hx - 0.5 * d), Math.round(hy + 1), '#e3ad86');
    });
    // near arm, then the racket in its hand
    const hand = drawArm(0), ang = rad(o.racketAng == null ? -62 : o.racketAng), dx = Math.cos(ang), dy = Math.sin(ang);
    if (pose !== 'duck' || o.racketAng != null) {
      part(S, OUT_H, T => {
        cap(T, hand[0] - dx * 1.5, hand[1] - dy * 1.5, hand[0] + dx * 5, hand[1] + dy * 5, 0.9, P.grip);
        const cx = hand[0] + dx * 10.2, cy = hand[1] + dy * 10.2;
        for (let y = Math.floor(cy - 6); y <= Math.ceil(cy + 6); y++) for (let x = Math.floor(cx - 6); x <= Math.ceil(cx + 6); x++) {
          const px = x + 0.5 - cx, py = y + 0.5 - cy, u = px * dx + py * dy, v = -px * dy + py * dx, r = (u / 5.4) * (u / 5.4) + (v / 4.1) * (v / 4.1);
          if (r > 1) continue;
          if (r > 0.5) T.px(x, y, tone(px, py, P.frame));
          else T.px(x, y, ((x + y) & 1) ? '#f4f0cf' : '#d9d5b0');
        }
      });
    }
    S.handPos = hand;
    return S;
  }

  // sprite -> frame, optionally rotated about a pivot (clockwise degrees); (dx, dy) = where the sprite's feet centre lands
  function blit(dst, S, dx, dy, ang, pivot, flip, alpha) {
    const px = pivot ? pivot[0] : 0, py = pivot ? pivot[1] : 0, a = rad(ang || 0), ca = Math.cos(-a), sa = Math.sin(-a);
    const ox = Math.round(dx) - OX, oy = Math.round(dy) - OY;
    if (!ang) {
      for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) { const sx = flip ? LW - 1 - x : x, i = (y * LW + sx) * 4; if (S.d[i + 3]) dst.px(ox + x, oy + y, [S.d[i], S.d[i + 1], S.d[i + 2]], (S.d[i + 3] / 255) * (alpha == null ? 1 : alpha)); }
      return;
    }
    const cx = OX + px, cy = OY + py, wx = ox + cx, wy = oy + cy;      // pivot in sprite / frame coordinates
    for (let y = wy - 46; y < wy + 46; y++) for (let x = wx - 46; x < wx + 46; x++) {
      const rx = x + 0.5 - wx, ry = y + 0.5 - wy, sx = Math.floor(cx + rx * ca - ry * sa), sy = Math.floor(cy + rx * sa + ry * ca);
      if (sx < 0 || sy < 0 || sx >= LW || sy >= LH) continue;
      const i = (sy * LW + sx) * 4; if (S.d[i + 3]) dst.px(x, y, [S.d[i], S.d[i + 1], S.d[i + 2]], S.d[i + 3] / 255);
    }
  }

  // ------------------------------------------------------------ world: background
  const SKYC = ['#0e1118', '#12161e', '#161b24', '#1a202a', '#1f2631', '#252d3a'];
  const BLD = [[8, 14], [6, 22], [10, 16], [7, 26], [9, 12], [8, 20], [6, 17]], BLDP = 54;
  function scrollAt(t) { let s = 0; for (let i = 1; i <= t; i++) s += speedAt(i); return s; }
  function speedAt(t) { return t <= 26 ? 3 : t <= 33 ? 3 * (1 - (t - 26) / 7) : 0; }
  function drawBg(c, t, S) {
    for (let y = 0; y < 46; y++) c.rect(0, y, FW, 1, SKYC[Math.min(5, Math.floor(y / 8))]);
    const stars = [[6, 4], [18, 9], [31, 3], [47, 7], [60, 2], [73, 10], [88, 5], [12, 16], [54, 15], [82, 18], [26, 21], [67, 22], [104, 8], [117, 3], [141, 14], [150, 5], [97, 19]];
    stars.forEach(([x, y], i) => c.px(x, y, i % 3 ? '#ffffff' : '#A6E22E', 0.3 + 0.2 * ((i + Math.floor(t / 6)) % 3)));
    // moon
    for (let y = 5; y < 21; y++) for (let x = 120; x < 140; x++) {
      const d = Math.hypot(x + 0.5 - 130, y + 0.5 - 13), e = Math.hypot(x + 0.5 - 133, y + 0.5 - 11);
      if (d <= 6 && e > 5) c.px(x, y, d > 5 ? '#aeb8c6' : '#e8eef5');
    }
    // far skyline (slow)
    const fs = Math.floor(S * 0.12);
    for (let x = 0; x < FW; x++) {
      let col = (x + fs) % BLDP, h = 0, b = 0;
      for (const [w, hh] of BLD) { if (col < w) { h = hh; break; } col -= w; b++; }
      c.rect(x, 46 - h, 1, h, '#1a1f28');
      for (let y = 46 - h + 2; y < 44; y += 4) if ((col + b) % 3 === 1 && (y + b) % 8 < 4) c.px(x, y, '#ffd98a', 0.45);
    }
    // hedge, kerb, pavement
    const ms = Math.floor(S * 0.5);
    c.rect(0, 46, FW, 5, '#1b2f26');
    for (let x = 0; x < FW; x++) { const hh = 2 + ((Math.floor((x + ms) / 5) * 7) % 3); c.rect(x, 47 - hh + 1, 1, hh, '#244033'); c.px(x, 47 - hh + 1, '#2f5642'); }
    c.rect(0, 51, FW, 7, '#3a414a'); c.rect(0, 51, FW, 1, '#515a66'); c.rect(0, 57, FW, 1, '#262b32');
    for (let x = -S % 20 - 20; x < FW + 20; x += 20) c.rect(Math.round(x), 52, 1, 5, '#2f353d');
    // lamp posts
    const ls = Math.floor(S * 0.9);
    for (let x = -ls % 80 - 80; x < FW + 80; x += 80) {
      const px = Math.round(x + 40);
      c.rect(px, 33, 1, 22, '#59626e'); c.rect(px - 2, 32, 5, 2, '#59626e'); c.rect(px - 2, 34, 5, 1, '#ffe9a8');
      for (let k = 1; k < 6; k++) c.rect(px - 2 - k, 35 + k, 5 + 2 * k, 1, '#ffe9a8', 0.045);
    }
    // road
    c.rect(0, 58, FW, FH - 58, '#2B3038'); c.rect(0, 58, FW, 1, '#20242a');
    c.rect(0, 87, FW, 3, '#23272d');
    const rs = S % 24;
    for (let x = -24; x < FW + 24; x += 24) c.rect(Math.round(x - rs), 84, 12, 2, '#6E9A1A');
    for (let x = -37; x < FW + 40; x += 37) c.rect(Math.round(x - (S * 1.0) % 37), 66, 4, 1, '#333a43');
  }

  // ------------------------------------------------------------ timeline
  const HERO_X = 100, RH = 7, POLE = 29;
  const pullE = t => eIO((t - 48) / 5);
  function scene(t, v) {
    const s = { t, v };
    s.scroll = scrollAt(t);
    // burger
    const bx = t <= 29 ? 38 + 0.8 * t : 61;
    s.bx = bx; s.sq = 1; s.lean = 1.5; s.up = 0; s.mode = 'run'; s.mood = 'grit'; s.mouth = 'grit';
    const phiB = (t + 0.6) * Math.PI / 4;
    s.phiB = phiB;
    if (t < 24) { s.sq = 1 + 0.045 * Math.cos(2 * phiB); s.up = bounceOf(phiB, 2.2); s.lean = 1.5; }
    else if (t < 28) { s.mode = 'run'; s.up = bounceOf(phiB, 2.2 * (1 - (t - 23) / 5)); s.lean = lerp(1.5, -4.5, (t - 23) / 4); s.sq = key(t, [[23, 1], [26, 0.93], [27, 0.9]]); s.mood = 'angry'; }
    else if (t <= 29) { s.mode = 'stand'; s.lean = -6.5; s.sq = 0.93; s.mood = 'angry'; s.up = 0; }
    // swing frames shared by both variants
    if (t >= 30) {
      s.mode = 'stand'; s.mood = 'angry'; s.mouth = 'open';
      s.lean = key(t, [[30, -2], [31, 4.5], [32, 7], [33, 5]]); s.sq = key(t, [[30, 1.1], [31, 1.09], [32, 1.04], [33, 0.9]]);
      s.frontFoot = t >= 31 ? -2 : 0;
    }
    // alpha of the pole
    s.alpha = key(t, [[0, -135], [20, -135], [24, -135], [27, -108], [29, -100], [30, -68], [31, v ? -40 : -12], [32, v ? -14 : 20], [33, v ? 24 : 30]]);
    s.hand = [9.5, -16.5];                                           // grip, burger-local (x, y up negative from the feet)
    // hero
    s.hx = HERO_X; s.hmode = 'run'; s.phiH = t * Math.PI / 4; s.look = 1; s.hup = bounceOf(s.phiH, 2.1); s.hlean = 2.5;
    if (t >= 12 && t <= 16) s.look = -1;
    if (!v) {
      if (t >= 33) { s.hmode = 'trap'; s.hx = t < 48 ? HERO_X : lerp(HERO_X, 88, pullE(t)); }
      // burger after the catch
      if (t >= 33) {
        s.mouth = 'open';
        if (t >= 34 && t < 48) { s.lean = -3.5 + Math.sin(t * 2.1) * 0.8; s.sq = 0.97 + 0.02 * Math.sin(t * 2.1); s.mood = 'grit'; s.mouth = 'grit'; }
        if (t >= 48 && t < 54) { s.lean = lerp(-3.5, -6, pullE(t)); s.sq = lerp(0.97, 0.95, pullE(t)); s.mood = 'grit'; s.mouth = 'grit'; }
        if (t >= 54) { s.mood = 'happy'; s.mouth = 'grin'; const k = (t - 54) % 4; s.lean = -2; s.sq = [0.9, 1.1, 1.06, 0.97][k]; s.up = [0, 3.2, 2.2, 0.5][k]; }
      }
      const gy = t < 48 ? -16.5 : lerp(-16.5, -27, pullE(t));
      s.hand = [9.5 + (t >= 48 ? 1 : 0), gy];
    } else {
      // variant: hero ducks 30-32, then sprints away; the burger stumbles and falls
      if (t >= 30 && t <= 32) { s.hmode = 'duck'; s.hx = [100, 100, 102][t - 30]; }
      if (t >= 33) { s.hmode = 'run'; s.hx = 102 + 7 * (t - 32) + 0.55 * (t - 32) * (t - 32); s.hlean = 5; s.hup = bounceOf(s.phiH, 2.4); }
      if (t >= 33) {
        s.mood = t < 38 ? 'shock' : 'oops'; s.mouth = 'open'; s.mode = 'stumble';
        s.lean = key(t, [[33, 6], [36, 10], [38, 14], [40, 16]]); s.sq = 1;
        s.bx = key(t, [[33, 61], [40, 69], [43, 74]]);
        s.fall = key(t, [[40, 0], [42, 28], [44, 62], [46, 88]], eIn);
        if (t >= 46) { s.fall = 90; s.mood = 'dizzy'; s.mouth = 'open'; }
        s.up = t >= 40 ? 0 : 0;
      }
    }
    // hoop path (centre) and pole
    const G = [s.bx + s.hand[0], GROUND + s.hand[1]];
    s.G = G;
    let a = rad(s.alpha), hc = [G[0] + Math.cos(a) * POLE, G[1] + Math.sin(a) * POLE];
    s.hoopMode = 'free'; s.hoopRy = RH;
    if (!v && t >= 33) {
      hc = [s.hx, GROUND - 2.5]; s.hoopMode = 'ground'; s.hoopRy = 3.6;
      const dx = hc[0] - G[0], dy = hc[1] - G[1]; s.poleLen = Math.hypot(dx, dy); s.alpha = Math.atan2(dy, dx) * 180 / Math.PI;
    } else s.poleLen = POLE;
    if (v && t >= 33) { hc = [G[0] + Math.cos(a) * POLE, Math.min(GROUND - 2.5, G[1] + Math.sin(a) * POLE)]; if (t >= 34) { hc = [97.5, GROUND - 2.5]; s.hoopMode = 'ground'; s.hoopRy = 3.6; } }
    if (t === 32) s.hoopRy = lerp(RH, 5, 0.6);
    s.hoop = hc;
    return s;
  }
  // continuous hoop centre for smear samples (only used in the swing)
  function hoopAt(tf, v) {
    const t0 = Math.floor(tf), k = tf - t0, A = scene(t0, v), B = scene(Math.min(N - 1, t0 + 1), v);
    const al = lerp(A.alpha, B.alpha, k), s = scene(Math.round(tf), v), g = [lerp(A.bx, B.bx, k) + A.hand[0], GROUND + A.hand[1]];
    return [g[0] + Math.cos(rad(al)) * POLE, g[1] + Math.sin(rad(al)) * POLE];
  }

  // ------------------------------------------------------------ net: chain simulation for the mesh bag
  const NL = 3.7, NW = [1, 0.9, 0.76, 0.58, 0.36];
  function simNet(v) {
    const out = []; let nodes = null, prev = null;
    for (let t = 0; t < N; t++) {
      const h1 = scene(t, v).hoop;
      if (!nodes) { nodes = [0, 1, 2, 3, 4].map(i => [h1[0] - 2 - i * 2.6, h1[1] + 1 + i * 2.2]); prev = nodes.map(p => p.slice()); }
      const SUB = 8;
      for (let k = 1; k <= SUB; k++) {
        const tf = Math.max(0, t - 1) + k / SUB, hc = (t === 0) ? h1 : hoopAt(Math.min(N - 1.001, tf), v);
        const hcc = (t >= 33 && !v) || (t >= 34 && v) ? scene(t, v).hoop : hc;
        const wind = -0.05 * (t < 33 ? Math.max(0.3, speedAt(t) / 3) : 0.1);
        nodes[0] = hcc.slice();
        for (let i = 1; i < 5; i++) {
          const vx = (nodes[i][0] - prev[i][0]) * 0.86, vy = (nodes[i][1] - prev[i][1]) * 0.86;
          prev[i] = nodes[i].slice();
          nodes[i][0] += vx + wind + Math.sin(t * 1.7 + i * 1.3 + k * 0.1) * 0.035 * (t < 30 ? 1 : 0.4);
          nodes[i][1] += vy + 0.024;
        }
        for (let it = 0; it < 3; it++) for (let i = 1; i < 5; i++) {
          const dx = nodes[i][0] - nodes[i - 1][0], dy = nodes[i][1] - nodes[i - 1][1], d = Math.hypot(dx, dy) || 0.01, L = NL * (t >= 30 && t <= 33 ? 1.35 : 1);
          if (d > L) { const f = (d - L) / d; nodes[i][0] -= dx * f; nodes[i][1] -= dy * f; if (i < 4) { /* pulled node drags nothing else */ } }
          nodes[i][1] = Math.min(nodes[i][1], GROUND - 1);
        }
      }
      out.push(nodes.map(p => p.slice()));
    }
    return out;
  }

  // ------------------------------------------------------------ drawing of the net
  const MESH_EDGE = '#eef3f8', MESH_HATCH = '#b9c5d3';
  function meshPx(c, x, y, edge, hatch) {
    if (edge) c.px(x, y, MESH_EDGE, 0.9);
    else { c.px(x, y, '#ffffff', 0.07); if (hatch) c.px(x, y, MESH_HATCH, 0.6); }
  }
  // swept bag along the chain nodes
  function drawBagChain(c, nodes, scale) {
    const cover = new Map();
    for (let i = 0; i < 4; i++) {
      const A = nodes[i], B = nodes[i + 1], r0 = RH * NW[i] * scale, r1 = RH * NW[i + 1] * scale;
      for (let s = 0; s <= 8; s++) {
        const k = s / 8, cx = lerp(A[0], B[0], k), cy = lerp(A[1], B[1], k), r = lerp(r0, r1, k);
        for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) if (Math.hypot(x + 0.5 - cx, y + 0.5 - cy) <= r) cover.set(x + ',' + y, [x, y]);
      }
    }
    const has = (x, y) => cover.has(x + ',' + y);
    for (const [, [x, y]] of cover) { const edge = !(has(x - 1, y) && has(x + 1, y) && has(x, y - 1) && has(x, y + 1)); meshPx(c, x, y, edge, ((x + y) % 3 === 0) || ((x - y + 300) % 3 === 0)); }
  }
  function drawHoop(c, hc, ry, rx, ghost) {
    const a = ghost == null ? 1 : ghost;
    for (let y = Math.floor(hc[1] - ry - 2); y <= Math.ceil(hc[1] + ry + 2); y++) for (let x = Math.floor(hc[0] - rx - 2); x <= Math.ceil(hc[0] + rx + 2); x++) {
      const u = (x + 0.5 - hc[0]) / rx, w = (y + 0.5 - hc[1]) / ry, d = Math.sqrt(u * u + w * w), th = 1.25 / Math.min(rx, ry);
      if (d <= 1 && d >= 1 - th) c.px(x, y, (u + w) < -0.2 ? '#f4f7fa' : ((u + w) > 0.7 ? '#8e99a6' : '#cfd6df'), a);
      else if (d > 1 && d <= 1 + 0.12 && ghost == null) c.px(x, y, '#3a414a', 0.55);
    }
  }
  function drawPole(c, g, ang, len, ghost) {
    const a = rad(ang), x0 = g[0] - Math.cos(a) * 4, y0 = g[1] - Math.sin(a) * 4, x1 = g[0] + Math.cos(a) * len, y1 = g[1] + Math.sin(a) * len;
    c.line(x0, y0, x1, y1, '#2e1c0e', ghost);
    c.line(x0, y0 - 0.0, x1, y1, '#b07a3e', ghost == null ? 1 : ghost);
    c.line(x0 + 1, y0, x1 + 1, y1, '#7a4f26', ghost == null ? 0.9 : ghost * 0.9);
  }
  // draped / hanging bag: mouth ellipse (cx, cy, rx, ry) + body of height H going up (dir -1) with a wobble
  function drawDrape(c, cx, cy, rx, H, sway, back) {
    const cover = new Map();
    for (let yy = 0; yy <= H; yy++) {
      const k = yy / H, w = rx * Math.pow(Math.max(0, 1 - Math.pow(k, 2.4)), 0.5), off = sway * Math.pow(k, 1.6), y = Math.round(cy - yy);
      for (let x = Math.floor(cx + off - w - 1); x <= Math.ceil(cx + off + w + 1); x++) if (Math.abs(x + 0.5 - cx - off) <= w) cover.set(x + ',' + y, [x, y]);
    }
    const has = (x, y) => cover.has(x + ',' + y);
    for (const [, [x, y]] of cover) {
      if (back !== undefined && back) continue;
      const edge = !(has(x - 1, y) && has(x + 1, y) && has(x, y - 1) && has(x, y + 1));
      meshPx(c, x, y, edge, ((x + y) % 3 === 0) || ((x - y + 300) % 3 === 0));
    }
  }

  // ------------------------------------------------------------ effects
  function dust(c, x, y, age, life, dirx, size) {
    if (age < 0 || age >= life) return;
    const k = age / life, r = (size || 1.4) + k * 2.6, a = 0.8 * (1 - k);
    const cx = x + dirx * age * 1.2, cy = y - age * 0.6;
    for (let yy = Math.floor(cy - r); yy <= Math.ceil(cy + r); yy++) for (let xx = Math.floor(cx - r); xx <= Math.ceil(cx + r); xx++) {
      const d = Math.hypot(xx + 0.5 - cx, yy + 0.5 - cy);
      if (d <= r && d >= r - 1.15) c.px(xx, yy, '#c8d0d8', a); else if (d < r - 1.15 && (xx + yy) % 2 === 0) c.px(xx, yy, '#8f99a5', a * 0.45);
    }
  }
  function excl(c, x, y, h) {                                         // "!" pop, h = height of the bar
    c.rect(x - 1, y - 1, 6, h + 6, '#14161c');
    c.rect(x, y, 4, h, '#FFB02E'); c.rect(x, y, 1, h, '#FFD98A'); c.rect(x + 3, y, 1, h, '#C97E0C');
    c.rect(x, y + h + 1, 4, 3, '#FFB02E'); c.rect(x, y + h + 1, 1, 3, '#FFD98A');
  }
  function star(c, x, y) { c.px(x, y, '#FFD98A'); c.px(x - 1, y, '#FFB02E'); c.px(x + 1, y, '#FFB02E'); c.px(x, y - 1, '#FFB02E'); c.px(x, y + 1, '#FFB02E'); }
  function shadow(c, x, rx, a) { for (let y = -2; y <= 2; y++) for (let xx = -rx; xx <= rx; xx++) if ((xx / rx) ** 2 + (y / 2.4) ** 2 <= 1) c.px(Math.round(x + xx), GROUND + 1 + y, '#06070a', a); }

  // ------------------------------------------------------------ one frame
  const WIPE = 8;
  function wipe(c, k, opening) {                                      // k = covered fraction 0..1, diagonal pixel blocks
    if (k <= 0) return;
    const nx = Math.ceil(FW / WIPE), ny = Math.ceil(FH / WIPE), max = nx + ny - 2;
    for (let by = 0; by < ny; by++) for (let bx = 0; bx < nx; bx++) {
      const o = (bx + by) / max, pos = opening ? 1 - o : o;            // opening reveals from the left/top, closing covers from it
      if (pos < k * 1.12 - 0.06) c.rect(bx * WIPE, by * WIPE, WIPE, WIPE, '#0B0C0E');
      else if (pos < k * 1.12 + 0.04) c.rect(bx * WIPE, by * WIPE, WIPE, WIPE, '#A6E22E', 0.9);
    }
  }
  const covered = t => t < 3 ? [0.9, 0.55, 0.2][t] : (t >= 64 ? Math.min(1, (t - 63) / 5) : 0);

  function frame(t, v, chains) {
    const c = new Canvas(FW, FH), s = scene(t, v), nodes = chains[t];
    drawBg(c, t, s.scroll);
    const bx = s.bx, fall = s.fall || 0;
    // shadows
    if (!(v && t >= 33 && false)) shadow(c, bx, 11, 0.45);
    const trapped = !v && t >= 33;
    if (!(v && t >= 40)) { /* hero shadow below */ }
    if (!(v && s.hx > 175)) shadow(c, s.hx, trapped ? 12 : 10, 0.45);

    // ---- hero (under the net while he is caught)
    const phiH = s.phiH;
    let hero;
    if (s.hmode === 'run') hero = heroSprite({ pose: 'run', phi: phiH, up: s.hup, look: s.look, lean: s.hlean, racketAng: -60 + Math.sin(phiH) * 6 });
    else if (s.hmode === 'duck') hero = heroSprite({ pose: 'duck', racketAng: -8, arms: [[OX + 8, OY - 9], [OX + 6, OY - 8]] });
    else {
      const w = (t - 33), wig = t >= 36 && t < 54 ? [1.2, -1.4, 0.3][t % 3] : (t >= 54 ? [0.5, -0.5][t % 2] : 0);
      const ra = t >= 36 ? [-80, -54, -68][t % 3] : -66;
      hero = heroSprite({ pose: 'trap', up: t >= 36 ? ((t % 3) === 1 ? 1 : 0) : 0, look: 1, lean: 1 + wig, racketAng: ra, arms: [[OX + 6.5 + wig, OY - 31], [OX + 4, OY - 27]] });
      hero.wig = wig;
    }
    const heroX = s.hx + (trapped && hero.wig ? hero.wig : 0);
    // dust trail from the hero's feet
    const dustFor = (events, x0, dirx) => events.forEach(e => dust(c, x0(e), GROUND - 1, t - e, 6, dirx, 1.2));
    if (!trapped) { const runT = v ? Math.min(t, 40) : Math.min(t, 32); for (let e = 2; e <= runT; e += 4) { if (t - e < 6 && t - e >= 0) dust(c, (v && e > 32 ? scene(e, v).hx : HERO_X) - 6 - speedAt(e) * (t - e) * 0.4 - (t - e) * 0.3, GROUND - 1, t - e, 6, -1, 1.1); } }
    if (v && t >= 33) { for (let e = 33; e < t; e += 2) if (t - e < 5) dust(c, scene(e, v).hx - 7, GROUND - 1, t - e, 5, -1, 1.2); }
    // burger dust
    if (!(v && t > 38)) for (let e = 3; e <= Math.min(t, 23); e += 4) if (t - e < 6) dust(c, 38 + 0.8 * e - 8 - speedAt(e) * (t - e) * 0.4, GROUND - 1, t - e, 6, -1, 1.1);

    // ---- net behind the burger: smear ghosts, bag, hoop, pole
    const grip = s.G;
    const drawNetFree = () => {
      if (t >= 30 && t <= 32) {                                       // smear: ghosts of the hoop along the arc
        for (let g = 3; g >= 1; g--) { const hg = hoopAt(t - g * 0.3, v); drawHoop(c, hg, RH * 0.95, RH * 0.95, 0.5 - g * 0.12); }
        for (let g = 2; g >= 0; g--) { const hg = hoopAt(t - 0.15 - g * 0.3, v), h2 = hoopAt(t - 0.45 - g * 0.3, v); c.line(hg[0], hg[1], h2[0], h2[1], '#ffffff', 0.35); }
      }
      drawBagChain(c, nodes, t >= 30 && t <= 33 ? 0.95 : 1);
      drawPole(c, grip, s.alpha, s.poleLen);
      drawHoop(c, s.hoop, s.hoopRy, RH);
    };
    const netFront = !trapped && t >= 31 && t <= (v ? 33 : 32);      // the hoop passes in front of the hero
    const drawNet = () => {
      if (v && s.hoopMode === 'ground') {                             // missed: the hoop on the ground, the bag flopped behind it
        drawBagChain(c, nodes, 1);
        const px = s.hoop[0] - 3, a0 = t < 38 ? s.alpha : 180;
        if (t < 37) { drawPole(c, grip, Math.atan2(s.hoop[1] - grip[1], s.hoop[0] - grip[0]) * 180 / Math.PI, Math.hypot(s.hoop[0] - grip[0], s.hoop[1] - grip[1])); }
        else { c.line(s.hoop[0] - 8, GROUND - 1, s.hoop[0] - 33, GROUND - 1, '#2e1c0e'); c.line(s.hoop[0] - 8, GROUND - 2, s.hoop[0] - 33, GROUND - 2, '#b07a3e'); }
        drawHoop(c, s.hoop, 3.6, RH);
      } else drawNetFree();
    };
    if (!trapped && !netFront) drawNet();
    // ---- burger
    const stand = s.mode === 'stand', stumble = s.mode === 'stumble';
    const hands = {};
    const bg = { F: [s.hand[0], s.hand[1] - 0], B: [s.hand[0] - 4 * Math.cos(rad(s.alpha)) * -1 * 0 + 0, 0] };
    const aR = rad(s.alpha);
    const handB = [s.hand[0] + Math.cos(aR) * 6 + 0, s.hand[1] + Math.sin(aR) * 6];
    const holds = !(stumble && t >= 37);
    const burger = burgerSprite({
      sq: s.sq, lean: s.lean, up: s.up, phi: s.phiB, stand: stand || (stumble && fall > 0), mood: s.mood, mouth: s.mouth, frontFoot: s.frontFoot ? -s.frontFoot : 0,
      hands: stumble && !holds ? { F: [14, -22 - Math.min(6, (t - 37) * 1.5)], B: [11, -25 - Math.min(6, (t - 37))] } : (s.mode === 'run' && t < 24 ? { F: s.hand } : { F: s.hand, B: handB }),
      elbow: stumble && !holds ? 1 : -1,
    });
    // run mode: the free (back) arm swings; during the carry both hands hold the pole except the back arm
    if (fall > 0) blit(c, burger, bx, GROUND - 11.5 * Math.sin(rad(Math.min(fall, 90))), fall, [6, 0]);   // rotates about the front toe, lifted so the body rests on the road
    else blit(c, burger, bx, GROUND, 0);

    // ---- net in front: the bag over the caught hero
    if (trapped) {
      blit(c, hero, heroX, GROUND, 0);
      const k = t - 33;
      const H = [37, 28, 35, 33][Math.min(k, 3)] + (k > 3 ? (t >= 54 ? 0 : (t % 3 === 1 ? -1 : 0)) : 0);   // lands tall, collapses, bounces back
      const sw = (t >= 36 && t < 54) ? [0.8, -0.8, 0][t % 3] : 0;
      const hrx = t >= 36 && t < 54 ? [10.5, 11.6, 11][t % 3] : 11;
      const G2 = s.G;
      // pole to the hoop's rim (the burger's side)
      const rimx = s.hoop[0] - hrx * 0.8, rimy = s.hoop[1] + 1;
      const pa = Math.atan2(rimy - G2[1], rimx - G2[0]) * 180 / Math.PI;
      drawPole(c, G2, pa, Math.hypot(rimx - G2[0], rimy - G2[1]));
      drawHoop(c, [heroX, GROUND - 2.5], 3.6, hrx);
      drawDrape(c, heroX, GROUND - 2.5, hrx, H, sw, false);
      // the racket sticks out through the mesh (redraw its head on top)
      const racketTop = new Canvas(FW, FH);
      blit(racketTop, hero, heroX, GROUND, 0);
      const ra = rad(t >= 36 ? [-80, -54, -68][t % 3] : -66), hp = hero.handPos;
      const hxw = heroX + hp[0] - OX, hyw = GROUND + hp[1] - OY, cx = hxw + Math.cos(ra) * 10.2, cy = hyw + Math.sin(ra) * 10.2;
      for (let y = Math.floor(cy - 7); y <= Math.ceil(cy + 7); y++) for (let x = Math.floor(cx - 7); x <= Math.ceil(cx + 7); x++) {
        const i = (y * FW + x) * 4; if (x < 0 || y < 0 || x >= FW || y >= FH) continue;
        if (racketTop.d[i + 3] && (y + 0.5) < GROUND - H + 1) c.px(x, y, [racketTop.d[i], racketTop.d[i + 1], racketTop.d[i + 2]]);
      }
      // dust burst + "!"
      if (k >= 0 && k < 7) for (let q = 0; q < 6; q++) dust(c, heroX + (q % 2 ? 1 : -1) * (3 + q), GROUND - 1, k, 7, (q % 2 ? 1 : -1) * (0.7 + q * 0.12), 1.3);
      if (t >= 34 && t < 42) { const hh = [11, 9, 8, 8, 8, 8, 7, 6][t - 34]; excl(c, heroX + 2, GROUND - H - 22 + (t < 36 ? 0 : 1) - (t % 2 && t > 36 ? 1 : 0), hh - 5 < 3 ? 3 : hh - 4); }
      if (t >= 48 && t < 54) for (let q = 0; q < 3; q++) dust(c, heroX + 8 + q * 3, GROUND - 1, (t - 48 + q) % 6, 6, 1, 1.1);
    } else if (!(v && s.hx > 178)) {
      blit(c, hero, s.hx, GROUND, 0);
    }
    if (netFront) drawNet();
    // variant: dizzy stars over the fallen burger, dust where he lands
    if (v && t >= 44) {
      for (let e = 0; e < 6; e++) if (t - 44 - e * 0 >= 0 && t - 44 < 3) dust(c, 84 + e * 3, GROUND - 1, t - 44, 6, e % 2 ? 1 : -1, 1.4);
      if (t >= 47 && t < 63) { const a = (t - 47) * 0.9; for (let q = 0; q < 3; q++) star(c, Math.round(85 + Math.cos(a + q * 2.1) * 8), Math.round(GROUND - 20 + Math.sin(a + q * 2.1) * 2.2)); }
    }
    // variant: the "whoosh" streak over the ducked hero
    if (v && t >= 31 && t <= 33) { const y0 = 49 + (t - 31) * 3; for (let q = 0; q < 3; q++) c.line(grip[0] + 18 + q * 4, y0 + q, grip[0] + 34 + q * 6, y0 + 3 + q * 2, '#ffffff', 0.45 - q * 0.1); }
    wipe(c, covered(t), t < 3);
    return c;
  }

  // ------------------------------------------------------------ public
  function render() {
    const chM = simNet(0), chV = simNet(1), main = [], variant = [];
    for (let t = 0; t < N; t++) { main.push(frame(t, 0, chM)); variant.push(frame(t, 1, chV)); }
    return { main, variant, FW, FH, N };
  }
  return { render, FW, FH, N };
};
