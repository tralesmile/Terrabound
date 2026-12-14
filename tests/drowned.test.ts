import { describe, it, expect } from 'vitest';
import { DROWNED, DROWNED_H, drownedArea, sluiceLeft, sluiceRow } from '../src/sim/drowned';
import { duneSites } from '../src/sim/dunes';
import { flowLiquids, levelAt, SWIM_LEVEL, volumeOf } from '../src/sim/liquids';
import { generateWorld, type World } from '../src/sim/world';
import { T, TILES } from '../src/sim/tiles';
import type { Structure } from '../src/sim/structures';

const SEEDS = [1, 7, 42, 99, 123, 2024, 5150, 31337];
const halls = (w: World): Structure[] => w.structures.filter((s) => s.kind === 'drowned');

describe('flooded ruins (slice 1)', () => {
  it('every world has drowned halls, the first one shallow enough for an early dive', () => {
    for (const seed of SEEDS) {
      const w = generateWorld(seed);
      const h = halls(w);
      expect(h.length, `seed ${seed}`).toBeGreaterThanOrEqual(2);
      expect(Math.min(...h.map((s) => s.y0 - w.padY))).toBeLessThan(80);
      for (const s of h) expect(Math.abs((s.x0 + s.x1) / 2 - w.padX)).toBeGreaterThanOrEqual(DROWNED.padClear);
    }
  });

  it('is deterministic', () => {
    expect(halls(generateWorld(42))).toEqual(halls(generateWorld(42)));
  });

  it('stays clear of dune seas and other places', () => {
    for (const seed of SEEDS) {
      const w = generateWorld(seed);
      for (const s of halls(w)) {
        for (const o of w.structures) if (o !== s) expect(s.x1 < o.x0 || s.x0 > o.x1 || s.y1 < o.y0 || s.y0 > o.y1, `${seed} ${o.kind}`).toBe(true);
        for (const d of duneSites(w)) expect(s.x1 < d.cx - d.rx || s.x0 > d.cx + d.rx || s.y1 < d.cy - d.ry || s.y0 > d.cy + d.ry).toBe(true);
      }
    }
  });

  it('holds a full sealed hall over a dry cistern with a sluice between them', () => {
    const w = generateWorld(42);
    const s = halls(w)[0];
    const floor = sluiceRow(s);
    expect(s.y1 - s.y0 + 1).toBe(DROWNED_H);
    for (let x = s.x0; x <= s.x1; x++) {
      expect(TILES[w.get(x, s.y0)].solid).toBe(true);
      expect(TILES[w.get(x, s.y1)].solid).toBe(true);
      expect(TILES[w.get(x, floor)].solid).toBe(true);
    }
    for (let x = sluiceLeft(s); x < sluiceLeft(s) + DROWNED.sluice; x++) expect(w.get(x, floor)).toBe(T.SLUICE);
    expect(w.get(s.x0 + 5, floor - 1)).toBe(T.WATER);
    expect(w.get(s.x0 + 5, floor + 2)).toBe(T.AIR);
    expect(w.get(s.x0 + 1, floor - 1)).toBe(T.CHEST);
    expect(w.get(s.x1 - 1, floor - 1)).toBe(T.CHEST);
  });

  it('stays put while sealed, and drains below swimming depth once the grate is dug', () => {
    const w = generateWorld(42);
    const s = halls(w)[0];
    const cx = s.x0 + 8;
    const cy = sluiceRow(s);
    // Narrow window: only the hall, not whatever else is wet nearby.
    const before = volumeOf(w, T.WATER);
    for (let t = 0; t < 50; t++) expect(flowLiquids(w, cx, cy, t, 8, 7)).toBe(0);
    for (let x = sluiceLeft(s); x < sluiceLeft(s) + DROWNED.sluice; x++) w.set(x, cy, T.AIR);
    for (let t = 0; t < 600; t++) flowLiquids(w, cx, cy, t, 8, 7);
    for (let y = s.y0 + 1; y < cy; y++) for (let x = s.x0 + 1; x < s.x1; x++) expect(levelAt(w, x, y), `${x},${y}`).toBeLessThan(SWIM_LEVEL);
    expect(volumeOf(w, T.WATER)).toBe(before);
  });

  it('names the area with hysteresis', () => {
    const w = generateWorld(42);
    const s = halls(w)[0];
    expect(drownedArea(w, s.x0 + 4, s.y0 + 3, false)).toBe(true);
    expect(drownedArea(w, s.x1 + 4, s.y0 + 3, false)).toBe(false);
    expect(drownedArea(w, s.x1 + 4, s.y0 + 3, true)).toBe(true);
    expect(drownedArea(w, s.x1 + 40, s.y0 + 3, true)).toBe(false);
  });
});
