import { describe, expect, it } from 'vitest';
import { deskHints, HINT_DROP, HINT_NEED, HINT_TIME, hintAlpha, HintLearn, layoutHints, padHints } from '../src/ui/hintbar';

const hints = deskHints({ left: 'A', right: 'D', jump: 'W', inventory: 'I', interact: 'E' });
const measure = (s: string): number => s.length * 7;

describe('hint bar', () => {
  it('shows fully, then fades out at the end of the first stretch of play', () => {
    expect(hintAlpha(0)).toBe(1);
    expect(hintAlpha(HINT_TIME - 2)).toBeCloseTo(0.5);
    expect(hintAlpha(HINT_TIME + 5)).toBe(0);
  });

  it('centres every hint on a wide screen without overlap', () => {
    const L = layoutHints(hints, measure, 640, 1260, 16);
    expect(L.chips).toHaveLength(hints.length);
    expect(L.x + L.w / 2).toBeCloseTo(640);
    for (let i = 1; i < L.chips.length; i++) {
      const a = L.chips[i - 1];
      expect(L.chips[i].x).toBeGreaterThan(a.x + a.keyW + measure(a.label));
    }
  });

  it('drops the least important hints from the end when narrow, and survives no room at all', () => {
    const L = layoutHints(hints, measure, 200, 380, 16);
    expect(L.chips.length).toBeGreaterThan(1);
    expect(L.chips.length).toBeLessThan(hints.length);
    expect(L.w).toBeLessThanOrEqual(380);
    expect(L.chips[0].label).toBe('move');
    expect(layoutHints(hints, measure, 0, 10, 16)).toEqual({ x: 0, w: 0, chips: [] });
  });

  it('drops a chip once its control has been used a few separate times', () => {
    const learn = new HintLearn();
    // Holding a key for many frames is one use.
    for (let i = 0; i < 100; i++) learn.held('jump', true);
    learn.tick(HINT_DROP * 2);
    expect(learn.left(hints).map((h) => h.id)).toContain('jump');
    for (let i = 1; i < HINT_NEED.jump; i++) {
      learn.held('jump', false);
      learn.held('jump', true);
    }
    learn.tick(HINT_DROP / 2);
    expect(learn.alpha('jump')).toBeCloseTo(0.5);
    learn.tick(HINT_DROP);
    expect(learn.left(hints).map((h) => h.id)).not.toContain('jump');
    expect(learn.left(hints)).toHaveLength(hints.length - 1);
  });

  it('every chip, keyboard or pad, can be learned away', () => {
    const learn = new HintLearn();
    const all = [...hints, ...padHints()];
    for (const h of all) for (let i = 0; i < HINT_NEED[h.id]; i++) learn.use(h.id);
    learn.tick(HINT_DROP);
    expect(learn.left(all)).toEqual([]);
  });
});
