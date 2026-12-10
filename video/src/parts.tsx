import React from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, EASE, EASE_IN_OUT, SANS, SHADOW, ip } from './theme';

/** The ground: the bright base with two soft mint lights drifting slowly. */
export const Ground: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg, fontFamily: SANS, color: C.ink, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', width: 1300, height: 1300, borderRadius: '50%', left: -380 + Math.sin(f / 90) * 40, top: -620,
        background: 'radial-gradient(circle, rgba(18,161,80,0.16), rgba(18,161,80,0) 62%)' }} />
      <div style={{ position: 'absolute', width: 1100, height: 1100, borderRadius: '50%', right: -360, bottom: -560 + Math.cos(f / 110) * 40,
        background: 'radial-gradient(circle, rgba(18,161,80,0.10), rgba(18,161,80,0) 62%)' }} />
      {children}
    </AbsoluteFill>
  );
};

/** A slow camera push over the whole scene. */
export const Push: React.FC<{ children: React.ReactNode; from?: number; to?: number }> = ({ children, from = 1, to = 1.04 }) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return <AbsoluteFill style={{ scale: String(ip(f, [0, durationInFrames], [from, to], EASE_IN_OUT)) }}>{children}</AbsoluteFill>;
};

/** Text that arrives letter by letter out of a blur. */
export const BlurText: React.FC<{
  text: string;
  start?: number;
  stagger?: number;
  size: number;
  weight?: number;
  color?: string;
  accent?: { from: number; color: string };
  style?: React.CSSProperties;
}> = ({ text, start = 0, stagger = 1.2, size, weight = 600, color = C.ink, accent, style }) => {
  const f = useCurrentFrame();
  const chars = Array.from(text);
  return (
    <div style={{ fontSize: size, fontWeight: weight, letterSpacing: '-0.04em', lineHeight: 1.04, whiteSpace: 'pre', ...style }}>
      {chars.map((ch, i) => {
        const t0 = start + i * stagger;
        return (
          <span key={i} style={{
            display: 'inline-block',
            color: accent && i >= accent.from ? accent.color : color,
            opacity: ip(f, [t0, t0 + 14], [0, 1]),
            filter: `blur(${ip(f, [t0, t0 + 16], [14, 0])}px)`,
            translate: `0px ${ip(f, [t0, t0 + 18], [size * 0.18, 0])}px`,
          }}>{ch === ' ' ? ' ' : ch}</span>
        );
      })}
    </div>
  );
};

/** Fades and rises a block in, out of a light blur. */
export const Rise: React.FC<{ at: number; children: React.ReactNode; dist?: number; style?: React.CSSProperties }> = ({ at, children, dist = 24, style }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ opacity: ip(f, [at, at + 16], [0, 1]), translate: `0px ${ip(f, [at, at + 22], [dist, 0])}px`, filter: `blur(${ip(f, [at, at + 16], [8, 0])}px)`, ...style }}>
      {children}
    </div>
  );
};

export const Card: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ background: C.card, borderRadius: 24, boxShadow: SHADOW, border: `1px solid ${C.line}`, ...style }}>{children}</div>
);

export const Icon: React.FC<{ name: string; size?: number; tile?: boolean }> = ({ name, size = 56, tile = true }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.24, background: tile ? '#fff' : 'transparent', boxShadow: tile ? `0 0 0 1px ${C.line}` : 'none',
    display: 'grid', placeItems: 'center', flex: 'none' }}>
    <Img src={staticFile(`icons/${name}.svg`)} style={{ width: size * 0.72, height: size * 0.72 }} />
  </div>
);

/** The STS AssumeRole tile: AWS has no public mark for it, so a plain key on IAM red. */
export const KeyTile: React.FC<{ size?: number }> = ({ size = 56 }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.24, background: C.red, display: 'grid', placeItems: 'center', flex: 'none' }}>
    <svg width={size * 0.56} height={size * 0.56} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="7.5" cy="15.5" r="4.5" /><path d="m10.7 12.3 8.8-8.8M16 6l3 3M14 8l2 2" />
    </svg>
  </div>
);

export const PowerGlyph: React.FC<{ size: number; color?: string; stroke?: number }> = ({ size, color = '#fff', stroke = 2.4 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round">
    <path d="M12 3v8" /><path d="M6.4 6.6a8 8 0 1 0 11.2 0" />
  </svg>
);

/** The EcoScheduler mark: a green power button. */
export const Mark: React.FC<{ size: number }> = ({ size }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.3, background: `linear-gradient(160deg, ${C.green}, ${C.greenDeep})`,
    display: 'grid', placeItems: 'center', boxShadow: '0 18px 40px -14px rgba(11,122,59,0.55)', flex: 'none' }}>
    <PowerGlyph size={size * 0.5} />
  </div>
);

type Key = { f: number; x: number; y: number; click?: boolean };

/** A pointer that moves between keyframes and presses on a click. */
export const Cursor: React.FC<{ keys: Key[]; showAt: number }> = ({ keys, showAt }) => {
  const f = useCurrentFrame();
  let x = keys[0].x, y = keys[0].y;
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (f >= a.f && f <= b.f) {
      x = ip(f, [a.f, b.f], [a.x, b.x], EASE_IN_OUT);
      y = ip(f, [a.f, b.f], [a.y, b.y], EASE_IN_OUT);
    } else if (f > b.f) { x = b.x; y = b.y; }
  }
  const press = keys.filter((k) => k.click).reduce((s, k) => Math.max(s, ip(f, [k.f - 3, k.f], [0, 1]) - ip(f, [k.f, k.f + 6], [0, 1])), 0);
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: ip(f, [showAt, showAt + 10], [0, 1]), scale: String(1 - press * 0.12), transformOrigin: '4px 4px',
      filter: 'drop-shadow(0 6px 10px rgba(13,20,17,0.28))', zIndex: 20 }}>
      <svg width="40" height="40" viewBox="0 0 24 24"><path d="M4 2.5 19.5 12l-6.8 1.6L9.4 20z" fill={C.ink} stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" /></svg>
    </div>
  );
};

export const Label: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ fontSize: 26, fontWeight: 600, color: C.greenDeep, letterSpacing: '0.01em', ...style }}>{children}</div>
);

export { EASE };
