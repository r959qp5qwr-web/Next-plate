// Next Plate promo, test clip: three typed words become food, are kept, and come back a week later with nothing typed.
// Every frame is worked out from the time alone (window.frame(t)), so frames can be drawn in any order.
import * as THREE from 'three';
const W = 1080, H = 1920, INK = new THREE.Color('#1D1A16');
let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + (b - a) * R();
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;
const io = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

const rnd = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); rnd.setSize(W, H); rnd.setPixelRatio(1);
rnd.toneMapping = THREE.NeutralToneMapping; rnd.toneMappingExposure = 1.0; rnd.shadowMap.enabled = true; rnd.shadowMap.type = THREE.PCFShadowMap;
document.body.prepend(rnd.domElement);
const S = new THREE.Scene(); S.background = new THREE.Color('#EFE7D9');
const cam = new THREE.PerspectiveCamera(27, W / H, .1, 50);

/* light: a window on the left, warm bounce on the right */
const envS = new THREE.Scene(); envS.background = new THREE.Color('#7d776e');
const pane = (c, i, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); envS.add(m); };
pane('#fff4e0', 9, 3, 4, -6, 5, -2.2); pane('#fff4e0', 9, 3, 4, -6, 5, 2.2); pane('#fff0dc', 1.8, 8, 6, 7, 3, 1); pane('#fffdf8', 1.25, 9, 6, -1, 9, -4); pane('#3a3027', 1, 9, 3, 0, 1, 8);
const pm = new THREE.PMREMGenerator(rnd); S.environment = pm.fromScene(envS, .03).texture; S.environmentIntensity = .72;
const sun = new THREE.DirectionalLight('#fff9f1', 2.3); sun.position.set(-4.2, 5.4, -1.8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 4;
Object.assign(sun.shadow.camera, { left: -2.6, right: 2.6, top: 2.8, bottom: -2.8, near: 1, far: 14 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .006; S.add(sun, sun.target);

/* linen */
function linen() { const n = 1024, c = document.createElement('canvas'), b = document.createElement('canvas'); c.width = c.height = b.width = b.height = n; const x = c.getContext('2d'), y = b.getContext('2d'), A = x.createImageData(n, n), B = y.createImageData(n, n), T = 128;
  const wa = Array.from({ length: T }, () => rr(.75, 1.2)), we = Array.from({ length: T }, () => rr(.75, 1.2)), tone = Array.from({ length: T }, () => rr(-7, 7)), tone2 = Array.from({ length: T }, () => rr(-7, 7));
  for (let j = 0; j < n; j++)for (let i = 0; i < n; i++) { const u = i / n * T, v = j / n * T, a = u | 0, d = v | 0, over = (a + d) & 1, fu = Math.sin((u - a) * Math.PI), fv = Math.sin((v - d) * Math.PI), h = over ? Math.pow(fu, .6) * wa[a] * (.55 + .45 * fv) : Math.pow(fv, .6) * we[d] * (.55 + .45 * fu), k = (j * n + i) * 4, g = (R() - .5) * 9;
    const hh = cl(h, 0, 1.2) * 190 + g; B.data[k] = B.data[k + 1] = B.data[k + 2] = hh; B.data[k + 3] = 255; const s = (over ? tone[a] : tone2[d]) + (h - .8) * 26 + g * .6; A.data[k] = 236 + s * .8; A.data[k + 1] = 233 + s * .8; A.data[k + 2] = 227 + s * .8; A.data[k + 3] = 255; }
  x.putImageData(A, 0, 0); y.putImageData(B, 0, 0); return [c, b].map((q, i) => { const t = new THREE.CanvasTexture(q); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 5); t.anisotropy = 8; if (!i) t.colorSpace = THREE.SRGBColorSpace; return t; }); }
const [lc, lb] = linen(), clothG = new THREE.PlaneGeometry(9, 9, 160, 160); { const p = clothG.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, .014 * Math.sin(x * 2.1 + y * .7) + .01 * Math.sin(y * 3.3 - x * 1.4) - .012); } clothG.computeVertexNormals(); }
const cloth = new THREE.Mesh(clothG, new THREE.MeshStandardMaterial({ map: lc, bumpMap: lb, bumpScale: 1.7, roughness: .95, envMapIntensity: .7 })); cloth.rotation.x = -Math.PI / 2; cloth.receiveShadow = true; S.add(cloth);

/* the steel plate and the bowl */
const brushed = (() => { const c = document.createElement('canvas'); c.width = 16; c.height = 1024; const x = c.getContext('2d'); for (let j = 0; j < 1024; j++) { const v = 118 + R() * 40; x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(0, j, 16, 1); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
const steel = new THREE.MeshStandardMaterial({ color: '#d3cfc8', metalness: 1, roughness: .36, bumpMap: brushed, bumpScale: .35, side: 2 });
const lathe = p => { const m = new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve(p.map(a => new THREE.Vector2(a[0], a[1]))).getPoints(90), 160), steel); m.castShadow = m.receiveShadow = true; return m; };
const PZ = -.18, plate = lathe([[.001, .02], [.5, .02], [.86, .022], [.93, .04], [.97, .1], [1.0, .125], [1.05, .13], [1.07, .118], [1.06, .1], [1.0, .08], [.95, .0]]); plate.position.z = PZ; S.add(plate);
const BC = [.4, PZ - .38], bowl = lathe([[.001, .03], [.22, .03], [.29, .06], [.335, .16], [.35, .225], [.365, .235], [.37, .225], [.35, .14], [.3, .04], [.24, .022]]); bowl.position.set(BC[0], .0, BC[1]); S.add(bowl);
const nz = (x, y) => Math.sin(x * 7.1 + y * 3.3) * .5 + Math.sin(x * 13.7 - y * 9.1) * .3 + Math.sin(y * 19.3 + x * 4.1) * .2;
const liqG = new THREE.CircleGeometry(.335, 90, 0, Math.PI * 2); const liqTex = (() => { const n = 1024, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); const g = x.createRadialGradient(n / 2, n / 2, n * .1, n / 2, n / 2, n * .52); g.addColorStop(0, '#a4601f'); g.addColorStop(.75, '#935119'); g.addColorStop(1, '#663510'); x.fillStyle = g; x.fillRect(0, 0, n, n);
  for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(${180 + R() * 40 | 0},${115 + R() * 45 | 0},${45 + R() * 30 | 0},${R() * .2})`; x.beginPath(); x.ellipse(R() * n, R() * n, rr(3, 18), rr(2, 10), R() * 3, 0, 7); x.fill(); }
  for (let i = 0; i < 240; i++) { const a = R() * n, b = R() * n, r = rr(3, 15); x.strokeStyle = 'rgba(232,176,92,.42)'; x.lineWidth = 1.6; x.fillStyle = 'rgba(176,92,26,.42)'; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); x.stroke(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const liq = new THREE.Mesh(liqG, new THREE.MeshPhysicalMaterial({ map: liqTex, bumpMap: liqTex, bumpScale: 1.2, roughness: .42, clearcoat: .3, clearcoatRoughness: .25, envMapIntensity: .55 })); liq.rotation.x = -Math.PI / 2; liq.position.set(BC[0], .05, BC[1]); liq.receiveShadow = true; S.add(liq);

/* the words on the cloth: drawn on a canvas that lies on the linen; the same drawing says where each grain starts */
const LX = 1.16, LZ0 = .97, LZ1 = 1.97, CW = 2320, CH = 1000, ic = document.createElement('canvas'); ic.width = CW; ic.height = CH; const ix = ic.getContext('2d', { willReadFrequently: true });
const inkT = new THREE.CanvasTexture(ic); inkT.colorSpace = THREE.SRGBColorSpace; inkT.anisotropy = 8;
const inkM = new THREE.Mesh(new THREE.PlaneGeometry(LX * 2, LZ1 - LZ0), new THREE.MeshStandardMaterial({ map: inkT, transparent: true, roughness: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, envMapIntensity: .7 })); inkM.rotation.x = -Math.PI / 2; inkM.position.set(0, .016, (LZ0 + LZ1) / 2); inkM.receiveShadow = true; S.add(inkM);
const toW = (px, py) => [px / CW * LX * 2 - LX, LZ0 + py / CH * (LZ1 - LZ0)];
const WORDS = ['rice', 'sambar', 'beans palya'], FS = 208, LY = i => 184 + i * 214, FONT = `500 ${FS}px EBG`;
await Promise.all([document.fonts.load(FONT, 'rice'), document.fonts.load('600 180px Cav', '110 g'), document.fonts.load('italic 500 60px EBG', 'abc'), document.fonts.load('500 60px EBG', 'abc')]);
function glyphPts(i, n) { ix.clearRect(0, 0, CW, CH); ix.fillStyle = '#000'; ix.font = FONT; ix.fillText(WORDS[i], 40, LY(i)); const d = ix.getImageData(0, 0, CW, CH).data, l = []; for (let y = 0; y < CH; y += 3)for (let x = 0; x < CW; x += 3)if (d[(y * CW + x) * 4 + 3] > 140) l.push([x, y]); const o = []; for (let k = 0; k < n; k++) { const q = l[Math.floor(R() * l.length)]; o.push(toW(q[0] + rr(-1.5, 1.5), q[1] + rr(-1.5, 1.5))); } ix.clearRect(0, 0, CW, CH); return o; }

/* food: every piece knows its letter and its place on the plate */
const groups = [], dum = new THREE.Object3D(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), col = new THREE.Color();
function group(word, geo, mat, list) { const m = new THREE.InstancedMesh(geo, mat, list.length); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); const st = glyphPts(word, list.length);
  list.forEach((p, i) => { p.a = st[i]; const w = (st[i][0] + LX) / (LX * 1.5); p.d = cl(w * .55 + R() * .45); p.th = R() * 6.28; p.sw = rr(.06, .3) * (R() < .12 ? 1.9 : 1); p.h = rr(.45, 1.25); p.q = new THREE.Quaternion().setFromEuler(new THREE.Euler(...p.rot)); p.q0 = new THREE.Quaternion().setFromEuler(new THREE.Euler(R() * 6, R() * 6, R() * 6)); p.e = R(); m.setColorAt(i, p.c); }); S.add(m); groups.push({ m, list, word }); }
const dome = (cx, cz, rad, h, pow = .9) => { const r = rad * Math.sqrt(R()), a = R() * 6.283, w = 1 + .035 * Math.sin(a * 3 + cx * 9) + .03 * Math.sin(a * 5 + 1) + rr(-.03, .05), x = Math.cos(a) * r * w, z = Math.sin(a) * r * w, y = h * Math.pow(1 - (r / rad) ** 2, pow) * (1 + .14 * nz(x * 2, z * 2)); return [cx + x, y, cz + z, r / rad]; };
const Cc = (hex, v) => { const c = new THREE.Color(hex), k = 1 + rr(-v, v); return c.multiplyScalar(k); };
/* rice */
{ const g = new THREE.CapsuleGeometry(.0098, .028, 5, 9); g.scale(1, 1, .86); const l = []; for (let i = 0; i < 2300; i++) { const [x, y, z] = dome(-.47, PZ + .0, .33, .15, .8); l.push({ b: [x, .034 + y * rr(.82, 1.03) + R() * .012, z], rot: [Math.PI / 2 + rr(-.5, .5), rr(-.4, .4), R() * 6.28], s: rr(.85, 1.15), c: Cc('#fffcf4', .035) }); }
  group(0, g, new THREE.MeshPhysicalMaterial({ roughness: .38, clearcoat: .22, clearcoatRoughness: .4, sheen: .4, sheenRoughness: .5, sheenColor: new THREE.Color('#fff6e4') }), l); }
/* sambar: drops that become the liquid, then what floats on it */
{ const l = []; for (let i = 0; i < 1100; i++) { const r = .31 * Math.sqrt(R()), a = R() * 6.28; l.push({ b: [BC[0] + Math.cos(a) * r, .12, BC[1] + Math.sin(a) * r], rot: [0, 0, 0], s: rr(.6, 1.35), c: Cc('#9c5a20', .16), melt: 1 }); } group(1, new THREE.SphereGeometry(.0125, 10, 8), new THREE.MeshPhysicalMaterial({ roughness: .2, clearcoat: 1 }), l);
  const top = .186, place = (rad) => { const r = rad * Math.sqrt(R()), a = R() * 6.28; return [BC[0] + Math.cos(a) * r, BC[1] + Math.sin(a) * r]; };
  const spots = [[-.15, -.1, .5], [.12, .1, 2.1], [.02, -.17, 1.2], [-.1, .14, 2.7]]; group(1, new THREE.CylinderGeometry(.023, .025, .115, 14), new THREE.MeshPhysicalMaterial({ roughness: .42, clearcoat: .5 }), spots.map(s => ({ b: [BC[0] + s[0], top + .004, BC[1] + s[1]], rot: [0, s[2], Math.PI / 2], s: 1, c: Cc('#77803f', .14) })));
  group(1, new THREE.IcosahedronGeometry(.034, 2), new THREE.MeshPhysicalMaterial({ roughness: .35, clearcoat: .7 }), [[.18, -.08], [-.03, .02], [.2, .16 - .1], [-.2, .03], [.03, .22]].map((s, i) => ({ b: [BC[0] + s[0], top, BC[1] + s[1]], rot: [R() * 3, R() * 3, 0], s: rr(.8, 1.15), c: Cc(i % 2 ? '#c4452a' : '#d9903a', .08) })));
  const seeds = []; for (let i = 0; i < 90; i++) { const [x, z] = place(.3); seeds.push({ b: [x, top + .003, z], rot: [0, 0, 0], s: rr(.7, 1.1), c: Cc('#2c1c12', .2) }); } group(1, new THREE.SphereGeometry(.0062, 8, 6), new THREE.MeshStandardMaterial({ roughness: .4 }), seeds);
  const leafG = new THREE.CircleGeometry(.036, 14); leafG.scale(.5, 1.25, 1); { const p = leafG.attributes.position; for (let i = 0; i < p.count; i++)p.setZ(i, -Math.abs(p.getX(i)) * .5 + p.getY(i) ** 2 * 2); leafG.computeVertexNormals(); }
  const lv = []; for (let i = 0; i < 9; i++) { const [x, z] = place(.24); lv.push({ b: [x, top + .012, z], rot: [-Math.PI / 2 + rr(-.25, .25), rr(-.2, .2), R() * 6.28], s: rr(.8, 1.15), c: Cc('#3d5a22', .18) }); } group(1, leafG, new THREE.MeshPhysicalMaterial({ roughness: .45, clearcoat: .4, side: 2 }), lv); }
/* beans palya */
{ const cx = .19, cz = PZ + .41, g = new THREE.CylinderGeometry(.0185, .0185, .042, 12), l = [], co = [], se = [], ch = []; for (let i = 0; i < 1500; i++) { const [x, y, z] = dome(cx, cz, .41, .2, .8); l.push({ b: [x, .04 + y * rr(.8, 1.03) + R() * .012, z], rot: [rr(-1.2, 1.2) + Math.PI / 2, R() * 6.28, rr(-.6, .6)], s: rr(.8, 1.15), c: Cc(R() < .28 ? '#7d9447' : R() < .5 ? '#5f7a35' : '#4c682b', .2) }); }
  group(2, g, [new THREE.MeshPhysicalMaterial({ roughness: .42, clearcoat: .35 }), new THREE.MeshStandardMaterial({ color: '#e4ecc0', roughness: .6 }), new THREE.MeshStandardMaterial({ color: '#e4ecc0', roughness: .6 })], l);
  for (let i = 0; i < 560; i++) { const [x, y, z] = dome(cx, cz, .4, .215, .8); co.push({ b: [x, .058 + y, z], rot: [rr(-.5, .5), R() * 6.28, rr(-.5, .5)], s: rr(.6, 1.3), c: Cc('#fffaf0', .03) }); } group(2, new THREE.BoxGeometry(.03, .004, .0075), new THREE.MeshStandardMaterial({ roughness: .75 }), co);
  for (let i = 0; i < 130; i++) { const [x, y, z] = dome(cx, cz, .39, .215, .8); se.push({ b: [x, .058 + y, z], rot: [0, 0, 0], s: rr(.7, 1.1), c: Cc('#2c1c12', .2) }); } group(2, new THREE.SphereGeometry(.0066, 8, 6), new THREE.MeshStandardMaterial({ roughness: .4 }), se);
  for (let i = 0; i < 9; i++) { const [x, y, z] = dome(cx, cz, .33, .215, .8); ch.push({ b: [x, .066 + y, z], rot: [Math.PI / 2 + rr(-.3, .3), 0, R() * 6.28], s: rr(.8, 1.2), c: Cc('#b5231a', .12) }); } group(2, new THREE.CapsuleGeometry(.0095, .06, 4, 8), new THREE.MeshPhysicalMaterial({ roughness: .3, clearcoat: .8 }), ch); }

/* steam */
const wisp = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(.5, 'rgba(255,255,255,.16)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c); })();
const steam = Array.from({ length: 34 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: wisp, transparent: true, depthWrite: false, opacity: 0 })); const o = i % 2 ? [BC[0], BC[1]] : [-.47, PZ]; S.add(s); return { s, x: o[0] + rr(-.16, .16), z: o[1] + rr(-.16, .16), f: R(), k: rr(.18, .3), v: rr(-1, 1) }; });

/* ---------- time ---------- */
const T = { rise: [1.3, 4.5], back: [7.4, 10.0], box: 10.5, send: 12.9, again: [13.2, 15.8], eat: [19.1, 20.0], type2: [22.3, 23.6], send2: 24.3, sun: 27.8, last: [28.4, 31.4], end: 34.1 }; window.DUR = 37.5;
const DAYAT = [[19.9, 0], [21.4, 1], [21.9, 2], [25.7, 3], [26.4, 4], [27.1, 5], [27.8, 6]];
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const CAPS = [[-1, 4.2, 'It’s lunch time.<br>You haven’t typed a word.'], [4.7, 7.5, 'So how does it know<br>what your home cooks?'], [7.8, 10.2, 'Go back to Monday.'], [10.5, 13.4, 'You typed<br>what was cooked.'], [14.0, 19.0, 'It gave you a plate,<br>with how much to take.'], [19.4, 21.5, 'And it kept the words.'], [21.9, 24.6, 'On Wednesday,<br>you typed them again.'], [24.9, 27.6, 'Typed on two days, so it knows<br>this is your home’s food.'], [28.0, 30.9, 'So on Sunday,<br>you type nothing.'], [31.2, 34.1, 'It starts from<br>what your home cooks.']];
const q = (t, w) => { const o = w * .32, seg = ([a, b]) => cl((t - a - o) / (b - a - .64)); if (t < T.back[0]) return seg(T.rise); if (t < T.send + .25) return 1 - cl((t - T.back[0] - (.64 - o)) / (T.back[1] - T.back[0] - .64)); if (t < T.eat[1] + .1) return seg(T.again); return seg(T.last); };
const gone = t => t < T.eat[1] + .1 ? cl((t - T.eat[0]) / (T.eat[1] - T.eat[0])) : 0;
/* days a dish was cooked again, by the time it is stamped */
const STAMP = [[20.2, 24.6], [20.32, 24.72], [20.44, 24.84]];
function ink(t) {
  ix.clearRect(0, 0, CW, CH); ix.textBaseline = 'alphabetic'; ix.textAlign = 'left';
  WORDS.forEach((w, i) => { const k = q(t, i); let o = 0;
    let dy = 0, size = FS, x = 40; const inBox = sm(T.box + i * .3, T.box + .4 + i * .3, t), out = sm(T.send, T.send + .3, t);
    if (t >= T.back[0] && t < T.eat[0] - 3) { o = (1 - sm(0, .14, k)) * (t < T.send ? 1 - inBox : out); dy = t < T.send ? inBox * 46 : (1 - out) * 46; }
    if (t >= T.eat[0] && t < T.sun + 6) { const m = sm(T.eat[0] + .1, T.eat[0] + .8, t); size = mix(150, FS, m); x = mix(60, 40, m); o = t > T.sun ? 1 - sm(0, .14, k) : 1; }
    if (o > .003) { ix.globalAlpha = o; ix.fillStyle = '#1D1A16'; ix.font = FONT.replace(FS + 'px', size + 'px'); ix.fillText(w, x, LY(i) + dy); }
    /* tally strokes in clay, one for each day it was cooked */
    if (t >= T.eat[1] && t < T.sun + 6) STAMP[i].forEach((x, n) => { const g = sm(0, .28, t - x) * (t > T.sun ? 1 - sm(0, .2, k) : 1); if (g <= 0) return; ix.globalAlpha = g; ix.strokeStyle = '#B0613D'; ix.lineWidth = 17; ix.lineCap = 'round'; const X = 1700 + n * 74, Y = LY(i); ix.beginPath(); ix.moveTo(X + 10, Y - 128); ix.quadraticCurveTo(X - 6, Y - 70, X - 2, Y - 128 + 138 * sm(0, .28, t - x)); ix.stroke(); if (n === STAMP[i].length - 1) { ix.fillStyle = '#B0613D'; ix.font = '600 132px Cav'; ix.fillText(n + 1 + ' days', X + 60, Y - 6); } });
    /* the amounts, once the food is down */
    const G = ['110 g', '300 g', '220 g'], a = sm(15.7 + i * .25, 16.1 + i * .25, t) * (1 - sm(T.eat[0], T.eat[0] + .5, t));
    if (a > .003) { ix.globalAlpha = a; if (t < T.eat[0]) { ix.fillStyle = '#1D1A16'; ix.font = `500 150px EBG`; ix.fillText(w, 60, LY(i)); } ix.textAlign = 'right'; ix.font = `700 178px EBG`; ix.fillStyle = '#B0613D'; ix.fillText(G[i], CW - 60, LY(i)); ix.textAlign = 'left'; ix.globalAlpha = a * .5; ix.fillStyle = '#8a7a63'; ix.fillRect(60, LY(i) + 52, CW - 120, 3); if (i === 2) { ix.globalAlpha = a; ix.fillStyle = '#4a443b'; ix.font = 'italic 500 112px EBG'; ix.textAlign = 'center'; ix.fillText('Amounts are estimates.', CW / 2, LY(i) + 172); ix.textAlign = 'left'; } }
  });
  ix.globalAlpha = 1; inkT.needsUpdate = true; }

window.frame = t => {
  const D = window.DUR, z = 1.012 - .018 * sm(0, 7, t) + .018 * sm(7.6, 10, t) - .018 * sm(28, 34, t); cam.position.set(0, 9.75 * z, 3.3 * z); cam.lookAt(0, 0, -.015);
  const g0 = gone(t), first = t < T.back[0];
  for (const { m, list, word } of groups) { const k = q(t, word), SP = .5; for (let i = 0; i < list.length; i++) { const p = list[i], u = cl((k * (1 + SP) - p.d * SP)), e = io(u); let s = p.s;
      if (u <= 0) s = 0; else { const a = Math.PI * u, bell = Math.sin(a), sw = p.sw * bell, ang = p.th + u * 5.2; dum.position.set(mix(p.a[0], p.b[0], e) + Math.cos(ang) * sw * (Math.cos(ang) < 0 ? .4 : 1), mix(.018, p.b[1], Math.pow(e, .7)) + p.h * bell * .9, mix(p.a[1], p.b[2], e) + Math.sin(ang) * sw * .8);
        s *= mix(.42, 1, sm(.02, .3, u)) * sm(0, .05, u); if (p.melt && u > .93) s *= 1 - sm(.93, 1, u); if (g0 > 0) s *= 1 - sm(p.e * .75, p.e * .75 + .25, g0);
        qa.copy(p.q0); dum.quaternion.copy(qa.slerp(p.q, sm(.1, .97, u))); }
      dum.scale.setScalar(Math.max(s, 1e-5)); if (s <= 0) dum.position.set(0, -1, 0); dum.updateMatrix(); m.setMatrixAt(i, dum.matrix); col.copy(INK).lerp(p.c, first ? 1 : sm(.05, .34, u)); m.setColorAt(i, col); } m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }
  const lv = sm(.45, .98, q(t, 1)) * (1 - sm(.2, 1, g0)); liq.visible = lv > .01; liq.position.y = mix(.055, .182, lv); liq.scale.setScalar(mix(.72, .985, lv));
  const hot = Math.min(1, first ? sm(4.0, 5.4, t) * (1 - sm(7.0, 7.6, t)) : t < T.eat[1] ? sm(15.2, 16.2, t) * (1 - sm(18.4, 19.2, t)) : sm(30.8, 32.2, t));
  for (const w of steam) { const c = (t * w.k + w.f) % 1; w.s.position.set(w.x + Math.sin(c * 5 + w.f * 9) * .07 * w.v, .25 + c * 1.1, w.z - c * .32); w.s.scale.setScalar(.16 + c * .5); w.s.material.opacity = hot * .2 * Math.sin(Math.PI * c); w.s.material.rotation = w.f * 6 + t * .2 * w.v; }
  ink(t); rnd.render(S, cam);
  /* words over the picture */
  const $ = id => document.getElementById(id); let d = 6; if (t >= T.back[0]) d = t < T.back[1] ? Math.round(mix(6, 0, sm(T.back[0] + .2, T.back[1] - .2, t))) : 0; for (const [a, n] of DAYAT) if (t >= a) d = n; $('d1').textContent = DAYS[d];
  const c = CAPS.find(c => t >= c[0] - .0 && t <= c[1]); $('cap').innerHTML = c ? c[2] : ''; $('cap').style.opacity = c ? sm(c[0], c[0] + .35, t) * (1 - sm(c[1] - .3, c[1], t)) : 0; $('cap').style.transform = c ? `translateY(${(1 - sm(c[0], c[0] + .45, t)) * 16}px)` : '';
  const full = 'rice, sambar, beans palya', parts = ['rice', 'rice, sambar', full], blink = (t * 1.9 % 2) < 1.15; let line = '';
  if (t >= T.box && t < T.send) line = parts[Math.min(2, Math.floor((t - T.box - .25) / .3))] || ''; if (t >= T.type2[0] && t < T.send2) line = full.slice(0, Math.ceil(cl((t - T.type2[0]) / (T.type2[1] - T.type2[0])) * full.length));
  $('typed').innerHTML = line ? line + `<span id="cur" style="opacity:${blink ? 1 : 0}"></span>` : `<span id="cur" style="opacity:${blink ? 1 : 0}"></span><i>Type a craving or a dish</i>`;
  const press = a => sm(a - .16, a, t) * (1 - sm(a, a + .28, t)), tap = press(T.send) + press(T.send2); $('go').style.transform = `scale(${1 - .13 * tap})`;
  $('end').style.opacity = sm(T.end, T.end + .4, t); document.querySelectorAll('#end > *').forEach((n, i) => { n.style.opacity = sm(T.end + .2 + i * .2, T.end + .6 + i * .2, t); }); return true; };
window.READY = true;
