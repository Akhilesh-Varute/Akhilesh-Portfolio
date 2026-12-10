import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { BlurText, Cursor, Ground, Mark } from '../parts';
import { C, EASE_IN_OUT, MONO, SHADOW, ip } from '../theme';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const chipX = (i: number) => 56 + i * 136;

const Field: React.FC<{ x: number; y: number; w: number; label: string; children: React.ReactNode; focus?: boolean }> = ({ x, y, w, label, children, focus }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w }}>
    <div style={{ fontSize: 22, fontWeight: 600, color: C.muted, marginBottom: 12 }}>{label}</div>
    <div style={{ height: 76, borderRadius: 16, border: `2px solid ${focus ? C.green : C.line}`, background: '#FBFCFB', display: 'flex', alignItems: 'center', gap: 14, padding: '0 22px',
      boxShadow: focus ? '0 0 0 6px rgba(18,161,80,0.12)' : 'none', fontSize: 30, fontWeight: 500 }}>{children}</div>
  </div>
);

/** Types text in, one character every two frames from `at`. */
const typed = (f: number, at: number, text: string) => text.slice(0, Math.max(0, Math.min(text.length, Math.floor((f - at) / 2) + 1)));

/** 4. The product: the schedule form, worked by a cursor, tilted in 3D and settling flat. */
export const Schedule: React.FC = () => {
  const f = useCurrentFrame();
  const daysOn = (i: number) => i < 5 && f >= 40 + i * 8;
  const start = typed(f, 84, '08:00');
  const stop = typed(f, 102, '19:00');
  const dry = f >= 122;
  const saved = f >= 148;
  const saveDown = ip(f, [143, 146], [0, 1]) - ip(f, [146, 152], [0, 1]);
  const rulesIn = ip(f, [110, 124], [0, 1]);
  return (
    <Ground>
      <AbsoluteFill style={{ alignItems: 'center' }}>
        <div style={{ marginTop: 74 }}><BlurText text="Pick the hours. Skip the cron." start={4} stagger={0.9} size={76} /></div>
      </AbsoluteFill>
      <AbsoluteFill style={{ perspective: 2600 }}>
        <div style={{
          position: 'absolute', left: 340, top: 222, width: 1240, height: 760,
          transform: `translateY(${ip(f, [0, 24], [90, 0])}px) rotateX(${ip(f, [0, 200], [17, 5], EASE_IN_OUT)}deg) rotateY(${ip(f, [0, 200], [-13, -3], EASE_IN_OUT)}deg) scale(${ip(f, [0, 200], [0.97, 1.02], EASE_IN_OUT)})`,
          opacity: ip(f, [0, 14], [0, 1]), background: C.card, borderRadius: 28, boxShadow: SHADOW, border: `1px solid ${C.line}`, overflow: 'hidden',
        }}>
          {/* header */}
          <div style={{ height: 96, borderBottom: `1px solid ${C.line}`, display: 'flex', alignItems: 'center', gap: 18, padding: '0 40px' }}>
            <Mark size={46} />
            <div style={{ fontSize: 30, fontWeight: 650 }}>New schedule</div>
            <div style={{ marginLeft: 'auto', fontSize: 22, color: C.faint, opacity: saved ? 0 : 1 }}>Schedules / Dev servers</div>
          </div>

          <Field x={56} y={132} w={520} label="Name">Dev servers</Field>
          <Field x={640} y={132} w={544} label="Instances">
            <span>6 instances</span>
            {['dev-api-1', 'dev-db', '+4'].map((t) => (
              <span key={t} style={{ fontFamily: MONO, fontSize: 20, padding: '6px 12px', borderRadius: 10, background: C.bg, color: C.muted }}>{t}</span>
            ))}
          </Field>

          {/* days */}
          <div style={{ position: 'absolute', left: 56, top: 282, fontSize: 22, fontWeight: 600, color: C.muted }}>Days</div>
          {DAYS.map((d, i) => {
            const on = daysOn(i);
            const pop = on ? ip(f, [40 + i * 8, 46 + i * 8], [0.9, 1]) : 1;
            return (
              <div key={d} style={{ position: 'absolute', left: chipX(i), top: 318, width: 120, height: 76, borderRadius: 18, display: 'grid', placeItems: 'center', fontSize: 28, fontWeight: 600,
                background: on ? C.green : '#FBFCFB', color: on ? '#fff' : C.muted, border: `2px solid ${on ? C.green : C.line}`, scale: String(pop) }}>{d}</div>
            );
          })}

          <Field x={56} y={440} w={300} label="Start" focus={f >= 82 && f < 98}><span style={{ fontFamily: MONO }}>{start || '--:--'}</span></Field>
          <Field x={380} y={440} w={300} label="Stop" focus={f >= 98 && f < 116}><span style={{ fontFamily: MONO }}>{stop || '--:--'}</span></Field>

          {/* the EventBridge rules the form writes */}
          <div style={{ position: 'absolute', left: 724, top: 440, width: 460, opacity: rulesIn, translate: `0px ${(1 - rulesIn) * 14}px` }}>
            <div style={{ fontSize: 22, fontWeight: 600, color: C.muted, marginBottom: 12 }}>EventBridge rules</div>
            <div style={{ borderRadius: 16, background: C.mint, padding: '14px 20px', fontFamily: MONO, fontSize: 21, lineHeight: 1.7, color: C.greenDeep }}>
              <div>start  cron(0 8 ? * MON-FRI *)</div>
              <div>stop   cron(0 19 ? * MON-FRI *)</div>
            </div>
          </div>

          {/* dry run */}
          <div style={{ position: 'absolute', left: 56, top: 618, display: 'flex', alignItems: 'center', gap: 22 }}>
            <div style={{ width: 92, height: 52, borderRadius: 999, background: dry ? C.green : '#D7DEDA', position: 'relative' }}>
              <div style={{ position: 'absolute', top: 6, left: 6, width: 40, height: 40, borderRadius: '50%', background: '#fff', translate: `${ip(f, [122, 130], [0, 40])}px 0px`, boxShadow: '0 2px 6px rgba(0,0,0,0.18)' }} />
            </div>
            <div>
              <div style={{ fontSize: 28, fontWeight: 600 }}>Dry run</div>
              <div style={{ fontSize: 22, color: C.muted, marginTop: 4 }}>See what would stop. Touch nothing.</div>
            </div>
          </div>

          <div style={{ position: 'absolute', left: 884, top: 612, width: 300, height: 76, borderRadius: 18, background: C.ink, color: '#fff', display: 'grid', placeItems: 'center',
            fontSize: 28, fontWeight: 600, scale: String(1 - saveDown * 0.05) }}>Save schedule</div>

          {/* saved toast */}
          <div style={{ position: 'absolute', right: 28, top: 18, translate: `0px ${ip(f, [148, 162], [-24, 0])}px`, opacity: ip(f, [148, 158], [0, 1]),
            display: saved ? 'flex' : 'none', alignItems: 'center', gap: 14, padding: '16px 26px', borderRadius: 16, background: C.ink, color: '#fff', fontSize: 24, fontWeight: 500, whiteSpace: 'nowrap' }}>
            <span style={{ width: 30, height: 30, borderRadius: '50%', background: C.green, display: 'grid', placeItems: 'center', fontSize: 18 }}>✓</span>
            Saved. EventBridge will stop them at 19:00, weekdays.
          </div>

          <Cursor showAt={22} keys={[
            { f: 22, x: 1120, y: 720 },
            { f: 40, x: 112, y: 352, click: true },
            { f: 74, x: 656, y: 352 },
            { f: 82, x: 200, y: 516, click: true },
            { f: 98, x: 520, y: 516, click: true },
            { f: 120, x: 96, y: 640, click: true },
            { f: 146, x: 1030, y: 646, click: true },
            { f: 200, x: 1080, y: 690 },
          ]} />
        </div>
      </AbsoluteFill>
    </Ground>
  );
};
