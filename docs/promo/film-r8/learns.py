"""Lays the seven phrases of the new part (learns.mp3) into audio/vo.wav, each on its picture and at the level of the old lines. [start, end in the take, film time]"""
import numpy as np, soundfile as sf, subprocess
SEG = [[0, 1.33, 18.65], [1.8, 2.82, 20.5], [3.17, 4.15, 21.85], [4.6, 5.55, 23.95], [5.88, 7.28, 25.2], [7.57, 9.27, 27.5], [9.55, 10.5, 29.5]]
vo, sr = sf.read('audio/vo.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'learns.mp3', '-ar', str(sr), '-ac', '1', 'audio/learns.wav'], check=True)
x, _ = sf.read('audio/learns.wav')
for a, b, t in SEG:
    s = x[int(a * sr):int(b * sr)].copy(); f = int(.02 * sr); s[:f] *= np.linspace(0, 1, f); s[-f:] *= np.linspace(1, 0, f)
    s *= min(2.2, 10 ** (-22.8 / 20) / np.sqrt((s[np.abs(s) > .004] ** 2).mean()))
    i = int(t * sr); vo[i:i + len(s)] += s
sf.write('audio/vo.wav', vo, sr)
