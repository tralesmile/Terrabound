import { describe, expect, it } from 'vitest';
import { CHAIN_MAX_STEP, CHAIN_WINDOW_MS, chainStep, chimeFreq, pitchDrift } from '../src/platform/killchime';

describe('kill chime ladder', () => {
  it('starts at 0, climbs inside the window, resets after it', () => {
    expect(chainStep(0, 99999)).toBe(0);
    let s = 0;
    for (let i = 1; i <= 3; i++) { s = chainStep(s, 500); expect(s).toBe(Math.min(i, CHAIN_MAX_STEP)); }
    expect(chainStep(3, CHAIN_WINDOW_MS + 1)).toBe(0);
  });
  it('caps at the top note and survives bad input', () => {
    expect(chainStep(CHAIN_MAX_STEP, 100)).toBe(CHAIN_MAX_STEP);
    expect(chainStep(NaN, 100)).toBe(1);
    expect(chainStep(2, NaN)).toBe(0);
  });
  it('each step is higher and the top is an octave', () => {
    let prev = 0;
    for (let s = 0; s <= CHAIN_MAX_STEP; s++) { const f = chimeFreq(440, s); expect(f).toBeGreaterThan(prev); prev = f; }
    expect(chimeFreq(440, CHAIN_MAX_STEP)).toBeCloseTo(880, 5);
    expect(chimeFreq(440, 99)).toBeCloseTo(880, 5);
  });
  it('pitch drift stays within the spread', () => {
    expect(pitchDrift(100, 0)).toBeCloseTo(95);
    expect(pitchDrift(100, 1)).toBeCloseTo(105);
    expect(pitchDrift(100, 7)).toBeCloseTo(105);
  });
});
