import { describe, expect, it } from 'vitest';
import { boughPixels, leafPixels, pineInset, wearsBough } from '../src/render/decor';
import { B } from '../src/sim/biomes';

const TS = 16;
const filled = (px: (string | null)[], y: number): number => px.slice(y * TS, y * TS + TS).filter((c) => c !== null).length;

describe('frost pines', () => {
  it('a lone tier is a narrow top over a wide skirt', () => {
    for (let v = 0; v < 4; v++) {
      const px = leafPixels(B.FROST, v, 15);
      expect(filled(px, 4)).toBeLessThan(filled(px, 8));
      expect(filled(px, 8)).toBeLessThan(filled(px, 12));
      expect(filled(px, 4)).toBeLessThanOrEqual(6);
      expect(filled(px, 12)).toBeGreaterThanOrEqual(10);
    }
  });

  it('a bough covers the bark from its top row and spreads to the full tile', () => {
    for (let v = 0; v < 4; v++) {
      const px = boughPixels(v);
      // The trunk sprite spans columns 4..11.
      for (let y = 0; y <= 13; y++) for (let x = 4; x <= 11; x++) expect(px[y * TS + x]).not.toBeNull();
      expect(filled(px, 13)).toBe(TS);
    }
  });

  it('closed sides stay full width so a row joins up', () => {
    const px = leafPixels(B.FROST, 0, 0);
    for (let y = 0; y < TS; y++) expect(filled(px, y)).toBe(TS);
  });

  it('the side slope only ever widens going down, allowing for one tooth', () => {
    for (let v = 0; v < 4; v++) for (let y = 1; y < TS; y++) expect(pineInset(y, v)).toBeLessThanOrEqual(pineInset(y - 1, v) + 1);
  });

  it('only trunk under foliage wears needles, and the foot of the tree stays bare', () => {
    const TRUNK = 1;
    const LEAF = 2;
    // Column: leaf tip at y=0, trunk y=1..4, ground at y=5.
    const col = [LEAF, TRUNK, TRUNK, TRUNK, TRUNK, 3];
    const get = (_x: number, y: number): number => col[y] ?? 0;
    expect([1, 2, 3, 4].map((y) => wearsBough(get, 0, y, TRUNK, LEAF))).toEqual([true, true, true, false]);
    const bare = (_x: number, y: number): number => (y >= 1 && y <= 4 ? TRUNK : 0);
    expect(wearsBough(bare, 0, 2, TRUNK, LEAF)).toBe(false);
  });
});
