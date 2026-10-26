#!/usr/bin/env node
// tools/gen_level1_finale_sfx.js
// Dev-only: synthesises the sounds of the end of Level 1 (pure Node, no dependencies) -> assets/audio/*.wav (16-bit mono 44.1 kHz).
// They are components of the /sfx object in main/game.collection, played with main/sfx.lua.
//   l1_lock_click     central locking: two short clicks (~60 ms) with a ~120 ms pause          TODO(sfx): recorded sample
//   l1_door_open      the latch clacks, a short hinge creak
//   l1_door_slam      a dull thud of the door + rattle
//   l1_starter_fail   the starter cranks "vzh-vzh" (~1.1 s) and the engine does not catch      TODO(sfx)
//   l1_engine_start   cranking, the engine catches and roars up, settles into a rumble (~2.4 s) TODO(sfx)
//   l1_engine_loop    a seamless 1 s idle/drive rumble loop
//   l1_knock          a fist on the glass (2 knocks)
//   l1_wrench_hit     metal on metal: a clang with a ring
//
//     node tools/gen_level1_finale_sfx.js      (from the project root)
'use strict';
const fs = require('fs');
const path = require('path');
const SR = 44100;
const OUT = path.join(__dirname, '..', 'assets', 'audio');

function wav(name, data) {
    const n = data.length, buf = Buffer.alloc(44 + n * 2);
    buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVE', 8); buf.write('fmt ', 12);
    buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22); buf.writeUInt32LE(SR, 24);
    buf.writeUInt32LE(SR * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(n * 2, 40);
    let peak = 0;
    for (const v of data) peak = Math.max(peak, Math.abs(v));
    const g = peak > 0.95 ? 0.95 / peak : 1;
    for (let i = 0; i < n; i++) buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, data[i] * g)) * 32767), 44 + i * 2);
    fs.writeFileSync(path.join(OUT, name + '.wav'), buf);
    console.log(name, (n / SR).toFixed(2) + ' s');
}
let seed = 12345;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647 * 2 - 1;
const buf = s => new Float32Array(Math.round(s * SR));
// one-pole low-pass in place
function lp(a, k) { let y = 0; for (let i = 0; i < a.length; i++) { y += k * (a[i] - y); a[i] = y; } return a; }
function hp(a, k) { let y = 0, x0 = 0; for (let i = 0; i < a.length; i++) { const x = a[i]; y = k * (y + x - x0); x0 = x; a[i] = y; } return a; }
function add(dst, src, at, gain = 1) { const o = Math.round(at * SR); for (let i = 0; i < src.length && o + i < dst.length; i++) dst[o + i] += src[i] * gain; return dst; }

// a short mechanical click: noise burst + a high damped ping
function click(len = 0.06, f = 2400) {
    const a = buf(len);
    for (let i = 0; i < a.length; i++) {
        const t = i / SR;
        a[i] = rnd() * Math.exp(-t * 180) * 0.8 + Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 90) * 0.5
             + Math.sin(2 * Math.PI * 180 * t) * Math.exp(-t * 60) * 0.4;
    }
    return a;
}
// central locking: clack-clack
{
    const a = buf(0.32);
    add(a, click(0.06, 2600), 0.0);
    add(a, click(0.06, 2300), 0.18);
    wav('l1_lock_click', a);
}
// door open: latch + creak
{
    const a = buf(0.55);
    add(a, click(0.05, 1800), 0);
    const c = buf(0.4);
    for (let i = 0; i < c.length; i++) {
        const t = i / SR, f = 420 + 260 * t + 40 * Math.sin(t * 60);
        c[i] = Math.sin(2 * Math.PI * f * t + Math.sin(t * 310) * 2) * Math.sin(Math.PI * t / 0.4) * 0.22;
    }
    add(a, c, 0.08);
    wav('l1_door_open', a);
}
// door slam: low thud + rattle
{
    const a = buf(0.5);
    for (let i = 0; i < a.length; i++) {
        const t = i / SR;
        a[i] = Math.sin(2 * Math.PI * (70 + 40 * Math.exp(-t * 30)) * t) * Math.exp(-t * 14) * 0.9 + rnd() * Math.exp(-t * 40) * 0.5;
    }
    lp(a, 0.25);
    add(a, click(0.04, 1500), 0.0, 0.5);
    add(a, click(0.03, 3100), 0.07, 0.25);
    wav('l1_door_slam', a);
}
// starter crank: a whining motor modulated by the compression strokes ("vzh-vzh-vzh")
function crank(len, rate) {
    const a = buf(len);
    let ph = 0;
    for (let i = 0; i < a.length; i++) {
        const t = i / SR;
        const env = Math.min(1, t / 0.05) * Math.min(1, (len - t) / 0.08);
        const puls = 0.55 + 0.45 * Math.sin(2 * Math.PI * rate * t);           // compression strokes
        const f = 150 + 40 * puls;
        ph += 2 * Math.PI * f / SR;
        a[i] = (Math.sin(ph) * 0.5 + Math.sin(ph * 2.03) * 0.3 + Math.sign(Math.sin(ph * 0.5)) * 0.12 + rnd() * 0.18) * puls * env;
    }
    return lp(a, 0.35);
}
wav('l1_starter_fail', (() => {
    const a = buf(1.25);
    add(a, crank(1.05, 7.5), 0.02);
    add(a, click(0.05, 900), 1.08, 0.5);                                       // the key snaps back
    return a;
})());
// engine: firing pulses whose rate follows rpm(t); a rough low roar
function engine(len, rpm) {
    const a = buf(len);
    let ph = 0;
    for (let i = 0; i < a.length; i++) {
        const t = i / SR, r = rpm(t);
        const f = r / 60 * 2;                                                   // 4 cylinders: 2 firings per turn
        ph += 2 * Math.PI * f / SR;
        const p = Math.sin(ph);
        a[i] = (Math.pow(Math.abs(p), 6) * Math.sign(p) * 0.9 + Math.sin(ph * 0.5) * 0.35 + rnd() * 0.12) * Math.min(1, t / 0.03);
    }
    return lp(a, 0.18);
}
wav('l1_engine_start', (() => {
    const a = buf(2.6);
    add(a, crank(0.6, 8), 0);
    const rpm = t => t < 0.25 ? 600 + t * 4000 : t < 0.7 ? 1600 + (t - 0.25) * 6000 : 4300 - (t - 0.7) * 1800 > 1400 ? 4300 - (t - 0.7) * 1800 : 1400;
    const e = engine(2.05, rpm);
    for (let i = 0; i < e.length; i++) { const t = i / SR; e[i] *= Math.min(1, (2.05 - t) / 0.3); }
    add(a, e, 0.5, 1.1);
    return a;
})());
wav('l1_engine_loop', (() => {
    // exactly 1 s at 1800 rpm = 60 firings: the loop closes seamlessly (noise cross-faded)
    const a = engine(1.0, () => 1800);
    const n = a.length, fade = Math.round(0.05 * SR);
    for (let i = 0; i < fade; i++) { const k = i / fade; a[i] = a[i] * k + a[n - fade + i] * (1 - k); }
    return a.slice(0, n - fade);
})());
// knock on glass: two hollow knocks
{
    const k = buf(0.12);
    for (let i = 0; i < k.length; i++) {
        const t = i / SR;
        k[i] = (Math.sin(2 * Math.PI * 900 * t) * 0.5 + Math.sin(2 * Math.PI * 1430 * t) * 0.3 + rnd() * 0.4) * Math.exp(-t * 55);
    }
    hp(k, 0.9);
    const a = buf(0.36);
    add(a, k, 0); add(a, k, 0.16, 0.85);
    wav('l1_knock', a);
}
// wrench on the roof: clang + metallic ring
{
    const a = buf(0.7);
    for (let i = 0; i < a.length; i++) {
        const t = i / SR;
        a[i] = (Math.sin(2 * Math.PI * 1730 * t) * 0.4 + Math.sin(2 * Math.PI * 2650 * t) * 0.3 + Math.sin(2 * Math.PI * 4120 * t) * 0.2) * Math.exp(-t * 7)
             + rnd() * Math.exp(-t * 80) * 0.8 + Math.sin(2 * Math.PI * 110 * t) * Math.exp(-t * 25) * 0.5;
    }
    wav('l1_wrench_hit', a);
}
