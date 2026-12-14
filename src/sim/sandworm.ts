/**
 * Sandworm (P12-B, Dune Sea native): it swims only through loose dune sand, hunting by the player's
 * steps. At the edge of its sea it bulges the sand (the tell), then lunges out in an arc. Land it on
 * rock and it flops, harmless and open to a hard hit; it then crawls back toward sand. Digging the sand
 * out from around it drops it into the open too. So the terrain is the weapon. Pure and deterministic.
 */
import { T } from './tiles';
import { daze } from './opening';
import type { World } from './world';
import type { Enemy } from './enemies';

export const WORM = {
  /** It hunts a player this close (tiles); further off it idles under the sand. */
  notice: 14,
  /** It can start a lunge when the player is this close to it (tiles). */
  reach: 6,
  /** Seconds the sand bulges before the lunge (above the 0.4 s telegraph rule). */
  windup: 0.75,
  /** Flight seconds the arc is aimed to take, and the launch speed limits (tiles/s). */
  flight: 0.6,
  maxVx: 11,
  maxVy: 19,
  /** Seconds it lies helpless after landing on anything but sand. */
  flop: 1.8,
  /** Its slow squirm on rock (tiles/s) and how far it looks for sand. */
  crawl: 1.3,
  scent: 10,
  /** Seconds after diving before it can lunge again. */
  cooldown: 1.4,
  /** Chance a spawn near a sea is the worm, while none is alive. */
  spawnShare: 0.4,
  /** Sand tiles nearby that make a place count as sea (spawning). */
  seaTiles: 24,
} as const;

const G = 42;
const MAX_FALL = 28;

const sand = (world: World, x: number, y: number): boolean => world.get(Math.floor(x), Math.floor(y)) === T.DUNE;

/** A buried worm's middle: it sits inside one sand tile. */
const middle = (e: Enemy, h: number): number => e.y - h / 2;

/** Is there enough loose dune sand within `r` tiles of (x, y) for a worm to live in? Pure. */
export function sandNear(world: World, x: number, y: number, r = 14): boolean {
  let n = 0;
  for (let ty = Math.floor(y) - r; ty <= Math.floor(y) + r; ty++)
    for (let tx = Math.floor(x) - r; tx <= Math.floor(x) + r; tx++) if (world.get(tx, ty) === T.DUNE && ++n >= WORM.seaTiles) return true;
  return false;
}

/** A sand tile 8-18 columns from the player for a fresh worm, or null. `rng` is the sim's seeded rng. */
export function wormSpot(world: World, px: number, py: number, rng: () => number): { x: number; y: number } | null {
  for (let i = 0; i < 40; i++) {
    const x = Math.floor(px + (rng() < 0.5 ? -1 : 1) * (8 + rng() * 10));
    const y = Math.floor(py + (rng() - 0.5) * 12);
    if (world.get(x, y) === T.DUNE && world.get(x, y + 1) !== T.AIR) return { x, y };
  }
  return null;
}

/** Harmless while under the sand or flopping. */
export function wormHarmless(e: Enemy): boolean {
  return e.buried === true || (e.stunT ?? 0) > 0;
}

/** Bulge 0..1 while winding up a lunge (0 otherwise). Pure. */
export function wormShare(e: Enemy): number {
  return e.markT === undefined ? 0 : Math.min(1, e.markT / WORM.windup);
}

/** The open tile beside the sand at (tx, ty) that lies closest to the player: the way out. */
export function wormExit(world: World, tx: number, ty: number, px: number, py: number): { x: number; y: number } | null {
  let best: { x: number; y: number } | null = null;
  let bestD = Infinity;
  for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [-1, -1], [1, -1]] as const) {
    const x = tx + dx;
    const y = ty + dy;
    if (world.blocksEnemy(x, y)) continue;
    const d = Math.hypot(x + 0.5 - px, y + 0.5 - (py - 0.9));
    if (d < bestD) {
      bestD = d;
      best = { x, y };
    }
  }
  return best;
}

/** Launch velocity for an arc from (x0, y0) that reaches (x1, y1) after `WORM.flight` seconds, clamped. */
export function wormArc(x0: number, y0: number, x1: number, y1: number): { vx: number; vy: number } {
  const t = WORM.flight;
  const clamp = (v: number, m: number) => Math.max(-m, Math.min(m, v));
  return { vx: clamp((x1 - x0) / t, WORM.maxVx), vy: clamp((y1 - y0) / t - 0.5 * G * t, WORM.maxVy) };
}

/** Swim one step toward (gx, gy), each axis only if it stays inside sand. */
function swim(world: World, e: Enemy, h: number, gx: number, gy: number, speed: number, dt: number): void {
  const dx = gx - e.x;
  const dy = gy - middle(e, h);
  const d = Math.hypot(dx, dy);
  if (d < 0.05) return;
  const sx = (dx / d) * speed * dt;
  const sy = (dy / d) * speed * dt;
  // The nose leads: probe a little ahead so the body never pokes out of the sea.
  if (sand(world, e.x + sx + Math.sign(sx) * 0.3, middle(e, h))) e.x += sx;
  if (sand(world, e.x, middle(e, h) + sy + Math.sign(sy) * 0.3)) e.y += sy;
  if (Math.abs(dx) > 0.3) e.dir = dx > 0 ? 1 : -1;
}

function dive(e: Enemy, h: number, tx: number, ty: number): void {
  e.x = tx + 0.5;
  e.y = ty + 0.5 + h / 2;
  e.vx = 0;
  e.vy = 0;
  e.buried = true;
  e.leaping = false;
  e.markT = undefined;
  e.snareCd = WORM.cooldown;
  e.surfaced = true;
}

/** Nearest column within scent whose floor (at the worm's height) is sand: the direction home. */
function homeDir(world: World, e: Enemy): number {
  const y = e.y + 0.5;
  for (let r = 0; r <= WORM.scent; r++) {
    if (sand(world, e.x + e.dir * r, y)) return e.dir;
    if (sand(world, e.x - e.dir * r, y)) return -e.dir;
  }
  return 0;
}

type Move = (dx: number, dy: number) => { hitX: boolean; hitY: boolean };

/**
 * Advance a sandworm. (px, py) is the player's feet; `move` is the shared walker collision step.
 * `marked` is set on the frame the sand starts to bulge, `surfaced` when it breaks out or dives.
 */
export function stepWorm(world: World, e: Enemy, h: number, speed: number, dt: number, px: number, py: number, move: Move): void {
  e.snareCd = Math.max(0, (e.snareCd ?? 0) - dt);
  if (e.buried) {
    e.vx = 0;
    e.vy = 0;
    if (!sand(world, e.x, middle(e, h))) {
      // Its sand was dug out or poured away: it tumbles into the open.
      e.buried = false;
      e.markT = undefined;
      daze(e, WORM.flop);
      return;
    }
    const pm = py - 0.9;
    const dist = Math.hypot(px - e.x, pm - middle(e, h));
    if (e.markT !== undefined) {
      e.markT += dt;
      if (e.markT < WORM.windup) return;
      e.markT = undefined;
      const out = wormExit(world, Math.floor(e.x), Math.floor(middle(e, h)), px, py);
      if (!out) {
        e.snareCd = WORM.cooldown;
        return;
      }
      e.x = out.x + 0.5;
      e.y = out.y + 1 - 1e-3;
      const v = wormArc(e.x, e.y, px, py);
      e.vx = v.vx;
      e.vy = v.vy;
      e.dir = v.vx >= 0 ? 1 : -1;
      e.buried = false;
      e.leaping = true;
      e.surfaced = true;
      return;
    }
    if (dist > WORM.notice) return;
    if (e.snareCd === 0 && dist <= WORM.reach && wormExit(world, Math.floor(e.x), Math.floor(middle(e, h)), px, py)) {
      e.markT = 0;
      e.marked = true;
      return;
    }
    swim(world, e, h, px, pm, speed, dt);
    return;
  }
  e.vy = Math.min(MAX_FALL, e.vy + G * dt);
  if (e.leaping) {
    const r = move(e.vx * dt, e.vy * dt);
    if (r.hitX) e.vx = 0;
    if (!r.hitY) return;
    const down = e.vy > 0;
    e.vy = 0;
    if (!down) return;
    if (sand(world, e.x, e.y + 0.05)) dive(e, h, Math.floor(e.x), Math.floor(e.y + 0.05));
    else {
      e.leaping = false;
      e.vx = 0;
      daze(e, WORM.flop);
      e.thudded = true;
    }
    return;
  }
  const grounded = world.isSolid(Math.floor(e.x), Math.floor(e.y + 0.05));
  if (grounded && sand(world, e.x, e.y + 0.05)) {
    // Back on sand: under it goes, stunned or not.
    e.stunT = 0;
    dive(e, h, Math.floor(e.x), Math.floor(e.y + 0.05));
    return;
  }
  e.stunT = Math.max(0, (e.stunT ?? 0) - dt);
  // A knock from a hit slides and dies away; otherwise it lies stunned, then squirms home (or at you).
  if (e.iframes > 0) e.vx *= Math.max(0, 1 - 6 * dt);
  else if (e.stunT > 0 || !grounded) e.vx = 0;
  else {
    const dir = homeDir(world, e) || Math.sign(px - e.x);
    if (dir !== 0) e.dir = dir;
    e.vx = dir * WORM.crawl;
  }
  if (move(e.vx * dt, e.vy * dt).hitY) e.vy = 0;
}
