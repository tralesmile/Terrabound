import { describe, expect, it } from 'vitest';
import { AWARDS, countEvent, checkAwards, newAwards } from '../src/sim/achievements';
import { inHall } from '../src/sim/drowned';
import { inVault } from '../src/sim/dunes';
import { Game, type GameEvent } from '../src/sim/game';
import { paintNews, unlockedPaints } from '../src/sim/paints';
import { defaultSave, parseSave, serializeSave } from '../src/sim/save';
import { T } from '../src/sim/tiles';

describe('drowned hall find: the Tidewater paint', () => {
  it('an ordinary chest does not count; a hall chest unlocks Salvage diver and its paint', () => {
    const aw = newAwards();
    countEvent(aw, { t: 'chest', x: 1, y: 1, items: 3 });
    checkAwards(aw);
    expect(unlockedPaints(aw)).toEqual([]);
    countEvent(aw, { t: 'chest', x: 1, y: 1, items: 3, hall: true });
    expect(checkAwards(aw).map((d) => d.id)).toContain('salvage1');
    expect(unlockedPaints(aw).map((p) => p.id)).toEqual(['tidewater']);
    expect(AWARDS.find((d) => d.id === 'salvage1')?.stat).toBe('salvage');
    expect(paintNews('salvage1')).toBe('. Tidewater paint unlocked (inventory)');
    expect(paintNews('dig1')).toBe('');
  });

  it('opening a chest in a generated hall flags the event, and the paint survives a save', () => {
    const g = new Game(defaultSave());
    const hall = g.world.structures.find((s) => s.kind === 'drowned')!;
    let chest: [number, number] | null = null;
    for (let y = hall.y0; y <= hall.y1 && !chest; y++) for (let x = hall.x0; x <= hall.x1 && !chest; x++) if (g.world.get(x, y) === T.CHEST) chest = [x, y];
    expect(chest).not.toBeNull();
    expect(inHall(g.world, chest![0], chest![1])).toBe(true);
    expect(inHall(g.world, g.world.padX, g.world.padY)).toBe(false);
    g.drainEvents();
    expect(g.openChestAt(chest![0], chest![1])).toBe(true);
    const events: GameEvent[] = g.drainEvents();
    expect(events.some((e) => e.t === 'chest' && e.hall)).toBe(true);
    expect(events.some((e) => e.t === 'award' && e.id === 'salvage1')).toBe(true);
    const back = parseSave(serializeSave(g.toSave()));
    expect(back.awards.done).toContain('salvage1');
  });
});

describe('dune vault find: the Dunegold paint', () => {
  it('only a vault chest unlocks Sand delver and its paint, and it survives a save', () => {
    const aw = newAwards();
    countEvent(aw, { t: 'chest', x: 1, y: 1, items: 3 });
    countEvent(aw, { t: 'chest', x: 1, y: 1, items: 3, hall: true });
    checkAwards(aw);
    expect(unlockedPaints(aw).map((p) => p.id)).not.toContain('dunegold');
    countEvent(aw, { t: 'chest', x: 1, y: 1, items: 3, vault: true });
    expect(checkAwards(aw).map((d) => d.id)).toContain('vault1');
    expect(unlockedPaints(aw).map((p) => p.id)).toContain('dunegold');
    expect(paintNews('vault1')).toBe('. Dunegold paint unlocked (inventory)');
  });

  it('opening a generated vault chest flags the event', () => {
    const g = new Game(defaultSave());
    const v = g.world.structures.find((s) => s.kind === 'vault');
    if (!v) return; // seed without a dune sea
    let chest: [number, number] | null = null;
    for (let y = v.y0; y <= v.y1 && !chest; y++) for (let x = v.x0; x <= v.x1 && !chest; x++) if (g.world.get(x, y) === T.CHEST) chest = [x, y];
    expect(chest).not.toBeNull();
    expect(inVault(g.world, chest![0], chest![1])).toBe(true);
    expect(inVault(g.world, g.world.padX, g.world.padY)).toBe(false);
    g.drainEvents();
    g.openChestAt(chest![0], chest![1]);
    const events: GameEvent[] = g.drainEvents();
    expect(events.some((e) => e.t === 'chest' && e.vault)).toBe(true);
    expect(parseSave(serializeSave(g.toSave())).awards.done).toContain('vault1');
  });
});
