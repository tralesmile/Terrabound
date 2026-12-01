/**
 * Multi-kill chime ladder (P12-H, run 114): each kill within 2 s of the last steps one note up a pentatonic
 * scale, so clearing a swarm pays off in sound without more shake or flash. Pure helpers; audio.ts plays them.
 */

/** Window (ms) in which the next kill continues the chain. */
export const CHAIN_WINDOW_MS = 2000;
/** Notes above the base before the ladder stays on its top note. */
export const CHAIN_MAX_STEP = 5;
/** Semitone offsets of a major pentatonic ladder. */
const LADDER = [0, 2, 4, 7, 9, 12];

/** Step of this kill: 0 when the chain is new or lapsed, otherwise one more than last time (capped). */
export function chainStep(prevStep: number, sinceMs: number): number {
  if (!(sinceMs >= 0) || sinceMs > CHAIN_WINDOW_MS) return 0;
  return Math.min(CHAIN_MAX_STEP, (Number.isFinite(prevStep) ? Math.max(0, Math.floor(prevStep)) : 0) + 1);
}

/** Chime frequency (Hz) for a step from a base pitch. */
export function chimeFreq(base: number, step: number): number {
  const s = LADDER[Math.min(CHAIN_MAX_STEP, Math.max(0, Math.floor(step)))] ?? 0;
  return base * Math.pow(2, s / 12);
}

/** Small random pitch drift (+-spread) so repeated hits and kills never sound identical; r in 0..1. */
export function pitchDrift(freq: number, r: number, spread = 0.05): number {
  return freq * (1 - spread + 2 * spread * Math.min(1, Math.max(0, r)));
}
