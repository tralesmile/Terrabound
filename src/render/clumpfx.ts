/**
 * A loose block in flight draws as a ragged clump with a trail of grains, not a square crate.
 * Pure: pieces are in the 16 px tile space; the renderer copies them out of the tile atlas.
 */
import { hash2 } from '../sim/rng';

/** Widths (px) of the clump's 2 px slices, top to bottom: rounded, heaviest just under the middle. */
const PROFILE = [5, 9, 12, 14, 15, 14, 11, 7];
/** How often the outline reshuffles while falling (per second). */
export const CLUMP_RATE = 12;

/** Copy the w by h rectangle at (sx, sy) of the tile to (dx, dy) from the block's top-left corner. */
export interface ClumpPiece {
  sx: number;
  sy: number;
  w: number;
  h: number;
  dx: number;
  dy: number;
}

export function clumpPieces(col: number, time: number): ClumpPiece[] {
  const f = Math.floor(time * CLUMP_RATE);
  const out: ClumpPiece[] = PROFILE.map((base, i) => {
    const w = base + Math.floor(hash2(i, f, col * 31 + 5) * 3) - 1;
    const x = Math.floor((16 - w) / 2) + Math.floor(hash2(f, i, col * 17 + 9) * 3) - 1;
    const left = Math.max(0, Math.min(16 - w, x));
    return { sx: left, sy: i * 2, w, h: 2, dx: left, dy: i * 2 };
  });
  // Grains shaken loose lag above the clump.
  for (let i = 0; i < 4; i++) {
    const x = 2 + Math.floor(hash2(i, f, col * 13 + 3) * 11);
    const lag = 3 + i * 3 + Math.floor(hash2(f, i, col + 41) * 3);
    const s = i < 2 ? 2 : 1;
    out.push({ sx: x, sy: 4 + i * 2, w: s, h: s, dx: x, dy: -lag });
  }
  return out;
}
