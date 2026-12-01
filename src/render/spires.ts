/**
 * Crystal Flats landmarks: big faceted growths standing behind the ground, so the biome has shapes of its
 * own instead of one level slab. Scenery only: drawn behind every tile, translucent and without the ink
 * outline blocks have, so it never reads as something solid or minable. Layout is pure and seeded.
 */
import { PAD_CLEAR } from '../sim/structures';
import { B } from '../sim/biomes';
import { hash2 } from '../sim/rng';

/** One growth is offered every this many columns, and this share of offers grow. */
export const SPIRE_SPACING = 7;
export const SPIRE_SHARE = 0.7;
/** Tallest and shortest main shard (tiles). */
export const SPIRE_MIN = 2.4;
export const SPIRE_MAX = 6.2;

export interface Shard {
  /** Offset of the foot from the cluster's column centre (tiles). */
  dx: number;
  /** Height and half width (tiles). */
  h: number;
  w: number;
  /** Sideways offset of the tip (tiles). */
  lean: number;
}

export interface Spire {
  col: number;
  shards: Shard[];
}

interface SpireWorld {
  w: number;
  padX: number;
  biome: ArrayLike<number>;
}

/** The growth offered by slot `i` (columns i * spacing onward), or null. Pure. */
export function spireAt(world: SpireWorld, i: number): Spire | null {
  if (hash2(i, 1, 7301) >= SPIRE_SHARE) return null;
  const col = i * SPIRE_SPACING + Math.floor(hash2(i, 2, 7302) * (SPIRE_SPACING - 2));
  if (col < 0 || col >= world.w || world.biome[col] !== B.CRYSTAL || Math.abs(col - world.padX) <= PAD_CLEAR) return null;
  const main = SPIRE_MIN + hash2(i, 3, 7303) * (SPIRE_MAX - SPIRE_MIN);
  const shards: Shard[] = [{ dx: 0, h: main, w: 0.42 + main * 0.07, lean: (hash2(i, 4, 7304) - 0.5) * 1.1 }];
  const sides = 2 + Math.floor(hash2(i, 5, 7305) * 3);
  for (let k = 0; k < sides; k++) {
    const side = k % 2 === 0 ? -1 : 1;
    const h = main * (0.25 + hash2(i, 10 + k, 7306) * 0.35);
    const reach = 0.5 + hash2(i, 20 + k, 7307) * 1.1;
    shards.push({ dx: side * reach, h, w: 0.22 + h * 0.07, lean: side * (0.35 + hash2(i, 30 + k, 7308) * 0.8) });
  }
  // Short shards last, so they stand in front of the tall one.
  return { col, shards: shards.sort((a, b) => b.h - a.h) };
}

/**
 * Draw one growth with its feet at (x, base) in pixels. `ts` is the tile size, `u` one art pixel,
 * `light` 0..1 daylight, `glint` 0..1 the strength of the travelling sparkle.
 */
export function drawSpire(ctx: CanvasRenderingContext2D, s: Spire, x: number, base: number, ts: number, u: number, light: number, glint: number): void {
  const lit = 0.45 + 0.55 * light;
  const rgb = (r: number, g: number, b: number, a: number): string => `rgba(${Math.round(r * lit)},${Math.round(g * lit)},${Math.round(b * lit)},${a})`;
  const body = rgb(104, 74, 170, 0.92);
  const face = rgb(164, 128, 226, 0.85);
  const edge = rgb(226, 208, 255, 0.75);
  const poly = (color: string, pts: [number, number][]): void => {
    ctx.fillStyle = color;
    ctx.beginPath();
    pts.forEach(([px, py], n) => (n === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
    ctx.closePath();
    ctx.fill();
  };
  for (const sh of s.shards) {
    const fx = x + sh.dx * ts;
    const half = sh.w * ts;
    const tipX = fx + sh.lean * ts;
    const tipY = base - sh.h * ts;
    // Shoulders: the prism stays wide most of the way up, then closes to a point.
    const sx = fx + sh.lean * ts * 0.72;
    const sy = base - sh.h * ts * 0.72;
    poly(body, [[fx - half, base], [sx - half * 0.85, sy], [tipX, tipY], [sx + half * 0.85, sy], [fx + half, base]]);
    poly(face, [[fx - half, base], [sx - half * 0.85, sy], [tipX, tipY], [sx - half * 0.1, sy + u * 3], [fx - half * 0.15, base]]);
    ctx.strokeStyle = edge;
    ctx.lineWidth = u;
    ctx.beginPath();
    ctx.moveTo(fx - half, base);
    ctx.lineTo(sx - half * 0.85, sy);
    ctx.lineTo(tipX, tipY);
    ctx.lineTo(sx - half * 0.1, sy + u * 3);
    ctx.lineTo(fx - half * 0.15, base);
    ctx.stroke();
  }
  if (glint > 0) {
    // One small star on the tallest tip.
    const top = s.shards[0];
    const gx = Math.round(x + (top.dx + top.lean) * ts);
    const gy = Math.round(base - top.h * ts + u * 2);
    const r = Math.ceil(u * 4 * glint);
    ctx.fillStyle = `rgba(236,252,255,${(0.9 * glint).toFixed(3)})`;
    ctx.fillRect(gx - r, gy, 2 * r + u, u);
    ctx.fillRect(gx, gy - r, u, 2 * r + u);
  }
}
