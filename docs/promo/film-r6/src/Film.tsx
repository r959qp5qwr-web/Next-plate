import React from 'react';
import { AbsoluteFill, Audio, Img, staticFile } from 'remotion';
import { CARD, CLAY, CLAYT, FIG, INK, INK2, LINE, OCHRE, OLIVE, T, W } from './copy';
import { Table } from './Table';
import { Fonts, Lines, Swap, path, ramp, settle, useT } from './tools';
export type FilmProps = { clip: string | null; sound: boolean };
/** the linen sheet: down over the top for the typing, away again, then up over everything */
const Sheet: React.FC<{ top: number; h: number; children?: React.ReactNode }> = ({ top, h, children }) => h <= 0 ? null : <div style={{ position: 'absolute', left: 0, top, width: 1080, height: h, overflow: 'hidden', boxShadow: '0 0 4px rgba(60,44,28,.25), 0 0 70px rgba(40,28,16,.5)' }}><Img src={staticFile('linen.jpg')} style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920 }} />{children}</div>;
const Kcal: React.FC<{ n: number }> = ({ n }) => <><span style={{ font: '500 176px/.95 G', letterSpacing: '-.03em' }}>{n}</span><span style={{ font: 'italic 500 78px/1 G', marginLeft: 22 }}>kcal</span></>;
const Gram: React.FC<{ g: number; name: string; color: string; p: number; y: number }> = ({ g, name, color, p, y }) => <div style={{ position: 'absolute', left: 56, right: 56, top: y, height: 190, borderBottom: `3px solid ${LINE}`, opacity: p, transform: `translateY(${(1 - p) * 26}px)` }}>
  <div style={{ width: 290, textAlign: 'right', whiteSpace: 'nowrap', color: INK }}><span style={{ font: 'italic 500 128px/1.05 G', letterSpacing: '-.02em' }}>{g}</span><span style={{ font: 'italic 500 76px/1 G', marginLeft: 24 }}>g</span><div style={{ height: 8, borderRadius: 4, background: color, marginTop: 4 }} /></div>
  <div style={{ position: 'absolute', left: 350, top: 38, font: '700 82px/1 G', color: INK }}>{name}</div></div>;

export const Film: React.FC<FilmProps> = ({ clip, sound }) => {
  const t = useT(), down = path(t, [[T.bridge - 0.1, 0], [T.bridge + 0.7, 742], [T.act2 - 0.45, 742], [T.act2 + 0.25, 0]]), up = path(t, [[T.proof - 0.1, 1990], [T.proof + 0.65, 0]]);
  const n = Math.round(ramp(t, T.bridge + 0.9, T.bridge + 2.4, 0, W.typed.length, (v) => v)), box = ramp(t, T.bridge + 0.35, T.bridge + 0.95, 0, 1, settle), blink = Math.floor(t * 2) % 2 === 0 || (n > 0 && n < W.typed.length);
  const flip = ramp(t, T.hush, T.hush + 0.5), off = ramp(t, T.hush, T.hush + 0.3), on = ramp(t, T.chime, T.chime + 0.4), a3 = ramp(t, T.act3 + 0.35, T.act3 + 0.9), card = ramp(t, T.proof + 0.3, T.proof + 0.95, 0, 1, settle), out = 1 - ramp(t, T.end - 0.35, T.end - 0.05), row = (i: number) => ramp(t, T.proof + 0.6 + i * 0.2, T.proof + 1.1 + i * 0.2, 0, 1, settle);

  return <AbsoluteFill style={{ background: '#C9BBA5' }}><Fonts />
    <Table t={t} clip={clip} />
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 600, background: 'linear-gradient(rgba(242,236,225,.62), rgba(242,236,225,.5) 62%, rgba(242,236,225,0))' }} />
    {t < T.act1 + 0.4 && <><Lines t={t + 1} lines={[W.time]} at={0} out={T.act1 + 0.7} size={132} y={170} /><Lines t={t} lines={W.hook} at={0.45} out={T.act1 - 0.3} size={72} y={318} color={INK} italic /></>}
    <Lines t={t} lines={W.act1} at={T.act1 + 0.1} out={T.bridge - 0.35} size={76} y={178} lead={1.12} step={0.5} />
    <Sheet top={0} h={down}>
      <Lines t={t} lines={W.bridge} at={T.bridge + 0.2} out={T.act2 - 0.5} size={86} y={178} lead={1.12} step={0.3} />
      <div style={{ position: 'absolute', left: 72, top: 416, width: 936, height: 158, borderRadius: 79, background: CARD, boxShadow: `0 0 0 4px ${INK}, 0 24px 44px -24px rgba(60,44,28,.6)`, opacity: box, transform: `scale(${0.94 + 0.06 * box})` }}><div style={{ padding: '0 50px', font: '500 82px/150px G', color: INK, whiteSpace: 'pre' }}>{W.typed.slice(0, n)}<span style={{ display: 'inline-block', width: 5, height: 78, marginBottom: -14, marginLeft: 4, background: blink ? CLAY : 'transparent' }} /></div></div>
      {W.days.map((d, i) => { const at = T.bridge + 2.6 + i * 0.6, p = ramp(t, at, at + 0.4, 0, 1, settle); return <div key={d} style={{ position: 'absolute', left: 72 + i * 232, top: 610, width: 206, height: 96, borderRadius: 48, background: CLAYT, color: '#FFF9EF', font: '700 58px/88px G', textAlign: 'center', opacity: p, transform: `scale(${0.7 + 0.3 * p})` }}>{d}</div>; })}
    </Sheet>
    <Lines t={t} lines={W.act2} at={T.act2 + 0.15} out={T.act3 - 0.2} size={86} y={196} lead={1.12} step={0.5} />
    {t > T.act3 && t < T.proof + 0.8 && <div style={{ opacity: a3 }}>
      <div style={{ position: 'absolute', left: 72, top: 176, font: '600 48px/1.1 G', color: INK }}>{W.when}</div>
      <div style={{ position: 'absolute', left: 72, top: 242, width: 936, height: 116, borderRadius: 58, background: '#EDE5D7', boxShadow: '0 0 0 3px #CDBFA9' }}><div style={{ position: 'absolute', left: 8 + 460 * flip, top: 8, width: 460, height: 100, borderRadius: 50, background: CLAYT, boxShadow: '0 10px 20px -10px rgba(60,44,28,.7)' }} />
        {W.morning.map((m, i) => <div key={m} style={{ position: 'absolute', left: 8 + 460 * i, top: 0, width: 460, textAlign: 'center', font: '600 52px/110px G', color: (i ? flip : 1 - flip) > 0.5 ? '#FFF9EF' : INK2 }}>{m}</div>)}</div>
      <div style={{ position: 'absolute', left: 72, right: 72, top: 372, display: 'flex', alignItems: 'baseline', color: INK, fontVariantNumeric: 'lining-nums' }}><span style={{ font: '600 56px/1 G', marginRight: 32 }}>Lunch</span><Swap o={off} i={on} a={<Kcal n={FIG.idli.kcal} />} b={<Kcal n={FIG.poori.kcal} />} /></div></div>}
    <Sheet top={up} h={t > T.proof - 0.1 ? 1920 : 0}>
      <Lines t={t} lines={W.proof} at={T.proof + 0.25} out={T.end - 0.35} size={92} y={186} lead={1.1} step={0.14} />
      {t < T.end + 0.1 && <div style={{ position: 'absolute', left: 40, top: 450 + 60 * (1 - card), width: 1000, height: 1196, opacity: card * out, background: CARD, borderRadius: 14, boxShadow: '0 2px 4px rgba(60,44,28,.12), 0 40px 80px -30px rgba(60,44,28,.55)' }}>
        <Img src={staticFile('app-mast-ink.png')} style={{ position: 'absolute', left: 230, top: 28, width: 540 }} />
        <div style={{ position: 'absolute', left: 56, right: 56, top: 150, display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', color: INK, fontVariantNumeric: 'lining-nums' }}><span style={{ font: '600 60px/1 G', color: INK2 }}>What to serve</span><span><span style={{ font: '600 100px/1 G', letterSpacing: '-.02em' }}>{FIG.poori.kcal}</span><span style={{ font: 'italic 500 56px/1 G', marginLeft: 16 }}>kcal</span></span></div>
        <Gram y={300} g={FIG.poori.palya} name="Beans palya" color={OLIVE} p={row(0)} /><Gram y={530} g={FIG.poori.sambar} name="Sambar" color={CLAY} p={row(1)} /><Gram y={760} g={FIG.poori.rice} name="Rice" color={OCHRE} p={row(2)} />
        <div style={{ position: 'absolute', left: 56, top: 1010, font: '500 46px/1.3 G', color: INK2, opacity: row(3) }}>{W.fine.map((l) => <div key={l}>{l}</div>)}</div></div>}
      {t > T.end - 0.1 && <><Lines t={t} lines={W.end} at={T.end} size={150} y={690} lead={1.06} step={0.22} align="center" /><div style={{ position: 'absolute', left: 540 - 90 * ramp(t, T.end + 0.5, T.end + 1.1), top: 1056, width: 180 * ramp(t, T.end + 0.5, T.end + 1.1), height: 6, borderRadius: 3, background: CLAY }} /><Lines t={t} lines={[W.reply]} at={T.end + 0.55} size={70} y={1108} align="center" color={CLAYT} italic /></>}
    </Sheet>
    {sound && <Audio src={staticFile('sound.wav')} />}
  </AbsoluteFill>;
};
