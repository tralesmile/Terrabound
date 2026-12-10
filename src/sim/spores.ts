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

/**
 * The capling (Fungal Caverns slice 4, the garden native): a small cap-headed hopper that lives only in
 * spore gardens. Off a spore cap its hop springs much higher, so it drops on you from above: watch the
 * caps, not just the floor. It glows, so it reads in the dark garden it lights.
 */
export const CAPLING = {
  /** Gardens within this many tiles of the player let caplings spawn. */
  reach: 14,
  /** Hop take-off speed (tiles/s) from a spore cap; a plain floor hop is 11. */
  capHop: 17,
  /** It never spawns closer than this to the player (tiles, horizontal). */
  minGap: 6,
};

/** Spore caps with two open rows above, within `r` tiles of (cx, cy), nearest rows first. Pure. */
export function gardenCaps(world: World, cx: number, cy: number, r: number): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [];
  const x0 = Math.floor(cx);
  const y0 = Math.floor(cy);
  for (let y = y0 - r; y <= y0 + r; y++)
    for (let x = x0 - r; x <= x0 + r; x++)
      if (world.get(x, y) === T.SPORE && world.get(x, y - 1) === T.AIR && world.get(x, y - 2) === T.AIR) out.push({ x, y });
  return out;
}

/** A cap for a capling to appear on: at least `CAPLING.minGap` from the player, picked by `roll` in 0..1. */
export function caplingSpot(world: World, px: number, py: number, roll: number): { x: number; y: number } | null {
  const caps = gardenCaps(world, px, py, CAPLING.reach).filter((c) => Math.abs(c.x + 0.5 - px) >= CAPLING.minGap);
  if (caps.length === 0) return null;
  return caps[Math.min(caps.length - 1, Math.floor(roll * caps.length))];
}

/**
 * Garden music: the fungal mood starts when enough open caps sit close by and only ends once none are
 * in a wider ring, so walking the edge of a garden does not flip the music back and forth.
 */
export const GARDEN_MUSIC = {
  /** Tiles: caps this close start the mood. */
  enter: 10,
  /** Caps needed within `enter` to start it. */
  minCaps: 3,
  /** Tiles: the mood holds while any cap is this close. */
  leave: 18,
};

/** Is the fungal music mood on at (x, y)? `was` is the previous answer (hysteresis). Pure. */
export function gardenMood(world: World, x: number, y: number, was: boolean): boolean {
  if (was) return gardenCaps(world, x, y, GARDEN_MUSIC.leave).length > 0;
  return gardenCaps(world, x, y, GARDEN_MUSIC.enter).length >= GARDEN_MUSIC.minCaps;
}
