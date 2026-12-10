import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile } from 'remotion';
import { CameraMotionBlur } from '@remotion/motion-blur';
import { Ground } from '../parts';
import { Opening } from './Opening';
import { AppScene, APP_T } from './AppScene';
import { MathScene } from './MathScene';
import { ArchScene } from './ArchScene';
import { EndScene, RolesScene, SafetyScene } from './Closing';
import { CUTS, DROP, END, FPS, VO_AT, sec, voEnd, wordAt } from './timeline';

const scenes: [number, number, React.FC][] = [
  [CUTS.s1, CUTS.s4, Opening],
  [CUTS.s4, CUTS.s5, AppScene],
  [CUTS.s5, CUTS.s6, MathScene],
  [CUTS.s6, CUTS.s7, ArchScene],
  [CUTS.s7, CUTS.s8, SafetyScene],
  [CUTS.s8, CUTS.s9, RolesScene],
  [CUTS.s9, END, EndScene],
];

// every sound on the timeline: [seconds, file, volume]
const S = (f: string) => staticFile(`sfx/${f}.wav`);
const sfx: [number, string, number][] = [
  [0.2, S('maximize_003'), 0.35],
  [2.1, S('whoosh'), 0.35],
  [wordAt(2, 1), S('drop_002'), 0.3],
  [6.1, S('maximize_003'), 0.4],
  [DROP, S('click_004'), 0.75],
  [DROP + 0.1, S('minimize_003'), 0.45],
  [VO_AT[3], S('glass_001'), 0.35],
  [CUTS.s4 - 0.55, S('whoosh'), 0.3],
  [CUTS.s4, S('maximize_003'), 0.3],
  ...[0, 1, 2, 3, 4].map((i) => [APP_T.days + i * 0.11, S(i % 2 ? 'pluck_002' : 'pluck_001'), 0.4] as [number, string, number]),
  ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => [APP_T.hours + (i < 4 ? i : i + 3) * 0.06, S('tick_001'), 0.22] as [number, string, number]),
  [APP_T.rules, S('confirmation_001'), 0.4],
  [APP_T.save, S('click_002'), 0.6],
  [APP_T.save + 0.12, S('select_002'), 0.35],
  [CUTS.s5 - 0.5, S('whoosh'), 0.4],
  ...Array.from({ length: 9 }, (_, i) => [wordAt(5, 4) - 0.2 + i * 0.07, S('tick_002'), 0.16] as [number, string, number]),
  [wordAt(5, 5) + 0.25, S('glass_001'), 0.4],
  [CUTS.s6 - 0.45, S('whip'), 0.25],
  [CUTS.s6 + 0.35, S('drop_002'), 0.3],
  [CUTS.s6 + 0.85, S('drop_003'), 0.3],
  [wordAt(6, 2), S('scroll_002'), 0.25],
  ...[0, 1, 2].map((i) => [wordAt(6, 7) + 0.55 + i * 0.12, S('switch_002'), 0.35] as [number, string, number]),
  [wordAt(6, 12), S('drop_002'), 0.35],
  [wordAt(7, 5), S('toggle_002'), 0.5],
  ...[9, 11, 13].map((w) => [wordAt(7, w), S('select_002'), 0.3] as [number, string, number]),
  [CUTS.s8 - 0.45, S('whoosh'), 0.35],
  ...[3, 4, 6].map((w) => [wordAt(8, w), S('pluck_001'), 0.4] as [number, string, number]),
  [wordAt(8, 9), S('scroll_002'), 0.2],
  [CUTS.s9 + 0.1, S('glass_001'), 0.4],
  [wordAt(9, 4), S('confirmation_002'), 0.35],
];

// the music sits under the voice: down while a line is spoken, up between lines, a lift on the drop
const voWindows = Object.keys(VO_AT).map((k) => [VO_AT[+k] - 0.1, voEnd(+k) + 0.15]);
const musicVolume = (f: number) => {
  const t = f / FPS;
  const inVo = voWindows.some(([a, b]) => t > a - 0.2 && t < b + 0.2);
  const near = voWindows.reduce((m, [a, b]) => Math.max(m, interpolate(t, [a - 0.2, a, b, b + 0.25], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })), 0);
  const base = interpolate(t, [0, 1.2], [0, 0.85], { extrapolateRight: 'clamp' });
  return base * (inVo ? 1 - 0.68 * near : 1);
};

export const ExplainerV2: React.FC = () => (
  <AbsoluteFill>
    <Ground>
      <CameraMotionBlur shutterAngle={180} samples={6}>
        {scenes.map(([a, b, C], i) => (
          <Sequence key={i} from={sec(a)} durationInFrames={sec(b) - sec(a)} name={C.name}>
            <C />
          </Sequence>
        ))}
      </CameraMotionBlur>
    </Ground>
    <Audio src={staticFile('music/music-edit.wav')} volume={musicVolume} />
    {Object.keys(VO_AT).map((k) => (
      <Sequence key={`vo${k}`} from={sec(VO_AT[+k])} layout="none" name={`vo ${k}`}>
        <Audio src={staticFile(`vo/vo-${k}.wav`)} volume={1} />
      </Sequence>
    ))}
    {sfx.map(([at, src, v], i) => (
      <Sequence key={`sfx${i}`} from={sec(at)} durationInFrames={sec(2)} layout="none">
        <Audio src={src} volume={v} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
