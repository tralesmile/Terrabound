/** Story card timing and layout: a small non-modal two-line card above the hotbar. Pure; ui.ts draws it. */

/** Seconds on screen; its close box ends it sooner. */
export const STORY_LIFE = 6;
const IN = 0.3;
const OUT = 0.7;

export function storyAlpha(age: number): number {
  if (age < 0 || age >= STORY_LIFE) return 0;
  return Math.max(0, Math.min(1, age / IN, (STORY_LIFE - age) / OUT));
}

export interface StoryLayout {
  x: number;
  y: number;
  w: number;
  h: number;
  titleY: number;
  rowY: number[];
  /** The close box (top right): the only part that takes input, so aiming or moving over the card still works. */
  close: { x: number; y: number; s: number };
}

/** Centre the card so its bottom sits just above `bottom`; `textW` is the widest title or row. */
export function storyLayout(w: number, u: number, bottom: number, textW: number, rows: number): StoryLayout {
  const cw = Math.min(w - u * 2, textW + u * 4.4);
  const x = (w - cw) / 2;
  const cs = u * 1.9;
  const h = u * (2.5 + rows * 1.15);
  const y = bottom - u * 0.5 - h;
  return { x, close: { x: x + cw - cs, y, s: cs }, y, w: cw, h, titleY: y + u * 1.3, rowY: Array.from({ length: rows }, (_, i) => y + u * (2.65 + i * 1.15)) };
}
