/**
 * Wisp staff, the first summoner weapon: a click calls a wisp that circles the player and zaps the nearest foe
 * in sight for a while. Two at once (the oldest fades). No battery. Pure data and checks.
 */
export const WISP = {
  max: 2,
  /** Seconds a wisp stays. */
  life: 25,
  /** Seconds between zaps. */
  cd: 1.1,
  /** Sight range in tiles, from the wisp. */
  range: 6,
  /** Zap damage as a share of the weapon damage. */
  dmgMul: 0.7,
  /** Orbit radius in tiles and turns per second. */
  orbit: 1.6,
  spin: 0.45,
} as const;

export interface Wisp {
  x: number;
  y: number;
  /** Seconds since called. */
  t: number;
  /** Seconds until the next zap. */
  cd: number;
  /** Orbit phase in turns. */
  ph: number;
}

/** Call a wisp, fading the oldest when too many. Returns the one that faded, if any. */
export function callWisp(ws: Wisp[], x: number, y: number, max: number = WISP.max): Wisp | undefined {
  ws.push({ x, y, t: 0, cd: 0.4, ph: ws.length ? ws[ws.length - 1].ph + 0.5 : 0 });
  return ws.length > max ? ws.shift() : undefined;
}

/** Where the wisp wants to be: on a bobbing orbit around the owner. */
export function wispHome(w: Wisp, ox: number, oy: number): { x: number; y: number } {
  const a = (w.ph + w.t * WISP.spin) * Math.PI * 2;
  return { x: ox + Math.cos(a) * WISP.orbit, y: oy - 1.4 + Math.sin(a) * 0.6 };
}

/** The nearest foe inside the wisp's sight, or undefined. */
export function wispTarget<T extends { x: number; y: number }>(w: Wisp, foes: readonly T[]): T | undefined {
  let best: T | undefined;
  let bd: number = WISP.range;
  for (const f of foes) {
    const d = Math.hypot(f.x - w.x, f.y - w.y);
    if (d <= bd) {
      bd = d;
      best = f;
    }
  }
  return best;
}
