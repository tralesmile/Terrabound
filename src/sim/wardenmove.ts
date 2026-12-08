/**
 * Warden signature moves (P12-B): each surface biome's Warden attacks in its own SHAPE, so the dodge
 * differs by place. Rules that keep it fair: one shape per move, always amber while winding up, the
 * same wind-up for all, and the damage area is exactly the area drawn. Geometry only: line of sight
 * and damage live in game.ts. Pure and deterministic.
 */
import { B } from './biomes';
import { BODY_H } from './physics';

export type WardenForm = 'ring' | 'chill' | 'spore' | 'wave' | 'shards';

export interface WardenFormDef {
  /** Shown when it first comes into view: its biome and the way to dodge it. */
  title: string;
  dodge: string;
  /** Reach in tiles: circle radius, wave half-length or shard length. */
  reach: number;
  dmg: number;
}

export const WARDEN_FORMS: Record<WardenForm, WardenFormDef> = {
  ring: { title: 'Rust Warden', dodge: 'step out of the ring', reach: 3.6, dmg: 10 },
  chill: { title: 'Frost Warden', dodge: 'its ring drains battery', reach: 3.6, dmg: 8 },
  spore: { title: 'Spore Warden', dodge: 'its spores linger', reach: 3, dmg: 10 },
  wave: { title: 'Ash Warden', dodge: 'jump the fire wave', reach: 6, dmg: 12 },
  shards: { title: 'Shard Warden', dodge: 'stand between the rays', reach: 5, dmg: 11 },
};

/** Ash wave band: from this far above the Warden's feet to this far below. */
export const WAVE_BAND = { up: 0.9, down: 0.1 } as const;
/** Crystal rays: level, both diagonals and straight up, each `half` tiles to either side. */
export const SHARD_ANGLES: readonly number[] = [0, 45, 90, 135, 180].map((deg) => (deg * Math.PI) / 180);
export const SHARD_HALF = 0.7;
/** Seconds the spore haze hangs after the pulse. */
export const SPORE_LINGER = 2;

const BY_BIOME: Record<number, WardenForm> = { [B.WASTES]: 'ring', [B.JUNGLE]: 'spore', [B.CRYSTAL]: 'shards', [B.ASH]: 'wave', [B.FROST]: 'chill' };

/** Where each shape's Warden lives, for the trophy hunt. */
export const WARDEN_HOME: Record<WardenForm, string> = { ring: 'Rust Wastes', spore: 'Overgrown Ruins', shards: 'Crystal Flats', wave: 'Ash Dunes', chill: 'Frozen Spires' };

export function wardenForm(biome: number): WardenForm {
  return BY_BIOME[biome] ?? 'ring';
}

/**
 * Is a player (feet at px, py) inside the move of a Warden whose feet are at (wx, wy) and height `h`?
 * The player counts by the middle of the body, except for the floor wave which goes by the feet.
 */
export function wardenReaches(form: WardenForm, wx: number, wy: number, h: number, px: number, py: number): boolean {
  const reach = WARDEN_FORMS[form].reach;
  if (form === 'wave') return Math.abs(px - wx) <= reach && py > wy - WAVE_BAND.up && py <= wy + WAVE_BAND.down;
  const dx = px - wx;
  const dy = py - BODY_H / 2 - (wy - h / 2);
  if (form !== 'shards') return Math.hypot(dx, dy) <= reach;
  return SHARD_ANGLES.some((a) => {
    // Screen coordinates: up is negative y.
    const ux = Math.cos(a);
    const uy = -Math.sin(a);
    const along = dx * ux + dy * uy;
    return along >= 0 && along <= reach && Math.abs(dx * uy - dy * ux) <= SHARD_HALF;
  });
}

/** Every shape, in trophy-shelf order. */
export const WARDEN_FORM_IDS = Object.keys(WARDEN_FORMS) as WardenForm[];

/** Saved trophies: known shapes only, once each, in shelf order. Never throws. */
export function sanitizeWardens(v: unknown): WardenForm[] {
  return Array.isArray(v) ? WARDEN_FORM_IDS.filter((f) => v.includes(f)) : [];
}

/** The next empty slot on the trophy shelf, once the shelf has begun (null before the first cup or when full). Pure. */
export function wardenHunt(have: readonly WardenForm[]): string | null {
  const next = WARDEN_FORM_IDS.find((f) => !have.includes(f));
  if (!next || have.length === 0) return null;
  return `Trophies ${have.length}/${WARDEN_FORM_IDS.length}: hunt under ${WARDEN_HOME[next]}`;
}
