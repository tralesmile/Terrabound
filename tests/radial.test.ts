import { describe, expect, it } from 'vitest';
import { PAD, type PadSnapshot } from '../src/platform/padmap';
import { WHEEL_HOLD, sliceAngle, stepWheel, wheelEntries, wheelSlice, type Wheel, type WheelResult } from '../src/platform/radial';
import { TOOLS } from '../src/sim/game';

const pad = (lx = 0, ly = 0, rx = 0, ry = 0): PadSnapshot => ({ axes: [lx, ly, rx, ry], buttons: [] });
const DT = 1 / 60;

/** Feed frames of [LB held, snapshot]; returns the final wheel and every non-none result. */
function run(frames: [boolean, PadSnapshot][], n = 8): { wheel: Wheel | null; results: WheelResult[] } {
  let wheel: Wheel | null = null;
  const results: WheelResult[] = [];
  for (const [held, p] of frames) {
    const s = stepWheel(wheel, held, p, n, DT);
    wheel = s.wheel;
    if (s.result.k !== 'none') results.push(s.result);
  }
  return { wheel, results };
}
const hold = (k: number, p = pad()): [boolean, PadSnapshot][] => Array.from({ length: k }, () => [true, p]);
const up: [boolean, PadSnapshot] = [false, pad()];

describe('radial hotbar', () => {
  it('slice 0 is up and slices run clockwise; a resting stick points at nothing', () => {
    expect(wheelSlice({ x: 0, y: -1 }, 8)).toBe(0);
    expect(wheelSlice({ x: 1, y: 0 }, 8)).toBe(2);
    expect(wheelSlice({ x: 0, y: 1 }, 8)).toBe(4);
    expect(wheelSlice({ x: -1, y: 0 }, 8)).toBe(6);
    // Just left of straight up wraps back to slice 0, not to n.
    expect(wheelSlice({ x: -0.05, y: -1 }, 8)).toBe(0);
    expect(wheelSlice({ x: 0.2, y: 0.1 }, 8)).toBe(-1);
    expect(wheelSlice({ x: 1, y: 0 }, 0)).toBe(-1);
    for (let n = 5; n <= 11; n++)
      for (let i = 0; i < n; i++) expect(wheelSlice({ x: Math.cos(sliceAngle(i, n)), y: Math.sin(sliceAngle(i, n)) }, n)).toBe(i);
  });

  it('a quick tap of LB is a tap (next block), even while walking', () => {
    expect(run([...hold(4), up]).results).toEqual([{ k: 'tap' }]);
    expect(run([...hold(4, pad(1, 0)), up]).results).toEqual([{ k: 'tap' }]);
  });

  it('holding opens the wheel; releasing without pointing does nothing', () => {
    const frames = Math.ceil(WHEEL_HOLD / DT) + 1;
    expect(run(hold(frames)).wheel?.open).toBe(true);
    expect(run([...hold(frames), up]).results).toEqual([]);
  });

  it('the pointed slice is picked on release, even after the stick springs back', () => {
    const r = run([...hold(1, pad(0, 0, 1, 0)), ...hold(5), up]);
    expect(r.results).toEqual([{ k: 'pick', i: 2 }]);
    expect(r.wheel).toBeNull();
  });

  it('the left stick points only once the wheel is up', () => {
    const frames = Math.ceil(WHEEL_HOLD / DT) + 1;
    expect(run([...hold(frames), ...hold(2, pad(0, 1)), up]).results).toEqual([{ k: 'pick', i: 4 }]);
  });

  it('a slice that vanished (the last block ran out) is not picked', () => {
    let s = stepWheel(null, true, pad(0, 0, -1, 0), 8, DT);
    s = stepWheel(s.wheel, false, pad(), 5, DT);
    expect(s.result).toEqual({ k: 'none' });
  });

  it('offers the five tools then the shown build blocks', () => {
    const e = wheelEntries(['torch', 'ladder']);
    expect(e.slice(0, TOOLS.length)).toEqual(TOOLS.map((tool) => ({ k: 'tool', tool })));
    expect(e.slice(TOOLS.length)).toEqual([{ k: 'place', id: 'torch' }, { k: 'place', id: 'ladder' }]);
    expect(PAD.LB).toBe(4);
  });
});
