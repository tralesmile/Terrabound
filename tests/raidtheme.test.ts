import { describe, expect, it } from 'vitest';
import { RAID_THEMES, THEME_MAX, raidTheme, themedSize, type RaidTheme } from '../src/sim/raidtheme';
import { RAID_MAX, raidPlan, raidReward } from '../src/sim/raids';
import { ENEMIES, type EnemyKind } from '../src/sim/enemies';
import { Game, NO_CONTROLS } from '../src/sim/game';
import { defaultSave } from '../src/sim/save';
import { T } from '../src/sim/tiles';
import { toastKind, toastParts } from '../src/ui/toastfx';

const ALL: EnemyKind[] = ['flyer', 'gnat', 'bulwark'];
const days = (met: EnemyKind[], cleared = 3): RaidTheme[] => Array.from({ length: 200 }, (_, d) => raidTheme(77, d, cleared, met));

describe('themed raid nights', () => {
  it('the first raid is always plain', () => {
    expect(new Set(days(ALL, 0))).toEqual(new Set(['scrap']));
  });

  it('a special night needs its kinds to have been met (learn the foe before a night of it)', () => {
    expect(new Set(days([]))).toEqual(new Set(['scrap']));
    expect(new Set(days(['bulwark']))).toEqual(new Set(['scrap', 'siege']));
    expect(new Set(days(ALL))).toEqual(new Set(['scrap', 'sky', 'swarm', 'siege']));
  });

  it('is seeded by day, and plain nights stay a fair share', () => {
    expect(days(ALL)).toEqual(days(ALL));
    const plain = days(ALL).filter((t) => t === 'scrap').length;
    expect(plain).toBeGreaterThan(40);
    expect(plain).toBeLessThan(110);
  });

  it('every wave follows its pattern, with walkers or fliers that exist and a tip that fits a phone', () => {
    for (const [id, d] of Object.entries(RAID_THEMES) as [RaidTheme, (typeof RAID_THEMES)[RaidTheme]][]) {
      expect(d.tip.length, id).toBeLessThanOrEqual(52);
      for (const k of d.pattern) expect(ENEMIES[k].passive, `${id} ${k}`).toBeFalsy();
      const plan = raidPlan(9, 4, 8, id);
      expect(plan.length).toBe(8);
      if (d.pattern.length) expect(plan.map((p) => p.kind)).toEqual(plan.map((_, i) => d.pattern[i % d.pattern.length]));
      expect(plan[1].at).toBeCloseTo(d.gap, 5);
    }
  });

  it('a plain night is the same wave as before themes existed', () => {
    expect(raidPlan(42, 3, 6, 'scrap')).toEqual(raidPlan(42, 3, 6));
    expect(raidPlan(42, 3, 6)[2].at).toBeCloseTo(3.2, 5);
  });

  it('a swarm is bigger and a siege smaller than the plain wave, both capped', () => {
    expect(themedSize('swarm', 5)).toBe(8);
    expect(themedSize('siege', 8)).toBe(6);
    expect(themedSize('siege', 2)).toBe(2);
    expect(themedSize('swarm', RAID_MAX)).toBe(THEME_MAX);
    expect(themedSize('scrap', RAID_MAX)).toBe(RAID_MAX);
    expect(themedSize('swarm', 0)).toBe(0);
  });

  it('the warned night is the night that starts, and the bonus pays the plain wave size', () => {
    const save = defaultSave();
    save.met.push(...ALL);
    save.stats.raids = 2;
    const g = new Game(save);
    const w = g.world;
    for (let i = 0; i < 4; i++) w.set(w.padX - 5 + i, w.padY - 1, T.SOLAR);
    g.body.x = w.padX + 0.5;
    g.body.y = w.padY;
    const seen = new Set<RaidTheme>();
    let checked = false;
    for (let day = 0; day < 40 && !checked; day++) {
      g.time = day * 600;
      expect(g.warnRaid()).toBe(true);
      const warn = { ...g.raidWarn! };
      expect(g.startRaid()).toBe(true);
      const raid = g.raid!;
      expect(raid.theme).toBe(warn.theme);
      expect(raid.total).toBe(warn.n);
      seen.add(raid.theme);
      if (raid.theme !== 'swarm') {
        g.endRaid();
        continue;
      }
      expect(raid.total).toBeGreaterThan(raid.base);
      g.drainEvents();
      let paid: number | undefined;
      // Let the whole wave enter, then clear it.
      for (let i = 0; i < 900 && g.raid; i++) {
        g.step(1 / 30, NO_CONTROLS);
        for (const e of g.enemies) if (e.raid) e.hp = 0;
        for (const ev of g.drainEvents()) if (ev.t === 'raidclear') paid = ev.reward.metal;
      }
      expect(g.raid).toBeNull();
      expect(paid).toBe(raidReward(raid.base).metal);
      expect(paid).toBeLessThan(raidReward(raid.total).metal!);
      checked = true;
    }
    expect(checked, [...seen].join()).toBe(true);
  });

  it('the dusk warning still reads as a danger toast with a head label', () => {
    for (const d of Object.values(RAID_THEMES)) {
      const t = `${d.name} tonight: 4 raiders from the east in 20 s`;
      expect(toastKind(t)).toBe('danger');
      expect(toastParts(t).head).toBe(`${d.name} tonight`.toUpperCase());
    }
  });
});
