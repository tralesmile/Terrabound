import { describe, expect, it } from 'vitest';
import { ECHO_DELAY, FIXED_DT, Game, NO_CONTROLS, type GameEvent } from '../src/sim/game';
import { BEATS_PER_BAR, composeBar, type Mood } from '../src/platform/composer';
import { GEAR, gearFor, gearStats } from '../src/sim/gear';
import { CHEST_WEAPONS } from '../src/sim/loot';
import { makeEnemy } from '../src/sim/enemies';
import { defaultSave } from '../src/sim/save';
import { T } from '../src/sim/tiles';

describe('echo edge', () => {
  it('is listed only in a rebooted world or once owned, and never found in chests', () => {
    const none = (): boolean => false;
    expect(gearFor(false, none)).not.toContain('echo_edge');
    expect(gearFor(true, none)).toContain('echo_edge');
    expect(gearFor(false, (id) => id === 'echo_edge')).toContain('echo_edge');
    expect(CHEST_WEAPONS).not.toContain('echo_edge');
    expect(GEAR.echo_edge.cost.echo).toBeGreaterThan(0);
    expect(gearStats({ melee: 'echo_edge' }).echoStrike).toBe(0.5);
    expect(gearStats({ melee: 'energy_blade' }).echoStrike).toBe(0);
  });
});

describe('echo strike', () => {
  const swingAt = (melee: 'energy_blade' | 'echo_edge'): { first: number; second: number; echoes: number } => {
    const save = defaultSave(11);
    save.gear.owned.push('echo_edge');
    save.gear.equip.melee = melee;
    const g = new Game(save);
    const y = g.world.padY + 20;
    for (let dy = -4; dy <= 0; dy++) for (let x = 10; x < 40; x++) g.world.set(x, y + dy, T.AIR);
    for (let x = 10; x < 40; x++) g.world.set(x, y + 1, T.METAL);
    g.body = { x: 14.5, y: y + 1, vx: 0, vy: 0, onGround: true };
    g.facing = 1;
    g.tool = 'blade';
    const e = makeEnemy(1, 'crawler', 15.5, y + 1);
    e.hp = 1000;
    g.enemies = [e];
    let echoes = 0;
    const step = (dig: boolean): void => {
      g.step(FIXED_DT, { ...NO_CONTROLS, dig });
      echoes += g.drainEvents().filter((ev: GameEvent) => ev.t === 'echoswing').length;
    };
    step(true);
    const first = 1000 - e.hp;
    for (let t = 0; t < ECHO_DELAY + 0.2; t += FIXED_DT) step(false);
    return { first, second: 1000 - e.hp - first, echoes };
  };

  it('strikes again for half after the delay; a plain blade does not', () => {
    const echo = swingAt('echo_edge');
    expect(echo.first).toBeGreaterThan(0);
    expect(echo.second).toBe(Math.round(echo.first / 2));
    expect(echo.echoes).toBe(1);
    const plain = swingAt('energy_blade');
    expect(plain.first).toBeGreaterThan(0);
    expect(plain.second).toBe(0);
    expect(plain.echoes).toBe(0);
  });
});

describe('reboot music', () => {
  const base: Mood = { biome: 0, layer: 0, night: false, boss: false };
  it('answers each melody note later and quieter, but leaves boss fights alone', () => {
    let echoed = 0;
    for (let bar = 0; bar < 8; bar++) {
      const dry = composeBar(base, bar);
      const wet = composeBar({ ...base, echo: true }, bar);
      expect(wet.slice(0, dry.length)).toEqual(dry);
      for (const n of wet.slice(dry.length)) expect(n.beat).toBeLessThan(BEATS_PER_BAR);
      echoed += wet.filter((n) => n.voice === 'lead').length - dry.filter((n) => n.voice === 'lead').length;
      expect(composeBar({ ...base, boss: true, echo: true }, bar)).toEqual(composeBar({ ...base, boss: true }, bar));
    }
    expect(echoed).toBeGreaterThan(3);
  });
});
