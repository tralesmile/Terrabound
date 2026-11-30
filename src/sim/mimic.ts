/**
 * The mimic chest (P12-B). Fair by design: it sits still as a chest, but its lid parts and shows teeth
 * every few seconds. Walking up, using it or hurting it opens it: a harmless reveal, then it leaps.
 * It is rare (never two at once) and pays out more than a common kill. Pure and deterministic.
 */
import type { Enemy } from './enemies';

export const MIMIC = {
  /** It gives itself away when the player's feet come this close (tiles). */
  notice: 1.5,
  /** Seconds of harmless gaping before it moves (at least the 0.4 s telegraph rule). */
  reveal: 0.7,
  /** Seconds between lid twitches while disguised, and how long each lasts. */
  breathe: 3.2,
  twitch: 0.5,
  /** Using it (E) from this far opens it (tiles, to its middle). */
  poke: 2.6,
} as const;

/** Still passing as a chest: nothing automatic may target it, or the secret is out. */
export function mimicHidden(e: Enemy): boolean {
  return e.disguised === true;
}

/** It cannot hurt while disguised or while the lid is still swinging open. */
export function mimicHarmless(e: Enemy): boolean {
  return e.disguised === true || e.revealT !== undefined;
}

/** Drop the disguise and start the reveal. */
export function openMimic(e: Enemy): void {
  if (!e.disguised) return;
  e.disguised = false;
  e.revealT = 0;
  e.unmasked = true;
}

/** Advance the disguise and reveal. Returns true while it stays put. */
export function stepMimic(e: Enemy, maxHp: number, dt: number, px: number, py: number): boolean {
  if (e.disguised) {
    if (e.hp < maxHp || Math.hypot(px - e.x, py - e.y) <= MIMIC.notice) openMimic(e);
    else return true;
  }
  if (e.revealT === undefined) return false;
  e.revealT += dt;
  e.dir = px > e.x ? 1 : -1;
  if (e.revealT < MIMIC.reveal) return true;
  e.revealT = undefined;
  return false;
}

/** How far the disguised lid has parted, 0..1: shut most of the time, a slow gape each breath. Pure. */
export function mimicTwitch(age: number, phase: number): number {
  const t = (((age + phase) % MIMIC.breathe) + MIMIC.breathe) % MIMIC.breathe;
  return t >= MIMIC.twitch ? 0 : Math.sin((t / MIMIC.twitch) * Math.PI);
}
