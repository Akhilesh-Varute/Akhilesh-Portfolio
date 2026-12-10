import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Mark } from '../parts';
import { C, MONO, SHADOW } from '../theme';
import { HEADER_MARK } from './Opening';
import { INOUT, OUT, POP, Plate, Words, ZOOM, tw, useT } from './kit';
import { CUTS, wordAt } from './timeline';

const WIN = { x: 290, y: 222, w: 1340, h: 712 };
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const chipX = (i: number) => 56 + i * 140;
const CHIP = { y: 330, w: 124, h: 80 };
// the Fri chip's centre on screen, where the camera dives in at the end
const LIFT = 80; // the form sits this far up under the header
const FRI = { x: WIN.x + chipX(4) + CHIP.w / 2, y: WIN.y + 96 - LIFT + CHIP.y + CHIP.h / 2 };

/** the times the scene's actions land on, from the words that name them */
export const APP_T = {
  days: wordAt(4, 2),
  hours: wordAt(4, 5),
  rules: wordAt(4, 10),
  save: wordAt(4, 13),
};

const typed = (t: number, at: number, text: string) => text.slice(0, Math.max(0, Math.min(text.length, Math.floor((t - at) / 0.06) + 1)));

const Field: React.FC<{ x: number; y: number; w: number; label: string; children: React.ReactNode; focus?: boolean }> = ({ x, y, w, label, children, focus }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w }}>
    <div style={{ fontSize: 22, fontWeight: 600, color: C.muted, marginBottom: 12 }}>{label}</div>
    <div style={{ height: 78, borderRadius: 16, border: `2px solid ${focus ? C.green : C.line}`, background: '#FBFCFB', display: 'flex', alignItems: 'center', gap: 14, padding: '0 22px',
      boxShadow: focus ? '0 0 0 6px rgba(18,161,80,0.12)' : 'none', fontSize: 30, fontWeight: 500 }}>{children}</div>
  </div>
);

export const AppScene: React.FC = () => {
  const t = useT(CUTS.s4);
  const T0 = CUTS.s4, T1 = CUTS.s5;
  const open = tw(t, T0, T0 + 0.55, 0, 1, INOUT);
  const content = tw(t, T0 + 0.3, T0 + 0.7, 0, 1);
  // the window grows out of the mark in its header
  const clip = `inset(${(1 - open) * 22}px ${(1 - open) * (WIN.w - 110)}px ${(1 - open) * (WIN.h - 96)}px ${(1 - open) * 22}px round ${28 + (1 - open) * 10}px)`;
  const rx = tw(t, T0, T1 - 0.5, 14, 4, INOUT), ry = tw(t, T0, T1 - 0.5, -12, -3, INOUT);
  const dayOn = (i: number) => i < 5 && t >= APP_T.days + i * 0.11;
  const start = t >= APP_T.hours - 0.05 ? typed(t, APP_T.hours, '08:00') : '';
  const stop = t >= APP_T.hours + 0.4 ? typed(t, APP_T.hours + 0.4, '19:00') : '';
  const rules = tw(t, APP_T.rules - 0.1, APP_T.rules + 0.35, 0, 1);
  const saved = t >= APP_T.save + 0.1;
  const saveDown = tw(t, APP_T.save - 0.06, APP_T.save, 0, 1) - tw(t, APP_T.save, APP_T.save + 0.14, 0, 1);
  // the dive into Fri at the end of the scene
  const dive = tw(t, T1 - 0.5, T1, 0, 1, ZOOM);
  const diveScale = 1 + dive * 36;

  // the cursor, in window coordinates, and when it presses
  const keys: { t: number; x: number; y: number; click?: boolean }[] = [
    { t: T0 + 0.6, x: 1180, y: 700 },
    { t: APP_T.days, x: chipX(0) + 58, y: CHIP.y + 36, click: true },
    { t: APP_T.days + 0.44, x: chipX(4) + 58, y: CHIP.y + 36 },
    { t: APP_T.hours - 0.05, x: 200, y: 545, click: true },
    { t: APP_T.hours + 0.4, x: 520, y: 545, click: true },
    { t: APP_T.save - 0.02, x: 1060, y: 690, click: true },
    { t: T1, x: 1100, y: 720 },
  ];
  let cx = keys[0].x, cy = keys[0].y;
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (t >= a.t && t <= b.t) { cx = tw(t, a.t, b.t, a.x, b.x, INOUT); cy = tw(t, a.t, b.t, a.y, b.y, INOUT); }
    else if (t > b.t) { cx = b.x; cy = b.y; }
  }
  const press = keys.filter((k) => k.click).reduce((m, k) => Math.max(m, tw(t, k.t - 0.05, k.t, 0, 1) - tw(t, k.t, k.t + 0.12, 0, 1)), 0);

  return (
    <AbsoluteFill style={{ transformOrigin: `${FRI.x}px ${FRI.y}px`, scale: String(diveScale) }}>
      <AbsoluteFill style={{ alignItems: 'center', opacity: 1 - dive }}>
        <div style={{ marginTop: 70 }}>
          <Words t={t} line={4} size={58} emphasis={[2, 5, 10, 11, 12]} style={{ maxWidth: 1500 }} />
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ perspective: 2600 }}>
        <div style={{ position: 'absolute', left: WIN.x, top: WIN.y, width: WIN.w, height: WIN.h, transformOrigin: `${FRI.x - WIN.x}px ${FRI.y - WIN.y}px`,
          transform: `rotateX(${rx * (1 - dive)}deg) rotateY(${ry * (1 - dive)}deg)`, clipPath: clip,
          background: C.card, borderRadius: 28, boxShadow: SHADOW, border: `1px solid ${C.line}`, overflow: 'hidden' }}>
          <div style={{ height: 96, borderBottom: `1px solid ${C.line}`, display: 'flex', alignItems: 'center', gap: 18, padding: '0 40px' }}>
            <Mark size={HEADER_MARK.size} />
            <div style={{ fontSize: 30, fontWeight: 650, opacity: content }}>New schedule</div>
            <div style={{ marginLeft: 'auto', fontSize: 22, color: C.faint, opacity: saved ? 0 : content }}>Schedules / Dev servers</div>
          </div>
          <div style={{ opacity: content, translate: `0px ${(1 - content) * 16 - LIFT}px` }}>
            <Field x={56} y={134} w={560} label="Name">Dev servers</Field>
            <Field x={680} y={134} w={604} label="Instances">
              <span>6 instances</span>
              {['dev-api-1', 'dev-db', '+4'].map((x) => (
                <span key={x} style={{ fontFamily: MONO, fontSize: 20, padding: '6px 12px', borderRadius: 10, background: C.bg, color: C.muted }}>{x}</span>
              ))}
            </Field>
            <div style={{ position: 'absolute', left: 56, top: 292, fontSize: 22, fontWeight: 600, color: C.muted }}>Days</div>
            {DAYS.map((d, i) => {
              const on = dayOn(i);
              const at = APP_T.days + i * 0.11;
              return (
                <div key={d} style={{ position: 'absolute', left: chipX(i), top: CHIP.y, width: CHIP.w, height: CHIP.h, borderRadius: 18, display: 'grid', placeItems: 'center',
                  fontSize: 28, fontWeight: 600, background: on ? C.green : '#FBFCFB', color: on ? '#fff' : C.muted, border: `2px solid ${on ? C.green : C.line}`,
                  scale: String(on ? tw(t, at, at + 0.25, 0.86, 1, POP) : 1) }}>{d}</div>
              );
            })}
            <Field x={56} y={458} w={300} label="Start" focus={t >= APP_T.hours - 0.05 && t < APP_T.hours + 0.4}><span style={{ fontFamily: MONO }}>{start || '--:--'}</span></Field>
            <Field x={380} y={458} w={300} label="Stop" focus={t >= APP_T.hours + 0.4 && t < APP_T.rules}><span style={{ fontFamily: MONO }}>{stop || '--:--'}</span></Field>
            <div style={{ position: 'absolute', left: 724, top: 458, width: 560, opacity: rules, translate: `0px ${(1 - rules) * 14}px` }}>
              <div style={{ fontSize: 22, fontWeight: 600, color: C.muted, marginBottom: 12 }}>EventBridge rules</div>
              <div style={{ borderRadius: 16, background: C.mint, padding: '14px 22px', fontFamily: MONO, fontSize: 22, lineHeight: 1.75, color: C.greenDeep }}>
                <div style={{ opacity: tw(t, APP_T.rules, APP_T.rules + 0.25, 0, 1) }}>start  cron(0 8 ? * MON-FRI *)</div>
                <div style={{ opacity: tw(t, APP_T.rules + 0.2, APP_T.rules + 0.45, 0, 1) }}>stop   cron(0 19 ? * MON-FRI *)</div>
              </div>
            </div>
            <div style={{ position: 'absolute', left: 990, top: 650, width: 294, height: 78, borderRadius: 18, background: C.ink, color: '#fff', display: 'grid', placeItems: 'center',
              fontSize: 28, fontWeight: 600, scale: String(1 - saveDown * 0.05) }}>Save schedule</div>
            <div style={{ position: 'absolute', left: 56, top: 660, fontSize: 22, color: C.muted, maxWidth: 820 }}>Runs on a cron, in every connected account. No raw cron needed.</div>
            {/* saved, in the header */}
            <div style={{ position: 'absolute', right: 28, top: -78, display: saved ? 'flex' : 'none', alignItems: 'center', gap: 12, padding: '12px 20px', borderRadius: 14,
              background: C.ink, color: '#fff', fontSize: 22, fontWeight: 500, opacity: tw(t, APP_T.save + 0.1, APP_T.save + 0.3, 0, 1), translate: `0px ${tw(t, APP_T.save + 0.1, APP_T.save + 0.35, -16, 0, OUT)}px` }}>
              <span style={{ width: 26, height: 26, borderRadius: '50%', background: C.green, display: 'grid', placeItems: 'center', fontSize: 16 }}>✓</span>Schedule saved
            </div>
            {/* the cursor */}
            <div style={{ position: 'absolute', left: cx, top: cy, opacity: tw(t, T0 + 0.55, T0 + 0.75, 0, 1) * (1 - dive), scale: String(1 - press * 0.14), transformOrigin: '4px 4px',
              filter: 'drop-shadow(0 6px 10px rgba(13,20,17,0.28))' }}>
              <svg width="40" height="40" viewBox="0 0 24 24"><path d="M4 2.5 19.5 12l-6.8 1.6L9.4 20z" fill={C.ink} stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" /></svg>
            </div>
          </div>
        </div>
      </AbsoluteFill>
      <Plate color={C.green} opacity={tw(t, T1 - 0.12, T1, 0, 1)} />
    </AbsoluteFill>
  );
};
