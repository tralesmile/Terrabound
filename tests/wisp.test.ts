import { describe, expect, it } from 'vitest';
import { FIXED_DT, Game, NO_CONTROLS } from '../src/sim/game';
import { GEAR, gearStats } from '../src/sim/gear';
import { makeEnemy } from '../src/sim/enemies';
import { WISP, callWisp, wispTarget, type Wisp } from '../src/sim/wisp';
import { defaultSave } from '../src/sim/save';
import { T } from '../src/sim/tiles';

describe('wisp staff', () => {
  it('is a ranged piece', () => {
    expect(GEAR.wisp_staff.slot).toBe('ranged');
    expect(gearStats({ ranged: 'wisp_staff' }).ranged).toBe('wisp');
  });

  it('keeps at most two wisps, fading the oldest', () => {
    const ws: Wisp[] = [];
    callWisp(ws, 1, 1);
    callWisp(ws, 2, 1);
    const gone = callWisp(ws, 3, 1);
    expect(ws.length).toBe(WISP.max);
    expect(gone?.x).toBe(1);
  });

  it('targets the nearest foe in range only', () => {
    const w: Wisp = { x: 0, y: 0, t: 0, cd: 0, ph: 0 };
    expect(wispTarget(w, [{ x: 20, y: 0 }])).toBeUndefined();
    expect(wispTarget(w, [{ x: 5, y: 0 }, { x: 2, y: 0 }])?.x).toBe(2);
  });

  it('a called wisp zaps a foe that comes near and fades', () => {
    const save = defaultSave(12);
    save.gear.owned.push('wisp_staff');
    save.gear.equip.ranged = 'wisp_staff';
    const g = new Game(save);
    const y = g.world.padY + 20;
    for (let dy = -6; dy <= 0; dy++) for (let x = 10; x < 40; x++) g.world.set(x, y + dy, T.AIR);
    for (let x = 10; x < 40; x++) g.world.set(x, y + 1, T.METAL);
    g.body.x = 20;
    g.body.y = y + 1;
    g.wisps.push({ x: 20, y: y - 1, t: 0, cd: 0, ph: 0 });
    const e = makeEnemy(1, 'crawler', 24, y + 1);
    g.enemies = [e];
    const hp = e.hp;
    for (let i = 0; i < 90; i++) g.step(FIXED_DT, NO_CONTROLS);
    expect(g.enemies.length === 0 || g.enemies[0].hp < hp).toBe(true);
    g.enemies = [];
    for (let i = 0; i < 60 * 26; i++) g.step(FIXED_DT, NO_CONTROLS);
    expect(g.wisps.length).toBe(0);
  });
});

describe('hive staff', () => {
  it('allows five wisps, each weaker than the Wisp staff', () => {
    const s = gearStats({ ranged: 'hive_staff' });
    expect(s.ranged).toBe('wisp');
    expect(s.wispMax).toBe(5);
    expect(gearStats({ ranged: 'wisp_staff' }).wispMax).toBe(0);
    expect(s.rangedDmg).toBeLessThan(gearStats({ ranged: 'wisp_staff' }).rangedDmg);
    const ws: Wisp[] = [];
    for (let i = 0; i < 6; i++) callWisp(ws, i, 0, s.wispMax);
    expect(ws.length).toBe(5);
    expect(ws[0].x).toBe(1);
  });
});

describe('lone star staff', () => {
  it('keeps one strong wisp, a new call replaces it', () => {
    const s = gearStats({ ranged: 'lone_star_staff' });
    expect(s.wispMax).toBe(1);
    expect(s.rangedDmg).toBeGreaterThan(gearStats({ ranged: 'wisp_staff' }).rangedDmg);
    const ws: Wisp[] = [];
    callWisp(ws, 0, 0, s.wispMax);
    callWisp(ws, 5, 0, s.wispMax);
    expect(ws.length).toBe(1);
    expect(ws[0].x).toBe(5);
  });
});

describe('trio staff', () => {
  it('keeps three wisps between hive and wisp staff damage', () => {
    const s = gearStats({ ranged: 'trio_staff' });
    expect(s.wispMax).toBe(3);
    expect(s.rangedDmg).toBeGreaterThan(gearStats({ ranged: 'hive_staff' }).rangedDmg);
    expect(s.rangedDmg).toBeGreaterThan(gearStats({ ranged: 'wisp_staff' }).rangedDmg);
    const ws: Wisp[] = [];
    for (let i = 0; i < 4; i++) callWisp(ws, i, 0, s.wispMax);
    expect(ws.length).toBe(3);
  });
});

describe('gale staff', () => {
  it('keeps four quick wisps', () => {
    const s = gearStats({ ranged: 'gale_staff' });
    expect(s.wispMax).toBe(4);
    expect(s.rangedCd).toBeLessThan(gearStats({ ranged: 'trio_staff' }).rangedCd);
    const ws: Wisp[] = [];
    for (let i = 0; i < 6; i++) callWisp(ws, i, 0, s.wispMax);
    expect(ws.length).toBe(4);
  });
});

describe('duo staff', () => {
  it('keeps two steady wisps', () => {
    const s = gearStats({ ranged: 'duo_staff' });
    expect(s.wispMax).toBe(2);
    expect(s.rangedDmg).toBeGreaterThan(gearStats({ ranged: 'trio_staff' }).rangedDmg);
    const ws: Wisp[] = [];
    for (let i = 0; i < 4; i++) callWisp(ws, i, 0, s.wispMax);
    expect(ws.length).toBe(2);
  });
});

describe('rivet hammer', () => {
  it('hits harder but slower than the knife', () => {
    const h = gearStats({ melee: 'rivet_hammer' });
    const k = gearStats({ melee: 'hunter_knife' });
    expect(h.meleeDmg).toBeGreaterThan(k.meleeDmg);
    expect(h.meleeCd).toBeGreaterThan(k.meleeCd);
  });
});

describe('cutlass', () => {
  it('sits between the knife and the axe', () => {
    const c = gearStats({ melee: 'cutlass' });
    expect(c.meleeDmg).toBeGreaterThan(gearStats({ melee: 'hunter_knife' }).meleeDmg);
    expect(c.meleeDmg).toBeLessThan(gearStats({ melee: 'plasma_axe' }).meleeDmg);
  });
});

describe('sidewinder', () => {
  it('is a mid-rate pulse sidearm between needler and longshot', () => {
    const s = gearStats({ ranged: 'sidewinder' });
    expect(s.rangedDmg).toBeGreaterThan(gearStats({ ranged: 'needler' }).rangedDmg);
    expect(s.rangedDmg).toBeLessThan(gearStats({ ranged: 'longshot' }).rangedDmg);
    expect(s.rangedCd).toBeGreaterThan(gearStats({ ranged: 'needler' }).rangedCd);
  });
});

describe('hailer', () => {
  it('is a faster, lighter scatter than the scatter gun', () => {
    const h = gearStats({ ranged: 'hailer' });
    const g = gearStats({ ranged: 'scatter_gun' });
    expect(h.ranged).toBe('scatter');
    expect(h.rangedCd).toBeLessThan(g.rangedCd);
    expect(h.rangedDmg).toBeLessThan(g.rangedDmg);
  });
});

describe('stinger', () => {
  it('is the fastest, lightest melee with short reach', () => {
    const s = gearStats({ melee: 'stinger' });
    const c = gearStats({ melee: 'cutlass' });
    expect(s.meleeCd).toBeLessThan(c.meleeCd);
    expect(s.meleeDmg).toBeLessThan(c.meleeDmg);
    expect(s.meleeRange).toBeLessThan(c.meleeRange);
  });
});

describe('pike', () => {
  it('has the longest reach of the melee weapons and is slow', () => {
    const p = gearStats({ melee: 'pike' });
    const a = gearStats({ melee: 'arc_spear' });
    expect(p.meleeRange).toBeGreaterThan(a.meleeRange);
    expect(p.meleeCd).toBeGreaterThan(a.meleeCd);
  });
});

describe('bolter', () => {
  it('is a heavier, slower pulse than the sidewinder', () => {
    const b = gearStats({ ranged: 'bolter' });
    const w = gearStats({ ranged: 'sidewinder' });
    expect(b.ranged).toBe('pulse');
    expect(b.rangedDmg).toBeGreaterThan(w.rangedDmg);
    expect(b.rangedCd).toBeGreaterThan(w.rangedCd);
  });
});
