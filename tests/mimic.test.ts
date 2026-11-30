import { describe, expect, it } from 'vitest';
import { World } from '../src/sim/world';
import { T } from '../src/sim/tiles';
import { ENEMIES, makeEnemy, spawnableKinds, stepEnemy, type Enemy } from '../src/sim/enemies';
import { MIMIC, mimicHarmless, mimicHidden, mimicTwitch } from '../src/sim/mimic';
import { turretTarget } from '../src/sim/defences';
import { FIXED_DT, Game, NO_CONTROLS } from '../src/sim/game';
import { defaultSave } from '../src/sim/save';
import { B } from '../src/sim/biomes';
import { lidLift, LID_GAPE } from '../src/render/mimicart';

const DT = 1 / 60;
function floor(): World {
  const w = new World(60, 40, 3);
  for (let y = 0; y < 40; y++) for (let x = 0; x < 60; x++) w.set(x, y, y >= 30 ? T.RUST : T.AIR);
  return w;
}
const posing = (x = 20.5, y = 30): Enemy => ({ ...makeEnemy(1, 'mimic', x, y), disguised: true });
const run = (w: World, e: Enemy, t: number, px: number, py = 30): void => {
  for (let i = 0; i < Math.round(t / DT); i++) stepEnemy(w, e, DT, px, py);
};

/** A game with the player in an open hall far from the pad. */
function deep(): { g: Game; x: number; y: number } {
  const g = new Game(defaultSave());
  const x = g.world.padX + 150;
  const y = g.world.padY + 40;
  for (let dx = -30; dx <= 30; dx++) {
    for (let yy = y - 6; yy < y; yy++) g.world.set(x + dx, yy, T.AIR);
    g.world.set(x + dx, y, T.BEDROCK);
  }
  g.body.x = x + 0.5;
  g.body.y = y;
  g.enemies = [];
  return { g, x, y };
}

describe('mimic chest', () => {
  it('holds perfectly still as a chest while the player keeps away', () => {
    const e = posing();
    run(floor(), e, 8, 26);
    expect(mimicHidden(e)).toBe(true);
    expect(e.x).toBe(20.5);
    expect(e.y).toBeCloseTo(30, 5);
  });

  it('gives itself away: the lid gapes in every breath and rests shut in between', () => {
    let gape = 0;
    let shut = 0;
    let longestShut = 0;
    for (let t = 0; t < MIMIC.breathe * 2; t += DT) {
      if (lidLift(mimicTwitch(t, 1.3)) > 0) {
        gape++;
        shut = 0;
      } else longestShut = Math.max(longestShut, ++shut);
    }
    expect(gape * DT).toBeGreaterThan(0.4);
    // Never shut for more than one breath: a few seconds of watching is always enough.
    expect(longestShut * DT).toBeLessThan(MIMIC.breathe);
    expect(lidLift(1)).toBe(LID_GAPE);
    expect(mimicTwitch(-1, 0)).toBe(0);
  });

  it('walking up opens it, with a harmless reveal of at least 0.4 s before it leaps', () => {
    expect(MIMIC.reveal).toBeGreaterThanOrEqual(0.4);
    const w = floor();
    const e = posing();
    run(w, e, DT, 20.5 + MIMIC.notice - 0.1);
    expect(mimicHidden(e)).toBe(false);
    expect(e.unmasked).toBe(true);
    run(w, e, MIMIC.reveal - 0.1, 24);
    expect(mimicHarmless(e)).toBe(true);
    expect(e.x).toBe(20.5);
    run(w, e, 1, 24);
    expect(mimicHarmless(e)).toBe(false);
    expect(e.x).toBeGreaterThan(21);
  });

  it('hurting it opens it at once', () => {
    const e = posing();
    e.hp -= 1;
    run(floor(), e, DT, 40);
    expect(mimicHidden(e)).toBe(false);
  });

  it('falls if its floor is dug out, still disguised', () => {
    const w = floor();
    w.set(20, 30, T.AIR);
    w.set(19, 30, T.AIR);
    w.set(21, 30, T.AIR);
    const e = posing();
    run(w, e, 0.5, 40);
    expect(e.y).toBeCloseTo(31, 1);
    expect(mimicHidden(e)).toBe(true);
  });

  it('turrets leave a disguised one alone', () => {
    const e = posing();
    const t = { x: 25, y: 29, cd: 0, aim: 0 };
    expect(turretTarget(floor(), t, [e])).toBeNull();
    e.disguised = false;
    expect(turretTarget(floor(), t, [e])).toBe(e);
  });

  it('only appears below its depth', () => {
    expect(spawnableKinds(ENEMIES.mimic.minDepth - 1, B.WASTES)).not.toContain('mimic');
    expect(spawnableKinds(ENEMIES.mimic.minDepth, B.WASTES)).toContain('mimic');
  });

  it('spawns disguised, rarely, and never two at once', () => {
    const { g } = deep();
    let mimics = 0;
    let all = 0;
    for (let i = 0; i < 1500; i++) {
      g.enemies = [];
      const e = g.trySpawn();
      if (!e) continue;
      all++;
      if (e.kind !== 'mimic') continue;
      mimics++;
      expect(e.disguised).toBe(true);
      for (let k = 0; k < 40; k++) expect(g.trySpawn()?.kind).not.toBe('mimic');
    }
    expect(mimics).toBeGreaterThan(0);
    expect(mimics / all).toBeLessThan(0.08);
  });

  it('using it springs it without harm, and it is not announced while hidden', () => {
    const { g, x, y } = deep();
    const e = posing(x + 2.5, y);
    e.teach = true;
    g.enemies = [e];
    g.step(FIXED_DT, NO_CONTROLS);
    expect(g.metKinds).not.toContain('mimic');
    expect(g.interact()).toBe(true);
    const hp = g.hp;
    for (let t = 0; t < MIMIC.reveal - 0.1; t += FIXED_DT) g.step(FIXED_DT, NO_CONTROLS);
    expect(e.disguised).toBe(false);
    expect(g.hp).toBe(hp);
    expect(g.metKinds).toContain('mimic');
  });

  it('pays out its whole hoard when destroyed', () => {
    const { g, x, y } = deep();
    g.carried = {};
    const e = makeEnemy(5, 'mimic', x + 20.5, y);
    e.hp = 0;
    g.enemies = [e];
    g.step(FIXED_DT, NO_CONTROLS);
    const got = Object.fromEntries(g.drops.map((d) => [d.item, d.n]));
    expect(got).toMatchObject({ crystal: 3, copper_wire: 3, iron_scrap: 2 });
  });
});
