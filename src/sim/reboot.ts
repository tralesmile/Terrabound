/**
 * Reboot Phase (slice 1): once the Logic Warden falls the player may restart the planet's old core.
 * Opt-in and one-way. Echo ore surfaces in the deep rock, wild machines take more killing and sometimes
 * carry echo, the sky turns violet, and the Echo core upgrade opens. Shared-code worlds (Daily Dive,
 * friends' codes) stay as they were so records compare. Pure and seeded (hash2 only).
 */
import { hash2 } from './rng';
import { T } from './tiles';
import { LAYERS } from './layers';
import type { BossId } from './bosses';
import type { World } from './world';

export const REBOOT = {
  /** Boss whose defeat unlocks the choice. */
  boss: 'warden' as BossId,
  /** Rows below the pad where echo starts. */
  minDepth: 30,
  /** Seam cells are this wide; this share of them holds a seam. */
  cell: 6,
  share: 0.16,
  /** Wild enemies need this many times the damage. */
  toughness: 1.35,
  /** Chance a wild kill also drops an echo shard. */
  dropChance: 0.12,
};

export const canReboot = (bosses: readonly BossId[], done: boolean): boolean => !done && bosses.includes(REBOOT.boss);

const ROCKS: ReadonlySet<number> = new Set(LAYERS.map((l) => l.rock));

/**
 * Turn small clumps of deep plain rock into echo ore. Written straight into the tiles (not as edits): it
 * is part of the rebooted terrain, so a mined tile is saved like any dig. Never touches an edited tile.
 * Returns the number of tiles changed.
 */
export function seedEcho(world: World): number {
  let n = 0;
  const { w, h, seed, tiles } = world;
  for (let y = world.padY + REBOOT.minDepth; y < h - 2; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (!ROCKS.has(tiles[i] ?? T.AIR) || world.edits.has(i)) continue;
      const cx = Math.floor(x / REBOOT.cell);
      const cy = Math.floor(y / REBOOT.cell);
      if (hash2(cx, cy, seed + 501) >= REBOOT.share) continue;
      const ox = cx * REBOOT.cell + 1 + Math.floor(hash2(cx, cy, seed + 502) * (REBOOT.cell - 2));
      const oy = cy * REBOOT.cell + 1 + Math.floor(hash2(cx, cy, seed + 503) * (REBOOT.cell - 2));
      if (Math.abs(x - ox) + Math.abs(y - oy) > 1) continue;
      tiles[i] = T.ECHO;
      n++;
    }
  }
  if (n) {
    world.version++;
    world.changesOverflow = true;
  }
  return n;
}
