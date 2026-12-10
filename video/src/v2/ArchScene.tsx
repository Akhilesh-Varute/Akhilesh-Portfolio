import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Card, Icon, KeyTile } from '../parts';
import { C, MONO } from '../theme';
import { INOUT, POP, Words, tw, useT } from './kit';
import { CUTS, wordAt } from './timeline';

const NW = 300, NH = 132;
const Y = 470;
const N = { eb: 100, fn: 560, sts: 1020 };
const ACC_X = 1480, ACC_W = 400;
const accY = (i: number) => 290 + i * 180;

const NodeCard: React.FC<{ x: number; y: number; w?: number; t: number; at: number; glow?: number; children: React.ReactNode }> = ({ x, y, w = NW, t, at, glow = 0, children }) => (
  <Card style={{ position: 'absolute', left: x, top: y, width: w, height: NH, display: 'flex', alignItems: 'center', gap: 18, padding: '0 24px',
    opacity: tw(t, at, at + 0.2, 0, 1), scale: String(tw(t, at, at + 0.35, 0.8, 1, POP)),
    boxShadow: glow ? `0 0 0 ${3 * glow}px ${C.green}, 0 0 ${40 * glow}px rgba(18,161,80,0.45)` : undefined }}>{children}</Card>
);
const Title: React.FC<{ a: string; b: string }> = ({ a, b }) => (
  <div style={{ minWidth: 0 }}><div style={{ fontSize: 28, fontWeight: 650, whiteSpace: 'nowrap' }}>{a}</div><div style={{ fontFamily: MONO, fontSize: 19, color: C.muted, marginTop: 4 }}>{b}</div></div>
);

/** 6. The scheduled run: the pulse arrives from the last scene and the camera follows it across the system. */
export const ArchScene: React.FC = () => {
  const t = useT(CUTS.s6);
  const T0 = CUTS.s6, T1 = CUTS.s7;
  const role = wordAt(6, 2), acct = wordAt(6, 7), keys = wordAt(6, 12);
  // pulse segments: [start, end, path]
  const segs: [number, number, string][] = [
    [T0, T0 + 0.5, `M -40 ${Y + NH / 2} L ${N.eb} ${Y + NH / 2}`],
    [T0 + 0.55, T0 + 1.0, `M ${N.eb + NW} ${Y + NH / 2} L ${N.fn} ${Y + NH / 2}`],
    [role - 0.3, role + 0.1, `M ${N.fn + NW} ${Y + NH / 2} L ${N.sts} ${Y + NH / 2}`],
    ...[0, 1, 2].map((i) => [acct + 0.1 + i * 0.12, acct + 0.55 + i * 0.12, `M ${N.sts + NW} ${Y + NH / 2} C 1420 ${Y + NH / 2}, 1420 ${accY(i) + NH / 2}, ${ACC_X} ${accY(i) + NH / 2}`] as [number, number, string]),
    [acct + 0.9, acct + 1.3, `M ${N.fn + NW / 2} ${Y + NH} L ${N.fn + NW / 2} 760`],
  ];
  // camera: close on the left, trucks right with the pulse, then settles on the whole system
  const camX = tw(t, T0, acct + 0.4, 380, 0, INOUT);
  const camS = tw(t, T0, acct + 0.4, 1.3, 1, INOUT) - tw(t, T1 - 0.6, T1, 0, 0.12, INOUT);
  const out = tw(t, T1 - 0.35, T1, 0, 1, INOUT);
  return (
    <AbsoluteFill style={{ opacity: 1 - out, filter: `blur(${out * 10}px)` }}>
      <AbsoluteFill style={{ alignItems: 'center' }}>
        <div style={{ marginTop: 80 }}><Words t={t} line={6} size={52} emphasis={[2, 3, 4, 12, 13, 14]} style={{ maxWidth: 1600 }} /></div>
      </AbsoluteFill>
      <AbsoluteFill style={{ translate: `${camX}px 40px`, scale: String(camS) }}>
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
          {segs.map(([a, b, d], i) => {
            const draw = tw(t, a, b, 0, 1, INOUT);
            const p = tw(t, a, b, 0, 1, INOUT);
            return (
              <g key={i}>
                <path d={d} fill="none" stroke="rgba(13,20,17,0.2)" strokeWidth={3} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} />
                <path d={d} fill="none" stroke={C.green} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray="0.1 1.1"
                  strokeDashoffset={0.1 - p * 1.1} opacity={p > 0 && p < 1 ? 1 : 0} style={{ filter: 'drop-shadow(0 0 10px rgba(18,161,80,0.8))' }} />
              </g>
            );
          })}
        </svg>
        <NodeCard x={N.eb} y={Y} t={t} at={T0 + 0.35}><Icon name="aws-eventbridge" size={60} /><Title a="EventBridge" b="cron, 19:00 weekdays" /></NodeCard>
        <NodeCard x={N.fn} y={Y} t={t} at={T0 + 0.85}><Icon name="aws-lambda" size={60} /><Title a="Lambda" b="Python handler" /></NodeCard>
        <NodeCard x={N.sts} y={Y} t={t} at={role - 0.15} glow={tw(t, role, role + 0.3, 0, 1) - tw(t, role + 1.2, role + 1.6, 0, 1)}><KeyTile size={60} /><Title a="STS AssumeRole" b="per account" /></NodeCard>
        <NodeCard x={N.fn} y={760} t={t} at={acct + 1.2}><Icon name="aws-dynamodb" size={60} /><Title a="DynamoDB" b="audit log" /></NodeCard>
        {/* "no stored keys" */}
        <div style={{ position: 'absolute', left: N.sts + 20, top: Y - 86, display: 'flex', alignItems: 'center', gap: 10, padding: '10px 18px', borderRadius: 999,
          background: C.ink, color: '#fff', fontSize: 22, fontWeight: 600, opacity: tw(t, keys, keys + 0.2, 0, 1), scale: String(tw(t, keys, keys + 0.35, 0.7, 1, POP)) }}>
          <span style={{ textDecoration: 'line-through', opacity: 0.6 }}>access keys</span>0 stored
        </div>
        {[0, 1, 2].map((i) => {
          const at = acct - 0.1 + i * 0.1;
          const stopped = t >= acct + 0.55 + i * 0.12;
          return (
            <NodeCard key={i} x={ACC_X} y={accY(i)} w={ACC_W} t={t} at={at}>
              <Icon name="aws-ec2" size={60} />
              <div style={{ flex: 1 }}><Title a={`Account ${'ABC'[i]}`} b="2 instances" /></div>
              <div style={{ padding: '8px 16px', borderRadius: 999, fontSize: 21, fontWeight: 600, background: stopped ? C.mint : C.amberSoft, color: stopped ? C.greenDeep : '#A35A12',
                scale: String(stopped ? tw(t, acct + 0.55 + i * 0.12, acct + 0.8 + i * 0.12, 0.8, 1, POP) : 1) }}>{stopped ? 'stopped' : 'running'}</div>
            </NodeCard>
          );
        })}
        <div style={{ position: 'absolute', left: 920, top: 770, width: 460, display: 'grid', gap: 10 }}>
          {['dev-api-1', 'dev-db', 'qa-runner'].map((n, i) => {
            const a = acct + 1.4 + i * 0.18;
            return (
              <div key={n} style={{ display: 'flex', gap: 16, padding: '10px 18px', borderRadius: 12, background: '#fff', boxShadow: `0 0 0 1px ${C.line}`, fontFamily: MONO, fontSize: 20,
                opacity: tw(t, a, a + 0.2, 0, 1), translate: `${tw(t, a, a + 0.3, -24, 0)}px 0px` }}>
                <span style={{ color: C.faint }}>19:00:0{2 + i}</span><span style={{ color: C.greenDeep }}>stop</span><span>{n}</span><span style={{ marginLeft: 'auto', color: C.green }}>ok</span>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
