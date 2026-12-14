import { describe, expect, it } from 'vitest';
import { FIXED_DT, Game, NO_CONTROLS, type GameEvent } from '../src/sim/game';
import { ENEMIES, makeEnemy, spawnableKinds, stepEnemy, type Enemy } from '../src/sim/enemies';
import { WORM, sandNear, wormArc, wormExit, wormHarmless, wormShare, wormSpot } from '../src/sim/sandworm';
import { defaultSave } from '../src/sim/save';
import { B } from '../src/sim/biomes';
import { T } from '../src/sim/tiles';
import { CREATURE_NOTES } from '../src/sim/codex';
import { duneSites, duneVault } from '../src/sim/dunes';
import { eliteEligible } from '../src/sim/elite';
import { wormTilt, wormTrail } from '../src/render/wormfx';

/**
 * An open hall far from the pad. The floor at row `y` is bedrock, except a 5-deep sand bed from
 * x-8 to x-1 (left of the middle). The player stands at x+0.5.
 */
function hall(): { g: Game; x: number; y: number } {
  const s = defaultSave();
  s.met = Object.keys(ENEMIES) as typeof s.met;
  const g = new Game(s);
  const x = g.world.padX + 150;
  const y = g.world.padY + 60;
  for (let i = -30; i <= 30; i++) {
    for (let yy = y - 12; yy < y; yy++) g.world.set(x + i, yy, T.AIR);
    for (let yy = y; yy < y + 8; yy++) g.world.set(x + i, yy, T.BEDROCK);
  }
  for (let i = -8; i <= -1; i++) for (let yy = y; yy < y + 5; yy++) g.world.set(x + i, yy, T.DUNE);
  g.body.x = x + 0.5;
  g.body.y = y;
  g.enemies = [];
  return { g, x, y };
}

/** A worm buried in the bed's top row, `dx` tiles left of x. */
function worm(x: number, y: number, dx: number): Enemy {
  const e = makeEnemy(1, 'sandworm', x + dx + 0.5, y + 0.5 + ENEMIES.sandworm.h / 2);
  e.buried = true;
  return e;
}

const inBed = (g: Game, e: Enemy): boolean => g.world.get(Math.floor(e.x), Math.floor(e.y - ENEMIES.sandworm.h / 2)) === T.DUNE;

function run(g: Game, e: Enemy, seconds: number, px: number, py: number, each?: () => boolean | void): void {
  for (let i = 0; i < Math.round(seconds / FIXED_DT); i++) {
    stepEnemy(g.world, e, FIXED_DT, px, py);
    if (each?.()) return;
  }
}

describe('sandworm (Dune Sea native)', () => {
  it('spawns only near a sea, never as a night flier or shallow', () => {
    for (const b of [B.WASTES, B.JUNGLE, B.CRYSTAL, B.ASH, B.FROST]) {
      expect(spawnableKinds(60, b)).not.toContain('sandworm');
      expect(spawnableKinds(60, b, false, false, true)).toContain('sandworm');
      expect(spawnableKinds(60, b, true, false, true)).not.toContain('sandworm');
    }
    expect(spawnableKinds(ENEMIES.sandworm.minDepth - 1, B.WASTES, false, false, true)).not.toContain('sandworm');
    expect(CREATURE_NOTES.sandworm).toMatch(/rock/);
    expect(eliteEligible('sandworm', ['sandworm'])).toBe(false);
  });

  it('counts a place as sea only with enough loose sand, and picks sand tiles away from the player', () => {
    const { g, x, y } = hall();
    expect(sandNear(g.world, x, y)).toBe(true);
    let n = 0;
    const rolls = () => ((n++ * 0.6180339887) % 1);
    const spot = wormSpot(g.world, x + 9.5, y, rolls)!;
    expect(g.world.get(spot.x, spot.y)).toBe(T.DUNE);
    expect(Math.abs(spot.x + 0.5 - (x + 9.5))).toBeGreaterThanOrEqual(7);
    for (let i = -8; i <= -1; i++) for (let yy = y; yy < y + 5; yy++) g.world.set(x + i, yy, T.BEDROCK);
    expect(wormSpot(g.world, x + 9.5, y, rolls)).toBeNull();
    expect(sandNear(g.world, x + 200, y)).toBe(false);
  });

  it('swims under the sand toward you and never leaves it without a lunge', () => {
    const { g, x, y } = hall();
    const e = worm(x, y, -8);
    // The player is far above the far edge: out of lunge reach, inside notice range.
    run(g, e, 1.5, x + 2.5, y - 8, () => {
      expect(inBed(g, e)).toBe(true);
      expect(e.buried).toBe(true);
    });
    expect(e.x).toBeGreaterThan(x - 5);
    expect(wormHarmless(e)).toBe(true);
  });

  it('bulges the sand for a fair tell, then lunges out of it in an arc', () => {
    const { g, x, y } = hall();
    const e = worm(x, y, -3);
    let told = 0;
    let out = -1;
    let t = 0;
    run(g, e, 3, x + 2.5, y, () => {
      t += FIXED_DT;
      if (e.marked && !told) told = t;
      if (e.leaping) {
        out = t;
        return true;
      }
      expect(e.buried).toBe(true);
    });
    expect(told).toBeGreaterThan(0);
    expect(out - told).toBeGreaterThanOrEqual(0.4);
    expect(out - told).toBeCloseTo(WORM.windup, 1);
    expect(e.buried).toBe(false);
    expect(e.vy).toBeLessThan(0);
    expect(e.vx).toBeGreaterThan(0);
    expect(wormShare(e)).toBe(0);
  });

  it('flops harmless and open to a hard hit when it lands on rock, then squirms back and dives', () => {
    const { g, x, y } = hall();
    const e = worm(x, y, -2);
    run(g, e, 3, x + 3.5, y, () => e.thudded === true);
    expect(e.thudded).toBe(true);
    expect(e.buried).toBe(false);
    expect(e.stunT).toBeGreaterThan(1);
    expect(wormHarmless(e)).toBe(true);
    e.thudded = false;
    // Stunned, it lies where it fell.
    const at = e.x;
    run(g, e, 0.5, x + 3.5, y);
    expect(e.x).toBeCloseTo(at, 1);
    run(g, e, 8, x + 20, y, () => e.buried === true);
    expect(e.buried).toBe(true);
    expect(inBed(g, e)).toBe(true);
  });

  it('dives straight back when its arc ends on sand', () => {
    const { g, x, y } = hall();
    const e = worm(x, y, -7);
    // The player stands on the sand itself.
    run(g, e, 3, x - 3.5, y, () => e.leaping === true);
    expect(e.leaping).toBe(true);
    run(g, e, 2, x - 3.5, y, () => e.buried === true);
    expect(e.buried).toBe(true);
    expect(e.thudded).not.toBe(true);
    expect(e.snareCd).toBeGreaterThan(0);
  });

  it('tumbles into the open when its sand is dug out from around it', () => {
    const { g, x, y } = hall();
    const e = worm(x, y, -5);
    g.world.set(x - 5, y, T.AIR);
    stepEnemy(g.world, e, FIXED_DT, x + 30, y);
    expect(e.buried).toBe(false);
    expect(e.stunT).toBeCloseTo(WORM.flop, 1);
  });

  it('finds no way out when the sand is sealed, and aims its arc at you', () => {
    const { g, x, y } = hall();
    expect(wormExit(g.world, x - 4, y, x + 0.5, y)).toEqual({ x: x - 3, y: y - 1 });
    expect(wormExit(g.world, x - 4, y + 3, x + 0.5, y)).toBeNull();
    const v = wormArc(0, 0, 4, 0);
    expect(v.vx * WORM.flight).toBeCloseTo(4, 5);
    expect(v.vy * WORM.flight + 0.5 * 42 * WORM.flight ** 2).toBeCloseTo(0, 5);
    expect(Math.abs(wormArc(0, 0, 99, -99).vy)).toBeLessThanOrEqual(WORM.maxVy);
  });

  it('trails its body back along the arc', () => {
    // Rising tips the nose up whichever way it faces.
    expect(wormTilt(6, -10)).toBeLessThan(0);
    expect(wormTilt(-6, -10)).toBeGreaterThan(0);
    expect(wormTilt(6, 10)).toBeGreaterThan(0);
    const parts = wormTrail(6, -10);
    expect(parts.length).toBeGreaterThan(2);
    for (let i = 1; i < parts.length; i++) {
      expect(parts[i].dx).toBeLessThan(parts[i - 1].dx);
      expect(parts[i].dy).toBeGreaterThan(parts[i - 1].dy);
      expect(parts[i].r).toBeLessThan(parts[i - 1].r);
      expect(parts[i].r).toBeGreaterThan(0);
    }
  });

  it('in the game: rumbles, bites in flight, but not from under the sand', () => {
    const { g, x, y } = hall();
    g.body.x = x - 3.5;
    g.enemies = [worm(x, y, -5)];
    const seen: GameEvent['t'][] = [];
    let hurt = 0;
    let hurtWhileBuried = false;
    for (let i = 0; i < Math.round(3 / FIXED_DT) && hurt === 0; i++) {
      (g as unknown as { spawnCd: number }).spawnCd = 99;
      g.hp = g.derived.maxHp;
      g.step(FIXED_DT, NO_CONTROLS);
      hurt = g.derived.maxHp - g.hp;
      if (hurt > 0 && g.enemies[0]?.buried) hurtWhileBuried = true;
      seen.push(...g.drainEvents().map((ev) => ev.t));
    }
    expect(seen).toContain('wormrumble');
    expect(hurt).toBeGreaterThan(0);
    expect(hurtWhileBuried).toBe(false);
  });

  it('the spawner sends one into a real dune sea, buried in its sand', () => {
    const s = defaultSave();
    s.met = Object.keys(ENEMIES) as typeof s.met;
    const g = new Game(s);
    const sea = duneSites(g.world)[0];
    const v = duneVault(sea);
    g.body.x = v.x0 + 4.5;
    g.body.y = v.y1 - 0.001;
    let worm: Enemy | null = null;
    for (let i = 0; i < 80 && !worm; i++) {
      g.enemies = [];
      const e = g.trySpawn();
      if (e?.kind === 'sandworm') worm = e;
    }
    expect(worm).not.toBeNull();
    expect(worm!.buried).toBe(true);
    expect(worm!.elite).toBeUndefined();
    expect(g.world.get(Math.floor(worm!.x), Math.floor(worm!.y - ENEMIES.sandworm.h / 2))).toBe(T.DUNE);
    // One at a time: with it alive, no second worm joins.
    for (let i = 0; i < 80; i++) g.trySpawn();
    expect(g.enemies.filter((o) => o.kind === 'sandworm')).toHaveLength(1);
  });

  it('pistol bolts cannot reach it under the sand, the blade can', () => {
    const { g, x, y } = hall();
    const e = worm(x, y, -5);
    g.enemies = [e];
    g.damageEnemy(e, 10, 1, 'ranged');
    expect(e.hp).toBe(ENEMIES.sandworm.hp);
    g.damageEnemy(e, 10, 1, 'melee');
    expect(e.hp).toBe(ENEMIES.sandworm.hp - 10);
  });
});
