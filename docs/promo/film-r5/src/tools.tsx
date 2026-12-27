import React from 'react';
import { Easing, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { FPS, INK } from './copy';
export const glide = Easing.bezier(0.62, 0, 0.18, 1), settle = Easing.bezier(0.16, 1, 0.3, 1);
export const useT = () => useCurrentFrame() / FPS;
export const ramp = (t: number, a: number, b: number, from = 0, to = 1, ease = glide) => interpolate(t, [a, b], [from, to], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });
export const path = (t: number, keys: [number, number][], ease = glide) => { for (let i = keys.length - 1; i > 0; i--) if (t >= keys[i - 1][0]) return t >= keys[i][0] ? keys[i][1] : ramp(t, keys[i - 1][0], keys[i][0], keys[i - 1][1], keys[i][1], ease); return keys[0][1]; };
export const rand = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const Fonts = () => <style>{`@font-face{font-family:G;src:url(${staticFile('eb-garamond.woff2')});font-weight:400 800;font-style:normal}@font-face{font-family:G;src:url(${staticFile('eb-garamond-italic.woff2')});font-weight:400 800;font-style:italic}`}</style>;
/** One figure gives way to the next. Nothing in between is ever shown: both are the app's own. */
export const Swap: React.FC<{ a: number; b: number; p: number }> = ({ a, b, p }) => { const o = Math.min(1, p * 2), i = Math.max(0, p * 2 - 1);
  return <span style={{ display: 'inline-block', opacity: i ? i : 1 - o, transform: `translateY(${i ? (1 - i) * 0.28 : -o * 0.28}em)` }}>{i ? b : a}</span>; };
/** Lines of text that rise into place one after the other, and leave together. */
export const Lines: React.FC<{ t: number; lines: string[]; at: number; out?: number; size: number; y: number; x?: number; lead?: number; step?: number; color?: string; weight?: number; italic?: boolean; align?: 'left' | 'center' }> = ({ t, lines, at, out = 99, size, y, x = 72, lead = 1.16, step = 0.16, color = INK, weight = 500, italic, align = 'left' }) => {
  if (t < at - 0.05 || t > out + 0.4) return null; const gone = ramp(t, out, out + 0.3);
  return <div style={{ position: 'absolute', left: x, top: y, width: 1080 - 2 * x, textAlign: align, font: `${italic ? 'italic ' : ''}${weight} ${size}px/${lead} G`, color, opacity: 1 - gone, whiteSpace: 'nowrap', letterSpacing: size > 90 ? '-0.015em' : 0 }}>
    {lines.map((l, i) => { const p = ramp(t, at + i * step, at + i * step + 0.6, 0, 1, settle); return <div key={i} style={{ overflow: 'hidden', paddingBottom: size * 0.12, marginBottom: -size * 0.12 }}><div style={{ transform: `translateY(${(1 - p) * 60}%)`, opacity: p }}>{l}</div></div>; })}
  </div>;
};
