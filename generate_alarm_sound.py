import wave
import struct
import math
import os

# Create audio directory if it doesn't exist
os.makedirs('assets/audio', exist_ok=True)

# Generate a simple alarm-like dual-tone sound
filepath = 'assets/audio/sfx_car_alarm.wav'
sample_rate = 44100
duration = 1.0 # seconds

with wave.open(filepath, 'w') as wav_file:
    wav_file.setnchannels(1)
    wav_file.setsampwidth(2)
    wav_file.setframerate(sample_rate)
    
    for i in range(int(sample_rate * duration)):
        # Alternate frequencies to simulate a crude car alarm
        t = float(i) / sample_rate
        freq = 800.0 if (i // 11000) % 2 == 0 else 1000.0
        value = int(32767.0 * 0.5 * math.sin(2.0 * math.pi * freq * t))
        data = struct.pack('<h', value)
        wav_file.writeframesraw(data)
        
print("Dummy alarm sound generated successfully.")
