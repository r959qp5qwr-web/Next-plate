# Sound for the test clip, made here from tones and noise. No voice. Usage: sound.py out.wav
import numpy as np, wave, sys
SR = 44100; D = 37.5; N = int(SR * D); L = np.zeros(N + SR * 6); R = np.zeros(N + SR * 6); g = np.random.default_rng(3)
def put(x, t, v=1., pan=0.):
    i = int(t * SR); n = min(len(x), len(L) - i); L[i:i+n] += x[:n] * v * np.cos((pan + 1) * np.pi / 4); R[i:i+n] += x[:n] * v * np.sin((pan + 1) * np.pi / 4)
def note(m, d=4.0, soft=1.0):
    f = 440 * 2 ** ((m - 69) / 12); t = np.arange(int(d * SR)) / SR; x = 0
    for k in range(1, 9): x = x + np.exp(-k * .55 * soft) * np.sin(2 * np.pi * f * k * np.sqrt(1 + .0004 * k * k) * t + k) * np.exp(-t * (.75 + .38 * k) * (f / 260) ** .4)
    x *= np.minimum(1, t / .006); return x * np.minimum(1, (d - t) / .2)
def band(n, lo, hi):
    X = np.fft.rfft(g.standard_normal(n)); f = np.fft.rfftfreq(n, 1 / SR); X *= np.exp(-((np.log(f + 1) - np.log((lo * hi) ** .5)) / (np.log(hi / lo) / 2)) ** 2); y = np.fft.irfft(X, n); return y / np.abs(y).max()
def grains(d, rev=False):   # many small dry ticks under a soft rush of air: rice moving over steel
    n = int(d * SR); t = np.linspace(0, 1, n); e = np.sin(np.pi * t ** .8) ** 1.5; x = band(n, 900, 6000) * e * .3
    for _ in range(int(420 * d)):
        i = int(g.beta(2.2, 2) * (n - 700)); k = np.arange(600); f = g.uniform(2200, 7200); x[i:i+600] += g.uniform(.03, .16) * np.sin(2 * np.pi * f * k / SR) * np.exp(-k / g.uniform(30, 120))
    return x[::-1] if rev else x
tick = lambda f, d, v: v * np.sin(2 * np.pi * f * np.arange(int(d * SR)) / SR) * np.exp(-np.arange(int(d * SR)) / (d * SR / 6))
def phrase(ns, step, d=4.2): x = np.zeros(int((len(ns) * step + d) * SR)); [x.__setitem__(slice(int(i * step * SR), int(i * step * SR) + int(d * SR)), x[int(i * step * SR):int(i * step * SR) + int(d * SR)] + note(m, d)) for i, m in enumerate(ns)]; return x
# opening: one held note, then the figure as the food rises
put(note(50, 6), .2, .30); put(phrase([62, 66, 69, 74, 78, 81], .46), 1.5, .20, .15); put(grains(3.3), 1.3, .55, -.2); put(note(74, 5), 4.55, .22); put(note(62, 5), 4.55, .2)
# the rewind: the same figure and the same grains played backwards
back = phrase([62, 66, 69, 74, 78, 81], .36, 2.0)[::-1]; put(back[:int(2.9 * SR)] * np.linspace(.25, 1, int(2.9 * SR)), 7.3, .24, -.15); put(grains(2.7, True), 7.4, .6, .1); put(note(45, 4), 10.05, .3)
# Monday: the words go into the box, are sent, and become the plate
key = lambda: tick(g.uniform(1500, 2100), .03, .11) + band(int(.03 * SR), 1500, 5000) * np.exp(-np.arange(int(.03 * SR)) / 260) * .1
for i in range(3): put(tick(700 + 90 * i, .1, .16), 10.75 + i * .3, 1, -.1)
put(tick(620, .12, .2), 12.9); put(grains(2.7), 13.2, .5, -.1); put(phrase([59, 62, 66, 71], .5), 13.5, .2)
for i, m in enumerate([66, 69, 74]): put(note(m, 3.4), 15.7 + i * .25, .2, .2)
put(note(47, 5), 15.7, .22); put(note(43, 5), 19.1, .24)
# one low wooden knock for each word kept; typed again on Wednesday, and three more
knock = lambda f: tick(f, .16, .34) + band(int(.16 * SR), 300, 1500) * np.exp(-np.arange(int(.16 * SR)) / 500) * .12
for t0 in (20.2, 24.6): [put(knock(f), t0 + i * .12, 1, .25) for i, f in enumerate((210, 235, 264))]
for i in range(25): put(key(), 22.3 + i * .052, .8, .1)
put(tick(620, .12, .2), 24.3); [put(note(m, 4), 24.7 + i * .12, .17, .2) for i, m in enumerate((62, 66, 69))]
for t0 in (25.7, 26.4, 27.1): put(tick(420, .08, .12), t0)
# Sunday
put(note(50, 6), 27.8, .3); put(phrase([62, 66, 69, 74, 78, 81, 86], .43), 28.5, .22, .15); put(grains(3.0), 28.4, .55, -.2); [put(note(m, 6), 31.5, .17) for m in (50, 62, 69, 78)]; [put(note(m, 6), 34.3 + i * .12, .17) for i, m in enumerate((43, 59, 66, 74))]
x = np.stack([L, R]); wet = np.zeros_like(x)   # a small room
for d, v in ((.031, .3), (.047, .26), (.071, .22), (.113, .17), (.171, .13), (.263, .09), (.397, .06)): k = int(d * SR); wet[0, k:] += x[1, :-k] * v; wet[1, k:] += x[0, :-k] * v
x = (x + wet * .7)[:, :N]; x[:, -int(1.2 * SR):] *= np.linspace(1, 0, int(1.2 * SR)); x = np.tanh(x / np.abs(x).max() * 1.5) / np.tanh(1.5) * .9
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x.T * 32767).astype('<i2').tobytes()); w.close()
