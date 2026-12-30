import { describe, expect, it } from 'vitest';
import { World } from '../src/sim/world';
import { T, TILES, ITEMS, PLACEABLE } from '../src/sim/tiles';
import { pressSignals, stepSignals, SIGNAL } from '../src/sim/signal';
import { BASE_KEEP } from '../src/sim/base';
import { recipeById } from '../src/sim/recipes';
import { iconDef } from '../src/render/icons';
import { TILE_COLORS } from '../src/render/sprites';
import { FURNITURE_ART } from '../src/render/furniture';

function flat(): World {
  const w = new World(80, 40, 3);
  for (let y = 0; y < 40; y++) for (let x = 0; x < 80; x++) w.set(x, y, y >= 20 ? T.RUST : T.AIR);
  return w;
}

describe('signal lamp', () => {
  it('is craftable, placeable, kept and drops itself', () => {
    expect(recipeById('signal')?.out).toBe('signal');
    expect(ITEMS.signal.places).toBe(T.SIGNAL);
    expect(PLACEABLE).toContain('signal');
    expect(TILES[T.SIGNAL].drop).toBe('signal');
    expect(BASE_KEEP.has(T.SIGNAL)).toBe(true);
    expect(iconDef('signal')).toBeTruthy();
    expect(TILE_COLORS[T.SIGNAL]).toBeTruthy();
    expect(FURNITURE_ART[T.SIGNAL]).toBeTruthy();
  });

  it('flares near a pressed plate, not far away, then fades', () => {
    const w = flat();
    w.set(40, 19, T.PLATE);
    w.set(43, 15, T.SIGNAL);
    w.set(70, 15, T.SIGNAL);
    const lit = new Map<number, number>();
    expect(pressSignals(w, lit, 10.5, 19.5, 0.3, 1.8)).toBe(0);
    expect(pressSignals(w, lit, 40.5, 19.9, 0.3, 1.8)).toBe(1);
    expect(lit.has(15 * w.w + 43)).toBe(true);
    expect(lit.has(15 * w.w + 70)).toBe(false);
    stepSignals(lit, SIGNAL.glow - 0.5);
    expect(lit.size).toBe(1);
    stepSignals(lit, 1);
    expect(lit.size).toBe(0);
  });
});
