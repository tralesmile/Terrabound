import { describe, expect, it } from 'vitest';
import { FIXED_DT, Game, NO_CONTROLS, type GameEvent } from '../src/sim/game';
import { ENEMIES, makeEnemy, spawnableKinds, stepEnemy, type Enemy } from '../src/sim/enemies';
import { SIPHON, hoverDir, siphonTake, stepSiphon } from '../src/sim/siphon';
import { defaultSave } from '../src/sim/save';
import { B } from '../src/sim/biomes';
import { T } from '../src/sim/tiles';

/** The player in an open hall far from the pad with a siphon `dx` tiles to the right. */
function hall(dx: number, taught = true): { g: Game; e: Enemy; x: number; y: number } {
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
  const e = makeEnemy(1, 'siphon', x + 0.5 + dx, y - 0.6);
  g.enemies = [e];
  g.drainEvents();
  return { g, e, x, y };
}

/** Run with a quiet spawner; reports battery lost and health lost. */
function run(g: Game, seconds: number, each?: () => void): { events: GameEvent[]; hurt: number; drained: number } {
  const events: GameEvent[] = [];
  let hurt = 0;
  const start = g.battery;
  for (let i = 0; i < Math.round(seconds / FIXED_DT); i++) {
    (g as unknown as { spawnCd: number }).spawnCd = 99;
    g.hp = g.derived.maxHp;
    g.step(FIXED_DT, NO_CONTROLS);
    hurt += g.derived.maxHp - g.hp;
    events.push(...g.drainEvents());
    each?.();
  }
  return { events, hurt, drained: start - g.battery };
}

/** What the dive clock itself costs over the same time, with nothing about. */
function baseline(seconds: number): number {
  const { g } = hall(3);
  g.enemies = [];
  return run(g, seconds).drained;
}

describe('frost siphon', () => {
  it('lives only in the Frozen Spires, deep, and never joins the night fliers', () => {
    expect(spawnableKinds(40, B.FROST)).toContain('siphon');
    for (const b of [B.WASTES, B.CRYSTAL, B.JUNGLE, B.ASH]) expect(spawnableKinds(40, b)).not.toContain('siphon');
    expect(spawnableKinds(ENEMIES.siphon.minDepth - 1, B.FROST)).not.toContain('siphon');
    expect(spawnableKinds(0, B.FROST, true)).not.toContain('siphon');
    expect(ENEMIES.siphon.contact).toBe(0);
  });

  it('drinks battery, never health, and only after its thread has shown', () => {
    expect(SIPHON.windup).toBeGreaterThanOrEqual(0.4);
    const idle = baseline(SIPHON.windup - 0.1);
    const { g } = hall(3.6);
    const early = run(g, SIPHON.windup - 0.1);
    expect(early.drained).toBeCloseTo(idle, 1);
    expect(early.events.some((ev) => ev.t === 'siphonlink')).toBe(true);
    const later = run(g, SIPHON.drink + 0.4);
    expect(later.hurt).toBe(0);
    expect(later.drained - baseline(SIPHON.drink + 0.4)).toBeCloseTo(SIPHON.rate * SIPHON.drink, 0);
    expect(later.events.filter((ev) => ev.t === 'siphondrink')).toHaveLength(1);
  });

  it('a wall snaps the thread', () => {
    const { g, e, x, y } = hall(3.6);
    run(g, SIPHON.windup + 0.5);
    expect(e.drinkT).toBeDefined();
    for (let yy = y - 7; yy < y; yy++) g.world.set(x + 2, yy, T.BEDROCK);
    const r = run(g, 1);
    expect(e.drinkT).toBeUndefined();
    expect(r.drained).toBeCloseTo(baseline(1), 0);
  });

  it('distance snaps it, and a hit stops it reaching', () => {
    const e = makeEnemy(1, 'siphon', 0, 0);
    stepSiphon(e, FIXED_DT, 4, true);
    expect(e.linkT).toBeDefined();
    stepSiphon(e, FIXED_DT, SIPHON.reach + 0.1, true);
    expect(e.linkT).toBeUndefined();
    const f = makeEnemy(2, 'siphon', 0, 0);
    stepSiphon(f, FIXED_DT, 4, true);
    f.iframes = 0.1;
    stepSiphon(f, FIXED_DT, 4, true);
    expect(f.linkT).toBeUndefined();
    expect(f.siphonCd).toBe(SIPHON.cooldown);
  });

  it('destroying it gives back everything it drank, and drops loot', () => {
    const { g, e } = hall(3.6);
    run(g, SIPHON.windup + 2);
    const taken = e.stolen ?? 0;
    expect(taken).toBeGreaterThan(10);
    const before = g.battery;
    e.hp = 0;
    const r = run(g, FIXED_DT);
    expect(g.battery - before).toBeGreaterThan(taken - 1);
    expect(r.events.some((ev) => ev.t === 'siphonback')).toBe(true);
  });

  it('never drains below the floor', () => {
    expect(siphonTake(100, 100, 1)).toBe(SIPHON.rate);
    expect(siphonTake(100 * SIPHON.floor + 2, 100, 1)).toBeCloseTo(2);
    expect(siphonTake(5, 100, 1)).toBe(0);
  });

  it('the first one a save meets latches and lets go without taking anything', () => {
    const { g, e } = hall(3.6, false);
    e.teach = true;
    const idle = baseline(SIPHON.windup + 1);
    const r = run(g, SIPHON.windup + 1);
    expect(r.drained).toBeCloseTo(idle, 0);
    expect(r.events.some((ev) => ev.t === 'teachtouch')).toBe(true);
  });

  it('hangs back instead of ramming', () => {
    expect(hoverDir(1)).toBe(-1);
    expect(hoverDir(SIPHON.hold)).toBe(0);
    expect(hoverDir(9)).toBe(1);
    const { g, e, y } = hall(1.5);
    for (let i = 0; i < 180; i++) stepEnemy(g.world, e, FIXED_DT, g.body.x, y);
    const d = Math.abs(e.x - g.body.x);
    expect(d).toBeGreaterThan(SIPHON.hold - SIPHON.slack - 0.8);
    expect(d).toBeLessThan(SIPHON.reach);
  });
});
