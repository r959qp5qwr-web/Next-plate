# From the clean plates to everything that moves: the dissolving side bowls, the potato bowl, the smaller serving.
# python plates.py <in> <public> [act1|rice|parts]   in/: act1 act2 full small end322 (.png or .jpg), all from one camera
import cv2, numpy as np, sys, os, glob
IN, OUT, WHAT = sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else 'all'
W, H = 1296, 2304; K = W / 1530; SW, SH = 432, 768
def load(n): return cv2.resize(cv2.imread(glob.glob(f'{IN}/{n}.*')[0]), (W, H), interpolation=cv2.INTER_AREA)
full = load('full'); F = full.astype('float32')
def smooth(x, a, b): u = np.clip((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u)
def noise(w, h, cells, seed):
    r = np.random.default_rng(seed); n = np.zeros((h, w), 'float32'); a = 1.
    for o in range(4): c = cells * 2 ** o; n += a * cv2.resize(r.random((int(c * h / w) + 3, c + 3)).astype('float32'), (w, h), interpolation=cv2.INTER_CUBIC); a *= .5
    return (n - n.min()) / (n.max() - n.min())
yy, xx = np.mgrid[0:SH, 0:SW].astype('float32')
class Vapour:
    """soft smoke: what leaves the food is carried up by a slow swirl and thins out"""
    def __init__(s, rise, seed): s.d = np.zeros((SH, SW), 'float32'); s.c = np.zeros((SH, SW, 3), 'float32'); s.rise = rise; s.p = [noise(SW, SH * 2, 5, seed), noise(SW, SH * 2, 11, seed + 1)]
    def step(s, src, col, k, fade=.968):
        a = np.roll(s.p[0], -int(k * 1.6), 0)[:SH] * 60 + np.roll(s.p[1], -int(k * 2.6), 0)[:SH] * 16
        gy, gx = np.gradient(cv2.GaussianBlur(a, (0, 0), 3)); vx, vy = gy * 2.3 + .5, -gx * 2.3 - s.rise
        s.d = cv2.remap(s.d, xx - vx, yy - vy, cv2.INTER_LINEAR) * fade; s.c = cv2.remap(s.c, xx - vx, yy - vy, cv2.INTER_LINEAR) * fade
        s.d += src; s.c += src[..., None] * col
    def lay(s, img, strength):
        d = cv2.resize(cv2.GaussianBlur(s.d, (0, 0), 1.1), (W, H), interpolation=cv2.INTER_CUBIC); c = cv2.resize(cv2.GaussianBlur(s.c, (0, 0), 1.1), (W, H), interpolation=cv2.INTER_CUBIC)
        a = (1 - np.exp(-np.clip(d, 0, None) * strength))[..., None] * .86; return img * (1 - a) + c / np.maximum(d, 1e-3)[..., None] * a
def save(img, name): cv2.imwrite(f'{OUT}/{name}', np.clip(img, 0, 255).astype('uint8'), [cv2.IMWRITE_JPEG_QUALITY, 95])
WARM = np.array([222, 242, 253], 'float32')

def act1(n=192):                                           # film 0:03.0 to 0:09.4
    A = load('act1').astype('float32'); os.makedirs(f'{OUT}/act1', exist_ok=True)
    diff = cv2.GaussianBlur(np.abs(A - F).mean(2), (0, 0), 5); M = cv2.GaussianBlur(cv2.dilate((diff > 9).astype('float32'), np.ones((25, 25))), (0, 0), 6)
    Y, X = np.mgrid[0:H, 0:W].astype('float32'); wave = (X * .55 + Y * .84) / (W * .55 + H * .84)             # the light comes in from the top left
    at = 26 + wave * 62 + (noise(W, H, 9, 3) - .5) * 30; v = Vapour(1.9, 11); prev = np.ones((SH, SW), 'float32'); core = cv2.resize(smooth(np.abs(A - F).mean(2), 14, 40) * M, (SW, SH), interpolation=cv2.INTER_AREA); small = cv2.resize(A, (SW, SH), interpolation=cv2.INTER_AREA)
    for k in range(n):
        keep = 1 - smooth(k, at - 5, at + 17); s = cv2.resize(keep, (SW, SH), interpolation=cv2.INTER_AREA); v.step(np.clip(prev - s, 0, 1) * core * .95, small * .32 + WARM * .68, k); prev = s
        go = 1 - keep; m1 = X + 9 * go * np.sin(Y / 21 + k * .2); m2 = Y + 26 * go; lifted = cv2.remap(A, m1, m2, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)   # edges waver as they let go
        a = (keep * M)[..., None]; img = F * (1 - a) + (lifted * go[..., None] + A * keep[..., None]) * a
        g = np.exp(-((wave * 62 + 26 - k + 4) / 13) ** 2)[..., None] * .2; img = img + (255 - img) * g * np.array([.50, .82, 1.], 'float32')
        save(v.lay(img, 1.75), f'act1/{k:03d}.jpg')

def rice(n=120):                                           # film 0:25.0 to 0:29.0
    os.makedirs(f'{OUT}/rice', exist_ok=True); E, S = load('end322'), load('small')
    # the bare plate where the rice was, taken from the small-rice picture and matched to this one
    z = np.zeros((H, W), 'uint8'); cx, cy = int(517 / 1449 * W), int(1290 / 1449 * W); cv2.circle(z, (cx, cy), int(292 / 1449 * W), 255, -1)
    white = np.abs(F - S.astype('float32')).mean(2); z &= cv2.dilate((cv2.GaussianBlur(white, (0, 0), 3) > 14).astype('uint8') * 255, np.ones((19, 19))); z = cv2.morphologyEx(z, cv2.MORPH_CLOSE, np.ones((61, 61)))
    ys, xs = np.where(z); bare = cv2.seamlessClone(S, full, z, (int((xs.min() + xs.max()) // 2), int((ys.min() + ys.max()) // 2)), cv2.NORMAL_CLONE)
    g = np.full((H, W), cv2.GC_BGD, 'uint8'); cv2.circle(g, (cx, cy), int(256 / 1449 * W), cv2.GC_PR_FGD, -1); cv2.circle(g, (cx, cy), int(205 / 1449 * W), cv2.GC_FGD, -1)
    cv2.grabCut(E, g, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK); al = ((g == 1) | (g == 3)).astype('uint8'); k, l, s, _ = cv2.connectedComponentsWithStats(al); al = (l == 1 + s[1:, 4].argmax()).astype('uint8'); al = cv2.erode(al, np.ones((3, 3))); al = cv2.GaussianBlur(al.astype('float32'), (0, 0), 1.0)
    ys, xs = np.where(al > .5); mx, my, wide = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2, xs.max() - xs.min()
    fw = 492 / 1449 * W; start = fw / wide; end = start * (80 / 150) ** (1 / 3)
    tx, ty = 511 / 1449 * W, 1288 / 1449 * W; B = bare.astype('float32'); Ef = E.astype('float32'); v = Vapour(1.7, 23); save(B, 'bare.jpg')
    for k in range(n):
        u = np.clip((k - 6) / 62, 0, 1); u = u * u * u * (u * (6 * u - 15) + 10); sc = start + (end - start) * u; px, py = mx + (tx - mx) * u, my + (ty - my) * u
        M = np.float32([[sc, 0, px - mx * sc], [0, sc, py - my * sc]]); a = cv2.warpAffine(al, M, (W, H), flags=cv2.INTER_AREA if sc < 1 else cv2.INTER_LINEAR); r = cv2.warpAffine(Ef, M, (W, H), flags=cv2.INTER_CUBIC)
        sh = cv2.GaussianBlur(cv2.warpAffine(a, np.float32([[1, 0, 24], [0, 1, 30]]), (W, H)), (0, 0), 11) * .55 + cv2.GaussianBlur(a, (0, 0), 7) * .25
        img = B * (1 - np.clip(sh, 0, .7)[..., None] * np.array([.80, .74, .68], 'float32')); img = img * (1 - a[..., None]) + r * a[..., None]; first = 1 - smooth(k, 2, 26); img = img * (1 - first) + F * first
        a2 = cv2.resize(a, (SW, SH), interpolation=cv2.INTER_AREA); edge = np.clip(cv2.dilate(a2, np.ones((15, 15))) - cv2.erode(a2, np.ones((9, 9))), 0, 1) * (noise(SW, SH, 26, 40 + k // 3) > .46); power = np.sin(np.pi * np.clip(k / 66, 0, 1)) ** .8
        v.step(cv2.GaussianBlur(edge.astype('float32'), (0, 0), 1.5) * .085 * power, np.broadcast_to(WARM, (SH, SW, 3)), k, .955); save(v.lay(img, 1.5), f'rice/{k:03d}.jpg')

def parts():
    save(F, 'full.jpg'); P = load('act2'); s = W / 1449; cx, cy, r = 238 * s, 649 * s, 167 * s
    g = np.full((H, W), cv2.GC_BGD, 'uint8'); cv2.circle(g, (int(cx), int(cy)), int(r + 7), cv2.GC_PR_FGD, -1); cv2.circle(g, (int(cx), int(cy)), int(r - 9), cv2.GC_FGD, -1); cv2.grabCut(P, g, None, np.zeros((1, 65)), np.zeros((1, 65)), 5, cv2.GC_INIT_WITH_MASK)
    m = ((g == 1) | (g == 3)).astype('uint8'); c = max(cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=cv2.contourArea); e = cv2.fitEllipse(cv2.convexHull(c)); print('potato', e)
    m = cv2.GaussianBlur(cv2.ellipse(np.zeros((H, W), 'uint8'), (e[0], (e[1][0] - 3, e[1][1] - 3), e[2]), 255, -1, cv2.LINE_AA), (0, 0), .8); q = int(r + 14); x, y = int(e[0][0]), int(e[0][1]); cv2.imwrite(f'{OUT}/potato.png', np.dstack([P, m])[y - q:y + q, x - q:x + q])
for f in (act1, rice, parts):
    if WHAT in ('all', f.__name__): f()
