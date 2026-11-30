import { describe, expect, it } from 'vitest';
import { crustRim } from '../src/render/lavafx';

describe('magma crust rim', () => {
  it('stays a thin dark edge, 1 to 3 art px', () => {
    for (let a = 0; a < 2000; a++) expect([1, 2, 3]).toContain(crustRim(a, a * 0.07));
  });

  it('is lumpy along the edge and creeps over time, so it never reads as a straight frame', () => {
    const at = (t: number) => Array.from({ length: 64 }, (_, a) => crustRim(a, t)).join('');
    expect(new Set(at(0)).size).toBe(3);
    expect(at(0)).not.toBe(at(4));
  });
});
