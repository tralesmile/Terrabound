import { describe, expect, it } from 'vitest';
import { FOOT_SHADOW, contactShadow, groundGap } from '../src/render/footshadow';

const floorAt = (fy: number) => (_x: number, y: number): boolean => y >= fy;

describe('contact shadow', () => {
  it('measures the gap from the feet down to the first solid tile top', () => {
    expect(groundGap(floorAt(10), 5.5, 10)).toBe(0);
    expect(groundGap(floorAt(10), 5.5, 8)).toBe(2);
    expect(groundGap(floorAt(10), 5.5, 7.5)).toBeCloseTo(2.5, 5);
    expect(groundGap(floorAt(30), 5.5, 8)).toBeNull();
  });

  it('feet sunk into a slope cap still sit on the ground', () => {
    expect(groundGap(floorAt(10), 5.5, 10.5)).toBe(0);
  });

  it('is full on the ground, shrinks and fades with height, and vanishes past reach', () => {
    const ground = contactShadow(0, 6)!;
    expect(ground.rx).toBe(6);
    expect(ground.alpha).toBeCloseTo(FOOT_SHADOW.alpha, 5);
    const up = contactShadow(2, 6)!;
    expect(up.rx).toBeLessThan(ground.rx);
    expect(up.alpha).toBeLessThan(ground.alpha);
    expect(up.rx).toBeGreaterThanOrEqual(6 * FOOT_SHADOW.minScale);
    expect(contactShadow(FOOT_SHADOW.reach, 6)).toBeNull();
    expect(contactShadow(null, 6)).toBeNull();
  });
});
