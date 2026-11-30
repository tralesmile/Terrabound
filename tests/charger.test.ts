import { describe, expect, it } from 'vitest';
import { World } from '../src/sim/world';
import { T } from '../src/sim/tiles';
import { B } from '../src/sim/biomes';
import { ENEMIES, makeEnemy, spawnableKinds, stepEnemy, type Enemy } from '../src/sim/enemies';
import { RAM, chargeHarmless, chargeLane, chargeWindup } from '../src/sim/charger';
import { Game, NO_CONTROLS } from '../src/sim/game';
import { defaultSave } from '../src/sim/save';

const DT = 1 / 60;
function flat(wall?: number, tall = 4): World {
  const w = new World(60, 40, 3);
  for (let y = 0; y < 40; y++) for (let x = 0; x < 60; x++) w.set(x, y, y >= 30 || (x === wall && y >= 30 - tall) ? T.RUST : T.AIR);
  return w;
}
const ram = (x = 20.5): Enemy => makeEnemy(1, 'ram', x, 30);
const run = (w: World, e: Enemy, t: number, px: number, py = 30): void => {
  for (let i = 0; i < Math.round(t / DT); i++) stepEnemy(w, e, DT, px, py);
};

describe('shard ram', () => {
  it('lives only in the Crystal Flats', () => {
    expect(spawnableKinds(20, B.CRYSTAL)).toContain('ram');
    expect(spawnableKinds(20, B.WASTES)).not.toContain('ram');
    expect(spawnableKinds(5, B.CRYSTAL)).not.toContain('ram');
  });

  it('paws in place for at least 0.4 s before it moves', () => {
    const w = flat();
    const e = ram();
    run(w, e, DT, 26);
    expect(e.pawed).toBe(true);
    expect(RAM.windup).toBeGreaterThanOrEqual(0.4);
    run(w, e, RAM.windup - 0.1, 26);
    expect(e.x).toBeCloseTo(20.5, 5);
    expect(chargeWindup(e)).toBeGreaterThan(0.7);
    expect(e.rushT).toBeUndefined();
  });

  it('runs straight past the spot and never turns, even when the player moves behind it', () => {
    const w = flat();
    const e = ram();
    run(w, e, RAM.windup + 0.2, 26);
    expect(e.rushT).toBeDefined();
    const x = e.x;
    run(w, e, 0.3, 10);
    expect(e.dir).toBe(1);
    expect(e.x).toBeGreaterThan(x + 2.5);
  });

  it('a hit does not knock it off its run', () => {
    const w = flat();
    const e = ram();
    run(w, e, RAM.windup + 0.1, 26);
    e.vx = -8;
    const x = e.x;
    run(w, e, 0.1, 26);
    expect(e.x).toBeGreaterThan(x + 0.8);
  });

  it('a one-block wall stops it cold and leaves it dazed, then it recovers', () => {
    const w = flat(27, 1);
    const e = ram();
    let crashed = false;
    for (let i = 0; i < 120 && !crashed; i++) {
      stepEnemy(w, e, DT, 26, 30);
      crashed = !!e.crashed;
    }
    expect(crashed).toBe(true);
    expect(e.x).toBeLessThan(27);
    expect(e.stunT).toBeCloseTo(RAM.crash, 2);
    expect(chargeHarmless(e)).toBe(true);
    const x = e.x;
    run(w, e, RAM.crash - 0.1, 22);
    expect(e.x).toBeCloseTo(x, 5);
    run(w, e, 0.5, 22);
    expect(chargeHarmless(e)).toBe(false);
  });

  it('in the open it runs out of breath with only a short daze and no crash', () => {
    const w = flat();
    const e = ram();
    run(w, e, RAM.windup + RAM.rush + 0.05, 26);
    expect(e.crashed).toBeFalsy();
    expect(e.stunT).toBeGreaterThan(0);
    expect(e.stunT).toBeLessThanOrEqual(RAM.skid);
    expect(e.chargeCd).toBeGreaterThan(1);
    expect(e.x - 20.5).toBeGreaterThan(8);
  });

  it('does not charge when the player is too close, too far or not level', () => {
    for (const [px, py] of [[21.5, 30], [31, 30], [26, 27]] as const) {
      const e = ram();
      run(flat(), e, DT * 2, px, py);
      expect(e.pawT).toBeUndefined();
    }
  });

  it('the drawn lane ends at the first wall, both ways, and never exceeds a full breath', () => {
    const half = ENEMIES.ram.halfW;
    const full = RAM.speed * RAM.rush + half;
    expect(chargeLane(flat(), 20.5, 30, half, 0.7, 1)).toBeCloseTo(full, 5);
    expect(20.5 + chargeLane(flat(25, 1), 20.5, 30, half, 0.7, 1)).toBeCloseTo(25, 5);
    expect(20.5 - chargeLane(flat(15, 1), 20.5, 30, half, 0.7, -1)).toBeCloseTo(16, 5);
  });

  it('hits harder mid-charge than when it bumps into you, and not at all while dazed', () => {
    const hurtBy = (set: Partial<Enemy>): number => {
      const g = new Game(defaultSave());
      // Away from the pad: it is a safe zone.
      g.body.x = g.world.padX + 60;
      g.body.y = 30;
      for (let y = 20; y < 36; y++) for (let x = Math.floor(g.body.x) - 8; x <= g.body.x + 8; x++) g.world.set(x, y, y >= 30 ? T.RUST : T.AIR);
      const e = Object.assign(makeEnemy(900, 'ram', g.body.x, 30), set);
      g.enemies = [e];
      const hp = g.hp;
      g.step(DT, NO_CONTROLS);
      return hp - g.hp;
    };
    const walking = hurtBy({ chargeCd: 5 });
    const charging = hurtBy({ rushT: 0.2 });
    expect(walking).toBeGreaterThan(0);
    expect(charging).toBeGreaterThan(walking * 1.5);
    expect(hurtBy({ stunT: 1 })).toBe(0);
  });
});
