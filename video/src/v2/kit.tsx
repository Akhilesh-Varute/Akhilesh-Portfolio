import React from 'react';
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { C } from '../theme';
import { LINES, SHOW, VO_AT } from './timeline';

export const OUT = Easing.bezier(0.16, 1, 0.3, 1); // fast out, long settle
export const INOUT = Easing.bezier(0.65, 0, 0.35, 1);
export const POP = Easing.bezier(0.34, 1.56, 0.64, 1); // a little overshoot
export const ZOOM = Easing.bezier(0.7, 0, 0.84, 0); // accelerates into a zoom-through

/** the global video time in seconds, for a scene that starts at `from` */
export const useT = (from: number) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return from + f / fps;
};

/** interpolate over time in seconds, clamped */
export const tw = (t: number, a: number, b: number, from: number, to: number, easing = OUT) =>
  interpolate(t, [a, b], [from, to], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing });

/** A voice line set as kinetic type: each word arrives out of a blur as it is spoken. */
export const Words: React.FC<{
  t: number;
  line: number;
  size: number;
  emphasis?: number[];
  emphasisColor?: string;
  color?: string;
  weight?: number;
  style?: React.CSSProperties;
  until?: number;
  skip?: number;
}> = ({ t, line, size, emphasis = [], emphasisColor = C.green, color = C.ink, weight = 600, style, until, skip = 0 }) => {
  const ws = LINES[line - 1].words;
  const at0 = VO_AT[line];
  const out = until === undefined ? 0 : tw(t, until - 0.25, until, 0, 1, INOUT);
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: `0 ${size * 0.26}px`, fontSize: size, fontWeight: weight,
      letterSpacing: '-0.035em', lineHeight: 1.12, opacity: 1 - out, filter: `blur(${out * 10}px)`, ...style }}>
      {ws.map((w, i) => {
        const text = SHOW[line]?.[i] ?? w.w;
        if (i < skip || text === '') return null;
        const a = at0 + w.s - 0.06;
        return (
          <span key={i} style={{
            display: 'inline-block', color: emphasis.includes(i) ? emphasisColor : color,
            opacity: tw(t, a, a + 0.22, 0, 1), filter: `blur(${tw(t, a, a + 0.28, 12, 0)}px)`,
            translate: `0px ${tw(t, a, a + 0.4, size * 0.3, 0)}px`, scale: String(tw(t, a, a + 0.4, 0.92, 1)),
          }}>{text}</span>
        );
      })}
    </div>
  );
};

/** A full-frame colour plate, used to carry one scene's object into the next. */
export const Plate: React.FC<{ color: string; opacity: number }> = ({ color, opacity }) => (
  <div style={{ position: 'absolute', inset: 0, background: color, opacity, pointerEvents: 'none' }} />
);
