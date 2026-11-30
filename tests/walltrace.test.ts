import { describe, expect, it } from 'vitest';
import { TRACE, traceAt, traceLight, tracePulse, traceStyle } from '../src/render/walltrace';

describe('deep-layer wall motifs', () => {
  it('the Scrap layer has none; each deeper layer has its own colour', () => {
    for (let x = 0; x < 200; x++) expect(traceAt(x, 40, 0)).toBeNull();
    const colors = [1, 2, 3].map((l) => traceStyle(l)?.color);
    expect(new Set(colors).size).toBe(3);
  });

  it('is sparse, stable per cell and stays inside the 16 px tile', () => {
    for (const layer of [1, 2, 3]) {
      let n = 0;
      for (let x = 0; x < 100; x++) {
        for (let y = 100; y < 140; y++) {
          const t = traceAt(x, y, layer);
          if (!t) continue;
          n++;
          expect(traceAt(x, y, layer)).toBe(t);
          for (const [rx, ry, rw, rh] of t.rects) {
            expect(rx >= 0 && ry >= 0 && rx + rw <= 16 && ry + rh <= 16).toBe(true);
          }
          expect(t.node[0] + 2 <= 16 && t.node[1] + 2 <= 16).toBe(true);
        }
      }
      expect(n / 4000).toBeGreaterThan(TRACE.density * 0.7);
      expect(n / 4000).toBeLessThan(TRACE.density * 1.3);
    }
  });

  it('never shows in full dark or bright light, and is strongest in dim light', () => {
    expect(traceLight(0)).toBe(0);
    expect(traceLight(TRACE.gone)).toBe(0);
    expect(traceLight(96)).toBe(0);
    expect(traceLight(20)).toBe(1);
    expect(traceLight(3)).toBeCloseTo(0.5);
    expect(traceLight(56)).toBeCloseTo(0.5);
  });

  it('pulses between faint and full, never off', () => {
    let lo = 1;
    let hi = 0;
    for (let t = 0; t < 8; t += 0.05) {
      const p = tracePulse(10, 120, 1, t);
      lo = Math.min(lo, p);
      hi = Math.max(hi, p);
    }
    expect(lo).toBeCloseTo(0.35);
    expect(hi).toBeGreaterThan(0.95);
  });
});
