/**
 * Bloom husk (Corrupted Zone native): a scrap shell the Hollow bloom has taken over. While it touches
 * growth it mends itself and moves faster; cut off from it (bare rock, a Cleanser, a withered heart) it is
 * slow and dies easily. It walks like any crawler. Pure and deterministic.
 */
import { heartOf, touchingBloom } from './bloom';
import { T } from './tiles';
import type { World } from './world';

export const HUSK = {
  /** Health mended per second on growth. */
  heal: 6,
  /** Walking speed multiplier while fed. */
  fedSpeed: 1.7,
  /** A living heart this close (tiles) can breed one. */
  reach: 26,
  /** Never breeds this close to the player. */
  clear: 5,
  /** Chance a spawn beside a living pocket is the husk, while none is alive. */
  spawnShare: 0.5,
};

/** Mend a husk that is against growth; returns true while it is fed. */
export function feedHusk(world: World, e: { x: number; y: number; hp: number; maxHp?: number }, halfW: number, h: number, dt: number): boolean {
  if (!touchingBloom(world, e.x, e.y, halfW, h)) return false;
  e.hp = Math.min(e.maxHp ?? e.hp, e.hp + HUSK.heal * dt);
  return true;
}

/** Open cells standing on growth in the living pockets near (px, py), far enough from the player. */
export function huskSpots(world: World, px: number, py: number): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [];
  const R = 10;
  for (const s of world.structures) {
    if (s.kind !== 'bloom') continue;
    const c = heartOf(s);
    if (world.get(c.x, c.y) !== T.BLOOM_HEART || Math.hypot(c.x - px, c.y - py) > HUSK.reach) continue;
    for (let y = c.y - R; y <= c.y + R; y++)
      for (let x = c.x - R; x <= c.x + R; x++)
        if (world.get(x, y) === T.AIR && world.get(x, y + 1) === T.BLOOM && Math.hypot(x + 0.5 - px, y + 0.5 - py) >= HUSK.clear) out.push({ x, y });
  }
  return out;
}
