"""Lays the phrases of the new part (plate.mp3) into audio/vo.wav, each on its picture and at the level of the old lines. [start, end in the take, film time]"""
import numpy as np, soundfile as sf, subprocess
SEG = [[0.1, 0.8, 18.65], [1.5, 2.15, 20.35], [2.82, 3.9, 22.05], [4.53, 5.61, 24.05], [6.33, 8.5, 27.2]]
vo, sr = sf.read('audio/vo.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'plate.mp3', '-ar', str(sr), '-ac', '1', 'audio/plate.wav'], check=True)
x, _ = sf.read('audio/plate.wav')
for a, b, t in SEG:
    s = x[int(a * sr):int(b * sr)].copy(); f = int(.02 * sr); s[:f] *= np.linspace(0, 1, f); s[-f:] *= np.linspace(1, 0, f)
    s *= min(2.2, 10 ** (-22.8 / 20) / np.sqrt((s[np.abs(s) > .004] ** 2).mean()))
    i = int(t * sr); vo[i:i + len(s)] += s
sf.write('audio/vo.wav', vo, sr)
