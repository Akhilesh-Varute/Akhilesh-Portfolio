import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Ground, Push, Rise } from '../parts';
import { C, MONO, ip } from '../theme';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
// on from 08:00 to 19:00, Monday to Friday: 55 of 168 hours, so 113 off
const isOn = (day: number, hour: number) => day < 5 && hour >= 8 && hour < 19;

/** 5. The math: the week drawn hour by hour, and the count of hours off. */
export const TheMath: React.FC = () => {
  const f = useCurrentFrame();
  const off = Math.round(ip(f, [24, 96], [0, 113]));
  return (
    <Ground>
      <Push from={1} to={1.03}>
        <AbsoluteFill style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 110, padding: '0 130px' }}>
          <div style={{ width: 640 }}>
            <Rise at={2}><div style={{ fontSize: 40, fontWeight: 500, color: C.muted, letterSpacing: '-0.02em' }}>Weekdays, 8 to 7. The rest is off.</div></Rise>
            <Rise at={10}>
              <div style={{ display: 'flex', alignItems: 'baseline', marginTop: 18, fontWeight: 650, letterSpacing: '-0.05em' }}>
                <span style={{ fontSize: 220, color: C.green, fontVariantNumeric: 'tabular-nums' }}>{off}</span>
                <span style={{ fontSize: 120, color: '#C5CEC9' }}>/168</span>
              </div>
            </Rise>
            <Rise at={20}><div style={{ fontSize: 46, fontWeight: 600, letterSpacing: '-0.02em' }}>hours off, every week</div></Rise>
          </div>

          <div style={{ display: 'grid', gap: 14 }}>
            {DAYS.map((d, day) => (
              <div key={d} style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                <div style={{ width: 70, fontSize: 24, fontWeight: 600, color: C.muted }}>{d}</div>
                <div style={{ display: 'flex', gap: 4 }}>
                  {Array.from({ length: 24 }, (_, h) => {
                    const at = 14 + day * 6 + h * 1.2;
                    const on = isOn(day, h);
                    return (
                      <div key={h} style={{ width: 26, height: 58, borderRadius: 6, background: on ? C.ink : C.mint, border: on ? 'none' : `1px solid rgba(18,161,80,0.25)`,
                        opacity: ip(f, [at, at + 8], [0, 1]), scale: String(ip(f, [at, at + 10], [0.6, 1])) }} />
                    );
                  })}
                </div>
              </div>
            ))}
            <Rise at={70} style={{ display: 'flex', gap: 34, marginTop: 14, marginLeft: 88, fontSize: 24, color: C.muted }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}><i style={{ width: 22, height: 22, borderRadius: 5, background: C.ink, display: 'inline-block' }} />running</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}><i style={{ width: 22, height: 22, borderRadius: 5, background: C.mint, border: '1px solid rgba(18,161,80,0.25)', display: 'inline-block' }} />off</span>
              <span style={{ fontFamily: MONO, fontSize: 22 }}>00:00 → 24:00</span>
            </Rise>
          </div>
        </AbsoluteFill>
      </Push>
    </Ground>
  );
};
