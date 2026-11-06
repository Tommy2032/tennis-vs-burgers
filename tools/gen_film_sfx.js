// tools/gen_film_sfx.js
// Synthesizes high-quality sound effects for the vintage film reel transition and projector playback:
// 1. c4_film_rewind.wav  - Vintage projector motor rewind, high-speed reel spooling, sprocket clatter, tape flutter
// 2. c5_projector_loop.wav - Authentic 24fps vintage projector shutter clatter, soft mechanical motor purr (seamless loop)
// 3. c5_film_gate.wav    - Mechanical projector gate lock / latch snap

const fs = require('fs');
const path = require('path');
const S = require('./gen_sfx.js');
const { SR, TAU, N, zeros, gen, mulv, mix, clang, finish, writeWav, noise, lp, hp, bp, sweep, drive } = S;

const OUT = path.join(__dirname, '..', 'assets', 'audio');
fs.mkdirSync(OUT, { recursive: true });

// 1. Film Reel Rewind (approx 2.8s)
function genFilmRewind() {
    const dur = 2.8;
    const n = N(dur);
    const x = zeros(n);

    // Motor acceleration sweep: starts at 75 Hz, winds up to 480 Hz at peak rewind, then winds down
    const motorAmp = (t) => {
        if (t < 0.25) return t / 0.25;
        if (t > 2.4) return Math.max(0, (dur - t) / 0.4);
        return 1.0;
    };

    const motorFreq = (t) => {
        const u = Math.min(1, Math.max(0, (t - 0.1) / 1.5));
        // Ease-in curve up to high spool speed
        const speed = Math.pow(u, 1.8);
        return 85 + 395 * speed;
    };

    const motor = sweep(dur, motorFreq, (t) => 0.45 * motorAmp(t));
    // Add 2nd and 3rd harmonics for rich mechanical motor body
    const motorH2 = sweep(dur, (t) => motorFreq(t) * 2.02, (t) => 0.25 * motorAmp(t));
    const motorH3 = sweep(dur, (t) => motorFreq(t) * 3.01, (t) => 0.15 * motorAmp(t));

    mix(x, motor, 0, 0.7);
    mix(x, motorH2, 0, 0.5);
    mix(x, motorH3, 0, 0.3);

    // Film sprocket perforation clatter: rhythmic rapid clicks that accelerate
    // We compute an integrated phase for click trigger
    let clickPhase = 0;
    for (let i = 0; i < n; i++) {
        const t = i / SR;
        const curMotorF = motorFreq(t);
        // Sprockets pass at a rate proportional to motor speed (from 16 clicks/s to 90 clicks/s)
        const clickRate = 14 + (curMotorF / 480) * 82;
        clickPhase += clickRate / SR;

        if (clickPhase >= 1.0) {
            clickPhase -= 1.0;
            // Add a crisp sprocket tick
            const clickLen = N(0.015);
            const clk = gen(clickLen, (ct) => {
                const env = Math.exp(-ct / 0.003);
                const osc = Math.sin(TAU * (1400 + Math.random() * 600) * ct);
                const wood = Math.sin(TAU * 420 * ct) * 0.4;
                return (osc + wood) * env;
            });
            const amp = motorAmp(t) * (0.6 + Math.random() * 0.4);
            mix(x, clk, t, amp * 0.55);
        }
    }

    // Celluloid tape flapping & flutter (wind whoosh through gate)
    const rawNoise = noise(n);
    const bandFlutter = bp(rawNoise, (t) => motorFreq(t) * 1.5 + 300, 2.5);
    for (let i = 0; i < n; i++) {
        const t = i / SR;
        const flutterMod = (0.5 + 0.5 * Math.sin(TAU * 18 * t)) * motorAmp(t);
        x[i] += bandFlutter[i] * flutterMod * 0.35;
    }

    // End tape slap / gate catch (at t = 2.45s)
    const slapLen = N(0.12);
    const slap = gen(slapLen, (t) => {
        const env = Math.exp(-t / 0.025);
        return (Math.sin(TAU * 180 * t) + 0.5 * Math.sin(TAU * 720 * t) + (Math.random() * 2 - 1) * 0.6) * env;
    });
    mix(x, slap, 2.45, 0.85);

    return finish(x, { peakDb: -1.0, fout: 0.1 });
}

// 2. Vintage 24fps Projector Shutter Loop (approx 3.0s seamless loop)
function genProjectorLoop() {
    const dur = 3.0; // 3.0s contains exactly 72 frames at 24fps
    const n = N(dur);
    const x = zeros(n);
    const fps = 24.0;
    const totalFrames = Math.round(dur * fps);

    for (let f = 0; f < totalFrames; f++) {
        const t = f / fps;
        // Two shutter blades per frame (48 shutter pulses per sec)
        // Primary pulldown claw click
        const claw = gen(N(0.022), (ct) => {
            const env = Math.exp(-ct / 0.004);
            return (Math.sin(TAU * 1250 * ct) * 0.6 + Math.sin(TAU * 380 * ct) * 0.5 + (Math.random() - 0.5) * 0.4) * env;
        });
        mix(x, claw, t, 0.45);

        // Secondary softer shutter blade pass
        const blade = gen(N(0.015), (ct) => {
            const env = Math.exp(-ct / 0.003);
            return (Math.sin(TAU * 1820 * ct) * 0.4 + (Math.random() - 0.5) * 0.3) * env;
        });
        mix(x, blade, (t + 1 / (fps * 2)) % dur, 0.25);
    }

    // Soft 120Hz transformer / projector motor purr
    const motor = gen(n, (t) => {
        const m1 = Math.sin(TAU * 120 * t) * 0.18;
        const m2 = Math.sin(TAU * 240 * t) * 0.09;
        const m3 = Math.sin(TAU * 360 * t) * 0.04;
        return m1 + m2 + m3;
    });
    for (let i = 0; i < n; i++) x[i] += motor[i];

    // Gentle projector fan air hiss
    const fanNoise = lp(noise(n), 950, 0.8);
    for (let i = 0; i < n; i++) x[i] += fanNoise[i] * 0.08;

    return finish(x, { peakDb: -3.0 });
}

// 3. Film Gate Lock / Latch Snap (approx 0.35s)
function genFilmGate() {
    const dur = 0.35;
    const n = N(dur);
    const x = zeros(n);

    // Crisp metallic latch click at t = 0.02
    const clk1 = clang(0.08, 2200, 0.8, 0.6);
    mix(x, clk1, 0.02, 0.8);

    // Heavy mechanical gate snap at t = 0.08
    const snap = gen(N(0.15), (t) => {
        const env = Math.exp(-t / 0.02);
        const lowThud = Math.sin(TAU * 110 * t) * 0.8;
        const metClick = Math.sin(TAU * 880 * t) * 0.6;
        const grit = (Math.random() * 2 - 1) * 0.5;
        return (lowThud + metClick + grit) * env;
    });
    mix(x, snap, 0.08, 0.95);

    return finish(x, { peakDb: -1.5, fout: 0.05 });
}

const rewindWav = genFilmRewind();
writeWav('c4_film_rewind', rewindWav);
console.log('Generated c4_film_rewind.wav (' + (rewindWav.length / SR).toFixed(2) + 's)');

const loopWav = genProjectorLoop();
writeWav('c5_projector_loop', loopWav);
console.log('Generated c5_projector_loop.wav (' + (loopWav.length / SR).toFixed(2) + 's)');

const gateWav = genFilmGate();
writeWav('c5_film_gate', gateWav);
console.log('Generated c5_film_gate.wav (' + (gateWav.length / SR).toFixed(2) + 's)');
