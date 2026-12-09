/** Spore gardens: glowing fungal caps on cave floors (first Fungal Caverns slice). Landing on one bounces you. Pure and seeded. */
import { hash2 } from './rng';
import { T } from './tiles';
import { layerAt } from './layers';
import type { World } from './world';

/** Shallowest depth below the surface, in rows, where gardens grow (the first layer's lower caves). */
export const SPORE_MIN_DEPTH = 24;
/** A landing at least this fast (tiles/s) bounces; slower steps just stand. */
export const BOUNCE_MIN = 7;
/** Rebound speed range (tiles/s): about 1x a jump up to a pad's reach. */
export const BOUNCE_LO = 17;
export const BOUNCE_HI = 28;

/** Rebound speed for a landing at `impact` tiles/s, or 0 when too gentle. */
export function bounceSpeed(impact: number): number {
  if (impact < BOUNCE_MIN) return 0;
  return Math.min(BOUNCE_HI, Math.max(BOUNCE_LO, impact * 0.9));
}

/** The spore cap under a standing body (either foot), or false. */
export function sporeUnder(world: World, x: number, y: number, halfW: number): boolean {
  const row = Math.floor(y + 0.02);
  for (const fx of [x - halfW + 0.05, x + halfW - 0.05]) if (world.get(Math.floor(fx), row) === T.SPORE) return true;
  return false;
}

/** Turn some cave floors in layers 0-1 into spore caps, in patches 3-6 wide. Returns how many caps were placed. */
export function placeSpores(world: World, seed: number): number {
  let n = 0;
  for (let x = 2; x < world.w - 2; x++) {
    const top = world.surface[x] + SPORE_MIN_DEPTH;
    for (let y = top; y < world.h - 4; y++) {
      if (layerAt(y - world.padY) > 1) break;
      const t = world.get(x, y);
      if (t !== T.AIR || world.get(x, y + 1) === T.AIR) continue;
      // Patch id from a coarse cell so neighbours share it; only some cells grow a garden.
      const cell = hash2(Math.floor(x / 5), Math.floor(y / 6), seed + 41);
      if (cell < 0.82) continue;
      const floor = world.get(x, y + 1);
      if (floor === T.RUST || floor === T.METAL || floor === T.CIRCUIT) {
        world.set(x, y + 1, T.SPORE);
        n++;
      }
    }
  }
  return n;
}

/**
 * Spore haze (Fungal Caverns slice 3). Ripe gardens (about half of them, seeded per patch) hang a low
 * mist over their caps. A helmet in the mist holds its breath, then the scrubbers draw battery, the same
 * rule as under water (breath.ts), so lingering in a garden costs dive time and a bounce clears it.
 */
export const HAZE = {
  /** The mist rises this many rows above a ripe cap. */
  rise: 3,
  /** Share of gardens that are ripe (hash at or above this). */
  ripeCut: 0.5,
};

/** True when the spore cap at (x, y) belongs to a ripe garden. Uses the same 5x6 patch cells as placement. */
export function ripeCap(x: number, y: number, seed: number): boolean {
  return hash2(Math.floor(x / 5), Math.floor((y - 1) / 6), seed + 97) >= HAZE.ripeCut;
}

/** The ripe cap under open air within `HAZE.rise` rows below the point, as its tile y, or -1. */
function hazeCapBelow(world: World, tx: number, y: number): number {
  const ty = Math.floor(y);
  for (let yy = ty; yy <= ty + HAZE.rise; yy++) {
    const t = world.get(tx, yy);
    if (t === T.SPORE) return ripeCap(tx, yy, world.seed) ? yy : -1;
    if (t !== T.AIR) return -1;
  }
  return -1;
}

/** True when a point (the helmet) is inside the spore haze of a ripe garden. */
export function inHaze(world: World, x: number, y: number): boolean {
  return hazeCapBelow(world, Math.floor(x), y) >= 0;
}
