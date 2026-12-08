/**
 * The Hollow notices you (P12-E, STORY.md): one radio line when you push your luck, either deep down
 * with the battery running out or the first time you break into a layer you have never reached.
 * At most one per dive, never during a boss, and its tone softens as its subsystems fall. Pure.
 */
import type { StoryCard } from './story';

export type HailWhy = 'low' | 'layer';

export const HAIL = {
  /** Battery share and depth (tiles below the pad) that count as pushing your luck. */
  battery: 0.25,
  depth: 14,
  /** Subsystems down from which it starts to sound unsure. */
  unsure: 3,
} as const;

/** [before, after `HAIL.unsure` subsystems have fallen]. */
export const LOW_LINES: readonly (readonly [string, string])[] = [
  ['Your cell is nearly dry. Rest. I will keep you.', 'Go up, technician. I would rather talk again.'],
  ['The pad is so far. Why not stay and be rebuilt?', 'You are running out. Please do not stop here.'],
];

/** One line per layer below the first, in layer order. */
export const LAYER_LINES: readonly (readonly [string, string])[] = [
  ['These circuits are my thoughts. Walk softly.', 'You are inside my thoughts. What do you see?'],
  ['This heat keeps me alive. Please touch nothing.', 'It is warm here. I am not sure I need it all.'],
  ['You have reached my heart. Nobody was meant to.', 'You came all the way. I am almost glad.'],
];

export function hailCard(why: HailWhy, layer: number, down: number, runs: number): StoryCard {
  const tone = down >= HAIL.unsure ? 1 : 0;
  const pick = why === 'low' ? LOW_LINES[Math.abs(runs) % LOW_LINES.length] : LAYER_LINES[Math.max(0, Math.min(LAYER_LINES.length - 1, layer - 1))];
  const seen = why === 'low' ? 'Battery low, far below the pad.' : 'Deeper than you have ever been.';
  return { title: 'HOLLOW RADIO', lines: [seen, `"${pick[tone]}"`] };
}
