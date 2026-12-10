import { describe, expect, it } from 'vitest';
import { FIXED_DT, Game } from '../src/sim/game';
import { ENEMIES, makeEnemy, spawnableKinds, stepEnemy } from '../src/sim/enemies';
import { CAPLING, caplingSpot, gardenCaps } from '../src/sim/spores';
import { defaultSave } from '../src/sim/save';
import { B } from '../src/sim/biomes';
import { T } from '../src/sim/tiles';
import { CREATURE_NOTES as CODEX_TEXT } from '../src/sim/codex';
import { ENEMY_LOOKS } from '../src/render/sprites';

/** An open hall far from the pad, floored with bedrock; `caps` lists x offsets that become spore caps. */
function hall(caps: number[]): { g: Game; x: number; y: number } {
  const s = defaultSave();
  s.met = Object.keys(ENEMIES) as typeof s.met;
  const g = new Game(s);
  const x = g.world.padX + 150;
  const y = g.world.padY + 40;
  // Wild gardens nearby would leak into the test: turn every cap around the hall into rock first.
  for (let i = -40; i <= 40; i++) for (let yy = y - 30; yy <= y + 30; yy++) if (g.world.get(x + i, yy) === T.SPORE) g.world.set(x + i, yy, T.BEDROCK);
  for (let i = -30; i <= 30; i++) {
    for (let yy = y - 9; yy < y; yy++) g.world.set(x + i, yy, T.AIR);
    g.world.set(x + i, y, T.BEDROCK);
  }
  for (const c of caps) g.world.set(x + c, y, T.SPORE);
  g.body.x = x + 0.5;
  g.body.y = y;
  g.enemies = [];
  return { g, x, y };
}

/** Highest point (smallest y) a capling standing at x+dx reaches in 3 s with the player near. */
function peak(onCap: boolean): number {
  const { g, x, y } = hall(onCap ? [-3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8] : []);
  const e = makeEnemy(1, 'capling', x + 4.5, y - 0.001);
  let top = e.y;
  for (let i = 0; i < Math.round(3 / FIXED_DT); i++) {
    stepEnemy(g.world, e, FIXED_DT, x + 0.5, y);
    top = Math.min(top, e.y);
  }
  return y - top;
}

describe('capling (Fungal Caverns native)', () => {
  it('only spawns near a spore garden, never as a night flier', () => {
    for (const b of [B.WASTES, B.JUNGLE, B.CRYSTAL, B.ASH, B.FROST]) {
      expect(spawnableKinds(30, b)).not.toContain('capling');
      expect(spawnableKinds(30, b, false, true)).toContain('capling');
      expect(spawnableKinds(30, b, true, true)).not.toContain('capling');
    }
    expect(spawnableKinds(ENEMIES.capling.minDepth - 1, B.WASTES, false, true)).not.toContain('capling');
  });

  it('finds caps with headroom and never picks one right next to the player', () => {
    const { g, x, y } = hall([2, 8, -10]);
    expect(gardenCaps(g.world, x + 0.5, y, CAPLING.reach).length).toBe(3);
    for (const roll of [0, 0.3, 0.6, 0.99]) {
      const c = caplingSpot(g.world, x + 0.5, y, roll)!;
      expect(Math.abs(c.x + 0.5 - (x + 0.5))).toBeGreaterThanOrEqual(CAPLING.minGap);
      expect(g.world.get(c.x, c.y)).toBe(T.SPORE);
    }
    const bare = hall([]);
    expect(caplingSpot(bare.g.world, bare.x + 0.5, bare.y, 0.5)).toBeNull();
  });

  it('springs much higher off a spore cap than off rock', () => {
    const rock = peak(false);
    const cap = peak(true);
    expect(rock).toBeGreaterThan(0.5);
    expect(cap).toBeGreaterThan(rock * 1.8);
  });

  it('the spawner puts caplings on caps, and never without a garden', () => {
    const { g, x } = hall([9, 10, 11, -12, -13]);
    let seen = 0;
    for (let i = 0; i < 400; i++) {
      g.enemies = [];
      const e = g.trySpawn();
      if (e?.kind !== 'capling') continue;
      seen++;
      expect(g.world.get(Math.floor(e.x), Math.floor(e.y + 0.02))).toBe(T.SPORE);
      expect(Math.abs(e.x - (x + 0.5))).toBeGreaterThanOrEqual(CAPLING.minGap);
    }
    expect(seen).toBeGreaterThan(0);
    const bare = hall([]);
    for (let i = 0; i < 400; i++) {
      bare.g.enemies = [];
      expect(bare.g.trySpawn()?.kind).not.toBe('capling');
    }
  });

  it('has a codex line and its own glowing look', () => {
    expect(CODEX_TEXT.capling).toMatch(/cap/i);
    expect(ENEMY_LOOKS.capling.sprite).toBe('capling');
    expect(ENEMY_LOOKS.capling.remap?.e).toBeDefined();
  });
});
