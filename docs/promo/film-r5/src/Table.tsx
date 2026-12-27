import React, { useLayoutEffect, useRef } from 'react';
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile } from 'remotion';
import { CARD, CLAY, FIG, FPS, INK, LINE, OCHRE, OLIVE, T } from './copy';
import { Swap, path, ramp, rand, settle } from './tools';
export type Clips = { act1: string | null; act2: string | null; act3: string | null };
const CX = 540, CY = 971, PLATE = 428;                                   // the plate, the same spot in all three pictures
const full: React.CSSProperties = { position: 'absolute', left: 0, top: 0, width: 1080, height: 1920 };
/** how far down the picture sits, so the plate is centred in what the paper leaves open */
export const drop = (t: number) => path(t, [[0, 330], [T.act1, 330], [T.act1 + 0.8, 403], [T.bridge, 403], [T.bridge + 0.7, 452], [T.act2 - 0.4, 452], [T.act2 + 0.2, 470], [T.act3 - 0.2, 470], [T.act3 + 0.6, 418]]);

const Ring: React.FC<{ r: number; p: number; w: number; color: string; from?: number; o?: number }> = ({ r, p, w, color, from = -90, o = 1 }) => p <= 0 ? null :
  <circle cx={CX} cy={CY} r={r} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} pathLength={1} strokeDasharray={`${Math.min(p, 1)} 2`} transform={`rotate(${from} ${CX} ${CY})`} />;
const Ticks: React.FC<{ p: number; r1: number; r2: number; o: number }> = ({ p, r1, r2, o }) => <g opacity={o}>{Array.from({ length: 24 }, (_, i) => { const a = (i * 15 - 90) * Math.PI / 180, s = ramp(p, i / 26, i / 26 + 0.12), l = i % 6 === 0 ? r2 + 14 : r2;
  return s ? <line key={i} x1={CX + r1 * Math.cos(a)} y1={CY + r1 * Math.sin(a)} x2={CX + (r1 + (l - r1) * s) * Math.cos(a)} y2={CY + (r1 + (l - r1) * s) * Math.sin(a)} stroke={i % 6 === 0 ? CLAY : INK} strokeWidth={i % 6 === 0 ? 5 : 2.5} strokeLinecap="round" /> : null; })}</g>;

/** steam, gold dust and rice grains, drawn the same way every time from the time alone */
const Air: React.FC<{ t: number }> = ({ t }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => { const c = ref.current!.getContext('2d')!; c.clearRect(0, 0, 1080, 1920);
    const puff = (x: number, y: number, r: number, a: number, gold = 0) => { const g = c.createRadialGradient(x, y, 0, x, y, r), k = gold ? '255,226,170' : '255,250,240'; g.addColorStop(0, `rgba(${k},${a})`); g.addColorStop(0.5, `rgba(${k},${a * 0.4})`); g.addColorStop(1, `rgba(${k},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); };
    // steam off the rice and the sambar
    for (const [sx, sy, n, s] of [[385, 760, 16, 1], [712, 815, 12, 2]] as const) for (let i = 0; i < n; i++) { const life = 3.4, u = ((t + i * life / n + s * 0.7) % life) / life, y = sy - u * 330; puff(sx + Math.sin(u * 5 + i * 1.7 + t * 0.5) * (14 + 46 * u) + (rand(i + s * 50) - 0.5) * 70, y, 26 + u * 74, 0.085 * Math.sin(Math.PI * Math.min(1, u * 1.15)) ** 1.3); }
    // act 1: each side bowl goes up as warm vapour when the light reaches it
    const bowls = [[740, 374, 5.75], [1000, 596, 6.2], [1052, 1312, 6.75], [807, 1587, 6.9]];
    bowls.forEach(([bx, by, at], b) => { const u = (t - at) / 1.7; if (u <= 0 || u >= 1) return;
      for (let i = 0; i < 26; i++) { const a = rand(b * 99 + i) * 6.283, d = Math.sqrt(rand(b * 77 + i * 3)) * 135, up = u * (150 + 160 * rand(i + b)); puff(bx + Math.cos(a) * d + u * 70, by + Math.sin(a) * d - up, 50 + 70 * u, 0.12 * Math.sin(Math.PI * u), 1); }
      for (let i = 0; i < 90; i++) { const a = rand(b * 31 + i * 7) * 6.283, d = Math.sqrt(rand(b * 13 + i * 5)) * 150, v = 0.5 + rand(i * 11 + b), x = bx + Math.cos(a) * d + Math.sin(u * 4 + i) * 30 * u + 90 * u * v, y = by + Math.sin(a) * d - 300 * u * v; c.fillStyle = `rgba(${200 + 40 * rand(i)},${150 + 40 * rand(i + 9)},85,${0.75 * Math.sin(Math.PI * u) * rand(i * 3 + b)})`; c.beginPath(); c.arc(x, y, 1.2 + 2.6 * rand(i + 40), 0, 7); c.fill(); } });
    // act 3: rice lifts off the plate
    for (let i = 0; i < 150; i++) { const at = T.chime + 0.05 + 1.35 * rand(i * 3.3), u = (t - at) / (1.25 + 0.7 * rand(i)); if (u <= 0 || u >= 1) continue; const a = rand(i * 5.1) * 6.283, d = Math.sqrt(rand(i * 9.7)) * 150, e = u * u * 0.6 + u * 0.4, x0 = 400 + Math.cos(a) * d, y0 = 868 + Math.sin(a) * d * 0.92;
      const x = x0 + (430 - x0) * e * 0.35 + Math.sin(u * 5 + i) * 42 * u, y = y0 - e * (300 + 260 * rand(i * 2.2)), al = Math.min(1, u * 9) * (1 - Math.max(0, (u - 0.55) / 0.45) ** 1.4), len = 17 + 9 * rand(i * 8), th = 6.4 + 2 * rand(i * 6), rot = a + u * (2 + 5 * rand(i * 4)) * (i % 2 ? 1 : -1);
      c.save(); c.globalAlpha = al * 0.28 * (1 - u); c.translate(x + 14 + 60 * e, y0 + 16 + 50 * e); c.rotate(rot); c.fillStyle = '#2a2018'; c.beginPath(); c.roundRect(-len / 2, -th / 2, len, th, th / 2); c.fill(); c.restore();
      c.save(); c.globalAlpha = al; c.translate(x, y); c.rotate(rot); const g = c.createLinearGradient(0, -th / 2, 0, th / 2); g.addColorStop(0, '#fffdf7'); g.addColorStop(0.55, '#f4ecdd'); g.addColorStop(1, '#cdbda1'); c.fillStyle = g; c.beginPath(); c.roundRect(-len / 2, -th / 2, len, th, th / 2); c.fill(); c.restore(); }
    const lift = (t - T.chime) / 2.8; if (lift > 0 && lift < 1) for (let i = 0; i < 30; i++) { const u = (lift * 1.6 - rand(i) * 0.6); if (u <= 0 || u >= 1) continue; puff(415 + Math.sin(u * 4 + i) * 60 * u + (rand(i * 4) - 0.5) * 190, 800 - 420 * u, 50 + 80 * u, 0.15 * Math.sin(Math.PI * u), 1); }
  }, [t]);
  return <canvas ref={ref} width={1080} height={1920} style={full} />;
};

const Tag: React.FC<{ x: number; y: number; name: string; grams?: [number, number]; off?: number; on?: number; color: string; p: number; right?: boolean }> = ({ x, y, name, grams, off = 0, on = 0, color, p, right }) => p <= 0 ? null :
  <div style={{ position: 'absolute', ...(right ? { right: 1080 - x } : { left: x }), top: y, opacity: p, transform: `translateY(${(1 - p) * 22}px)`, background: CARD, borderRadius: 6, padding: '6px 22px 10px', boxShadow: '0 1px 2px rgba(60,44,28,.18), 0 16px 30px -12px rgba(40,28,16,.55)', whiteSpace: 'nowrap', color: INK, font: '600 46px/1.15 G' }}>
    {grams !== undefined && <span style={{ font: 'italic 500 62px/1 G', letterSpacing: '-.02em', display: 'block' }}><Swap o={off} i={on} a={<>{grams[0]}<small style={{ fontSize: 43 }}>g</small></>} b={<>{grams[1]}<small style={{ fontSize: 43 }}>g</small></>} /></span>}{name}<div style={{ height: 5, borderRadius: 3, background: color, marginTop: 4 }} /></div>;

/** the three slots: where each clip starts and stops in the film. A clip fades in over the still and out to it, so nothing jumps */
export const SLOT = { act1: [T.act1, T.act1 + 6.6], act2: [T.act2 - 0.6, T.act3 + 0.1], act3: [T.hush, T.proof + 0.9] } as const;
const inSlot = (t: number, c: string | null, [a, b]: readonly [number, number]) => c !== null && t >= a + 0.3 && t < b - 0.3;
const Clip: React.FC<{ t: number; src: string; at: readonly [number, number] }> = ({ t, src, at: [a, b] }) => <Sequence from={Math.round(a * FPS)} durationInFrames={Math.round((b - a) * FPS)} layout="none"><OffthreadVideo muted src={staticFile(src)} style={{ ...full, objectFit: 'cover', opacity: ramp(t, a, a + 0.3) * (1 - ramp(t, b - 0.3, b)) }} /></Sequence>;

/** the stage */
export const Table: React.FC<{ t: number; clips: Clips }> = ({ t, clips }) => {
  if (t > T.proof + 0.9) return null;
  const y = drop(t), near = path(t, [[0, 1.07], [T.act1, 1.02], [T.bridge, 1]], (v) => v), wave = ramp(t, 4.9, 7.5, -20, 125, (v) => v);
  const two = t >= T.act2 - 1 && t < T.act3, three = t >= T.act3;
  // act 2: the bowl comes to the plate twice, is sent back twice, then stays outside the line
  const away = path(t, [[T.act2 + 0.2, 1160], [T.act2 + 1.15, 606], [T.act2 + 1.4, 606], [T.act2 + 1.95, 850], [T.act2 + 2.2, 850], [T.act2 + 2.85, 606], [T.act2 + 3.05, 606], [T.act2 + 3.6, 850], [T.act2 + 3.9, 850], [T.act2 + 4.7, 678]]);
  const bx = CX - 0.507 * away, by = CY - 0.862 * away, spin = (away - 678) * 0.045, off = ramp(t, T.act2 + 3.9, T.act2 + 4.7), line = ramp(t, T.act2 + 3.05, T.act2 + 4.0);
  // act 3: the light closes in for the hush, the rice becomes the smaller serving
  const dim = path(t, [[T.hush - 0.1, 0], [T.hush + 0.45, 1], [T.chime, 1], [T.chime + 2.2, 0]]), p = ramp(t, T.chime + 0.15, T.chime + 2.0), mix = (a: number, b: number) => a + (b - a) * p, size = Math.cbrt(mix(FIG.idli.rice, FIG.poori.rice) / FIG.idli.rice);
  const word = (d: number) => 1.02 + d * 4.6;                             // each tag comes back as its word is typed
  const off3 = ramp(t, T.hush + 0.05, T.hush + 0.4), on3 = ramp(t, T.chime, T.chime + 0.45);                                    // empty through the silence, all four together on the chime
  const hookRing = ramp(t, 0.05, 1.7), hookOut = 1 - ramp(t, 4.6, 5.6), tags1 = (d: number) => ramp(t, 7.7 + d, 8.3 + d, 0, 1, settle) * (1 - ramp(t, T.bridge - 0.1, T.bridge + 0.3)) + ramp(t, T.bridge + word(d), T.bridge + word(d) + 0.35, 0, 1, settle) * (1 - ramp(t, T.act2 - 0.6, T.act2 - 0.3)), tags3 = (d: number) => ramp(t, T.act3 + 0.7 + d, T.act3 + 1.3 + d, 0, 1, settle);
  return <AbsoluteFill style={{ background: '#CDBFA9', overflow: 'hidden' }}><div style={{ ...full, transform: `translateY(${y}px)` }}>
    <div style={{ ...full, transform: `scale(${near})`, transformOrigin: `${CX}px ${CY}px` }}>
      {/* stone above the picture's own edge, so the drop never shows a gap */}
      <Img src={staticFile('table.jpg')} style={{ ...full, top: -1919, transform: 'scaleY(-1)' }} />
      <Img src={staticFile(three && size < 0.999 ? 'norice.jpg' : 'table.jpg')} style={full} />
      {three && size < 0.999 && <><div style={{ position: 'absolute', left: 400 - 185 * size + 26, top: 874 - 172 * size + 34, width: 370 * size, height: 344 * size, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(38,28,18,.62) 62%, rgba(38,28,18,0))' }} />
        <Img src={staticFile('rice.png')} style={{ position: 'absolute', left: 202, top: 682, transform: `scale(${size})`, transformOrigin: '198px 206px' }} /></>}
      {t < 8 && <div style={{ ...full, WebkitMaskImage: `linear-gradient(118deg, transparent ${wave - 9}%, #000 ${wave + 5}%)`, maskImage: `linear-gradient(118deg, transparent ${wave - 9}%, #000 ${wave + 5}%)` }}><Img src={staticFile('act1.jpg')} style={full} /></div>}
      {t > 4.6 && t < 8 && <div style={{ ...full, mixBlendMode: 'soft-light', background: `linear-gradient(118deg, transparent ${wave - 20}%, rgba(255,232,180,.95) ${wave - 2}%, transparent ${wave + 12}%)` }} />}
      {clips.act1 && <Clip t={t} src={clips.act1} at={SLOT.act1} />}
      {clips.act2 && <Clip t={t} src={clips.act2} at={SLOT.act2} />}
      {clips.act3 && <Clip t={t} src={clips.act3} at={SLOT.act3} />}
      <svg width={1080} height={1920} style={{ ...full, overflow: 'visible' }}><defs><mask id="bowls"><rect x={-200} y={-1000} width={1500} height={4000} fill="#fff" />{t < 6.4 && [[740, 374, 146], [1003, 596, 146], [1062, 1310, 152], [807, 1587, 164]].map(([x, yy, r], i) => <circle key={i} cx={x} cy={yy} r={r} fill="#000" />)}</mask></defs>
        {t < 5.7 && <g mask="url(#bowls)" opacity={hookOut}><Ring r={462} p={hookRing} w={3.5} color={INK} /><Ring r={502} p={ramp(t, 0.25, 2.1)} w={7} color={CLAY} from={90} /><Ticks p={ramp(t, 0.5, 2.3, 0, 1.15, (v) => v)} r1={470} r2={490} o={0.85} /></g>}
        {two && <><Ring r={462} p={clips.act2 ? line : ramp(t, T.act2 - 0.2, T.act2 + 0.9)} w={3} color={INK} o={0.55} /><Ring r={506} p={line} w={9} color={CLAY} from={-150} />
          {!clips.act2 && [T.act2 + 1.2, T.act2 + 2.9].map((a, i) => { const u = (t - a) / 0.6; return u > 0 && u < 1 ? <circle key={i} cx={CX} cy={CY} r={440 + 40 * u} fill="none" stroke={CLAY} strokeWidth={12 * (1 - u)} opacity={0.8 * (1 - u)} /> : null; })}</>}
        {three && <><Ring r={470} p={1} w={4} color={INK} o={0.22} /><Ring r={470} p={mix(1, FIG.poori.kcal / FIG.idli.kcal) * ramp(t, T.act3 + 0.1, T.act3 + 1.3)} w={12} color={CLAY} /></>}
      </svg>
      {two && !clips.act2 && <><div style={{ position: 'absolute', left: bx - 150 + 62, top: by - 150 + 78, width: 330, height: 320, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(46,34,22,.62) 58%, rgba(46,34,22,0))' }} />
        <Img src={staticFile('potato.png')} style={{ position: 'absolute', left: bx - 163, top: by - 163, transform: `rotate(${spin}deg)`, filter: off ? `saturate(${1 - 0.18 * off}) brightness(${1 - 0.1 * off})` : undefined }} /></>}
      {!inSlot(t, clips.act1, SLOT.act1) && !inSlot(t, clips.act2, SLOT.act2) && !inSlot(t, clips.act3, SLOT.act3) && <Air t={t} />}
      {three && <div style={{ ...full, top: -500, height: 2600, opacity: dim * 0.62, background: `radial-gradient(circle at ${CX}px ${CY + 500}px, rgba(24,15,8,0) 300px, rgba(24,15,8,.75) 560px, rgba(24,15,8,.95) 1000px)` }} />}
    </div>
    <Tag x={72} y={655} name="Rice" color={OCHRE} p={tags1(0)} /><Tag x={1008} y={706} name="Sambar" color={CLAY} p={tags1(0.14)} right /><Tag x={1008} y={1178} name="Beans palya" color={OLIVE} p={tags1(0.28)} right />
    {three && <><Tag x={72} y={560} name="Rice" grams={[FIG.idli.rice, FIG.poori.rice]} off={off3} on={on3} color={OCHRE} p={tags3(0)} /><Tag x={1008} y={566} name="Sambar" grams={[FIG.idli.sambar, FIG.poori.sambar]} off={off3} on={on3} color={CLAY} p={tags3(0.12)} right /><Tag x={1008} y={1112} name="Beans palya" grams={[FIG.idli.palya, FIG.poori.palya]} off={off3} on={on3} color={OLIVE} p={tags3(0.24)} right /></>}
  </div></AbsoluteFill>;
};
export { LINE, PLATE };
