import wave
import math
import struct
import random

SAMPLE_RATE = 44100

def write_wav(filename, samples):
    with wave.open(filename, 'wb') as wav:
        wav.setnchannels(1)
        wav.setsampwidth(2)
        wav.setframerate(SAMPLE_RATE)
        raw = bytearray()
        for s in samples:
            val = max(-1.0, min(1.0, s))
            raw += struct.pack('<h', int(val * 32767))
        wav.writeframes(raw)
    print(f"Generated {filename} ({len(samples)} samples, {len(samples)/SAMPLE_RATE:.2f}s)")

def gen_blowout():
    dur = 1.25
    n = int(SAMPLE_RATE * dur)
    samples = [0.0] * n
    
    # 1. Explosive low-frequency punch (tire rupture)
    # Rapid pitch drop from 380 Hz to 55 Hz
    phase = 0.0
    for i in range(int(0.25 * SAMPLE_RATE)):
        t = i / SAMPLE_RATE
        env = math.exp(-t * 22.0)
        freq = 55.0 + 325.0 * math.exp(-t * 45.0)
        phase += 2.0 * math.pi * freq / SAMPLE_RATE
        # Add soft-clipping saturation
        sig = math.sin(phase) + 0.4 * math.sin(phase * 2.0)
        sig = math.tanh(sig * 2.2) * 0.95
        samples[i] += sig * env * 0.9
        
    # 2. Sharp initial shockwave transient (gunshot/whip-crack)
    for i in range(int(0.04 * SAMPLE_RATE)):
        t = i / SAMPLE_RATE
        env = math.exp(-t * 90.0)
        noise = (random.random() * 2.0 - 1.0)
        # Metallic ping at 2800 Hz
        ping = math.sin(2.0 * math.pi * 2800.0 * t) * math.exp(-t * 120.0)
        samples[i] += (noise * 0.7 + ping * 0.5) * env
        
    # 3. Violent escaping air hiss (high-pressure deflation)
    # Bandpass filtered noise decaying over 1.1s
    lp1, lp2 = 0.0, 0.0
    hp1, hp2 = 0.0, 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        noise = (random.random() * 2.0 - 1.0)
        # Bandpass around 2200 Hz
        lp1 += (noise - lp1) * 0.42
        hp1 += (lp1 - hp1) * 0.12
        bpass = lp1 - hp1
        
        # Envelope: sharp rise at t=0.03, then long hiss decay
        if t < 0.05:
            air_env = t / 0.05
        else:
            air_env = math.exp(-(t - 0.05) * 3.5)
            
        # Modulate with turbulence
        turbulence = 1.0 + 0.25 * math.sin(2.0 * math.pi * 24.0 * t) * (random.random() * 0.5 + 0.5)
        samples[i] += bpass * air_env * turbulence * 0.55
        
    return samples

def gen_tire_thump():
    dur = 0.28
    n = int(SAMPLE_RATE * dur)
    samples = [0.0] * n
    phase = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        env = math.exp(-t * 18.0)
        # Low frequency thump 75 Hz
        phase += 2.0 * math.pi * 75.0 / SAMPLE_RATE
        thump = math.sin(phase) + 0.3 * math.sin(phase * 2.0)
        
        # Scrape transient of deflated rubber on asphalt
        scrape = (random.random() * 2.0 - 1.0) * math.exp(-t * 35.0) * 0.35
        samples[i] = (thump * 0.8 + scrape) * env * 0.85
    return samples

def gen_hazard_tick():
    dur = 0.09
    n = int(SAMPLE_RATE * dur)
    samples = [0.0] * n
    
    # Click 1 at t=0
    for i in range(int(0.025 * SAMPLE_RATE)):
        t = i / SAMPLE_RATE
        env = math.exp(-t * 260.0)
        sig = math.sin(2.0 * math.pi * 2200.0 * t) * 0.6 + (random.random() * 2.0 - 1.0) * 0.4
        samples[i] += sig * env * 0.65
        
    # Click 2 at t=0.032
    i0 = int(0.032 * SAMPLE_RATE)
    for i in range(i0, int(0.065 * SAMPLE_RATE)):
        t = (i - i0) / SAMPLE_RATE
        env = math.exp(-t * 220.0)
        sig = math.sin(2.0 * math.pi * 1400.0 * t) * 0.5 + (random.random() * 2.0 - 1.0) * 0.3
        samples[i] += sig * env * 0.45
        
    return samples

def gen_shoulder_gravel():
    dur = 0.85
    n = int(SAMPLE_RATE * dur)
    samples = [0.0] * n
    
    lp = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        env = math.sin(math.pi * min(1.0, t / 0.15)) * math.exp(-max(0.0, t - 0.15) * 2.8)
        noise = (random.random() * 2.0 - 1.0)
        # Low-pass rumble
        lp += (noise - lp) * 0.08
        
        # Occasional pebble crunch transient
        pebble = 0.0
        if random.random() < 0.018:
            pebble = (random.random() * 2.0 - 1.0) * 0.6
            
        samples[i] = (lp * 0.7 + pebble * 0.5) * env * 0.75
    return samples

if __name__ == '__main__':
    write_wav('assets/audio/l1_blowout.wav', gen_blowout())
    write_wav('assets/audio/l1_tire_thump.wav', gen_tire_thump())
    write_wav('assets/audio/l1_hazard_tick.wav', gen_hazard_tick())
    write_wav('assets/audio/l1_shoulder_crunch.wav', gen_shoulder_gravel())
