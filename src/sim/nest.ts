/**
 * The scrap nest and its gnats (P12-B swarm and spawner). A rooted mound that swells (the tell), then
 * spits gnats at a nearby player. Destroy the nest and its swarm drops dead. Fair by design: it never
 * bites, only a few gnats live at once, a nest runs dry, and gnats drop nothing, so it is no farm.
 * Pure and deterministic.
 */
import type { Enemy } from './enemies';

export const NEST = {
  /** It wakes when the player is this close and in sight (tiles). */
  notice: 11,
  /** Seconds of visible swelling before gnats burst out (above the 0.4 s telegraph rule). */
  swell: 0.9,
  /** Rest between broods (seconds); the first one comes after a shorter pause. */
  rest: 3.8,
  firstRest: 0.6,
  /** Gnats per brood, most alive from one nest, and how many it can ever make. */
  brood: 2,
  alive: 3,
  total: 8,
} as const;

/** How many gnats the nest may still release right now. Pure. */
export function broodRoom(made: number, alive: number): number {
  return Math.max(0, Math.min(NEST.brood, NEST.alive - alive, NEST.total - made));
}

/** A nest that has made its last gnat sits shrivelled. */
export function nestSpent(e: Enemy): boolean {
  return (e.brooded ?? 0) >= NEST.total;
}

/**
 * Advance a nest. `awake` = the player is near and in sight. `alive` = its gnats still flying.
 * Returns how many gnats to release this step (0 almost always).
 */
export function stepNest(e: Enemy, dt: number, awake: boolean, alive: number): number {
  if (e.hp <= 0) return 0;
  if (e.hatchT !== undefined) {
    // Committed once it swells: stepping away does not cancel it.
    e.hatchT += dt;
    if (e.hatchT < NEST.swell) return 0;
    e.hatchT = undefined;
    e.hatchCd = NEST.rest;
    const n = broodRoom(e.brooded ?? 0, alive);
    e.brooded = (e.brooded ?? 0) + n;
    return n;
  }
  e.hatchCd = Math.max(0, (e.hatchCd ?? NEST.firstRest) - dt);
  if (awake && e.hatchCd === 0 && broodRoom(e.brooded ?? 0, alive) > 0) e.hatchT = 0;
  return 0;
}

/** How puffed up the nest is, 0..1 (0 while resting). Pure. */
export function nestSwell(e: Enemy): number {
  return e.hatchT === undefined ? 0 : Math.min(1, e.hatchT / NEST.swell);
}
