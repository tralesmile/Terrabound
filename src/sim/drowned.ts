/**
 * Flooded Ruins (new biome, slice 1): a few drowned halls buried in the first two layers. The hall is
 * full of coolant water; under its floor lies a dry cistern, sealed off by a sluice grate. Swim for the
 * chests and the held breath runs out into battery drain (breath.ts), or find the grate, dig it and
 * let the hall drain into the cistern first. The water flows by the ordinary liquid rules. Pure, seeded.
 */
import { hash2 } from './rng';
import { T } from './tiles';
import { LAYERS, GATE_ROWS } from './layers';
import { duneSites } from './dunes';
import { W, type World } from './world';

export const DROWNED = {
  /** Halls per world (at least 2). */
  perWidth: 800,
  /** Outer size: roof, water rows, floor with the sluice, cistern rows, base. */
  w: 17,
  water: 5,
  /** Sluice grate width, centred in the floor. */
  sluice: 3,
  /** Depth of the roof below the pad (rows): the first hall is shallow, the rest deeper. */
  shallow: [32, 68] as const,
  deep: [105, 165] as const,
  padClear: 45,
  /** Positions tried per hall before giving up. */
  tries: 24,
};

export const DROWNED_H = DROWNED.water * 2 + 3;

export interface HallSite {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** The floor row of a hall (water above it, cistern below). */
export const sluiceRow = (s: HallSite): number => s.y0 + DROWNED.water + 1;
/** Left-most column of a hall's sluice grate. */
export const sluiceLeft = (s: HallSite): number => s.x0 + Math.floor((DROWNED.w - DROWNED.sluice) / 2);

const apart = (a: HallSite, x0: number, y0: number, x1: number, y1: number): boolean => a.x1 < x0 || a.x0 > x1 || a.y1 < y0 || a.y0 > y1;

/** True when the rectangle is clear of dune seas, other structures and the layer gate. */
function free(world: World, s: HallSite): boolean {
  const gate = LAYERS[1].top + world.padY;
  if (s.y1 >= gate - 2 && s.y0 <= gate + GATE_ROWS + 1) return false;
  for (const d of duneSites(world)) if (!apart(s, d.cx - d.rx - 7, d.cy - d.ry - 4, d.cx + d.rx + 7, d.cy + d.ry + 5)) return false;
  return world.structures.every((o) => apart(s, o.x0 - 3, o.y0 - 3, o.x1 + 3, o.y1 + 3));
}

/** Build the drowned halls. Run after `placeDunes`. Returns the sites built. */
export function placeDrowned(world: World): HallSite[] {
  const out: HallSite[] = [];
  const n = Math.max(2, Math.floor(world.w / DROWNED.perWidth));
  const seed = world.seed + 733;
  const slice = (world.w - 40) / n;
  for (let i = 0; i < n; i++) {
    const [lo, hi] = i === 0 ? DROWNED.shallow : DROWNED.deep;
    for (let k = 0; k < DROWNED.tries; k++) {
      const x0 = 20 + Math.floor(slice * i + hash2(i, k * 2 + 1, seed) * Math.max(1, slice - DROWNED.w));
      const y0 = world.padY + lo + Math.floor(hash2(i, k * 2 + 2, seed) * (hi - lo));
      const s: HallSite = { x0, y0, x1: x0 + DROWNED.w - 1, y1: y0 + DROWNED_H - 1 };
      if (s.x0 < 3 || s.x1 > world.w - 4 || s.y1 > world.h - 6 || y0 <= world.surface[x0] + 8) continue;
      if (Math.abs((s.x0 + s.x1) / 2 - world.padX) < DROWNED.padClear || !free(world, s)) continue;
      build(world, s);
      out.push(s);
      break;
    }
  }
  return out;
}

function build(world: World, s: HallSite): void {
  const floor = sluiceRow(s);
  const left = sluiceLeft(s);
  for (let y = s.y0; y <= s.y1; y++) {
    for (let x = s.x0; x <= s.x1; x++) {
      const edge = x === s.x0 || x === s.x1 || y === s.y0 || y === s.y1 || y === floor;
      const grate = y === floor && x >= left && x < left + DROWNED.sluice;
      world.set(x, y, grate ? T.SLUICE : edge ? T.RUIN : y < floor ? T.WATER : T.AIR);
      world.setWall(x, y, W.PLATE);
    }
  }
  // Against the walls: a chest one cell in would trap a pocket of water behind it.
  world.set(s.x0 + 1, floor - 1, T.CHEST);
  world.set(s.x1 - 1, floor - 1, T.CHEST);
  // A lamp in the dry cistern: the tell that there is room for the water to go.
  world.set(s.x0 + 2, floor + 2, T.TORCH);
  world.structures.push({ kind: 'drowned', ...s });
}

/** True when (x, y) is inside a drowned hall (its chests are the ones that count as salvage). */
export function inHall(world: World, x: number, y: number): boolean {
  return world.structures.some((s) => s.kind === 'drowned' && x >= s.x0 && x <= s.x1 && y >= s.y0 && y <= s.y1);
}

/** Area naming: inside a hall's box (with a margin), with hysteresis. */
export const DROWNED_AREA = { enter: 1, leave: 6 };

export function drownedArea(world: World, x: number, y: number, was: boolean): boolean {
  const m = was ? DROWNED_AREA.leave : DROWNED_AREA.enter;
  return world.structures.some((s) => s.kind === 'drowned' && x >= s.x0 - m && x <= s.x1 + 1 + m && y >= s.y0 - m && y <= s.y1 + 1 + m);
}
