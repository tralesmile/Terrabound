import { describe, it, expect } from 'vitest';
import { BLOOM, BLOOM_SOFT, CLEANSE, bloomArea, bloomField, growthTarget, heartOf, stepBloom, touchingBloom, wither } from '../src/sim/bloom';
import { duneSites } from '../src/sim/dunes';
import { generateWorld, type World } from '../src/sim/world';
import { T, TILES } from '../src/sim/tiles';
import { recipeById } from '../src/sim/recipes';
import { BASE_KEEP } from '../src/sim/base';
import { ITEMS, PLACEABLE } from '../src/sim/tiles';
import { heartBeat } from '../src/render/bloomfx';
import { bloomMarks } from '../src/render/sprites';
import type { Structure } from '../src/sim/structures';
import { Game, NO_CONTROLS } from '../src/sim/game';
import { defaultSave } from '../src/sim/save';

const SEEDS = [1, 7, 42, 99, 123, 2024, 5150, 31337];
const pockets = (w: World): Structure[] => w.structures.filter((s) => s.kind === 'bloom');
const count = (w: World, t: number): number => w.tiles.reduce((n: number, v: number) => n + (v === t ? 1 : 0), 0);
/** Run the growth for `secs` with the player `dx` tiles beside the first heart. */
function run(w: World, secs: number, dx = 12): ReturnType<typeof bloomField> {
  const f = bloomField(w);
  const h = heartOf(pockets(w)[0]);
  for (let i = 0; i < secs; i++) stepBloom(w, f, h.x + dx, h.y, 1);
  return f;
}

describe('corrupted zone: hollow bloom (slice 1)', () => {
  it('every world has pockets with a live heart, away from the pad and other places', () => {
    for (const seed of SEEDS) {
      const w = generateWorld(seed);
      const p = pockets(w);
      expect(p.length, `seed ${seed}`).toBeGreaterThanOrEqual(2);
      for (const s of p) {
        const h = heartOf(s);
        expect(w.get(h.x, h.y)).toBe(T.BLOOM_HEART);
        expect(Math.abs(h.x - w.padX)).toBeGreaterThanOrEqual(BLOOM.padClear);
        for (const o of w.structures) if (o !== s) expect(s.x1 < o.x0 || s.x0 > o.x1 || s.y1 < o.y0 || s.y0 > o.y1, `${seed} ${o.kind}`).toBe(true);
        for (const d of duneSites(w)) expect(Math.abs(h.x - d.cx) > d.rx || Math.abs(h.y - d.cy) > d.ry).toBe(true);
      }
    }
  });

  it('creeps one tile per step into plain rock only, and stops at its reach', () => {
    const w = generateWorld(42);
    const h = heartOf(pockets(w)[0]);
    const before = w.tiles.slice();
    run(w, 3);
    let changed = 0;
    for (let i = 0; i < before.length; i++) {
      if (before[i] === w.tiles[i]) continue;
      changed++;
      expect(BLOOM_SOFT.has(before[i])).toBe(true);
      expect(w.tiles[i]).toBe(T.BLOOM);
    }
    expect(changed).toBe(1);
    run(w, 2000);
    for (let y = 0; y < w.h; y++)
      for (let x = 0; x < w.w; x++)
        if (w.get(x, y) === T.BLOOM && Math.hypot(x - h.x, y - h.y) < 20) expect(Math.hypot(x - h.x, y - h.y)).toBeLessThanOrEqual(BLOOM.maxR);
    expect(growthTarget(w, h, 1)).toBeNull();
  });

  it('is deterministic and sleeps while the player is far away', () => {
    const a = generateWorld(7);
    const b = generateWorld(7);
    run(a, 40);
    run(b, 40);
    expect(a.tiles).toEqual(b.tiles);
    const c = generateWorld(7);
    const n = count(c, T.BLOOM);
    run(c, 60, BLOOM.active + 20);
    expect(count(c, T.BLOOM)).toBe(n);
  });

  it('withers back to rock when the heart goes, once', () => {
    const w = generateWorld(42);
    const h = heartOf(pockets(w)[0]);
    const f = run(w, 30);
    w.set(h.x, h.y, T.AIR);
    const out = stepBloom(w, f, h.x + 3, h.y, 0.1);
    expect(out.withered.length).toBe(1);
    expect(out.withered[0].cells.length).toBeGreaterThan(8);
    expect(wither(w, h)).toEqual([]);
    expect(stepBloom(w, f, h.x + 3, h.y, 10).withered).toEqual([]);
  });

  it('knows when a body is against it and names the zone only while the heart lives', () => {
    const w = generateWorld(42);
    const h = heartOf(pockets(w)[0]);
    // Standing on the bed beside the heart.
    expect(touchingBloom(w, h.x - 0.5, h.y + 1, 0.3, 1.7)).toBe(true);
    expect(touchingBloom(w, h.x + 30, h.y - 30, 0.3, 1.7)).toBe(false);
    expect(bloomArea(w, h.x, h.y, false)).toBe(true);
    expect(bloomArea(w, h.x + 10, h.y, false)).toBe(false);
    expect(bloomArea(w, h.x + 10, h.y, true)).toBe(true);
    w.set(h.x, h.y, T.AIR);
    expect(bloomArea(w, h.x, h.y, true)).toBe(false);
  });

  it('has tiles, veins and a heartbeat', () => {
    expect(TILES[T.BLOOM].glow).toBe(true);
    expect(TILES[T.BLOOM_HEART].drop).toBe('crystal');
    expect(bloomMarks(1)).not.toEqual(bloomMarks(2));
    for (const [x, y] of bloomMarks(3)) expect(x >= 0 && x < 16 && y >= 0 && y < 16).toBe(true);
    expect(heartBeat(0.16, false, false)).toBeGreaterThan(heartBeat(0.9, false, false));
    expect(heartBeat(0.16, false, true)).toBe(0.5);
  });

  it('drains the suit on touch in the game and pays out when the heart breaks', () => {
    const g = new Game(defaultSave());
    const h = heartOf(g.world.structures.find((st) => st.kind === 'bloom')!);
    Object.assign(g.body, { x: h.x - 0.5, y: h.y + 1 - 0.001, vx: 0, vy: 0 });
    g.enemies = [];
    const b0 = g.battery;
    for (let i = 0; i < 30; i++) g.step(1 / 30, NO_CONTROLS);
    expect(g.bloomTouch).toBe(true);
    const touching = b0 - g.battery;
    g.world.set(h.x, h.y, T.AIR);
    g.drainEvents();
    g.step(1 / 30, NO_CONTROLS);
    expect(g.drainEvents().some((e) => e.t === 'bloomwither')).toBe(true);
    expect(g.carried.crystal).toBeGreaterThanOrEqual(BLOOM.yield);
    const b1 = g.battery;
    for (let i = 0; i < 30; i++) g.step(1 / 30, NO_CONTROLS);
    expect(g.bloomTouch).toBe(false);
    expect(b1 - g.battery).toBeLessThan(touching - 1);
  });

  it('a cleanser eats growth in reach, one tile at a time, and stops it coming back', () => {
    const w = generateWorld(42);
    const h = heartOf(pockets(w)[0]);
    run(w, 2000);
    // Set out to one side, just too far to reach the heart: the side with the most growth.
    const inCircle = (x0: number, y0: number): number => {
      let n = 0;
      for (let y = y0 - 6; y <= y0 + 6; y++) for (let x = x0 - 6; x <= x0 + 6; x++) if (w.get(x, y) === T.BLOOM && Math.hypot(x - x0, y - y0) <= CLEANSE.radius && Math.hypot(x - h.x, y - h.y) <= BLOOM.maxR) n++;
      return n;
    };
    const o = CLEANSE.radius + 1;
    const c = [{ x: h.x - o, y: h.y }, { x: h.x + o, y: h.y }, { x: h.x, y: h.y - o }, { x: h.x, y: h.y + o }].sort((p, q) => inCircle(q.x, q.y) - inCircle(p.x, p.y))[0];
    w.set(c.x, c.y, T.CLEANSER);
    const near = (): number => inCircle(c.x, c.y);
    const before = near();
    expect(before).toBeGreaterThan(3);
    const f = bloomField(w);
    const first = stepBloom(w, f, h.x + 12, h.y, CLEANSE.step);
    expect(first.cleaned.length).toBe(1);
    expect(near()).toBe(before - 1);
    for (let i = 0; i < 200; i++) stepBloom(w, f, h.x + 12, h.y, CLEANSE.step);
    expect(near()).toBe(0);
    expect(w.get(h.x, h.y)).toBe(T.BLOOM_HEART);
  });

  it('a cleanser beside the heart finishes the pocket and the game pays out once', () => {
    const g = new Game(defaultSave());
    const h = heartOf(pockets(g.world)[0]);
    g.world.set(h.x + 2, h.y, T.CLEANSER);
    Object.assign(g.body, { x: h.x + 14, y: h.y + 1 });
    let withered = 0;
    let cleaned = 0;
    const b = bloomField(g.world);
    for (let i = 0; i < 400; i++) {
      const out = stepBloom(g.world, b, h.x + 14, h.y, CLEANSE.step);
      withered += out.withered.length;
      cleaned += out.cleaned.length;
    }
    expect(cleaned).toBeGreaterThan(5);
    expect(withered).toBe(1);
    expect(g.world.get(h.x, h.y)).toBe(T.AIR);
    expect(g.world.get(h.x + 2, h.y)).toBe(T.CLEANSER);
  });

  it('the cleanser is craftable, placeable, kept in a base and drops itself', () => {
    expect(recipeById('cleanser')?.out).toBe('cleanser');
    expect(ITEMS.cleanser.places).toBe(T.CLEANSER);
    expect(PLACEABLE).toContain('cleanser');
    expect(TILES[T.CLEANSER].drop).toBe('cleanser');
    expect(BASE_KEEP.has(T.CLEANSER)).toBe(true);
  });
});
