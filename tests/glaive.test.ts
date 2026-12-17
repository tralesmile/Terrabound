import { describe, expect, it } from 'vitest';
import { FIXED_DT, Game, NO_CONTROLS, type GameEvent } from '../src/sim/game';
import { GEAR, gearStats } from '../src/sim/gear';
import { GLAIVE } from '../src/sim/glaive';
import { makeEnemy } from '../src/sim/enemies';
import { defaultSave } from '../src/sim/save';
import { T } from '../src/sim/tiles';

const room = (): { g: Game; y: number } => {
  const save = defaultSave(11);
  save.gear.owned.push('saw_glaive');
  save.gear.equip.ranged = 'saw_glaive';
  const g = new Game(save);
  const y = g.world.padY + 20;
  for (let dy = -5; dy <= 0; dy++) for (let x = 10; x < 40; x++) g.world.set(x, y + dy, T.AIR);
  for (let x = 10; x < 40; x++) g.world.set(x, y + 1, T.METAL);
  g.body = { x: 14.5, y: y + 1, vx: 0, vy: 0, onGround: true };
  g.facing = 1;
  g.tool = 'pistol';
  g.enemies = [];
  return { g, y };
};

/** Throw once, then run until the blade is home; returns the events seen and the furthest it flew. */
const throwOnce = (g: Game): { events: GameEvent['t'][]; reach: number; seconds: number } => {
  const events: GameEvent['t'][] = [];
  let reach = 0;
  let seconds = 0;
  g.step(FIXED_DT, { ...NO_CONTROLS, dig: true });
  events.push(...g.drainEvents().map((e) => e.t));
  while (g.shots.length && seconds < 8) {
    g.step(FIXED_DT, NO_CONTROLS);
    seconds += FIXED_DT;
    for (const s of g.shots) reach = Math.max(reach, s.x - g.body.x);
    events.push(...g.drainEvents().map((e) => e.t));
  }
  return { events, reach, seconds };
};

describe('saw glaive', () => {
  it('is a craftable ranged weapon', () => {
    expect(GEAR.saw_glaive.slot).toBe('ranged');
    expect(gearStats({ ranged: 'saw_glaive' }).ranged).toBe('glaive');
  });

  it('flies out, comes back to the hand and costs no battery', () => {
    const { g } = room();
    const battery = g.battery;
    const r = throwOnce(g);
    expect(r.reach).toBeGreaterThan(5);
    expect(r.reach).toBeLessThan(8);
    expect(r.events).toContain('throw');
    expect(r.events).toContain('glaivecatch');
    expect(r.seconds).toBeLessThan(2);
    // Only the ordinary dive drain, no per-shot cost (a pulse bolt costs extra on top).
    const idle = room().g;
    for (let t = 0; t <= r.seconds; t += FIXED_DT) idle.step(FIXED_DT, NO_CONTROLS);
    expect(battery - g.battery).toBeCloseTo(battery - idle.battery, 1);
  });

  it('cuts an enemy once on the way out and once on the way back', () => {
    const { g, y } = room();
    const e = makeEnemy(1, 'crawler', 18.5, y + 1);
    e.hp = 1000;
    g.enemies = [e];
    const events: GameEvent['t'][] = [];
    g.step(FIXED_DT, { ...NO_CONTROLS, dig: true });
    for (let t = 0; t < 2; t += FIXED_DT) {
      // Hold the foe still so both passes cross it.
      e.x = 18.5;
      e.y = y + 1;
      g.step(FIXED_DT, NO_CONTROLS);
      events.push(...g.drainEvents().map((ev) => ev.t));
    }
    expect(events.filter((t) => t === 'enemyhit').length).toBe(2);
  });

  it('has only one blade in the air, and clangs home early off a wall', () => {
    const { g, y } = room();
    for (let dy = -5; dy <= 0; dy++) g.world.set(17, y + dy, T.METAL);
    g.step(FIXED_DT, { ...NO_CONTROLS, dig: true });
    for (let i = 0; i < 30; i++) {
      g.step(FIXED_DT, { ...NO_CONTROLS, dig: true });
      expect(g.shots.length).toBeLessThanOrEqual(1);
    }
    g.shots = [];
    for (let i = 0; i < 30; i++) g.step(FIXED_DT, NO_CONTROLS);
    const r = throwOnce(g);
    expect(r.reach).toBeLessThan(2.6);
    expect(r.events).toContain('glaivecatch');
    expect(r.seconds).toBeLessThan(GLAIVE.life);
  });
});
