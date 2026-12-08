import { describe, expect, it } from 'vitest';
import { B } from '../src/sim/biomes';
import { ENEMIES, makeEnemy } from '../src/sim/enemies';
import { FIXED_DT, Game, NO_CONTROLS, type Shot } from '../src/sim/game';
import { LODE, fieldCatches, fieldUp, spinShare, stepLodestone } from '../src/sim/lodestone';
import { defaultSave } from '../src/sim/save';
import { SQUADS } from '../src/sim/squad';
import { T } from '../src/sim/tiles';

const run = (e: ReturnType<typeof makeEnemy>, secs: number, near = true) => {
  for (let t = 0; t < secs; t += FIXED_DT) stepLodestone(e, FIXED_DT, near);
};

/** A flat room deep underground: player in the middle, a rooted-still crab to the right, field forced up. */
function room() {
  const s = defaultSave();
  s.met = Object.keys(ENEMIES) as typeof s.met;
  const g = new Game(s);
  const x = g.world.padX + 150;
  const y = g.world.padY + 40;
  for (let i = -14; i <= 14; i++) {
    for (let yy = y - 7; yy < y; yy++) g.world.set(x + i, yy, T.AIR);
    g.world.set(x + i, y, T.BEDROCK);
  }
  g.body.x = x - 3.5;
  g.body.y = y;
  const e = makeEnemy(1, 'lodestone', x + 3.5, y - 0.001);
  e.magT = LODE.charge;
  g.enemies = [e];
  (g as unknown as { spawnCd: number }).spawnCd = 99;
  return { g, e, x, y };
}

const bolt = (x: number, y: number, extra: Partial<Shot> = {}): Shot => ({ x, y, vx: 20, vy: 0, life: 1, dmg: 8, ...extra });
const steps = (g: Game, secs: number) => {
  for (let t = 0; t < secs; t += FIXED_DT) g.step(FIXED_DT, NO_CONTROLS);
};

describe('lodestone crab', () => {
  it('is a Rust Wastes native that shelters a sentry', () => {
    expect(ENEMIES.lodestone.biome).toBe(B.WASTES);
    expect(SQUADS.some((q) => q.kinds.includes('lodestone') && q.kinds.includes('sentry'))).toBe(true);
  });

  it('spins up, holds the field, then drops it for a gap you can shoot into', () => {
    const e = makeEnemy(1, 'lodestone', 10, 10);
    run(e, 1, false);
    expect(e.magT).toBeUndefined();
    run(e, LODE.charge / 2);
    expect(fieldUp(e)).toBe(false);
    expect(spinShare(e)).toBeGreaterThan(0.3);
    run(e, LODE.charge);
    expect(fieldUp(e)).toBe(true);
    expect(fieldCatches(e, 10 + LODE.radius - 0.1, 10 - LODE.core)).toBe(true);
    expect(fieldCatches(e, 10 + LODE.radius + 0.1, 10 - LODE.core)).toBe(false);
    run(e, LODE.up);
    expect(fieldUp(e)).toBe(false);
    expect(LODE.rest).toBeGreaterThanOrEqual(2);
  });

  it('swallows bolts, even a piercing slug, and shelters a friend beside it', () => {
    const { g, e, x, y } = room();
    const friend = makeEnemy(2, 'crawler', x + 4.8, y - 0.001);
    g.enemies.push(friend);
    const hp = [e.hp, friend.hp];
    g.shots = [bolt(x - 1, y - 0.4), bolt(x - 1, y - 0.9, { pierce: true, hit: [] })];
    steps(g, 0.5);
    expect(g.shots).toHaveLength(0);
    expect([e.hp, friend.hp]).toEqual(hp);
  });

  it('lets bolts through while the field is down, and never stops a bomb', () => {
    const a = room();
    a.e.magT = undefined;
    a.e.magCd = 5;
    a.g.shots = [bolt(a.x, a.y - 0.4)];
    steps(a.g, 0.4);
    expect(a.e.hp).toBeLessThan(ENEMIES.lodestone.hp);
    const b = room();
    b.g.shots = [bolt(b.x + 1, b.y - 1.2, { bomb: true, vx: 13, vy: 0 })];
    steps(b.g, 0.6);
    expect(b.e.hp).toBeLessThan(ENEMIES.lodestone.hp);
  });
});
