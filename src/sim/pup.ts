/**
 * Pup whistle, the ground summoner: a whistle calls a robot pup that trots after you, runs at the nearest foe
 * and bites it. One at a time (a new whistle replaces it). No battery. Pure data and checks.
 */
export const PUP = {
  life: 30,
  /** Seconds between bites. */
  cd: 0.8,
  /** Sight range in tiles. */
  range: 7,
  /** Bite damage as a share of the weapon damage. */
  dmgMul: 0.8,
  /** Bite reach in tiles. */
  reach: 0.9,
  speed: 5,
  hop: 9,
  gravity: 30,
  /** Stay about this far from the owner when idle. */
  idle: 1.5,
} as const;

export interface Pup {
  x: number;
  y: number;
  vy: number;
  t: number;
  cd: number;
  dir: 1 | -1;
}

export function callPup(x: number, y: number): Pup {
  return { x, y, vy: 0, t: 0, cd: 0.3, dir: 1 };
}

/** Nearest foe within sight, or undefined. */
export function pupTarget<T extends { x: number; y: number }>(p: Pup, foes: readonly T[]): T | undefined {
  let best: T | undefined;
  let bd: number = PUP.range;
  for (const f of foes) {
    const d = Math.hypot(f.x - p.x, f.y - p.y);
    if (d <= bd) {
      bd = d;
      best = f;
    }
  }
  return best;
}

/** Walk toward goalX, hop a one-tile step, fall under gravity. `solid` tests a tile. */
export function stepPup(p: Pup, dt: number, goalX: number, solid: (tx: number, ty: number) => boolean): void {
  p.t += dt;
  p.cd -= dt;
  const dx = goalX - p.x;
  if (Math.abs(dx) > 0.15) {
    p.dir = dx < 0 ? -1 : 1;
    const nx = p.x + p.dir * Math.min(Math.abs(dx), PUP.speed * dt);
    const ahead = Math.floor(nx + p.dir * 0.4);
    const feet = Math.floor(p.y - 0.1);
    const onGround = solid(Math.floor(p.x), Math.floor(p.y + 0.05));
    if (!solid(ahead, feet)) p.x = nx;
    else if (onGround && !solid(ahead, feet - 1)) p.vy = -PUP.hop;
  }
  p.vy += PUP.gravity * dt;
  const ny = p.y + p.vy * dt;
  if (p.vy >= 0 && solid(Math.floor(p.x), Math.floor(ny))) {
    p.y = Math.floor(ny);
    p.vy = 0;
  } else if (p.vy < 0 && solid(Math.floor(p.x), Math.floor(ny - 0.9))) p.vy = 0;
  else p.y = ny;
}
