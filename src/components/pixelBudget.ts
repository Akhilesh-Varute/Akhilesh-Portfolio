/**
 * A pixel budget for a full-screen shader: how many pixels to draw per frame, adjusted to the device.
 * The canvas is drawn at that many pixels and the browser stretches it to fill its box; the scenes are
 * soft glow, so a lower internal resolution barely shows while the GPU does a fraction of the work.
 *
 * It starts at 0.6 MP and judges each window of 60 frames by how many of them were slow, not by the
 * average: a GPU near its limit alternates fast and very slow frames, and an average of those looks
 * fine while the page stutters. More than 1 slow frame in 12: step down. None, and a fast window: step
 * up, but never past 0.8 MP (on a 2023 laptop GPU the 3D scene ran at ~70 fps at 0.7 MP and ~30 at 1 MP).
 */

const START = 0.6e6;
const MIN = 0.2e6;
const MAX = 0.8e6;
const SLOW_MS = 20;   // a frame slower than ~50 fps
const WINDOW = 60;

export const createPixelBudget = () => {
  let budget = START;
  let frames = 0;
  let slow = 0;
  let total = 0;
  return {
    /** The canvas size for a box of w × h CSS px. */
    size(w: number, h: number) {
      const scale = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(budget / Math.max(1, w * h)));
      return { width: Math.max(1, Math.round(w * scale)), height: Math.max(1, Math.round(h * scale)) };
    },
    /** Feed the time since the last frame; returns true when the budget changed and the canvas should resize. */
    tick(ms: number) {
      if (!(ms > 0) || ms > 250) return false; // a hidden tab or a long pause, not the shader's cost
      frames++;
      total += ms;
      if (ms > SLOW_MS) slow++;
      if (frames < WINDOW) return false;
      const before = budget;
      if (slow > WINDOW / 12) budget = Math.max(MIN, budget * 0.75);
      else if (slow === 0 && total / frames < 10) budget = Math.min(MAX, budget * 1.15);
      frames = 0;
      slow = 0;
      total = 0;
      return budget !== before;
    },
  };
};
