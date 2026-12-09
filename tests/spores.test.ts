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
