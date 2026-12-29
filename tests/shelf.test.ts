import { describe, expect, it } from 'vitest';
import { World } from '../src/sim/world';
import { T, TILES, ITEMS, PLACEABLE } from '../src/sim/tiles';
import { WALL_MOUNTED, mountOk, roomAt, DECOR } from '../src/sim/rooms';
import { BASE_KEEP } from '../src/sim/base';
import { recipeById } from '../src/sim/recipes';
import { iconDef } from '../src/render/icons';
import { TILE_COLORS } from '../src/render/sprites';
import { FURNITURE_ART } from '../src/render/furniture';

function room(): World {
  const w = new World(120, 60, 7);
  Object.assign(w, { padX: 60, padY: 20 });
  for (let y = 20; y < 60; y++) for (let x = 0; x < 120; x++) w.set(x, y, T.RUST);
  for (let x = 50; x <= 58; x++) { w.set(x, 14, T.METAL); w.set(x, 19, T.METAL); }
  for (let y = 14; y <= 19; y++) { w.set(50, y, T.METAL); w.set(58, y, T.METAL); }
  return w;
}

describe('wall shelf', () => {
  it('is craftable, placeable, kept in a base and drops itself', () => {
    expect(recipeById('shelf')?.out).toBe('shelf');
    expect(ITEMS.shelf.places).toBe(T.SHELF);
    expect(PLACEABLE).toContain('shelf');
    expect(TILES[T.SHELF].drop).toBe('shelf');
    expect(BASE_KEEP.has(T.SHELF)).toBe(true);
    expect(iconDef('shelf')).toBeTruthy();
    expect(TILE_COLORS[T.SHELF]).toBeTruthy();
    expect(FURNITURE_ART[T.SHELF]).toBeTruthy();
  });

  it('hangs on a wall like a screen', () => {
    expect(WALL_MOUNTED.has(T.SHELF)).toBe(true);
    const w = room();
    expect(mountOk(w, 54, 17, T.SHELF)).toBe(false);
    expect(mountOk(w, 51, 17, T.SHELF)).toBe(true);
  });

  it('counts as a fifth decor kind for room comfort and appears in the ideas', () => {
    expect(DECOR).toContain(T.SHELF);
    const w = room();
    const before = roomAt(w, 54, 17);
    expect(before?.ideas).toContain('a shelf');
    w.set(51, 17, T.SHELF);
    const after = roomAt(w, 54, 17);
    expect(after?.comfort).toBe((before?.comfort ?? 0) + 1);
    expect(after?.ideas).not.toContain('a shelf');
  });
});
