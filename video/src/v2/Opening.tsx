import React from 'react';
import { AbsoluteFill } from 'remotion';
import { BlurText, Card, Icon, Mark, PowerGlyph } from '../parts';
import { C, MONO } from '../theme';
import { INOUT, POP, Words, tw, useT } from './kit';
import { CUTS, DROP, VO_AT, voEnd, wordAt } from './timeline';

// the fleet: 5 × 3 example instances, the middle one is where the camera starts
const NAMES = ['web-01', 'dev-api-2', 'qa-runner', 'stage-db', 'ml-box', 'cron-3', 'dev-db', 'dev-api-1', 'worker-2', 'test-api', 'build-7', 'cache-1', 'sandbox', 'preview-4', 'docs-site'];
const COLS = 5, CW = 316, CH = 138, GAP = 24;
const W = COLS * CW + (COLS - 1) * GAP, H = 3 * CH + 2 * GAP;
const CENTER = 7; // row 1, col 2

/** the mark's resting place in the app window's header, where the next scene picks it up */
export const HEADER_MARK = { x: 290 + 40, y: 222 + 25, size: 46 };

const InstanceCard: React.FC<{ i: number; t: number; offAt: number; focus: number }> = ({ i, t, offAt, focus }) => {
  const off = t >= offAt;
  const hours = Math.floor(200 + i * 7 + tw(t, 0, DROP, 0, 22, (x) => x));
  const pulse = 0.55 + 0.45 * Math.sin(t * 7 + i);
  const blur = i === CENTER ? 0 : focus * 6; // depth of field while the camera is close on the middle card
  return (
    <Card style={{ position: 'absolute', left: (i % COLS) * (CW + GAP), top: Math.floor(i / COLS) * (CH + GAP), width: CW, height: CH,
      padding: '0 22px', display: 'flex', alignItems: 'center', gap: 16, filter: `blur(${blur}px) saturate(${off ? 0.2 : 1})`,
      opacity: off ? 0.55 : 1, scale: String(off ? tw(t, offAt, offAt + 0.25, 0.97, 1, POP) : 1) }}>
      <Icon name="aws-ec2" size={56} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontFamily: MONO, fontSize: 24, fontWeight: 500, whiteSpace: 'nowrap' }}>{NAMES[i]}</div>
        <div style={{ fontSize: 19, color: C.muted, marginTop: 4 }}>{off ? 'stopped' : `${hours} h running`}</div>
      </div>
      <div style={{ width: 16, height: 16, borderRadius: '50%', flex: 'none', background: off ? '#B9C2BD' : C.amber, opacity: off ? 1 : pulse,
        boxShadow: off ? 'none' : `0 0 ${10 + pulse * 10}px ${C.amber}` }} />
    </Card>
  );
};

export const Opening: React.FC = () => {
  const t = useT(CUTS.s1);
  // camera: close on the middle card, then a pull back to the whole fleet; a slow drift after
  const pull = tw(t, 2.1, 3.0, 0, 1, INOUT);
  const scale = 2.5 - 1.5 * pull + tw(t, 3.0, DROP, 0, 0.05, (x) => x);
  const tilt = 12 * pull;
  const focus = 1 - pull;
  // the power button arrives as the line ends, is pressed on the drop, then becomes the mark
  const btnIn = tw(t, 6.1, 6.55, 0, 1, POP);
  const press = tw(t, DROP - 0.05, DROP, 0, 1) - tw(t, DROP, DROP + 0.18, 0, 1);
  const ring = tw(t, DROP, DROP + 0.7, 0, 1);
  const fleetOut = tw(t, DROP + 0.55, DROP + 1.0, 0, 1, INOUT);
  const morph = tw(t, DROP + 0.6, DROP + 1.0, 0, 1, INOUT);
  const fly = tw(t, CUTS.s4 - 0.55, CUTS.s4, 0, 1, INOUT);
  const size = 168;
  const restX = 960 - 330, restY = 470;
  const markX = restX + (HEADER_MARK.x + HEADER_MARK.size / 2 - restX) * fly;
  const markY = restY + (HEADER_MARK.y + HEADER_MARK.size / 2 - restY) * fly;
  const markScale = 1 + (HEADER_MARK.size / size - 1) * fly;
  const btnX = 960 + (restX - 960) * tw(t, DROP + 0.75, DROP + 1.15, 0, 1, INOUT);
  const btnY = 540 + (restY - 540) * tw(t, DROP + 0.75, DROP + 1.15, 0, 1, INOUT);
  const cx = t < DROP + 0.75 ? 960 : t < CUTS.s4 - 0.55 ? btnX : markX;
  const cy = t < DROP + 0.75 ? 540 : t < CUTS.s4 - 0.55 ? btnY : markY;
  const nameOut = tw(t, CUTS.s4 - 0.6, CUTS.s4 - 0.3, 0, 1, INOUT);

  return (
    <AbsoluteFill>
      {/* the fleet */}
      <AbsoluteFill style={{ perspective: 2400, opacity: 1 - fleetOut, filter: `blur(${fleetOut * 14 + tw(t, 6.1, 6.6, 0, 3)}px)` }}>
        <div style={{ position: 'absolute', left: 960 - W / 2, top: 560 - H / 2, width: W, height: H,
          transform: `scale(${scale}) rotateX(${tilt}deg) rotateZ(${-1.5 * pull}deg)`, transformOrigin: `${W / 2}px ${H / 2}px` }}>
          {NAMES.map((_, i) => {
            const col = i % COLS, row = Math.floor(i / COLS);
            const d = Math.hypot(col - 2, row - 1);
            return <InstanceCard key={i} i={i} t={t} offAt={DROP + 0.08 + d * 0.07} focus={focus} />;
          })}
        </div>
      </AbsoluteFill>

      {/* line 1 under the close-up, line 2 once the fleet is in view */}
      <AbsoluteFill style={{ justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 150 }}>
        <Words t={t} line={1} size={84} until={2.35} />
      </AbsoluteFill>
      <AbsoluteFill style={{ justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 96 }}>
        <Words t={t} line={2} size={64} emphasis={[6, 7, 9, 10, 11, 12]} emphasisColor={C.amber} until={6.3} style={{ maxWidth: 1500 }} />
      </AbsoluteFill>
      <div style={{ position: 'absolute', left: 130, top: 96, opacity: tw(t, wordAt(2, 1) - 0.1, wordAt(2, 1) + 0.3, 0, 1) - tw(t, 6.1, 6.5, 0, 1),
        fontFamily: MONO, fontSize: 64, fontWeight: 500, letterSpacing: '-0.04em', filter: `blur(${tw(t, wordAt(2, 1) - 0.1, wordAt(2, 1) + 0.35, 10, 0)}px)` }}>2:00 AM</div>

      {/* the power button: lands, is pressed on the drop, then becomes the EcoScheduler mark */}
      {t >= 6.1 && (
        <div style={{ position: 'absolute', left: cx, top: cy, translate: '-50% -50%', scale: String(btnIn * (1 - press * 0.1) * markScale) }}>
          <div style={{ position: 'absolute', inset: -14, borderRadius: '50%', border: `4px solid ${C.green}`, opacity: (1 - ring) * (ring > 0 ? 1 : 0), scale: String(1 + ring * 1.4) }} />
          <div style={{ position: 'absolute', inset: -14, borderRadius: '50%', border: `2px solid ${C.green}`, opacity: (1 - tw(t, DROP + 0.12, DROP + 0.9, 0, 1)) * (t > DROP + 0.12 ? 0.7 : 0), scale: String(1 + tw(t, DROP + 0.12, DROP + 0.9, 0, 2.2)) }} />
          {morph < 1 ? (
            <div style={{ width: size, height: size, borderRadius: `${50 - 20 * morph}%`, display: 'grid', placeItems: 'center',
              background: `linear-gradient(160deg, ${C.green}, ${C.greenDeep})`, boxShadow: `0 20px ${40 + 30 * (1 - morph)}px -12px rgba(11,122,59,0.6)` }}>
              <PowerGlyph size={size * 0.5} />
            </div>
          ) : (
            <Mark size={size} />
          )}
        </div>
      )}

      {/* the name and line 3, beside the mark at rest */}
      {t >= DROP + 1.1 && (
        <div style={{ position: 'absolute', left: restX + 120, top: restY, translate: '0 -50%', opacity: 1 - nameOut, filter: `blur(${nameOut * 12}px)` }}>
          <BlurText text="EcoScheduler" start={Math.round((DROP + 1.1 - CUTS.s1) * 60)} stagger={1.6} size={132} weight={650} />
        </div>
      )}
      <AbsoluteFill style={{ justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 250, opacity: 1 - nameOut }}>
        {t >= VO_AT[3] + 0.3 && <Words t={t} line={3} skip={1} size={52} color={C.muted} weight={500} style={{ maxWidth: 1200 }} until={voEnd(3) + 0.6} />}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
