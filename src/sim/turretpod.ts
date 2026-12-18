/**
 * Turret pod, the second tech weapon: lob a pod, it sticks where it lands and pings the nearest foe in range
 * for a short while. Two out at once (the oldest is recalled). No battery. Pure data and checks.
 */
export const POD = {
  max: 2,
  /** Seconds a pod stays up. */
  life: 18,
  /** Seconds between its shots. */
  cd: 0.9,
  /** Sight range in tiles. */
  range: 7,
  /** Its bolt damage as a share of the weapon damage. */
  dmgMul: 0.6,
} as const;

export interface Pod {
  x: number;
  y: number;
  /** Seconds since planted. */
  t: number;
  /** Seconds until the next shot. */
  cd: number;
}

/** Plant a pod, dropping the oldest when too many are out. Returns the pod recalled, if any. */
export function plantPod(pods: Pod[], x: number, y: number): Pod | undefined {
  pods.push({ x, y, t: 0, cd: 0.5 });
  return pods.length > POD.max ? pods.shift() : undefined;
}

/** The nearest foe (point) inside the pod's sight, or undefined. */
export function podTarget<T extends { x: number; y: number }>(p: Pod, foes: readonly T[]): T | undefined {
  let best: T | undefined;
  let bd: number = POD.range;
  for (const f of foes) {
    const d = Math.hypot(f.x - p.x, f.y - p.y);
    if (d <= bd) {
      bd = d;
      best = f;
    }
  }
  return best;
}
