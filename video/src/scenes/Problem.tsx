import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Card, Ground, Icon, Push, Rise } from '../parts';
import { C, MONO, ip } from '../theme';

// illustrative instance names, as in any EC2 console
const instances = ['dev-api-1', 'staging-web', 'qa-runner', 'dev-db', 'sandbox-ml', 'test-worker'];

/** 2. The problem: every dev instance still running at 2 AM, its hours ticking up. */
export const Problem: React.FC = () => {
  const f = useCurrentFrame();
  const hours = Math.floor(ip(f, [10, 115], [212, 238]));
  return (
    <Ground>
      <Push from={1} to={1.04}>
        <AbsoluteFill style={{ padding: '120px 150px 90px', display: 'flex', flexDirection: 'column', gap: 70 }}>
          <Rise at={2}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 26 }}>
              <div style={{ fontFamily: MONO, fontSize: 96, fontWeight: 500, letterSpacing: '-0.04em' }}>2:00 AM</div>
              <div style={{ fontSize: 44, fontWeight: 500, color: C.muted, letterSpacing: '-0.02em' }}>Nobody is working. Everything is running.</div>
            </div>
          </Rise>
          <div style={{ perspective: 2200, flex: 1, display: 'flex', alignItems: 'center' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 30, width: '100%', transform: `rotateX(${ip(f, [0, 120], [24, 16])}deg) rotateZ(-1.5deg)`, transformOrigin: '50% 0%' }}>
              {instances.map((name, i) => {
                const at = 12 + i * 5;
                const pulse = 0.55 + 0.45 * Math.sin((f + i * 7) / 6);
                return (
                  <Rise key={name} at={at} dist={40}>
                    <Card style={{ padding: '44px 28px', display: 'flex', alignItems: 'center', gap: 20 }}>
                      <Icon name="aws-ec2" size={66} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontFamily: MONO, fontSize: 29, fontWeight: 500, whiteSpace: 'nowrap' }}>{name}</div>
                        <div style={{ fontSize: 24, color: C.muted, marginTop: 6 }}>{hours + i * 3} h running</div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 14px', borderRadius: 999, flex: 'none', background: C.amberSoft, color: '#A35A12', fontSize: 21, fontWeight: 600 }}>
                        <span style={{ width: 12, height: 12, borderRadius: '50%', background: C.amber, opacity: pulse }} />
                        running
                      </div>
                    </Card>
                  </Rise>
                );
              })}
            </div>
          </div>
        </AbsoluteFill>
      </Push>
    </Ground>
  );
};
