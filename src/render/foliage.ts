/**
 * Living ground plants (per-frame, cosmetic): grass and bushes lean in a travelling breeze and bend
 * aside, then spring back, when you walk through them. The root row never moves; the tip moves most.
 * Pure helpers (offsets in art px) so tests can pin the motion.
 */
import { B } from '../sim/biomes';
import { CAVE_ROW } from './decor';

/** Horizontal slices a plant tile is drawn in (each 16 / BANDS art px tall). */
export const BANDS = 4;
/** Furthest a tip is pushed by the breeze and by a body brushing past (art px). */
export const WIND_PX = 1.5;
export const BRUSH_PX = 4;
/** Seconds after which a brushed plant has settled and can be forgotten. */
export const SETTLE = 1.4;

/** How much a plant gives, 0 (rock hard: crystals, mushrooms, stumps, snow mounds) to 1 (tall grass). */
export function pliancy(row: number, v: number): number {
  if (row === CAVE_ROW || row === B.CRYSTAL) return 0;
  if (row === B.ASH) return v < 2 ? 0 : 0.7;
  if (row === B.FROST) return v === 3 ? 0 : 0.6;
  if (row === B.JUNGLE) return v === 3 ? 0.45 : 1;
  return 0.8;
}

/** Breeze at column `tx`, -1..1: gusts travel left to right, so a meadow ripples instead of ticking. */
export function breeze(time: number, tx: number): number {
  return 0.7 * Math.sin(time * 1.6 - tx * 0.55) + 0.3 * Math.sin(time * 3.4 - tx * 1.3);
}

/** Ring-down of a plant `age` seconds after something moving in direction `dir` pushed it. */
export function springBack(dir: number, age: number): number {
  if (age < 0 || age >= SETTLE) return 0;
  return dir * Math.exp(-3.2 * age) * Math.cos(11 * age);
}

/** True when feet at (x, y) moving at `vx` push the plant standing in tile (tx, ty). */
export function brushes(x: number, y: number, vx: number, tx: number, ty: number): boolean {
  return Math.abs(vx) > 0.4 && Math.floor(y - 0.05) === ty && Math.abs(x - (tx + 0.5)) < 0.75;
}

/** Whole art px each band (top first) is shifted by a tip bend of `tip` px: the root stays planted. */
export function bandOffsets(tip: number): number[] {
  const out: number[] = [];
  for (let b = 0; b < BANDS; b++) {
    const h = (BANDS - 1 - b) / (BANDS - 1);
    out.push(Math.round(tip * h * h) || 0);
  }
  return out;
}
