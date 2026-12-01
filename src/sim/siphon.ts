/**
 * Frost siphon (P12-B, Frozen Spires native): it attacks the battery clock instead of your health. It
 * hangs back, draws a thin thread to you (the tell), then drinks charge along it. Get out of reach or
 * put anything solid between you to snap the thread; destroy it and every drop it took comes back. So
 * each one is a choice: spend time chasing a refund, or leave. It never empties you: below a floor of
 * charge it cannot drink. Pure and deterministic.
 */
import type { Enemy } from './enemies';

export const SIPHON = {
  /** It reaches for you inside this range, and the thread snaps beyond `reach` (tiles). */
  notice: 5.5,
  reach: 7,
  /** Where it likes to hang, and how far either side of that it will drift before moving (tiles). */
  hold: 3.6,
  slack: 0.6,
  /** Seconds the thread shows before it drinks, the longest drink, and the rest afterwards. */
  windup: 0.8,
  drink: 3,
  cooldown: 3.5,
  /** Battery per second, and the share of a full battery it can never take you below. */
  rate: 8,
  floor: 0.15,
} as const;

/** Thread wind-up 0..1 (0 when not reaching). */
export function linkShare(e: Enemy): number {
  return e.linkT === undefined ? 0 : Math.min(1, e.linkT / SIPHON.windup);
}

/** Drop the thread and rest. */
export function snapLink(e: Enemy): void {
  e.linkT = undefined;
  e.drinkT = undefined;
  e.siphonCd = SIPHON.cooldown;
}

/**
 * Advance the thread. `sees` = nothing solid between them, `dist` in tiles. Sets `linked` on the frame
 * the tell starts. Returns true while it is drinking (the game takes the charge).
 */
export function stepSiphon(e: Enemy, dt: number, dist: number, sees: boolean): boolean {
  if (e.drinkT !== undefined) {
    e.drinkT += dt;
    if (!sees || dist > SIPHON.reach || e.drinkT >= SIPHON.drink) {
      snapLink(e);
      return false;
    }
    return true;
  }
  if (e.linkT !== undefined) {
    // A hit while it is still reaching breaks its focus.
    if (!sees || dist > SIPHON.reach || e.iframes > 0) {
      snapLink(e);
      return false;
    }
    e.linkT += dt;
    if (e.linkT < SIPHON.windup) return false;
    e.linkT = undefined;
    e.drinkT = 0;
    return true;
  }
  e.siphonCd = Math.max(0, (e.siphonCd ?? 0) - dt);
  if (e.siphonCd === 0 && sees && dist <= SIPHON.notice) {
    e.linkT = 0;
    e.linked = true;
  }
  return false;
}

/** Charge taken over `dt` from `battery` of `max`: the rate, never below the floor. Pure. */
export function siphonTake(battery: number, max: number, dt: number): number {
  return Math.max(0, Math.min(SIPHON.rate * dt, battery - max * SIPHON.floor));
}

/** Preferred velocity toward its hanging spot: back off when crowded, close in when left behind. */
export function hoverDir(dist: number): -1 | 0 | 1 {
  if (dist < SIPHON.hold - SIPHON.slack) return -1;
  return dist > SIPHON.hold + SIPHON.slack ? 1 : 0;
}
