/**
 * Lodestone crab (P12-B, Rust Wastes second native): while its field is up it drags every pistol bolt
 * that crosses the ring into its core, so neither it nor anything beside it can be shot. Blade it,
 * bomb it, or wait for the field to drop. The ring drawn is exactly the area that catches. Pure and
 * deterministic.
 */
import type { Enemy } from './enemies';

export const LODE = {
  /** It powers up when you are this close (tiles). */
  notice: 9,
  /** Seconds of spin-up, field and recharge. */
  charge: 0.6,
  up: 3.5,
  rest: 2.2,
  /** Catch radius and the distance at which a bolt is swallowed (tiles). */
  radius: 2.6,
  swallow: 0.4,
  /** Height of the core above its feet. */
  core: 0.45,
} as const;

/** True while bolts are being caught. */
export function fieldUp(e: Enemy): boolean {
  return e.hp > 0 && e.magT !== undefined && e.magT >= LODE.charge;
}

/** Spin-up 0..1 (0 when idle or already up). */
export function spinShare(e: Enemy): number {
  return e.magT === undefined || e.magT >= LODE.charge ? 0 : e.magT / LODE.charge;
}

/** True when a bolt at (x, y) is inside this creature's live field. */
export function fieldCatches(e: Enemy, x: number, y: number): boolean {
  return fieldUp(e) && Math.hypot(x - e.x, y - (e.y - LODE.core)) <= LODE.radius;
}

/** Advance the field cycle. `near` = the player is within notice. Sets `hummed` when the field comes up. */
export function stepLodestone(e: Enemy, dt: number, near: boolean): void {
  if (e.magT === undefined) {
    e.magCd = Math.max(0, (e.magCd ?? 0) - dt);
    if (near && e.magCd === 0) e.magT = 0;
    return;
  }
  const was = e.magT;
  e.magT += dt;
  if (was < LODE.charge && e.magT >= LODE.charge) e.hummed = true;
  if (e.magT >= LODE.charge + LODE.up) {
    e.magT = undefined;
    e.magCd = LODE.rest;
  }
}
