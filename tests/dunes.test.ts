import { describe, expect, it } from 'vitest';
import { DUNE, duneArea, duneSites, duneVault, inSea } from '../src/sim/dunes';
import { generateWorld } from '../src/sim/world';
import { T } from '../src/sim/tiles';
import { GATE_ROWS, LAYERS } from '../src/sim/layers';
import { disturb, type FallWarn } from '../src/sim/falling';

const world = generateWorld(7);

describe('dune sea', () => {
  it('places at least two seas, away from the pad and clear of the circuit gate', () => {
    const sites = duneSites(world);
    expect(sites.length).toBeGreaterThanOrEqual(2);
    const gate = world.padY + LAYERS[1].top;
    for (const s of sites) {
      expect(Math.abs(s.cx - world.padX)).toBeGreaterThanOrEqual(DUNE.padClear);
      const clear = s.cy + s.ry + 2 < gate || s.cy - s.ry - 2 > gate + GATE_ROWS - 1;
      expect(clear).toBe(true);
    }
    for (let x = 1; x < world.w - 1; x++) expect(world.get(x, gate)).toBe(T.GATE);
  });
  it('fills each sea mostly with loose sand, deterministically', () => {
    for (const s of duneSites(world)) {
      let sand = 0;
      let all = 0;
      for (let y = s.cy - s.ry; y <= s.cy + s.ry; y++)
        for (let x = s.cx - s.rx; x <= s.cx + s.rx; x++) {
          if (!inSea(s, x, y, world.seed)) continue;
          all++;
          if (world.get(x, y) === T.SAND) sand++;
        }
      expect(sand / all).toBeGreaterThan(0.5);
    }
    const again = generateWorld(7);
    expect(Array.from(again.tiles)).toEqual(Array.from(world.tiles));
  });
  it('buries a lit vault with two chests in the heart of each sea, sand on its roof', () => {
    for (const s of duneSites(world)) {
      const v = duneVault(s);
      expect(world.get(v.x0, v.y0)).toBe(T.RUIN);
      expect(world.get(v.x1, v.y1)).toBe(T.RUIN);
      expect(world.get(v.x0 + 2, v.y1 - 1)).toBe(T.CHEST);
      expect(world.get(v.x1 - 2, v.y1 - 1)).toBe(T.CHEST);
      expect(world.get(s.cx, v.y0 + 1)).toBe(T.TORCH);
      let roofSand = 0;
      for (let x = v.x0 + 1; x < v.x1; x++) if (world.get(x, v.y0 - 1) === T.SAND) roofSand++;
      expect(roofSand).toBe(v.x1 - v.x0 - 1);
      expect(world.structures.some((st) => st.kind === 'vault' && st.x0 === v.x0 && st.y0 === v.y0)).toBe(true);
    }
  });
  it('digging through the vault roof sets the sand above it falling', () => {
    const w = generateWorld(7);
    const s = duneSites(w)[0];
    const v = duneVault(s);
    let x = v.x0 + 1;
    while (w.get(x, v.y0 - 1) !== T.SAND && x < v.x1) x++;
    w.set(x, v.y0, T.AIR);
    const warns: FallWarn[] = [];
    expect(disturb(w, x, v.y0, warns)).toBe(true);
    expect(warns.length).toBeGreaterThan(0);
  });
  it('sand never hangs over open air at worldgen (the sea has a floor)', () => {
    for (const s of duneSites(world))
      for (let x = s.cx - s.rx - 6; x <= s.cx + s.rx + 6; x++)
        for (let y = s.cy; y <= s.cy + s.ry + 3; y++) if (world.get(x, y) === T.SAND) expect(world.get(x, y + 1)).not.toBe(T.AIR);
  });
  it('the area mood has hysteresis at the edge', () => {
    const s = duneSites(world)[0];
    expect(duneArea(world, s.cx, s.cy, false)).toBe(true);
    const edge = s.cx + s.rx + 3;
    expect(duneArea(world, edge, s.cy, false)).toBe(false);
    expect(duneArea(world, edge, s.cy, true)).toBe(true);
    expect(duneArea(world, s.cx + s.rx + 20, s.cy, true)).toBe(false);
  });
});
