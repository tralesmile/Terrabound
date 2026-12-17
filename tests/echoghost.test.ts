import { describe, expect, it } from 'vitest';
import { GHOST, leavesGhost, stepGhosts, type EchoGhost } from '../src/sim/echoghost';
import { FIXED_DT, Game, NO_CONTROLS } from '../src/sim/game';
import { makeEnemy } from '../src/sim/enemies';
import { defaultSave } from '../src/sim/save';
import { rebootCard } from '../src/sim/story';
import { T } from '../src/sim/tiles';

const eligible = (): number => {
  for (let id = 1; ; id++) if (leavesGhost({ id, kind: 'crawler' })) return id;
};
const open = { isSolid: () => false } as never;
const ghost = (over: Partial<EchoGhost> = {}): EchoGhost => ({ id: 1, kind: 'crawler', x: 5, y: 10, t: GHOST.life, ...over });

describe('echo afterimages', () => {
  it('only plain wild machines leave one, about a quarter of the time, and never twice', () => {
    let n = 0;
    for (let id = 1; id <= 2000; id++) if (leavesGhost({ id, kind: 'crawler' })) n++;
    expect(n / 2000).toBeGreaterThan(0.18);
    expect(n / 2000).toBeLessThan(0.32);
    const id = eligible();
    expect(leavesGhost({ id, kind: 'crawler', echoed: true })).toBe(false);
    expect(leavesGhost({ id, kind: 'crawler', raid: true })).toBe(false);
    expect(leavesGhost({ id, kind: 'crawler', elite: 'warden' })).toBe(false);
    expect(leavesGhost({ id, kind: 'eel' })).toBe(false);
  });

  it('is broken by a touch, rebuilds when the time runs out, and sinks to the floor', () => {
    expect(stepGhosts(open, [ghost()], 5, 9.5, 0.01).grabbed).toHaveLength(1);
    expect(stepGhosts(open, [ghost({ t: 0.05 })], 40, 40, 0.1).rebuilt).toHaveLength(1);
    const g = ghost();
    expect(stepGhosts(open, [g], 40, 40, 0.5).left).toHaveLength(1);
    expect(g.y).toBeCloseTo(10 + GHOST.sink * 0.5);
    const floored = ghost();
    stepGhosts({ isSolid: () => true } as never, [floored], 40, 40, 0.5);
    expect(floored.y).toBe(10);
  });

  /** A rebooted game with a doomed crawler far from the player, down in a carved room. */
  const rigged = (rebooted: boolean): Game => {
    const save = defaultSave(11);
    save.bosses = ['warden'];
    const g = new Game(save);
    if (rebooted) expect(g.startReboot()).toBe(true);
    const y = g.world.padY + 20;
    for (let dy = -4; dy <= 0; dy++) for (let x = 10; x < 40; x++) g.world.set(x, y + dy, T.AIR);
    for (let x = 10; x < 40; x++) g.world.set(x, y + 1, T.METAL);
    g.body = { x: 14.5, y: y + 1, vx: 0, vy: 0, onGround: true };
    const e = makeEnemy(eligible(), 'crawler', 30.5, y + 1);
    e.hp = 0;
    g.enemies = [e];
    g.step(FIXED_DT, NO_CONTROLS);
    return g;
  };

  it('rises from a kill only in a rebooted world', () => {
    expect(rigged(false).ghosts).toHaveLength(0);
    expect(rigged(true).ghosts).toHaveLength(1);
  });

  it('rebuilds the same machine, which leaves no second afterimage', () => {
    const g = rigged(true);
    for (let i = 0; i < Math.ceil(GHOST.life * 60) + 2; i++) g.step(FIXED_DT, NO_CONTROLS);
    expect(g.ghosts).toHaveLength(0);
    const back = g.enemies.find((e) => e.echoed);
    expect(back?.kind).toBe('crawler');
    expect(back!.hp).toBeGreaterThan(0);
  });

  it('pays an echo shard when touched', () => {
    const g = rigged(true);
    const gh = g.ghosts[0];
    g.body.x = gh.x;
    g.body.y = gh.y;
    g.step(FIXED_DT, NO_CONTROLS);
    expect(g.ghosts).toHaveLength(0);
    for (let i = 0; i < 90; i++) g.step(FIXED_DT, NO_CONTROLS);
    expect(g.carried.echo ?? 0).toBeGreaterThan(0);
  });

  it('has a two-line reboot card', () => {
    expect(rebootCard().lines).toHaveLength(2);
  });
});
