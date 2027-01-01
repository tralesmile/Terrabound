import { describe, expect, it } from 'vitest';
import { World } from '../src/sim/world';
import { T, TILES, ITEMS, PLACEABLE } from '../src/sim/tiles';
import { pressSignals, stepSignals, toggleSwitch, strapVictims, stepTimerDoors, SIGNAL, TDOOR_OPEN_S } from '../src/sim/signal';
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

  it('wall switch latches lamps in reach on and off', () => {
    expect(recipeById('switch')?.out).toBe('switch');
    expect(ITEMS.switch.places).toBe(T.SWITCH);
    expect(PLACEABLE).toContain('switch');
    expect(TILES[T.SWITCH].drop).toBe('switch');
    expect(BASE_KEEP.has(T.SWITCH)).toBe(true);
    expect(iconDef('switch')).toBeTruthy();
    expect(TILE_COLORS[T.SWITCH]).toBeTruthy();
    expect(FURNITURE_ART[T.SWITCH]).toBeTruthy();
    const w = flat();
    w.set(40, 18, T.SWITCH);
    w.set(44, 15, T.SIGNAL);
    w.set(70, 15, T.SIGNAL);
    const lit = new Map<number, number>();
    const on = new Set<number>();
    expect(toggleSwitch(w, lit, on, 40, 18)).toEqual({ on: true, lamps: 1 });
    stepSignals(lit, 100);
    expect(lit.has(15 * w.w + 44)).toBe(true);
    expect(lit.has(15 * w.w + 70)).toBe(false);
    expect(toggleSwitch(w, lit, on, 40, 18)).toEqual({ on: false, lamps: 1 });
    expect(lit.size).toBe(0);
  });
});

describe('signal gate', () => {
  it('is craftable, placeable and kept in bases', () => {
    expect(recipeById('sgate')?.out).toBe('sgate');
    expect(ITEMS.sgate.places).toBe(T.SGATE);
    expect(PLACEABLE).toContain('sgate');
    expect(TILES[T.SGATE].solid).toBe(true);
    expect(TILES[T.SGATE_OPEN].solid).toBe(false);
    expect(TILES[T.SGATE_OPEN].drop).toBe('sgate');
    expect(BASE_KEEP.has(T.SGATE) && BASE_KEEP.has(T.SGATE_OPEN)).toBe(true);
    expect(iconDef('sgate')).toBeTruthy();
    expect(TILE_COLORS[T.SGATE]).toBeTruthy();
  });

  it('a switch opens gates in reach and closes them again', () => {
    const w = flat();
    w.set(40, 15, T.SWITCH);
    w.set(44, 15, T.SGATE);
    w.set(60, 15, T.SGATE);
    const lit = new Map<number, number>();
    const on = new Set<number>();
    toggleSwitch(w, lit, on, 40, 15);
    expect(w.get(44, 15)).toBe(T.SGATE_OPEN);
    expect(w.get(60, 15)).toBe(T.SGATE);
    toggleSwitch(w, lit, on, 40, 15);
    expect(w.get(44, 15)).toBe(T.SGATE);
  });
});

describe('snap trap', () => {
  it('is craftable, placeable and kept in bases', () => {
    expect(recipeById('strap')?.out).toBe('strap');
    expect(ITEMS.strap.places).toBe(T.STRAP);
    expect(PLACEABLE).toContain('strap');
    expect(TILES[T.STRAP].solid).toBe(false);
    expect(TILES[T.STRAP].drop).toBe('strap');
    expect(BASE_KEEP.has(T.STRAP)).toBe(true);
    expect(iconDef('strap')).toBeTruthy();
    expect(TILE_COLORS[T.STRAP]).toBeTruthy();
  });

  it('a plate press springs it, and it bites an enemy standing on it once', () => {
    const w = flat();
    w.set(40, 19, T.PLATE);
    w.set(43, 19, T.STRAP);
    const lit = new Map<number, number>();
    const foe = { x: 43.5, y: 20, hp: 50 };
    expect(strapVictims(w, lit, [foe], () => 0.3)).toHaveLength(0); // not sprung yet
    pressSignals(w, lit, 40.5, 20, 0.3, 1);
    expect(lit.size).toBe(1);
    expect(strapVictims(w, lit, [foe], () => 0.3)).toEqual([foe]);
    expect(strapVictims(w, lit, [foe], () => 0.3)).toHaveLength(0); // one bite per press
  });

  it('ignores enemies beside the trap and out-of-reach plates', () => {
    const w = flat();
    w.set(43, 19, T.STRAP);
    const lit = new Map<number, number>();
    pressSignals(w, lit, 70.5, 20, 0.3, 1);
    expect(lit.size).toBe(0);
    lit.set(19 * w.w + 43, 3);
    expect(strapVictims(w, lit, [{ x: 50, y: 20, hp: 10 }], () => 0.3)).toHaveLength(0);
  });
});

describe('timer door', () => {
  it('is craftable, placeable and kept in bases', () => {
    expect(recipeById('tdoor')?.out).toBe('tdoor');
    expect(ITEMS.tdoor.places).toBe(T.TDOOR);
    expect(PLACEABLE).toContain('tdoor');
    expect(TILES[T.TDOOR].solid).toBe(true);
    expect(TILES[T.TDOOR_OPEN].solid).toBe(false);
    expect(BASE_KEEP.has(T.TDOOR) && BASE_KEEP.has(T.TDOOR_OPEN)).toBe(true);
    expect(iconDef('tdoor')).toBeTruthy();
    expect(TILE_COLORS[T.TDOOR]).toBeTruthy();
  });

  it('opens on a plate press, waits while someone stands in it, then shuts', () => {
    const w = flat();
    w.set(40, 19, T.PLATE);
    w.set(43, 18, T.TDOOR);
    w.set(70, 18, T.TDOOR);
    const lit = new Map<number, number>();
    const doors = new Map<number, number>();
    pressSignals(w, lit, 40.5, 19.9, 0.3, 1.8, doors);
    expect(w.get(43, 18)).toBe(T.TDOOR_OPEN);
    expect(w.get(70, 18)).toBe(T.TDOOR);
    stepTimerDoors(w, doors, 3, () => false);
    expect(w.get(43, 18)).toBe(T.TDOOR_OPEN);
    stepTimerDoors(w, doors, 2, () => true);
    expect(w.get(43, 18)).toBe(T.TDOOR_OPEN);
    stepTimerDoors(w, doors, 1, () => false);
    expect(w.get(43, 18)).toBe(T.TDOOR);
    expect(doors.size).toBe(0);
  });
});

describe('plate press feedback', () => {
  it('marks a pressed plate sunk and lets it rise again', () => {
    const w = { w: 100, get: (x: number, y: number) => (x === 40 && y === 19 ? T.PLATE : 0), set: () => {} };
    const lit = new Map<number, number>();
    const down = new Map<number, number>();
    pressSignals(w, lit, 40.5, 19.9, 0.3, 1.8, undefined, down);
    expect(down.has(19 * 100 + 40)).toBe(true);
    stepSignals(down, 0.5);
    expect(down.size).toBe(0);
  });
});

describe('timer door countdown constant', () => {
  it('is positive so the renderer bar fraction stays in 0..1', () => {
    expect(TDOOR_OPEN_S).toBeGreaterThan(0);
  });
});

describe('signal gate visuals', () => {
  it('gate states stay distinct tiles', () => {
    expect(T.SGATE).not.toBe(T.SGATE_OPEN);
  });
});
