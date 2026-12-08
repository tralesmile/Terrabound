import { describe, expect, it } from 'vitest';
import { towerShape } from '../src/render/decor';
import { towerDetail } from '../src/render/skylinefx';

describe('ruined tower detail', () => {
  it('is deterministic', () => {
    const s = towerShape(9, 0);
    expect(towerDetail(9, s)).toEqual(towerDetail(9, s));
  });

  it('stays on its tower: floors and holes inside the walls, frames on the roof', () => {
    let girders = 0;
    let holes = 0;
    for (let i = -200; i < 200; i++) {
      const s = towerShape(i, 0);
      const d = towerDetail(i, s);
      for (const f of d.floors) {
        expect(f.x).toBeGreaterThanOrEqual(0);
        expect(f.x + f.w).toBeLessThanOrEqual(s.w + 1e-9);
        expect(f.y).toBeLessThan(s.top);
      }
      if (d.breach) {
        holes++;
        const b = d.breach;
        expect(b.x).toBeGreaterThan(0);
        expect(b.x + b.w).toBeLessThan(s.w);
        expect(b.y).toBeGreaterThan(0);
        expect(b.y + b.h).toBeLessThanOrEqual(s.rects[0].h + 1e-9);
      }
      if (d.girder) {
        girders++;
        expect(d.girder.y).toBeCloseTo(s.rects[1].y + s.rects[1].h);
      }
    }
    expect(girders).toBeGreaterThan(30);
    expect(holes).toBeGreaterThan(60);
  });
});
