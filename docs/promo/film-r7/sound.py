# The sound of the film: sparse piano, soft taps, a chime when lunch changes. Time marks match src/copy.ts.
import numpy as np, soundfile as sf, subprocess, sys, re
from scipy.signal import butter, sosfilt, resample_poly, fftconvolve
SR = 48000; N = SR * 52; rng = np.random.default_rng(7)
T = {k: float(v) for k, v in re.findall(r'(\w+): ([\d.]+)', re.search(r'T = \{(.*?)\}', open('src/copy.ts').read()).group(1))}
music = np.zeros((N + SR * 8, 2)); foley = np.zeros((N + SR * 8, 2))
base = {'C': 0, 'D#': 3, 'F#': 6, 'A': 9}; cache = {}
def note(name, t, g=.5, dur=5., pan=0.):
    p = {'C':0,'C#':1,'D':2,'D#':3,'E':4,'F':5,'F#':6,'G':7,'G#':8,'A':9,'A#':10,'B':11}; n = p[name[:-1]] + 12 * int(name[-1])
    s = min(((b + 12 * o, f'{k}{o}') for k, b in base.items() for o in range(1, 8) if (k, o) != ('A', 0)), key=lambda x: abs(x[0] - n))
    if (s[1], n) not in cache:
        x, r = sf.read(f'piano/package/audio/{s[1]}v8.mp3', always_2d=True); x = x if x.shape[1] == 2 else np.repeat(x, 2, 1)
        k = 2 ** ((n - s[0]) / 12) * r / SR; i = np.arange(0, min(len(x) - 2, SR * 9 * k), k); cache[(s[1], n)] = np.stack([np.interp(i, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
    x = cache[(s[1], n)][:int(dur * SR)].copy(); f = min(len(x), int(.6 * SR)); x[-f:] *= np.linspace(1, 0, f)[:, None] ** 2
    a = int(t * SR); x = x * g * np.array([1 - max(0, pan), 1 + min(0, pan)]); e = min(len(music), a + len(x)); music[a:e] += x[:e - a]
def band(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def put(x, t, g=1., pan=0.):
    a = int(t * SR); e = min(len(foley), a + len(x)); foley[a:e] += (x[:e - a] * g)[:, None] * np.array([1 - max(0, pan), 1 + min(0, pan)])
def draw(t, d, g, lo=2200, hi=6500, pan=0.):                                      # a compass point on stone
    n = int(d * SR); u = np.linspace(0, 1, n); x = band(rng.normal(0, 1, n), lo, hi); grit = 1 + .55 * np.interp(np.arange(n), np.arange(0, n + 400, 400), rng.normal(0, 1, len(np.arange(0, n + 400, 400)))); put(x * grit * np.sin(np.pi * u) ** .6 * (1 - .4 * u), t, g, pan)
def tap(t, g, f=1500, pan=0.):                                                    # a key
    n = int(.05 * SR); u = np.arange(n) / SR; put(band(rng.normal(0, 1, n), 900, 7000) * np.exp(-u * 190) + .5 * np.sin(2 * np.pi * f * u) * np.exp(-u * 260) + .8 * np.sin(2 * np.pi * 190 * u) * np.exp(-u * 95), t, g, pan)
def slide(t, d, g, pan=0.):                                                       # a bowl pushed over stone
    n = int(d * SR); u = np.linspace(0, 1, n); r = rng.normal(0, 1, n); x = band(r, 220, 900) * 1.3 + band(r, 1700, 3600) * .5; put(x * (np.sin(np.pi * u) ** .8) * (1 + .3 * np.sin(2 * np.pi * 17 * u * d + rng.random() * 6)), t, g, pan)
def clink(t, g, fs=(1180, 2790, 4430, 6120), decay=16, pan=0.):                    # stoneware touching stone
    n = int(.6 * SR); u = np.arange(n) / SR; x = sum(np.sin(2 * np.pi * f * u) * np.exp(-u * decay * (1 + i * .7)) / (1 + i) for i, f in enumerate(fs)); x += band(rng.normal(0, 1, n), 300, 1400) * np.exp(-u * 70) * .8; put(x, t, g, pan)
def air(t, d, g, lo, hi, pan=0.):                                                 # light and steam passing
    n = int(d * SR); u = np.linspace(0, 1, n); x = band(rng.normal(0, 1, n), lo, hi, 1); put(x * np.sin(np.pi * u) ** 2, t, g, pan)
def paper(t, d, g): air(t, d, g, 700, 4200)

# piano, in D: low notes mark each scene, a few above them; thin, so a voice can sit over it
low = [(0, 'D3'), (3.4, 'A2'), (T['type'], 'G2'), (T['type'] + 3.6, 'D3'), (T['learn'], 'B2'), (T['learn'] + 3.4, 'G2'), (T['pass'], 'A2'), (T['pass'] + 4.4, 'E3'), (T['poori'], 'B2'), (T['poori'] + 3.2, 'F#3'), (T['less'], 'G2')]
for t, n in low: note(n, t, .42)
high = [('A4', .4), ('F#5', 1.6), ('E5', 2.8), ('D5', 4.4), ('C#5', 5.6), ('D4', 7.5), ('B4', 8.4), ('A4', 9.8), ('F#5', 11.0), ('E5', 12.2), ('A4', 13.6), ('F#4', 15.5), ('D5', 16.4), ('F#5', 17.6), ('B4', 19.0), ('D5', 20.2), ('E4', 22.5), ('C#5', 23.6), ('E5', 25.2), ('B4', 27.0), ('G#4', 28.2), ('F#4', 31.0), ('D5', 32.2), ('C#5', 34.2), ('D4', 37.0), ('B4', 38.0)]
for n, t in high: note(n, t, .29)
U = T['turn']; note('D3', U + .25, .4); note('A4', U + .5, .32); note('D5', U + 1.4, .3); note('F#5', U + 2.6, .3); note('E5', U + 3.9, .26)
E = T['end']
for n, d, g in [('D2', 0, .42), ('D3', 0, .4), ('A3', .15, .3), ('F#4', .3, .32), ('D5', 1.5, .34), ('A5', 2.4, .22)]: note(n, E + d, g, 6.8)

def keys(s, a, b):
    for i, c in enumerate(s): tap(a + (b - a) * (i + .5) / len(s), .075 * (.8 + .4 * rng.random()) * (1.25 if c == ' ' else 1), 1300 + 500 * rng.random(), rng.random() * .3 - .15)
def lift(t): paper(t, .7, .022)
air(1.4, 3.6, .07, 300, 2600, -.2); air(2.2, 3.2, .04, 3000, 9000, .3)
Y = T['type']; lift(Y - .2); keys('rice, sambar, beans palya', Y + 1, Y + 2.7); tap(Y + 2.95, .14, 620); lift(Y + 3.1)
for i in range(3): tap(Y + 3.6 + i * .2, .05, 900)
L = T['learn']; lift(L - .1); lift(L + 1.6); lift(L + 2.75); draw(L + 3.4, .6, .04)
P = T['pass']; lift(P + .2); tap(P + 1.9, .15, 620); lift(P + 2.1); tap(P + 4.1, .15, 620); lift(P + 4.3)
Q = T['poori']; lift(Q); keys('5 pooris with saagu', Q + 1.1, Q + 2.6); tap(Q + 3.6, .15, 620)
lift(T['less']); air(U + .3, 2.4, .05, 400, 3000); draw(E + .5, .8, .03)

def room(x, d=1.5, g=.16):
    n = int(d * SR); ir = rng.normal(0, 1, (n, 2)) * np.exp(-np.arange(n) / SR * 5.2)[:, None]; ir = np.stack([band(ir[:, k], 250, 5200, 1) for k in (0, 1)], 1); ir /= np.sqrt((ir ** 2).sum(0)); return x + g * np.stack([fftconvolve(x[:, k], ir[:, k])[:len(x)] for k in (0, 1)], 1)
music = room(music)
def bell(t, f0, g):
    u = np.arange(int(3.5 * SR)) / SR; b = sum(a * np.sin(2 * np.pi * f0 * f * u) * np.exp(-u * d) for f, a, d in [(1, 1, 1.4), (2, .4, 2.2), (3, .18, 3.2), (1.5, .25, 2)]) * np.minimum(1, u / .004); k = int(t * SR); ch = np.zeros_like(music); m = min(len(b), len(ch) - k); ch[k:k + m] = b[:m, None] * g; return room(ch, 2., .3)
x = music * .95 + foley + bell(U, 1174.66, .1) + bell(Y + 3.3, 880, .035) + bell(P + 4.75, 880, .035)
x = x[:N]; f = int(1.1 * SR); x[-f:] *= np.linspace(1, 0, f)[:, None] ** 1.5
sf.write('mix.wav', x / np.abs(x).max() * .7, SR, subtype='FLOAT')
