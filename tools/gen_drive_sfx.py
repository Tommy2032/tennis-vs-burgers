import math
import os
import random
import wave

SR = 44100
OUT = r"C:\Users\Agate\Documents\tennis-vs-burgers\assets\audio"


def write_wav(filename, samples, amp=0.8):
    path = os.path.join(OUT, filename)
    peak = max(abs(s) for s in samples) if samples else 1.0
    k = amp / max(peak, 1e-6)
    with wave.open(path, "w") as f:
        f.setnchannels(1)
        f.setsampwidth(2)
        f.setframerate(SR)
        data = bytearray()
        for s in samples:
            val = int(max(-32767, min(32767, s * k * 32767)))
            data.extend(val.to_bytes(2, "little", signed=True))
        f.writeframes(data)
    print(f"Wrote {path} ({len(samples)/SR:.2f}s)")


def gen_horn():
    # Authentic dual-tone air horn (e.g. Russian Gazelle / truck horn: 370 Hz + 440 Hz)
    # Loud, alarming blast
    dur = 0.95
    n = int(SR * dur)
    samples = [0.0] * n
    f1, f2 = 380.0, 475.0  # musical minor third interval

    for i in range(n):
        t = i / SR
        # envelope: punchy attack, sustained, slight release
        if t < 0.03:
            env = t / 0.03
        elif t > dur - 0.08:
            env = max(0.0, (dur - t) / 0.08)
        else:
            env = 1.0

        # subtle Doppler / pitch sag as bus rushes past
        pitch_mod = 1.0 - 0.04 * (t / dur)

        # tone 1: rich harmonics
        p1 = 2 * math.pi * f1 * pitch_mod * t
        s1 = math.sin(p1) + 0.6 * math.sin(2 * p1) + 0.35 * math.sin(3 * p1) + 0.2 * math.sin(4 * p1)

        # tone 2: rich harmonics
        p2 = 2 * math.pi * f2 * pitch_mod * t
        s2 = math.sin(p2) + 0.55 * math.sin(2 * p2) + 0.3 * math.sin(3 * p2) + 0.15 * math.sin(4 * p2)

        # slight horn acoustic chamber resonance / grit
        grit = (random.random() * 2 - 1) * 0.05
        samples[i] = (s1 * 0.55 + s2 * 0.45 + grit) * env

    return samples


def gen_skid():
    # Violent tire screech / asphalt skid
    dur = 1.05
    n = int(SR * dur)
    samples = [0.0] * n
    rnd = random.Random(42)

    # Base noise
    noise = [rnd.uniform(-1.0, 1.0) for _ in range(n)]

    # Simple 2-pole resonant bandpass filter
    def bandpass(sig, center_freq, q):
        out = [0.0] * len(sig)
        w0 = 2 * math.pi * center_freq / SR
        alpha = math.sin(w0) / (2 * q)
        b0 = alpha
        b2 = -alpha
        a0 = 1 + alpha
        a1 = -2 * math.cos(w0)
        a2 = 1 - alpha
        y1, y2, x1, x2 = 0.0, 0.0, 0.0, 0.0
        for idx, x in enumerate(sig):
            y = (b0 * x + b2 * x2 - a1 * y1 - a2 * y2) / a0
            out[idx] = y
            x2 = x1
            x1 = x
            y2 = y1
            y1 = y
        return out

    # Tire squeal fundamental (~850 Hz) and high pitch (~2400 Hz)
    bp_low = bandpass(noise, 880, 8.0)
    bp_high = bandpass(noise, 2350, 6.0)

    for i in range(n):
        t = i / SR
        # envelope: fast rise (0.05s), peak slide (0.5s), decay
        if t < 0.05:
            env = t / 0.05
        else:
            env = math.exp(-2.2 * (t - 0.05))

        # slip-stick vibration (tire tread skipping at ~45 Hz)
        slip = 0.7 + 0.3 * math.sin(2 * math.pi * 48 * t)

        # rubber screech tonal components with vibrato
        vib = math.sin(2 * math.pi * 32 * t) * 40
        f_squeal1 = 820 + vib
        f_squeal2 = 2400 + vib * 2.5
        tonal1 = math.sin(2 * math.pi * f_squeal1 * t)
        tonal2 = math.sin(2 * math.pi * f_squeal2 * t)

        sig = (bp_low[i] * 1.8 + bp_high[i] * 1.5 + tonal1 * 0.35 + tonal2 * 0.25) * slip * env
        samples[i] = sig

    return samples


if __name__ == "__main__":
    write_wav("l1_horn.wav", gen_horn(), 0.85)
    write_wav("l1_skid.wav", gen_skid(), 0.80)
