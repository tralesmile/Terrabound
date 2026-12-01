/**
 * Opening hit (P12-A game feel): a foe you baited into a daze (leaper, ram, lurker) takes extra from
 * your first strike, with a heavier freeze. One per daze, so it rewards the read and never turns into a
 * damage loop. Pets, drones and turrets never get it: it is the player's reward. Pure and deterministic.
 */
import type { Enemy } from './enemies';
import type { HitClass } from './hitfeel';

export const OPENING = {
  /** Damage multiplier (rounded up). */
  mult: 1.5,
  /** Hit-stop seconds: the "strong hit" tier, above every ordinary class. */
  stop: 0.08,
  /** Screen trauma added on top of the attack class. */
  trauma: 0.2,
} as const;

const MINE: readonly HitClass[] = ['melee', 'ranged', 'blast', 'ram'];

/** True while a dazed foe still has its opening to give. */
export function isOpen(e: Enemy): boolean {
  return (e.stunT ?? 0) > 0 && e.openSpent !== true;
}

export function takesOpening(e: Enemy, cls: HitClass): boolean {
  return isOpen(e) && MINE.includes(cls);
}

export function openingDamage(dmg: number): number {
  return Math.ceil(dmg * OPENING.mult);
}

/** Start a daze with a fresh opening. */
export function daze(e: Enemy, seconds: number): void {
  e.stunT = seconds;
  e.openSpent = undefined;
}
