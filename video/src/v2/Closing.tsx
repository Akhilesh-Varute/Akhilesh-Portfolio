import React from 'react';
import { AbsoluteFill } from 'remotion';
import { BlurText, Card, Mark } from '../parts';
import { C, MONO } from '../theme';
import { INOUT, POP, Plate, Words, ZOOM, tw, useT } from './kit';
import { CUTS, VO_AT, wordAt } from './timeline';

/** 7. Dry run and the audit log; the last "ok" becomes a check that fills the frame. */
export const SafetyScene: React.FC = () => {
  const t = useT(CUTS.s7);
  const T0 = CUTS.s7, T1 = CUTS.s8;
  const enter = tw(t, T0, T0 + 0.45, 0, 1, INOUT);
  const dry = wordAt(7, 5);
  const rows = [wordAt(7, 9), wordAt(7, 11), wordAt(7, 13)];
  const fill = tw(t, T1 - 0.45, T1, 0, 1, ZOOM);
  return (
    <AbsoluteFill style={{ opacity: enter, filter: `blur(${(1 - enter) * 10}px)`, scale: String(1.06 - 0.06 * enter) }}>
      <AbsoluteFill style={{ alignItems: 'center' }}>
        <div style={{ marginTop: 90 }}><Words t={t} line={7} size={56} emphasis={[5, 6, 13]} style={{ maxWidth: 1500 }} /></div>
      </AbsoluteFill>
      <AbsoluteFill style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 40, paddingTop: 110 }}>
        <Card style={{ width: 600, height: 400, padding: 44, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 26 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
            <div style={{ width: 110, height: 62, borderRadius: 999, background: t >= dry ? C.green : '#D7DEDA', position: 'relative' }}>
              <div style={{ position: 'absolute', top: 7, left: 7, width: 48, height: 48, borderRadius: '50%', background: '#fff', translate: `${tw(t, dry, dry + 0.22, 0, 48, POP)}px 0px`, boxShadow: '0 2px 6px rgba(0,0,0,0.2)' }} />
            </div>
            <div style={{ fontSize: 40, fontWeight: 650 }}>Dry run</div>
          </div>
          <div style={{ fontFamily: MONO, fontSize: 28, lineHeight: 1.7, color: C.muted, opacity: tw(t, dry + 0.3, dry + 0.6, 0, 1) }}>
            would stop <b style={{ color: C.ink }}>6</b> instances<br />touched <b style={{ color: C.green }}>0</b>
          </div>
        </Card>
        <Card style={{ width: 640, height: 400, padding: 36, display: 'grid', alignContent: 'center', gap: 14 }}>
          <div style={{ fontSize: 26, fontWeight: 650, marginBottom: 6 }}>Audit log</div>
          {[['19:00:02', 'stop', 'dev-api-1'], ['08:00:01', 'start', 'dev-api-1'], ['19:00:03', 'stop', 'dev-db']].map((r, i) => {
            const a = rows[i];
            const last = i === 2;
            return (
              <div key={i} style={{ display: 'flex', gap: 18, alignItems: 'center', fontFamily: MONO, fontSize: 24, padding: '14px 18px', borderRadius: 12, background: C.bg,
                opacity: tw(t, a, a + 0.2, 0, 1), translate: `0px ${tw(t, a, a + 0.35, 24, 0)}px` }}>
                <span style={{ color: C.faint }}>{r[0]}</span><span style={{ color: C.greenDeep }}>{r[1]}</span><span>{r[2]}</span>
                <span style={{ marginLeft: 'auto', width: 34, height: 34, borderRadius: '50%', background: C.green, color: '#fff', display: 'grid', placeItems: 'center', fontSize: 18,
                  scale: String(last ? 1 + fill * 90 : 1), zIndex: last ? 5 : 0 }}>✓</span>
              </div>
            );
          })}
        </Card>
      </AbsoluteFill>
      <Plate color={C.green} opacity={tw(t, T1 - 0.1, T1, 0, 1)} />
    </AbsoluteFill>
  );
};

const ROLES = [
  { name: 'Admin', line: 'Every account and schedule', word: 3, dot: C.ink },
  { name: 'Developer', line: 'Only what they own', word: 4, dot: C.green },
  { name: 'Finance', line: 'Only what they connected', word: 6, dot: C.amber },
];

/** 8. Roles: each card lights as it is named, then their lanes draw in. */
export const RolesScene: React.FC = () => {
  const t = useT(CUTS.s8);
  const T0 = CUTS.s8, T1 = CUTS.s9;
  const lane = wordAt(8, 9);
  const out = tw(t, T1 - 0.35, T1, 0, 1, INOUT);
  return (
    <AbsoluteFill style={{ opacity: 1 - out, filter: `blur(${out * 12}px)` }}>
      <AbsoluteFill style={{ alignItems: 'center' }}>
        <div style={{ marginTop: 100 }}><Words t={t} line={8} size={58} emphasis={[3, 4, 6, 9, 10]} style={{ maxWidth: 1500 }} /></div>
      </AbsoluteFill>
      <AbsoluteFill style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 36, paddingTop: 120 }}>
        {ROLES.map((r) => {
          const a = wordAt(8, r.word) - 0.05;
          const lit = tw(t, a, a + 0.3, 0, 1);
          return (
            <div key={r.name} style={{ display: 'grid', justifyItems: 'center', gap: 0 }}>
              <Card style={{ width: 440, padding: '38px 40px', opacity: 0.35 + 0.65 * lit, scale: String(0.94 + 0.06 * tw(t, a, a + 0.35, 0, 1, POP)),
                boxShadow: lit > 0.5 ? `0 0 0 3px ${r.dot}33, 0 30px 70px -24px rgba(13,20,17,0.3)` : undefined }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 40, fontWeight: 650 }}>
                  <span style={{ width: 18, height: 18, borderRadius: '50%', background: r.dot }} />{r.name}
                </div>
                <div style={{ fontSize: 26, color: C.muted, marginTop: 12 }}>{r.line}</div>
              </Card>
              <div style={{ width: 4, height: 200, borderRadius: 4, background: r.dot, transformOrigin: 'top', scale: `1 ${tw(t, lane, lane + 0.5, 0, 1, INOUT)}`, opacity: 0.5 }} />
            </div>
          );
        })}
      </AbsoluteFill>
      <Plate color={C.green} opacity={1 - tw(t, T0, T0 + 0.3, 0, 1)} />
    </AbsoluteFill>
  );
};

/** 9. The end card, on the music's outro. */
export const EndScene: React.FC = () => {
  const t = useT(CUTS.s9);
  const T0 = CUTS.s9;
  const mark = tw(t, T0 + 0.1, T0 + 0.55, 0, 1, POP);
  const git = wordAt(9, 4);
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 34 }}>
        <div style={{ scale: String(mark) }}><Mark size={140} /></div>
        <BlurText text="EcoScheduler" start={Math.round((VO_AT[9] - T0 - 0.1) * 60)} stagger={1.6} size={118} weight={650} />
      </div>
      <div style={{ marginTop: 36, fontSize: 40, fontWeight: 500, color: C.muted, opacity: tw(t, wordAt(9, 1), wordAt(9, 1) + 0.3, 0, 1) }}>
        Open source. Python on AWS Lambda, with a Next.js dashboard.
      </div>
      <div style={{ marginTop: 44, fontFamily: MONO, fontSize: 34, padding: '18px 30px', borderRadius: 18, background: '#fff', boxShadow: `0 0 0 1px ${C.line}`,
        opacity: tw(t, git - 0.05, git + 0.25, 0, 1), translate: `0px ${tw(t, git - 0.05, git + 0.4, 20, 0)}px` }}>github.com/Akhilesh-Varute/EcoScheduler</div>
      <div style={{ position: 'absolute', bottom: 96, fontSize: 28, color: C.faint, opacity: tw(t, git + 0.6, git + 1, 0, 1) }}>Built by Akhilesh Varute</div>
    </AbsoluteFill>
  );
};
