/**
 * Corrupted Zone (new biome, slice 1): a few pockets of Hollow bloom around a living heart. While you are
 * near, the heart creeps outward one rock tile at a time (never ore, never walls, never past `maxR`), and
 * standing against the growth drains the battery. Break the heart and the whole pocket withers back to
 * rock. Pure and seeded (hash2 only). World edits are saved like any dig, so nothing new goes in the save.
 */
import { hash2 } from './rng';
import { T } from './tiles';
import { LAYERS, GATE_ROWS, layerAt } from './layers';
import { duneSites } from './dunes';
import type { World } from './world';

export const BLOOM = {
  /** Pockets per world (at least 2). */
  perWidth: 900,
  /** Heart depth below the pad (rows): the first pocket is in the scrap layer, the rest in the circuit layer. */
  shallow: [56, 76] as const,
  deep: [110, 165] as const,
  padClear: 90,
  /** Pocket radius at world creation, and the furthest the growth ever reaches. */
  startR: 3,
  maxR: 9,
  /** Seconds between one new tile per living heart, while the player is within `active` tiles. */
  step: 2.4,
  active: 48,
  /** Extra battery drain per second while touching bloom. */
  drain: 1.6,
  /** Crystals the dying heart sheds. */
  yield: 6,
  tries: 24,
};

/** A placed Cleanser: eats one growth tile per `step` within `radius`, and nothing regrows inside it. */
export const CLEANSE = { radius: 6, step: 0.5 };

const inReach = (c: Cell, x: number, y: number): boolean => (c.x - x) ** 2 + (c.y - y) ** 2 <= CLEANSE.radius ** 2;

/** Cleansers close enough to matter to the pocket around heart `h`. */
export function cleansersNear(world: World, h: Cell): Cell[] {
  const R = BLOOM.maxR + CLEANSE.radius;
  const out: Cell[] = [];
  for (let y = h.y - R; y <= h.y + R; y++) for (let x = h.x - R; x <= h.x + R; x++) if (world.get(x, y) === T.CLEANSER) out.push({ x, y });
  return out;
}

/** The growth tile nearest a cleanser (inside its reach and the pocket), or null. */
export function cleanseTarget(world: World, h: Cell, c: Cell): Cell | null {
  const R = CLEANSE.radius;
  let best: Cell | null = null;
  let bd = Infinity;
  for (let y = c.y - R; y <= c.y + R; y++) {
    for (let x = c.x - R; x <= c.x + R; x++) {
      const d = (x - c.x) ** 2 + (y - c.y) ** 2;
      if (d >= bd || d > R * R || (x - h.x) ** 2 + (y - h.y) ** 2 > BLOOM.maxR ** 2 || world.get(x, y) !== T.BLOOM) continue;
      best = { x, y };
      bd = d;
    }
  }
  return best;
}

/** Rock the growth can take over. */
export const BLOOM_SOFT: ReadonlySet<number> = new Set<number>([T.METAL, T.RUST, T.CIRCUIT]);

export interface Cell {
  x: number;
  y: number;
}

/** Box of a pocket as a structure (discovery and area naming); the heart is its centre. */
const HALF = 5;
export const heartOf = (s: { x0: number; y0: number }): Cell => ({ x: s.x0 + HALF, y: s.y0 + HALF });

/** Carve the pockets. Run after the other set pieces. Returns the hearts placed. */
export function placeBloom(world: World): Cell[] {
  const out: Cell[] = [];
  const n = Math.max(2, Math.floor(world.w / BLOOM.perWidth));
  const seed = world.seed + 877;
  const slice = (world.w - 40) / n;
  const gate = LAYERS[1].top + world.padY;
  const R = BLOOM.maxR;
  for (let i = 0; i < n; i++) {
    const [lo, hi] = i === 0 ? BLOOM.shallow : BLOOM.deep;
    for (let k = 0; k < BLOOM.tries; k++) {
      const x = 20 + Math.floor(slice * i + hash2(i, k * 2 + 1, seed) * slice);
      const y = world.padY + lo + Math.floor(hash2(i, k * 2 + 2, seed) * (hi - lo));
      if (x - R < 3 || x + R > world.w - 4 || y + R > world.h - 6 || y - R <= world.surface[x] + 8) continue;
      if (Math.abs(x - world.padX) < BLOOM.padClear) continue;
      if (y + HALF >= gate - 2 && y - HALF <= gate + GATE_ROWS + 1) continue;
      if (world.structures.some((o) => x + R >= o.x0 && x - R <= o.x1 && y + R >= o.y0 && y - R <= o.y1)) continue;
      if (duneSites(world).some((d) => Math.abs(x - d.cx) <= d.rx + R && Math.abs(y - d.cy) <= d.ry + R)) continue;
      build(world, x, y);
      out.push({ x, y });
      break;
    }
  }
  return out;
}

function build(world: World, cx: number, cy: number): void {
  const r = BLOOM.startR;
  for (let y = cy - r - 1; y <= cy + r + 1; y++) {
    for (let x = cx - r - 1; x <= cx + r + 1; x++) {
      const d = Math.hypot(x - cx, y - cy) + hash2(x, y, world.seed + 881) * 1.2;
      if (d <= r + 0.6 && BLOOM_SOFT.has(world.get(x, y))) world.set(x, y, T.BLOOM);
    }
  }
  // A small chamber above the heart, on a solid bed, so it can be seen and reached.
  for (let y = cy - 2; y <= cy; y++) for (let x = cx - 1; x <= cx + 1; x++) world.set(x, y, T.AIR);
  for (let x = cx - 1; x <= cx + 1; x++) world.set(x, cy + 1, T.BLOOM);
  world.set(cx, cy, T.BLOOM_HEART);
  world.structures.push({ kind: 'bloom', x0: cx - HALF, y0: cy - HALF, x1: cx + HALF, y1: cy + HALF });
}

/** Runtime growth state. Not saved: the tiles are the truth, the heart tile says whether it lives. */
export interface BloomField {
  hearts: Cell[];
  t: number;
  ticks: number;
  /** Time towards the next cleanse. */
  c: number;
  /** Hearts already withered this session. */
  done: boolean[];
}

export function bloomField(world: World): BloomField {
  const hearts = world.structures.filter((s) => s.kind === 'bloom').map(heartOf);
  return { hearts, t: 0, ticks: 0, c: 0, done: hearts.map(() => false) };
}

export interface BloomStep {
  /** Tiles the growth took this step. */
  grown: Cell[];
  /** Tiles cleansers turned back to rock this step, with the cleanser that did it. */
  cleaned: { x: number; y: number; from: Cell }[];
  /** Hearts that died this step, with the tiles that turned back to rock. */
  withered: { x: number; y: number; cells: Cell[] }[];
}

const NEAR: readonly [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1]];

const isBloom = (t: number): boolean => t === T.BLOOM || t === T.BLOOM_HEART;

/** The next tile heart `h` takes, or null when its pocket is full. */
export function growthTarget(world: World, h: Cell, tick: number, guards: readonly Cell[] = []): Cell | null {
  const R = BLOOM.maxR;
  const open: Cell[] = [];
  for (let y = h.y - R; y <= h.y + R; y++) {
    for (let x = h.x - R; x <= h.x + R; x++) {
      if ((x - h.x) ** 2 + (y - h.y) ** 2 > R * R || !BLOOM_SOFT.has(world.get(x, y))) continue;
      if (guards.some((g) => inReach(g, x, y))) continue;
      if (NEAR.some(([dx, dy]) => isBloom(world.get(x + dx, y + dy)))) open.push({ x, y });
    }
  }
  return open.length ? open[Math.floor(hash2(tick, h.x, world.seed + 883) * open.length)] : null;
}

/** Turn a dead heart's growth back into the rock of its layer. */
export function wither(world: World, h: Cell): Cell[] {
  const R = BLOOM.maxR;
  const cells: Cell[] = [];
  const rock = LAYERS[layerAt(h.y - world.padY)].rock;
  for (let y = h.y - R; y <= h.y + R; y++) {
    for (let x = h.x - R; x <= h.x + R; x++) {
      if ((x - h.x) ** 2 + (y - h.y) ** 2 > R * R || world.get(x, y) !== T.BLOOM) continue;
      world.set(x, y, rock);
      cells.push({ x, y });
    }
  }
  return cells;
}

/** Advance the pockets near the player at tile (px, py). */
export function stepBloom(world: World, f: BloomField, px: number, py: number, dt: number): BloomStep {
  const out: BloomStep = { grown: [], cleaned: [], withered: [] };
  f.t += dt;
  const grow = f.t >= BLOOM.step;
  if (grow) {
    f.t -= BLOOM.step;
    f.ticks++;
  }
  f.c += dt;
  const scrub = f.c >= CLEANSE.step;
  if (scrub) f.c %= CLEANSE.step;
  f.hearts.forEach((h, i) => {
    if (f.done[i] || Math.abs(px - h.x) > BLOOM.active || Math.abs(py - h.y) > BLOOM.active) return;
    if (world.get(h.x, h.y) !== T.BLOOM_HEART) {
      f.done[i] = true;
      const cells = wither(world, h);
      if (cells.length) out.withered.push({ x: h.x, y: h.y, cells });
      return;
    }
    if (!grow && !scrub) return;
    const guards = cleansersNear(world, h);
    if (scrub) {
      const rock = LAYERS[layerAt(h.y - world.padY)].rock;
      for (const g of guards) {
        const t = cleanseTarget(world, h, g);
        if (t) {
          world.set(t.x, t.y, rock);
          out.cleaned.push({ ...t, from: g });
        } else if (inReach(g, h.x, h.y)) {
          // Nothing left to eat and the heart in reach: the machine finishes it.
          world.set(h.x, h.y, T.AIR);
          f.done[i] = true;
          out.withered.push({ x: h.x, y: h.y, cells: wither(world, h) });
          return;
        }
      }
    }
    if (!grow) return;
    const c = growthTarget(world, h, f.ticks, guards);
    // Never close over the player.
    if (!c || (Math.abs(c.x + 0.5 - px) < 1.5 && Math.abs(c.y + 0.5 - py) < 2)) return;
    world.set(c.x, c.y, T.BLOOM);
    out.grown.push(c);
  });
  return out;
}

/** True when a body (feet at x, y) is against living growth: under, over or beside it. */
export function touchingBloom(world: World, x: number, y: number, halfW: number, h: number): boolean {
  const x0 = Math.floor(x - halfW - 0.1);
  const x1 = Math.floor(x + halfW + 0.1);
  const y0 = Math.floor(y - h - 0.1);
  const y1 = Math.floor(y + 0.1);
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) if (isBloom(world.get(tx, ty))) return true;
  return false;
}

/** Area naming around a pocket, with hysteresis so the edge does not flicker. */
export const BLOOM_AREA = { enter: 1, leave: 7 };

export function bloomArea(world: World, x: number, y: number, was: boolean): boolean {
  const m = was ? BLOOM_AREA.leave : BLOOM_AREA.enter;
  return world.structures.some((s) => s.kind === 'bloom' && world.get(heartOf(s).x, heartOf(s).y) === T.BLOOM_HEART && x >= s.x0 - m && x <= s.x1 + 1 + m && y >= s.y0 - m && y <= s.y1 + 1 + m);
}
