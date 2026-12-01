import { describe, expect, it } from 'vitest';
import { SPIRE_MAX, SPIRE_MIN, SPIRE_SPACING, spireAt } from '../src/render/spires';
import { PAD_CLEAR } from '../src/sim/structures';
import { B } from '../src/sim/biomes';
import { generateWorld } from '../src/sim/world';

describe('crystal growths', () => {
  const w = generateWorld(1);
  const all = Array.from({ length: Math.ceil(w.w / SPIRE_SPACING) }, (_, i) => spireAt(w, i)).filter((s) => s !== null);

  it('grow only in the Crystal Flats, never beside the base, and often enough to be seen', () => {
    const crystalCols = Array.from({ length: w.w }, (_, x) => x).filter((x) => w.biome[x] === B.CRYSTAL).length;
    expect(all.length).toBeGreaterThan(crystalCols / SPIRE_SPACING / 3);
    for (const s of all) {
      expect(w.biome[s.col]).toBe(B.CRYSTAL);
      expect(Math.abs(s.col - w.padX)).toBeGreaterThan(PAD_CLEAR);
    }
  });

  it('are clusters of bounded size with the short shards drawn in front', () => {
    for (const s of all) {
      expect(s.shards.length).toBeGreaterThanOrEqual(3);
      const heights = s.shards.map((x) => x.h);
      expect(heights).toEqual([...heights].sort((a, b) => b - a));
      expect(heights[0]).toBeGreaterThanOrEqual(SPIRE_MIN);
      expect(heights[0]).toBeLessThanOrEqual(SPIRE_MAX);
    }
    expect(new Set(all.map((s) => Math.round(s.shards[0].h))).size).toBeGreaterThan(2);
  });

  it('are the same every time for the same world', () => {
    expect(spireAt(w, 12)).toEqual(spireAt(generateWorld(1), 12));
  });
});
