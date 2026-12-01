import { describe, expect, it } from 'vitest';
import { prismMarks, tileTexture } from '../src/render/sprites';
import { T } from '../src/sim/tiles';

describe('crystal sand texture', () => {
  it('its four variants are four different pieces of ground, all inside the tile', () => {
    const seen = new Set<string>();
    for (let v = 0; v < 4; v++) {
      for (const [x, y, w] of prismMarks(v)) {
        expect(x).toBeGreaterThanOrEqual(0);
        expect(x + w).toBeLessThanOrEqual(16);
        expect(y).toBeLessThan(16);
      }
      seen.add(tileTexture(T.SAND, v).join(','));
    }
    expect(seen.size).toBe(4);
  });
});
