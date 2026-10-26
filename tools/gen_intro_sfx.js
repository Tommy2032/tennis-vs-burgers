// Synthesises the sounds of the intro cutscene -> assets/audio/intro_*.wav (16-bit mono 44.1 kHz, like the rest).
// Run from the project root:  node tools/gen_intro_sfx.js
// Pure Node, uses the DSP helpers of gen_sfx.js. Every sound is seeded, so the output is reproducible.
// Loops are built from whole periods / circular mixing, so they repeat without a seam.
const S = require('./gen_sfx.js');
const { SR, TAU, N, zeros, noise, gen, mulv, scale, lp, hp, bp, circ, mix, mixC, bell, drive, sweep, reverb, clang, finish, writeWav, growl } = S;
const R = () => S.rand();

const sounds = [];
function def(name, seed, opts, fn) { sounds.push({ name, seed, opts, fn }); }
const norm = x => { let m = 1e-9; for (const v of x) m = Math.max(m, Math.abs(v)); return scale(x, 1 / m); };

// ═════════════════════════ AMBIENCE ═════════════════════════
// rain on the roof and the window: two noise beds + hundreds of droplet ticks (circular)
def('intro_rain_loop', 101, { loop: true, peakDb: -4 }, () => {
  const L = N(4.0), x = zeros(L);
  const bed = norm(circ(noise(L), s => bp(s, 1400, 0.4)));
  const hiss = norm(circ(noise(L), s => hp(s, 4500)));
  const low = norm(circ(noise(L), s => lp(s, 220)));
  for (let i = 0; i < L; i++) { const u = i / L; x[i] = bed[i] * 0.55 * (1 + 0.1 * Math.sin(TAU * 2 * u)) + hiss[i] * 0.18 + low[i] * 0.25; }
  for (let k = 0; k < 900; k++) {
    const f = 1800 + R() * 4500, d = mulv(bp(noise(N(0.012)), f, 3), t => Math.exp(-t / 0.0025));
    mixC(x, d, R() * 4.0, 0.15 + 0.35 * R());
  }
  for (let k = 0; k < 40; k++) {                                         // heavier drops on the sill
    const d = sweep(0.03, t => 900 + 1400 * t / 0.03, t => Math.exp(-t / 0.008));
    mixC(x, d, R() * 4.0, 0.25 + 0.25 * R());
  }
  return x;
});

// wind around the old house: band-passed noise whose centre swings, plus a faint whistle
def('intro_wind_loop', 102, { loop: true, peakDb: -4 }, () => {
  const L = N(6.0), src = noise(L);
  const fc = t => 380 + 260 * Math.sin(TAU * t / 6) + 120 * Math.sin(TAU * 2 * t / 6 + 1);
  const x = circ(src, s => bp(s, t => fc(t % 6), 1.4));
  const amp = gen(L, t => 0.6 + 0.3 * Math.sin(TAU * t / 6 + 0.4) + 0.1 * Math.sin(TAU * 3 * t / 6));
  mulv(x, amp);
  const wh = gen(L, t => Math.sin(TAU * (6 * 150) * t / 6 + 3 * Math.sin(TAU * t / 6)) * 0.04 * (0.5 + 0.5 * Math.sin(TAU * t / 6 + 2)));
  return mix(norm(x), wh, 0, 1);
});

// wall clock: tick / tock, 1 s apart
def('intro_clock_loop', 103, { loop: true, peakDb: -8 }, () => {
  const L = N(2.0), x = zeros(L);
  const tk = f => { const c = mulv(bp(noise(N(0.03)), f, 4), t => Math.exp(-t / 0.004)); mix(c, sweep(0.03, () => f * 0.5, t => 0.4 * Math.exp(-t / 0.006)), 0, 1); return c; };
  mixC(x, tk(3200), 0.0, 1); mixC(x, tk(2400), 1.0, 0.85);
  return x;
});

// old floorboards / house frame creak: stick-slip pulses through wooden resonances
def('intro_creak', 104, { fout: 0.08 }, () => {
  const d = 1.3, n = N(d), x = zeros(n);
  let t = 0.02;
  while (t < d - 0.1) {
    const rate = 38 + 26 * Math.sin(TAU * t / d * 1.3);
    const p = mulv(noise(N(0.004)), u => Math.exp(-u / 0.001));
    mix(x, p, t, Math.sin(Math.PI * t / d) * (0.6 + 0.4 * R()));
    t += 1 / rate * (0.85 + 0.3 * R());
  }
  let y = zeros(n);
  for (const [f, q, g] of [[310, 18, 1], [620, 14, 0.6], [1240, 10, 0.3], [180, 12, 0.5]]) mix(y, bp(x, f, q), 0, g);
  return reverb(y, { decay: 0.5, wet: 0.15, tail: 0.3 });
});

// ═════════════════════════ MUSIC / TENSION ═════════════════════════
// dark drone: detuned low partials (whole cycles in 6 s) + breathing filtered noise
def('intro_drone_loop', 105, { loop: true, peakDb: -3 }, () => {
  const L = N(6.0), x = zeros(L);
  for (const [k, a] of [[330, 1], [333, 0.8], [495, 0.35], [662, 0.25], [990, 0.12], [168, 0.6]]) {
    const f = k / 6, ph = R() * TAU;
    for (let i = 0; i < L; i++) x[i] += Math.sin(ph + TAU * f * i / SR) * a;
  }
  const air = norm(circ(noise(L), s => bp(s, 700, 2)));
  for (let i = 0; i < L; i++) { const u = i / L; x[i] = x[i] * 0.25 * (0.8 + 0.2 * Math.sin(TAU * u)) + air[i] * 0.12 * (0.5 + 0.5 * Math.sin(TAU * 2 * u + 1)); }
  return drive(x, 1.3);
});

// electric hum of the lamp: 50 Hz and harmonics
def('intro_hum_loop', 106, { loop: true, peakDb: -10 }, () => {
  const L = N(2.0), x = zeros(L);
  for (const [h, a] of [[1, 0.5], [2, 1], [3, 0.4], [4, 0.25], [6, 0.12]]) for (let i = 0; i < L; i++) x[i] += Math.sin(TAU * 50 * h * i / SR) * a;
  const n = norm(circ(noise(L), s => bp(s, 3000, 1))); for (let i = 0; i < L; i++) x[i] += n[i] * 0.05;
  return x;
});

// lamp flicker: crackling arc bursts
def('intro_flicker', 107, {}, () => {
  const n = N(0.4), x = zeros(n);
  for (let k = 0; k < 14; k++) {
    const t = R() * 0.32, b = mulv(hp(noise(N(0.02)), 1800), u => Math.exp(-u / 0.004));
    mix(x, b, t, 0.4 + 0.6 * R());
  }
  mix(x, gen(n, t => Math.sin(TAU * 100 * t) * 0.3 * Math.exp(-t / 0.15)), 0, 1);
  return x;
});

// ═════════════════════════ STORM ═════════════════════════
def('intro_thunder', 108, { peakDb: -1, fout: 0.4 }, () => {
  const d = 5.0, n = N(d), x = zeros(n);
  mix(x, mulv(hp(noise(N(0.25)), 1200), t => Math.exp(-t / 0.05)), 0, 0.9);                           // crack
  mix(x, mulv(lp(noise(N(0.6)), t => 3000 * Math.exp(-t / 0.2) + 300), t => Math.exp(-t / 0.18)), 0.02, 1.0);
  const rum = lp(noise(n), 160); const env = zeros(n);                                                   // rolling rumble
  let t = 0.05;
  while (t < d) { const len = 0.25 + R() * 0.6, a = Math.exp(-t / 1.6) * (0.5 + 0.5 * R()); mix(env, bell(N(len), 0.3, 1), t, a); t += len * (0.4 + 0.5 * R()); }
  for (let i = 0; i < n; i++) x[i] += rum[i] * 3.2 * env[i];
  mix(x, sweep(1.5, t => 38 + 14 * Math.exp(-t / 0.4), t => Math.exp(-t / 0.6)), 0.05, 0.7);
  return reverb(drive(x, 1.5), { decay: 1.4, wet: 0.25, tail: 0.6 });
});

def('intro_glass', 109, { peakDb: -1, fout: 0.1 }, () => {
  const d = 1.8, n = N(d), x = zeros(n);
  mix(x, mulv(hp(noise(N(0.25)), 2500), t => Math.exp(-t / 0.05)), 0, 1.0);                            // crash
  mix(x, mulv(lp(noise(N(0.2)), 1500), t => Math.exp(-t / 0.03)), 0, 0.6);
  for (let k = 0; k < 70; k++) {                                                                        // tinkling shards
    const t = Math.pow(R(), 1.8) * 1.5, f = 2200 + R() * 5500, len = 0.06 + R() * 0.2, ph = R() * TAU;
    const s = gen(N(len), u => (Math.sin(ph + TAU * f * u) + 0.4 * Math.sin(TAU * f * 2.76 * u)) * Math.exp(-u / (len * 0.25)));
    mix(x, s, t, (0.12 + 0.25 * R()) * Math.exp(-t / 0.9));
  }
  return reverb(x, { decay: 0.6, wet: 0.18, tail: 0.3 });
});

def('intro_impact', 110, { peakDb: -1, fout: 0.1 }, () => {
  const n = N(0.9), x = zeros(n);
  mix(x, sweep(0.6, t => 32 + 80 * Math.exp(-t / 0.05), t => Math.exp(-t / 0.15)), 0, 1.3);
  mix(x, mulv(lp(noise(N(0.3)), t => 4000 * Math.exp(-t / 0.04) + 300), t => Math.exp(-t / 0.05)), 0, 1.0);
  mix(x, clang(0.5, 160, 0.4, 0.6, 4), 0, 1);                                                          // window frame rattle
  return drive(x, 2.2);
});

def('intro_gust', 111, { fout: 0.2 }, () => {
  const d = 2.2, n = N(d);
  const x = bp(noise(n), t => 300 + 1400 * Math.sin(Math.PI * Math.pow(t / d, 0.6)), 0.9);
  mulv(x, bell(n, 0.25, 1.2));
  mix(x, mulv(hp(noise(n), 3000), bell(n, 0.3, 2)), 0, 0.15);                                           // paper flutter / spray
  return x;
});

def('intro_roar', 112, { fout: 0.1 }, () => {
  const y = growl(1.1, 85, 60, 420, 1000, 22, 0.8);
  mix(y, mulv(bp(noise(N(1.0)), 1800, 1), t => 0.25 * Math.sin(Math.PI * t / 1.0)), 0.05, 1);          // wet snarl
  return reverb(y, { decay: 0.4, wet: 0.12, tail: 0.2 });
});

// ═════════════════════════ UI ═════════════════════════
// typewriter blip: short soft tone (the code varies pitch by ±5 %)
def('intro_blip', 113, { peakDb: -6, fout: 0.01 }, () => {
  const n = N(0.055);
  return gen(n, t => (Math.sin(TAU * 520 * t) + 0.3 * Math.sin(TAU * 1040 * t) + 0.12 * Math.sin(TAU * 1560 * t)) * Math.exp(-t / 0.018) * Math.min(1, t / 0.003));
});

for (const s of sounds) {
  S.setSeed(s.seed);
  const x = finish(s.fn(), { loop: !!s.opts.loop, peakDb: s.opts.peakDb ?? -1.5, fin: s.opts.fin ?? 0.002, fout: s.opts.fout ?? 0.02 });
  writeWav(s.name, x);
  console.log(s.name.padEnd(20), (x.length / SR).toFixed(2) + 's', s.opts.loop ? 'loop' : '');
}
