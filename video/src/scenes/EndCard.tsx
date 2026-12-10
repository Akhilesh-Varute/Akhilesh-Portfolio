import React from 'react';
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { BlurText, Ground, Mark, Rise } from '../parts';
import { C, MONO } from '../theme';

/** 8. The end card: the name, where the code is, who built it. */
export const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - 2, fps, config: { damping: 15, stiffness: 140 } });
  return (
    <Ground>
      <AbsoluteFill style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 34 }}>
          <div style={{ scale: String(s) }}><Mark size={132} /></div>
          <BlurText text="EcoScheduler" start={8} stagger={1.2} size={112} weight={650} />
        </div>
        <Rise at={30} style={{ marginTop: 36 }}>
          <div style={{ fontSize: 40, fontWeight: 500, color: C.muted, letterSpacing: '-0.02em' }}>Open source. Python on AWS Lambda, with a Next.js dashboard.</div>
        </Rise>
        <Rise at={42} style={{ marginTop: 46 }}>
          <div style={{ fontFamily: MONO, fontSize: 34, padding: '18px 30px', borderRadius: 18, background: '#fff', boxShadow: `0 0 0 1px ${C.line}` }}>github.com/Akhilesh-Varute/EcoScheduler</div>
        </Rise>
        <Rise at={56} style={{ position: 'absolute', bottom: 100 }}>
          <div style={{ fontSize: 28, color: C.faint }}>Built by Akhilesh Varute</div>
        </Rise>
      </AbsoluteFill>
    </Ground>
  );
};
