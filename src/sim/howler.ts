/**
 * Rime howler (P12-B, Frozen Spires second native): it plants its feet, draws a breath, then blows a
 * flat cone of frost the way it faced when it started. Caught in it you are chilled and walk slowly,
 * which on a battery clock is the real cost. Jump the cone, put a block in the way, or get behind it
 * while it is busy. Pure and deterministic.
 */
import type { Enemy } from './enemies';

export const HOWLER = {
  /** It starts a breath when you are this close sideways and about level (tiles). */
  notice: 4,
  level: 1.5,
  /** Seconds the wedge shows before the frost (a heavy tell), how long it blows, and the rest after. */
  windup: 0.8,
  blow: 0.5,
  rest: 3,
  /** Cone: length, mouth height above its feet, half height at the mouth and how fast it widens. */
  reach: 4.5,
  mouth: 0.55,
  near: 0.2,
  widen: 0.17,
  /** Sting, seconds you stay chilled and the share of walking speed you keep. */
  dmg: 5,
  chill: 2.5,
  slow: 0.55,
} as const;

/** Wind-up 0..1 (0 when not drawing breath). Pure. */
export function inhaleShare(e: Enemy): number {
  return e.howlT === undefined || e.howlT >= HOWLER.windup ? 0 : e.howlT / HOWLER.windup;
}

export function blowing(e: Enemy): boolean {
  return e.howlT !== undefined && e.howlT >= HOWLER.windup;
}

/** Half height of the cone `along` tiles from the mouth. Pure; the renderer draws exactly this. */
export function coneHalf(along: number): number {
  return HOWLER.near + along * HOWLER.widen;
}

/** True when a body with feet at (x, y), half width `half` and height `h` is inside the cone. Pure. */
export function inBreath(e: Enemy, x: number, y: number, half: number, h: number): boolean {
  const along = (x - e.x) * e.dir;
  if (along < -half || along > HOWLER.reach + half) return false;
  const spread = coneHalf(Math.max(0, Math.min(HOWLER.reach, along)));
  const my = e.y - HOWLER.mouth;
  return y > my - spread && y - h < my + spread;
}

/** Advance the breath. Returns true while it holds still (drawing in or blowing). */
export function stepHowler(e: Enemy, dt: number, px: number, py: number, grounded: boolean): boolean {
  if (e.howlT === undefined) {
    e.howlCd = Math.max(0, (e.howlCd ?? 0) - dt);
    if (e.howlCd > 0 || !grounded || Math.abs(px - e.x) > HOWLER.notice || Math.abs(py - e.y) > HOWLER.level) return false;
    e.howlT = 0;
    e.dir = px > e.x ? 1 : -1;
    e.inhaled = true;
    return true;
  }
  const was = e.howlT;
  e.howlT += dt;
  if (was < HOWLER.windup && e.howlT >= HOWLER.windup) {
    e.exhaled = true;
    e.breathSpent = false;
  }
  if (e.howlT >= HOWLER.windup + HOWLER.blow) {
    e.howlT = undefined;
    e.howlCd = HOWLER.rest;
    return false;
  }
  return true;
}
