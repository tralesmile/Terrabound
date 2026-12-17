/**
 * Saw glaive, the first thrown weapon: it flies out, slows, and saws its way back to the hand.
 * One in the air at a time and no battery per throw. Pure: velocity only; the game moves it and resolves hits.
 */
export const GLAIVE = {
  /** Half-size of the saw's cut: wider than a bolt, so low crawlers are not skimmed over. */
  half: 0.45,
  speed: 24,
  /** Seconds outbound; speed falls to zero over this, so the reach is speed * out / 2. */
  out: 0.55,
  /** Return speed: starts here and builds up to the cap. */
  back: 8,
  accel: 45,
  backMax: 28,
  /** Distance from the hand at which it is caught. */
  catch: 0.8,
  /** Safety net: a glaive that never gets home is given back after this long. */
  life: 5,
} as const;

export interface GlaiveState {
  /** Seconds spent in the current leg. */
  t: number;
  back: boolean;
}

/** Turn for home. Each enemy can be cut once more on the way back. */
export function turnGlaive(g: GlaiveState): void {
  g.back = true;
  g.t = 0;
}

/**
 * Advance the leg clock and return the new velocity. `turned` is true on the frame the outbound leg ends
 * by itself; `caught` when the returning blade reaches the hand at (hx, hy).
 */
export function stepGlaive(g: GlaiveState, x: number, y: number, vx: number, vy: number, hx: number, hy: number, dt: number): { vx: number; vy: number; turned: boolean; caught: boolean } {
  g.t += dt;
  if (!g.back) {
    if (g.t >= GLAIVE.out) {
      turnGlaive(g);
      return { vx: 0, vy: 0, turned: true, caught: false };
    }
    const speed = Math.hypot(vx, vy);
    const want = GLAIVE.speed * (1 - g.t / GLAIVE.out);
    const k = speed > 0 ? want / speed : 0;
    return { vx: vx * k, vy: vy * k, turned: false, caught: false };
  }
  const dx = hx - x;
  const dy = hy - y;
  const d = Math.hypot(dx, dy);
  const speed = Math.min(GLAIVE.backMax, GLAIVE.back + GLAIVE.accel * g.t);
  // Caught when in reach, including the step that would carry it past the hand.
  if (d <= GLAIVE.catch + speed * dt) return { vx: 0, vy: 0, turned: false, caught: true };
  return { vx: (dx / d) * speed, vy: (dy / d) * speed, turned: false, caught: false };
}
