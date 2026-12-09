import { describe, expect, it } from 'vitest';
import { HAZE, inHaze, ripeCap } from '../src/sim/spores';
import { BREATH, breathLabel } from '../src/sim/breath';
import { FIXED_DT, Game, NO_CONTROLS } from '../src/sim/game';
import { defaultSave } from '../src/sim/save';
import { generateWorld } from '../src/sim/world';
import { T } from '../src/sim/tiles';
import { hazeAlpha } from '../src/render/hazefx';

const run = (g: Game, secs: number): void => {
  for (let i = 0; i < Math.round(secs / FIXED_DT); i++) {
    g.enemies = [];
    g.step(FIXED_DT, NO_CONTROLS);
  }
};

/** A closed chamber 40 below the pad with one spore cap (ripe or not) in its floor; the body stands on it. */
const chamber = (g: Game, ripe: boolean): { x: number; y: number } => {
  const y = g.world.padY + 40;
  let x = g.world.padX + 60;
  while (ripeCap(x, y, g.world.seed) !== ripe) x++;
  for (let yy = y - 8; yy <= y; yy++)
    for (let xx = x - 4; xx <= x + 4; xx++) g.world.set(xx, yy, Math.abs(xx - x) === 4 || yy === y || yy === y - 8 ? T.METAL : T.AIR);
  g.world.set(x, y, T.SPORE);
  g.body.x = x + 0.5;
  g.body.y = y;
  g.body.vx = g.body.vy = 0;
  return { x, y };
};

describe('spore haze', () => {
  it('about half the gardens of a world are ripe, deterministically', () => {
    const w = generateWorld(7);
    let caps = 0;
    let ripe = 0;
    for (let y = 0; y < w.h; y++)
      for (let x = 0; x < w.w; x++)
        if (w.get(x, y) === T.SPORE) {
          caps++;
          if (ripeCap(x, y, w.seed)) ripe++;
        }
    expect(ripe / caps).toBeGreaterThan(0.2);
    expect(ripe / caps).toBeLessThan(0.8);
  });
  it('hangs only in the open rows just above a ripe cap', () => {
    const g = new Game(defaultSave());
    const { x, y } = chamber(g, true);
    expect(inHaze(g.world, x + 0.5, y - 0.5)).toBe(true);
    expect(inHaze(g.world, x + 0.5, y - HAZE.rise + 0.2)).toBe(true);
    expect(inHaze(g.world, x + 0.5, y - HAZE.rise - 1.2)).toBe(false);
    expect(inHaze(g.world, x + 1.5, y - 0.5)).toBe(false);
    // A block between the helmet and the cap shuts the mist out.
    g.world.set(x, y - 1, T.METAL);
    expect(inHaze(g.world, x + 0.5, y - 1.5)).toBe(false);
    const h = new Game(defaultSave());
    const c = chamber(h, false);
    expect(inHaze(h.world, c.x + 0.5, c.y - 0.5)).toBe(false);
  });
  it('a helmet in the haze holds its breath, then the scrubbers draw battery; an unripe garden is free', () => {
    const g = new Game(defaultSave());
    chamber(g, true);
    run(g, 1);
    expect(g.inHaze).toBe(true);
    expect(g.scrubbersOn).toBe(false);
    run(g, BREATH.hold);
    expect(g.scrubbersOn).toBe(true);
    const b0 = g.battery;
    run(g, 2);
    const hazeCost = b0 - g.battery;
    const clean = new Game(defaultSave());
    chamber(clean, false);
    run(clean, 1 + BREATH.hold);
    expect(clean.inHaze).toBe(false);
    expect(clean.scrubbersOn).toBe(false);
    const c0 = clean.battery;
    run(clean, 2);
    expect(hazeCost - (c0 - clean.battery)).toBeCloseTo(BREATH.drain * 2 * g.gear.drainMul, 1);
  });
  it('the chip names the spores, and the mist thins with height', () => {
    expect(breathLabel(0, 1, true)).toMatch(/^SPORES/);
    expect(breathLabel(BREATH.hold, 1, true)).toMatch(/^SPORES.*BAT -/);
    expect(breathLabel(0, 1)).toMatch(/^HOLDING BREATH/);
    expect(hazeAlpha(0)).toBeGreaterThan(hazeAlpha(1));
    expect(hazeAlpha(HAZE.rise)).toBe(0);
  });
});
