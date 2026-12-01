/**
 * Shard ram (P12-B, Crystal Flats native): it paws the ground while an amber lane shows where it will
 * run, then charges in a straight line that nothing steers. A wall (yours or the cave's) stops it cold and
 * leaves it dazed; so does the end of the run, briefly. Counter: jump the lane, or stand with a wall at
 * your back and step over it. Pure and deterministic.
 */
import type { Enemy } from './enemies';
import { daze } from './opening';

export const RAM = {
  /** It lowers its head when the player is this far off, level with it (tiles). */
  minRange: 1.8,
  maxRange: 8,
  maxRise: 1.2,
  /** Seconds of pawing with the lane showing (above the 0.4 s telegraph rule). */
  windup: 0.7,
  /** Charge speed (tiles/s) and the longest run (seconds). */
  speed: 11,
  rush: 0.9,
  /** Contact damage while charging (walking uses the kind's `contact`). */
  dmg: 16,
  /** Dazed seconds after hitting a wall, and after running out of breath. */
  crash: 1.6,
  skid: 0.5,
  /** Seconds before it can paw again, counted from the end of a run. */
  cooldown: 2.2,
} as const;

/** Wind-up 0..1 for the pose and the lane (0 when not pawing). */
export function chargeWindup(e: Enemy): number {
  return e.pawT === undefined ? 0 : Math.min(1, e.pawT / RAM.windup);
}

/** Dazed after a run: it cannot hurt. */
export function chargeHarmless(e: Enemy): boolean {
  return (e.stunT ?? 0) > 0;
}

/** End a run: dazed for `daze` seconds. `crashed` flags the wall hit for sound and dust. */
export function endRush(e: Enemy, seconds: number, crashed: boolean): void {
  e.rushT = undefined;
  e.vx = 0;
  daze(e, seconds);
  e.chargeCd = RAM.cooldown;
  if (crashed) e.crashed = true;
}

/**
 * Advance the paw, run and daze. Returns 'hold' while it stands (pawing or dazed), 'rush' while charging
 * (vx is set here, so a hit cannot knock it off its line) and null when it should walk.
 */
export function stepCharger(e: Enemy, dt: number, px: number, py: number, grounded: boolean): 'hold' | 'rush' | null {
  if ((e.stunT ?? 0) > 0) {
    e.stunT = Math.max(0, (e.stunT ?? 0) - dt);
    return 'hold';
  }
  if (e.rushT !== undefined) {
    e.rushT += dt;
    if (e.rushT < RAM.rush) {
      e.vx = e.dir * RAM.speed;
      return 'rush';
    }
    endRush(e, RAM.skid, false);
    return 'hold';
  }
  if (e.pawT !== undefined) {
    // Committed: the direction was fixed when it lowered its head.
    e.pawT += dt;
    if (e.pawT < RAM.windup) return 'hold';
    e.pawT = undefined;
    e.rushT = 0;
    e.vx = e.dir * RAM.speed;
    return 'rush';
  }
  e.chargeCd = Math.max(0, (e.chargeCd ?? 0) - dt);
  const dx = Math.abs(px - e.x);
  if (!grounded || e.chargeCd > 0 || dx < RAM.minRange || dx > RAM.maxRange || Math.abs(py - e.y) > RAM.maxRise) return null;
  e.pawT = 0;
  e.dir = px > e.x ? 1 : -1;
  e.pawed = true;
  return 'hold';
}

/** How far the run can go from here (tiles ahead of the body's centre): to the first wall, else full breath. */
export function chargeLane(world: { blocksEnemy(x: number, y: number): boolean }, x: number, y: number, halfW: number, h: number, dir: number): number {
  const full = RAM.speed * RAM.rush;
  const y0 = Math.floor(y - h);
  const y1 = Math.floor(y - 1e-6);
  const front = x + dir * halfW;
  for (let tx = Math.floor(front) + dir; (tx - front) * dir < full; tx += dir) {
    for (let ty = y0; ty <= y1; ty++) {
      if (world.blocksEnemy(tx, ty)) return Math.max(0, ((dir > 0 ? tx : tx + 1) - front) * dir) + halfW;
    }
  }
  return full + halfW;
}
