import { describe, expect, it } from 'vitest';
import { ENEMIES, makeEnemy, stepEnemy } from '../src/sim/enemies';
import { HOWLER, blowing, inBreath, inhaleShare, stepHowler } from '../src/sim/howler';
import { B } from '../src/sim/biomes';
import { T } from '../src/sim/tiles';
import { FIXED_DT, Game, NO_CONTROLS } from '../src/sim/game';
import { defaultSave } from '../src/sim/save';
import { SQUADS } from '../src/sim/squad';

const DT = 1 / 60;
const make = () => makeEnemy(1, 'howler', 10, 10);
const run = (e: ReturnType<typeof make>, secs: number, px = 13) => {
  for (let t = 0; t < secs; t += DT) stepHowler(e, DT, px, 10, true);
};

/** A flat room deep underground with the player at the middle and one howler to the right. */
function room(teach = false) {
  const s = defaultSave();
  s.met = teach ? [] : (Object.keys(ENEMIES) as typeof s.met);
  const g = new Game(s);
  const x = g.world.padX + 150;
  const y = g.world.padY + 40;
  for (let i = -14; i <= 14; i++) {
    for (let yy = y - 7; yy < y; yy++) g.world.set(x + i, yy, T.AIR);
    g.world.set(x + i, y, T.BEDROCK);
  }
  g.body.x = x + 0.5;
  g.body.y = y;
  const e = makeEnemy(1, 'howler', x + 3.5, y - 0.001);
  e.teach = teach;
  g.enemies = [e];
  (g as unknown as { spawnCd: number }).spawnCd = 99;
  return { g, e, x, y };
}

const steps = (g: Game, secs: number) => {
  for (let t = 0; t < secs; t += FIXED_DT) g.step(FIXED_DT, NO_CONTROLS);
};

describe('rime howler', () => {
  it('is a Frost native that pairs with the hulk', () => {
    expect(ENEMIES.howler.biome).toBe(B.FROST);
    expect(SQUADS.some((q) => q.kinds.includes('howler') && q.kinds.includes('hulk'))).toBe(true);
  });

  it('warns for a heavy beat, keeps the way it first faced, then rests', () => {
    expect(HOWLER.windup).toBeGreaterThanOrEqual(0.8);
    const e = make();
    run(e, HOWLER.windup - 0.1);
    expect(inhaleShare(e)).toBeGreaterThan(0.8);
    expect(blowing(e)).toBe(false);
    run(e, 0.2, 7);
    expect(e.dir).toBe(1);
    expect(blowing(e)).toBe(true);
    run(e, HOWLER.blow, 7);
    expect(e.howlT).toBeUndefined();
    expect(e.howlCd).toBeGreaterThan(HOWLER.rest - 0.2);
  });

  it('the cone misses behind it, past its reach and over a jump', () => {
    const e = make();
    e.dir = 1;
    expect(inBreath(e, 12, 10, 0.3, 1.6)).toBe(true);
    expect(inBreath(e, 8, 10, 0.3, 1.6)).toBe(false);
    expect(inBreath(e, 10 + HOWLER.reach + 1, 10, 0.3, 1.6)).toBe(false);
    expect(inBreath(e, 13, 7.5, 0.3, 1.6)).toBe(false);
  });

  it('chills and stings once, slowing your walk until it wears off', () => {
    const { g } = room();
    const hp = g.hp;
    steps(g, HOWLER.windup + HOWLER.blow);
    expect(g.hp).toBe(hp - HOWLER.dmg);
    expect(g.chill).toBeGreaterThan(1.5);
    g.enemies = [];
    const walk = (secs: number) => {
      g.body.vx = 0;
      const from = g.body.x;
      for (let t = 0; t < secs; t += FIXED_DT) g.step(FIXED_DT, { ...NO_CONTROLS, moveX: -1 });
      return from - g.body.x;
    };
    const slow = walk(0.8);
    steps(g, HOWLER.chill);
    expect(g.chill).toBe(0);
    expect(slow).toBeLessThan(walk(0.8) * 0.7);
  });

  it('a block in the way shields you, and a teacher only shoves the first time', () => {
    const wall = room();
    wall.g.world.set(wall.x + 2, wall.y - 1, T.BEDROCK);
    wall.g.world.set(wall.x + 2, wall.y - 2, T.BEDROCK);
    const hp = wall.g.hp;
    steps(wall.g, HOWLER.windup + HOWLER.blow);
    expect(wall.g.hp).toBe(hp);
    expect(wall.g.chill).toBe(0);

    const lesson = room(true);
    const before = lesson.g.hp;
    steps(lesson.g, HOWLER.windup + HOWLER.blow);
    expect(lesson.g.hp).toBe(before);
    expect(lesson.g.chill).toBe(0);
  });

  it('holds still while it breathes', () => {
    const { g, e } = room();
    stepEnemy(g.world, e, DT, g.body.x, g.body.y);
    const x = e.x;
    for (let t = 0; t < 1; t += DT) stepEnemy(g.world, e, DT, g.body.x, g.body.y);
    expect(e.x).toBeCloseTo(x);
  });
});
