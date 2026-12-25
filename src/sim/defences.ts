/**
 * Raid defences (P1.8): powered turret blocks, spike traps and reinforced walls in the base.
 * Pure and deterministic: the game feeds in the world, enemies, grid state and dt; this returns shots and hits.
 */
import { BASE_HALF, BASE_ROWS } from './base';
import { clearLine } from './dronepath';
import { ENEMIES, type Enemy } from './enemies';
import { MACHINE_TILES } from './power';
export { TURRET_DRAW } from './power';
import { CHEW_TIME, chewTarget } from './raids';
import { T } from './tiles';
import type { World } from './world';

/** Tiles from the turret's barrel it will shoot at. */
export const TURRET_RANGE = 7.5;
/** Seconds between shots at full power (slower when the grid is short). */
export const TURRET_CD = 0.7;
export const TURRET_DMG = 6;
/** Spike damage per tick and the tick length (seconds). */
export const SPIKE_DMG = 5;
export const SPIKE_TICK = 0.5;
/** Raiders chew a reinforced wall this many times slower than a plain block. */
export const REINFORCED_MULT = 3;
/** Shield walls (raid blueprint) take this many times longer. */
export const SHIELD_MULT = 6;

/** Turret stats at a core tier (0 = Mk I, 1 = Mk II, 2 = Mk III; the shop's turret upgrade). Pure. */
export function turretStats(tier: number): { range: number; dmg: number; cd: number } {
  const t = Math.max(0, Math.min(2, Math.floor(tier)));
  return { range: TURRET_RANGE + t * 1.5, dmg: Math.round(TURRET_DMG * (1 + t * 0.5)), cd: TURRET_CD * (1 - t * 0.15) };
}

export interface Turret {
  x: number;
  y: number;
  /** Seconds until the next shot. */
  cd: number;
  /** Barrel angle (radians) for the renderer; points at the last target. */
  aim: number;
}

export interface TurretShot {
  x: number;
  y: number;
  tx: number;
  ty: number;
  id: number;
}

/** Shield walls draw on the base battery: a full battery makes them 50% tougher, an empty one leaves the plain wall. Pure. */
export function shieldField(charge01: number): number {
  return 1 + 0.5 * Math.max(0, Math.min(1, Number.isFinite(charge01) ? charge01 : 0));
}

/** Seconds of chewing to knock a base block loose: reinforced walls take REINFORCED_MULT times longer. Pure. */
export function chewTime(tile: number, charge01 = 0): number {
  if (tile === T.SHIELD) return CHEW_TIME * SHIELD_MULT * shieldField(charge01);
  return tile === T.REINFORCED ? CHEW_TIME * REINFORCED_MULT : CHEW_TIME;
}

/** Shield dome: a plain or reinforced block touching a shield wall (4 neighbours) is 25% tougher too, so one shield wall shades its row. Pure. */
export function domeMult(world: World, x: number, y: number): number {
  if (world.get(x, y) === T.SHIELD) return 1;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (world.get(x + dx, y + dy) === T.SHIELD) return 1.25;
  return 1;
}

/** Chew seconds for the block at x,y including the battery field and the dome. Pure. */
export function chewNeed(world: World, x: number, y: number, charge01 = 0): number {
  return chewTime(world.get(x, y), charge01) * domeMult(world, x, y);
}

/** Base battery charge 0..1 (0 when there is no battery). Pure. */
export function chargeFrac(charge: number, cap: number): number {
  return cap > 0 ? Math.max(0, Math.min(1, charge / cap)) : 0;
}

/** Turret tiles in the base strip, keeping cooldown and aim for turrets that were already there. Pure. */
export function syncTurrets(world: World, prev: Turret[]): Turret[] {
  const out: Turret[] = [];
  for (let dy = 1; dy <= BASE_ROWS; dy++) {
    for (let dx = -BASE_HALF; dx <= BASE_HALF; dx++) {
      const x = world.padX + dx;
      const y = world.padY - dy;
      if (world.get(x, y) !== T.TURRET) continue;
      const old = prev.find((t) => t.x === x && t.y === y);
      out.push(old ?? { x, y, cd: 0, aim: -Math.PI / 2 });
    }
  }
  return out;
}

/** Target for a turret: raiders before wild enemies, then the nearest in range with a clear line. Pure. */
export function turretTarget(world: World, t: Turret, enemies: readonly Enemy[], range = TURRET_RANGE): Enemy | null {
  const ox = t.x + 0.5;
  const oy = t.y + 0.3;
  let best: Enemy | null = null;
  let bestScore = Infinity;
  for (const e of enemies) {
    if (e.hp <= 0 || e.disguised) continue;
    const cy = e.y - ENEMIES[e.kind].h / 2;
    const d = Math.hypot(e.x - ox, cy - oy);
    if (d > range) continue;
    const score = d - (e.raid ? 100 : 0);
    if (score >= bestScore) continue;
    if (!clearLine(world, ox, oy, e.x, cy)) continue;
    best = e;
    bestScore = score;
  }
  return best;
}

/**
 * Step every turret. `power` is the grid's met share (0..1): no power, no shots; half power, half the fire rate.
 * Mutates cooldown and aim; returns the shots fired this step (the game applies the damage). Pure.
 */
export function stepTurrets(world: World, turrets: Turret[], enemies: readonly Enemy[], power: number, dt: number, tier = 0, rate = 1): TurretShot[] {
  const shots: TurretShot[] = [];
  if (power <= 0) return shots;
  const st = turretStats(tier);
  for (const t of turrets) {
    t.cd = Math.max(0, t.cd - dt * Math.min(1, power) * rate);
    if (t.cd > 0) continue;
    const e = turretTarget(world, t, enemies, st.range);
    if (!e) continue;
    const tx = e.x;
    const ty = e.y - ENEMIES[e.kind].h / 2;
    t.aim = Math.atan2(ty - (t.y + 0.3), tx - (t.x + 0.5));
    t.cd = st.cd;
    shots.push({ x: t.x + 0.5, y: t.y + 0.3, tx, ty, id: e.id });
  }
  return shots;
}

/** Enemies whose box touches a spike trap tile (spikes sit on the floor and catch feet). Pure. */
export function spikeVictims(world: World, enemies: readonly Enemy[]): Enemy[] {
  const out: Enemy[] = [];
  for (const e of enemies) {
    if (e.hp <= 0 || ENEMIES[e.kind].flying) continue;
    const d = ENEMIES[e.kind];
    const y = Math.floor(e.y - 0.05);
    const x0 = Math.floor(e.x - d.halfW);
    const x1 = Math.floor(e.x + d.halfW - 1e-6);
    for (let x = x0; x <= x1; x++) {
      if (world.get(x, y) === T.SPIKES) {
        out.push(e);
        break;
      }
    }
  }
  return out;
}

/**
 * Where raiders head: the base machine nearest to them (they go for the valuable bits first), else the pad.
 * Pure; scans the 15 x 10 base strip.
 */
export function machineGoal(world: World, ex: number): { x: number; y: number } | null {
  let best: { x: number; y: number } | null = null;
  let bd = Infinity;
  for (let dy = 1; dy <= BASE_ROWS; dy++) {
    for (let dx = -BASE_HALF; dx <= BASE_HALF; dx++) {
      const x = world.padX + dx;
      const y = world.padY - dy;
      if (!MACHINE_TILES.has(world.get(x, y))) continue;
      const d = Math.abs(x + 0.5 - ex) + dy * 0.01;
      if (d < bd) {
        bd = d;
        best = { x: x + 0.5, y: y + 1 };
      }
    }
  }
  return best;
}

/** One line for the raid plate: how ready the base turrets are, or null when there are none. Pure. */
export function turretReadiness(turrets: number, charge: number, cap: number, ratio: number): string | null {
  if (turrets <= 0) return null;
  if (cap <= 0) return ratio > 0 ? 'Turrets: running on solar only' : 'Turrets: NO POWER, add a battery';
  const pct = Math.round((Math.max(0, Math.min(cap, charge)) / cap) * 100);
  return pct < 25 ? `Turrets: ${pct}% charged, low!` : `Turrets: ${pct}% charged`;
}

/** Short HUD chip for the base battery while the player is away; null when there is no battery or no turret to feed. Pure. */
export function baseGauge(turrets: number, charge: number, cap: number): { text: string; low: boolean } | null {
  if (turrets <= 0 || cap <= 0) return null;
  const pct = Math.round((Math.max(0, Math.min(cap, charge)) / cap) * 100);
  return { text: `BASE ${pct}%`, low: pct < 25 };
}

/** A base block a raider is chewing right now, with how far gone it is (0..1). For the wall-HP crack bar. Pure. */
export interface WallWear { x: number; y: number; frac: number }

/** Blocks under chewing: one entry per block (the most worn), only while chew progress is above zero. Pure. */
export function wallWear(world: World, enemies: readonly Enemy[]): WallWear[] {
  const out = new Map<number, WallWear>();
  for (const e of enemies) {
    if (!e.raid || e.hp <= 0 || (e.chew ?? 0) <= 0) continue;
    const c = chewTarget(world, e);
    if (!c) continue;
    const frac = Math.min(1, (e.chew ?? 0) / chewNeed(world, c.x, c.y));
    const k = c.y * 100000 + c.x;
    const old = out.get(k);
    if (!old || old.frac < frac) out.set(k, { x: c.x, y: c.y, frac });
  }
  return [...out.values()];
}
