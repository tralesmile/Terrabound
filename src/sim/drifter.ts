/**
 * Rivet drifter (P12-B, Orbital Wreck native): a maintenance pod that only flies because the hold has no
 * weight. It coasts and bounces off the hull, then stops, marks your spot (the tell) and shoves itself
 * there, ricocheting on, so stepping off the line beats it. Break the gravity core and it drops: dazed
 * for the opening hit, then dead weight that never bites. The room is the weapon. Pure and deterministic.
 */
import { daze } from './opening';
import { lowGravAt } from './orbital';
import type { World } from './world';
import type { Enemy } from './enemies';

export const DRIFTER = {
  /** It lines up a shove on a player this close (tiles). */
  reach: 9,
  /** Seconds it hangs and aims (above the 0.4 s telegraph rule). */
  windup: 0.6,
  /** Shove speed (tiles/s) and how long it lasts, bounces included. */
  dash: 9,
  dashTime: 0.8,
  /** Seconds of coasting between shoves: the window to hit it. */
  cooldown: 2.2,
  /** Daze when the field goes (the opening hit). */
  flop: 2.4,
  /** Chance a spawn beside a live wreck is the drifter, while none is alive. */
  spawnShare: 0.5,
  /** A wreck this close (tiles, to its middle) can breed one; never within `clear` of the player. */
  range: 22,
  clear: 5,
} as const;

const G = 42;
const MAX_FALL = 28;

/** An open cell in a live wreck near (px, py), far enough from the player, or null. `rng` is seeded. */
export function drifterSpot(world: World, px: number, py: number, rng: () => number): { x: number; y: number } | null {
  const out: { x: number; y: number }[] = [];
  for (const s of world.structures) {
    if (s.kind !== 'orbital' || Math.hypot((s.x0 + s.x1) / 2 - px, (s.y0 + s.y1) / 2 - py) > DRIFTER.range) continue;
    for (let y = s.y0 + 2; y < s.y1 - 1; y++)
      for (let x = s.x0 + 2; x < s.x1 - 1; x++)
        if (!world.isSolid(x, y) && lowGravAt(world, x + 0.5, y + 0.5) && Math.hypot(x + 0.5 - px, y + 0.5 - py) >= DRIFTER.clear) out.push({ x, y });
  }
  return out.length === 0 ? null : out[Math.floor(rng() * out.length)];
}

/** Harmless once the field has dropped it, and while dazed. */
export function drifterHarmless(e: Enemy): boolean {
  return e.dry === true || (e.stunT ?? 0) > 0;
}

/** Aim 0..1 while lining up a shove (0 otherwise). Pure. */
export function drifterShare(e: Enemy): number {
  return e.markT === undefined ? 0 : Math.min(1, e.markT / DRIFTER.windup);
}

type Move = (dx: number, dy: number) => { hitX: boolean; hitY: boolean };

/** Coast and bounce: a wall flips that part of the velocity. */
function glide(e: Enemy, dt: number, move: Move): void {
  const r = move(e.vx * dt, e.vy * dt);
  if (r.hitX) e.vx = -e.vx;
  if (r.hitY) e.vy = -e.vy;
  if (Math.abs(e.vx) > 0.2) e.dir = e.vx > 0 ? 1 : -1;
}

/** Set the velocity to `speed` along (dx, dy). */
function aim(e: Enemy, dx: number, dy: number, speed: number): void {
  const d = Math.hypot(dx, dy) || 1;
  e.vx = (dx / d) * speed;
  e.vy = (dy / d) * speed;
}

/** Advance a rivet drifter. (px, py) is the player's feet; `marked` is set on the frame it starts to aim. */
export function stepDrifter(world: World, e: Enemy, h: number, speed: number, dt: number, px: number, py: number, move: Move): void {
  e.snareCd = Math.max(0, (e.snareCd ?? DRIFTER.cooldown / 2) - dt);
  if (e.dry || !lowGravAt(world, e.x, e.y - h / 2)) {
    if (!e.dry) {
      e.dry = true;
      e.markT = undefined;
      e.leaping = false;
      e.vx = 0;
      daze(e, DRIFTER.flop);
    }
    e.stunT = Math.max(0, (e.stunT ?? 0) - dt);
    e.vx *= Math.max(0, 1 - 6 * dt);
    e.vy = Math.min(MAX_FALL, e.vy + G * dt);
    if (move(e.vx * dt, e.vy * dt).hitY) e.vy = 0;
    return;
  }
  const tx = px - e.x;
  const ty = py - 0.9 - (e.y - h / 2);
  if (e.iframes > 0) {
    // Knocked: it tumbles off and keeps the new heading; a hit also spoils the aim.
    e.markT = undefined;
    e.leaping = false;
    glide(e, dt, move);
    return;
  }
  if (e.markT !== undefined) {
    e.markT += dt;
    if (e.markT < DRIFTER.windup) return;
    e.markT = undefined;
    aim(e, (e.markX ?? px) - e.x, (e.markY ?? py) - (e.y - h / 2), DRIFTER.dash);
    e.dir = e.vx >= 0 ? 1 : -1;
    e.leaping = true;
    e.sprintT = DRIFTER.dashTime;
    return;
  }
  if (e.leaping) {
    e.sprintT = (e.sprintT ?? 0) - dt;
    if (e.sprintT <= 0) {
      e.leaping = false;
      e.snareCd = DRIFTER.cooldown;
    }
    glide(e, dt, move);
    return;
  }
  if (e.snareCd === 0 && Math.hypot(tx, ty) <= DRIFTER.reach) {
    e.markT = 0;
    e.markX = px;
    e.markY = py - 0.9;
    e.marked = true;
    e.dir = tx >= 0 ? 1 : -1;
    e.vx = 0;
    e.vy = 0;
    return;
  }
  // Coasting: ease back to drift speed along the current heading, or pick one if it has none.
  const v = Math.hypot(e.vx, e.vy);
  if (v < 0.1) aim(e, Math.cos(e.phase), Math.sin(e.phase) || 0.5, speed);
  else {
    const next = v + (speed - v) * Math.min(1, 3 * dt);
    aim(e, e.vx, e.vy, next);
  }
  glide(e, dt, move);
}
