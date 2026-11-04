// tools/gen_cutscene5_sfx.js
// Generates dedicated sound effects for Cutscene 5:
// 1. c5_alarm_clock.wav (mechanical twin-bell ringing alarm clock)
// 2. c5_keypad.wav (crisp electronic safe keypad beeps + unlock confirmation)

const fs = require('fs');
const path = require('path');
const S = require('./gen_sfx.js');
const { SR, TAU, N, zeros, gen, mulv, mix, clang, finish, writeWav } = S;

const OUT = path.join(__dirname, '..', 'assets', 'audio');

// 1. Mechanical Twin-Bell Alarm Clock (approx 2.2s)
function genAlarmClock() {
    const dur = 2.2;
    const n = N(dur);
    const x = zeros(n);
    const strikeRate = 22; // strikes per second
    const totalStrikes = Math.floor(dur * strikeRate);

    for (let k = 0; k < totalStrikes; k++) {
        const t = k / strikeRate;
        const bellFreq = (k % 2 === 0) ? 2180 : 2540;
        const cl = clang(0.09, bellFreq, 0.75, 0.45);
        mix(x, cl, t, 0.85);
    }

    // Add slight body resonance
    for (let i = 0; i < n; i++) {
        const t = i / SR;
        const env = Math.min(1, t / 0.1) * (t > dur - 0.2 ? (dur - t) / 0.2 : 1);
        x[i] *= env;
    }

    return finish(x, { peakDb: -1.5, fout: 0.1 });
}

// 2. Safe Electronic Keypad + Unlock Confirmation (approx 1.0s)
function genSafeKeypad() {
    const dur = 1.0;
    const n = N(dur);
    const x = zeros(n);

    // Three rapid button beeps: t = 0.0, 0.20, 0.40
    const beeps = [
        { t: 0.00, f1: 1209, f2: 697 },
        { t: 0.20, f1: 1336, f2: 770 },
        { t: 0.40, f1: 1477, f2: 852 },
    ];

    for (const b of beeps) {
        const bLen = N(0.08);
        const bp = gen(bLen, (t) => {
            const env = Math.sin(Math.PI * t / 0.08);
            return (Math.sin(TAU * b.f1 * t) * 0.5 + Math.sin(TAU * b.f2 * t) * 0.5) * env;
        });
        mix(x, bp, b.t, 0.8);
    }

    // Access granted high double confirmation chime at t = 0.65, 0.78
    const chimeLen = N(0.12);
    const chime1 = gen(chimeLen, (t) => Math.sin(TAU * 1960 * t) * Math.exp(-t / 0.04));
    const chime2 = gen(chimeLen, (t) => Math.sin(TAU * 2620 * t) * Math.exp(-t / 0.05));
    mix(x, chime1, 0.62, 0.7);
    mix(x, chime2, 0.74, 0.9);

    return finish(x, { peakDb: -2.0, fout: 0.05 });
}

fs.mkdirSync(OUT, { recursive: true });

const alarmWav = genAlarmClock();
writeWav('c5_alarm_clock', alarmWav);
console.log('Generated c5_alarm_clock.wav (' + (alarmWav.length / SR).toFixed(2) + 's)');

const keypadWav = genSafeKeypad();
writeWav('c5_keypad', keypadWav);
console.log('Generated c5_keypad.wav (' + (keypadWav.length / SR).toFixed(2) + 's)');
