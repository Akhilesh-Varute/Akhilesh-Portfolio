import React from 'react';
import { AbsoluteFill } from 'remotion';
import { BlurText, Ground, Push, Rise } from '../parts';
import { C } from '../theme';

/** 1. The hook: the problem in five words. */
export const Hook: React.FC = () => (
  <Ground>
    <Push to={1.05}>
      <AbsoluteFill style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
        <BlurText text="Your dev servers" start={6} size={132} />
        <BlurText text="never sleep." start={24} size={132} accent={{ from: 6, color: C.green }} />
        <Rise at={66} style={{ marginTop: 44 }}>
          <div style={{ fontSize: 46, fontWeight: 500, color: C.muted, letterSpacing: '-0.02em' }}>Nights. Weekends. Still on the bill.</div>
        </Rise>
      </AbsoluteFill>
    </Push>
  </Ground>
);
