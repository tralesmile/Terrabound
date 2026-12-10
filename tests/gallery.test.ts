import { describe, expect, it } from 'vitest';
import { ENEMY_LOOKS, ENEMY_W, GALLERY_H, GALLERY_SPOTS, GALLERY_W } from '../src/render/sprites';
import type { EnemyKind } from '../src/sim/enemies';

describe('sprite gallery', () => {
  // New art placed past the right edge shipped unseen more than once (runs 109 and 112).
  it('every placed enemy is wholly on the page', () => {
    for (const [k, [x, y]] of Object.entries(GALLERY_SPOTS) as [EnemyKind, [number, number]][]) {
      const half = (ENEMY_W * 4 * ENEMY_LOOKS[k].size) / 2;
      expect(x - half, k).toBeGreaterThanOrEqual(0);
      expect(x + half, k).toBeLessThanOrEqual(GALLERY_W);
      expect(y, k).toBeLessThanOrEqual(GALLERY_H);
    }
  });

  // Run 132 put the skitter on top of the loose bolt.
  it('no two placed enemies share a spot', () => {
    const spots = Object.entries(GALLERY_SPOTS) as [EnemyKind, [number, number]][];
    for (const [k, [x, y]] of spots) {
      for (const [other, [ox, oy]] of spots) {
        if (k !== other) expect(Math.abs(x - ox) >= 56 || Math.abs(y - oy) >= 40, `${k} over ${other}`).toBe(true);
      }
    }
  });

  // Run 134 put the lodestone crab behind the final boss, which is drawn by hand at the bottom.
  it('nothing on the bottom row hides under the boss art', () => {
    for (const [k, [x, y]] of Object.entries(GALLERY_SPOTS) as [EnemyKind, [number, number]][]) {
      if (y > 940) expect(x < 590 || x > 970, k).toBe(true);
    }
  });

  // Run 141 put the capling on the wildlife row (hare, hog, goat, skink are drawn in a line, not as spots).
  it('nothing hides on the wildlife row under the scene', () => {
    for (const [k, [x, y]] of Object.entries(GALLERY_SPOTS) as [EnemyKind, [number, number]][]) {
      if (y >= 620 && y <= 690) expect(x < 590 || x > 970, k).toBe(true);
    }
  });
});
