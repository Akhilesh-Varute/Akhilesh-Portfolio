import React from 'react';
import { AbsoluteFill } from 'remotion';
import type { TransitionPresentation, TransitionPresentationComponentProps } from '@remotion/transitions';

type Props = Record<string, never>;

/** A soft scene change: the old scene blurs and settles back, the new one comes out of a blur. Plain CSS, renders anywhere. */
const BlurZoom: React.FC<TransitionPresentationComponentProps<Props>> = ({ children, presentationDirection, presentationProgress: p }) => {
  const entering = presentationDirection === 'entering';
  const style: React.CSSProperties = entering
    ? { opacity: p, scale: String(1.05 - 0.05 * p), filter: `blur(${(1 - p) * 16}px)` }
    : { opacity: 1 - p, scale: String(1 - 0.04 * p), filter: `blur(${p * 16}px)` };
  return <AbsoluteFill style={style}>{children}</AbsoluteFill>;
};

export const blurZoom = (): TransitionPresentation<Props> => ({ component: BlurZoom, props: {} as Props });
