import wave
import struct
import math
import random
import os

SAMPLE_RATE = 44100

def write_wav(filename, samples):
    os.makedirs(os.path.dirname(filename), exist_ok=True)
    with wave.open(filename, 'w') as wav_file:
        wav_file.setnchannels(1)
        wav_file.setsampwidth(2)
        wav_file.setframerate(SAMPLE_RATE)
        for s in samples:
            # clamp and convert to 16-bit short
            val = int(max(-1.0, min(1.0, s)) * 32767)
            wav_file.writeframesraw(struct.pack('<h', val))

def generate_step():
    duration = 0.12
    samples = []
    num_samples = int(SAMPLE_RATE * duration)
    phase = 0.0
    for i in range(num_samples):
        t = i / SAMPLE_RATE
        env = math.exp(-t * 35.0)
        freq = 180.0 - (100.0 * (t / duration))
        phase += 2.0 * math.pi * freq / SAMPLE_RATE
        osc = math.sin(phase)
        noise = random.uniform(-1.0, 1.0) * env * 0.3
        s = (osc * 0.6 + noise) * env
        samples.append(s)
    return samples

def generate_racket_hit():
    duration = 0.15
    samples = []
    num_samples = int(SAMPLE_RATE * duration)
    phase1 = 0.0
    phase2 = 0.0
    for i in range(num_samples):
        t = i / SAMPLE_RATE
        env = math.exp(-t * 25.0)
        freq1 = 120.0 + 260.0 * math.exp(-t * 30.0)
        phase1 += 2.0 * math.pi * freq1 / SAMPLE_RATE
        freq2 = 440.0
        phase2 += 2.0 * math.pi * freq2 / SAMPLE_RATE
        osc1 = math.sin(phase1)
        osc2 = math.sin(phase2) * 0.4
        noise = random.uniform(-1.0, 1.0) * 0.2 * math.exp(-t * 60.0)
        s = (osc1 + osc2 + noise) * env
        samples.append(s)
    return samples

def generate_crate_hit():
    duration = 0.10
    samples = []
    num_samples = int(SAMPLE_RATE * duration)
    phase = 0.0
    for i in range(num_samples):
        t = i / SAMPLE_RATE
        env = math.exp(-t * 35.0)
        freq = 90.0 + 130.0 * math.exp(-t * 40.0)
        phase += 2.0 * math.pi * freq / SAMPLE_RATE
        osc = math.sin(phase)
        osc = osc + 0.3 * math.sin(phase * 2.0)
        noise = random.uniform(-1.0, 1.0) * 0.1 * math.exp(-t * 50.0)
        s = (osc * 0.8 + noise) * env
        samples.append(s)
    return samples

def generate_crate_shatter():
    duration = 0.40
    samples = []
    num_samples = int(SAMPLE_RATE * duration)
    snaps = [(random.uniform(0.0, 0.15), random.uniform(100.0, 300.0)) for _ in range(12)]
    
    for i in range(num_samples):
        t = i / SAMPLE_RATE
        main_env = math.exp(-t * 12.0)
        s = random.uniform(-1.0, 1.0) * main_env * 0.7
        for snap_t, snap_f in snaps:
            if t > snap_t:
                dt = t - snap_t
                snap_env = math.exp(-dt * 40.0)
                s += math.sin(2.0 * math.pi * snap_f * dt) * snap_env * 0.4
        samples.append(s * 0.7)
    return samples

def generate_bgm_loop():
    bpm = 124.0
    bps = bpm / 60.0
    beat_dur = 1.0 / bps
    bar_dur = beat_dur * 4.0
    loop_dur = bar_dur * 4.0 # 4 bars
    
    samples = []
    num_samples = int(SAMPLE_RATE * loop_dur)
    
    bass_notes = [55.0, 55.0, 65.41, 65.41]
    arp_notes = [196.0, 261.63, 293.66, 392.0]
    
    bass_phase = 0.0
    arp_phase = 0.0
    
    for i in range(num_samples):
        t = i / SAMPLE_RATE
        beat = int(t / beat_dur)
        step_16th = int(t / (beat_dur / 4.0))
        bar = int(t / bar_dur)
        
        kick_t = t % beat_dur
        kick_env = math.exp(-kick_t * 15.0)
        kick_f = 60.0 + 100.0 * math.exp(-kick_t * 40.0)
        kick_s = math.sin(2.0 * math.pi * kick_f * kick_t) * kick_env * 0.7
        
        hat_t = (t - beat_dur/2.0) % beat_dur
        hat_env = math.exp(-hat_t * 40.0) if hat_t < beat_dur else 0
        hat_s = random.uniform(-1.0, 1.0) * hat_env * 0.2
        
        bass_note_idx = bar % len(bass_notes)
        bass_f = bass_notes[bass_note_idx]
        bass_t = t % (beat_dur / 2.0)
        bass_env = math.exp(-bass_t * 8.0)
        bass_phase += 2.0 * math.pi * bass_f / SAMPLE_RATE
        bass_s = (1.0 if math.sin(bass_phase) > 0 else -1.0) * 0.15 * bass_env
        
        arp_note_idx = (step_16th + bar) % len(arp_notes)
        arp_f = arp_notes[arp_note_idx]
        arp_t = t % (beat_dur / 4.0)
        arp_env = math.exp(-arp_t * 10.0)
        arp_phase += 2.0 * math.pi * arp_f / SAMPLE_RATE
        arp_s = math.sin(arp_phase) * arp_env * 0.2
        
        mixed = kick_s + hat_s + bass_s + arp_s
        samples.append(mixed * 0.8)
        
    return samples

def main():
    out_dir = r"c:\Users\MadKalmar\Scroll to Fit\assets\audio"
    os.makedirs(out_dir, exist_ok=True)
    
    print("Generating sfx_step.wav...")
    write_wav(os.path.join(out_dir, "sfx_step.wav"), generate_step())
    
    print("Generating sfx_racket_hit.wav...")
    write_wav(os.path.join(out_dir, "sfx_racket_hit.wav"), generate_racket_hit())
    
    print("Generating sfx_crate_hit.wav...")
    write_wav(os.path.join(out_dir, "sfx_crate_hit.wav"), generate_crate_hit())
    
    print("Generating sfx_crate_shatter.wav...")
    write_wav(os.path.join(out_dir, "sfx_crate_shatter.wav"), generate_crate_shatter())
    
    print("Generating bgm_loop.wav...")
    write_wav(os.path.join(out_dir, "bgm_loop.wav"), generate_bgm_loop())
    
    print("Audio generation complete.")

if __name__ == "__main__":
    main()
