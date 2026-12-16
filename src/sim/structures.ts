/**
 * World decoration after terrain: surface structures (ruins, towers, crashed ships), trees, plants,
 * underground vaults, crystal geodes and cave growth. Pure and seeded (hash2 only).
 */
import { hash2, valueNoise } from './rng';
import { B, BIOMES, type BiomeId, type TreeShape } from './biomes';
import { T, TILES } from './tiles';
import { W, type World } from './world';
import { layerAt } from './layers';

/** Nothing is built this close to the pad (columns). */
export const PAD_CLEAR = 22;
/** Plants keep out of the base strip. */
export const PLANT_CLEAR = 9;

export type StructureKind = 'ruin' | 'tower' | 'ship' | 'vault' | 'geode' | 'shrine' | 'wreck' | 'pond' | 'island' | 'lava' | 'lavafall' | 'cone' | 'drowned' | 'bloom' | 'orbital';
export interface Structure {
  kind: StructureKind;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** Structures are recorded on the world for tests, map pins and codex discovery. */
export function decorate(world: World): Structure[] {
  const out: Structure[] = [];
  const used = new Uint8Array(world.w);
  surfaceStructures(world, used, out);
  ponds(world, used, out);
  lavaPools(world, used, out);
  lavafalls(world, used, out);
  cinderCones(world, used, out);
  islands(world, out);
  trees(world, used);
  plants(world);
  underground(world, out);
  (world as { structures: Structure[] }).structures = out;
  return out;
}

function solidAt(world: World, x: number, y: number): boolean {
  return TILES[world.get(x, y)].solid;
}

/** Set a tile only inside the world and away from bedrock borders. */
function put(world: World, x: number, y: number, t: number): void {
  if (x <= 0 || x >= world.w - 1 || y < 1 || y >= world.h - 2) return;
  // Layer gates stay sealed whatever is built around them.
  if (world.get(x, y) === T.GATE) return;
  world.set(x, y, t);
}

function putWall(world: World, x: number, y: number, wl: number): void {
  if (x <= 0 || x >= world.w - 1 || y < 1 || y >= world.h - 2) return;
  world.setWall(x, y, wl);
}

/** Flatten ground under [x0, x1] to row g: fill below with crust, clear above. */
function flatten(world: World, x0: number, x1: number, g: number, clear: number): void {
  for (let x = x0; x <= x1; x++) {
    const crust = BIOMES[world.biome[x] as BiomeId].crust;
    for (let y = g; y < g + 4; y++) {
      if (!solidAt(world, x, y)) put(world, x, y, crust);
      if (world.wall(x, y) === W.NONE) putWall(world, x, y, W.CAVE_RUST);
    }
    for (let y = g - clear; y < g; y++) {
      put(world, x, y, T.AIR);
      putWall(world, x, y, W.NONE);
    }
    world.surface[x] = g;
  }
}

function surfaceStructures(world: World, used: Uint8Array, out: Structure[]): void {
  const seed = world.seed ^ 0x57c7;
  const cx = world.padX;
  for (const dir of [-1, 1]) {
    // Structures extend rightward from x, so the left side starts one max width (22) further out.
    let x = cx + dir * (PAD_CLEAR + 8 + Math.floor(hash2(dir, 1, seed) * 20)) - (dir < 0 ? 22 : 0);
    let k = 0;
    while (x > 20 && x < world.w - 20) {
      const r = hash2(k, dir * 7, seed);
      const kind: StructureKind = r < 0.55 ? 'ruin' : r < 0.78 ? 'tower' : 'ship';
      const s = kind === 'ruin' ? ruin(world, x, k) : kind === 'tower' ? tower(world, x) : ship(world, x, dir);
      for (let c = s.x0 - 2; c <= s.x1 + 2; c++) if (c >= 0 && c < world.w) used[c] = 1;
      out.push(s);
      x += dir * (45 + Math.floor(hash2(k, dir * 3, seed) * 40) + (s.x1 - s.x0));
      k++;
    }
  }
}

function ruin(world: World, x0: number, k: number): Structure {
  const seed = world.seed ^ 0x2a1;
  const wdt = 8 + Math.floor(hash2(x0, 1, seed) * 7);
  const hgt = 5 + Math.floor(hash2(x0, 2, seed) * 5);
  const x1 = x0 + wdt - 1;
  const g = world.surface[x0 + (wdt >> 1)];
  flatten(world, x0 - 1, x1 + 1, g, hgt + 3);
  const top = g - hgt;
  // Collapse: one side of the roof and wall is missing on most ruins.
  const collapseRight = hash2(x0, 3, seed) < 0.5;
  for (let y = top; y < g; y++) {
    for (let x = x0; x <= x1; x++) {
      const edge = x === x0 || x === x1 || y === top;
      const decay = hash2(x, y, seed + k);
      const broken = collapseRight ? x > x1 - 3 && y < top + 3 : x < x0 + 3 && y < top + 3;
      if (edge) {
        // Doorway at the bottom of the left wall.
        const door = x === x0 && y >= g - 2;
        if (!door && !broken && decay > 0.15) put(world, x, y, T.RUIN);
      } else if (decay > 0.18) putWall(world, x, y, W.PLATE);
    }
  }
  // Inner floor and loft.
  for (let x = x0; x <= x1; x++) put(world, x, g, T.RUIN);
  if (hgt >= 7) for (let x = x0 + 1; x < x1 - 1; x++) put(world, x, top + 3, T.PLATFORM);
  const chestX = x0 + 2 + Math.floor(hash2(x0, 4, seed) * (wdt - 4));
  put(world, chestX, g - 1, T.CHEST);
  return { kind: 'ruin', x0, y0: top, x1, y1: g };
}

function tower(world: World, x0: number): Structure {
  const seed = world.seed ^ 0x7077;
  const hgt = 10 + Math.floor(hash2(x0, 1, seed) * 6);
  const x1 = x0 + 4;
  const g = world.surface[x0 + 2];
  flatten(world, x0 - 1, x1 + 1, g, hgt + 3);
  const top = g - hgt;
  for (let y = top; y < g; y++) {
    put(world, x0, y, T.SCAFFOLD);
    put(world, x1, y, T.SCAFFOLD);
    put(world, x0 + 2, y, T.LADDER);
  }
  for (let x = x0 - 1; x <= x1 + 1; x++) put(world, x, top - 1, T.PLATFORM);
  put(world, x0 + 1, top - 2, T.CHEST);
  put(world, x0 + 3, top - 2, T.TORCH);
  return { kind: 'tower', x0: x0 - 1, y0: top - 2, x1: x1 + 1, y1: g };
}

function ship(world: World, xs: number, dir: number): Structure {
  const rx = 9;
  const ry = 3.6;
  const ccx = xs + rx;
  const g = world.surface[ccx];
  const ccy = g - 1;
  const x0 = ccx - rx - 1;
  const x1 = ccx + rx + 1;
  flatten(world, x0, x1, g, 7);
  for (let y = Math.floor(ccy - ry) - 1; y <= Math.ceil(ccy + ry) + 1; y++) {
    for (let x = x0; x <= x1; x++) {
      // Tilted hull: the nose dips into the ground.
      const tilt = ((x - ccx) / rx) * 1.4 * dir;
      const e = ((x - ccx) / rx) ** 2 + ((y - ccy - tilt) / ry) ** 2;
      if (e <= 1.0 && e > 0.55) put(world, x, y, T.METAL);
      else if (e <= 0.55) {
        put(world, x, y, T.AIR);
        putWall(world, x, y, W.PLATE);
      }
    }
  }
  // Breach in the tail so players can get in.
  const tailX = ccx - dir * (rx - 2);
  for (let y = ccy - 1; y <= ccy; y++) for (let x = tailX - 1; x <= tailX + 1; x++) put(world, x, y, T.AIR);
  // Chest on the floor inside.
  let cy = ccy;
  while (cy < ccy + 4 && !solidAt(world, ccx, cy + 1)) cy++;
  put(world, ccx, cy, T.CHEST);
  return { kind: 'ship', x0, y0: Math.floor(ccy - ry) - 1, x1, y1: Math.ceil(ccy + ry) + 2 };
}

function trees(world: World, used: Uint8Array): void {
  const seed = world.seed ^ 0x7ee5;
  let x = 3;
  while (x < world.w - 4) {
    const def = BIOMES[world.biome[x] as BiomeId];
    const s = world.surface[x];
    const ok =
      Math.abs(x - world.padX) > PAD_CLEAR - 6 &&
      !used[x] &&
      world.get(x, s) !== T.AIR &&
      solidAt(world, x, s) &&
      world.get(x, s - 1) === T.AIR &&
      world.surface[x - 1] >= s - 1 &&
      world.surface[x + 1] >= s - 1;
    // Trees under a sky island would grow into it.
    if (ok && hash2(x, 1, seed) < def.treeChance && treeFits(world, x, s)) {
      tree(world, x, s, def.tree, hash2(x, 2, seed));
      x += 5 + Math.floor(hash2(x, 3, seed) * 4);
    } else x++;
  }
}

function leaf(world: World, x: number, y: number): void {
  if (world.get(x, y) === T.AIR) put(world, x, y, T.LEAVES);
}

/** Grow a tree of `shape` with its trunk base on top of ground row `s` (also used by planted saplings). */
export function tree(world: World, x: number, s: number, shape: TreeShape, r: number): void {
  const range: Record<TreeShape, [number, number]> = {
    wire: [4, 7],
    canopy: [6, 11],
    spire: [3, 6],
    dead: [4, 8],
    pine: [6, 10],
  };
  const [lo, hi] = range[shape];
  const hgt = lo + Math.floor(r * (hi - lo + 1));
  const top = s - hgt;
  for (let y = top; y < s; y++) if (world.get(x, y) === T.AIR) put(world, x, y, T.TRUNK);
  switch (shape) {
    case 'canopy': {
      const rad = 2.6 + r * 1.2;
      for (let dy = -3; dy <= 2; dy++)
        for (let dx = -4; dx <= 4; dx++) if ((dx * dx) / (rad * rad) + (dy * dy) / ((rad * 0.75) ** 2) <= 1) leaf(world, x + dx, top + dy);
      break;
    }
    case 'pine':
      for (let i = 0; i < hgt - 2; i++) {
        const half = Math.floor((hgt - 2 - i) / 2.5);
        for (let dx = -half; dx <= half; dx++) leaf(world, x + dx, s - 2 - i);
      }
      leaf(world, x, top - 1);
      break;
    case 'spire':
      leaf(world, x, top - 1);
      leaf(world, x, top - 2);
      leaf(world, x - 1, top);
      leaf(world, x + 1, top);
      break;
    case 'wire':
      leaf(world, x - 1, top + 1);
      leaf(world, x + 1, top + 2);
      leaf(world, x, top - 1);
      break;
    case 'dead':
      if (world.get(x - 1, top + 2) === T.AIR) put(world, x - 1, top + 2, T.TRUNK);
      if (world.get(x + 1, top + 1) === T.AIR) put(world, x + 1, top + 1, T.TRUNK);
      break;
  }
}

function plants(world: World): void {
  const seed = world.seed ^ 0x9a7;
  for (let x = 1; x < world.w - 1; x++) {
    if (Math.abs(x - world.padX) <= PLANT_CLEAR) continue;
    const s = world.surface[x];
    if (world.get(x, s - 1) !== T.AIR || !solidAt(world, x, s)) continue;
    if (hash2(x, 5, seed) < BIOMES[world.biome[x] as BiomeId].plantChance) put(world, x, s - 1, T.PLANT);
  }
}

function underground(world: World, out: Structure[]): void {
  const seed = world.seed ^ 0xd00d;
  const padY = world.padY;
  // Cave growth: mushrooms on cave floors in seeded patches, glowing crystals on cave ceilings deeper down.
  for (let y = padY + 20; y < world.h - 4; y++) {
    for (let x = 2; x < world.w - 2; x++) {
      if (world.tiles[y * world.w + x] !== T.AIR) continue;
      if (solidAt(world, x, y + 1) && valueNoise(x / 40, y / 40, seed + 1) > 0.62 && hash2(x, y, seed) < 0.35) put(world, x, y, T.PLANT);
      else if (y > padY + 60 && solidAt(world, x, y - 1) && valueNoise(x / 35, y / 35, seed + 2) > 0.66 && hash2(x, y, seed + 3) < 0.25)
        put(world, x, y - 1, T.CRYSTAL);
    }
  }
  // Flooded tunnels and acid pools: fill cave basins in seeded wet patches (liquids settle when you get near).
  for (let y = padY + 18; y < world.h - 4; y++) {
    for (let x = 2; x < world.w - 2; x++) {
      if (world.tiles[y * world.w + x] !== T.AIR || !solidAt(world, x, y + 1)) continue;
      const deep = y > padY + 110;
      // Plasma and Core layers, and the caves under the Ash Dunes, pool lava instead of water.
      const hot = layerAt(y - padY) >= 2 || (world.biome[x] === B.ASH && y - padY > 24);
      const wet = valueNoise(x / 30, y / 30, seed + (hot ? 8 : deep ? 6 : 5));
      if (wet < 0.7) continue;
      // Plasma and Core layers pool magma instead of water: glowing, deadly, and a reason to bring blocks.
      const liquid = hot ? T.MAGMA : deep && wet > 0.78 ? T.ACID_POOL : T.WATER;
      // Fill this floor cell and up to two above while walls hold it on both sides.
      for (let k = 0; k < 3; k++) {
        const yy = y - k;
        if (world.get(x, yy) !== T.AIR) break;
        if (!solidAt(world, x - 1, yy) && world.get(x - 1, yy) === T.AIR && k > 0) break;
        put(world, x, yy, liquid);
      }
    }
  }
  // Sealed vaults: dig in to loot them.
  const vaults = Math.floor(world.w / 110);
  for (let i = 0; i < vaults; i++) {
    const x0 = 8 + Math.floor(hash2(i, 1, seed) * (world.w - 24));
    const y0 = padY + 40 + Math.floor(hash2(i, 2, seed) * (world.h - padY - 80));
    if (Math.abs(x0 - world.padX) < PAD_CLEAR) continue;
    out.push(vault(world, x0, y0, i));
  }
  // Lore shrines: a data terminal on a ruin plinth in a cave.
  const shrines = Math.floor(world.w / 180);
  for (let i = 0; i < shrines; i++) {
    const at = caveFloor(world, 10 + Math.floor(hash2(i, 7, seed) * (world.w - 20)), padY + 40 + Math.floor(hash2(i, 8, seed) * (world.h - padY - 70)), seed + i * 31);
    if (!at) continue;
    const [x, y] = at;
    for (let dx = -1; dx <= 1; dx++) put(world, x + dx, y + 1, T.RUIN);
    put(world, x, y, T.TERMINAL);
    out.push({ kind: 'shrine', x0: x - 1, y0: y - 1, x1: x + 1, y1: y + 1 });
  }
  // Drone wrecks: a crashed survey drone half-buried in a cave floor.
  const wrecks = Math.floor(world.w / 120);
  for (let i = 0; i < wrecks; i++) {
    const at = caveFloor(world, 10 + Math.floor(hash2(i, 9, seed) * (world.w - 20)), padY + 30 + Math.floor(hash2(i, 10, seed) * (world.h - padY - 60)), seed + i * 37);
    if (!at) continue;
    const [x, y] = at;
    for (let dx = -1; dx <= 1; dx++) put(world, x + dx, y, T.WRECK);
    put(world, x, y - 1, T.WRECK);
    out.push({ kind: 'wreck', x0: x - 1, y0: y - 1, x1: x + 1, y1: y });
  }
  // Crystal geodes.
  const geodes = Math.floor(world.w / 140);
  for (let i = 0; i < geodes; i++) {
    const gx = 10 + Math.floor(hash2(i, 4, seed) * (world.w - 20));
    const gy = padY + 70 + Math.floor(hash2(i, 5, seed) * (world.h - padY - 100));
    const rad = 3 + Math.floor(hash2(i, 6, seed) * 3);
    for (let y = gy - rad - 1; y <= gy + rad + 1; y++) {
      for (let x = gx - rad - 1; x <= gx + rad + 1; x++) {
        const d = Math.hypot(x - gx, y - gy);
        if (d <= rad - 1) put(world, x, y, T.AIR);
        else if (d <= rad + 0.5) put(world, x, y, T.CRYSTAL);
      }
    }
    out.push({ kind: 'geode', x0: gx - rad, y0: gy - rad, x1: gx + rad, y1: gy + rad });
  }
}

/** A cave floor cell (air with solid ground below and 3 open rows above) near (x, y), or null. */
function caveFloor(world: World, x: number, y: number, seed: number): [number, number] | null {
  for (let k = 0; k < 40; k++) {
    const cx = x + Math.floor((hash2(k, 1, seed) - 0.5) * 60);
    const cy = y + Math.floor((hash2(k, 2, seed) - 0.5) * 40);
    if (cx < 4 || cx >= world.w - 4 || Math.abs(cx - world.padX) < PAD_CLEAR) continue;
    // Scan down from the sample point for the first cave floor.
    for (let yy = Math.max(world.padY + 25, cy); yy < Math.min(world.h - 4, cy + 50); yy++) {
      if (world.get(cx, yy) !== T.AIR || !solidAt(world, cx, yy + 1)) continue;
      if (world.get(cx, yy - 1) !== T.AIR || world.get(cx, yy - 2) !== T.AIR) continue;
      if (world.get(cx - 1, yy) !== T.AIR || world.get(cx + 1, yy) !== T.AIR) continue;
      return [cx, yy];
    }
  }
  return null;
}

function vault(world: World, x0: number, y0: number, i: number): Structure {
  const seed = world.seed ^ 0x7a17;
  const wdt = 11;
  const hgt = 7;
  const x1 = x0 + wdt - 1;
  const y1 = y0 + hgt - 1;
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const edge = x === x0 || x === x1 || y === y0 || y === y1;
      if (edge) put(world, x, y, T.RUIN);
      else {
        put(world, x, y, T.AIR);
        putWall(world, x, y, W.PLATE);
      }
    }
  }
  put(world, x0 + 3, y1 - 1, T.CHEST);
  if (hash2(i, 3, seed) < 0.5) put(world, x1 - 3, y1 - 1, T.CHEST);
  put(world, x0 + 5, y0 + 2, T.TORCH);
  return { kind: 'vault', x0, y0, x1, y1 };
}

/** Soil a sapling can grow on. */
export const SOIL_TILES = new Set<number>([T.RUST, T.SOIL, T.SAND, T.ASH, T.FROST, T.TILLED]);

/** Seconds a planted sapling takes to grow. */
export function growTime(world: World, i: number): number {
  return 60 + Math.floor(hash2(i, 5, world.seed) * 60);
}

/** True if a tree fits above ground row s at column x (enough open sky for the tallest shape). */
export function treeFits(world: World, x: number, s: number): boolean {
  for (let y = s - 12; y < s - 1; y++) for (let dx = -2; dx <= 2; dx++) if (TILES[world.get(x + dx, y)].solid) return false;
  return true;
}

/** Advance every sapling by dt seconds; grown ones become trees (or retry later when blocked). Returns trees grown. */
export function stepSaplings(world: World, dt: number): number {
  let grown = 0;
  for (const [i, left] of [...world.saplings]) {
    const t = left - dt;
    if (t > 0) {
      world.saplings.set(i, t);
      continue;
    }
    const x = i % world.w;
    const y = Math.floor(i / world.w);
    if (world.get(x, y) !== T.SAPLING) {
      world.saplings.delete(i);
      continue;
    }
    if (!treeFits(world, x, y + 1)) {
      world.saplings.set(i, 20);
      continue;
    }
    world.set(x, y, T.AIR);
    tree(world, x, y + 1, BIOMES[world.biome[x] as BiomeId].tree, hash2(x, y, world.seed));
    grown++;
  }
  return grown;
}

/** Surface ponds (fishing spots): bowl-shaped water basins dug into the ground, a few per biome band. */
function ponds(world: World, used: Uint8Array, out: Structure[]): void {
  const seed = world.seed ^ 0x90d;
  let x = 30;
  let k = 0;
  while (x < world.w - 40) {
    x += 70 + Math.floor(hash2(k, 1, seed) * 90);
    k++;
    const hw = 4 + Math.floor(hash2(k, 2, seed) * 5);
    const depth = 3 + Math.floor(hash2(k, 3, seed) * 3);
    if (x + hw >= world.w - 4 || Math.abs(x - world.padX) < PAD_CLEAR + hw + 4) continue;
    // Ash Dunes have no water (lavaPools fills their basins instead).
    if (world.biome[x - hw - 2] === B.ASH || world.biome[x] === B.ASH || world.biome[x + hw + 2] === B.ASH) continue;
    if (basin(world, used, x, hw, depth, T.WATER)) {
      out.push({ kind: 'pond', x0: x - hw, y0: world.surface[x], x1: x + hw, y1: world.surface[x] + depth });
      if (world.biome[x] === B.FROST) freezePond(world, x - hw, x + hw, world.surface[x]);
    }
  }
}

/** Frozen Spires ponds freeze over: the top water row becomes pond ice (fish through it with the rod). */
export function freezePond(world: World, x0: number, x1: number, top: number): number {
  let n = 0;
  for (let c = x0; c <= x1; c++) {
    if (world.get(c, top) !== T.WATER) continue;
    world.set(c, top, T.ICE);
    n++;
  }
  return n;
}

/** Dig a bowl at column x (half width hw) and fill it with liquid; false if the spot is taken. */
function basin(world: World, used: Uint8Array, x: number, hw: number, depth: number, liquid: number): boolean {
  for (let c = x - hw - 2; c <= x + hw + 2; c++) if (used[c]) return false;
  const top = world.surface[x];
  flatten(world, x - hw - 1, x + hw + 1, top, 6);
  for (let dx = -hw; dx <= hw; dx++) {
    const d = Math.max(1, Math.round(depth * (1 - (dx / (hw + 0.5)) ** 2)));
    for (let y = top; y < top + d; y++) put(world, x + dx, y, liquid);
    // Solid lining so the basin holds its liquid: basalt under lava, the biome's crust under water.
    const lining = liquid === T.MAGMA ? T.BASALT : BIOMES[world.biome[x + dx] as BiomeId].crust;
    put(world, x + dx, top + d, lining);
    if (Math.abs(dx) === hw) put(world, x + dx + Math.sign(dx), top, lining);
  }
  for (let c = x - hw - 2; c <= x + hw + 2; c++) used[c] = 1;
  return true;
}

/** Ash Dunes lava pools: two shallow glowing basins per Ash band, well inside the band and away from the pad. */
function lavaPools(world: World, used: Uint8Array, out: Structure[]): void {
  const seed = world.seed ^ 0x1a7a;
  let start = 0;
  for (let x = 1; x <= world.w; x++) {
    if (x < world.w && world.biome[x] === world.biome[start]) continue;
    if (world.biome[start] === B.ASH) {
      for (let i = 0; i < 2; i++) {
        const hw = 4 + Math.floor(hash2(start, i + 4, seed) * 3);
        const depth = 2 + Math.floor(hash2(start, i + 7, seed) * 2);
        const want = start + Math.floor(((i + 1) / 3) * (x - start));
        const cx = [0, 10, -10, 20, -20, 30, -30].map((o) => want + o).find(
          (c) => c - hw - 4 > start && c + hw + 4 < x && c > 8 && c < world.w - 8 && Math.abs(c - world.padX) > PAD_CLEAR + hw + 4 && !used.subarray(c - hw - 2, c + hw + 3).some((u) => u),
        );
        if (cx === undefined) continue;
        if (basin(world, used, cx, hw, depth, T.MAGMA)) out.push({ kind: 'lava', x0: cx - hw, y0: world.surface[cx], x1: cx + hw, y1: world.surface[cx] + depth });
      }
    }
    start = x;
  }
}

/** Lavafall geometry: crag columns x0..x0+4, the falling column, then a 3-wide catch pool. */
export const LAVAFALL = { crag: 5, pool: 3, minH: 6, maxH: 8 } as const;

/** The air column a lavafall pours down (right of the crag face). */
export function lavafallColumn(s: Structure): number {
  return s.x0 + LAVAFALL.crag;
}

/**
 * Where the lava pours this frame: from the crag top down to the first non-air cell (the catch pool,
 * or a block the player put in the way). Pure, so the hazard and the render agree.
 */
export function lavafallSpan(world: World, s: Structure): { x: number; y0: number; y1: number } {
  const x = lavafallColumn(s);
  let y = s.y0;
  while (y < s.y1 && world.get(x, y) === T.AIR) y++;
  return { x, y0: s.y0, y1: y };
}

/** True when a box (centre x, feet y, half width hw, height h) touches a falling sheet of lava. */
export function inLavafall(world: World, x: number, y: number, hw: number, h: number): boolean {
  for (const s of world.structures) {
    if (s.kind !== 'lavafall') continue;
    const f = lavafallSpan(world, s);
    if (x + hw <= f.x + 0.15 || x - hw >= f.x + 0.8) continue;
    if (y <= f.y0 || y - h >= f.y1) continue;
    return true;
  }
  return false;
}

/**
 * Ash Dunes lavafalls: a basalt crag with a lava spring on top whose overflow pours down its face
 * into a small catch pool. The falling sheet is drawn and burns (no flowing cells), so the spring and
 * pool are sealed and stable. One per Ash band, midway between the two lava pools.
 */
function lavafalls(world: World, used: Uint8Array, out: Structure[]): void {
  const seed = world.seed ^ 0x1af1;
  let start = 0;
  for (let x = 1; x <= world.w; x++) {
    if (x < world.w && world.biome[x] === world.biome[start]) continue;
    if (world.biome[start] === B.ASH && x - start > 30) {
      const want = start + Math.floor((x - start) / 2);
      // x0 is the crag's left column; the footprint (plus a margin) must be free and inside the band.
      const span = LAVAFALL.crag + 1 + LAVAFALL.pool + 1;
      const offs = Array.from({ length: 40 }, (_, i) => (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 6);
      const x0 = offs.map((o) => want + o - 5).find(
        (c) => c - 3 > start && c + span + 3 < x && c > 8 && c + span < world.w - 8 && Math.abs(c + 5 - world.padX) > PAD_CLEAR + 10 && !used.subarray(c - 3, c + span + 3).some((u) => u),
      );
      if (x0 !== undefined) out.push(lavafall(world, used, x0, hash2(start, 11, seed)));
    }
    start = x;
  }
}

function lavafall(world: World, used: Uint8Array, x0: number, r: number): Structure {
  const H = LAVAFALL.minH + Math.floor(r * (LAVAFALL.maxH - LAVAFALL.minH + 1));
  const col = x0 + LAVAFALL.crag;
  const right = col + LAVAFALL.pool + 1;
  let g = world.h;
  for (let c = x0 - 1; c <= right; c++) g = Math.min(g, world.surface[c]);
  flatten(world, x0 - 1, right, g, H + 4);
  // Crag: a sloped shoulder on the left, a sheer face on the right.
  const heights = [H - 3, H, H, H, H];
  const top = g - H;
  for (let i = 0; i < LAVAFALL.crag; i++) {
    for (let y = g - heights[i]; y < g; y++) {
      put(world, x0 + i, y, T.BASALT);
      // Below the (new) surface everything carries a natural back wall.
      putWall(world, x0 + i, y, W.CAVE_ROCK);
    }
    world.surface[x0 + i] = g - heights[i];
  }
  // Spring on the crag top, held by a basalt rim (left) and the lip (right, the face column).
  put(world, x0 + 2, top, T.MAGMA);
  put(world, x0 + 3, top, T.MAGMA);
  // Catch pool at the foot, basalt lined.
  for (let i = 0; i < LAVAFALL.pool; i++) {
    put(world, col + i, g, T.MAGMA);
    put(world, col + i, g + 1, T.BASALT);
  }
  put(world, right, g, T.BASALT);
  for (let c = x0 - 3; c <= right + 3; c++) used[c] = 1;
  return { kind: 'lavafall', x0, y0: top, x1: right, y1: g };
}

/** Cinder cone geometry: half width (radius) and apex height ranges in tiles. */
export const CONE = { minR: 4, maxR: 5, minH: 4, maxH: 6 } as const;

/** The crater cell of a cinder cone: the magma held between the two rim cells at the apex. */
export function coneCrater(s: Structure): { x: number; y: number } {
  return { x: (s.x0 + s.x1) >> 1, y: s.y0 };
}

/**
 * Ash Dunes cinder cones: small basalt volcano mounds with a glowing magma crater that smokes.
 * Up to two per Ash band, out near the band ends (lava pools sit at 1/3 and 2/3, the lavafall midway).
 */
function cinderCones(world: World, used: Uint8Array, out: Structure[]): void {
  const seed = world.seed ^ 0xc1de;
  let start = 0;
  for (let x = 1; x <= world.w; x++) {
    if (x < world.w && world.biome[x] === world.biome[start]) continue;
    if (world.biome[start] === B.ASH && x - start > 40) {
      for (const [i, f] of [[0, 1 / 6], [1, 5 / 6]] as const) {
        const r = CONE.minR + Math.floor(hash2(start, i + 1, seed) * (CONE.maxR - CONE.minR + 1));
        const want = start + Math.floor(f * (x - start));
        const cx = [0, 6, -6, 12, -12, 18, -18].map((o) => want + o).find(
          (c) => c - r - 3 > start && c + r + 3 < x && c > 10 && c < world.w - 10 && Math.abs(c - world.padX) > PAD_CLEAR + r + 6 && !used.subarray(c - r - 2, c + r + 3).some((u) => u),
        );
        if (cx !== undefined) out.push(cone(world, used, cx, r, hash2(start, i + 5, seed)));
      }
    }
    start = x;
  }
}

function cone(world: World, used: Uint8Array, cx: number, r: number, k: number): Structure {
  const H = CONE.minH + Math.floor(k * (CONE.maxH - CONE.minH + 1));
  let g = world.h;
  for (let c = cx - r - 1; c <= cx + r + 1; c++) g = Math.min(g, world.surface[c]);
  flatten(world, cx - r - 1, cx + r + 1, g, H + 4);
  for (let dx = -r; dx <= r; dx++) {
    const a = Math.abs(dx);
    // Crater rims at +-1 reach the apex; the centre is one lower and holds the magma; flanks slope.
    const h = a === 1 ? H : a === 0 ? H - 1 : Math.max(1, Math.min(H - 1, Math.round((H * (r + 1 - a)) / r)));
    for (let y = g - h; y < g; y++) {
      put(world, cx + dx, y, T.BASALT);
      putWall(world, cx + dx, y, W.CAVE_ROCK);
    }
    world.surface[cx + dx] = g - h;
  }
  put(world, cx, g - H, T.MAGMA);
  world.surface[cx] = g - H;
  for (let c = cx - r - 2; c <= cx + r + 2; c++) used[c] = 1;
  return { kind: 'cone', x0: cx - r, y0: g - H, x1: cx + r, y1: g };
}

/** Floating sky islands: one or two per biome band, each with soil, a tree and a rich chest. */
function islands(world: World, out: Structure[]): void {
  const seed = world.seed ^ 0x15a;
  let start = 0;
  let band = 0;
  for (let x = 1; x <= world.w; x++) {
    if (x < world.w && world.biome[x] === world.biome[start]) continue;
    const mid = Math.floor((start + x) / 2);
    const count = x - start > 220 ? 2 : 1;
    for (let i = 0; i < count; i++) {
      const want = start + Math.floor(((i + 1) / (count + 1)) * (x - start)) + Math.floor((hash2(band, i, seed) - 0.5) * 30);
      // Never hang over a tower, ruin or ship (their roofs and chests must stay reachable): slide to a gap.
      const tall = out.filter((st) => st.kind === 'tower' || st.kind === 'ruin' || st.kind === 'ship');
      const free = (c: number): boolean => !tall.some((st) => st.x1 >= c - 15 && st.x0 <= c + 15);
      const cx = [0, 12, -12, 24, -24, 36, -36, 48, -48].map((o) => want + o).find(free);
      if (cx === undefined || Math.abs(cx - world.padX) < PAD_CLEAR + 20 || cx < 20 || cx > world.w - 20) continue;
      let ground = world.h;
      for (let c = cx - 14; c <= cx + 14; c++) ground = Math.min(ground, world.surface[Math.max(0, Math.min(world.w - 1, c))]);
      const top = Math.max(5, ground - 14 - Math.floor(hash2(band, i + 9, seed) * 8));
      if (top > ground - 10) continue;
      out.push(island(world, cx, top, band * 7 + i));
    }
    void mid;
    start = x;
    band++;
  }
}

function island(world: World, cx: number, top: number, k: number): Structure {
  const seed = world.seed ^ 0x15b;
  const hw = 7 + Math.floor(hash2(k, 1, seed) * 6);
  const thick = 4 + Math.floor(hash2(k, 2, seed) * 3);
  const crust = BIOMES[world.biome[cx] as BiomeId].crust;
  for (let dx = -hw; dx <= hw; dx++) {
    // Flat top, tapered rocky underside.
    const d = Math.max(1, Math.round(thick * Math.sqrt(1 - (dx / (hw + 0.5)) ** 2)) + (hash2(dx, k, seed) < 0.3 ? 1 : 0));
    for (let y = top; y < top + d; y++) put(world, cx + dx, y, y === top || y === top + 1 ? crust : hash2(cx + dx, y, seed) < 0.12 ? T.CRYSTAL : T.METAL);
  }
  // A tree and plants on top, a chest with sky loot.
  tree(world, cx - Math.floor(hw / 2), top, BIOMES[world.biome[cx] as BiomeId].tree, hash2(k, 3, seed));
  for (let dx = -hw + 1; dx < hw; dx++) if (world.get(cx + dx, top - 1) === T.AIR && hash2(dx, k, seed + 1) < 0.35) put(world, cx + dx, top - 1, T.PLANT);
  const chestX = cx + Math.floor(hw / 2);
  put(world, chestX, top - 1, T.CHEST);
  world.chests.set((top - 1) * world.w + chestX, {
    crystal: 4 + Math.floor(hash2(k, 4, seed) * 5),
    copper_wire: 3 + Math.floor(hash2(k, 5, seed) * 4),
    seed: 2,
    glowfish: hash2(k, 6, seed) < 0.5 ? 1 : 0,
  });
  return { kind: 'island', x0: cx - hw, y0: top - 1, x1: cx + hw, y1: top + thick };
}
