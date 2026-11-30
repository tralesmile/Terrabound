/**
 * The controller's radial hotbar. Pure: hold LB, point a stick at a slice, release to pick it.
 * A quick tap of LB with no stick keeps the old "next build block" behaviour.
 */
import { PAD, stickOf, type PadSnapshot, type Stick } from './padmap';
import type { ItemId } from '../sim/tiles';
import { TOOLS, type Tool } from '../sim/game';

/** Seconds LB must be held (with the stick at rest) before the wheel shows. */
export const WHEEL_HOLD = 0.18;
/** A stick must be pushed this far (after the dead zone) to point at a slice. */
export const WHEEL_PUSH = 0.5;

export interface Wheel {
  /** Seconds LB has been held. */
  t: number;
  open: boolean;
  /** The slice pointed at, kept when the stick springs back; -1 until it is first pushed. */
  hover: number;
}

export type WheelResult = { k: 'none' } | { k: 'tap' } | { k: 'pick'; i: number };

/** Which of `n` slices a stick points at (0 is up, then clockwise), or -1 while it rests. */
export function wheelSlice(s: Stick, n: number): number {
  if (n <= 0 || Math.hypot(s.x, s.y) < WHEEL_PUSH) return -1;
  const turn = (Math.atan2(s.x, -s.y) / (Math.PI * 2) + 1) % 1;
  return Math.round(turn * n) % n;
}

/** Angle of slice `i` in canvas radians (0 = right, clockwise). */
export function sliceAngle(i: number, n: number): number {
  return (i / n) * Math.PI * 2 - Math.PI / 2;
}

/** Advance the wheel by one polled frame. `held` is LB; the right stick wins over the left. */
export function stepWheel(w: Wheel | null, held: boolean, pad: PadSnapshot, n: number, dt: number): { wheel: Wheel | null; result: WheelResult } {
  if (!held) {
    if (!w) return { wheel: null, result: { k: 'none' } };
    if (w.hover >= 0 && w.hover < n) return { wheel: null, result: { k: 'pick', i: w.hover } };
    return { wheel: null, result: w.open ? { k: 'none' } : { k: 'tap' } };
  }
  const prev = w ?? { t: 0, open: false, hover: -1 };
  const right = stickOf(pad, 2);
  let at = wheelSlice(right, n);
  // The left stick also points (one-handed picking), but only once the wheel is already up,
  // so tapping LB on the run never selects whatever direction you were walking.
  if (at < 0 && prev.open) at = wheelSlice(stickOf(pad, 0), n);
  const t = prev.t + dt;
  const hover = at >= 0 ? at : prev.hover;
  return { wheel: { t, open: prev.open || at >= 0 || t >= WHEEL_HOLD, hover }, result: { k: 'none' } };
}

export const WHEEL_BUTTON = PAD.LB;

export type WheelEntry = { k: 'tool'; tool: Tool } | { k: 'place'; id: ItemId };

/** What the wheel offers: the five tools, then the build blocks the hotbar is showing. */
export function wheelEntries(shown: readonly ItemId[]): WheelEntry[] {
  return [...TOOLS.map((tool): WheelEntry => ({ k: 'tool', tool })), ...shown.map((id): WheelEntry => ({ k: 'place', id }))];
}
