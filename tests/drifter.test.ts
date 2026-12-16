import { describe, it, expect } from 'vitest';
import { DRIFTER, drifterHarmless, drifterShare, drifterSpot } from '../src/sim/drifter';
import { ORBITAL_SCALE, composeBar, tempo, type Mood } from '../src/platform/composer';
import { ENEMIES, makeEnemy, spawnableKinds, stepEnemy, type Enemy } from '../src/sim/enemies';
import { coreOf, lowGravAt, orbitalArea, type WreckSite } from '../src/sim/orbital';
import { eliteEligible } from '../src/sim/elite';
import { isOpen } from '../src/sim/opening';
import { Game } from '../src/sim/game';
import { defaultSave } from '../src/sim/save';
import { generateWorld, type World } from '../src/sim/world';
import { T } from '../src/sim/tiles';
import { CREATURE_NOTES } from '../src/sim/codex';

const wreck = (w: World): WreckSite => w.structures.find((s) => s.kind === 'orbital')!;

/** A drifter in the middle of the first wreck of a fresh world. */
function setup(): { w: World; s: WreckSite; e: Enemy } {
  const w = generateWorld(42);
  const s = wreck(w);
  const e = makeEnemy(1, 'drifter', s.x0 + 9.5, s.y0 + 8, 0.7);
  return { w, s, e };
}

const run = (w: World, e: Enemy, secs: number, px: number, py: number): void => {
  for (let i = 0; i < secs * 60; i++) stepEnemy(w, e, 1 / 60, px, py);
};

describe('rivet drifter (Orbital Wreck native)', () => {
  it('breeds only beside a live wreck, never as a night flier or an elite', () => {
    expect(spawnableKinds(60, 0)).not.toContain('drifter');
    expect(spawnableKinds(60, 0, false, false, false, false, false, true)).toContain('drifter');
    expect(spawnableKinds(60, 0, true, false, false, false, false, true)).not.toContain('drifter');
    expect(spawnableKinds(ENEMIES.drifter.minDepth - 1, 0, false, false, false, false, false, true)).not.toContain('drifter');
    expect(eliteEligible('drifter', ['drifter'])).toBe(false);
    const { w, s } = setup();
    const at = drifterSpot(w, s.x0 + 9, s.y1, () => 0.5)!;
    expect(lowGravAt(w, at.x + 0.5, at.y + 0.5)).not.toBeNull();
    expect(Math.hypot(at.x + 0.5 - (s.x0 + 9), at.y + 0.5 - s.y1)).toBeGreaterThanOrEqual(DRIFTER.clear);
    const core = coreOf(s);
    w.set(core.x, core.y, T.AIR);
    expect(drifterSpot(w, s.x0 + 9, s.y1, () => 0.5)).toBeNull();
  });

  it('coasts and bounces off the hull, staying in the hold', () => {
    const { w, s, e } = setup();
    const seen = new Set<string>();
    for (let i = 0; i < 1200; i++) {
      stepEnemy(w, e, 1 / 60, s.x0 - 100, s.y0);
      expect(e.x).toBeGreaterThan(s.x0 + 1);
      expect(e.x).toBeLessThan(s.x1);
      expect(e.y).toBeLessThanOrEqual(s.y1 + 0.01);
      seen.add(`${Math.sign(e.vx)},${Math.sign(e.vy)}`);
    }
    expect(seen.size).toBeGreaterThanOrEqual(3);
  });

  it('aims before it shoves, at the spot you were on', () => {
    const { w, e } = setup();
    const px = e.x + 5;
    const py = e.y + 0.6;
    e.snareCd = 0;
    stepEnemy(w, e, 1 / 60, px, py);
    expect(e.marked).toBe(true);
    const x0 = e.x;
    run(w, e, DRIFTER.windup - 0.05, px, py);
    expect(e.x).toBeCloseTo(x0);
    expect(drifterShare(e)).toBeGreaterThan(0.8);
    run(w, e, 0.15, px, py - 40);
    expect(e.leaping).toBe(true);
    expect(e.vx).toBeGreaterThan(DRIFTER.dash * 0.9);
  });

  it('drops dazed and harmless when the core is broken', () => {
    const { w, s, e } = setup();
    const core = coreOf(s);
    w.set(core.x, core.y, T.AIR);
    expect(drifterHarmless(e)).toBe(false);
    stepEnemy(w, e, 1 / 60, e.x + 3, e.y);
    expect(e.dry).toBe(true);
    expect(isOpen(e)).toBe(true);
    run(w, e, 4, e.x + 3, e.y);
    expect(drifterHarmless(e)).toBe(true);
    expect(e.y).toBeCloseTo(s.y1, 0);
  });

  it('the spawner raises one in the hold, and it has a codex line', () => {
    const g = new Game(defaultSave());
    const s = wreck(g.world);
    Object.assign(g.body, { x: s.x0 + 6.5, y: s.y1 - 0.001 });
    let found: Enemy | null = null;
    for (let i = 0; i < 120 && !found; i++) {
      g.enemies = [];
      const e = g.trySpawn();
      if (e?.kind === 'drifter') found = e;
    }
    expect(found).not.toBeNull();
    expect(lowGravAt(g.world, found!.x, found!.y - 0.3)).not.toBeNull();
    expect(CREATURE_NOTES.drifter).toMatch(/core/i);
  });
});

describe('orbital wreck music', () => {
  const base: Mood = { biome: 0, layer: 1, night: false, boss: false };
  const mood: Mood = { ...base, orbital: true };

  it('is slow, weightless (no bass, no drums) and stays in its scale', () => {
    expect(tempo(mood)).toBeLessThan(tempo(base));
    for (let bar = 0; bar < 8; bar++) {
      const notes = composeBar(mood, bar);
      expect(notes).toEqual(composeBar(mood, bar));
      expect(notes.some((n) => n.voice === 'bass' || n.voice === 'drum')).toBe(false);
      for (const n of notes) {
        const step = (Math.round(69 + 12 * Math.log2(n.freq / 440)) - ORBITAL_SCALE.root + 2 + 120) % 12;
        expect(ORBITAL_SCALE.steps).toContain(step);
      }
    }
  });

  it('yields to a boss fight', () => {
    expect(composeBar({ ...mood, boss: true }, 0).some((n) => n.voice === 'drum')).toBe(true);
  });

  it('plays only while the core lives', () => {
    const w = generateWorld(42);
    const s = wreck(w);
    expect(orbitalArea(w, s.x0 + 5, s.y1, false, true)).toBe(true);
    const core = coreOf(s);
    w.set(core.x, core.y, T.AIR);
    expect(orbitalArea(w, s.x0 + 5, s.y1, false, true)).toBe(false);
    expect(orbitalArea(w, s.x0 + 5, s.y1, false)).toBe(true);
  });
});
