/**
 * Snare bloom (P12-B, Overgrown Ruins second native): a rooted flower that drags you in. It marks the
 * spot you stand on (amber ring, the tell), then lashes that spot: leave the ring and it misses. Caught,
 * you are hauled toward the bloom, whatever lies between (a spore cloud, a drop). Hit the bloom or put
 * anything solid in the way and the vine lets go. Pure and deterministic.
 */
import type { Enemy } from './enemies';

export const SNARE = {
  /** It marks you inside this range, in sight (tiles). */
  notice: 6,
  /** Seconds the ring shows before the lash (above the 0.4 s telegraph rule). */
  windup: 0.8,
  /** The ring's radius: your middle must be inside it when the lash lands. */
  catch: 0.9,
  /** Longest haul, its speed (tiles/s), and the horizontal gap at which it lets go. */
  haul: 0.7,
  pull: 8,
  release: 1.2,
  dmg: 6,
  cooldown: 3,
  /** Height of the flower head above its root (tiles). */
  mouth: 0.65,
} as const;

/** Wind-up 0..1 (0 when not marking). Pure. */
export function snareShare(e: Enemy): number {
  return e.markT === undefined ? 0 : Math.min(1, e.markT / SNARE.windup);
}

/** True when a body whose middle is at (x, y) is inside the marked ring. Pure. */
export function snareCatches(e: Enemy, x: number, y: number): boolean {
  return Math.hypot(x - (e.markX ?? 0), y - (e.markY ?? 0)) <= SNARE.catch;
}

/** Let go (or give up) and rest. */
export function dropVine(e: Enemy): void {
  e.markT = undefined;
  e.haulT = undefined;
  e.snareCd = SNARE.cooldown;
}

/**
 * Advance a bloom. (x, y) is the player's middle, `dist` from the flower head, `sees` = nothing solid
 * between. Sets `marked` on the frame the ring appears and `lashed` when the vine strikes. Returns true
 * while it is hauling (the game moves the player).
 */
export function stepSnare(e: Enemy, dt: number, x: number, y: number, dist: number, sees: boolean): boolean {
  if (e.hp <= 0) return false;
  if (e.haulT !== undefined) {
    e.haulT += dt;
    if (!sees || e.iframes > 0 || e.haulT >= SNARE.haul || Math.abs(x - e.x) <= SNARE.release) {
      dropVine(e);
      return false;
    }
    return true;
  }
  if (e.markT !== undefined) {
    // Committed to the marked spot: moving is how you dodge it, a hit does not stop the lash.
    e.markT += dt;
    if (e.markT < SNARE.windup) return false;
    e.markT = undefined;
    e.lashed = true;
    if (sees && snareCatches(e, x, y)) {
      e.haulT = 0;
      return true;
    }
    e.snareCd = SNARE.cooldown;
    return false;
  }
  e.snareCd = Math.max(0, (e.snareCd ?? 0) - dt);
  if (e.snareCd === 0 && sees && dist <= SNARE.notice && Math.abs(x - e.x) > SNARE.release) {
    e.markT = 0;
    e.markX = x;
    e.markY = y;
    e.marked = true;
  }
  return false;
}
