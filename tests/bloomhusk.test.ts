import { describe, it, expect } from 'vitest';
import { HUSK, feedHusk, huskSpots } from '../src/sim/bloomhusk';
import { heartOf } from '../src/sim/bloom';
import { ENEMIES, makeEnemy, spawnableKinds, stepEnemy } from '../src/sim/enemies';
import { Game } from '../src/sim/game';
import { defaultSave } from '../src/sim/save';
import { generateWorld, type World } from '../src/sim/world';
import { T } from '../src/sim/tiles';
import { CREATURE_NOTES as CODEX_TEXT } from '../src/sim/codex';

const heart = (w: World): { x: number; y: number } => heartOf(w.structures.find((s) => s.kind === 'bloom')!);

/** A flat floor of `floor` tiles with open air above, well away from any pocket. */
function hall(w: World, floor: number): { x: number; y: number } {
  const h = heart(w);
  const x = h.x + 40;
  const y = h.y;
  for (let dx = -12; dx <= 12; dx++) {
    for (let dy = 1; dy <= 4; dy++) w.set(x + dx, y - dy, T.AIR);
    w.set(x + dx, y, floor);
  }
  return { x, y };
}

describe('bloom husk (Corrupted Zone native)', () => {
  it('breeds only beside a living pocket, never on the night surface', () => {
    expect(spawnableKinds(60, 0)).not.toContain('husk');
    expect(spawnableKinds(60, 0, false, false, false, false, true)).toContain('husk');
    expect(spawnableKinds(60, 0, true, false, false, false, true)).not.toContain('husk');
    expect(spawnableKinds(ENEMIES.husk.minDepth - 1, 0, false, false, false, false, true)).not.toContain('husk');
    const w = generateWorld(42);
    const h = heart(w);
    const spots = huskSpots(w, h.x + 14, h.y);
    expect(spots.length).toBeGreaterThan(0);
    for (const s of spots) expect(w.get(s.x, s.y + 1)).toBe(T.BLOOM);
    w.set(h.x, h.y, T.AIR);
    expect(huskSpots(w, h.x + 14, h.y)).toEqual([]);
  });

  it('mends on growth, up to full, and not on bare rock', () => {
    const w = generateWorld(42);
    const onBloom = hall(w, T.BLOOM);
    const e = { x: onBloom.x + 0.5, y: onBloom.y - 0.001, hp: 10, maxHp: 32 };
    expect(feedHusk(w, e, 0.4, 0.75, 1)).toBe(true);
    expect(e.hp).toBeCloseTo(10 + HUSK.heal);
    feedHusk(w, e, 0.4, 0.75, 60);
    expect(e.hp).toBe(32);
    const bare = hall(w, T.METAL);
    const f = { x: bare.x + 0.5, y: bare.y - 0.001, hp: 10, maxHp: 32 };
    expect(feedHusk(w, f, 0.4, 0.75, 1)).toBe(false);
    expect(f.hp).toBe(10);
  });

  it('walks faster while fed', () => {
    const walk = (floor: number): number => {
      const w = generateWorld(42);
      const at = hall(w, floor);
      const e = makeEnemy(1, 'husk', at.x - 6 + 0.5, at.y - 0.001);
      e.maxHp = e.hp;
      const x0 = e.x;
      for (let i = 0; i < 30; i++) stepEnemy(w, e, 1 / 30, at.x, at.y);
      return e.x - x0;
    };
    expect(walk(T.BLOOM)).toBeGreaterThan(walk(T.METAL) * 1.4);
  });

  it('the spawner raises husks off the growth, and has a codex line', () => {
    const g = new Game(defaultSave());
    const h = heart(g.world);
    Object.assign(g.body, { x: h.x + 14, y: h.y + 1 });
    let found = null;
    for (let i = 0; i < 80 && !found; i++) {
      g.enemies = [];
      const e = g.trySpawn();
      if (e?.kind === 'husk') found = e;
    }
    expect(found).not.toBeNull();
    expect(g.world.get(Math.floor(found!.x), Math.floor(found!.y) + 1)).toBe(T.BLOOM);
    expect(CODEX_TEXT.husk).toMatch(/bloom/i);
  });
});
