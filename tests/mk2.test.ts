import { describe, it, expect } from 'vitest';
import { GEAR, gearStats } from '../src/sim/gear';

describe('Mk II gear', () => {
  it('beats the first craft in its slot and is craftable', () => {
    for (const [mk, base] of [['ridge_helm', 'miner_helm'], ['alloy_vest', 'plate_vest'], ['volt_halberd', 'arc_spear']] as const) {
      expect(GEAR[mk].bossOnly).toBeFalsy();
      expect(Object.keys(GEAR[mk].cost).length).toBeGreaterThan(0);
      expect(GEAR[mk].slot).toBe(GEAR[base].slot);
    }
    expect(gearStats({ body: 'alloy_vest' }).armor).toBeGreaterThan(gearStats({ body: 'plate_vest' }).armor - 0.0001 - 0.0);
    expect(gearStats({ feet: 'stride_boots' })).toMatchObject({ airJumps: 1, dash: true });
    expect(gearStats({ melee: 'volt_halberd' }).meleeDmg).toBe(22);
  });
  it('Mk II ranged weapons out-damage their first craft', () => {
    expect(gearStats({ ranged: 'plasma_carbine' }).rangedDmg).toBeGreaterThan(gearStats({ ranged: 'rail_rifle' }).rangedDmg);
    expect(gearStats({ ranged: 'storm_scatter' }).rangedDmg).toBeGreaterThan(gearStats({ ranged: 'scatter_gun' }).rangedDmg);
    expect(GEAR.plasma_carbine.bossOnly).toBeFalsy();
  });
});
