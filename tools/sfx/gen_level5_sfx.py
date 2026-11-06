#!/usr/bin/env python3
"""gen_level5_sfx.py: generates sound effects for Level 5 (cork pop shotgun, burger splat)."""
import math
import os
import random
import struct
import wave

SR = 44100
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "assets", "audio")

def write_wav(name, data, peak=0.92):
    m = max(abs(x) for x in data) or 1.0
    frames = b"".join(struct.pack("<h", int(max(-1, min(1, x / m * peak)) * 32767)) for x in data)
    path = os.path.join(OUT, name)
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(frames)
    print("Wrote", path, round(len(data) / SR, 3), "s")

def cork_pop():
    # Punchy champagne pop + shotgun pressure burst
    n = int(SR * 0.28)
    r = random.Random(42)
    data = []
    for i in range(n):
        t = i / SR
        # Initial pop: steep sine chirp down 420 Hz -> 85 Hz
        freq = 380 * math.exp(-t * 35) + 65
        phase = 2 * math.pi * freq * t
        sine_pop = math.sin(phase) * math.exp(-t * 28)
        
        # Sub thump
        sub = math.sin(2 * math.pi * 95 * t) * math.exp(-t * 22)
        
        # High pressure whoosh / gas hiss
        hiss = r.uniform(-1, 1) * math.exp(-t * 32) * (0.8 if t < 0.05 else 0.3)
        
        # Cork squeak transient (first 15ms)
        squeak = math.sin(2 * math.pi * 1800 * t) * math.exp(-t * 90) * 0.4
        
        sample = (sine_pop * 1.4 + sub * 0.8 + hiss * 0.7 + squeak) * min(1.0, t * 1200)
        data.append(sample)
    return data

def burger_splat():
    # Juicy squelch + crunch on burger kill
    n = int(SR * 0.32)
    r = random.Random(108)
    data = []
    for i in range(n):
        t = i / SR
        # Squelch pitch drops from 700 Hz -> 120 Hz
        freq = 550 * math.exp(-t * 22) + 110
        sine = math.sin(2 * math.pi * freq * t) * math.exp(-t * 16)
        
        # Meat squish noise
        squish = r.uniform(-1, 1) * math.exp(-t * 20)
        
        # Crunch snap
        snap = (1.0 if t < 0.008 else 0.0) * r.uniform(-1, 1)
        
        sample = (sine * 0.9 + squish * 0.65 + snap * 0.8) * min(1.0, t * 800)
        data.append(sample)
    return data

def pizza_shot():
    # Punchy comic pistol crack / gunshot
    n = int(SR * 0.22)
    r = random.Random(77)
    data = []
    for i in range(n):
        t = i / SR
        # Sharp gunshot crack: 950 Hz -> 90 Hz drop
        freq = 880 * math.exp(-t * 40) + 85
        sine = math.sin(2 * math.pi * freq * t) * math.exp(-t * 26)
        
        # Gunpowder noise burst
        noise = r.uniform(-1, 1) * math.exp(-t * 30) * (1.2 if t < 0.04 else 0.4)
        
        # High-frequency hammer click
        click = math.sin(2 * math.pi * 2400 * t) * math.exp(-t * 120) * 0.5
        
        sample = (sine * 1.1 + noise * 0.85 + click) * min(1.0, t * 1500)
        data.append(sample)
    return data

def car_skid():
    # Dramatic tire screech / brake skid
    n = int(SR * 0.65)
    r = random.Random(333)
    data = []
    for i in range(n):
        t = i / SR
        # Modulated friction screech: 1400 Hz modulated at 28 Hz
        mod = 1.0 + 0.35 * math.sin(2 * math.pi * 28 * t)
        screech_f = (1200 + 400 * math.exp(-t * 4)) * mod
        s1 = math.sin(2 * math.pi * screech_f * t)
        s2 = math.sin(2 * math.pi * (screech_f * 1.48) * t) * 0.5
        
        # Asphalt smoke hiss
        hiss = r.uniform(-1, 1) * (0.6 + 0.4 * math.sin(2 * math.pi * 14 * t))
        
        env = math.sin(math.pi * min(1.0, t / 0.65)) * math.exp(-t * 2.2)
        sample = (s1 * 0.7 + s2 * 0.4 + hiss * 0.45) * env
        data.append(sample)
    return data

if __name__ == "__main__":
    write_wav("sfx_cork_pop.wav", cork_pop())
    write_wav("sfx_burger_splat.wav", burger_splat())
    write_wav("sfx_pizza_shot.wav", pizza_shot())
    write_wav("sfx_car_skid.wav", car_skid())
