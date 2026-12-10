import { Easing, interpolate } from 'remotion';
import { loadFont } from '@remotion/google-fonts/Inter';
import { loadFont as loadMono } from '@remotion/google-fonts/JetBrainsMono';

export const { fontFamily: SANS } = loadFont('normal', { weights: ['400', '500', '600', '700'], subsets: ['latin'] });
export const { fontFamily: MONO } = loadMono('normal', { weights: ['400', '500'], subsets: ['latin'] });

// one bright, airy ground and one brand green, as product films do
export const C = {
  bg: '#F4F7F5',
  card: '#FFFFFF',
  ink: '#0D1411',
  muted: '#5E6963',
  faint: '#9AA59F',
  line: 'rgba(13, 20, 17, 0.08)',
  green: '#12A150',
  greenDeep: '#0B7A3B',
  mint: '#DDF5E6',
  amber: '#E58A2E',
  amberSoft: '#FCEBD8',
  red: '#DD344C',
};

export const FPS = 30;
export const EASE = Easing.bezier(0.16, 1, 0.3, 1);
export const EASE_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);

/** interpolate, clamped at both ends, with the house ease */
export const ip = (f: number, input: number[], output: number[], easing = EASE) =>
  interpolate(f, input, output, { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing });

export const SHADOW = '0 1px 2px rgba(13,20,17,0.06), 0 24px 60px -18px rgba(13,20,17,0.22)';
