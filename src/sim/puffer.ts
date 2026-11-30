/**
 * Spore puffer (P12-B jungle native): a rooted bulb that swells when you come close (the tell), then
 * breathes out a lingering spore cloud. It denies ground instead of chasing: wait it out, which costs
 * battery, or shoot it from outside the cloud. Fair by design: it never bites, one cloud stings at most
 * once, and destroying the bulb clears its cloud at once. Pure and deterministic.
 */
import type { Enemy } from './enemies';

export const PUFF = {
  /** It starts to swell when the player is this close and in sight (tiles). */
  notice: 3,
  /** Seconds of visible swelling before the cloud (above the 0.4 s telegraph rule). */
  swell: 0.8,
  /** How long a cloud hangs, and how long it takes to spread to full size (seconds). */
  linger: 2,
  spread: 0.45,
  /** Full cloud radius (tiles) and its centre's height above the bulb's root. */
  radius: 2.3,
  centre: 0.9,
  dmg: 10,
  /** Pause after a cloud clears (seconds): the safe window to walk past. */
  rest: 2.5,
} as const;

/** Cloud radius `t` seconds after the puff: grows from the bulb to full size. Pure. */
export function cloudRadius(t: number): number {
  return PUFF.radius * (0.3 + 0.7 * Math.min(1, Math.max(0, t) / PUFF.spread));
}

/** How swollen the bulb is, 0..1 (0 while resting or puffing). Pure. */
export function puffSwell(e: Enemy): number {
  return e.puffT === undefined ? 0 : Math.min(1, e.puffT / PUFF.swell);
}

/** Advance a puffer. `awake` = the player is close and in sight. Sets `puffed` on the frame a cloud leaves. */
export function stepPuffer(e: Enemy, dt: number, awake: boolean): void {
  if (e.hp <= 0) return;
  if (e.cloudT !== undefined) {
    e.cloudT += dt;
    if (e.cloudT < PUFF.linger) return;
    e.cloudT = undefined;
    e.puffCd = PUFF.rest;
    return;
  }
  if (e.puffT !== undefined) {
    // Committed once it swells: stepping out of range is how you dodge it, not how you cancel it.
    e.puffT += dt;
    if (e.puffT < PUFF.swell) return;
    e.puffT = undefined;
    e.cloudT = 0;
    e.cloudSpent = false;
    e.puffed = true;
    return;
  }
  e.puffCd = Math.max(0, (e.puffCd ?? 0) - dt);
  if (awake && e.puffCd === 0) e.puffT = 0;
}
