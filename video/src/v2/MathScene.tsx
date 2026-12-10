import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C, MONO } from '../theme';
import { INOUT, POP, Plate, Words, ZOOM, tw, useT } from './kit';
import { CUTS, wordAt } from './timeline';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const isOn = (d: number, h: number) => d < 5 && h >= 8 && h < 19; // 55 of 168 hours on, 113 off

/** 5. The week, hour by hour: the running hours draw in on "eight to seven", the count rolls to 113 on the word. */
export const MathScene: React.FC = () => {
  const t = useT(CUTS.s5);
  const T0 = CUTS.s5, T1 = CUTS.s6;
  const enter = tw(t, T0, T0 + 0.6, 0, 1, INOUT);
  const runAt = wordAt(5, 1); // "eight"
  const offAt = wordAt(5, 6); // "hours"
  const count = Math.round(tw(t, wordAt(5, 4) - 0.2, wordAt(5, 5) + 0.25, 0, 113, INOUT));
  const land = tw(t, wordAt(5, 5) + 0.25, wordAt(5, 5) + 0.5, 0, 1, POP);
  // the count shrinks into a dot that leaves to the right: the next scene's pulse
  const go = tw(t, T1 - 0.45, T1, 0, 1, ZOOM);
  return (
    <AbsoluteFill style={{ scale: String(1.25 - 0.25 * enter), filter: `blur(${(1 - enter) * 8}px)` }}>
      <AbsoluteFill style={{ alignItems: 'center' }}>
        <div style={{ marginTop: 84, opacity: 1 - go }}><Words t={t} line={5} size={56} emphasis={[5, 6, 7]} style={{ maxWidth: 1500 }} /></div>
      </AbsoluteFill>
      <AbsoluteFill style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 150, paddingTop: 90 }}>
        <div style={{ width: 600, opacity: 1 - go * 0.6 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', fontWeight: 650, letterSpacing: '-0.05em',
            translate: `${go * 1400}px 0px`, scale: String((1 + land * 0.06 - land * land * 0.06) * (1 - go * 0.9)), transformOrigin: 'left center' }}>
            <span style={{ fontSize: 190, color: C.green, fontVariantNumeric: 'tabular-nums' }}>{count}</span>
            <span style={{ fontSize: 96, color: '#C5CEC9', opacity: 1 - go }}>/168</span>
          </div>
          <div style={{ fontSize: 46, fontWeight: 600, letterSpacing: '-0.02em', opacity: tw(t, offAt, offAt + 0.3, 0, 1) * (1 - go) }}>hours off, every week</div>
        </div>
        <div style={{ display: 'grid', gap: 12, opacity: 1 - go }}>
          {DAYS.map((d, day) => (
            <div key={d} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ width: 64, fontSize: 24, fontWeight: 600, color: day < 5 ? C.ink : C.muted, opacity: tw(t, T0 + 0.1 + day * 0.05, T0 + 0.4 + day * 0.05, 0, 1) }}>{d}</div>
              <div style={{ display: 'flex', gap: 4 }}>
                {Array.from({ length: 24 }, (_, h) => {
                  const on = isOn(day, h);
                  const a = on ? runAt + (h - 8) * 0.03 + day * 0.04 : offAt + (day * 24 + h) * 0.0025;
                  const v = tw(t, a, a + 0.25, 0, 1);
                  return (
                    <div key={h} style={{ width: 24, height: 56, borderRadius: 6, background: on ? C.ink : C.mint,
                      border: on ? 'none' : '1px solid rgba(18,161,80,0.25)', opacity: 0.15 + 0.85 * v, scale: String(0.7 + 0.3 * tw(t, a, a + 0.3, 0, 1, POP)) }} />
                  );
                })}
              </div>
            </div>
          ))}
          <div style={{ display: 'flex', gap: 30, marginLeft: 80, marginTop: 8, fontSize: 22, color: C.muted, fontFamily: MONO }}>
            <span>■ running</span><span style={{ color: C.green }}>■ off</span><span>00:00 → 24:00</span>
          </div>
        </div>
      </AbsoluteFill>
      <Plate color={C.green} opacity={1 - tw(t, T0, T0 + 0.25, 0, 1)} />
    </AbsoluteFill>
  );
};
