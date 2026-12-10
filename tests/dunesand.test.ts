import { describe, it, expect } from 'vitest';
import { T, TILES } from '../src/sim/tiles';
import { FALLS } from '../src/sim/falling';
import { duneMarks, tileTexture } from '../src/render/sprites';
import { tileTip } from '../src/ui/tiletip';

const hex = (c: string): [number, number, number] => {
  const n = parseInt(c.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

describe('dune sand tile (Dune Sea slice 2)', () => {
  it('is its own loose, diggable tile that drops rust like crystal sand', () => {
    expect(TILES[T.DUNE].name).toBe('Dune sand');
    expect(TILES[T.DUNE].solid).toBe(true);
    expect(TILES[T.DUNE].hardness).toBe(TILES[T.SAND].hardness);
    expect(TILES[T.DUNE].drop).toBe(TILES[T.SAND].drop);
    expect(FALLS.has(T.DUNE)).toBe(true);
  });

  it('reads warm (sandstone), not purple like crystal sand', () => {
    const counts = new Map<string, number>();
    for (const c of tileTexture(T.DUNE, 0)) if (c) counts.set(c, (counts.get(c) ?? 0) + 1);
    const base = [...counts.entries()].sort((a, b) => b[1] - a[1])[0][0];
    const [r, , b] = hex(base);
    expect(r).toBeGreaterThan(b + 40);
    const [sr, , sb] = hex(tileTexture(T.SAND, 0).find((c) => c) as string);
    expect(sb).toBeGreaterThan(sr);
  });

  it('draws three ripple crests per tile, each lit over a shadow, and they wrap across tiles', () => {
    for (let v = 0; v < 4; v++) {
      const m = duneMarks(v);
      for (const [x, y] of m) {
        expect(x).toBeGreaterThanOrEqual(0);
        expect(x).toBeLessThan(16);
        expect(y).toBeGreaterThanOrEqual(0);
        expect(y).toBeLessThan(16);
      }
      const his = m.filter((p) => p[2] === 'hi');
      // Every crest pixel with room below has its lee shadow right under it.
      for (const [x, y] of his) if (y < 15) expect(m.some(([lx, ly, c]) => c === 'lo' && lx === x && ly === y + 1)).toBe(true);
      // One crest is broken per variant, so fewer than 3 full rows but well over 2.
      expect(his.length).toBeLessThan(48);
      expect(his.length).toBeGreaterThan(36);
      // Crests step by at most one row between neighbours, including across the tile edge (x 15 -> 0).
      for (const r of [0, 1, 2]) {
        const row = his.filter(([, y]) => y >= 1 + r * 5 && y <= 3 + r * 5);
        const at = new Map(row.map(([x, y]) => [x, y]));
        for (let x = 0; x < 16; x++) {
          const a = at.get(x);
          const b = at.get((x + 1) % 16);
          if (a !== undefined && b !== undefined) expect(Math.abs(a - b)).toBeLessThanOrEqual(1);
        }
      }
    }
  });

  it('variants differ so a sea is not wallpaper', () => {
    const k = (v: number): string => JSON.stringify(duneMarks(v));
    expect(new Set([0, 1, 2, 3].map(k)).size).toBe(4);
  });

  it('has a tile tip that warns it falls', () => {
    expect(tileTip(T.DUNE, 1)?.lines.join(' ')).toMatch(/falls/);
  });
});
