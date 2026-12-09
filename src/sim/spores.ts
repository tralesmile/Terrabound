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
