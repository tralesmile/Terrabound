import { describe, expect, it } from 'vitest';
import { FIXED_DT, Game, NO_CONTROLS, type GameEvent } from '../src/sim/game';
import { ENEMIES, makeEnemy, stepEnemy, type EnemyKind } from '../src/sim/enemies';
import { parseSave, serializeSave } from '../src/sim/save';
import { BIOME_IDS } from '../src/sim/biomes';
import { BODY_H } from '../src/sim/physics';
import { WARDEN_FORMS, wardenForm, wardenReaches, type WardenForm } from '../src/sim/wardenmove';
import { ELITES, ELITE_MODS, ELITE_ODDS, eliteEligible, eliteLoot, eliteNotice, makeElite, rollElite, rollWarden, WARDEN_ODDS, WARDEN_PULSE, pulseShare, stepWardenPulse } from '../src/sim/elite';
import { defaultSave } from '../src/sim/save';
import { World } from '../src/sim/world';
import { T } from '../src/sim/tiles';

const KINDS = Object.keys(ENEMIES) as EnemyKind[];

describe('elite rules', () => {
  it('only twists a kind already met, and never wildlife, gnats, nests or mimics', () => {
    expect(eliteEligible('crawler', [])).toBe(false);
    expect(eliteEligible('crawler', ['crawler'])).toBe(true);
    for (const k of ['hare', 'gnat', 'nest', 'mimic'] as EnemyKind[]) expect(eliteEligible(k, KINDS)).toBe(false);
  });

  it('the told odds are the real odds, split across every modifier', () => {
    const n = 48000;
    const seen: Record<string, number> = {};
    for (let i = 0; i < n; i++) {
      const m = rollElite((i + 0.5) / n);
      if (m) seen[m] = (seen[m] ?? 0) + 1;
    }
    expect(Object.values(seen).reduce((a, b) => a + b, 0)).toBe(n / ELITE_ODDS);
    for (const m of ELITE_MODS) expect(seen[m]).toBe(n / ELITE_ODDS / ELITE_MODS.length);
    expect(eliteNotice('crawler', 'plated')).toContain(`1 in ${ELITE_ODDS}`);
    for (const k of KINDS) for (const m of ELITE_MODS) expect(eliteNotice(k, m).length).toBeLessThanOrEqual(90);
  });

  it('always pays better than the plain creature', () => {
    for (const m of ELITE_MODS) {
      const out = eliteLoot([['iron_scrap', 1]], m);
      expect(out).toContainEqual(['iron_scrap', 2]);
      expect(out).toContainEqual(['crystal', ELITES[m].crystal]);
      expect(ELITES[m].hp).toBeGreaterThan(1);
    }
  });

  it('never wears a warning colour', () => {
    const warnings = ['#ffcf4a', '#ffb02a', '#ff4a3a', '#9aff3a'];
    const rgb = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
    for (const m of ELITE_MODS) {
      for (const w of warnings) {
        const d = Math.hypot(...rgb(ELITES[m].color).map((v, i) => v - rgb(w)[i]));
        expect(d, `${m} vs ${w}`).toBeGreaterThan(90);
      }
    }
    expect(new Set(ELITE_MODS.map((m) => ELITES[m].color)).size).toBe(ELITE_MODS.length);
  });

  it('a swift one covers more ground; a plated one has more health', () => {
    const w = new World(80, 40, 3);
    for (let y = 0; y < 40; y++) for (let x = 0; x < 80; x++) w.set(x, y, y >= 30 ? T.BEDROCK : T.AIR);
    const plain = makeEnemy(1, 'crawler', 20.5, 30);
    const fast = makeEnemy(2, 'crawler', 20.5, 30);
    makeElite(fast, 'swift');
    for (let i = 0; i < 60; i++) {
      stepEnemy(w, plain, FIXED_DT, 26, 30);
      stepEnemy(w, fast, FIXED_DT, 26, 30);
    }
    expect(fast.x - 20.5).toBeGreaterThan((plain.x - 20.5) * 1.25);
    const tank = makeEnemy(3, 'crawler', 1, 1);
    makeElite(tank, 'plated');
    expect(tank.hp).toBeCloseTo(ENEMIES.crawler.hp * ELITES.plated.hp);
    expect(tank.maxHp).toBe(tank.hp);
  });
});

describe('elites in a dive', () => {
  const deep = (met: EnemyKind[]) => {
    const s = defaultSave();
    s.met = [...met];
    const g = new Game(s);
    g.body.y = g.world.padY + 40;
    return g;
  };
  const spawnMany = (g: Game, n: number) => {
    let elites = 0;
    let all = 0;
    for (let i = 0; i < n * 20 && all < n; i++) {
      g.enemies = [];
      const e = g.trySpawn();
      if (!e) continue;
      all++;
      if (e.elite) elites++;
      expect(e.maxHp).toBe(e.hp);
    }
    return { elites, all };
  };

  it('a new save never meets one; a veteran now and then does', () => {
    expect(spawnMany(deep([]), 300).elites).toBe(0);
    const r = spawnMany(deep(KINDS), 600);
    expect(r.all).toBeGreaterThan(200);
    expect(r.elites).toBeGreaterThan(r.all / ELITE_ODDS / 3);
    expect(r.elites).toBeLessThan((r.all / ELITE_ODDS) * 2.5);
  });

  it('is announced once with its odds, and pays out on death', () => {
    const g = deep(KINDS);
    for (let dx = -6; dx <= 6; dx++) for (let dy = 1; dy <= 3; dy++) g.world.set(Math.floor(g.body.x) + dx, Math.floor(g.body.y) - dy, T.AIR);
    g.drainEvents();
    const e = makeEnemy(7, 'crawler', g.body.x + 5, g.body.y);
    makeElite(e, 'hoarder');
    g.enemies = [e];
    const ev: GameEvent[] = [];
    for (let i = 0; i < 20; i++) {
      (g as unknown as { spawnCd: number }).spawnCd = 99;
      g.step(FIXED_DT, NO_CONTROLS);
      ev.push(...g.drainEvents());
    }
    expect(ev.filter((o) => o.t === 'elitespot')).toHaveLength(1);
    g.drops.length = 0;
    e.hp = 0;
    e.x += 20;
    g.step(FIXED_DT, NO_CONTROLS);
    const got = Object.fromEntries(g.drops.map((d) => [d.item, d.n]));
    expect(got.iron_scrap).toBe(2);
    expect(got.crystal).toBe(ELITES.hoarder.crystal);
  });
});

describe('warden mini-boss', () => {
  it('is rarer than elites, never part of the common roll, and pays far more', () => {
    expect(ELITE_MODS).not.toContain('warden');
    expect(WARDEN_ODDS).toBeGreaterThan(ELITE_ODDS);
    const n = 6000;
    let hits = 0;
    for (let i = 0; i < n; i++) if (rollWarden((i + 0.5) / n)) hits++;
    expect(hits).toBe(n / WARDEN_ODDS);
    expect(ELITES.warden.hp).toBeGreaterThan(ELITES.plated.hp);
    expect(ELITES.warden.crystal).toBeGreaterThan(ELITES.hoarder.crystal);
    expect(eliteLoot([['iron_scrap', 1]], 'warden')).toContainEqual(['crystal', ELITES.warden.crystal]);
    expect(eliteNotice('crawler', 'warden')).toContain(`1 in ${WARDEN_ODDS}`);
    expect(eliteNotice('crawler', 'warden').length).toBeLessThanOrEqual(110);
  });
  it('scales health when made', () => {
    const e = makeEnemy(1, 'crawler', 5, 5);
    const hp = e.hp;
    makeElite(e, 'warden');
    expect(e.hp).toBe(hp * ELITES.warden.hp);
    expect(e.maxHp).toBe(e.hp);
  });
});

describe('warden pulse', () => {
  const mk = (mod?: 'warden' | 'plated') => {
    const e = makeEnemy(1, 'crawler', 0, 0, 0);
    if (mod) makeElite(e, mod);
    return e;
  };
  it('only wardens pulse', () => {
    const e = mk('plated');
    expect(stepWardenPulse(e, 1, true)).toBe(false);
    expect(e.pulseT).toBeUndefined();
  });
  it('waits for the player, telegraphs, then lands once and rests', () => {
    const e = mk('warden');
    expect(stepWardenPulse(e, 0.1, false)).toBe(false);
    stepWardenPulse(e, 3, false); // opening grace runs out
    stepWardenPulse(e, 0.1, true); // the ring starts
    expect(e.pulseT).toBeGreaterThan(0);
    expect(pulseShare(e)).toBeGreaterThan(0);
    expect(e.pulsed).toBeFalsy();
    let planted = true;
    for (let i = 0; i < 20 && !e.pulsed; i++) planted = stepWardenPulse(e, 0.1, true);
    expect(planted).toBe(true);
    expect(e.pulsed).toBe(true);
    expect(e.pulseT).toBeUndefined();
    expect(e.pulseCd).toBe(WARDEN_PULSE.cooldown);
    e.pulsed = false;
    expect(stepWardenPulse(e, 0.5, true)).toBe(false);
  });
});

describe('warden shapes', () => {
  const hits = (form: WardenForm, dx: number, dy = 0): boolean => wardenReaches(form, 100, 50, 0.7, 100 + dx, 50 + dy);

  it('every surface biome has its own shape and a short, readable warning', () => {
    const forms = BIOME_IDS.map(wardenForm);
    expect(new Set(forms).size).toBe(BIOME_IDS.length);
    for (const f of forms) {
      expect(eliteNotice('snatcher', 'warden', f).length).toBeLessThanOrEqual(110);
      expect(eliteNotice('crawler', 'warden', f)).toContain(WARDEN_FORMS[f].dodge);
    }
  });

  it('rings hit inside their radius only', () => {
    for (const f of ['ring', 'chill', 'spore'] as const) {
      expect(hits(f, 2)).toBe(true);
      expect(hits(f, WARDEN_FORMS[f].reach + 0.2)).toBe(false);
    }
  });

  it('the ash wave runs far along the floor and a jump clears it', () => {
    expect(hits('wave', 5.5)).toBe(true);
    expect(hits('wave', -5.5)).toBe(true);
    expect(hits('wave', 6.5)).toBe(false);
    expect(hits('wave', 1, -1.2)).toBe(false);
  });

  it('crystal rays leave safe lanes between them', () => {
    // Level and straight overhead are rays; the middle of a gap between two rays is safe.
    expect(hits('shards', 4)).toBe(true);
    expect(hits('shards', 0, -3)).toBe(true);
    const a = Math.PI / 8;
    expect(hits('shards', 3.5 * Math.cos(a), -3.5 * Math.sin(a) + (BODY_H - 0.7) / 2)).toBe(false);
    // Below the floor line there are no rays.
    expect(hits('shards', 0, 3)).toBe(false);
  });

  it('the game applies the shape: a jumping player clears the wave, frost drains, spores linger', () => {
    const run = (form: WardenForm, lift: number) => {
      const g = new Game(defaultSave());
      const x = Math.floor(g.body.x) + 0.5;
      const y = g.world.padY + 40;
      for (let dx = -8; dx <= 8; dx++) for (let dy = 1; dy <= 6; dy++) g.world.set(Math.floor(x) + dx, y - dy, T.AIR);
      const e = makeEnemy(1, 'crawler', x + 2, y - 0.01, 0);
      makeElite(e, 'warden');
      e.form = form;
      g.body.x = x;
      g.body.y = y - 0.01 - lift;
      g.battery = 50;
      const hp = g.hp;
      g.resolvePulse(e);
      return { hurt: g.hp < hp, battery: g.battery, haze: e.hazeT };
    };
    expect(run('wave', 0).hurt).toBe(true);
    expect(run('wave', 2).hurt).toBe(false);
    expect(run('chill', 0).battery).toBe(50 - WARDEN_PULSE.drain);
    expect(run('ring', 0).battery).toBe(50);
    expect(run('spore', 0).haze).toBe(0);
  });
});

describe('warden trophies', () => {
  it('v34 saves load with an empty shelf and junk is dropped', () => {
    expect(parseSave(JSON.stringify({ v: 34 })).wardens).toEqual([]);
    expect(parseSave(JSON.stringify({ v: 35, wardens: ['wave', 'dragon', 'ring', 'wave', 7] })).wardens).toEqual(['ring', 'wave']);
    expect(parseSave(JSON.stringify({ v: 35, wardens: 'all' })).wardens).toEqual([]);
    const s = defaultSave();
    s.wardens = ['chill'];
    expect(parseSave(serializeSave(s)).wardens).toEqual(['chill']);
  });

  it('the first Warden of a shape beaten earns its cup, once', () => {
    const g = new Game(defaultSave());
    const kill = (id: number, form: WardenForm): void => {
      const e = makeEnemy(id, 'crawler', g.body.x + 6, g.body.y - 0.01, 0);
      makeElite(e, 'warden');
      e.form = form;
      e.hp = 0;
      g.enemies = [e];
      g.hitStop = 0;
      g.step(FIXED_DT, NO_CONTROLS);
    };
    // Away from the pad, where enemies live.
    g.body.x = g.world.padX + 40.5;
    kill(1, 'wave');
    kill(2, 'wave');
    expect(g.wardens).toEqual(['wave']);
    kill(3, 'ring');
    expect(g.wardens).toEqual(['ring', 'wave']);
  });
});
