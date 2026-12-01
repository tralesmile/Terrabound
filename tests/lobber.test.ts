import { describe, expect, it } from 'vitest';
import { FIXED_DT, Game, NO_CONTROLS, type GameEvent } from '../src/sim/game';
import { ENEMIES, makeEnemy, spawnableKinds, type Enemy } from '../src/sim/enemies';
import { LOB, arcClear, arcPoint, globAt, stepLobber } from '../src/sim/lobber';
import { lobberScale } from '../src/render/lobberfx';
import { defaultSave } from '../src/sim/save';
import { B } from '../src/sim/biomes';
import { T } from '../src/sim/tiles';

/** The player in a tall open hall far from the pad with a lobber `dx` tiles to the right. */
function hall(dx: number, taught = true): { g: Game; e: Enemy; x: number; y: number } {
  const s = defaultSave();
  if (taught) s.met = Object.keys(ENEMIES) as typeof s.met;
  const g = new Game(s);
  const x = g.world.padX + 150;
  const y = g.world.padY + 40;
  for (let i = -30; i <= 30; i++) {
    for (let yy = y - 7; yy < y; yy++) g.world.set(x + i, yy, T.AIR);
    g.world.set(x + i, y, T.BEDROCK);
  }
  g.body.x = x + 0.5;
  g.body.y = y;
  const e = makeEnemy(1, 'lobber', x + 0.5 + dx, y - 0.001);
  g.enemies = [e];
  g.drainEvents();
  return { g, e, x, y };
}

function run(g: Game, seconds: number, each?: () => void): { events: GameEvent[]; hurt: number } {
  const events: GameEvent[] = [];
  let hurt = 0;
  for (let i = 0; i < Math.round(seconds / FIXED_DT); i++) {
    (g as unknown as { spawnCd: number }).spawnCd = 99;
    g.hp = g.derived.maxHp;
    g.step(FIXED_DT, NO_CONTROLS);
    hurt += g.derived.maxHp - g.hp;
    events.push(...g.drainEvents());
    each?.();
  }
  return { events, hurt };
}

const THROW = LOB.windup + LOB.flight + 0.1;

describe('slag lobber', () => {
  it('lives only in the Ash Dunes, below its depth', () => {
    expect(spawnableKinds(40, B.ASH)).toContain('lobber');
    for (const b of [B.WASTES, B.CRYSTAL, B.JUNGLE, B.FROST]) expect(spawnableKinds(40, b)).not.toContain('lobber');
    expect(spawnableKinds(ENEMIES.lobber.minDepth - 1, B.ASH)).not.toContain('lobber');
    expect(spawnableKinds(0, B.ASH, true)).not.toContain('lobber');
  });

  it('telegraphs well over the rule: mark, then flight, before anything can hurt', () => {
    expect(LOB.windup).toBeGreaterThanOrEqual(0.4);
    const { g } = hall(5);
    let t = 0;
    let hitAt = 0;
    const r = run(g, THROW, () => {
      t += FIXED_DT;
      if (hitAt === 0 && g.hp < g.derived.maxHp) hitAt = t;
    });
    expect(hitAt).toBeGreaterThanOrEqual(LOB.windup + LOB.flight - 2 * FIXED_DT);
    expect(r.hurt).toBe(LOB.dmg);
    expect(r.events.map((ev) => ev.t).filter((k) => k.startsWith('lob'))).toEqual(['lobstoke', 'lobthrow', 'lobsplat']);
  });

  it('the mark stays where you were: stepping off it dodges the glob', () => {
    const { g, e, x } = hall(6);
    run(g, 0.1);
    expect(e.stokeT).toBeDefined();
    const markX = e.lobX1;
    g.body.x = x + 0.5 - (LOB.radius + 1);
    const r = run(g, THROW);
    expect(e.lobX1).toBe(markX);
    expect(r.hurt).toBe(0);
    expect(r.events.some((ev) => ev.t === 'lobsplat')).toBe(true);
  });

  it('a roof built during the tell catches the glob', () => {
    const { g, x, y } = hall(6);
    run(g, 0.1);
    for (let i = -2; i <= 2; i++) g.world.set(x + i, y - 3, T.BEDROCK);
    const r = run(g, THROW);
    expect(r.hurt).toBe(0);
    const splat = r.events.find((ev) => ev.t === 'lobsplat');
    expect(splat && 'y' in splat && splat.y).toBeLessThan(y - 1.9);
  });

  it('it never starts a throw it cannot land, or one from too close or too far', () => {
    for (const dx of [LOB.minRange - 0.5, LOB.maxRange + 1]) {
      const e = makeEnemy(1, 'lobber', 20 + dx, 10);
      expect(stepLobber({ isSolid: () => false }, e, FIXED_DT, 20, 10, true)).toBe(false);
    }
    const roofed = makeEnemy(1, 'lobber', 25, 10);
    expect(stepLobber({ isSolid: (_x, y) => y === 7 }, roofed, FIXED_DT, 20, 10, true)).toBe(false);
    expect(roofed.stokeT).toBeUndefined();
  });

  it('the arc starts at the mouth, ends on the mark and rises between', () => {
    const a = { x0: 0, y0: 10, x1: 6, y1: 10 };
    expect(arcPoint(a, 0)).toEqual({ x: 0, y: 10 });
    expect(arcPoint(a, 1)).toEqual({ x: 6, y: 10 });
    expect(arcPoint(a, 0.5).y).toBe(10 - LOB.arc);
    expect(arcClear({ isSolid: () => false }, a)).toBe(true);
  });

  it('killing it mid-flight removes the glob', () => {
    const { g, e } = hall(6);
    run(g, LOB.windup + 0.2);
    expect(globAt(e)).not.toBeNull();
    e.hp = 0;
    const r = run(g, THROW);
    expect(r.hurt).toBe(0);
    expect(r.events.some((ev) => ev.t === 'lobsplat')).toBe(false);
  });

  it('the first one a save meets only shoves', () => {
    const { g, e } = hall(5, false);
    e.teach = true;
    const r = run(g, THROW);
    expect(r.hurt).toBe(0);
    expect(r.events.some((ev) => ev.t === 'teachtouch')).toBe(true);
  });

  it('squats while it stokes', () => {
    expect(lobberScale(0)).toBeNull();
    expect(lobberScale(1)!.sy).toBeLessThan(1);
  });
});
