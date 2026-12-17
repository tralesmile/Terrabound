/**
 * Echo afterimages (Reboot Phase, slice 2): the restarted core keeps rebuilding the dead. Some wild
 * machines leave a glowing afterimage where they fall. Touch it in time and it breaks into an echo shard;
 * leave it and the same machine rebuilds itself, once. Pure and deterministic.
 */
import { hash2 } from './rng';
import type { EnemyKind } from './enemies';
import type { World } from './world';

export const GHOST = {
  /** Share of eligible kills that leave one. */
  chance: 0.25,
  /** Seconds before the machine rebuilds. */
  life: 4.5,
  /** Touch range from the player's middle (tiles). */
  reach: 1.2,
  /** Sinks to the floor at this speed, so it stays grabbable. */
  sink: 3,
  max: 4,
};

/** Plain wild machines only: kinds with a home of their own (nests, sand, water, wrecks) stay dead. */
const KINDS: ReadonlySet<EnemyKind> = new Set<EnemyKind>(['crawler', 'flyer', 'mite', 'ember', 'hulk', 'tick', 'bulwark', 'leaper', 'puffer', 'lobber']);

export interface EchoGhost {
  id: number;
  kind: EnemyKind;
  x: number;
  /** Feet, like an enemy. */
  y: number;
  /** Seconds left before it rebuilds. */
  t: number;
}

export const leavesGhost = (e: { id: number; kind: EnemyKind; elite?: unknown; raid?: boolean; echoed?: boolean }): boolean =>
  KINDS.has(e.kind) && !e.elite && !e.raid && !e.echoed && hash2(e.id, 9, 127) < GHOST.chance;

/**
 * Advance the afterimages. (px, py) is the player's middle. Returns the ones still pending, those the
 * player broke (they pay out) and those whose time ran out (they rebuild). A touch wins a tie.
 */
export function stepGhosts(world: World, ghosts: readonly EchoGhost[], px: number, py: number, dt: number): { left: EchoGhost[]; grabbed: EchoGhost[]; rebuilt: EchoGhost[] } {
  const left: EchoGhost[] = [];
  const grabbed: EchoGhost[] = [];
  const rebuilt: EchoGhost[] = [];
  for (const g of ghosts) {
    const ny = g.y + GHOST.sink * dt;
    if (!world.isSolid(Math.floor(g.x), Math.floor(ny))) g.y = ny;
    g.t -= dt;
    if (Math.hypot(g.x - px, g.y - 0.5 - py) <= GHOST.reach) grabbed.push(g);
    else if (g.t <= 0) rebuilt.push(g);
    else left.push(g);
  }
  return { left, grabbed, rebuilt };
}
