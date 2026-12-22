import { describe, expect, it } from 'vitest';
import { ICON, gearTier, iconDef, tierRing } from '../src/render/icons';
import { GEAR_IDS } from '../src/sim/gear';
import { ITEM_IDS } from '../src/sim/tiles';
import { TOOLS } from '../src/sim/game';

describe('item and tool icons', () => {
  it('every item, tool and gear piece has an icon that fits 12x12 and uses only known colours', () => {
    const fallback = iconDef('__none__');
    for (const id of [...ITEM_IDS, ...TOOLS, ...GEAR_IDS]) {
      const d = iconDef(id);
      expect(d, id).not.toBe(fallback);
      expect(d.rows.length, id).toBeLessThanOrEqual(ICON);
      for (const row of d.rows) {
        expect(row.length, `${id}: "${row}"`).toBeLessThanOrEqual(ICON);
        for (const ch of row) if (ch !== ' ') expect(ch === 'o' || ch === 'w' || ch in d.pal, `${id} uses '${ch}'`).toBe(true);
      }
    }
  });
});

describe('tile table', () => {
  it('has one definition per tile id, in order', async () => {
    const { T, TILES } = await import('../src/sim/tiles');
    const ids = Object.values(T).sort((a, b) => a - b);
    expect(ids).toEqual(ids.map((_, i) => i));
    expect(TILES.length).toBe(ids.length);
    expect(TILES[T.SAPLING].name).toBe('Sapling');
  });
});

describe('gear tier pips', () => {
  it('reads Mk tier from the gear name', () => {
    expect(gearTier('core_helm')).toBe(3);
    expect(gearTier('void_band')).toBe(3);
    expect(gearTier('stride_boots')).toBe(2);
    expect(gearTier('pickaxe')).toBe(1);
  });
});

describe('tier ring', () => {
  it('outlines only empty cells beside art, inside the grid', () => {
    const ring = tierRing(['x ', '  ']);
    expect(ring).toEqual([[0, 1], [1, 0]]);
    for (const id of ['core_helm', 'stride_boots']) for (const [r, c] of tierRing(iconDef(id).rows)) {
      expect(r >= 0 && r < ICON && c >= 0 && c < ICON).toBe(true);
    }
  });
});
