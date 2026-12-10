import React from 'react';
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { BlurText, Card, Ground, Icon, KeyTile, Label } from '../parts';
import { C, MONO, ip } from '../theme';

type Node = { id: string; x: number; y: number; w: number; title: string; sub: string; icon: React.ReactNode; at: number };

const W = 300, H = 132;
const nodes: Node[] = [
  { id: 'eb', x: 130, y: 470, w: W, title: 'EventBridge', sub: 'cron, weekdays 19:00', icon: <Icon name="aws-eventbridge" size={60} />, at: 10 },
  { id: 'fn', x: 560, y: 470, w: W, title: 'Lambda', sub: 'Python handler', icon: <Icon name="aws-lambda" size={60} />, at: 22 },
  { id: 'sts', x: 990, y: 470, w: W, title: 'STS AssumeRole', sub: 'no stored keys', icon: <KeyTile size={60} />, at: 34 },
  { id: 'db', x: 560, y: 760, w: W, title: 'DynamoDB', sub: 'audit log', icon: <Icon name="aws-dynamodb" size={60} />, at: 46 },
];
const accounts = ['Account A', 'Account B', 'Account C'];
const accY = (i: number) => 290 + i * 180;
const ACC_X = 1380, ACC_W = 410;

// the edges, as [from, to] points; drawn on in order, then a pulse rides them
const edges = [
  { d: `M ${130 + W} ${470 + H / 2} L 560 ${470 + H / 2}`, at: 30, pulse: 80 },
  { d: `M ${560 + W} ${470 + H / 2} L 990 ${470 + H / 2}`, at: 42, pulse: 96 },
  ...accounts.map((_, i) => ({ d: `M ${990 + W} ${470 + H / 2} C 1330 ${470 + H / 2}, 1330 ${accY(i) + H / 2}, ${ACC_X} ${accY(i) + H / 2}`, at: 54 + i * 4, pulse: 112 + i * 4 })),
  { d: `M ${560 + W / 2} ${470 + H} L ${560 + W / 2} 760`, at: 58, pulse: 150 },
];

const NodeCard: React.FC<{ n: Node }> = ({ n }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - n.at, fps, config: { damping: 16, stiffness: 150 } });
  return (
    <Card style={{ position: 'absolute', left: n.x, top: n.y, width: n.w, height: H, display: 'flex', alignItems: 'center', gap: 18, padding: '0 24px',
      opacity: Math.min(1, s * 1.4), scale: String(0.85 + 0.15 * s) }}>
      {n.icon}
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 28, fontWeight: 650 }}>{n.title}</div>
        <div style={{ fontFamily: MONO, fontSize: 19, color: C.muted, marginTop: 4 }}>{n.sub}</div>
      </div>
    </Card>
  );
};

const logRows = [
  { t: '19:00:02', a: 'stop', i: 'dev-api-1', at: 158 },
  { t: '19:00:02', a: 'stop', i: 'dev-db', at: 166 },
  { t: '19:00:03', a: 'stop', i: 'qa-runner', at: 174 },
];

/** 6. How it works: the scheduled run, from the cron rule to stopped instances and the audit log. */
export const HowItWorks: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <Ground>
      <AbsoluteFill style={{ padding: '96px 130px' }}>
        <Label>How it works</Label>
        <div style={{ marginTop: 14 }}><BlurText text="No stored keys. One role per account." start={4} stagger={0.8} size={72} /></div>
      </AbsoluteFill>

      {/* the diagram, a little larger than drawn, to fill the frame under the title */}
      <AbsoluteFill style={{ scale: '1.06', translate: '0px 40px' }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {edges.map((e, i) => {
          const draw = ip(f, [e.at, e.at + 18], [0, 1]);
          const p = ip(f, [e.pulse, e.pulse + 16], [0, 1]);
          return (
            <g key={i}>
              <path id={`e${i}`} d={e.d} fill="none" stroke="rgba(13,20,17,0.22)" strokeWidth={3} strokeDasharray="1" pathLength={1} strokeDashoffset={1 - draw} />
              <path d={e.d} fill="none" stroke={C.green} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray="0.12 1"
                strokeDashoffset={-p * 1.12 + 0.12} opacity={p > 0 && p < 1 ? 1 : 0} style={{ filter: 'drop-shadow(0 0 8px rgba(18,161,80,0.7))' }} />
            </g>
          );
        })}
      </svg>

      {nodes.map((n) => <NodeCard key={n.id} n={n} />)}

      {accounts.map((name, i) => {
        const s = spring({ frame: f - (58 + i * 5), fps, config: { damping: 16, stiffness: 150 } });
        const stopped = f >= 128 + i * 4;
        return (
          <Card key={name} style={{ position: 'absolute', left: ACC_X, top: accY(i), width: ACC_W, height: H, display: 'flex', alignItems: 'center', gap: 18, padding: '0 24px',
            opacity: Math.min(1, s * 1.4), scale: String(0.85 + 0.15 * s) }}>
            <Icon name="aws-ec2" size={60} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 26, fontWeight: 650, whiteSpace: 'nowrap' }}>{name}</div>
              <div style={{ fontFamily: MONO, fontSize: 19, color: C.muted, marginTop: 4 }}>2 instances</div>
            </div>
            <div style={{ padding: '8px 16px', borderRadius: 999, fontSize: 21, fontWeight: 600, background: stopped ? C.mint : C.amberSoft, color: stopped ? C.greenDeep : '#A35A12',
              scale: String(stopped ? ip(f, [128 + i * 4, 136 + i * 4], [0.85, 1]) : 1) }}>{stopped ? 'stopped' : 'running'}</div>
          </Card>
        );
      })}

      {/* audit rows landing under DynamoDB */}
      <div style={{ position: 'absolute', left: 900, top: 760, width: 470, display: 'grid', gap: 10 }}>
        {logRows.map((r) => (
          <div key={r.i} style={{ display: 'flex', gap: 16, alignItems: 'center', padding: '10px 18px', borderRadius: 12, background: '#fff', boxShadow: `0 0 0 1px ${C.line}`,
            fontFamily: MONO, fontSize: 20, opacity: ip(f, [r.at, r.at + 10], [0, 1]), translate: `${ip(f, [r.at, r.at + 14], [-24, 0])}px 0px` }}>
            <span style={{ color: C.faint }}>{r.t}</span><span style={{ color: C.greenDeep, fontWeight: 500 }}>{r.a}</span><span>{r.i}</span><span style={{ marginLeft: 'auto', color: C.green }}>ok</span>
          </div>
        ))}
      </div>
      </AbsoluteFill>
    </Ground>
  );
};
