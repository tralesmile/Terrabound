import { describe, expect, it } from 'vitest';
import { FIXED_DT, Game, NO_CONTROLS } from '../src/sim/game';
import { GEAR, gearStats } from '../src/sim/gear';
import { makeEnemy } from '../src/sim/enemies';
import { POD, plantPod, podTarget, type Pod } from '../src/sim/turretpod';
import { defaultSave } from '../src/sim/save';
import { T } from '../src/sim/tiles';

describe('turret pod', () => {
  it('is a ranged piece', () => {
    expect(GEAR.turret_pod.slot).toBe('ranged');
    expect(gearStats({ ranged: 'turret_pod' }).ranged).toBe('turret');
  });

  it('keeps at most two pods, recalling the oldest', () => {
    const pods: Pod[] = [];
    plantPod(pods, 1, 1);
    plantPod(pods, 2, 1);
    const gone = plantPod(pods, 3, 1);
    expect(pods.length).toBe(POD.max);
    expect(gone?.x).toBe(1);
  });

  it('targets the nearest foe in range only', () => {
    const p: Pod = { x: 0, y: 0, t: 0, cd: 0 };
    expect(podTarget(p, [{ x: 20, y: 0 }])).toBeUndefined();
    expect(podTarget(p, [{ x: 5, y: 0 }, { x: 2, y: 0 }])?.x).toBe(2);
  });

  it('a planted pod shoots a foe that comes near', () => {
    const save = defaultSave(12);
    save.gear.owned.push('turret_pod');
    save.gear.equip.ranged = 'turret_pod';
    const g = new Game(save);
    const y = g.world.padY + 20;
    for (let dy = -6; dy <= 0; dy++) for (let x = 10; x < 40; x++) g.world.set(x, y + dy, T.AIR);
    for (let x = 10; x < 40; x++) g.world.set(x, y + 1, T.METAL);
    g.enemies = [];
    g.pods.push({ x: 20, y: y + 1, t: 0, cd: 0 });
    const e = makeEnemy(1, 'crawler', 24, y + 1);
    g.enemies = [e];
    const hp = e.hp;
    for (let i = 0; i < 90; i++) g.step(FIXED_DT, NO_CONTROLS);
    expect(g.enemies.length === 0 || g.enemies[0].hp < hp).toBe(true);
  });
});
