import React from 'react';
import { Composition, Folder } from 'remotion';
import { Explainer, SCENES, TOTAL } from './Explainer';
import { FPS } from './theme';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="EcoSchedulerExplainer" component={Explainer} width={1920} height={1080} fps={FPS} durationInFrames={TOTAL} />
    <Folder name="Scenes">
      {SCENES.map((s) => (
        <Composition key={s.id} id={s.id} component={s.component} width={1920} height={1080} fps={FPS} durationInFrames={s.frames} />
      ))}
    </Folder>
  </>
);
