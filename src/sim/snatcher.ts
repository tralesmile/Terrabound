/**
 * Scrap snatcher (P12-B, Rust Wastes native): it attacks your haul instead of your health. It stops
 * and crouches (the tell), dashes, and if it touches you it pulls a few of your most common material
 * into its sack and runs. Jump the dash, or run it down: it is slower than you and a destroyed one
 * spills everything it took. Let it go and it digs away with the sack. So each theft is a dive
 * choice: spend battery on the chase, or write the scrap off. It never takes tools or kit and never
 * hurts you. Pure and deterministic.
 */
import type { Enemy } from './enemies';
import { ITEMS, type Inventory, type ItemId } from './tiles';

export const SNATCH = {
  /** It eyes your pack from this far (tiles, horizontal) on roughly level ground. */
  notice: 6,
  maxRise: 1.4,
  /** Seconds of crouch with the pack mark showing (above the 0.4 s telegraph rule). */
  windup: 0.6,
  /** Dash speed (tiles/s) and longest dash (s). */
  dash: 8.5,
  dashTime: 0.8,
  /** Most units taken in one grab. */
  take: 3,
  /** Running away: speed (below the suit's 7) and seconds before it escapes for good. */
  flee: 4.6,
  escape: 9,
  /** It also gets away once this far from you (tiles). */
  lost: 18,
  /** Seconds before it can try again after a miss. */
  cooldown: 1.8,
} as const;

/** What a grab would take: your most common material (first listed wins ties), never kit. Pure. */
export function snatchPick(carried: Inventory): { item: ItemId; n: number } | null {
  let item: ItemId | null = null;
  let most = 0;
  for (const id of Object.keys(ITEMS) as ItemId[]) {
    const n = carried[id] ?? 0;
    if (!ITEMS[id].kit && n > most) {
      item = id;
      most = n;
    }
  }
  return item ? { item, n: Math.min(SNATCH.take, most) } : null;
}

/** Crouch 0..1 for the pose and the pack mark (0 when not eyeing). */
export function snatchWindup(e: Enemy): number {
  return e.eyeT === undefined ? 0 : Math.min(1, e.eyeT / SNATCH.windup);
}

/** End a dash empty-handed and rest. */
export function missSnatch(e: Enemy): void {
  e.dashT = undefined;
  e.vx = 0;
  e.snatchCd = SNATCH.cooldown;
}

/** It got hold: start running with the sack. */
export function takeSack(e: Enemy, item: ItemId, n: number): void {
  e.dashT = undefined;
  e.sack = { item, n };
  e.fleeT = 0;
}

/**
 * Advance the crouch, dash and getaway. `greedy` = the player carries something it wants. Returns
 * 'hold' while it crouches, 'dash' or 'flee' while it runs (vx is set here; a hit knocks a fleeing one
 * back for a moment), and null when it should walk. Sets `escaped` once it is away for good.
 */
export function stepSnatcher(e: Enemy, dt: number, px: number, py: number, grounded: boolean, greedy: boolean): 'hold' | 'dash' | 'flee' | null {
  if (e.sack) {
    e.fleeT = (e.fleeT ?? 0) + dt;
    if (e.fleeT >= SNATCH.escape || Math.abs(px - e.x) >= SNATCH.lost) e.escaped = true;
    if (e.iframes === 0) {
      // Away from you; a wall turns it back past you only once it has been blocked (see caller).
      if ((e.boltT ?? 0) <= 0) e.dir = px > e.x ? -1 : 1;
      e.boltT = Math.max(0, (e.boltT ?? 0) - dt);
      e.vx = e.dir * SNATCH.flee;
    } else e.vx *= Math.max(0, 1 - 6 * dt);
    return 'flee';
  }
  if (e.dashT !== undefined) {
    e.dashT += dt;
    // A solid hit spoils the dash.
    if (e.dashT >= SNATCH.dashTime || e.iframes > 0) {
      missSnatch(e);
      return 'hold';
    }
    e.vx = e.dir * SNATCH.dash;
    return 'dash';
  }
  if (e.eyeT !== undefined) {
    if (e.iframes > 0 || !greedy) {
      e.eyeT = undefined;
      e.snatchCd = SNATCH.cooldown;
      return null;
    }
    // Committed: the direction was fixed when it crouched.
    e.eyeT += dt;
    if (e.eyeT < SNATCH.windup) return 'hold';
    e.eyeT = undefined;
    e.dashT = 0;
    e.vx = e.dir * SNATCH.dash;
    return 'dash';
  }
  e.snatchCd = Math.max(0, (e.snatchCd ?? 0) - dt);
  if (!greedy || !grounded || e.snatchCd > 0 || Math.abs(px - e.x) > SNATCH.notice || Math.abs(py - e.y) > SNATCH.maxRise) return null;
  e.eyeT = 0;
  e.dir = px > e.x ? 1 : -1;
  e.eyed = true;
  return 'hold';
}
