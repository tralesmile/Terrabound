import { isLiquid, levelAt, FULL } from './liquids';
import type { World } from './world';

/** Tiles around the player that can be heard running water. */
export const FLOW_HEAR = 10;
/** Moving cells at which the trickle is at full volume. */
export const FLOW_FULL = 10;

/**
 * Loudness 0..1 of running water near a point. A cell is "moving" when it falls (air or lower
 * liquid below) or is a thin spreading film (level < FULL with air beside it). Still pools are silent.
 * Closer cells count more. Pure and cheap (a 21x21 scan, run a couple of times a second).
 */
export function flowLoudness(world: World, px: number, py: number): number {
  const cx = Math.floor(px);
  const cy = Math.floor(py);
  let sum = 0;
  for (let y = cy - FLOW_HEAR; y <= cy + FLOW_HEAR; y++) {
    for (let x = cx - FLOW_HEAR; x <= cx + FLOW_HEAR; x++) {
      if (!isLiquid(world.get(x, y))) continue;
      const below = world.get(x, y + 1);
      const falling = !isLiquid(below) ? !world.isSolid(x, y + 1) : levelAt(world, x, y + 1) < FULL && levelAt(world, x, y) > 0;
      const film = levelAt(world, x, y) < FULL && (world.get(x - 1, y) === 0 || world.get(x + 1, y) === 0);
      if (!falling && !film) continue;
      const d = Math.hypot(x - px, y - py);
      sum += Math.max(0, 1 - d / (FLOW_HEAR + 1));
    }
  }
  return Math.min(1, sum / FLOW_FULL);
}
