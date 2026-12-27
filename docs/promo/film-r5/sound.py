# The sound of the film: sparse piano, dry foley, one second of nothing, one chime. Time marks match src/copy.ts.
import numpy as np, soundfile as sf, subprocess, sys, re
from scipy.signal import butter, sosfilt, resample_poly, fftconvolve
SR = 48000; N = SR * 38; rng = np.random.default_rng(7)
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

# piano, in D: two notes to open, a line that climbs, then nothing
for n, t, g in [('D3', 0, .42), ('A4', .35, .36), ('F#5', 1.1, .3), ('E5', 1.85, .26)]: note(n, t, g)
for n, t, g in [('G2', T['act1'], .44), ('D4', 3.4, .3), ('B4', 4.1, .32), ('A4', 5.2, .28), ('D5', 6.1, .34), ('A2', 7.4, .42), ('E4', 7.7, .26), ('C#5', 8.0, .32), ('E5', 8.6, .28)]: note(n, t, g)
for n, t, g in [('B2', T['bridge'], .42), ('F#4', T['bridge'] + .5, .28), ('D5', T['bridge'] + 2.3, .32), ('F#5', T['bridge'] + 2.85, .34), ('E5', T['bridge'] + 4.2, .24)]: note(n, t, g)
for n, t, g in [('G2', T['act2'], .42), ('B4', 15.6, .3), ('A4', 16.8, .26), ('G4', 18.0, .28), ('A2', 19.0, .4), ('E5', 19.7, .32)]: note(n, t, g)
for n, t, g in [('B2', T['act3'], .42), ('D5', T['act3'] + .5, .32), ('F#5', T['act3'] + 1.5, .3), ('E5', T['act3'] + 2.6, .26)]: note(n, t, g, 3)
for n, t, g in [('D3', 26.2, .34), ('A4', 26.9, .28), ('D5', 27.6, .3), ('F#5', 28.4, .3)]: note(n, t, g)
for n, t, g in [('G2', T['proof'], .44), ('D4', 29.6, .28), ('B4', 30.3, .3), ('D5', 31.1, .3), ('A2', 32.0, .42), ('E4', 32.3, .26), ('C#5', 33.0, .3)]: note(n, t, g)
for n, t, g in [('D2', T['end'], .42), ('D3', T['end'], .4), ('A3', 34.05, .32), ('F#4', 34.12, .32), ('D5', 34.9, .34), ('A5', 35.6, .24)]: note(n, t, g, 4)

draw(.05, 1.6, .05); draw(.3, 1.8, .038, 1500, 4200, .3)
for i in range(24): tap(.55 + i / 26 * 1.6, .012, 3200, (i % 2) * .4 - .2)
paper(T['act1'] - .05, .8, .06); air(4.9, 2.6, .075, 300, 2600, -.2); air(5.6, 2.2, .04, 3000, 9000, .3)
for d in (0, .14, .28): tap(7.72 + d, .05, 900)
paper(T['bridge'] - .1, .8, .06)
typed = 'rice, sambar, beans palya'
for i, c in enumerate(typed): tap(T['bridge'] + .8 + 1.35 * (i + .5) / len(typed), .085 * (.8 + .4 * rng.random()) * (1.25 if c == ' ' else 1), 1300 + 500 * rng.random(), rng.random() * .3 - .15)
for d in (2.3, 2.85): tap(T['bridge'] + d, .14, 620)
paper(T['act2'] - .5, .75, .055)
A = T['act2']; slide(A + .2, .95, .17, -.35); clink(A + 1.15, .06, pan=-.25); slide(A + 1.4, .6, .15, -.4); slide(A + 2.2, .65, .16, -.35); clink(A + 2.85, .065, pan=-.25); slide(A + 3.05, .6, .15, -.4); draw(A + 3.05, 1.0, .06); slide(A + 3.9, .8, .12, -.35); clink(A + 4.68, .07, (860, 2050, 3300), 13, -.3)
paper(T['act3'] - .1, .6, .05); draw(T['act3'] + .1, 1.2, .045)
for d in (0, .12, .24): tap(T['act3'] + .72 + d, .05, 900)
c = T['chime']; air(c + .2, 2.6, .05, 400, 3000)
for i in range(70): t = c + .1 + 1.5 * rng.random(); tap(t, .006 + .009 * rng.random(), 3600 + 2600 * rng.random(), rng.random() * .6 - .5)
paper(T['proof'] - .05, .7, .06)
for i in range(3): tap(T['proof'] + .8 + i * .2, .06, 900)
draw(T['end'] + .5, .6, .03)

# one dead second: the music and the room stop on the mark, then the chime
def hush(x):
    a, b = int((T['hush']) * SR), int(T['chime'] * SR); f = int(.045 * SR); x[a - f:a] *= np.linspace(1, 0, f)[:, None]; x[a:b] = 0
    tail = int(1.2 * SR); x[b:b + 200] *= 0; return x
def room(x, d=1.5, g=.16):
    n = int(d * SR); ir = rng.normal(0, 1, (n, 2)) * np.exp(-np.arange(n) / SR * 5.2)[:, None]; ir = np.stack([band(ir[:, k], 250, 5200, 1) for k in (0, 1)], 1); ir /= np.sqrt((ir ** 2).sum(0)); return x + g * np.stack([fftconvolve(x[:, k], ir[:, k])[:len(x)] for k in (0, 1)], 1)
music = room(music); early = music.copy(); early[int(T['hush'] * SR):] = 0; late = np.zeros_like(music); late[int(26.0 * SR):] = music[int(26.0 * SR):]
# nothing rings over from before the hush: the notes there are three seconds long and end with it
music = early + late; foley = hush(foley); music = hush(music)
u = np.arange(int(4.5 * SR)) / SR; bell = sum(a * np.sin(2 * np.pi * f * u) * np.exp(-u * d) for f, a, d in [(1174.66, 1, 1.2), (2349.3, .42, 2.0), (3520, .2, 3.1), (1760, .3, 1.7), (5873, .06, 6)]); bell *= np.minimum(1, u / .004)
ch = np.zeros_like(music); k = int(c * SR); ch[k:k + len(bell)] += bell[:, None] * .12; ch = room(ch, 2., .3); ch[:k] = 0
x = (music * .95 + foley + ch)[:N]; f = int(1.1 * SR); x[-f:] *= np.linspace(1, 0, f)[:, None] ** 1.5
sf.write('mix.wav', x / np.abs(x).max() * .7, SR, subtype='FLOAT')
