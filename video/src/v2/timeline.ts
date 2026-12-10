// The v2 timeline, in seconds. The voice lines' start times, the music's beats and the scene cuts all live
// here, so a change to one line of the voiceover moves everything that depends on it.
import words from './words.json';
import edit from './edit.json';

export const FPS = 60;
export const END = 40;
export const DROP = edit.drop; // the music's drop, where the reveal lands
const BEATS: number[] = edit.beats;

/** where each voice line starts on the video timeline */
export const VO_AT: Record<number, number> = { 1: 0.6, 2: 2.55, 3: 7.35, 4: 10.45, 5: 15.45, 6: 20.1, 7: 25.3, 8: 30.3, 9: 35.2 };

type Word = { w: string; s: number; e: number };
type Line = { line: number; file: string; seconds: number; words: Word[] };
export const LINES = words as Line[];

// how a heard word is written on screen, where the transcription spells it differently ('' hides it)
export const SHOW: Record<number, Record<number, string>> = {
  1: { 0: 'Your', 1: 'dev', 2: 'servers' },
  4: { 10: 'EventBridge', 11: '' },
  8: { 0: 'And' },
  9: { 0: 'EcoScheduler.' },
};

export const voEnd = (n: number) => VO_AT[n] + LINES[n - 1].seconds;

/** when the n-th word (0-based) of line `line` is spoken, on the video timeline */
export const wordAt = (line: number, i: number) => VO_AT[line] + LINES[line - 1].words[Math.min(i, LINES[line - 1].words.length - 1)].s;

/** the first beat at or near t (after the drop the cut always lands on a beat) */
export const onBeat = (t: number) => BEATS.reduce((best, b) => (Math.abs(b - t) < Math.abs(best - t) ? b : best), BEATS[0]);

export const CUTS = {
  s1: 0,
  s2: 2.3,
  s3: DROP,
  s4: onBeat(10.2),
  s5: onBeat(15.1),
  s6: onBeat(19.9),
  s7: onBeat(25.0),
  s8: onBeat(30.0),
  s9: edit.splice,
  end: END,
};

export const sec = (t: number) => Math.round(t * FPS);
