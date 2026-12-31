/**
 * Signal lamps (P12 wiring): a placed lamp that flares when any pressure plate within reach is stepped on
 * (by you or an enemy), so a base shows where a raider just walked. Pure; state is a cell-index -> seconds map.
 */
import { T } from './tiles';
import { CHARGE } from './charges';

export const SIGNAL = {
  /** Seconds a lamp stays lit after a plate press. */
  glow: 3,
  /** Hard cap on lit lamps tracked at once. */
  max: 64,
};

interface Reader {
  w: number;
  get(x: number, y: number): number;
  set(x: number, y: number, t: number): void;
}

/** Light every signal lamp within the plate reach of (px, py). Returns how many were lit. */
export function lightSignals(world: Reader, lit: Map<number, number>, px: number, py: number, doors?: Map<number, number>): number {
  let n = 0;
  const r = CHARGE.plateReach;
  for (let ty = Math.floor(py - r); ty <= Math.ceil(py + r); ty++) {
    for (let tx = Math.floor(px - r); tx <= Math.ceil(px + r); tx++) {
      const g = world.get(tx, ty);
      if (g !== T.SIGNAL && g !== T.STRAP && g !== T.TDOOR && g !== T.TDOOR_OPEN) continue;
      if (Math.hypot(tx + 0.5 - px, ty + 0.5 - py) > r) continue;
      if (g === T.TDOOR || g === T.TDOOR_OPEN) {
        if (!doors) continue;
        world.set(tx, ty, T.TDOOR_OPEN);
        doors.set(ty * world.w + tx, TDOOR_OPEN_S);
        continue;
      }
      if (lit.size >= SIGNAL.max && !lit.has(ty * world.w + tx)) return n;
      lit.set(ty * world.w + tx, SIGNAL.glow);
      n++;
    }
  }
  return n;
}

/** Seconds a pressed plate stays drawn sunk (visual feedback only). */
export const PLATE_DOWN_S = 0.4;

/** Plates under a body box; lights signal lamps near each one pressed. Returns lamps lit. */
export function pressSignals(world: Reader, lit: Map<number, number>, x: number, y: number, halfW: number, h: number, doors?: Map<number, number>, pressed?: Map<number, number>): number {
  let n = 0;
  for (let ty = Math.floor(y - h); ty <= Math.floor(y); ty++) {
    for (let tx = Math.floor(x - halfW); tx <= Math.floor(x + halfW); tx++) {
      if (world.get(tx, ty) !== T.PLATE) continue;
      pressed?.set(ty * world.w + tx, PLATE_DOWN_S);
      n += lightSignals(world, lit, tx + 0.5, ty + 0.5, doors);
    }
  }
  return n;
}

/** Seconds a timer door stays open after a plate press. */
export const TDOOR_OPEN_S = 4;

/** Count down open timer doors and shut them; a door with a body in it waits (never traps anyone). */
export function stepTimerDoors(world: Reader, doors: Map<number, number>, dt: number, occupied: (x: number, y: number) => boolean): void {
  for (const [k, t] of doors) {
    const x = k % world.w;
    const y = Math.floor(k / world.w);
    if (world.get(x, y) !== T.TDOOR_OPEN) {
      doors.delete(k);
      continue;
    }
    if (t - dt > 0) doors.set(k, t - dt);
    else if (occupied(x, y)) doors.set(k, 0.25);
    else {
      world.set(x, y, T.TDOOR);
      doors.delete(k);
    }
  }
}

/** Damage of one snap-trap bite. */
export const STRAP_DMG = 30;

/** Enemies standing on a sprung snap trap (lit cell). Each sprung trap bites once: its glow is cleared. Pure. */
export function strapVictims<E extends { x: number; y: number; hp: number }>(
  world: Reader,
  lit: Map<number, number>,
  enemies: readonly E[],
  halfW: (e: E) => number,
): E[] {
  const out: E[] = [];
  for (const e of enemies) {
    if (e.hp <= 0) continue;
    const y = Math.floor(e.y - 0.05);
    const hw = halfW(e);
    for (let x = Math.floor(e.x - hw); x <= Math.floor(e.x + hw - 1e-6); x++) {
      const k = y * world.w + x;
      if (world.get(x, y) === T.STRAP && lit.has(k)) {
        lit.delete(k);
        out.push(e);
        break;
      }
    }
  }
  return out;
}

/** Burn the glow down; lamps that run out are dropped. */
export function stepSignals(lit: Map<number, number>, dt: number): void {
  for (const [k, t] of lit) {
    if (t - dt <= 0) lit.delete(k);
    else lit.set(k, t - dt);
  }
}

/** Glow value of a lamp latched on by a switch (burns down so slowly it never ends within a dive). */
export const LATCH = 1e9;
/** Reach of a wall switch in tiles. */
export const SWITCH_REACH = 8;

/** Flip a switch: latches every signal lamp in reach on, or releases them. Returns the new state and lamps touched. */
export function toggleSwitch(world: Reader, lit: Map<number, number>, on: Set<number>, tx: number, ty: number): { on: boolean; lamps: number } {
  const k = ty * world.w + tx;
  const next = !on.has(k);
  if (next) on.add(k);
  else on.delete(k);
  let lamps = 0;
  for (let y = ty - SWITCH_REACH; y <= ty + SWITCH_REACH; y++) {
    for (let x = tx - SWITCH_REACH; x <= tx + SWITCH_REACH; x++) {
      const g = world.get(x, y);
      if ((g === T.SGATE || g === T.SGATE_OPEN) && Math.hypot(x - tx, y - ty) <= SWITCH_REACH) {
        world.set(x, y, next ? T.SGATE_OPEN : T.SGATE);
        continue;
      }
      if (g !== T.SIGNAL || Math.hypot(x - tx, y - ty) > SWITCH_REACH) continue;
      const i = y * world.w + x;
      if (next) lit.set(i, LATCH);
      else lit.delete(i);
      lamps++;
    }
  }
  return { on: next, lamps };
}
