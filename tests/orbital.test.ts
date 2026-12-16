import { describe, it, expect } from 'vitest';
import { ORBITAL, chestsOf, coreAlive, coreOf, lowGravAt, orbitalArea, type WreckSite } from '../src/sim/orbital';
import { generateWorld, type World } from '../src/sim/world';
import { T } from '../src/sim/tiles';
import { Game, NO_CONTROLS, JUMP_V, GRAVITY, FALL_SAFE } from '../src/sim/game';
import { defaultSave } from '../src/sim/save';
import { moteAt } from '../src/render/orbitalfx';

const SEEDS = [1, 7, 42, 99, 123, 2024, 5150, 31337];
const wrecks = (w: World): WreckSite[] => w.structures.filter((s) => s.kind === 'orbital');

/** A game with the player standing on the first wreck's floor, enemies gone. */
function inWreck(): { g: Game; s: WreckSite } {
  const g = new Game(defaultSave());
  const s = wrecks(g.world)[0];
  Object.assign(g.body, { x: s.x0 + 6.5, y: s.y1 - 0.001, vx: 0, vy: 0, onGround: true });
  g.enemies = [];
  return { g, s };
}

const step = (g: Game, secs: number, jump = false): number => {
  let top = g.body.y;
  for (let i = 0; i < secs * 60; i++) {
    g.enemies = [];
    g.step(1 / 60, { ...NO_CONTROLS, jump });
    top = Math.min(top, g.body.y);
  }
  return top;
};

describe('orbital wreck (slice 1)', () => {
  it('every world has wrecks with a core, two shelf chests and a sealed hull, away from the pad', () => {
    for (const seed of SEEDS) {
      const w = generateWorld(seed);
      const found = wrecks(w);
      expect(found.length).toBeGreaterThanOrEqual(1);
      for (const s of found) {
        expect(coreAlive(w, s)).toBe(true);
        for (const c of chestsOf(s)) expect(w.get(c.x, c.y)).toBe(T.CHEST);
        expect(Math.abs((s.x0 + s.x1) / 2 - w.padX)).toBeGreaterThanOrEqual(ORBITAL.padClear);
        for (let x = s.x0; x <= s.x1; x++) expect(w.get(x, s.y0)).toBe(T.HULL);
        expect(w.structures.filter((o) => o !== s && o.x0 <= s.x1 && o.x1 >= s.x0 && o.y0 <= s.y1 && o.y1 >= s.y0)).toEqual([]);
      }
    }
  });

  it('most worlds get both wrecks', () => {
    expect(SEEDS.filter((seed) => wrecks(generateWorld(seed)).length >= 2).length).toBeGreaterThanOrEqual(6);
  });

  it('the shelf chests are above a normal jump but within a floating one', () => {
    const plain = (JUMP_V * JUMP_V) / (2 * GRAVITY);
    const floating = plain / ORBITAL.gravity;
    const s = wrecks(generateWorld(42))[0];
    for (const c of chestsOf(s)) {
      const rise = s.y1 - (c.y + 1);
      expect(rise).toBeGreaterThan(plain + 2);
      expect(rise).toBeLessThan(floating);
    }
    expect(ORBITAL.maxFall).toBeLessThan(FALL_SAFE);
  });

  it('jumping inside the hold floats far higher than outside', () => {
    const { g } = inWreck();
    const y0 = g.body.y;
    const top = step(g, 1.6, true);
    expect(g.lowGrav).toBe(true);
    expect(y0 - top).toBeGreaterThan(6);
  });

  it('a long fall in the hold is harmless', () => {
    const { g, s } = inWreck();
    Object.assign(g.body, { y: s.y0 + 3, vy: 0, onGround: false });
    const hp = g.hp;
    step(g, 3);
    expect(g.hp).toBe(hp);
    expect(g.body.y).toBeGreaterThan(s.y1 - 1);
  });

  it('digging out the core returns the weight', () => {
    const { g, s } = inWreck();
    const c = coreOf(s);
    g.world.set(c.x, c.y, T.AIR);
    expect(lowGravAt(g.world, g.body.x, g.body.y)).toBeNull();
    const y0 = g.body.y;
    const top = step(g, 1.6, true);
    expect(g.lowGrav).toBe(false);
    expect(y0 - top).toBeLessThan(3.5);
  });

  it('digging the core with the drill pays out and says so', () => {
    const { g, s } = inWreck();
    const c = coreOf(s);
    Object.assign(g.body, { x: c.x + 0.5, y: c.y + 3, vy: 0 });
    g.world.set(c.x, c.y + 3, T.HULL);
    const events: string[] = [];
    for (let i = 0; i < 600 && coreAlive(g.world, s); i++) {
      g.enemies = [];
      g.battery = g.derived.maxBattery;
      g.step(1 / 60, { ...NO_CONTROLS, dig: true, aim: { tx: c.x, ty: c.y } });
      events.push(...g.drainEvents().map((e) => e.t));
    }
    expect(coreAlive(g.world, s)).toBe(false);
    expect(events).toContain('gravon');
    expect(g.carried.copper_wire ?? 0).toBeGreaterThanOrEqual(ORBITAL.salvage);
  });

  it('names the area with a margin that widens once inside', () => {
    const w = generateWorld(42);
    const s = wrecks(w)[0];
    expect(orbitalArea(w, s.x0 + 5, s.y0 + 5, false)).toBe(true);
    expect(orbitalArea(w, s.x0 - 4, s.y0 + 5, false)).toBe(false);
    expect(orbitalArea(w, s.x0 - 4, s.y0 + 5, true)).toBe(true);
  });

  it('flecks stay inside the hold', () => {
    for (let i = 0; i < 40; i++)
      for (const t of [0, 3.7, 500]) {
        const m = moteAt(i, t);
        expect(m.x).toBeGreaterThan(0);
        expect(m.x).toBeLessThan(1);
        expect(m.y).toBeGreaterThanOrEqual(0);
        expect(m.y).toBeLessThanOrEqual(1);
      }
  });
});
