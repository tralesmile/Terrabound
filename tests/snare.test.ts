import { describe, expect, it } from 'vitest';
import { FIXED_DT, Game, NO_CONTROLS, type GameEvent } from '../src/sim/game';
import { ENEMIES, makeEnemy, spawnableKinds, type Enemy } from '../src/sim/enemies';
import { SNARE, snareCatches, stepSnare } from '../src/sim/snare';
import { eliteEligible } from '../src/sim/elite';
import { defaultSave } from '../src/sim/save';
import { B } from '../src/sim/biomes';
import { BODY_H } from '../src/sim/physics';
import { T } from '../src/sim/tiles';

/** The player in an open hall far from the pad with a snare bloom `dx` tiles to the right. */
function hall(dx: number, taught = true): { g: Game; bloom: Enemy; x: number; y: number } {
  const s = defaultSave();
  if (taught) s.met = Object.keys(ENEMIES) as typeof s.met;
  const g = new Game(s);
  const x = g.world.padX + 150;
  const y = g.world.padY + 40;
  for (let i = -30; i <= 30; i++) {
    for (let yy = y - 7; yy < y; yy++) g.world.set(x + i, yy, T.AIR);
    g.world.set(x + i, y, T.BEDROCK);
  }
  g.body.x = x + 0.5;
  g.body.y = y;
  const bloom = makeEnemy(1, 'snare', x + 0.5 + dx, y - 0.001);
  g.enemies = [bloom];
  g.drainEvents();
  return { g, bloom, x, y };
}

/** Run with a quiet spawner; `ctl` lets a test walk. */
function run(g: Game, seconds: number, ctl: Partial<typeof NO_CONTROLS> = {}, each?: () => void): { events: GameEvent[]; hurt: number } {
  const events: GameEvent[] = [];
  let hurt = 0;
  for (let i = 0; i < Math.round(seconds / FIXED_DT); i++) {
    (g as unknown as { spawnCd: number }).spawnCd = 99;
    g.hp = g.derived.maxHp;
    g.step(FIXED_DT, { ...NO_CONTROLS, ...ctl });
    hurt += g.derived.maxHp - g.hp;
    events.push(...g.drainEvents());
    each?.();
  }
  return { events, hurt };
}

describe('snare bloom', () => {
  it('lives only in the Overgrown Ruins, never moves, bites or rolls elite', () => {
    expect(spawnableKinds(40, B.JUNGLE)).toContain('snare');
    for (const b of [B.WASTES, B.CRYSTAL, B.ASH, B.FROST]) expect(spawnableKinds(40, b)).not.toContain('snare');
    expect(spawnableKinds(ENEMIES.snare.minDepth - 1, B.JUNGLE)).not.toContain('snare');
    expect(ENEMIES.snare.contact).toBe(0);
    expect(eliteEligible('snare', ['snare'])).toBe(false);
  });

  it('marks the spot, holds the tell, and misses anyone who left the ring', () => {
    expect(SNARE.windup).toBeGreaterThanOrEqual(0.4);
    const e = makeEnemy(1, 'snare', 10, 10);
    expect(stepSnare(e, FIXED_DT, 5, 9, 5, true)).toBe(false);
    expect(e.marked).toBe(true);
    expect(snareCatches(e, 5 + SNARE.catch - 0.01, 9)).toBe(true);
    expect(snareCatches(e, 5 + SNARE.catch + 0.01, 9)).toBe(false);
    for (let t = 0; t < SNARE.windup + 0.1; t += FIXED_DT) expect(stepSnare(e, FIXED_DT, 3, 9, 7, true)).toBe(false);
    expect(e.lashed).toBe(true);
    expect(e.haulT).toBeUndefined();
    expect(e.snareCd).toBeGreaterThan(0);
  });

  it('hauls a player who stands still toward the flower, stinging once', () => {
    const { g, bloom } = hall(5);
    const from = g.body.x;
    const { events, hurt } = run(g, SNARE.windup + SNARE.haul + 0.2);
    expect(events.some((e) => e.t === 'snaremark')).toBe(true);
    expect(events.find((e) => e.t === 'snarelash')).toMatchObject({ caught: true });
    expect(g.body.x - from).toBeGreaterThan(2);
    expect(g.body.x).toBeLessThan(bloom.x);
    expect(hurt).toBeGreaterThan(0);
    expect(hurt).toBeLessThanOrEqual(SNARE.dmg);
    expect(bloom.haulT).toBeUndefined();
  });

  it('is dodged by walking out of the ring', () => {
    const { g } = hall(4);
    run(g, FIXED_DT);
    const { events, hurt } = run(g, SNARE.windup + 0.1, { moveX: -1 });
    expect(events.find((e) => e.t === 'snarelash')).toMatchObject({ caught: false });
    expect(hurt).toBe(0);
  });

  it('lets go when the bloom is hit or a wall cuts the vine', () => {
    for (const cut of ['hit', 'wall'] as const) {
      const { g, bloom, x, y } = hall(5);
      run(g, SNARE.windup + 0.08);
      expect(bloom.haulT).toBeDefined();
      if (cut === 'hit') bloom.iframes = 0.15;
      else for (let yy = y - 7; yy < y; yy++) g.world.set(x + 3, yy, T.BEDROCK);
      run(g, FIXED_DT * 2);
      expect(bloom.haulT, cut).toBeUndefined();
    }
  });

  it('teaches with a first catch that neither stings nor drags', () => {
    const { g, bloom } = hall(5, false);
    bloom.teach = true;
    const from = g.body.x;
    const { hurt } = run(g, SNARE.windup + SNARE.haul);
    expect(hurt).toBe(0);
    expect(g.body.x - from).toBeLessThan(0.5);
  });

  it('is marked at the body middle', () => {
    const { g, bloom, y } = hall(5);
    run(g, FIXED_DT * 2);
    expect(bloom.markY).toBeCloseTo(y - BODY_H / 2, 1);
  });
});
