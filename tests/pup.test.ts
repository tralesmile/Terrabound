import { describe, expect, it } from 'vitest';
import { GEAR, gearStats } from '../src/sim/gear';
import { PUP, callPup, pupTarget, stepPup } from '../src/sim/pup';

const floor = (_tx: number, ty: number): boolean => ty >= 10;

describe('pup whistle', () => {
  it('is a ranged piece', () => {
    expect(GEAR.pup_whistle.slot).toBe('ranged');
    expect(gearStats({ ranged: 'pup_whistle' }).ranged).toBe('pup');
  });
  it('targets the nearest foe in range only', () => {
    const p = callPup(0, 10);
    expect(pupTarget(p, [{ x: 20, y: 10 }])).toBeUndefined();
    expect(pupTarget(p, [{ x: 5, y: 10 }, { x: 2, y: 10 }])?.x).toBe(2);
  });
  it('lands on the floor and walks toward the goal', () => {
    const p = callPup(0, 5);
    for (let i = 0; i < 120; i++) stepPup(p, 1 / 60, 6, floor);
    expect(p.y).toBe(10);
    expect(p.x).toBeGreaterThan(5);
  });
  it('hops a one-tile step', () => {
    const wall = (tx: number, ty: number): boolean => ty >= 10 || (tx >= 3 && ty >= 9);
    const p = callPup(1, 10);
    for (let i = 0; i < 240; i++) stepPup(p, 1 / 60, 8, wall);
    expect(p.x).toBeGreaterThan(6);
    expect(PUP.hop).toBeGreaterThan(0);
  });
});
