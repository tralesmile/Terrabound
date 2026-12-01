import { describe, expect, it } from 'vitest';
import { FIXED_DT, Game, NO_CONTROLS, type GameEvent } from '../src/sim/game';
import { ENEMIES, makeEnemy, spawnableKinds } from '../src/sim/enemies';
import { SNATCH, snatchPick, stepSnatcher } from '../src/sim/snatcher';
import { defaultSave } from '../src/sim/save';
import { T } from '../src/sim/tiles';
import { B } from '../src/sim/biomes';
import { derive } from '../src/sim/upgrades';

/** The player in a long flat hall far from the pad with a snatcher `dx` tiles to the right. */
function hall(dx = 4, teach = false) {
  const save = defaultSave();
  save.met.push('snatcher');
  const g = new Game(save);
  const w = g.world;
  const x = Math.floor(w.padX) + 80;
  const y = Math.floor(w.padY) + 40;
  for (let i = -40; i <= 40; i++) {
    for (let yy = y - 4; yy < y; yy++) w.set(x + i, yy, T.AIR);
    w.set(x + i, y, T.METAL);
  }
  Object.assign(g.body, { x: x + 0.5, y, vx: 0, vy: 0 });
  g.carried = { iron_scrap: 7, copper_wire: 2, torch: 20 };
  const e = makeEnemy(1, 'snatcher', x + 0.5 + dx, y);
  if (teach) e.teach = true;
  g.enemies = [e];
  g.drainEvents();
  return { g, e };
}

function run(g: Game, seconds: number, until: (ev: GameEvent[]) => boolean = () => false): GameEvent[] {
  const out: GameEvent[] = [];
  for (let i = 0; i < seconds / FIXED_DT && !until(out); i++) {
    // Keep the run to this one creature.
    g.enemies = g.enemies.filter((o) => o.id === 1);
    g.step(FIXED_DT, NO_CONTROLS);
    out.push(...g.drainEvents());
  }
  return out;
}

const has = (t: GameEvent['t']) => (ev: GameEvent[]) => ev.some((e) => e.t === t);

describe('scrap snatcher', () => {
  it('lives only in the Rust Wastes, below its depth, and never hurts', () => {
    expect(spawnableKinds(40, B.WASTES)).toContain('snatcher');
    for (const b of [B.FROST, B.CRYSTAL, B.JUNGLE, B.ASH]) expect(spawnableKinds(40, b)).not.toContain('snatcher');
    expect(spawnableKinds(ENEMIES.snatcher.minDepth - 1, B.WASTES)).not.toContain('snatcher');
    expect(ENEMIES.snatcher.contact).toBe(0);
  });

  it('takes your most common material, a few at most, never kit', () => {
    expect(snatchPick({ torch: 99, iron_scrap: 7, copper_wire: 2 })).toEqual({ item: 'iron_scrap', n: SNATCH.take });
    expect(snatchPick({ crystal: 1 })).toEqual({ item: 'crystal', n: 1 });
    expect(snatchPick({ torch: 5 })).toBeNull();
    expect(snatchPick({})).toBeNull();
  });

  it('shows its tell before it can take anything', () => {
    const { g } = hall(3);
    const early = run(g, SNATCH.windup - 0.05);
    expect(early.some((ev) => ev.t === 'snatcheye')).toBe(true);
    expect(g.carried.iron_scrap).toBe(7);
  });

  it('grabs on the dash, then runs away, with no damage', () => {
    const { g, e } = hall(4);
    const hp = g.hp;
    const ev = run(g, 3, has('snatch'));
    expect(ev.find((v) => v.t === 'snatch')).toMatchObject({ item: 'iron_scrap', n: 3 });
    expect(g.carried).toMatchObject({ iron_scrap: 4, copper_wire: 2, torch: 20 });
    expect(e.sack).toEqual({ item: 'iron_scrap', n: 3 });
    const from = Math.abs(e.x - g.body.x);
    run(g, 1);
    expect(Math.abs(e.x - g.body.x)).toBeGreaterThan(from + 2);
    expect(g.hp).toBe(hp);
  });

  it('is slower than the suit, so a chase can be won', () => {
    expect(SNATCH.flee).toBeLessThan(derive(defaultSave().upgrades).speed);
  });

  it('a destroyed one spills the sack', () => {
    const { g, e } = hall(4);
    run(g, 3, has('snatch'));
    e.hp = 0;
    const ev = run(g, 0.4);
    expect(ev.find((v) => v.t === 'snatchback')).toMatchObject({ item: 'iron_scrap', n: 3 });
    // Spilled on the floor or already magnetted back: nothing is lost.
    const loose = g.drops.reduce((n, d) => n + (d.item === 'iron_scrap' ? d.n : 0), 0);
    expect((g.carried.iron_scrap ?? 0) + loose).toBeGreaterThanOrEqual(7);
  });

  it('gets away for good if left alone', () => {
    const { g } = hall(4);
    run(g, 3, has('snatch'));
    const ev = run(g, SNATCH.escape + 1, has('snatchgone'));
    expect(has('snatchgone')(ev)).toBe(true);
    expect(g.enemies).toHaveLength(0);
    expect(g.carried.iron_scrap).toBe(4);
  });

  it('bolts back past you when cornered against a tall wall', () => {
    const { g, e } = hall(3);
    run(g, 3, has('snatch'));
    const wx = Math.floor(e.x) + e.dir * 3;
    for (let y = g.body.y - 4; y < g.body.y; y++) g.world.set(wx, y, T.METAL);
    const away = e.dir;
    let turned = false;
    for (let i = 0; i < 120 && !turned; i++) {
      run(g, FIXED_DT);
      turned = e.dir === -away;
    }
    expect(turned).toBe(true);
  });

  it('an empty pack does not tempt it', () => {
    const { g } = hall(4);
    g.carried = { torch: 3 };
    const ev = run(g, 3);
    expect(ev.some((v) => v.t === 'snatcheye')).toBe(false);
    expect(g.carried.torch).toBe(3);
  });

  it('the first one you meet fumbles its first grab', () => {
    const { g, e } = hall(4, true);
    run(g, 2.5);
    expect(g.carried.iron_scrap).toBe(7);
    expect(e.sack).toBeUndefined();
  });

  it('a hit spoils the dash', () => {
    const e = makeEnemy(1, 'snatcher', 0, 0);
    e.dashT = 0.1;
    e.iframes = 0.1;
    expect(stepSnatcher(e, FIXED_DT, 3, 0, true, true)).toBe('hold');
    expect(e.dashT).toBeUndefined();
    expect(e.snatchCd).toBe(SNATCH.cooldown);
  });
});
