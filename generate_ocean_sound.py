"""
generate_ocean_sound.py
Generates a realistic, soothing, seamless looping ocean waves audio file (WAV).
Simulates rhythmic surf, foam froth, and deep tide ebb-and-flow.
"""

import math
import random
import struct
import wave

SAMPLE_RATE = 44100
DURATION = 8.0  # 8 second seamless loop
NUM_SAMPLES = int(SAMPLE_RATE * DURATION)
OUT_PATH = "assets/audio/ocean_waves.wav"

def generate_wave_sound():
    random.seed(42)
    # Pink noise state filters
    b0 = b1 = b2 = b3 = b4 = b5 = b6 = 0.0

    samples = []
    for i in range(NUM_SAMPLES):
        t = i / SAMPLE_RATE

        # White noise sample
        white = random.uniform(-1.0, 1.0)

        # Paul Kellet's filtered pink noise filter
        b0 = 0.99886 * b0 + white * 0.0555179
        b1 = 0.99332 * b1 + white * 0.0750759
        b2 = 0.96900 * b2 + white * 0.1538520
        b3 = 0.86650 * b3 + white * 0.3104856
        b4 = 0.55000 * b4 + white * 0.5329522
        b5 = -0.7616 * b5 - white * 0.0168980
        pink = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362
        b6 = white * 0.115926

        # Two overlapping wave roll envelopes (period 4.0s and 8.0s) for natural swell
        phase1 = (2.0 * math.pi * t) / (DURATION / 2.0)
        phase2 = (2.0 * math.pi * t) / DURATION

        # Asymmetric wave shape: gentle build up, crest, slow wash out
        swell = 0.5 + 0.35 * math.sin(phase1 - 0.5) + 0.15 * math.cos(phase2)
        swell = max(0.15, min(1.0, swell ** 1.8))

        # Higher frequency spray/foam texture during crest
        foam = (random.uniform(-1.0, 1.0) * 0.18) * (swell ** 2)

        sample_val = (pink * 0.12 * swell + foam * 0.08)

        # Soft limiter
        sample_val = math.tanh(sample_val * 2.2) * 0.75
        samples.append(sample_val)

    # Crossfade start and end for 100% click-free seamless loop
    fade_len = int(SAMPLE_RATE * 0.5)  # 0.5 sec crossfade
    for j in range(fade_len):
        weight = j / fade_len
        end_idx = NUM_SAMPLES - fade_len + j
        blended = samples[end_idx] * (1.0 - weight) + samples[j] * weight
        samples[j] = blended
        samples[end_idx] = blended

    # Write WAV (16-bit PCM Mono)
    with wave.open(OUT_PATH, "w") as wav_file:
        wav_file.setnchannels(1)
        wav_file.setsampwidth(2)
        wav_file.setframerate(SAMPLE_RATE)

        raw_bytes = bytearray()
        for s in samples:
            int_val = int(max(-32767, min(32767, s * 32767)))
            raw_bytes.extend(struct.pack("<h", int_val))
        wav_file.writeframes(raw_bytes)

    print(f"Generated looping ocean sound: {OUT_PATH} ({DURATION}s, {SAMPLE_RATE}Hz)")

if __name__ == "__main__":
    generate_wave_sound()
