import { describe, expect, it } from 'vitest';
import { FLASH, FlashGate } from '../src/render/flashfx';
import { hurtVignette } from '../src/render/fx';

/** Most times `on` turns from false to true inside any one-second window of 60 fps frames. */
function worstPerSecond(on: (time: number) => boolean): number {
  const starts: number[] = [];
  let was = false;
  for (let i = 0; i < 600; i++) {
    const t = i / 60;
    const now = on(t);
    if (now && !was) starts.push(t);
    was = now;
  }
  return Math.max(0, ...starts.map((s) => starts.filter((x) => x >= s && x < s + 1).length));
}

describe('flash limits', () => {
  it('a boss under rapid fire or winding up never flashes more than three times a second', () => {
    const rapid = new FlashGate();
    // A hit every other frame: the raw flag would strobe 30 times a second.
    expect(worstPerSecond((t) => rapid.lit(Math.round(t * 60) % 2 === 0, t))).toBeLessThanOrEqual(3);
    const windup = new FlashGate();
    const n = worstPerSecond((t) => windup.lit(true, t));
    expect(n).toBeLessThanOrEqual(3);
    expect(n).toBeGreaterThanOrEqual(2);
  });

  it('a single hit still lights at once and goes out', () => {
    const g = new FlashGate();
    expect(g.lit(true, 5)).toBe(true);
    expect(g.lit(false, 5 + FLASH.on / 2)).toBe(true);
    expect(g.lit(false, 5 + FLASH.on * 2)).toBe(false);
  });

  it('the low-health heartbeat stays under the limit too', () => {
    expect(worstPerSecond((t) => hurtVignette(0, 0, 0.05, t) > 0.15)).toBeLessThanOrEqual(3);
  });
});

describe('flash gate clock', () => {
  it('does not stay lit when the clock jumps backwards', () => {
    const g = new FlashGate();
    expect(g.lit(true, 500)).toBe(true);
    expect(g.lit(false, 20)).toBe(false);
    expect(g.lit(false, 21)).toBe(false);
  });
});
