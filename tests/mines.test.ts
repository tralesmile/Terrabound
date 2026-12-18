import { describe, expect, it } from 'vitest';
import { FIXED_DT, Game, NO_CONTROLS } from '../src/sim/game';
import { GEAR, gearStats } from '../src/sim/gear';
import { makeEnemy } from '../src/sim/enemies';
import { MINE, mineTripped, plantMine, type Mine } from '../src/sim/mines';
import { defaultSave } from '../src/sim/save';
import { T } from '../src/sim/tiles';

const room = (): Game => {
  const save = defaultSave(12);
  save.gear.owned.push('mine_layer');
  save.gear.equip.ranged = 'mine_layer';
  const g = new Game(save);
  const y = g.world.padY + 20;
  for (let dy = -6; dy <= 0; dy++) for (let x = 10; x < 40; x++) g.world.set(x, y + dy, T.AIR);
  for (let x = 10; x < 40; x++) g.world.set(x, y + 1, T.METAL);
  g.body = { x: 14.5, y: y + 1, vx: 0, vy: 0, onGround: true };
  g.facing = 1;
  g.tool = 'pistol';
  g.enemies = [];
  return g;
};

describe('mine layer', () => {
  it('is a ranged piece that costs no battery', () => {
    expect(GEAR.mine_layer.slot).toBe('ranged');
    expect(gearStats({ ranged: 'mine_layer' }).ranged).toBe('mine');
  });

  it('keeps at most three mines, recalling the oldest', () => {
    const ms: Mine[] = [];
    for (let i = 0; i < 3; i++) expect(plantMine(ms, i, 0)).toBeUndefined();
    expect(plantMine(ms, 9, 0)?.x).toBe(0);
    expect(ms.length).toBe(MINE.max);
  });

  it('trips only once armed and only for a close foe', () => {
    const m: Mine = { x: 0, y: 0, t: 0 };
    expect(mineTripped(m, [{ x: 0.5, y: 0 }])).toBe(false);
    m.t = MINE.arm;
    expect(mineTripped(m, [{ x: 0.5, y: 0 }])).toBe(true);
    expect(mineTripped(m, [{ x: 5, y: 0 }])).toBe(false);
  });

  it('plants on the floor and blasts a foe that walks over it', () => {
    const g = room();
    g.battery = 50;
    g.step(FIXED_DT, { ...NO_CONTROLS, dig: true });
    for (let i = 0; i < 120 && g.mines.length === 0; i++) g.step(FIXED_DT, NO_CONTROLS);
    expect(g.mines.length).toBe(1);
    expect(g.battery).toBeGreaterThan(48.5);
    const m = g.mines[0];
    for (let i = 0; i < 60; i++) g.step(FIXED_DT, NO_CONTROLS);
    const e = makeEnemy(1, 'crawler', m.x + 0.8, m.y);
    e.hp = 5;
    g.enemies = [e];
    g.step(FIXED_DT, NO_CONTROLS);
    expect(g.mines.length).toBe(0);
    expect(e.hp).toBeLessThanOrEqual(0);
  });
});
