/**
 * Named raid nights (P12-C defence): the warning says what is coming and one thing that beats it, so a
 * wave is something to prepare for instead of the same march again. A themed night only uses kinds this
 * save has already met, the first raid is always the plain one, and the bonus never changes. Pure.
 */
import type { EnemyKind } from './enemies';
import { hash2 } from './rng';

export type RaidTheme = 'scrap' | 'sky' | 'swarm' | 'siege';

export interface RaidThemeDef {
  name: string;
  /** One counter, shown with the warning. Keep it short enough for a phone. */
  tip: string;
  /** Kinds the save must have met before this night can happen. */
  needs: readonly EnemyKind[];
  /** The wave repeats this pattern. */
  pattern: readonly EnemyKind[];
  /** Raiders per plain-wave raider, and seconds between entries. */
  count: number;
  gap: number;
}

/** Most raiders any themed wave can bring. */
export const THEME_MAX = 14;

export const RAID_THEMES: Record<RaidTheme, RaidThemeDef> = {
  // 'scrap' keeps the old mixed wave (raids.ts picks its kinds), so its pattern is unused.
  scrap: { name: 'Scrap raid', tip: 'Spikes catch walkers; turrets catch the rest.', needs: [], pattern: [], count: 1, gap: 1.6 },
  sky: { name: 'Wisp raid', tip: 'They fly over spikes: turrets and bolts work.', needs: ['flyer'], pattern: ['flyer', 'flyer', 'ember', 'flyer'], count: 1, gap: 1.5 },
  swarm: { name: 'Gnat swarm', tip: 'Many and weak: swing through them, turrets help.', needs: ['gnat'], pattern: ['gnat', 'gnat', 'gnat', 'flyer'], count: 1.6, gap: 0.8 },
  siege: { name: 'Shield siege', tip: 'Bulwarks block your front: use spikes or turrets.', needs: ['bulwark'], pattern: ['bulwark', 'crawler', 'crawler'], count: 0.75, gap: 2.2 },
};

const SPECIAL: readonly RaidTheme[] = ['sky', 'swarm', 'siege'];

/** Share of eligible nights that get a special wave. */
export const SPECIAL_SHARE = 0.65;

/** Tonight's theme: seeded by day; plain on the first raid or when nothing special has been met. Pure. */
export function raidTheme(seed: number, day: number, cleared: number, met: readonly EnemyKind[]): RaidTheme {
  if (cleared < 1) return 'scrap';
  const open = SPECIAL.filter((t) => RAID_THEMES[t].needs.every((k) => met.includes(k)));
  if (open.length === 0 || hash2(day, 11, seed ^ 0x7a1d) >= SPECIAL_SHARE) return 'scrap';
  return open[Math.floor(hash2(13, day, seed ^ 0x3c9) * open.length) % open.length];
}

/** Raiders in a themed wave whose plain size would be `n`. Pure. */
export function themedSize(theme: RaidTheme, n: number): number {
  if (n <= 0) return 0;
  return Math.min(THEME_MAX, Math.max(2, Math.round(n * RAID_THEMES[theme].count)));
}
