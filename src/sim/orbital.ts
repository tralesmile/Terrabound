/**
 * Orbital Wreck (new biome, slice 1): a few hull sections of a fallen station buried in the first two
 * layers. Its gravity plating has failed, so inside you fall slowly and jump far higher: chests sit on
 * shelves that only a floating leap reaches. The gravity core hangs highest of all; dig it and the
 * weight comes back, for a payout. World edits are saved like any dig (the core tile is the truth), so
 * nothing new goes in the save. Pure and seeded (hash2 only).
 */
import { hash2 } from './rng';
import { T } from './tiles';
import { LAYERS, GATE_ROWS } from './layers';
import { duneSites } from './dunes';
import { W, type World } from './world';

export const ORBITAL = {
  /** Wrecks per world (at least 2). */
  perWidth: 900,
  /** Outer hull size. */
  w: 19,
  h: 15,
  /** Depth of the roof below the pad (rows): the first is shallow, the rest deeper. */
  shallow: [36, 66] as const,
  deep: [106, 160] as const,
  padClear: 55,
  tries: 32,
  /** Gravity and top fall speed inside a wreck whose core still hums. */
  gravity: 0.32,
  maxFall: 10,
  /** Copper wire the dying core sheds, with the crystals of its tile. */
  salvage: 6,
  crystals: 4,
};

export interface WreckSite {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** The gravity core hangs under the roof, in the middle. */
export const coreOf = (s: WreckSite): { x: number; y: number } => ({ x: s.x0 + Math.floor(ORBITAL.w / 2), y: s.y0 + 2 });

/** Chest cells: each stands on its own shelf, at heights a normal jump cannot reach. */
export const chestsOf = (s: WreckSite): { x: number; y: number }[] => [
  { x: s.x0 + 2, y: s.y1 - 8 },
  { x: s.x1 - 2, y: s.y1 - 9 },
];

const apart = (a: WreckSite, x0: number, y0: number, x1: number, y1: number): boolean => a.x1 < x0 || a.x0 > x1 || a.y1 < y0 || a.y0 > y1;

function free(world: World, s: WreckSite): boolean {
  const gate = LAYERS[1].top + world.padY;
  if (s.y1 >= gate - 2 && s.y0 <= gate + GATE_ROWS + 1) return false;
  for (const d of duneSites(world)) if (!apart(s, d.cx - d.rx - 7, d.cy - d.ry - 4, d.cx + d.rx + 7, d.cy + d.ry + 5)) return false;
  return world.structures.every((o) => apart(s, o.x0 - 4, o.y0 - 4, o.x1 + 4, o.y1 + 4));
}

/** Build the wrecks. Run after the other set pieces but before the bloom picks its spots. */
export function placeOrbital(world: World): WreckSite[] {
  const out: WreckSite[] = [];
  const n = Math.max(2, Math.floor(world.w / ORBITAL.perWidth));
  const seed = world.seed + 941;
  const slice = (world.w - 40) / n;
  for (let i = 0; i < n; i++) {
    const [lo, hi] = i === 0 ? ORBITAL.shallow : ORBITAL.deep;
    for (let k = 0; k < ORBITAL.tries; k++) {
      const x0 = 20 + Math.floor(slice * i + hash2(i, k * 2 + 1, seed) * Math.max(1, slice - ORBITAL.w));
      const y0 = world.padY + lo + Math.floor(hash2(i, k * 2 + 2, seed) * (hi - lo));
      const s: WreckSite = { x0, y0, x1: x0 + ORBITAL.w - 1, y1: y0 + ORBITAL.h - 1 };
      if (s.x0 < 3 || s.x1 > world.w - 4 || s.y1 > world.h - 6 || y0 <= world.surface[x0] + 8) continue;
      if (Math.abs((s.x0 + s.x1) / 2 - world.padX) < ORBITAL.padClear || !free(world, s)) continue;
      build(world, s);
      out.push(s);
      break;
    }
  }
  return out;
}

function build(world: World, s: WreckSite): void {
  for (let y = s.y0; y <= s.y1; y++) {
    for (let x = s.x0; x <= s.x1; x++) {
      const edge = x === s.x0 || x === s.x1 || y === s.y0 || y === s.y1;
      world.set(x, y, edge ? T.HULL : T.AIR);
      world.setWall(x, y, W.PLATE);
    }
  }
  chestsOf(s).forEach((c, i) => {
    world.set(c.x, c.y, T.CHEST);
    // The shelf under the chest reaches two tiles out from the wall, leaving a lip to land on.
    for (let k = 0; k < 3; k++) world.set(i === 0 ? s.x0 + 1 + k : s.x1 - 1 - k, c.y + 1, T.HULL);
  });
  const core = coreOf(s);
  world.set(core.x, core.y, T.GRAVCORE);
  // Lamps on the floor, so the room shows its height.
  world.set(s.x0 + 3, s.y1 - 1, T.TORCH);
  world.set(s.x1 - 3, s.y1 - 1, T.TORCH);
  world.structures.push({ kind: 'orbital', ...s });
}

/** True while the wreck's core is still in place (its field is up). */
export const coreAlive = (world: World, s: WreckSite): boolean => world.get(coreOf(s).x, coreOf(s).y) === T.GRAVCORE;

/** The live wreck whose hold contains (x, y), or null. */
export function lowGravAt(world: World, x: number, y: number): WreckSite | null {
  for (const s of world.structures) {
    if (s.kind !== 'orbital') continue;
    if (x >= s.x0 + 1 && x <= s.x1 && y >= s.y0 + 1 && y <= s.y1 + 0.05 && coreAlive(world, s)) return s;
  }
  return null;
}

/** Area naming around a wreck, with hysteresis. */
export const ORBITAL_AREA = { enter: 1, leave: 6 };

export function orbitalArea(world: World, x: number, y: number, was: boolean, liveOnly = false): boolean {
  const m = was ? ORBITAL_AREA.leave : ORBITAL_AREA.enter;
  return world.structures.some((s) => s.kind === 'orbital' && (!liveOnly || coreAlive(world, s)) && x >= s.x0 - m && x <= s.x1 + 1 + m && y >= s.y0 - m && y <= s.y1 + 1 + m);
}
