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
}

/** Light every signal lamp within the plate reach of (px, py). Returns how many were lit. */
export function lightSignals(world: Reader, lit: Map<number, number>, px: number, py: number): number {
  let n = 0;
  const r = CHARGE.plateReach;
  for (let ty = Math.floor(py - r); ty <= Math.ceil(py + r); ty++) {
    for (let tx = Math.floor(px - r); tx <= Math.ceil(px + r); tx++) {
      if (world.get(tx, ty) !== T.SIGNAL) continue;
      if (Math.hypot(tx + 0.5 - px, ty + 0.5 - py) > r) continue;
      if (lit.size >= SIGNAL.max && !lit.has(ty * world.w + tx)) return n;
      lit.set(ty * world.w + tx, SIGNAL.glow);
      n++;
    }
  }
  return n;
}

/** Plates under a body box; lights signal lamps near each one pressed. Returns lamps lit. */
export function pressSignals(world: Reader, lit: Map<number, number>, x: number, y: number, halfW: number, h: number): number {
  let n = 0;
  for (let ty = Math.floor(y - h); ty <= Math.floor(y); ty++) {
    for (let tx = Math.floor(x - halfW); tx <= Math.floor(x + halfW); tx++) {
      if (world.get(tx, ty) === T.PLATE) n += lightSignals(world, lit, tx + 0.5, ty + 0.5);
    }
  }
  return n;
}

/** Burn the glow down; lamps that run out are dropped. */
export function stepSignals(lit: Map<number, number>, dt: number): void {
  for (const [k, t] of lit) {
    if (t - dt <= 0) lit.delete(k);
    else lit.set(k, t - dt);
  }
}
