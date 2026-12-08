/**
 * Cinder skitter (P12-B, Ash Dunes second native): it rears up glowing, then bolts past you, leaving
 * burning embers on the floor behind it. Hit it while it rears to stop the dash; jump the embers or
 * wait them out. Destroying it puts every ember out. Pure and deterministic.
 */
import type { Enemy } from './enemies';

export const SKITTER = {
  /** It starts a dash when you are this close sideways and about level (tiles). */
  notice: 7,
  level: 2.5,
  /** Seconds it rears before dashing (above the 0.4 s telegraph rule). */
  windup: 0.55,
  /** Dash length (seconds) and speed (tiles/s). */
  dash: 2,
  speed: 5,
  /** Rest after a dash or an interrupted wind-up. */
  rest: 2.4,
  /** Seconds between embers, how long one burns, and the harmless spark time before it bites. */
  every: 0.13,
  life: 2.4,
  arm: 0.35,
  /** Half width of one ember patch (tiles), its sting, and the gap between stings. */
  radius: 0.4,
  dmg: 4,
  again: 0.8,
} as const;

export interface Ember {
  x: number;
  y: number;
  /** Age in seconds. */
  t: number;
}

/** Wind-up 0..1 (0 when not rearing). Pure. */
export function rearShare(e: Enemy): number {
  return e.sprintT === undefined || e.sprintT >= SKITTER.windup ? 0 : e.sprintT / SKITTER.windup;
}

/** True when feet at (x, y) with half width `half` stand in an ember that has caught. Pure. */
export function emberBurns(e: Enemy, x: number, y: number, half: number): boolean {
  return (e.trail ?? []).some((m) => m.t >= SKITTER.arm && Math.abs(m.x - x) < SKITTER.radius + half && Math.abs(m.y - y) < 0.6);
}

function rest(e: Enemy): void {
  e.sprintT = undefined;
  e.sprintCd = SKITTER.rest;
}

/** Age the embers, then advance the dash. Returns 'hold' while rearing, 'dash' while running, else null. */
export function stepSkitter(e: Enemy, dt: number, px: number, py: number, grounded: boolean): 'hold' | 'dash' | null {
  if (e.trail) {
    for (const m of e.trail) m.t += dt;
    e.trail = e.trail.filter((m) => m.t < SKITTER.life);
  }
  e.burnCd = Math.max(0, (e.burnCd ?? 0) - dt);
  if (e.sprintT === undefined) {
    e.sprintCd = Math.max(0, (e.sprintCd ?? 0) - dt);
    if (e.sprintCd > 0 || !grounded || Math.abs(px - e.x) > SKITTER.notice || Math.abs(py - e.y) > SKITTER.level) return null;
    e.sprintT = 0;
    e.dir = px > e.x ? 1 : -1;
    e.reared = true;
    return 'hold';
  }
  const was = e.sprintT;
  e.sprintT += dt;
  if (was < SKITTER.windup) {
    // A hit while it rears stops the dash before any fire is laid.
    if (e.iframes > 0) {
      rest(e);
      return null;
    }
    if (e.sprintT < SKITTER.windup) return 'hold';
    e.emberCd = 0;
  }
  if (e.sprintT >= SKITTER.windup + SKITTER.dash) {
    rest(e);
    return null;
  }
  e.vx = e.dir * SKITTER.speed;
  e.emberCd = (e.emberCd ?? 0) - dt;
  if (grounded && e.emberCd <= 0) {
    e.emberCd = SKITTER.every;
    (e.trail ??= []).push({ x: e.x, y: e.y, t: 0 });
  }
  return 'dash';
}
