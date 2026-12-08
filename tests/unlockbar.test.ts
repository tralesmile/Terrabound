import { describe, expect, it } from 'vitest';
import { unlockBar } from '../src/sim/unlockbar';
import { UPGRADES } from '../src/sim/upgrades';

const maxed = Object.fromEntries(UPGRADES.map((u) => [u.id, u.maxLevel]));

describe('next-upgrade bar on the dive report', () => {
  it('counts what the dive added toward the cost', () => {
    const b = unlockBar({ iron_scrap: 1 }, { iron_scrap: 2 }, {}, 0)!;
    expect(b.name).toBe('Battery cell');
    expect([b.have, b.need, b.gained]).toEqual([2, 3, 1]);
  });

  it('prefers a bar the dive moved over a fuller one it did not', () => {
    const b = unlockBar({ iron_scrap: 2 }, { iron_scrap: 2, rust: 1 }, {}, 0)!;
    expect(b.gained).toBe(1);
    expect(b.cost.rust).toBeGreaterThan(0);
  });

  it('never counts more than the cost, nor a negative gain after spending', () => {
    const full = unlockBar({}, { iron_scrap: 99 }, {}, 0)!;
    expect(full.have).toBe(full.need);
    expect(unlockBar({ iron_scrap: 3 }, {}, {}, 0)!.gained).toBe(0);
  });

  it('is empty once everything is bought', () => {
    expect(unlockBar({}, {}, maxed, 99)).toBeNull();
  });

  it('skips upgrades still locked behind raids', () => {
    const levels = { ...maxed, turret: 0 };
    expect(unlockBar({}, {}, levels, 0)).toBeNull();
    expect(unlockBar({}, {}, levels, 3)!.name).toBe('Turret core');
  });
});
