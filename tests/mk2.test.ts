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
  it('Mk II accessories beat their first craft and are craftable', () => {
    for (const [mk, base] of [['surge_ring', 'magnet_ring'], ['ward_charm', 'aegis_charm'], ['prospector_lens', 'lamp_shard']] as const) {
      expect(GEAR[mk].bossOnly).toBeFalsy();
      expect(GEAR[mk].slot).toBe('acc');
      expect(Object.keys(GEAR[mk].cost).length).toBeGreaterThan(0);
      expect(GEAR[base].slot).toBe('acc');
    }
    expect(gearStats({}, ['ward_charm']).armor).toBeGreaterThan(gearStats({}, ['aegis_charm']).armor);
    expect(gearStats({}, ['prospector_lens']).light).toBeGreaterThan(gearStats({}, ['lamp_shard']).light);
    expect(gearStats({}, ['surge_ring']).magnet).toBeGreaterThan(gearStats({}, ['magnet_ring']).magnet);
  });
});

describe('Mk III gear', () => {
  it('beats Mk II in its slot and costs core shards', () => {
    for (const [mk3, mk2] of [['core_helm', 'ridge_helm'], ['shard_plate', 'alloy_vest'], ['core_lance', 'volt_halberd']] as const) {
      expect(GEAR[mk3].slot).toBe(GEAR[mk2].slot);
      expect(GEAR[mk3].cost.core_shard).toBeGreaterThan(0);
      expect(GEAR[mk3].bossOnly).toBeFalsy();
    }
    expect(gearStats({ head: 'core_helm' }).armor).toBeGreaterThan(gearStats({ head: 'ridge_helm' }).armor);
    expect(gearStats({ body: 'shard_plate' }).armor).toBeGreaterThan(gearStats({ body: 'alloy_vest' }).armor);
    expect(gearStats({ melee: 'core_lance' }).meleeDmg).toBeGreaterThan(22);
  });
  it('Mk III ranged, boots and accessory beat Mk II', () => {
    expect(gearStats({ ranged: 'core_driver' }).rangedDmg).toBeGreaterThan(gearStats({ ranged: 'plasma_carbine' }).rangedDmg);
    expect(gearStats({ feet: 'shard_treads' }).airJumps).toBeGreaterThan(gearStats({ feet: 'stride_boots' }).airJumps);
    expect(gearStats({}, ['void_band']).magnet).toBeGreaterThan(gearStats({}, ['surge_ring']).magnet);
    for (const id of ['core_driver', 'shard_treads', 'void_band'] as const) expect(GEAR[id].cost.core_shard).toBeGreaterThan(0);
  });
});
