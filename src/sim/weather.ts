/**
 * Weather and world events, scheduled per in-game day from the world seed (deterministic, visible to the
 * player as a toast and HUD line). Dust storms cut visibility, meteor showers drop rare ore, an eclipse
 * turns the day dark and brings stronger enemies with better loot.
 */
import { hash2 } from './rng';
import { DAY_LENGTH, dayPhase } from './daynight';

export type WeatherKind = 'clear' | 'dust' | 'meteors' | 'eclipse' | 'magnetic' | 'surge' | 'flare' | 'acid';

export interface WeatherDef {
  name: string;
  desc: string;
}

export const WEATHER: Record<WeatherKind, WeatherDef> = {
  clear: { name: 'Clear skies', desc: '' },
  dust: { name: 'Dust storm', desc: 'Visibility drops on the surface' },
  meteors: { name: 'Meteor shower', desc: 'Falling stars bring rare ore: watch the sky!' },
  eclipse: { name: 'Eclipse', desc: 'Darkness at noon: stronger enemies, richer loot' },
  surge: { name: 'Hollow surge', desc: 'The Hollow stirs at dusk: more enemies below, richer crystal drops, base turrets fire 25% faster' },
  flare: { name: 'Solar flare', desc: 'Solar cells at base make 50% more power: charge your batteries' },
  acid: { name: 'Acid rain', desc: 'Corrosive rain: batteries drain 15% faster on dives, but enemies drop extra crystals' },
  magnetic: { name: 'Magnetic storm', desc: 'Batteries drain 25% faster on dives: bank early' },
};

/** Day index for a game time. */
export function dayOf(time: number): number {
  return Math.floor(time / DAY_LENGTH + 0.1);
}

/**
 * The event of a given day and the phase window it runs in. Roughly: 55% clear, 20% dust (daytime),
 * 15% meteors (night), 10% eclipse (around noon). Day 0 is always clear so the first session is calm.
 */
export function eventForDay(seed: number, day: number): { kind: WeatherKind; from: number; to: number } {
  if (day <= 0) return { kind: 'clear', from: 0, to: 0 };
  const r = hash2(day, 41, seed);
  if (r < 0.53) return { kind: 'clear', from: 0, to: 0 };
  if (r < 0.73) return { kind: 'dust', from: 0.05, to: 0.35 };
  if (r < 0.88) return { kind: 'meteors', from: 0.62, to: 0.88 };
  if (r < 0.95) return { kind: 'eclipse', from: 0.18, to: 0.32 };
  if (r < 0.965) return { kind: 'magnetic', from: 0.35, to: 0.75 };
  if (r < 0.98) return { kind: 'flare', from: 0.3, to: 0.6 };
  if (r < 0.99) return { kind: 'acid', from: 0.2, to: 0.5 };
  return { kind: 'surge', from: 0.7, to: 0.95 };
}

/** The weather right now. */
export function weatherAt(seed: number, time: number): WeatherKind {
  const e = eventForDay(seed, dayOf(time));
  if (e.kind === 'clear') return 'clear';
  const p = dayPhase(time);
  return p >= e.from && p < e.to ? e.kind : 'clear';
}

/** Surface light multiplier from the weather (the eclipse is near-night darkness). */
export function weatherLight(kind: WeatherKind): number {
  return kind === 'eclipse' ? 0.15 : kind === 'dust' ? 0.7 : 1;
}

/** Enemy health multiplier and chance of a bonus crystal drop. */
export function weatherEnemy(kind: WeatherKind): { hp: number; bonus: number } {
  return kind === 'eclipse' ? { hp: 1.5, bonus: 0.5 } : kind === 'surge' ? { hp: 1.2, bonus: 0.3 } : kind === 'acid' ? { hp: 1, bonus: 0.2 } : { hp: 1, bonus: 0 };
}

/** Meteors per second during a shower. */
export const METEOR_RATE = 0.25;

/** Battery drain multiplier while away from base: a magnetic storm pulls 25% more. */
export function weatherDrain(kind: WeatherKind): number {
  return kind === 'magnetic' ? 1.25 : kind === 'acid' ? 1.15 : 1;
}

/** Enemy spawn interval multiplier on dives: a Hollow surge brings them 40% faster. */
export function weatherSpawn(kind: WeatherKind): number {
  return kind === 'surge' ? 0.6 : 1;
}

/** Base turret fire-rate multiplier: a Hollow surge makes them cycle 25% faster (the base fights back). */
export function weatherTurret(kind: WeatherKind): number {
  return kind === 'surge' ? 1.25 : 1;
}

/** Solar output multiplier at base: a solar flare gives cells 50% more. */
export function weatherSolar(kind: WeatherKind): number {
  return kind === 'flare' ? 1.5 : 1;
}
