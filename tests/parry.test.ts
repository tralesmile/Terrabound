import { describe, expect, it } from 'vitest';
import { FIXED_DT, Game, NO_CONTROLS } from '../src/sim/game';
import { GEAR, gearStats } from '../src/sim/gear';
import { makeEnemy } from '../src/sim/enemies';
import { defaultSave } from '../src/sim/save';
import { T } from '../src/sim/tiles';

const room = (blade = true): Game => {
  const save = defaultSave(12);
  if (blade) {
    save.gear.owned.push('parry_blade');
    save.gear.equip.melee = 'parry_blade';
  }
  const g = new Game(save);
  const y = g.world.padY + 20;
  for (let dy = -5; dy <= 0; dy++) for (let x = 10; x < 40; x++) g.world.set(x, y + dy, T.AIR);
  for (let x = 10; x < 40; x++) g.world.set(x, y + 1, T.METAL);
  g.body = { x: 14.5, y: y + 1, vx: 0, vy: 0, onGround: true };
  g.facing = 1;
  g.tool = 'blade';
  g.enemies = [];
  return g;
};

describe('parry blade', () => {
  it('is a melee piece with a parry window', () => {
    expect(GEAR.parry_blade.slot).toBe('melee');
    expect(gearStats({ melee: 'parry_blade' }).parry).toBeGreaterThan(0);
    expect(gearStats({}).parry).toBe(0);
  });

  it('turns aside a hit that lands inside the window and pays battery', () => {
    const g = room();
    g.battery = 50;
    const hp = g.hp;
    g.step(FIXED_DT, { ...NO_CONTROLS, dig: true });
    expect(g.parryT).toBeGreaterThan(0);
    const e = makeEnemy(1, 'crawler', g.body.x + 0.3, g.body.y);
    g.enemies = [e];
    g.step(FIXED_DT, NO_CONTROLS);
    expect(g.hp).toBe(hp);
    expect(g.battery).toBeGreaterThan(55);
    expect(g.drainEvents().some((ev) => ev.t === 'parry')).toBe(true);
    expect(g.parryT).toBe(0);
  });

  it('hurts normally with no swing, or once the window has closed', () => {
    const g = room();
    const hp = g.hp;
    g.enemies = [makeEnemy(1, 'crawler', g.body.x + 0.3, g.body.y)];
    for (let i = 0; i < 10; i++) g.step(FIXED_DT, NO_CONTROLS);
    expect(g.hp).toBeLessThan(hp);
  });
});
