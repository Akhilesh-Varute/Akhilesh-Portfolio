import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { BlurText, Card, Ground, Label, Push, Rise } from '../parts';
import { C, MONO, ip } from '../theme';

const Box: React.FC<{ at: number; title: string; line: string; children: React.ReactNode }> = ({ at, title, line, children }) => (
  <Rise at={at} dist={50} style={{ flex: 1 }}>
    <Card style={{ height: 520, padding: 40, display: 'flex', flexDirection: 'column' }}>
      <div style={{ flex: 1, borderRadius: 18, background: C.bg, padding: 26, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 14 }}>{children}</div>
      <div style={{ fontSize: 36, fontWeight: 650, letterSpacing: '-0.02em', marginTop: 30 }}>{title}</div>
      <div style={{ fontSize: 24, color: C.muted, marginTop: 8, lineHeight: 1.4 }}>{line}</div>
    </Card>
  </Rise>
);

/** 7. Safe by default: dry runs, the audit trail, and roles. */
export const Safety: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Ground>
      <Push from={1} to={1.03}>
        <AbsoluteFill style={{ padding: '96px 130px', display: 'flex', flexDirection: 'column', gap: 60 }}>
          <div>
            <Label>Safe by default</Label>
            <div style={{ marginTop: 14 }}><BlurText text="Nothing stops by surprise." start={4} stagger={0.9} size={72} /></div>
          </div>
          <div style={{ display: 'flex', gap: 36 }}>
            <Box at={16} title="Dry run first" line="Test a schedule without touching a single instance.">
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 24, fontWeight: 600 }}>
                <span style={{ width: 70, height: 40, borderRadius: 999, background: C.green, position: 'relative', display: 'inline-block' }}>
                  <i style={{ position: 'absolute', right: 5, top: 5, width: 30, height: 30, borderRadius: '50%', background: '#fff' }} />
                </span>
                Dry run
              </div>
              <div style={{ fontFamily: MONO, fontSize: 21, color: C.muted, lineHeight: 1.6, opacity: ip(f, [40, 52], [0, 1]) }}>would stop 6 instances<br />0 touched</div>
            </Box>
            <Box at={24} title="Every action logged" line="Who, what, when and the result, for scheduled and manual runs.">
              {[['19:00', 'stop', 'dev-api-1'], ['19:00', 'stop', 'dev-db'], ['08:00', 'start', 'dev-api-1']].map((r, i) => (
                <div key={i} style={{ display: 'flex', gap: 14, fontFamily: MONO, fontSize: 20, padding: '10px 14px', borderRadius: 10, background: '#fff',
                  opacity: ip(f, [44 + i * 6, 54 + i * 6], [0, 1]) }}>
                  <span style={{ color: C.faint }}>{r[0]}</span><span style={{ color: C.greenDeep }}>{r[1]}</span><span>{r[2]}</span>
                </div>
              ))}
            </Box>
            <Box at={32} title="Roles that fit" line="Admin, developer and finance. Developers only see what they own.">
              {['Admin', 'Developer', 'Finance'].map((r, i) => (
                <div key={r} style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 24, fontWeight: 600, padding: '10px 16px', borderRadius: 12, background: '#fff',
                  opacity: ip(f, [50 + i * 6, 60 + i * 6], [0, 1]) }}>
                  <span style={{ width: 14, height: 14, borderRadius: '50%', background: [C.ink, C.green, C.amber][i] }} />{r}
                </div>
              ))}
            </Box>
          </div>
        </AbsoluteFill>
      </Push>
    </Ground>
  );
};
