import { describe, expect, it } from 'vitest';
import { FIXED_DT, Game, HITSTOP, NO_CONTROLS } from '../src/sim/game';
import { makeEnemy } from '../src/sim/enemies';
import { defaultSave } from '../src/sim/save';
import { daze, isOpen, OPENING, openingDamage } from '../src/sim/opening';
import { endRush, RAM } from '../src/sim/charger';
import { hapticFor } from '../src/platform/haptics';
import type { HitClass } from '../src/sim/hitfeel';

const setup = () => {
  const g = new Game(defaultSave());
  g.body.y = g.world.padY + 10;
  const e = makeEnemy(1, 'leaper', g.body.x + 2, g.body.y);
  e.hp = e.maxHp = 200;
  g.enemies = [e];
  g.drainEvents();
  return { g, e };
};

const hits = (g: Game) => g.drainEvents().flatMap((ev) => (ev.t === 'enemyhit' ? [ev] : []));

describe('opening hit on a dazed foe', () => {
  it('the first strike into a daze hits half again as hard with the strong freeze', () => {
    const { g, e } = setup();
    daze(e, 1);
    g.damageEnemy(e, 11, 1, 'melee');
    expect(e.hp).toBe(200 - openingDamage(11));
    expect(openingDamage(11)).toBe(17);
    expect(g.hitStop).toBeCloseTo(OPENING.stop);
    expect(OPENING.stop).toBeGreaterThan(HITSTOP);
    expect(hits(g)[0]).toMatchObject({ open: true, dmg: 17 });
  });

  it('only once per daze, and the next daze opens again', () => {
    const { g, e } = setup();
    daze(e, 1);
    g.damageEnemy(e, 10, 1, 'melee');
    expect(isOpen(e)).toBe(false);
    e.iframes = 0;
    g.damageEnemy(e, 10, 1, 'melee');
    expect(e.hp).toBe(200 - 15 - 10);
    daze(e, 1);
    expect(isOpen(e)).toBe(true);
  });

  it('a foe on its feet takes normal damage and no flag', () => {
    const { g, e } = setup();
    g.damageEnemy(e, 10, 1, 'melee');
    expect(e.hp).toBe(190);
    expect(hits(g)[0].open).toBeUndefined();
  });

  it('pets, drones and turrets neither get it nor use it up', () => {
    for (const cls of ['summon', 'defence'] as HitClass[]) {
      const { g, e } = setup();
      daze(e, 1);
      g.damageEnemy(e, 10, 1, cls);
      expect(e.hp).toBe(190);
      expect(isOpen(e)).toBe(true);
    }
  });

  it('a ram that crashes opens itself', () => {
    const e = makeEnemy(2, 'ram', 0, 0);
    e.openSpent = true;
    endRush(e, RAM.crash, true);
    expect(isOpen(e)).toBe(true);
  });

  it('a real pounce lands open', () => {
    const { g, e } = setup();
    const bx = Math.floor(g.body.x);
    const by = Math.floor(g.body.y);
    for (let x = bx - 2; x <= bx + 9; x++) {
      for (let y = by - 5; y < by; y++) g.world.set(x, y, 0);
      g.world.set(x, by, 3);
    }
    g.body.x = bx + 0.5;
    g.body.y = by;
    Object.assign(e, { x: bx + 5.5, y: by, crouchT: 0.5, leapX: bx + 1.5, leapY: by, dir: -1 });
    let open = false;
    for (let i = 0; i < 120 && !open; i++) {
      g.step(FIXED_DT, NO_CONTROLS);
      open = isOpen(e);
    }
    expect(open).toBe(true);
  });

  it('is felt on a phone', () => {
    expect(hapticFor({ t: 'enemyhit', x: 0, y: 0, dmg: 5, cls: 'ranged', open: true })).toBe(34);
  });
});
