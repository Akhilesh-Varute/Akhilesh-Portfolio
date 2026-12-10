import React from 'react';
import { Composition, Folder } from 'remotion';
import { Explainer, SCENES, TOTAL } from './Explainer';
import { FPS } from './theme';
import { ExplainerV2 } from './v2/ExplainerV2';
import { END, FPS as FPS2 } from './v2/timeline';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="EcoSchedulerExplainer" component={Explainer} width={1920} height={1080} fps={FPS} durationInFrames={TOTAL} />
    <Composition id="EcoSchedulerV2" component={ExplainerV2} width={1920} height={1080} fps={FPS2} durationInFrames={Math.round(END * FPS2)} />
    <Folder name="Scenes">
      {SCENES.map((s) => (
        <Composition key={s.id} id={s.id} component={s.component} width={1920} height={1080} fps={FPS} durationInFrames={s.frames} />
      ))}
    </Folder>
  </>
);
