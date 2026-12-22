import { describe, expect, it } from 'vitest';
import { flowLoudness } from '../src/sim/flowsound';
import { T } from '../src/sim/tiles';
import { World } from '../src/sim/world';

function box(w = 40, h = 30): World {
  const wl = new World(w, h, 1);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) wl.tiles[y * w + x] = x === 0 || x === w - 1 || y >= h - 2 ? T.BEDROCK : T.AIR;
  return wl;
}

describe('flowLoudness', () => {
  it('is silent without water', () => {
    expect(flowLoudness(box(), 20, 10)).toBe(0);
  });
  it('is silent for a still pool', () => {
    const w = box();
    for (let x = 5; x < 35; x++) w.tiles[27 * 40 + x] = T.WATER;
    expect(flowLoudness(w, 20, 25)).toBe(0);
  });
  it('is loud for a waterfall and fades with distance', () => {
    const w = box();
    for (let y = 5; y < 27; y++) {
      w.tiles[y * 40 + 20] = T.WATER;
      w.fill[y * 40 + 20] = 4;
    }
    const near = flowLoudness(w, 21, 15);
    const far = flowLoudness(w, 21 + 9, 15);
    expect(near).toBeGreaterThan(0.5);
    expect(far).toBeLessThan(near);
    expect(flowLoudness(w, 2, 15)).toBe(0);
  });
});
