/**
 * Elite variants (P12-B): now and then a creature you already know spawns tougher, glowing, with ONE
 * modifier, and pays better. Fair by design: never a kind this save has not met (learn the pattern
 * before a twist on it), never two alive, never in raids, and the odds are told to the player.
 * Pure and deterministic.
 */
import { ENEMIES, type Enemy, type EnemyKind } from './enemies';
import { WARDEN_FORMS, type WardenForm } from './wardenmove';

export type EliteMod = 'plated' | 'swift' | 'hoarder' | 'warden';

export interface EliteDef {
  name: string;
  /** One line: what is different. */
  line: string;
  hp: number;
  speed: number;
  /** Extra crystals on top of the doubled loot. */
  crystal: number;
  /** Aura colour. Never amber or red: those already mean "about to hit you" (docs/ART.md). */
  color: string;
}

export const ELITES: Record<EliteMod, EliteDef> = {
  plated: { name: 'Plated', line: 'takes far more hits', hp: 2.4, speed: 1, crystal: 2, color: '#8ac8ff' },
  swift: { name: 'Swift', line: 'moves much faster', hp: 1.4, speed: 1.4, crystal: 2, color: '#5affc0' },
  hoarder: { name: 'Hoarder', line: 'carries extra crystal', hp: 1.7, speed: 1, crystal: 5, color: '#d79aff' },
  // The rare mini-boss (P12-B): a native grown huge. Never rolled with the common mods.
  warden: { name: 'Warden', line: 'a biome mini-boss with huge health', hp: 5, speed: 1.1, crystal: 12, color: '#ff8ae6' },
};

/** The mods the common roll picks from (the Warden has its own rarer roll). */
export const ELITE_MODS = (Object.keys(ELITES) as EliteMod[]).filter((m) => m !== 'warden');

/** One eligible spawn in this many (after the elite roll misses) is a Warden. Shown to the player. */
export const WARDEN_ODDS = 60;

/** A Warden for a roll in [0, 1), or null. Pure. */
export function rollWarden(roll: number): EliteMod | null {
  return roll < 1 / WARDEN_ODDS ? 'warden' : null;
}

/** One eligible wild spawn in this many is an elite. Shown to the player. */
export const ELITE_ODDS = 16;
/** Loot multiplier on an elite's normal drops. */
export const ELITE_LOOT = 2;

/** May this kind come as an elite for a save that has met `met`? */
export function eliteEligible(kind: EnemyKind, met: readonly EnemyKind[]): boolean {
  const d = ENEMIES[kind];
  // Rooted growths, mimics, sandworms, sluice eels and rivet drifters are already events of their own; wildlife and nest-born gnats stay plain.
  return met.includes(kind) && !d.passive && !d.brood && !d.rooted && !d.mimic && !d.sand && !d.water && !d.zerog;
}

/** The modifier for a roll in [0, 1): the lowest 1/ELITE_ODDS of rolls make an elite. Pure. */
export function rollElite(roll: number): EliteMod | null {
  if (roll >= 1 / ELITE_ODDS) return null;
  return ELITE_MODS[Math.min(ELITE_MODS.length - 1, Math.floor(roll * ELITE_ODDS * ELITE_MODS.length))];
}

export function makeElite(e: Enemy, mod: EliteMod): void {
  e.elite = mod;
  e.hp *= ELITES[mod].hp;
  e.maxHp = e.hp;
}

/** An elite's drops: everything doubled, plus its crystals. */
export function eliteLoot<T extends string>(base: readonly (readonly [T, number])[], mod: EliteMod): (readonly [T | 'crystal', number])[] {
  return [...base.map(([id, n]) => [id, n * ELITE_LOOT] as const), ['crystal', ELITES[mod].crystal] as const];
}

/** The warning shown the first time an elite comes into view. */
export function eliteNotice(kind: EnemyKind, mod: EliteMod, form: WardenForm = 'ring'): string {
  const m = ELITES[mod];
  if (mod === 'warden') return `${WARDEN_FORMS[form].title} (${ENEMIES[kind].name}): ${WARDEN_FORMS[form].dodge}. ${m.crystal} crystals. 1 in ${WARDEN_ODDS}.`;
  return `Elite ${ENEMIES[kind].name} (${m.name}): ${m.line}. Double loot. 1 in ${ELITE_ODDS}.`;
}

/**
 * The Warden's signature move (P12-B): it plants itself, its shape (wardenmove.ts) is marked for
 * `windup` seconds, then it lands on everyone inside that has line of sight. Frost Wardens also drain
 * battery. Pure and deterministic.
 */
export const WARDEN_PULSE = { windup: 0.9, cooldown: 6, trigger: 5, drain: 12 } as const;

/** Ring wind-up 0..1 for the render (0 when idle). */
export function pulseShare(e: Enemy): number {
  return e.pulseT === undefined ? 0 : Math.min(1, e.pulseT / WARDEN_PULSE.windup);
}

/**
 * Advance a Warden's pulse. `near` = the player is within trigger range. Returns true while it is
 * planted (winding up, or the landing frame, which sets `pulsed`). Non-wardens never pulse.
 */
export function stepWardenPulse(e: Enemy, dt: number, near: boolean): boolean {
  if (e.elite !== 'warden') return false;
  e.pulseCd = Math.max(0, (e.pulseCd ?? 3) - dt);
  if (e.pulseT === undefined) {
    if (!near || e.pulseCd > 0) return false;
    e.pulseT = 0;
  }
  e.pulseT += dt;
  if (e.pulseT >= WARDEN_PULSE.windup) {
    e.pulseT = undefined;
    e.pulseCd = WARDEN_PULSE.cooldown;
    e.pulsed = true;
  }
  return true;
}
