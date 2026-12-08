/**
 * Hunting pairs (P12-B): now and then two creatures you already know arrive together, each covering the
 * other's weakness, so a familiar fight asks for a plan: which one first, and with what. Fair by design:
 * both kinds must have been met alone, never two pairs alive, a rest between pairs, and the HUD names
 * the pair and the way to break it. Pure and deterministic.
 */
import type { Enemy, EnemyKind } from './enemies';

export interface SquadDef {
  kinds: readonly [EnemyKind, EnemyKind];
  /** How to break it (HUD line, kept short). */
  tip: string;
}

export const SQUADS: readonly SquadDef[] = [
  { kinds: ['ram', 'tender'], tip: 'break the tender, or crash the ram' },
  { kinds: ['bulwark', 'sentry'], tip: 'hide from the lens, then get behind the shield' },
  { kinds: ['hulk', 'siphon'], tip: 'drop the siphon before it drains you' },
  { kinds: ['lobber', 'bulwark'], tip: 'dig a roof, then flank the shield' },
  { kinds: ['snare', 'vine'], tip: 'cut the bloom before it drags you in' },
  { kinds: ['hulk', 'howler'], tip: 'jump the frost before the hulk reaches you' },
  { kinds: ['lodestone', 'sentry'], tip: 'your bolts are no use: get in with the blade' },
  { kinds: ['heap', 'snatcher'], tip: 'guard your haul; a blast stops the bolts' },
];

export const SQUAD = {
  /** Share of eligible spawns that bring a partner. */
  chance: 0.35,
  /** Seconds of rest after a pair before the next may form. */
  rest: 75,
  /** Sideways and vertical offsets (tiles) tried for the partner's spot, nearest first. */
  dx: [1.5, -1.5, 2.5, -2.5, 3.5, -3.5],
  dy: [0, -1, 1, -2, 2],
} as const;

/**
 * Pairs `lead` can form here: the partner must be allowed at this depth and biome (`allowed`) and both
 * kinds already met.
 */
export function squadsFor(lead: EnemyKind, allowed: readonly EnemyKind[], met: readonly EnemyKind[]): { def: SquadDef; partner: EnemyKind }[] {
  const out: { def: SquadDef; partner: EnemyKind }[] = [];
  if (!met.includes(lead)) return out;
  for (const def of SQUADS) {
    const i = def.kinds.indexOf(lead);
    if (i < 0) continue;
    const partner = def.kinds[1 - i];
    if (allowed.includes(partner) && met.includes(partner)) out.push({ def, partner });
  }
  return out;
}

/** The pair this creature belongs to while its partner still lives, else null. */
export function squadMate(e: Enemy, all: readonly Enemy[]): Enemy | null {
  if (e.squad === undefined || e.hp <= 0) return null;
  return all.find((o) => o.id !== e.id && o.squad === e.squad && o.hp > 0) ?? null;
}
