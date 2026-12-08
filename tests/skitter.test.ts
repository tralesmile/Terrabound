import { describe, expect, it } from 'vitest';
import { ENEMIES, makeEnemy, stepEnemy } from '../src/sim/enemies';
import { SKITTER, emberBurns, rearShare, stepSkitter } from '../src/sim/skitter';
import { B } from '../src/sim/biomes';
import { World } from '../src/sim/world';
import { T } from '../src/sim/tiles';
import { FIXED_DT, Game, NO_CONTROLS } from '../src/sim/game';
import { defaultSave } from '../src/sim/save';

const DT = 1 / 60;
const make = () => makeEnemy(1, 'skitter', 10, 10);
const run = (e: ReturnType<typeof make>, secs: number, px = 14, grounded = true) => {
  for (let t = 0; t < secs; t += DT) {
    const m = stepSkitter(e, DT, px, 10, grounded);
    if (m === 'dash') e.x += e.vx * DT;
  }
};

describe('cinder skitter', () => {
  it('is an Ash native', () => {
    expect(ENEMIES.skitter.biome).toBe(B.ASH);
  });

  it('rears for longer than the 0.4 s rule and lays no fire meanwhile', () => {
    expect(SKITTER.windup).toBeGreaterThanOrEqual(0.4);
    const e = make();
    run(e, SKITTER.windup - 0.05);
    expect(rearShare(e)).toBeGreaterThan(0.8);
    expect(e.trail ?? []).toHaveLength(0);
  });

  it('dashes past you and leaves embers that catch after a beat, then die', () => {
    const e = make();
    run(e, SKITTER.windup + 1);
    expect(e.x).toBeGreaterThan(14);
    expect(emberBurns(e, 11, 10, 0.3)).toBe(true);
    expect(emberBurns(e, 11, 8, 0.3)).toBe(false);
    const last = e.trail![e.trail!.length - 1];
    expect(last.t).toBeLessThan(SKITTER.arm);
    run(e, SKITTER.dash + SKITTER.life, 100);
    expect(e.trail).toHaveLength(0);
  });

  it('a hit while it rears stops the dash', () => {
    const e = make();
    run(e, 0.2);
    e.iframes = 0.1;
    stepSkitter(e, DT, 14, 10, true);
    expect(e.sprintT).toBeUndefined();
    expect(e.sprintCd).toBe(SKITTER.rest);
  });

  it('ignores a player far away or high above', () => {
    const far = make();
    stepSkitter(far, DT, 30, 10, true);
    stepSkitter(far, DT, 12, 4, true);
    expect(far.sprintT).toBeUndefined();
  });

  it('turns back from a tall wall instead of stopping', () => {
    const w = new World(40, 30, 1);
    for (let x = 0; x < 40; x++) w.set(x, 10, T.BEDROCK);
    for (let y = 6; y < 10; y++) w.set(13, y, T.BEDROCK);
    const e = make();
    for (let t = 0; t < 1.4; t += DT) stepEnemy(w, e, DT, 12, 10);
    expect(e.dir).toBe(-1);
  });

  it('stings a player standing in its embers, but a teacher lets the first one go', () => {
    for (const teach of [false, true]) {
      const s = defaultSave();
      s.met = teach ? [] : (Object.keys(ENEMIES) as typeof s.met);
      const g = new Game(s);
      const x = g.world.padX + 150;
      const y = g.world.padY + 40;
      for (let i = -12; i <= 12; i++) {
        for (let yy = y - 7; yy < y; yy++) g.world.set(x + i, yy, T.AIR);
        g.world.set(x + i, y, T.BEDROCK);
      }
      g.body.x = x + 0.5;
      g.body.y = y;
      const e = makeEnemy(1, 'skitter', x + 10, y - 0.001);
      e.teach = teach;
      e.sprintCd = 99;
      e.trail = [{ x: g.body.x, y, t: 1 }];
      g.enemies = [e];
      (g as unknown as { spawnCd: number }).spawnCd = 99;
      const hp = g.hp;
      g.step(FIXED_DT, NO_CONTROLS);
      if (teach) expect(g.hp).toBe(hp);
      else expect(g.hp).toBeLessThan(hp);
    }
  });
});
