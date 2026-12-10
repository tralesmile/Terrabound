/**
 * Contact shadow: a soft dark ellipse on the ground under the player and walking foes, which shrinks
 * and fades as the body rises, so a jump or a hover reads its height above the floor (xDasher devlog,
 * run 145 research). Pure helpers; the renderer draws one ellipse per body.
 */

export const FOOT_SHADOW = { reach: 4, alpha: 0.42, minScale: 0.45 };

/**
 * Gap in tiles from the feet at (x, feetY) down to the first solid tile top within `reach`; null if
 * none (a deep drop gets no shadow). A feet tile that is already solid (slope caps sink the feet) gives 0.
 */
export function groundGap(isSolid: (x: number, y: number) => boolean, x: number, feetY: number, reach = FOOT_SHADOW.reach): number | null {
  const tx = Math.floor(x);
  const row = Math.floor(feetY);
  if (isSolid(tx, row)) return 0;
  for (let r = row + 1; r <= row + reach; r++) if (isSolid(tx, r)) return Math.max(0, r - feetY);
  return null;
}

/** Shadow size and strength for a gap: full on the ground, smaller and fainter up to `reach`, none beyond. */
export function contactShadow(gap: number | null, halfW: number): { rx: number; alpha: number } | null {
  if (gap === null || gap >= FOOT_SHADOW.reach) return null;
  const k = Math.max(0, Math.min(1, gap / FOOT_SHADOW.reach));
  return { rx: halfW * (1 - (1 - FOOT_SHADOW.minScale) * k), alpha: FOOT_SHADOW.alpha * (1 - k) };
}
