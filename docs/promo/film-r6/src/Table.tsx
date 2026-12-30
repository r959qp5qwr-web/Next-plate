import React, { useLayoutEffect, useRef } from 'react';
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile } from 'remotion';
import { CLAY, FPS, INK, T } from './copy';
import { path, ramp, rand } from './tools';
const CX = 542, CY = 961;                                               // the plate, the same spot in every picture
const full: React.CSSProperties = { position: 'absolute', left: 0, top: 0, width: 1080, height: 1920 };
/** the camera: one slow move over one table. y is where the plate's middle sits on the screen, s how close it is */
const camY = (t: number) => path(t, [[0, 961], [T.bridge - 0.2, 985], [T.bridge + 0.8, 1235], [T.act2 - 0.5, 1235], [T.act2 + 0.4, 1000], [T.act3 - 0.1, 1000], [T.act3 + 1.2, 1062], [T.proof + 1, 1062]]);
const camS = (t: number) => path(t, [[0, 1], [T.bridge - 0.2, 1.03], [T.bridge + 0.8, 1.06], [T.act2 - 0.5, 1.06], [T.act2 + 0.4, 1.02], [T.act3 - 0.1, 1.04], [T.act3 + 1.2, 1.1], [T.hush, 1.12], [T.proof + 1, 1.15]]);
/** a ring that follows the plate's own edge; k is its size against the edge */
const Rim: React.FC<{ k: number; p: number; w: number; color: string; from?: number; o?: number }> = ({ k, p, w, color, from = 0, o = 1 }) => p <= 0 ? null :
  <ellipse cx={CX} cy={CY} rx={431.6 * k} ry={440.4 * k} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} pathLength={1} strokeDasharray={p >= 1 ? undefined : `${p} 2`} transform={`rotate(${37.3 + from} ${CX} ${CY})`} />;
const Steam: React.FC<{ t: number }> = ({ t }) => { const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => { const c = ref.current!.getContext('2d')!; c.clearRect(0, 0, 1080, 1920);
    for (const [sx, sy, n, s] of [[395, 790, 14, 1], [690, 800, 12, 2]] as const) for (let i = 0; i < n; i++) { const u = ((t + i * 3.8 / n + s * 0.7) % 3.8) / 3.8, r = 24 + u * 78, x = sx + Math.sin(u * 5 + i * 1.7 + t * 0.5) * (12 + 44 * u) + (rand(i + s * 50) - 0.5) * 70, y = sy - u * 300, a = 0.075 * Math.sin(Math.PI * Math.min(1, u * 1.15)) ** 1.3;
      const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,250,240,${a})`); g.addColorStop(0.5, `rgba(255,250,240,${a * 0.4})`); g.addColorStop(1, 'rgba(255,250,240,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); } }, [t]);
  return <canvas ref={ref} width={1080} height={1920} style={full} />; };
const pic = (dir: string, i: number, n: number) => staticFile(`${dir}/${String(Math.max(0, Math.min(n - 1, i))).padStart(3, '0')}.jpg`);

export const Table: React.FC<{ t: number; clip: string | null }> = ({ t, clip }) => {
  if (t > T.proof + 0.9) return null;
  const s = camS(t), y = camY(t), f = Math.round(t * FPS), three = t >= T.act3;
  const back = t < T.act1 ? 'act1/000.jpg' : null, src = back ? staticFile(back) : t < T.bridge ? pic('act1', f - T.act1 * FPS, 192) : t < T.chime ? staticFile('full.jpg') : pic('rice', f - T.chime * FPS, 120);
  // act 2: in from the lower left, one touch on the outer line, then out for good
  const R = 474, near = R + 131, d = t < T.hit ? path(t, [[T.act2 + 0.4, 1240], [T.hit, near]], (v) => v * v * (1.6 - 0.6 * v)) : near + 700 * ramp(t, T.hit, T.hit + 2.1, 0, 1, (v) => 1 - (1 - v) ** 1.25), a = 2.02 + (t > T.hit ? 0.06 * ramp(t, T.hit, T.hit + 1.9) : 0), bx = CX + Math.cos(a) * d, by = CY + Math.sin(a) * d, hitDeg = 2.02 * 180 / Math.PI, u = (t - T.hit) / 0.95, bump = t > T.hit ? Math.exp(-(t - T.hit) * 6) * Math.sin((t - T.hit) * 38) : 0;
  // act 3: the clay line leaves the rim, closes round the rice, and tightens with it
  const go = ramp(t, T.act3 + 0.2, T.act3 + 1.5), k = f - T.chime * FPS, v = Math.max(0, Math.min(1, (k - 6) / 62)), tight = v * v * v * (v * (6 * v - 15) + 10), rx = CX + (384 - CX) * go, ry = CY + (961 - CY) * go, rr = 436 + ((205 + (168 - 205) * tight) - 436) * go;
  const spot = path(t, [[T.act3 + 0.6, 0], [T.act3 + 1.8, 0.55], [T.hush, 0.55], [T.hush + 0.5, 1], [T.chime, 1], [T.chime + 2.4, 0.5]]), glow = t > T.chime ? Math.exp(-(t - T.chime) * 1.5) : 0;
  return <AbsoluteFill style={{ background: '#C9BBA5', overflow: 'hidden' }}><div style={{ ...full, transformOrigin: '0 0', transform: `translate(${540 - CX * s}px, ${y - CY * s}px) scale(${s})` }}>
    <Img src={staticFile('full.jpg')} style={{ ...full, top: -1919, transform: 'scaleY(-1)' }} />
    <Img src={src} style={full} />
    {clip && t >= T.act1 && t < T.bridge + 0.4 && <><Img src={staticFile(t < 6 ? 'act1/000.jpg' : 'full.jpg')} style={full} /><Sequence from={T.act1 * FPS} durationInFrames={Math.round(6.8 * FPS)} layout="none"><OffthreadVideo muted src={staticFile(clip)} style={{ ...full, objectFit: 'cover', opacity: ramp(t, T.act1, T.act1 + 0.3) * (1 - ramp(t, T.bridge - 0.1, T.bridge + 0.3)) }} /></Sequence></>}
    <Steam t={t} />
    {three && <div style={{ ...full, top: -400, height: 2700, opacity: spot * 0.6, background: `radial-gradient(circle at ${CX}px ${CY + 400}px, rgba(30,19,10,0) 380px, rgba(30,19,10,.5) 640px, rgba(30,19,10,.8) 1100px)` }} />}
    <svg width={1080} height={1920} style={{ ...full, overflow: 'visible' }}><defs><radialGradient id="g"><stop offset="0" stopColor="#FFE3B0" stopOpacity={0.55} /><stop offset="1" stopColor="#FFE3B0" stopOpacity={0} /></radialGradient></defs>
      {three && <circle cx={rx} cy={ry} r={330} fill="url(#g)" opacity={0.35 * go * spot + 0.5 * glow} style={{ mixBlendMode: 'soft-light' }} />}
      <g opacity={1 - ramp(t, T.act3 + 0.2, T.act3 + 1.2)}><Rim k={R / 436} p={ramp(t, 0.9, 2.7)} w={3.5} color={INK} from={180} />
        {Array.from({ length: 24 }, (_, i) => { const q = (i * 15 - 90) * Math.PI / 180, p = ramp(t, 1 + i / 18, 1.25 + i / 18), l = i % 6 ? 11 : 22; return p ? <line key={i} x1={CX + (R + 6) * Math.cos(q)} y1={CY + (R + 6) * Math.sin(q)} x2={CX + (R + 6 + l * p) * Math.cos(q)} y2={CY + (R + 6 + l * p) * Math.sin(q)} stroke={INK} strokeWidth={i % 6 ? 2.5 : 4} strokeLinecap="round" /> : null; })}</g>
      {!three && <Rim k={1 + 0.012 * Math.max(0, bump)} p={ramp(t, 0.15, 2.1)} w={8 + 8 * Math.abs(bump)} color={CLAY} />}
      {three && <circle cx={rx} cy={ry} r={rr} fill="none" stroke={CLAY} strokeWidth={8 + 6 * glow} />}
      {/* the line gives way at the touch, and rings outward from there */}
      {u > 0 && u < 1 && [0, 1, 2].map((i) => { const q = (u - i * 0.13) / 0.74; if (q <= 0 || q >= 1) return null; const e = 1 - (1 - q) ** 2, arc = 0.10 + 0.34 * e; return <circle key={i} cx={CX} cy={CY} r={R + 4 - 6 * i + (i ? -1 : 1) * 34 * e} fill="none" stroke={CLAY} strokeWidth={15 * (1 - q) ** 1.3 + 1} strokeLinecap="round" opacity={(1 - q) * 0.95} pathLength={1} strokeDasharray={`${arc} 2`} transform={`rotate(${hitDeg - arc * 180} ${CX} ${CY})`} />; })}
    </svg>
    {t > T.act2 + 0.3 && t < T.hit + 2.2 && <><div style={{ position: 'absolute', left: bx - 118, top: by - 112, width: 330, height: 330, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(52,38,24,.6) 50%, rgba(52,38,24,0))' }} />
      <Img src={staticFile('potato.png')} style={{ position: 'absolute', left: bx - 136, top: by - 136, width: 272, transform: `rotate(${(d - near) * 0.03}deg)` }} /></>}
  </div></AbsoluteFill>;
};
