#!/usr/bin/env python3
"""
gen_bob_talk.py
Synthesizes a friendly, low-pitched cartoon mumble / gibberish speech sound
for Fat Bob in Level 2 Cabin Cutscene (similar to Banjo-Kazooie / Animal Crossing / Sims).
"""

import os
import numpy as np
import soundfile as sf
import scipy.signal

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT_DIR = os.path.join(ROOT, "main", "cutscenes", "level2_cabin", "sounds")
os.makedirs(OUT_DIR, exist_ok=True)
TARGET_WAV = os.path.join(OUT_DIR, "l2cabin_bob_talk.wav")

def make_vowel_formant(sr, duration_s, f0, f1_hz, f2_hz, bw=80):
    n_samples = int(sr * duration_s)
    t = np.linspace(0, duration_s, n_samples, endpoint=False)
    
    # Pulse train excitation with slight jitter and harmonics
    phase = 2 * np.pi * np.cumsum(f0) / sr
    # Glottal pulse approximation: soft sawtooth + sine
    glottal = (np.mod(phase, 2 * np.pi) / (2 * np.pi)) ** 1.5 - 0.5
    glottal += 0.3 * np.sin(phase) + 0.15 * np.sin(2 * phase)
    
    # Resonant bandpass filters for Formant 1 and Formant 2
    def bpf(signal, freq, bandwidth):
        q = freq / max(bandwidth, 20)
        b, a = scipy.signal.iirpeak(freq, q, fs=sr)
        return scipy.signal.lfilter(b, a, signal)
    
    out1 = bpf(glottal, f1_hz, bw)
    out2 = bpf(glottal, f2_hz, bw * 1.2) * 0.6
    combined = out1 + out2
    
    # Envelope: gentle attack and decay
    att = min(int(0.02 * sr), n_samples // 4)
    dec = min(int(0.03 * sr), n_samples // 4)
    env = np.ones(n_samples)
    if att > 0:
        env[:att] = np.linspace(0, 1, att)
    if dec > 0:
        env[-dec:] = np.linspace(1, 0, dec)
    
    return combined * env

def main():
    sr = 44100
    # Bob has a deep, warm, chubby voice: base pitch ~120 Hz with playful vocal inflections
    # Syllables sequence: "m-bwa, do-ru, hum-wa, cha-bu, hm?"
    syllables = [
        # (duration, pitch_start, pitch_end, F1, F2, pause)
        (0.18, 125, 130, 450, 950, 0.04),   # "bwoh"
        (0.14, 130, 120, 550, 1100, 0.03),  # "dah"
        (0.20, 122, 135, 380, 800, 0.08),   # "mhh"
        (0.16, 135, 128, 480, 1020, 0.04),  # "ro"
        (0.22, 128, 142, 600, 1250, 0.12),  # "wah?" (inflection up)
        (0.15, 120, 115, 360, 750, 0.04),   # "duh"
        (0.18, 118, 124, 450, 980, 0.03),   # "buh"
        (0.14, 124, 122, 520, 1150, 0.04),  # "na"
        (0.20, 122, 116, 380, 800, 0.14),   # "m-hm"
        (0.16, 126, 134, 460, 1000, 0.04),  # "teh"
        (0.24, 134, 148, 420, 880, 0.08),   # "boo?" (friendly question)
    ]
    
    chunks = []
    for dur, p_start, p_end, f1, f2, pause in syllables:
        n = int(sr * dur)
        f0_curve = np.linspace(p_start, p_end, n)
        # slight natural vibrato
        vib = 2.5 * np.sin(2 * np.pi * 5.5 * np.linspace(0, dur, n))
        f0_curve += vib
        
        chunk = make_vowel_formant(sr, dur, f0_curve, f1, f2)
        chunks.append(chunk)
        if pause > 0:
            chunks.append(np.zeros(int(sr * pause)))
            
    audio = np.concatenate(chunks)
    
    # Warm saturation & lowpass smoothing
    audio = np.tanh(audio * 2.2)
    sos = scipy.signal.butter(4, 3200, btype='lowpass', fs=sr, output='sos')
    audio = scipy.signal.sosfilt(sos, audio)
    
    # Normalize peak to -1.5 dB
    peak = np.max(np.abs(audio))
    if peak > 0:
        audio = audio / peak * 0.85
        
    sf.write(TARGET_WAV, audio, sr)
    print(f"Generated {TARGET_WAV} ({len(audio)/sr:.2f} s)")

if __name__ == "__main__":
    main()

