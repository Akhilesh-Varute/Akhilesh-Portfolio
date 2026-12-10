import React from 'react';
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { BlurText, Ground, Mark, Rise } from '../parts';
import { C, ip } from '../theme';

/** 3. The reveal: a power button lands, is pressed, and slides aside for the name. */
export const Reveal: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const land = spring({ frame: f - 2, fps, config: { damping: 14, stiffness: 140 } });
  const press = ip(f, [20, 24], [0, 1]) - ip(f, [24, 32], [0, 1]);
  const ring = ip(f, [24, 50], [0, 1]);
  const shift = ip(f, [30, 52], [0, 1]);
  return (
    <Ground>
      <AbsoluteFill style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 40 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 36 * shift }}>
          <div style={{ position: 'relative', scale: String(land * (1 - press * 0.08)) }}>
            <div style={{ position: 'absolute', inset: -10, borderRadius: 64, border: `3px solid ${C.green}`, opacity: 1 - ring, scale: String(1 + ring * 0.6) }} />
            <Mark size={168} />
          </div>
          <div style={{ width: shift * 880, overflow: 'hidden', whiteSpace: 'nowrap', paddingBottom: 12 }}>
            <BlurText text="EcoScheduler" start={36} stagger={1.4} size={132} weight={650} />
          </div>
        </div>
        <Rise at={56}>
          <div style={{ fontSize: 48, fontWeight: 500, color: C.muted, letterSpacing: '-0.02em' }}>Turns off idle EC2 on a schedule.</div>
        </Rise>
      </AbsoluteFill>
    </Ground>
  );
};
