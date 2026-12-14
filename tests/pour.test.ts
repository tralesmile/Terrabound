import { describe, expect, it } from 'vitest';
import { FIXED_DT, Game, NO_CONTROLS } from '../src/sim/game';
import { POUR, stepPour, type PourMeter } from '../src/sim/falling';
import { defaultSave } from '../src/sim/save';
import { T } from '../src/sim/tiles';

describe('sand pour cue', () => {
  it('speaks once when a trickle turns into a pour, then rests', () => {
    const m: PourMeter = { ages: [], quiet: 0 };
    for (let i = 1; i < POUR.grains; i++) expect(stepPour(m, 1, 0.45)).toBe(false);
    expect(stepPour(m, 1, 0.45)).toBe(true);
    for (let i = 0; i < 8; i++) expect(stepPour(m, 1, 0.45)).toBe(false);
    // Rested: a fresh burst is announced again.
    stepPour(m, 0, POUR.cooldown);
    expect(stepPour(m, POUR.grains, FIXED_DT)).toBe(true);
  });

  it('forgets old drops, so single blocks now and then stay quiet', () => {
    const m: PourMeter = { ages: [], quiet: 0 };
    for (let i = 0; i < 40; i++) expect(stepPour(m, 1, POUR.window / 2)).toBe(false);
  });

  it('a tall undermined drift pours in the game, a single block does not', () => {
    const count = (height: number): number => {
      const g = new Game(defaultSave());
      const x = g.world.padX + 150;
      const y = g.world.padY + 60;
      for (let i = -3; i <= 3; i++) for (let yy = y - 14; yy <= y + 6; yy++) g.world.set(x + i, yy, yy === y + 6 ? T.BEDROCK : T.AIR);
      g.world.set(x, y, T.BEDROCK);
      for (let k = 1; k <= height; k++) g.world.set(x, y - k, T.DUNE);
      g.body.x = x + 40;
      g.enemies = [];
      g.world.set(x, y, T.AIR);
      (g as unknown as { loosen(a: number, b: number): void }).loosen(x, y);
      let pours = 0;
      for (let i = 0; i < Math.round(8 / FIXED_DT); i++) {
        (g as unknown as { spawnCd: number }).spawnCd = 99;
        g.step(FIXED_DT, NO_CONTROLS);
        pours += g.drainEvents().filter((e) => e.t === 'pour').length;
      }
      return pours;
    };
    expect(count(1)).toBe(0);
    expect(count(9)).toBe(1);
  });
});
