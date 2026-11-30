import { describe, expect, it } from 'vitest';
import { FIXED_DT, Game, NO_CONTROLS } from '../src/sim/game';
import { FTUE_STEPS, goalBody } from '../src/sim/ftue';
import { defaultSave } from '../src/sim/save';
import { T } from '../src/sim/tiles';

/**
 * First-session promise: what one short first dive brings home pays for a first upgrade.
 * The player here is as dumb as it gets (drills straight down for 25 s), so real players do better.
 */
function firstDive(seed: number): string[] {
  const s = defaultSave();
  s.seedBase = seed * 7919;
  const g = new Game(s);
  let left = false;
  for (let t = 0; t < 25; t += FIXED_DT) {
    const b = g.body;
    if (!left && Math.abs(b.x - (g.world.padX + 0.5)) < 10.5) {
      g.step(FIXED_DT, { ...NO_CONTROLS, moveX: 1, jump: Math.floor(t * 4) % 2 === 0 });
      continue;
    }
    left = true;
    const bx = Math.floor(b.x);
    const by = Math.floor(b.y);
    const under = g.world.get(bx, by) !== T.AIR;
    g.step(FIXED_DT, { ...NO_CONTROLS, dig: true, aim: { tx: bx, ty: under ? by : by + 1 }, moveX: Math.max(-1, Math.min(1, (bx + 0.5 - b.x) * 6)) });
  }
  g.body.x = g.world.padX + 0.5;
  g.body.y = g.world.padY;
  g.body.vx = g.body.vy = 0;
  g.step(FIXED_DT, NO_CONTROLS);
  return g.affordableUpgrades();
}

describe('first dive pays for a first upgrade', () => {
  it('a 25 second straight-down dive affords something on nearly every seed', () => {
    let ok = 0;
    const seeds = 12;
    for (let seed = 1; seed <= seeds; seed++) if (firstDive(seed).length > 0) ok++;
    process.stdout.write(`first dive: affordable ${ok}/${seeds}\n`);
    expect(ok).toBeGreaterThanOrEqual(11);
  }, 30_000);

  it('the buy step names the ready upgrade, and keeps its plain words otherwise', () => {
    const buy = FTUE_STEPS.find((s) => s.id === 'upgrade')!;
    expect(goalBody(buy, false, 'Battery cell')).toEqual({ text: 'Battery cell is ready! Open the workshop ({shop})', ready: true });
    expect(goalBody(buy, true, 'Battery cell').text).toContain('Tap SHOP');
    expect(goalBody(buy, false, null)).toEqual({ text: buy.text, ready: false });
    const dig = FTUE_STEPS.find((s) => s.id === 'dig')!;
    expect(goalBody(dig, false, 'Battery cell').ready).toBe(false);
  });
});
