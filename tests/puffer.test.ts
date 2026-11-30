import { describe, expect, it } from 'vitest';
import { FIXED_DT, Game, NO_CONTROLS, type GameEvent } from '../src/sim/game';
import { ENEMIES, makeEnemy, spawnableKinds, type Enemy } from '../src/sim/enemies';
import { PUFF, cloudRadius, puffSwell, stepPuffer } from '../src/sim/puffer';
import { pufferScale } from '../src/render/pufferfx';
import { eliteEligible } from '../src/sim/elite';
import { defaultSave } from '../src/sim/save';
import { B } from '../src/sim/biomes';
import { T } from '../src/sim/tiles';

/** The player in an open hall far from the pad with a puffer `dx` tiles to the right. */
function hall(dx: number, taught = true): { g: Game; pod: Enemy; x: number; y: number } {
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
  const pod = makeEnemy(1, 'puffer', x + 0.5 + dx, y - 0.001);
  g.enemies = [pod];
  g.drainEvents();
  return { g, pod, x, y };
}

/** Run with a quiet spawner and report the damage taken. */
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

describe('spore puffer', () => {
  it('lives only in the Overgrown Ruins, never moves, bites or rolls elite', () => {
    expect(spawnableKinds(40, B.JUNGLE)).toContain('puffer');
    for (const b of [B.WASTES, B.CRYSTAL, B.ASH, B.FROST]) expect(spawnableKinds(40, b)).not.toContain('puffer');
    expect(spawnableKinds(ENEMIES.puffer.minDepth - 1, B.JUNGLE)).not.toContain('puffer');
    expect(ENEMIES.puffer.contact).toBe(0);
    expect(eliteEligible('puffer', ['puffer'])).toBe(false);
  });

  it('telegraphs long enough, then holds a cloud, then rests before it can puff again', () => {
    expect(PUFF.swell).toBeGreaterThanOrEqual(0.4);
    const e = makeEnemy(1, 'puffer', 10, 10);
    let puffs = 0;
    const marks: number[] = [];
    for (let i = 0; i < 600; i++) {
      stepPuffer(e, FIXED_DT, true);
      if (e.puffed) {
        e.puffed = false;
        puffs++;
        marks.push(i * FIXED_DT);
      }
    }
    expect(puffs).toBeGreaterThanOrEqual(2);
    expect(marks[0]).toBeGreaterThanOrEqual(PUFF.swell - FIXED_DT);
    expect(marks[1] - marks[0]).toBeGreaterThanOrEqual(PUFF.linger + PUFF.rest + PUFF.swell - 3 * FIXED_DT);
  });

  it('sleeps while nobody is near, and committing to a swell is not cancelled by leaving', () => {
    const e = makeEnemy(1, 'puffer', 10, 10);
    for (let i = 0; i < 120; i++) stepPuffer(e, FIXED_DT, false);
    expect(puffSwell(e)).toBe(0);
    stepPuffer(e, FIXED_DT, true);
    for (let i = 0; i < Math.ceil(PUFF.swell / FIXED_DT); i++) stepPuffer(e, FIXED_DT, false);
    expect(e.cloudT).toBeDefined();
  });

  it('a cloud stings a player who stays exactly once', () => {
    const { g } = hall(1.5);
    const r = run(g, PUFF.swell + PUFF.linger + 0.2);
    expect(r.hurt).toBe(PUFF.dmg);
    expect(r.events.filter((ev) => ev.t === 'puffswell')).toHaveLength(1);
    expect(r.events.filter((ev) => ev.t === 'puffcloud')).toHaveLength(1);
  });

  it('stepping out during the swell dodges it, and the full radius is clear of the trigger edge', () => {
    const { g, pod, x } = hall(2);
    run(g, 0.2);
    expect(pod.puffT).toBeDefined();
    g.body.x = x + 0.5 - 3;
    expect(Math.abs(g.body.x - pod.x)).toBeGreaterThan(PUFF.radius);
    expect(run(g, PUFF.swell + PUFF.linger).hurt).toBe(0);
  });

  it('a wall blocks both the trigger and the cloud', () => {
    const { g, pod, x, y } = hall(2);
    for (let yy = y - 7; yy < y; yy++) g.world.set(x + 1, yy, T.BEDROCK);
    expect(run(g, 3).hurt).toBe(0);
    expect(pod.puffT).toBeUndefined();
  });

  it('the first one a save meets only shoves, for its whole cloud', () => {
    const { g, pod } = hall(1.5, false);
    pod.teach = true;
    const r = run(g, PUFF.swell + PUFF.linger + 0.2);
    expect(r.hurt).toBe(0);
    expect(r.events.some((ev) => ev.t === 'teachtouch')).toBe(true);
  });

  it('destroying it clears the cloud and drops biomass', () => {
    const { g, pod } = hall(8);
    pod.cloudT = 0.5;
    pod.hp = 0;
    const r = run(g, 0.4);
    expect(g.enemies).not.toContain(pod);
    expect(g.drops.some((d) => d.item === 'biomass' && d.n === 3)).toBe(true);
    expect(r.hurt).toBe(0);
  });

  it('the cloud grows to full size and the bulb bloats, then sags as it empties', () => {
    expect(cloudRadius(0)).toBeLessThan(cloudRadius(PUFF.spread));
    expect(cloudRadius(9)).toBe(PUFF.radius);
    expect(pufferScale(0, false, 0)).toBeNull();
    expect(pufferScale(1, false, 0)!.sx).toBeGreaterThan(1.2);
    expect(pufferScale(0, true, 0)!.sy).toBeLessThan(1);
  });
});
