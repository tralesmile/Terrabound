import { describe, expect, it } from 'vitest';
import { Game } from '../src/sim/game';
import { REBOOT, canReboot, seedEcho } from '../src/sim/reboot';
import { SAVE_VERSION, defaultSave, parseSave, serializeSave } from '../src/sim/save';
import { T } from '../src/sim/tiles';
import { derive, upgradesFor } from '../src/sim/upgrades';
import { generateWorld } from '../src/sim/world';

const count = (tiles: ArrayLike<number>): number => Array.from(tiles).filter((t) => t === T.ECHO).length;

describe('reboot phase', () => {
  it('unlocks with the Logic Warden and only once', () => {
    expect(canReboot([], false)).toBe(false);
    expect(canReboot(['warden'], false)).toBe(true);
    expect(canReboot(['warden'], true)).toBe(false);
  });

  it('seeds echo deep only, deterministically, sparing edits', () => {
    const a = generateWorld(7);
    const b = generateWorld(7);
    expect(count(a.tiles)).toBe(0);
    const n = seedEcho(a);
    expect(n).toBeGreaterThan(200);
    expect(seedEcho(b)).toBe(n);
    expect(b.tiles).toEqual(a.tiles);
    expect(a.edits.size).toBe(0);
    for (let i = 0; i < a.tiles.length; i++) if (a.tiles[i] === T.ECHO) expect(Math.floor(i / a.w)).toBeGreaterThanOrEqual(a.padY + REBOOT.minDepth);
    const c = generateWorld(7);
    const first = a.tiles.indexOf(T.ECHO);
    c.set(first % c.w, Math.floor(first / c.w), T.AIR);
    seedEcho(c);
    expect(c.tiles[first]).toBe(T.AIR);
  });

  it('starts from the pad, survives a reload and stays off shared-code worlds', () => {
    expect(new Game(defaultSave(11)).startReboot()).toBe(false);
    const g = new Game({ ...defaultSave(11), bosses: ['warden'] });
    expect(g.startReboot()).toBe(true);
    expect(g.startReboot()).toBe(false);
    expect(count(g.world.tiles)).toBeGreaterThan(0);
    const back = parseSave(serializeSave(g.toSave()));
    expect(back.reboot).toBe(true);
    expect(count(new Game(back).world.tiles)).toBe(count(g.world.tiles));
    const shared = new Game({ ...back, worldSeed: 1234, world: null });
    expect(shared.rebootOn).toBe(false);
    expect(count(shared.world.tiles)).toBe(0);
  });

  it('gates the Echo core upgrade and adds battery and health', () => {
    expect(upgradesFor(false).some((u) => u.id === 'echo')).toBe(false);
    expect(upgradesFor(true).some((u) => u.id === 'echo')).toBe(true);
    expect(derive({ echo: 2 }).maxBattery).toBe(derive({}).maxBattery + 90);
    expect(derive({ echo: 2 }).maxHp).toBe(derive({}).maxHp + 20);
  });

  it('loads a v35 save as not rebooted', () => {
    const old = JSON.parse(serializeSave(defaultSave(3))) as Record<string, unknown>;
    delete old.reboot;
    old.v = 35;
    const s = parseSave(JSON.stringify(old));
    expect(s.v).toBe(SAVE_VERSION);
    expect(s.reboot).toBe(false);
  });
});
