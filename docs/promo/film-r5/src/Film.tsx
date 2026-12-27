import React from 'react';
import { AbsoluteFill, Audio, Img, staticFile } from 'remotion';
import { CARD, CLAY, CLAYT, FIG, INK, INK2, LINE, T, W } from './copy';
import { Table, type Clips } from './Table';
import { Fonts, Lines, Swap, path, ramp, settle, useT } from './tools';
export type FilmProps = { clips: Clips; sound: boolean };
/** height of the paper: it slides down over the table and back up, so the film never cuts */
const paper = (t: number) => path(t, [[0, 640], [T.act1, 640], [T.act1 + 0.8, 818], [T.bridge - 0.1, 818], [T.bridge + 0.65, 930], [T.act2 - 0.45, 930], [T.act2 + 0.2, 691], [T.act3 - 0.2, 691], [T.act3 + 0.5, 845], [T.proof - 0.1, 845], [T.proof + 0.6, 1960]]);
/** the same window light that falls on the table, very soft, on the paper */
const Light: React.FC<{ t: number }> = ({ t }) => <div style={{ position: 'absolute', inset: -300, mixBlendMode: 'multiply', opacity: 0.55, transform: `translate(${t * 3 - 40}px, ${t * 1.5}px)`, background: 'linear-gradient(33deg, rgba(196,176,146,0) 30%, rgba(196,176,146,.5) 37%, rgba(196,176,146,.5) 47%, rgba(196,176,146,0) 54%, rgba(196,176,146,0) 63%, rgba(196,176,146,.42) 70%, rgba(196,176,146,.42) 92%, rgba(196,176,146,0) 99%)' }} />;
const Pill: React.FC<{ x: number; y: number; name: string; p: number; crossed?: boolean; t0: number; t: number }> = ({ x, y, name, p, crossed, t0, t }) => { const u = (t - t0) / 0.7, beat = u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0;
  return <div style={{ position: 'absolute', left: x, top: y, width: crossed ? 206 : 176, height: 88, borderRadius: 44, boxSizing: 'border-box', border: `3px solid ${p > 0.5 ? CLAY : '#B9AB95'}`, background: p > 0 && !crossed ? `rgba(154,79,46,${p})` : CARD, color: p > 0.5 ? (crossed ? CLAYT : '#fff') : INK2, font: '600 46px/80px G', textAlign: 'center', transform: `scale(${1 + 0.13 * beat})`, boxShadow: beat ? `0 0 0 ${26 * u}px rgba(176,97,61,${0.3 * (1 - u)})` : 'none' }}>{crossed && <svg viewBox="0 0 24 24" width={34 * p} height={34} style={{ marginRight: 12 * p, marginBottom: -2, opacity: p }} fill="none" stroke="currentColor" strokeWidth={3.2} strokeLinecap="round"><path d="M5 5l14 14M19 5L5 19" pathLength={1} strokeDasharray={`${p} 2`} /></svg>}{name}</div>; };

const Kcal: React.FC<{ n: number; s?: number }> = ({ n, s = 1 }) => <><span style={{ font: `500 ${212 * s}px/.95 G`, letterSpacing: '-.03em' }}>{n}</span><span style={{ font: `italic 400 ${84 * s}px/1 G`, marginLeft: 24 * s, color: INK2 }}>kcal</span></>;

export const Film: React.FC<FilmProps> = ({ clips, sound }) => {
  const t = useT(), h = paper(t);
  // the app's own box: empty in act 1, close up in the bridge
  const big = ramp(t, T.bridge, T.bridge + 0.8), s = 1 + 0.72 * big, n = Math.round(ramp(t, T.bridge + 0.8, T.bridge + 2.15, 0, W.typed.length, (v) => v)), boxO = ramp(t, T.act1 + 0.5, T.act1 + 1.1) * (1 - ramp(t, T.act2 - 0.6, T.act2 - 0.3)), blink = Math.floor(t * 2) % 2 === 0 || (n > 0 && n < W.typed.length);
  const flip = ramp(t, T.hush + 0.1, T.hush + 0.65), off = ramp(t, T.hush + 0.05, T.hush + 0.4), on = ramp(t, T.chime, T.chime + 0.45), a3 = ramp(t, T.act3 + 0.3, T.act3 + 0.8) * (1 - ramp(t, T.proof - 0.2, T.proof + 0.15));
  const card = ramp(t, T.proof + 0.1, T.proof + 0.75, 0, 1, settle), cardOut = 1 - ramp(t, T.end - 0.3, T.end), row = (i: number) => ramp(t, T.proof + 0.5 + i * 0.2, T.proof + 1 + i * 0.2);
  return <AbsoluteFill style={{ background: '#CDBFA9' }}><Fonts />
    <Table t={t} clips={clips} />
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: h, overflow: 'hidden', boxShadow: '0 2px 3px rgba(60,44,28,.25), 0 26px 60px -8px rgba(40,28,16,.5)' }}>
      <Img src={staticFile('linen.jpg')} style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920 }} /><div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920 }}><Light t={t} /></div>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 3, background: LINE }} />
      {/* 0:00 */}
      {t < 3.5 && <><Lines t={t + 1} lines={[W.time]} at={0} out={T.act1 + 0.8} size={168} y={172} weight={500} /><Lines t={t} lines={W.hook} at={0.35} out={T.act1 - 0.2} size={84} y={378} lead={1.1} step={0.75} color={CLAYT} italic /></>}
      {/* act 1: the app as it opens */}
      {t > 3 && t < T.bridge + 1 && <Img src={staticFile('app-mast-ink.png')} style={{ position: 'absolute', left: 230, top: 168, width: 620, opacity: ramp(t, T.act1 + 0.2, T.act1 + 0.8) * (1 - ramp(t, T.bridge, T.bridge + 0.3)) }} />}
      {t > 3 && t < T.bridge + 1 && <Img src={staticFile('app-tabs-ink.png')} style={{ position: 'absolute', left: 72, top: 250, width: 936, mixBlendMode: 'multiply', opacity: ramp(t, T.act1 + 0.35, T.act1 + 0.95) * (1 - ramp(t, T.bridge, T.bridge + 0.3)) }} />}
      <Lines t={t} lines={W.act1} at={T.act1 + 0.5} out={T.bridge - 0.15} size={64} y={418} lead={1.12} step={0.65} />
      {boxO > 0 && <div style={{ position: 'absolute', left: 72, top: 660 - 68 * big, width: 936, height: 131, opacity: boxO, transform: `scale(${s})`, transformOrigin: '0 50%' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 784, height: 131, borderRadius: 66, background: CARD, boxShadow: `0 0 0 3px ${big > 0.5 ? INK : LINE}, 0 20px 40px -22px rgba(60,44,28,.5)` }} />
        <div style={{ position: 'absolute', right: 0, top: 0, width: 131, height: 131, borderRadius: '50%', background: 'linear-gradient(#B0613D,#92462B)' }}><svg viewBox="0 0 24 24" width={56} height={56} style={{ position: 'absolute', left: 37, top: 37 }} fill="none" stroke="#fff" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5M6 11l6-6 6 6" /></svg></div>
        <div style={{ position: 'absolute', left: 42 - 6 * big, top: 0, font: 'italic 400 47px/128px G', color: n ? INK : '#6A5F51', whiteSpace: 'pre' }}>{n ? W.typed.slice(0, n) : ''}<span style={{ display: 'inline-block', width: 3, height: 52, marginBottom: -11, background: blink ? INK : 'transparent' }} />{n ? '' : W.box}</div></div>}
      {/* the bridge */}
      <Lines t={t} lines={W.bridge} at={T.bridge + 0.25} out={T.act2 - 0.6} size={76} y={194} step={0.14} />
      {t > T.bridge + 0.3 && t < T.act2 && <div style={{ opacity: ramp(t, T.bridge + 0.6, T.bridge + 1) * (1 - ramp(t, T.act2 - 0.6, T.act2 - 0.3)) }}>{W.days.map((d, i) => <Pill key={d} t={t} t0={T.bridge + 2.3 + i * 0.55} x={72 + i * 200} y={792} name={d} p={ramp(t, T.bridge + 2.3 + i * 0.55, T.bridge + 2.55 + i * 0.55)} />)}</div>}
      {/* act 2 */}
      <Lines t={t} lines={W.act2} at={T.act2 + 0.1} out={T.act3 - 0.25} size={76} y={206} step={0.5} />
      {t > T.act2 && t < T.act3 + 0.2 && <div style={{ opacity: ramp(t, T.act2 + 0.4, T.act2 + 0.8) * (1 - ramp(t, T.act3 - 0.25, T.act3)) }}>{W.passed.map((d, i) => <Pill key={d} crossed t={t} t0={T.act2 + 1.4 + i * 1.65} x={72 + i * 230} y={434} name={d} p={ramp(t, T.act2 + 1.4 + i * 1.65, T.act2 + 1.75 + i * 1.65)} />)}</div>}
      {/* act 3 */}
      {a3 > 0 && <div style={{ opacity: a3 }}><div style={{ position: 'absolute', left: 72, top: 180, font: '500 50px/1.1 G', color: INK2 }}>{W.when}</div>
        <div style={{ position: 'absolute', left: 72, top: 250, width: 936, height: 112, borderRadius: 56, background: '#E6DCCB', boxShadow: 'inset 0 2px 6px rgba(60,44,28,.22)' }}><div style={{ position: 'absolute', left: 8 + 460 * flip, top: 8, width: 460, height: 96, borderRadius: 48, background: CARD, boxShadow: '0 2px 3px rgba(60,44,28,.2), 0 12px 22px -10px rgba(60,44,28,.6)' }} />
          {W.morning.map((m, i) => <div key={m} style={{ position: 'absolute', left: 8 + 460 * i, top: 0, width: 460, textAlign: 'center', font: '600 48px/108px G', color: (i ? flip : 1 - flip) > 0.5 ? INK : '#5E5446' }}>{m}</div>)}</div>
        <div style={{ position: 'absolute', left: 72, right: 72, top: 584, display: 'flex', alignItems: 'baseline', color: INK, fontVariantNumeric: 'lining-nums tabular-nums' }}><span style={{ font: '500 56px/1 G', color: INK2, marginRight: 34 }}>Lunch</span><Swap o={off} i={on} a={<Kcal n={FIG.idli.kcal} />} b={<Kcal n={FIG.poori.kcal} />} /></div></div>}
      <Lines t={t} lines={W.act3a} at={T.act3 + 0.35} out={T.hush - 0.05} size={64} y={392} lead={1.12} step={0.12} /><Lines t={t} lines={W.act3b} at={T.hush + 0.3} out={T.proof - 0.2} size={64} y={392} lead={1.12} step={0.95} />
      {/* the app's own screen */}
      <Lines t={t} lines={W.proof} at={T.proof + 0.1} out={T.end - 0.3} size={57} y={196} step={0.12} />
      {t > T.proof && t < T.end + 0.1 && <div style={{ position: 'absolute', left: 40, top: 392 + 60 * (1 - card), width: 1000, height: 1096, opacity: card * cardOut, background: CARD, borderRadius: 12, boxShadow: '0 2px 4px rgba(60,44,28,.12), 0 40px 80px -30px rgba(60,44,28,.55)', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 306, background: '#F0E9DD' }} /><Img src={staticFile('app-mast-ink.png')} style={{ position: 'absolute', left: 32, top: 22, width: 936 }} /><Img src={staticFile('app-tabs-ink.png')} style={{ position: 'absolute', left: 32, top: 152, width: 936, mixBlendMode: 'multiply' }} />
        <Img src={staticFile('app-poori-list.png')} style={{ position: 'absolute', left: 32, top: 346, width: 936 }} />{[0, 1, 2].map((i) => <div key={i} style={{ position: 'absolute', left: 32, top: 440 + i * 170, width: 936, height: 166, background: CARD, opacity: 1 - row(i) }} />)}
        <div style={{ position: 'absolute', right: 40, top: 354, textAlign: 'right', opacity: row(2.6), color: INK, whiteSpace: 'nowrap' }}><div style={{ font: '600 46px/1.1 G', color: INK2 }}>Energy</div><Kcal n={FIG.poori.kcal} s={0.52} /></div></div>}
      <Lines t={t} lines={[W.fine]} at={T.proof + 1.3} out={T.end - 0.3} size={46} y={1530} color={INK2} weight={400} />
      {/* the end */}
      {t > T.end - 0.1 && <><Lines t={t} lines={W.end} at={T.end} size={150} y={690} lead={1.06} step={0.22} align="center" /><div style={{ position: 'absolute', left: 540 - 90 * ramp(t, T.end + 0.5, T.end + 1.1), top: 1056, width: 180 * ramp(t, T.end + 0.5, T.end + 1.1), height: 6, borderRadius: 3, background: CLAY }} /><Lines t={t} lines={[W.reply]} at={T.end + 0.55} size={66} y={1108} align="center" color={CLAYT} italic /></>}
    </div>
    {sound && <Audio src={staticFile('sound.wav')} />}
  </AbsoluteFill>;
};
