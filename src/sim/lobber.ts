/**
 * Slag lobber (P12-B, Ash Dunes native): it plants itself and stokes while a ring marks where the glob
 * will land, then lobs it in a fixed arc. The spot is where you stood when it began, so one step dodges
 * it. Anything solid in the way catches the glob (a roof over your head is a shield), and up close it
 * cannot lob at all. It never starts a throw that could not land. Pure and deterministic.
 */
import type { Enemy } from './enemies';

export const LOB = {
  /** Throw distances (tiles, centre to the marked spot) and the largest height difference. */
  minRange: 2.8,
  maxRange: 8.5,
  maxRise: 4,
  /** Seconds of stoking with the mark showing, then seconds in the air. */
  windup: 0.8,
  flight: 0.75,
  /** Height of the arc above the straight line (tiles) and the mouth's height above its feet. */
  arc: 2,
  mouth: 0.8,
  /** Splash radius (tiles) and damage. */
  radius: 1.3,
  dmg: 14,
  /** Rest after a glob lands (seconds). */
  cooldown: 2.4,
} as const;

interface Solid {
  isSolid(x: number, y: number): boolean;
}

export interface Arc {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** Glob position at flight share s (0 at the mouth, 1 on the mark). Pure. */
export function arcPoint(a: Arc, s: number): { x: number; y: number } {
  return { x: a.x0 + (a.x1 - a.x0) * s, y: a.y0 + (a.y1 - a.y0) * s - LOB.arc * 4 * s * (1 - s) };
}

/** True when nothing solid sits on the arc before it reaches the mark. */
export function arcClear(world: Solid, a: Arc): boolean {
  for (let i = 1; i < 30; i++) {
    const p = arcPoint(a, i / 30);
    if (world.isSolid(Math.floor(p.x), Math.floor(p.y))) return false;
  }
  return true;
}

/** The arc from this lobber to the spot it marked, or null when it is not throwing. */
export function lobArc(e: Enemy): Arc | null {
  if (e.lobX0 === undefined || e.lobY0 === undefined || e.lobX1 === undefined || e.lobY1 === undefined) return null;
  return { x0: e.lobX0, y0: e.lobY0, x1: e.lobX1, y1: e.lobY1 };
}

/** Wind-up 0..1 for the pose and the mark (0 when not stoking). */
export function stokeShare(e: Enemy): number {
  return e.stokeT === undefined ? 0 : Math.min(1, e.stokeT / LOB.windup);
}

/** Where the glob is now, or null when none is in the air. */
export function globAt(e: Enemy): { x: number; y: number } | null {
  const a = lobArc(e);
  return a && e.lobT !== undefined ? arcPoint(a, Math.min(1, e.lobT / LOB.flight)) : null;
}

function land(e: Enemy, x: number, y: number): void {
  e.lobT = undefined;
  e.splat = { x, y };
  e.lobCd = LOB.cooldown;
}

/**
 * Advance one throw. Returns true while it is planted (stoking or watching its glob). Sets `stoked` on
 * the frame the mark appears, `lobbed` when the glob leaves and `splat` where it bursts.
 */
export function stepLobber(world: Solid, e: Enemy, dt: number, px: number, py: number, grounded: boolean): boolean {
  if (e.lobT !== undefined) {
    const a = lobArc(e)!;
    e.lobT += dt;
    const s = Math.min(1, e.lobT / LOB.flight);
    const p = arcPoint(a, s);
    if (world.isSolid(Math.floor(p.x), Math.floor(p.y))) land(e, p.x, p.y);
    else if (s >= 1) land(e, a.x1, a.y1);
    return true;
  }
  if (e.stokeT !== undefined) {
    e.stokeT += dt;
    if (e.stokeT < LOB.windup) return true;
    e.stokeT = undefined;
    e.lobT = 0;
    e.lobbed = true;
    return true;
  }
  e.lobCd = Math.max(0, (e.lobCd ?? 0) - dt);
  const dx = Math.abs(px - e.x);
  if (!grounded || e.lobCd > 0 || dx < LOB.minRange || dx > LOB.maxRange || Math.abs(py - e.y) > LOB.maxRise) return false;
  // Aim just above the player's feet, so the mark sits on the ground they stand on.
  const a: Arc = { x0: e.x, y0: e.y - LOB.mouth, x1: px, y1: py - 0.2 };
  if (!arcClear(world, a)) return false;
  e.lobX0 = a.x0;
  e.lobY0 = a.y0;
  e.lobX1 = a.x1;
  e.lobY1 = a.y1;
  e.stokeT = 0;
  e.dir = px > e.x ? 1 : -1;
  e.stoked = true;
  return true;
}
