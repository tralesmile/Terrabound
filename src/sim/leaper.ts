/**
 * The piston leaper (P12-B): it walks in, winds its legs down while an amber mark shows where it will
 * land, pounces along a fixed arc to that mark, then sits dazed. Counter: step off the mark and strike
 * while it is stuck; a solid hit during the wind-up cancels the jump. Pure and deterministic.
 */
import type { Enemy } from './enemies';

export const LEAP = {
  /** It pounces from this far away (tiles, horizontal), on roughly level ground. */
  minRange: 2.5,
  maxRange: 7,
  maxRise: 1.6,
  /** Seconds of crouch with the landing mark showing (at least the 0.4 s telegraph rule). */
  windup: 0.6,
  /** Seconds in the air on level ground. */
  flight: 0.65,
  /** Seconds dazed and harmless after landing. */
  daze: 0.9,
  /** Seconds before it can wind up again, counted from take-off or a cancelled crouch. */
  cooldown: 2.6,
} as const;

/** Dazed after a pounce: it cannot hurt. */
export function leapHarmless(e: Enemy): boolean {
  return (e.stunT ?? 0) > 0;
}

/** Wind-up 0..1 for the pose and the landing mark (0 when not crouching). */
export function leapWindup(e: Enemy): number {
  return e.crouchT === undefined ? 0 : Math.min(1, e.crouchT / LEAP.windup);
}

/** Take-off velocity for a flight of LEAP.flight seconds to `toX` under gravity `g`. */
export function leapVelocity(fromX: number, toX: number, g: number): { vx: number; vy: number } {
  return { vx: (toX - fromX) / LEAP.flight, vy: (-g * LEAP.flight) / 2 };
}

/**
 * Advance the wind-up and daze. Returns 'hold' while it stays put (crouching or dazed), 'fly' while it
 * is in the air on its arc (the caller moves it), and null when it should walk like any other creature.
 */
export function stepLeaper(e: Enemy, dt: number, px: number, py: number, grounded: boolean, knocked: boolean, g: number): 'hold' | 'fly' | null {
  e.leapCd = Math.max(0, (e.leapCd ?? 0) - dt);
  if (e.leaping) return 'fly';
  if ((e.stunT ?? 0) > 0) {
    e.stunT = Math.max(0, (e.stunT ?? 0) - dt);
    return 'hold';
  }
  if (e.crouchT !== undefined) {
    if (knocked) {
      // A solid hit spoils the jump.
      e.crouchT = undefined;
      e.leapCd = LEAP.cooldown;
      return null;
    }
    e.crouchT += dt;
    if (e.crouchT < LEAP.windup) return 'hold';
    const v = leapVelocity(e.x, e.leapX ?? px, g);
    e.crouchT = undefined;
    e.vx = v.vx;
    e.vy = v.vy;
    e.leaping = true;
    e.leapCd = LEAP.cooldown;
    return 'fly';
  }
  const dx = Math.abs(px - e.x);
  if (!grounded || knocked || e.leapCd > 0 || dx < LEAP.minRange || dx > LEAP.maxRange || Math.abs(py - e.y) > LEAP.maxRise) return null;
  e.crouchT = 0;
  // The spot is fixed now, so stepping away from the mark beats the pounce.
  e.leapX = px;
  e.leapY = py;
  e.dir = px > e.x ? 1 : -1;
  e.coiled = true;
  return 'hold';
}
