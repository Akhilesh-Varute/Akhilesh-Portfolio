import React from 'react';
import { AbsoluteFill, Audio, Sequence } from 'remotion';
import { TransitionSeries, linearTiming } from '@remotion/transitions';
import { ding, mouseClick, uiSwitch, whoosh } from '@remotion/sfx';
import { blurZoom } from './blurZoom';
import { C } from './theme';
import { Hook } from './scenes/Hook';
import { Problem } from './scenes/Problem';
import { Reveal } from './scenes/Reveal';
import { Schedule } from './scenes/Schedule';
import { TheMath } from './scenes/TheMath';
import { HowItWorks } from './scenes/HowItWorks';
import { Safety } from './scenes/Safety';
import { EndCard } from './scenes/EndCard';

export const SCENES = [
  { id: 'Hook', component: Hook, frames: 120 },
  { id: 'Problem', component: Problem, frames: 120 },
  { id: 'Reveal', component: Reveal, frames: 90 },
  { id: 'Schedule', component: Schedule, frames: 210 },
  { id: 'TheMath', component: TheMath, frames: 135 },
  { id: 'HowItWorks', component: HowItWorks, frames: 240 },
  { id: 'Safety', component: Safety, frames: 135 },
  { id: 'EndCard', component: EndCard, frames: 120 },
] as const;

const T = 12; // transition length in frames
export const TOTAL = SCENES.reduce((s, x) => s + x.frames, 0) - T * (SCENES.length - 1);

/** where each scene starts on the main timeline, for the sound cues */
const startOf = (id: (typeof SCENES)[number]['id']) => {
  let at = 0;
  for (const s of SCENES) {
    if (s.id === id) return at;
    at += s.frames - T;
  }
  return at;
};

const Sfx: React.FC<{ at: number; src: string; volume?: number }> = ({ at, src, volume = 0.4 }) => (
  <Sequence from={at} durationInFrames={45} layout="none"><Audio src={src} volume={volume} /></Sequence>
);

export const Explainer: React.FC = () => (
  <>
    {/* the light ground behind every scene, so a crossfade never dips toward black */}
    <AbsoluteFill style={{ backgroundColor: C.bg }} />
    <TransitionSeries>
      {SCENES.map((s, i) => (
        <React.Fragment key={s.id}>
          {i > 0 && <TransitionSeries.Transition presentation={blurZoom()} timing={linearTiming({ durationInFrames: T })} />}
          <TransitionSeries.Sequence name={s.id} durationInFrames={s.frames}>
            <s.component />
          </TransitionSeries.Sequence>
        </React.Fragment>
      ))}
    </TransitionSeries>

    {/* sound: a few quiet cues on the beats that happen on screen, no music bed */}
    <Sfx at={startOf('Reveal') - 4} src={whoosh} volume={0.22} />
    <Sfx at={startOf('Reveal') + 21} src={mouseClick} volume={0.5} />
    <Sfx at={startOf('Schedule') - 4} src={whoosh} volume={0.18} />
    <Sfx at={startOf('Schedule') + 40} src={mouseClick} volume={0.45} />
    <Sfx at={startOf('Schedule') + 82} src={mouseClick} volume={0.4} />
    <Sfx at={startOf('Schedule') + 98} src={mouseClick} volume={0.4} />
    <Sfx at={startOf('Schedule') + 121} src={uiSwitch} volume={0.4} />
    <Sfx at={startOf('Schedule') + 146} src={mouseClick} volume={0.45} />
    <Sfx at={startOf('Schedule') + 150} src={ding} volume={0.22} />
    <Sfx at={startOf('HowItWorks') + 128} src={uiSwitch} volume={0.3} />
    <Sfx at={startOf('EndCard') - 4} src={whoosh} volume={0.2} />
  </>
);
