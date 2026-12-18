/**
 * Proximity mines, the first tech weapon: lob one, it sticks where it lands, arms after a moment, and
 * blows when a foe walks close. Three out at once (the oldest is recalled). No battery to arm. Pure data and checks.
 */
export const MINE = {
  /** Most mines planted at once. */
  max: 3,
  /** Seconds before a planted mine is live. */
  arm: 0.7,
  /** A foe this close (tiles, from the mine) sets it off. */
  trigger: 1.5,
  /** Blast radius. */
  radius: 2.4,
  /** Seconds a mine stays planted before it fizzles out. */
  life: 90,
} as const;

export interface Mine {
  x: number;
  y: number;
  /** Seconds since planted. */
  t: number;
}

/** Plant a mine, dropping the oldest when too many are out. Returns the mine recalled, if any. */
export function plantMine(mines: Mine[], x: number, y: number): Mine | undefined {
  mines.push({ x, y, t: 0 });
  return mines.length > MINE.max ? mines.shift() : undefined;
}

export const mineArmed = (m: Mine): boolean => m.t >= MINE.arm;

/** True when an armed mine has a foe (point) inside its trigger ring. */
export function mineTripped(m: Mine, foes: readonly { x: number; y: number }[]): boolean {
  if (!mineArmed(m)) return false;
  return foes.some((f) => Math.hypot(f.x - m.x, f.y - m.y) <= MINE.trigger);
}
