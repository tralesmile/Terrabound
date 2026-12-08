import { describe, expect, it } from 'vitest';
import { HAIL, LAYER_LINES, LOW_LINES, hailCard } from '../src/sim/hail';
import { LAYERS } from '../src/sim/layers';
import { FIXED_DT, Game, NO_CONTROLS, type GameEvent } from '../src/sim/game';
import { defaultSave } from '../src/sim/save';
import { T } from '../src/sim/tiles';

/** A game with the player standing in a small room `depth` tiles below the pad. */
function deep(depth: number, deepest = 999) {
  const s = defaultSave();
  s.stats.deepest = deepest;
  const g = new Game(s);
  const x = g.world.padX + 150;
  const y = g.world.padY + depth;
  for (let i = -3; i <= 3; i++) {
    for (let yy = y - 4; yy < y; yy++) g.world.set(x + i, yy, T.AIR);
    g.world.set(x + i, y, T.BEDROCK);
  }
  g.body.x = x + 0.5;
  g.body.y = y;
  (g as unknown as { spawnCd: number }).spawnCd = 99;
  return g;
}

const hails = (g: Game, steps = 5): Extract<GameEvent, { t: 'hail' }>[] => {
  const out: Extract<GameEvent, { t: 'hail' }>[] = [];
  for (let i = 0; i < steps; i++) {
    g.step(FIXED_DT, NO_CONTROLS);
    for (const e of g.drainEvents()) if (e.t === 'hail') out.push(e);
  }
  return out;
};

describe('the Hollow radios when you push your luck', () => {
  it('speaks once when the battery runs low far down, and not again that dive', () => {
    const g = deep(30);
    expect(hails(g)).toHaveLength(0);
    g.battery = g.derived.maxBattery * 0.2;
    expect(hails(g)).toEqual([{ t: 'hail', why: 'low', layer: 0 }]);
    g.battery = g.derived.maxBattery * 0.1;
    expect(hails(g)).toHaveLength(0);
  });

  it('stays quiet near the surface', () => {
    const g = deep(HAIL.depth - 8);
    g.battery = 1;
    expect(hails(g)).toHaveLength(0);
  });

  it('notices the first time you reach a new layer', () => {
    const g = deep(LAYERS[1].top + 8, 40);
    expect(hails(g)).toEqual([{ t: 'hail', why: 'layer', layer: 1 }]);
  });

  it('has a short line for every layer, and softens as its subsystems fall', () => {
    expect(LAYER_LINES).toHaveLength(LAYERS.length - 1);
    for (const pair of [...LAYER_LINES, ...LOW_LINES]) {
      for (const line of pair) expect(line.length, line).toBeLessThanOrEqual(50);
    }
    const early = hailCard('layer', 2, 0, 0);
    const late = hailCard('layer', 2, HAIL.unsure, 0);
    expect(early.lines[1]).toContain(LAYER_LINES[1][0]);
    expect(late.lines[1]).toContain(LAYER_LINES[1][1]);
    expect(hailCard('low', 0, 0, 0).lines[1]).not.toBe(hailCard('low', 0, 0, 1).lines[1]);
  });
});
