import { describe, expect, it } from 'vitest';
import { FIXED_DT, Game, NO_CONTROLS, type GameEvent } from '../src/sim/game';
import { ENEMIES, makeEnemy, spawnableKinds, type Enemy } from '../src/sim/enemies';
import { TENDER, stepTender, tenderGoal, wardHolds, wardable } from '../src/sim/tender';
import { defaultSave } from '../src/sim/save';
import { B } from '../src/sim/biomes';
import { T } from '../src/sim/tiles';

const see = (): boolean => true;
const settle = (t: Enemy, others: Enemy[], sees = see, seconds = TENDER.windup + 0.1): void => {
  for (let i = 0; i < seconds / FIXED_DT; i++) stepTender(t, FIXED_DT, others, sees);
};

/** An open hall far from the pad with a tender and a hulk friend to the right of the player. */
function hall(): { g: Game; tender: Enemy; friend: Enemy } {
  const s = defaultSave();
  s.met = Object.keys(ENEMIES) as typeof s.met;
  const g = new Game(s);
  const x = g.world.padX + 150;
  const y = g.world.padY + 40;
  for (let i = -30; i <= 30; i++) {
    for (let yy = y - 7; yy < y; yy++) g.world.set(x + i, yy, T.AIR);
    g.world.set(x + i, y, T.BEDROCK);
  }
  g.body.x = x + 0.5;
  g.body.y = y;
  const friend = makeEnemy(1, 'hulk', x + 7.5, y - 0.001);
  const tender = makeEnemy(2, 'tender', x + 9.5, y - 1.5);
  g.enemies = [friend, tender];
  g.drainEvents();
  return { g, tender, friend };
}

function run(g: Game, seconds: number): GameEvent[] {
  const events: GameEvent[] = [];
  for (let i = 0; i < Math.round(seconds / FIXED_DT); i++) {
    (g as unknown as { spawnCd: number }).spawnCd = 99;
    g.hp = g.derived.maxHp;
    g.step(FIXED_DT, NO_CONTROLS);
    events.push(...g.drainEvents());
  }
  return events;
}

describe('prism tender', () => {
  it('lives only deep under the Crystal Flats and never bites', () => {
    expect(spawnableKinds(40, B.CRYSTAL)).toContain('tender');
    for (const b of [B.WASTES, B.JUNGLE, B.ASH, B.FROST]) expect(spawnableKinds(40, b)).not.toContain('tender');
    expect(spawnableKinds(ENEMIES.tender.minDepth - 1, B.CRYSTAL)).not.toContain('tender');
    expect(spawnableKinds(40, B.CRYSTAL, true)).not.toContain('tender');
    expect(ENEMIES.tender.contact).toBe(0);
  });

  it('wards the nearest friend in sight, only after the beam has shown', () => {
    expect(TENDER.windup).toBeGreaterThanOrEqual(0.4);
    const t = makeEnemy(1, 'tender', 10, 10);
    const near = makeEnemy(2, 'crawler', 12, 10);
    const far = makeEnemy(3, 'crawler', 14, 10);
    stepTender(t, FIXED_DT, [t, far, near], see);
    expect(t.tethered).toBe(true);
    expect(t.wardId).toBe(near.id);
    expect(wardHolds(t)).toBe(false);
    settle(t, [t, far, near]);
    expect(wardHolds(t)).toBe(true);
  });

  it('never wards another tender, wildlife, raiders, the buried or a posing mimic', () => {
    const t = makeEnemy(1, 'tender', 10, 10);
    const bad = [makeEnemy(2, 'tender', 11, 10), makeEnemy(3, 'hare', 11, 10), { ...makeEnemy(4, 'crawler', 11, 10), raid: true }, { ...makeEnemy(5, 'borer', 11, 10), buried: true }, { ...makeEnemy(6, 'mimic', 11, 10), disguised: true }];
    for (const o of bad) expect(wardable(t, o)).toBe(false);
    stepTender(t, FIXED_DT, [t, ...bad], see);
    expect(t.wardId).toBeUndefined();
  });

  it('loses the ward when sight breaks, the friend leaves or the tender dies', () => {
    const t = makeEnemy(1, 'tender', 10, 10);
    const o = makeEnemy(2, 'crawler', 12, 10);
    settle(t, [t, o]);
    stepTender(t, FIXED_DT, [t, o], () => false);
    expect(t.wardId).toBeUndefined();
    settle(t, [t, o]);
    o.x = 10 + TENDER.reach + 0.5;
    stepTender(t, FIXED_DT, [t, o], see);
    expect(wardHolds(t)).toBe(false);
    o.x = 12;
    settle(t, [t, o]);
    t.hp = 0;
    expect(wardHolds(t)).toBe(false);
  });

  it('hangs behind its friend, on the far side from the player', () => {
    const t = makeEnemy(1, 'tender', 10, 10);
    expect(tenderGoal(t, { x: 12, y: 10 }, 5, 10).x).toBeGreaterThan(12);
    expect(tenderGoal(t, { x: 12, y: 10 }, 20, 10).x).toBeLessThan(12);
    expect(tenderGoal(t, null, 9, 10).x).toBeGreaterThan(10);
  });

  it('soaks blade and shot damage in a real game, but not blasts, until it is destroyed', () => {
    const { g, tender, friend } = hall();
    const events = run(g, TENDER.windup + 0.3);
    expect(events.some((e) => e.t === 'wardlink')).toBe(true);
    expect(g.isWarded(friend)).toBe(true);
    const hit = (cls: 'melee' | 'ranged' | 'blast', dmg: number): number => {
      friend.iframes = 0;
      friend.hp = ENEMIES.hulk.hp;
      g.damageEnemy(friend, dmg, 1, cls);
      return ENEMIES.hulk.hp - friend.hp;
    };
    expect(hit('melee', 20)).toBe(20 * TENDER.leak);
    expect(hit('ranged', 20)).toBe(20 * TENDER.leak);
    expect(hit('blast', 20)).toBe(20);
    tender.hp = 0;
    expect(g.isWarded(friend)).toBe(false);
    expect(hit('melee', 20)).toBe(20);
  });
});
