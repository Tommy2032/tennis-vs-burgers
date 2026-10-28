#!/usr/bin/env python3
"""gen_cabin_ext_sfx.py: synthesises the extra sounds of the Level 2 cabin exterior scene (pure stdlib, no numpy).

Run from the project root:  python tools/sfx/gen_cabin_ext_sfx.py
Writes main/cutscenes/level2_cabin/sounds/l2cabin_{whoosh,rattle,step,skid}.wav (16-bit mono 44.1 kHz).
The slam, bolt, thumps and growl are the existing cabin sounds (tools/sfx/gen_cabin_sfx.py); every sound here has a fixed seed.
"""
import math
import os
import random
import struct
import wave

SR = 44100
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "main", "cutscenes", "level2_cabin", "sounds")


def write(name, data, peak=0.85):
    m = max(abs(x) for x in data) or 1.0
    frames = b"".join(struct.pack("<h", int(max(-1, min(1, x / m * peak)) * 32767)) for x in data)
    with wave.open(os.path.join(OUT, name), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(frames)
    print("Wrote", name, round(len(data) / SR, 2), "s")


def lowpass(data, cutoff):
    """One-pole low-pass; cutoff may be a function of the sample index."""
    out, y = [], 0.0
    for i, x in enumerate(data):
        fc = cutoff(i) if callable(cutoff) else cutoff
        a = 1 - math.exp(-2 * math.pi * fc / SR)
        y += a * (x - y)
        out.append(y)
    return out


def whoosh():
    r = random.Random(3)
    n = int(SR * 0.62)
    noise = [r.uniform(-1, 1) for _ in range(n)]
    sweep = lambda i: 350 + 5200 * math.sin(math.pi * i / n) ** 2          # opens up to the peak, closes after it
    body = lowpass(lowpass(noise, sweep), sweep)
    env = lambda i: math.sin(math.pi * min(1, (i / n) ** 0.8)) ** 1.6
    return [b * env(i) * (1 + 0.25 * math.sin(i / SR * 2 * math.pi * 38)) for i, b in enumerate(body)]


def rattle():
    r = random.Random(5)
    n = int(SR * 0.55)
    out = [0.0] * n
    t = 0.0
    while t < 0.5:                                                         # irregular metallic clinks of a loose latch
        f0 = r.choice([1650, 2100, 2750, 3300])
        amp = r.uniform(0.5, 1.0) * (1 - t * 0.5)
        s0 = int(t * SR)
        for k in range(int(SR * 0.07)):
            if s0 + k >= n:
                break
            e = math.exp(-k / (SR * 0.012))
            out[s0 + k] += amp * e * (math.sin(2 * math.pi * f0 * k / SR) + 0.5 * math.sin(2 * math.pi * f0 * 2.4 * k / SR) + 0.3 * r.uniform(-1, 1))
        t += r.uniform(0.045, 0.085)
    return out


def step():
    r = random.Random(7)
    n = int(SR * 0.16)
    thud = [math.sin(2 * math.pi * (140 - 60 * i / n) * i / SR) * math.exp(-i / (SR * 0.035)) for i in range(n)]
    click = lowpass([r.uniform(-1, 1) * math.exp(-i / (SR * 0.006)) for i in range(n)], 2400)
    return [a + 0.5 * b for a, b in zip(thud, click)]


def skid():
    r = random.Random(9)
    n = int(SR * 0.5)
    noise = [r.uniform(-1, 1) for _ in range(n)]
    gr = lowpass(noise, lambda i: 2600 - 1700 * i / n)
    hp = [g - l for g, l in zip(gr, lowpass(gr, 500))]
    return [h * (min(1, i / (SR * 0.02))) * (1 - i / n) ** 1.3 * (0.7 + 0.3 * math.sin(i / SR * 2 * math.pi * 55)) for i, h in enumerate(hp)]


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    write("l2cabin_whoosh.wav", whoosh(), 0.8)
    write("l2cabin_rattle.wav", rattle(), 0.8)
    write("l2cabin_step.wav", step(), 0.7)
    write("l2cabin_skid.wav", skid(), 0.75)
