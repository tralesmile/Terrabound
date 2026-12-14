import { describe, it, expect } from 'vitest';
import { clumpPieces, CLUMP_RATE } from '../src/render/clumpfx';

describe('falling sand clump', () => {
  it('has a ragged outline, not a square', () => {
    const body = clumpPieces(3, 0).filter((p) => p.dy >= 0);
    expect(body.length).toBe(8);
    expect(new Set(body.map((p) => p.w)).size).toBeGreaterThan(3);
    expect(body[0].w).toBeLessThan(body[4].w);
    expect(body[7].w).toBeLessThan(body[4].w);
  });

  it('stays inside its column and reads from inside the tile', () => {
    for (let col = 0; col < 50; col++) {
      for (let t = 0; t < 1; t += 0.11) {
        for (const p of clumpPieces(col, t)) {
          expect(p.sx).toBeGreaterThanOrEqual(0);
          expect(p.sx + p.w).toBeLessThanOrEqual(16);
          expect(p.sy + p.h).toBeLessThanOrEqual(16);
          expect(p.dx).toBeGreaterThanOrEqual(0);
          expect(p.dx + p.w).toBeLessThanOrEqual(16);
          expect(p.dy).toBeGreaterThanOrEqual(-16);
        }
      }
    }
  });

  it('trails grains above and shifts as it falls', () => {
    expect(clumpPieces(3, 0).some((p) => p.dy < 0)).toBe(true);
    expect(clumpPieces(3, 1 / CLUMP_RATE)).not.toEqual(clumpPieces(3, 0));
    expect(clumpPieces(3, 0)).toEqual(clumpPieces(3, 0));
  });
});
