import { describe, expect, it } from 'vitest';
import { World } from '../src/sim/world';
import { T } from '../src/sim/tiles';
import { ENEMIES, makeEnemy, stepEnemy, type Enemy } from '../src/sim/enemies';
import { LEAP, leapHarmless, leapWindup } from '../src/sim/leaper';

const DT = 1 / 60;
function flat(wall?: number): World {
  const w = new World(60, 40, 3);
  for (let y = 0; y < 40; y++) for (let x = 0; x < 60; x++) w.set(x, y, y >= 30 || x === wall ? T.RUST : T.AIR);
  return w;
}
const leaper = (x = 20.5): Enemy => makeEnemy(1, 'leaper', x, 30);
const run = (w: World, e: Enemy, t: number, px: number, py = 30): void => {
  for (let i = 0; i < Math.round(t / DT); i++) stepEnemy(w, e, DT, px, py);
};
const until = (w: World, e: Enemy, px: number, done: () => boolean, max = 3): number => {
  let t = 0;
  while (!done() && t < max) {
    stepEnemy(w, e, DT, px, 30);
    t += DT;
  }
  return t;
};

describe('piston leaper', () => {
  it('stands still for at least 0.4 s with a locked landing spot before it jumps', () => {
    const w = flat();
    const e = leaper();
    run(w, e, DT, 25.5);
    expect(e.coiled).toBe(true);
    expect(e.leapX).toBe(25.5);
    expect(LEAP.windup).toBeGreaterThanOrEqual(0.4);
    // The player walks away during the crouch: the mark does not follow.
    run(w, e, LEAP.windup - 0.1, 28);
    expect(e.leaping).toBeFalsy();
    expect(e.x).toBeCloseTo(20.5, 5);
    expect(e.leapX).toBe(25.5);
    expect(leapWindup(e)).toBeGreaterThan(0.7);
  });

  it('lands on the mark, then sits dazed and harmless before walking again', () => {
    const w = flat();
    const e = leaper();
    until(w, e, 25.5, () => (e.stunT ?? 0) > 0);
    expect(Math.abs(e.x - 25.5)).toBeLessThan(0.4);
    expect(e.y).toBeCloseTo(30, 1);
    expect(e.thudded).toBe(true);
    expect(leapHarmless(e)).toBe(true);
    const x = e.x;
    run(w, e, LEAP.daze - 0.1, 29);
    expect(e.x).toBeCloseTo(x, 5);
    run(w, e, 0.4, 29);
    expect(leapHarmless(e)).toBe(false);
    expect(e.x).toBeGreaterThan(x);
  });

  it('rises about two tiles in the air', () => {
    const w = flat();
    const e = leaper();
    let top = 30;
    for (let i = 0; i < 100; i++) {
      stepEnemy(w, e, DT, 25.5, 30);
      top = Math.min(top, e.y);
    }
    expect(30 - top).toBeGreaterThan(1.7);
    expect(30 - top).toBeLessThan(2.6);
  });

  it('a solid hit during the crouch cancels the pounce and starts the cooldown', () => {
    const w = flat();
    const e = leaper();
    run(w, e, 0.3, 25.5);
    e.vx = -ENEMIES.leaper.speed * 4;
    run(w, e, 0.6, 25.5);
    expect(e.crouchT).toBeUndefined();
    expect(e.leaping).toBeFalsy();
    expect(e.leapCd).toBeGreaterThan(1.5);
  });

  it('only walks when the player is too close, too far or not level', () => {
    for (const [px, py] of [[22, 30], [29.5, 30], [25.5, 26]] as const) {
      const e = leaper();
      run(flat(), e, DT * 2, px, py);
      expect(e.crouchT).toBeUndefined();
    }
  });

  it('a wall in the way stops it short; it still lands and dazes, never inside the wall', () => {
    const w = flat(23);
    for (let y = 0; y < 24; y++) w.set(23, y, T.AIR);
    const e = leaper();
    until(w, e, 25.5, () => (e.stunT ?? 0) > 0);
    expect(e.x).toBeLessThan(23);
    expect(e.stunT).toBeGreaterThan(0);
    expect(e.y).toBeCloseTo(30, 1);
  });
});
