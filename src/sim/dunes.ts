/**
 * Dune Sea (new biome, slice 1): a few buried seas of loose dune sand (`T.DUNE`, warm sandstone) deep in the first two layers.
 * Sand falls when what holds it is dug away (falling.ts), so a sea is a hazard you dig around, not
 * through. In the heart of each sea sits a buried vault: its roof holds the sand up, so break in from
 * the side; dig through the roof and the sea pours in on you. Pure and seeded (hash2 only).
 */
import { hash2 } from './rng';
import { T } from './tiles';
import { LAYERS, GATE_ROWS } from './layers';
import type { World } from './world';

export const DUNE = {
  /** Seas per world (at least 2). */
  perWidth: 700,
  /** Sea half-width and half-height ranges (tiles). */
  rx: [15, 22] as const,
  ry: [6, 9] as const,
  /** Centre depth range below the pad (rows); stays clear of the circuit gate. */
  depth: [48, 160] as const,
  /** Seas keep this far (tiles) from the landing pad. */
  padClear: 70,
  /** Buried vault size (outer tiles). */
  vaultW: 9,
  vaultH: 5,
};

/** Tiles a sea may overwrite: open cave and plain rock. Ores, structures and liquids stay embedded. */
const SOFT: ReadonlySet<number> = new Set<number>([T.AIR, T.METAL, T.RUST, T.CIRCUIT]);

export interface DuneSite {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}

const cache = new WeakMap<World, DuneSite[]>();

/** The sea sites of a world (deterministic from seed, width and pad row). */
export function duneSites(world: World): DuneSite[] {
  const hit = cache.get(world);
  if (hit) return hit;
  const out: DuneSite[] = [];
  const n = Math.max(2, Math.floor(world.w / DUNE.perWidth));
  const seed = world.seed + 613;
  const gateTop = LAYERS[1].top;
  for (let i = 0; i < n; i++) {
    // One sea per equal slice of the world, so they spread out.
    const slice = (world.w - 40) / n;
    let cx = 20 + Math.floor(slice * i + hash2(i, 1, seed) * slice);
    if (Math.abs(cx - world.padX) < DUNE.padClear) cx = world.padX + (cx < world.padX ? -DUNE.padClear : DUNE.padClear);
    const rx = DUNE.rx[0] + Math.floor(hash2(i, 2, seed) * (DUNE.rx[1] - DUNE.rx[0] + 1));
    const ry = DUNE.ry[0] + Math.floor(hash2(i, 3, seed) * (DUNE.ry[1] - DUNE.ry[0] + 1));
    let d = DUNE.depth[0] + Math.floor(hash2(i, 4, seed) * (DUNE.depth[1] - DUNE.depth[0]));
    // Never straddle the circuit-layer gate: push the sea fully above or below it.
    if (d + ry >= gateTop - 1 && d - ry <= gateTop + GATE_ROWS) d = d < gateTop ? gateTop - ry - 2 : gateTop + GATE_ROWS + ry + 1;
    if (cx - rx < 3 || cx + rx > world.w - 4) continue;
    out.push({ cx, cy: world.padY + d, rx, ry });
  }
  cache.set(world, out);
  return out;
}

/** True when (x, y) lies inside the (lumpy) outline of sea `s`. */
export function inSea(s: DuneSite, x: number, y: number, seed: number): boolean {
  // Lumpy rim: the half-height wobbles per column, the half-width per row.
  const ry = s.ry * (0.8 + 0.35 * hash2(Math.floor(x / 4), 7, seed + 619));
  const rx = s.rx * (0.85 + 0.25 * hash2(Math.floor(y / 3), 9, seed + 631));
  const dx = (x - s.cx) / rx;
  const dy = (y - s.cy) / ry;
  return dx * dx + dy * dy <= 1;
}

/** The buried vault rectangle of a sea (outer walls included). */
export function duneVault(s: DuneSite): { x0: number; y0: number; x1: number; y1: number } {
  const x0 = s.cx - Math.floor(DUNE.vaultW / 2);
  const y0 = s.cy - Math.floor(DUNE.vaultH / 2) + 1;
  return { x0, y0, x1: x0 + DUNE.vaultW - 1, y1: y0 + DUNE.vaultH - 1 };
}

/** Fill every sea with sand and bury its vault. Run after `decorate`. Returns the sand tiles placed. */
export function placeDunes(world: World): number {
  let n = 0;
  for (const s of duneSites(world)) {
    for (let y = s.cy - s.ry - 3; y <= s.cy + s.ry + 3; y++) {
      for (let x = s.cx - s.rx - 6; x <= s.cx + s.rx + 6; x++) {
        if (x < 1 || x >= world.w - 1 || y < 1 || y >= world.h - 2) continue;
        if (!inSea(s, x, y, world.seed)) continue;
        if (y <= world.surface[x] + 8) continue;
        if (!SOFT.has(world.get(x, y))) continue;
        world.set(x, y, T.DUNE);
        n++;
      }
    }
    // A solid floor under the sea's bottom row so the sand rests and the hole under it is not a trap.
    for (let x = s.cx - s.rx - 6; x <= s.cx + s.rx + 6; x++) {
      for (let y = s.cy; y <= s.cy + s.ry + 4 && y < world.h - 2; y++) {
        if (world.get(x, y) === T.DUNE && world.get(x, y + 1) === T.AIR) world.set(x, y + 1, T.RUST);
      }
    }
    const v = duneVault(s);
    // The sand always sits right on the roof (two rows), so breaking in from above pours the sea in.
    for (let y = v.y0 - 2; y < v.y0; y++) for (let x = v.x0; x <= v.x1; x++) if (world.get(x, y) !== T.GATE) world.set(x, y, T.DUNE);
    for (let y = v.y0; y <= v.y1; y++)
      for (let x = v.x0; x <= v.x1; x++) world.set(x, y, x === v.x0 || x === v.x1 || y === v.y0 || y === v.y1 ? T.RUIN : T.AIR);
    world.set(v.x0 + 2, v.y1 - 1, T.CHEST);
    world.set(v.x1 - 2, v.y1 - 1, T.CHEST);
    world.set(s.cx, v.y0 + 1, T.TORCH);
    world.structures.push({ kind: 'vault', ...v });
  }
  return n;
}

/** True when (x, y) is inside a buried dune vault (its chests are the Dunegold find). */
export function inVault(world: World, x: number, y: number): boolean {
  return world.structures.some((s) => s.kind === 'vault' && x >= s.x0 && x <= s.x1 && y >= s.y0 && y <= s.y1);
}

/** Area naming: the Dune Sea mood holds while inside a sea's box (with a margin), with hysteresis. */
export const DUNE_AREA = { enter: 0, leave: 6 };

/** Is (x, y) in a dune sea? `was` is the previous answer so the edge does not flicker. Pure. */
export function duneArea(world: World, x: number, y: number, was: boolean): boolean {
  const m = was ? DUNE_AREA.leave : DUNE_AREA.enter;
  for (const s of duneSites(world)) if (Math.abs(x - s.cx) <= s.rx + m && Math.abs(y - s.cy) <= s.ry + m) return true;
  return false;
}
