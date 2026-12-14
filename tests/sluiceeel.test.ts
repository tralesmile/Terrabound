import { describe, it, expect } from 'vitest';
import { EEL, eelHarmless, eelSpot, eelWater, waterNear } from '../src/sim/sluiceeel';
import { ENEMIES, makeEnemy, spawnableKinds, stepEnemy, type Enemy } from '../src/sim/enemies';
import { eliteEligible } from '../src/sim/elite';
import { isOpen } from '../src/sim/opening';
import { generateWorld, type World } from '../src/sim/world';
import { Game } from '../src/sim/game';
import { defaultSave } from '../src/sim/save';
import { T } from '../src/sim/tiles';

/** A flooded room: rock shell, water inside, at a fixed place under the pad. */
function room(): { w: World; x: number; y: number } {
  const w = generateWorld(42);
  const x = w.padX + 150;
  const y = w.padY + 60;
  for (let ty = y - 7; ty <= y + 2; ty++)
    for (let tx = x - 10; tx <= x + 10; tx++) w.set(tx, ty, ty > y - 1 || ty < y - 6 || Math.abs(tx - x) > 9 ? T.BEDROCK : T.WATER);
  return { w, x, y };
}

const eel = (x: number, y: number): Enemy => makeEnemy(1, 'eel', x, y);
const run = (w: World, e: Enemy, s: number, px: number, py: number) => {
  for (let t = 0; t < s; t += 1 / 60) stepEnemy(w, e, 1 / 60, px, py);
};

describe('sluice eel', () => {
  it('spawns only beside a flooded hall', () => {
    expect(spawnableKinds(60, 0)).not.toContain('eel');
    expect(spawnableKinds(60, 0, false, false, false, true)).toContain('eel');
    expect(spawnableKinds(2, 0, true, false, false, true)).not.toContain('eel');
    expect(eliteEligible('eel', ['eel'])).toBe(false);
  });

  it('finds water in a drowned hall, away from the player', () => {
    const w = generateWorld(42);
    const s = w.structures.find((st) => st.kind === 'drowned')!;
    const px = s.x0 + 2.5;
    const py = s.y0 + 5;
    expect(waterNear(w, px, py)).toBe(true);
    const spot = eelSpot(w, px, py, () => 0.5)!;
    expect(eelWater(w, spot.x, spot.y)).toBe(true);
    expect(Math.hypot(spot.x + 0.5 - px, spot.y + 0.5 - py)).toBeGreaterThanOrEqual(EEL.clear);
    expect(waterNear(w, px + 200, py)).toBe(false);
  });

  it('coils before it darts, and darts at the marked spot, not where you moved to', () => {
    const { w, x, y } = room();
    const e = eel(x - 4, y - 2);
    stepEnemy(w, e, 1 / 60, x, y - 1);
    expect(e.marked).toBe(true);
    const from = e.x;
    run(w, e, EEL.windup - 0.1, x, y - 1);
    expect(e.x).toBe(from);
    expect(e.leaping).toBeFalsy();
    // The player leaves upward during the coil: the line does not follow.
    run(w, e, 0.15, x, y - 5);
    expect(e.leaping).toBe(true);
    expect(e.vx).toBeGreaterThan(EEL.dart * 0.9);
    expect(Math.abs(e.vy)).toBeLessThan(2);
  });

  it('never leaves the water on a dart', () => {
    const { w, x, y } = room();
    const e = eel(x + 7, y - 2);
    for (let i = 0; i < 600; i++) {
      stepEnemy(w, e, 1 / 60, x + 30, y - 2);
      stepEnemy(w, e, 1 / 60, x + 9.5, y - 1);
      expect(eelWater(w, e.x, e.y - ENEMIES.eel.h / 2)).toBe(true);
    }
  });

  it('is beached, harmless and open once drained, and swims again when the water returns', () => {
    const { w, x, y } = room();
    const e = eel(x - 4, y - 2);
    for (let ty = y - 6; ty < y; ty++) for (let tx = x - 9; tx <= x + 9; tx++) w.set(tx, ty, T.AIR);
    run(w, e, 1, x, y);
    expect(e.dry).toBe(true);
    expect(eelHarmless(e)).toBe(true);
    expect(isOpen(e)).toBe(true);
    expect(e.y).toBeCloseTo(y, 1);
    // Still harmless long after the daze.
    run(w, e, EEL.flop + 2, x, y);
    expect(eelHarmless(e)).toBe(true);
    for (let tx = x - 9; tx <= x + 9; tx++) for (let ty = y - 3; ty < y; ty++) w.set(tx, ty, T.WATER);
    run(w, e, 0.1, x, y);
    expect(eelHarmless(e)).toBe(false);
  });

  it('breeds in a flooded hall through the normal spawner, one at a time', () => {
    const g = new Game(defaultSave());
    const s = g.world.structures.find((st) => st.kind === 'drowned')!;
    g.body.x = s.x0 + 2.5;
    g.body.y = s.y0 + 5;
    let found: Enemy | null = null;
    for (let i = 0; i < 200 && !found; i++) {
      g.enemies = [];
      const e = g.trySpawn();
      if (e?.kind === 'eel') found = e;
    }
    expect(found).not.toBeNull();
    expect(eelWater(g.world, found!.x, found!.y - ENEMIES.eel.h / 2)).toBe(true);
    for (let i = 0; i < 80; i++) g.trySpawn();
    expect(g.enemies.filter((o) => o.kind === 'eel')).toHaveLength(1);
  });
});
