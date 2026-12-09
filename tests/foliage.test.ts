import { describe, expect, it } from 'vitest';
import { BANDS, BRUSH_PX, SETTLE, WIND_PX, bandOffsets, breeze, brushes, pliancy, springBack } from '../src/render/foliage';
import { CAVE_ROW } from '../src/render/decor';
import { B } from '../src/sim/biomes';

describe('living ground plants', () => {
  it('keeps hard growth still and lets grass give', () => {
    for (let v = 0; v < 4; v++) {
      expect(pliancy(B.CRYSTAL, v)).toBe(0);
      expect(pliancy(CAVE_ROW, v)).toBe(0);
    }
    expect(pliancy(B.ASH, 0)).toBe(0);
    expect(pliancy(B.ASH, 2)).toBeGreaterThan(0);
    expect(pliancy(B.FROST, 3)).toBe(0);
    expect(pliancy(B.JUNGLE, 0)).toBe(1);
  });

  it('plants the root and moves the tip most', () => {
    const o = bandOffsets(BRUSH_PX);
    expect(o).toHaveLength(BANDS);
    expect(o[0]).toBe(BRUSH_PX);
    expect(o[BANDS - 1]).toBe(0);
    for (let i = 1; i < o.length; i++) expect(o[i]).toBeLessThanOrEqual(o[i - 1]);
    expect(bandOffsets(-BRUSH_PX)[0]).toBe(-BRUSH_PX);
    expect(bandOffsets(0)).toEqual([0, 0, 0, 0]);
  });

  it('stays within a gentle breeze that differs along a meadow', () => {
    let moved = 0;
    for (let tx = 0; tx < 40; tx++) {
      const w = breeze(2, tx);
      expect(Math.abs(w * WIND_PX)).toBeLessThanOrEqual(WIND_PX);
      if (Math.abs(w - breeze(2, tx + 1)) > 0.05) moved++;
    }
    expect(moved).toBeGreaterThan(20);
  });

  it('bends with the walker, swings back and settles', () => {
    expect(springBack(1, 0)).toBe(1);
    expect(springBack(-1, 0)).toBe(-1);
    expect(springBack(1, 0.28)).toBeLessThan(0);
    expect(Math.abs(springBack(1, 1.1))).toBeLessThan(0.05);
    expect(springBack(1, SETTLE)).toBe(0);
  });

  it('is only brushed by moving feet in its own tile', () => {
    expect(brushes(10.5, 21, 5, 10, 20)).toBe(true);
    expect(brushes(10.5, 21, 0, 10, 20)).toBe(false);
    expect(brushes(13, 21, 5, 10, 20)).toBe(false);
    expect(brushes(10.5, 19, 5, 10, 20)).toBe(false);
  });
});

describe('crystal plants', () => {
  it('stand waist-high with a glowing accent tip', async () => {
    const { plantPixels, FOLIAGE } = await import('../src/render/decor');
    const { B } = await import('../src/sim/biomes');
    let tallest = 0;
    for (let v = 0; v < 4; v++) {
      const px = plantPixels(B.CRYSTAL, v);
      const rows = px.flatMap((c, i) => (c ? [Math.floor(i / 16)] : []));
      expect(rows.length).toBeGreaterThan(0);
      tallest = Math.max(tallest, 16 - Math.min(...rows));
      expect(px.includes(FOLIAGE[B.CRYSTAL].accent)).toBe(true);
    }
    expect(tallest).toBeGreaterThanOrEqual(11);
  });
});
