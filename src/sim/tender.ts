/**
 * Prism tender (P12-B, Crystal Flats second native): it never attacks. It hangs behind another creature
 * and beams a crystal ward onto it, so that friend shrugs off most of your blade, shots and drones.
 * Break the tender first, put something solid between the two, or use a blast, which ignores the ward.
 * So a plain fight becomes a choice of target. Pure and deterministic.
 */
import { ENEMIES, type Enemy } from './enemies';

export const TENDER = {
  /** It picks up a friend inside this range, in sight; the beam snaps beyond `reach` (tiles). */
  notice: 5,
  reach: 6.5,
  /** Seconds the dotted beam shows before the ward takes hold. */
  windup: 0.7,
  /** Share of blade, shot and drone damage a warded creature still takes (never immune). */
  leak: 0.25,
  /** How far behind its friend (away from you) and how high it likes to hang (tiles). */
  behind: 1.6,
  up: 1.3,
  /** With no friend it keeps this far from you. */
  shy: 4,
} as const;

/** Creatures a ward can hold: hostile, alive, not another tender, not wildlife, raiders or a disguised or buried one. */
export function wardable(t: Enemy, o: Enemy): boolean {
  const d = ENEMIES[o.kind];
  return o.id !== t.id && o.hp > 0 && !d.passive && !d.tender && !o.raid && !o.buried && !o.disguised;
}

/** Beam wind-up 0..1 (1 once the ward holds, 0 with no friend). */
export function wardShare(t: Enemy): number {
  return t.wardId === undefined ? 0 : Math.min(1, (t.wardT ?? 0) / TENDER.windup);
}

/** True once this tender's ward is really protecting its friend. */
export function wardHolds(t: Enemy): boolean {
  return t.hp > 0 && wardShare(t) >= 1;
}

/** Where the tender wants to be: behind and above its friend, or backing away from you when alone. */
export function tenderGoal(t: Enemy, friend: { x: number; y: number } | null, px: number, py: number): { x: number; y: number } {
  if (friend) return { x: friend.x + Math.sign(friend.x - px || 1) * TENDER.behind, y: friend.y - TENDER.up };
  const away = Math.sign(t.x - px || 1);
  return { x: Math.abs(t.x - px) < TENDER.shy ? t.x + away * 2 : t.x, y: py - 1.5 };
}

/**
 * Keep, drop or pick a friend and advance the wind-up. `sees` = nothing solid between the tender and a
 * creature. Sets `tethered` on the frame a new beam starts.
 */
export function stepTender(t: Enemy, dt: number, others: readonly Enemy[], sees: (o: Enemy) => boolean): void {
  if (t.hp <= 0) return;
  const gap = (o: Enemy): number => Math.hypot(o.x - t.x, o.y - t.y);
  const held = others.find((o) => o.id === t.wardId);
  if (held && wardable(t, held) && gap(held) <= TENDER.reach && sees(held)) {
    t.wardT = (t.wardT ?? 0) + dt;
    t.wardX = held.x;
    t.wardY = held.y;
    return;
  }
  t.wardId = undefined;
  t.wardT = undefined;
  let best: Enemy | null = null;
  for (const o of others) {
    if (!wardable(t, o) || gap(o) > TENDER.notice || (best && gap(o) >= gap(best)) || !sees(o)) continue;
    best = o;
  }
  if (!best) return;
  t.wardId = best.id;
  t.wardT = 0;
  t.wardX = best.x;
  t.wardY = best.y;
  t.tethered = true;
}
