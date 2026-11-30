import { describe, expect, it } from 'vitest';
import { FIXED_DT, Game, NO_CONTROLS, type GameEvent } from '../src/sim/game';
import { ENEMIES, makeEnemy, spawnableKinds, stepEnemy, type Enemy } from '../src/sim/enemies';
import { NEST, broodRoom, nestSwell, stepNest } from '../src/sim/nest';
import { nestScale } from '../src/render/nestfx';
import { defaultSave } from '../src/sim/save';
import { B } from '../src/sim/biomes';
import { T } from '../src/sim/tiles';

/** A game with the player in a lit-free open hall far from the pad, every kind already met. */
function hall(): { g: Game; x: number; y: number } {
  const s = defaultSave();
  s.met = Object.keys(ENEMIES) as typeof s.met;
  const g = new Game(s);
  const x = g.world.padX + 150;
  const y = g.world.padY + 40;
  for (let dx = -30; dx <= 30; dx++) {
    for (let yy = y - 7; yy < y; yy++) g.world.set(x + dx, yy, T.AIR);
    g.world.set(x + dx, y, T.BEDROCK);
  }
  g.body.x = x + 0.5;
  g.body.y = y;
  g.enemies = [];
  g.drainEvents();
  return { g, x, y };
}

/** Run the game, keeping the spawner quiet and the player alive and unarmed. */
function run(g: Game, seconds: number, each?: () => void): GameEvent[] {
  const seen: GameEvent[] = [];
  for (let i = 0; i < Math.round(seconds / FIXED_DT); i++) {
    (g as unknown as { spawnCd: number }).spawnCd = 99;
    g.hp = g.derived.maxHp;
    g.step(FIXED_DT, NO_CONTROLS);
    seen.push(...g.drainEvents());
    each?.();
  }
  return seen;
}

describe('scrap nest rules', () => {
  const idle = (): Enemy => makeEnemy(1, 'nest', 10, 10);

  it('swells for a readable moment before any gnat comes out', () => {
    expect(NEST.swell).toBeGreaterThanOrEqual(0.4);
    const e = idle();
    let t = 0;
    let swellStart = -1;
    let out = 0;
    while (!out && t < 5) {
      out = stepNest(e, FIXED_DT, true, 0);
      t += FIXED_DT;
      if (swellStart < 0 && e.hatchT !== undefined) swellStart = t;
    }
    expect(out).toBe(NEST.brood);
    expect(t - swellStart).toBeGreaterThanOrEqual(NEST.swell - 0.05);
    expect(nestSwell(e)).toBe(0);
  });

  it('sleeps while nobody is near, caps live gnats and runs dry', () => {
    const e = idle();
    for (let i = 0; i < 600; i++) expect(stepNest(e, FIXED_DT, false, 0)).toBe(0);
    expect(broodRoom(0, NEST.alive)).toBe(0);
    expect(broodRoom(0, NEST.alive - 1)).toBe(1);
    let made = 0;
    for (let i = 0; i < 60 * 120; i++) made += stepNest(e, FIXED_DT, true, 0);
    expect(made).toBe(NEST.total);
  });

  it('bloats as it swells, sags when spent, and rests flat otherwise', () => {
    expect(nestScale(0, false, 0)).toBeNull();
    expect(nestScale(1, false, 0)!.sy).toBeGreaterThan(1.2);
    expect(nestScale(0, true, 0)!.sy).toBeLessThan(1);
  });

  it('the spawner picks nests below their depth but never a loose gnat', () => {
    expect(spawnableKinds(60, B.WASTES)).toContain('nest');
    expect(spawnableKinds(60, B.WASTES)).not.toContain('gnat');
    expect(spawnableKinds(60, B.WASTES, true)).not.toContain('gnat');
    expect(spawnableKinds(ENEMIES.nest.minDepth - 1, B.WASTES)).not.toContain('nest');
  });

  it('never walks, and falls only if its floor goes', () => {
    const { g, x, y } = hall();
    const e = makeEnemy(1, 'nest', x + 8.5, y);
    for (let i = 0; i < 120; i++) stepEnemy(g.world, e, FIXED_DT, x, y);
    expect(e.x).toBe(x + 8.5);
    expect(e.y).toBeCloseTo(y, 4);
  });
});

describe('scrap nest in a dive', () => {
  const place = (g: Game, x: number, y: number): Enemy => {
    const n = makeEnemy(900, 'nest', x, y);
    g.enemies = [n];
    return n;
  };
  const gnats = (g: Game): Enemy[] => g.enemies.filter((e) => e.kind === 'gnat');

  it('releases gnats while you linger, never more than the cap, and announces both beats', () => {
    const { g, x, y } = hall();
    place(g, x + 7.5, y);
    let most = 0;
    const ev = run(g, 12, () => (most = Math.max(most, gnats(g).length)));
    expect(most).toBeGreaterThanOrEqual(2);
    expect(most).toBeLessThanOrEqual(NEST.alive);
    expect(ev.some((e) => e.t === 'nestswell')).toBe(true);
    expect(ev.some((e) => e.t === 'nesthatch')).toBe(true);
  });

  it('stays asleep behind a wall', () => {
    const { g, x, y } = hall();
    for (let yy = y - 7; yy < y; yy++) g.world.set(x + 4, yy, T.BEDROCK);
    place(g, x + 7.5, y);
    run(g, 5);
    expect(gnats(g)).toHaveLength(0);
  });

  it('is not shoved by hits, and breaking it drops loot once while its swarm bursts empty-handed', () => {
    const { g, x, y } = hall();
    const n = place(g, x + 7.5, y);
    run(g, 3);
    expect(gnats(g).length).toBeGreaterThan(0);
    g.damageEnemy(n, 1, 1, 'melee');
    expect(n.vx).toBe(0);
    n.iframes = 0;
    g.drops.length = 0;
    const swarm = gnats(g).length;
    g.damageEnemy(n, 999, 1, 'melee');
    const ev = run(g, 0.3);
    expect(g.enemies).toHaveLength(0);
    expect(ev.filter((e) => e.t === 'enemykill')).toHaveLength(swarm + 1);
    expect(g.drops.map((d) => d.item).sort()).toEqual(['copper_wire', 'crystal', 'iron_scrap']);
  });

  it('a gnat on its own drops nothing, so a nest is no farm', () => {
    const { g, x, y } = hall();
    const e = makeEnemy(5, 'gnat', x + 20, y - 2);
    e.hp = 0;
    g.enemies = [e];
    g.drops.length = 0;
    run(g, FIXED_DT);
    expect(g.drops).toHaveLength(0);
  });

  it('the first gnat a new save meets teaches before it can bite', () => {
    const { g, x, y } = hall();
    (g as unknown as { save: { met: string[] } }).save.met.splice(0);
    place(g, x + 7.5, y);
    let taught = false;
    run(g, 4, () => (taught ||= gnats(g).some((o) => o.teach === true) || g.metKinds.includes('gnat')));
    expect(taught).toBe(true);
  });
});
