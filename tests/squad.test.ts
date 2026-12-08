import { describe, expect, it } from 'vitest';
import { FIXED_DT, Game, MAX_ENEMIES, NO_CONTROLS, type GameEvent } from '../src/sim/game';
import { ENEMIES, makeEnemy, spawnableKinds, type EnemyKind } from '../src/sim/enemies';
import { SQUAD, SQUADS, squadMate, squadsFor } from '../src/sim/squad';
import { defaultSave } from '../src/sim/save';
import { B } from '../src/sim/biomes';
import { T } from '../src/sim/tiles';

const all = Object.keys(ENEMIES) as EnemyKind[];

/** A long dark hall deep under a Crystal Flats column, with every kind met. */
function hall(met: EnemyKind[] = all): Game {
  const s = defaultSave();
  s.met = [...met];
  const g = new Game(s);
  const x = g.world.biome.indexOf(B.CRYSTAL, 40) + 40;
  const y = g.world.padY + 60;
  for (let i = -30; i <= 30; i++) {
    g.world.biome[x + i] = B.CRYSTAL;
    for (let yy = y - 5; yy < y; yy++) g.world.set(x + i, yy, T.AIR);
    g.world.set(x + i, y, T.BEDROCK);
  }
  g.body.x = x + 0.5;
  g.body.y = y;
  g.drainEvents();
  return g;
}

/** Spawn until a pair appears (clearing lone spawns), or give up. */
function pairUp(g: Game, tries = 600): boolean {
  for (let i = 0; i < tries; i++) {
    g.enemies = [];
    g.trySpawn();
    if (g.enemies.length === 2) return true;
  }
  return false;
}

describe('hunting pairs', () => {
  it('every pair is two different hostile kinds with a short tip', () => {
    for (const d of SQUADS) {
      expect(d.kinds[0]).not.toBe(d.kinds[1]);
      for (const k of d.kinds) {
        expect(ENEMIES[k].passive).toBeFalsy();
        expect(ENEMIES[k].brood).toBeFalsy();
      }
      expect(d.tip.length).toBeLessThanOrEqual(50);
    }
  });

  it('every pair can really meet somewhere', () => {
    for (const d of SQUADS) {
      const biomes = Object.values(B) as number[];
      expect(biomes.some((b) => d.kinds.every((k) => spawnableKinds(80, b).includes(k)))).toBe(true);
    }
  });

  it('needs both kinds met and both allowed here', () => {
    expect(squadsFor('ram', ['ram', 'tender'], ['ram', 'tender']).map((p) => p.partner)).toEqual(['tender']);
    expect(squadsFor('ram', ['ram', 'tender'], ['ram'])).toEqual([]);
    expect(squadsFor('ram', ['ram'], ['ram', 'tender'])).toEqual([]);
  });

  it('spawns a linked pair away from the player, in open space', () => {
    const g = hall();
    expect(pairUp(g)).toBe(true);
    const [a, b] = g.enemies;
    expect(squadMate(a, g.enemies)).toBe(b);
    expect(squadMate(b, g.enemies)).toBe(a);
    expect(Math.abs(b.x - g.body.x)).toBeGreaterThanOrEqual(7);
    expect(g.world.isSolid(Math.floor(b.x), Math.floor(b.y - 0.5))).toBe(false);
  });

  it('never pairs kinds a fresh save has not met', () => {
    expect(pairUp(hall([]), 200)).toBe(false);
  });

  it('keeps one pair at a time, rests, and stays under the enemy cap', () => {
    const g = hall();
    expect(pairUp(g)).toBe(true);
    const first = [...g.enemies];
    for (let i = 0; i < 400; i++) g.trySpawn();
    expect(g.enemies.filter((e) => e.squad !== undefined)).toEqual(first);
    expect(g.enemies.length).toBeLessThanOrEqual(MAX_ENEMIES);
    // The rest also holds after the pair is gone.
    expect(pairUp(g, 100)).toBe(false);
    expect(SQUAD.rest).toBeGreaterThan(30);
  });

  it('names the pair once when it comes into view, and the tag ends when one falls', () => {
    const g = hall();
    const a = makeEnemy(1, 'ram', g.body.x + 6, g.body.y - 0.001);
    const b = makeEnemy(2, 'tender', g.body.x + 8, g.body.y - 1.5);
    a.squad = b.squad = 1;
    g.enemies = [a, b];
    const seen: GameEvent[] = [];
    for (let i = 0; i < 30; i++) {
      g.step(FIXED_DT, NO_CONTROLS);
      seen.push(...g.drainEvents().filter((e) => e.t === 'squadspot'));
    }
    expect(seen).toHaveLength(1);
    b.hp = 0;
    expect(squadMate(a, g.enemies)).toBeNull();
  });
});
