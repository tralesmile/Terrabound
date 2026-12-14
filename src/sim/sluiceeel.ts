/**
 * Sluice eel (P12-B, Flooded Ruins native): lives only in the water of the drowned halls. It coils and
 * marks a spot (the tell), then darts there in a straight line, so stepping off the line beats it. Drain
 * the hall and it is beached: helpless, harmless and open to a hard hit until water reaches it again.
 * The terrain is the weapon. Pure and deterministic.
 */
import { levelAt, SWIM_LEVEL } from './liquids';
import { daze } from './opening';
import { T } from './tiles';
import type { World } from './world';
import type { Enemy } from './enemies';

export const EEL = {
  /** It hunts a swimmer or wader this close (tiles). */
  notice: 14,
  /** It can coil when the player is this close (tiles). */
  reach: 7,
  /** Seconds it coils before the dart (above the 0.4 s telegraph rule). */
  windup: 0.65,
  /** Dart speed (tiles/s) and longest dart (seconds). */
  dart: 10,
  dartTime: 0.6,
  /** Seconds after a dart before it can coil again: the window to hit it. */
  cooldown: 1.5,
  /** Daze when the water leaves it (the opening hit). */
  flop: 2.4,
  /** Squirm speed on dry floor (tiles/s) and how far it smells water. */
  crawl: 0.9,
  scent: 8,
  /** Idle patrol speed (tiles/s). */
  drift: 0.9,
  /** Chance a spawn near a flooded hall is the eel, while none is alive. */
  spawnShare: 0.5,
  /** A hall this close (tiles, to its middle) can breed one; never within `clear` of the player. */
  range: 22,
  clear: 5,
} as const;

const G = 42;
const MAX_FALL = 28;

/** Water deep enough to swim in at (x, y). Pure. */
export function eelWater(world: World, x: number, y: number): boolean {
  const tx = Math.floor(x);
  const ty = Math.floor(y);
  return world.get(tx, ty) === T.WATER && levelAt(world, tx, ty) >= SWIM_LEVEL;
}

/** Wet cells of the drowned halls near (px, py) that are far enough from the player to breed in. */
function pools(world: World, px: number, py: number): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [];
  for (const s of world.structures) {
    if (s.kind !== 'drowned' || Math.hypot((s.x0 + s.x1) / 2 - px, (s.y0 + s.y1) / 2 - py) > EEL.range) continue;
    for (let y = s.y0; y <= s.y1; y++)
      for (let x = s.x0; x <= s.x1; x++) if (eelWater(world, x, y) && Math.hypot(x + 0.5 - px, y + 0.5 - py) >= EEL.clear) out.push({ x, y });
  }
  return out;
}

/** True when a flooded hall close by can breed an eel. */
export function waterNear(world: World, px: number, py: number): boolean {
  return pools(world, px, py).length > 0;
}

/** A water cell for a fresh eel, or null. `rng` is the sim's seeded rng. */
export function eelSpot(world: World, px: number, py: number, rng: () => number): { x: number; y: number } | null {
  const p = pools(world, px, py);
  return p.length === 0 ? null : p[Math.floor(rng() * p.length)];
}

/** Harmless while beached or dazed. */
export function eelHarmless(e: Enemy): boolean {
  return e.dry === true || (e.stunT ?? 0) > 0;
}

/** Coil 0..1 while winding up a dart (0 otherwise). Pure. */
export function eelShare(e: Enemy): number {
  return e.markT === undefined ? 0 : Math.min(1, e.markT / EEL.windup);
}

type Move = (dx: number, dy: number) => { hitX: boolean; hitY: boolean };

/** Move through water only: each axis is taken if the nose would stay wet. Returns false when blocked. */
function swim(world: World, e: Enemy, h: number, sx: number, sy: number): boolean {
  let free = true;
  if (sx !== 0) {
    if (eelWater(world, e.x + sx + Math.sign(sx) * 0.45, e.y - h / 2)) e.x += sx;
    else free = false;
  }
  if (sy !== 0) {
    if (eelWater(world, e.x, e.y - h / 2 + sy + Math.sign(sy) * 0.3)) e.y += sy;
    else free = false;
  }
  return free;
}

/** Direction of the nearest water along its floor row, or 0 if it smells none. */
function waterDir(world: World, e: Enemy, h: number): number {
  for (let r = 1; r <= EEL.scent; r++) {
    for (const d of [e.dir, -e.dir]) if (eelWater(world, e.x + d * r, e.y - h / 2) || eelWater(world, e.x + d * r, e.y + 0.5)) return d;
  }
  return 0;
}

function beached(world: World, e: Enemy, h: number, dt: number, px: number, move: Move): void {
  if (!e.dry) {
    e.dry = true;
    e.markT = undefined;
    e.leaping = false;
    e.vx = 0;
    daze(e, EEL.flop);
  }
  e.stunT = Math.max(0, (e.stunT ?? 0) - dt);
  e.vy = Math.min(MAX_FALL, e.vy + G * dt);
  const grounded = world.isSolid(Math.floor(e.x), Math.floor(e.y + 0.05));
  if (e.iframes > 0) e.vx *= Math.max(0, 1 - 6 * dt);
  else if (e.stunT > 0 || !grounded) e.vx = 0;
  else {
    const dir = waterDir(world, e, h) || Math.sign(px - e.x);
    if (dir !== 0) e.dir = dir;
    e.vx = dir * EEL.crawl;
  }
  if (move(e.vx * dt, e.vy * dt).hitY) e.vy = 0;
}

/**
 * Advance a sluice eel. (px, py) is the player's feet; `move` is the shared walker collision step.
 * `marked` is set on the frame it starts to coil.
 */
export function stepEel(world: World, e: Enemy, h: number, speed: number, dt: number, px: number, py: number, move: Move): void {
  e.snareCd = Math.max(0, (e.snareCd ?? 0) - dt);
  if (!eelWater(world, e.x, e.y - h / 2)) return beached(world, e, h, dt, px, move);
  if (e.dry) {
    e.dry = false;
    e.stunT = 0;
    e.vy = 0;
    e.snareCd = EEL.cooldown;
  }
  if (e.leaping) {
    e.sprintT = (e.sprintT ?? 0) - dt;
    if (!swim(world, e, h, e.vx * dt, e.vy * dt) || e.sprintT <= 0) {
      e.leaping = false;
      e.snareCd = EEL.cooldown;
    }
    return;
  }
  if ((e.stunT ?? 0) > 0 || e.iframes > 0) {
    e.stunT = Math.max(0, (e.stunT ?? 0) - dt);
    swim(world, e, h, e.vx * dt, 0);
    e.vx *= Math.max(0, 1 - 6 * dt);
    return;
  }
  const tx = px - e.x;
  const ty = py - 0.9 - (e.y - h / 2);
  const dist = Math.hypot(tx, ty);
  if (e.markT !== undefined) {
    e.vx = 0;
    e.vy = 0;
    e.markT += dt;
    if (e.markT < EEL.windup) return;
    e.markT = undefined;
    const dx = (e.markX ?? px) - e.x;
    const dy = (e.markY ?? py) - (e.y - h / 2);
    const d = Math.hypot(dx, dy) || 1;
    e.vx = (dx / d) * EEL.dart;
    e.vy = (dy / d) * EEL.dart;
    e.dir = e.vx >= 0 ? 1 : -1;
    e.leaping = true;
    e.sprintT = EEL.dartTime;
    return;
  }
  if (dist <= EEL.notice) {
    e.dir = tx >= 0 ? 1 : -1;
    if (e.snareCd === 0 && dist <= EEL.reach) {
      e.markT = 0;
      e.markX = px;
      e.markY = py - 0.9;
      e.marked = true;
      return;
    }
    // Cooling down it circles a few tiles off instead of sitting on the player.
    const k = e.snareCd > 0 && dist < 3 ? -0.5 : 1;
    const d = dist || 1;
    e.vx = (tx / d) * speed * k;
    e.vy = (ty / d) * speed * k;
    swim(world, e, h, e.vx * dt, e.vy * dt);
    return;
  }
  e.vy = 0;
  e.vx = e.dir * EEL.drift;
  if (!swim(world, e, h, e.vx * dt, 0)) e.dir = -e.dir;
}
