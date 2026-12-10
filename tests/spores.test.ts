import { describe, expect, it } from 'vitest';
import { BOUNCE_HI, BOUNCE_LO, BOUNCE_MIN, bounceSpeed, sporeUnder } from '../src/sim/spores';
import { generateWorld } from '../src/sim/world';
import { T, TILES } from '../src/sim/tiles';
import { layerAt } from '../src/sim/layers';

describe('spore caps', () => {
  it('bounce speed is zero for gentle steps and clamped for hard landings', () => {
    expect(bounceSpeed(BOUNCE_MIN - 0.1)).toBe(0);
    expect(bounceSpeed(BOUNCE_MIN)).toBe(BOUNCE_LO);
    expect(bounceSpeed(100)).toBe(BOUNCE_HI);
  });
  it('is a solid glowing block that drops biomass', () => {
    expect(TILES[T.SPORE].solid).toBe(true);
    expect(TILES[T.SPORE].glow).toBe(true);
    expect(TILES[T.SPORE].drop).toBe('biomass');
  });
  it('worlds grow gardens only on cave floors in the first two layers, deterministically', () => {
    const w = generateWorld(7);
    let n = 0;
    for (let y = 0; y < w.h; y++)
      for (let x = 0; x < w.w; x++)
        if (w.get(x, y) === T.SPORE) {
          n++;
          expect(layerAt(y - w.padY)).toBeLessThanOrEqual(1);
          expect(y - w.surface[x]).toBeGreaterThanOrEqual(24);
        }
    expect(n).toBeGreaterThan(20);
    const again = generateWorld(7);
    let m = 0;
    for (let i = 0; i < again.tiles.length; i++) if (again.tiles[i] === T.SPORE) m++;
    expect(m).toBe(n);
  });
  it('sporeUnder sees a cap under either foot', () => {
    const w = generateWorld(7);
    let found: [number, number] | null = null;
    for (let y = 0; y < w.h && !found; y++) for (let x = 0; x < w.w; x++) if (w.get(x, y) === T.SPORE) { found = [x, y]; break; }
    const [x, y] = found!;
    expect(sporeUnder(w, x + 0.5, y, 0.3)).toBe(true);
    expect(sporeUnder(w, x + 0.5, y - 3, 0.3)).toBe(false);
  });
});

import { FIXED_DT, Game, NO_CONTROLS } from '../src/sim/game';
import { defaultSave } from '../src/sim/save';

describe('spore bounce in play', () => {
  const run = (g: Game, s: number, down = false): void => {
    for (let i = 0; i < Math.round(s / FIXED_DT); i++) g.step(FIXED_DT, { ...NO_CONTROLS, down });
  };
  function field(g: Game): { x: number; y: number } {
    const w = g.world;
    const x = w.padX + 80;
    const y = w.surface[x];
    for (let xx = x - 10; xx <= x + 10; xx++) {
      for (let yy = y - 30; yy < y; yy++) w.set(xx, yy, T.AIR);
      w.set(xx, y, T.RUST);
    }
    w.set(x, y, T.SPORE);
    g.enemies = [];
    g.hp = g.derived.maxHp;
    return { x, y };
  }
  it('a fall onto a cap rebounds without damage', () => {
    const g = new Game(defaultSave());
    const { x, y } = field(g);
    g.body.x = x + 0.5;
    g.body.y = y - 12;
    g.body.vx = g.body.vy = 0;
    const hp = g.hp;
    let sawUp = false;
    for (let i = 0; i < 240; i++) {
      g.step(FIXED_DT, NO_CONTROLS);
      if (g.body.vy < -15) sawUp = true;
    }
    expect(sawUp).toBe(true);
    expect(g.hp).toBe(hp);
  });
  it('holding down stands still on the cap', () => {
    const g = new Game(defaultSave());
    const { x, y } = field(g);
    g.body.x = x + 0.5;
    g.body.y = y - 8;
    g.body.vx = g.body.vy = 0;
    run(g, 2, true);
    expect(g.body.onGround).toBe(true);
  });
});

describe('spore cap glow', () => {
  it('an open cap lights its garden in the dark, dimmer than a torch; a buried cap stays dark', async () => {
    const { SPORE_GLOW, TORCH_LEVEL, computeLight, levelAt, sporeGlow } = await import('../src/render/lightmap');
    const W = 20;
    const H = 12;
    const tiles = new Array(W * H).fill(T.RUST);
    // A dark cave pocket (rows 4-7) with two caps on its floor; one cap buried under rock.
    for (let y = 4; y < 8; y++) for (let x = 2; x < 12; x++) tiles[y * W + x] = T.AIR;
    tiles[8 * W + 6] = T.SPORE;
    tiles[10 * W + 16] = T.SPORE;
    const world = { w: W, h: H, surface: new Array(W).fill(0), get: (x: number, y: number) => (x < 0 || y < 0 || x >= W || y >= H ? T.RUST : tiles[y * W + x]) };
    expect(sporeGlow(world, 6, 8)).toBe(SPORE_GLOW);
    expect(sporeGlow(world, 16, 10)).toBe(0);
    expect(SPORE_GLOW).toBeLessThan(TORCH_LEVEL);
    const g = computeLight(world, 0, 0, W, H, [{ x: 6, y: 8, level: sporeGlow(world, 6, 8) }], 0);
    expect(levelAt(g, 6, 7)).toBeGreaterThan(0);
    expect(levelAt(g, 6, 5)).toBeGreaterThan(0);
    expect(levelAt(g, 11, 4)).toBe(0);
  });
});

describe('spore cap look', () => {
  it('draws a lit crown over a dark rim and striped gills, inside the tile', async () => {
    const { gillMarks, tileTexture, TS } = await import('../src/render/sprites');
    for (let v = 0; v < 4; v++) {
      const m = gillMarks(v);
      expect(m.every(([x, y]) => x >= 0 && y >= 0 && x < TS && y < TS)).toBe(true);
      expect(m.filter(([, y, c]) => y === 0 && c === 'hi').length).toBeGreaterThanOrEqual(8);
      expect(m.filter(([, y, c]) => y === 6 && c === 'lo').length).toBe(TS);
      // Gills: several dark vertical stripes in the stem.
      expect(m.filter(([, y, c]) => y === 10 && c === 'lo').length).toBeGreaterThanOrEqual(4);
    }
    const px = tileTexture(T.SPORE, 0);
    expect(px[0 * TS + 7]).not.toBe(px[6 * TS + 7]);
  });

  it('reads as a mushroom: pale spots on the crown, gills that fan in toward the stem', async () => {
    const { gillMarks } = await import('../src/render/sprites');
    for (let v = 0; v < 4; v++) {
      const m = gillMarks(v);
      const spots = m.filter(([, , c]) => c === 'spot');
      expect(spots.length).toBeGreaterThanOrEqual(8);
      expect(spots.every(([, y]) => y >= 2 && y < 6)).toBe(true);
      const xs = (y: number): number[] => m.filter(([, yy, c]) => yy === y && c === 'lo').map(([x]) => x);
      const spread = (y: number): number => Math.max(...xs(y)) - Math.min(...xs(y));
      expect(spread(14)).toBeLessThan(spread(8) - 4);
    }
  });
});
