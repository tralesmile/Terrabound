import { describe, expect, it } from 'vitest';
import { FIXED_DT, Game, NO_CONTROLS } from '../src/sim/game';
import { GARDEN_MUSIC, gardenMood } from '../src/sim/spores';
import { BEATS_PER_BAR, FUNGAL_SCALE, composeBar, midiToFreq, tempo, type Mood } from '../src/platform/composer';
import { defaultSave } from '../src/sim/save';
import { T } from '../src/sim/tiles';

/** A bedrock-floored hall far from the pad with every wild cap nearby turned to rock. */
function hall(): { g: Game; x: number; y: number } {
  const g = new Game(defaultSave());
  const x = g.world.padX + 150;
  const y = g.world.padY + 40;
  for (let i = -50; i <= 50; i++) for (let yy = y - 30; yy <= y + 30; yy++) if (g.world.get(x + i, yy) === T.SPORE) g.world.set(x + i, yy, T.BEDROCK);
  for (let i = -45; i <= 45; i++) {
    for (let yy = y - 9; yy < y; yy++) g.world.set(x + i, yy, T.AIR);
    g.world.set(x + i, y, T.BEDROCK);
  }
  g.body.x = x + 0.5;
  g.body.y = y;
  g.enemies = [];
  return { g, x, y };
}

describe('fungal garden music mood', () => {
  it('starts only with enough caps close by', () => {
    const { g, x, y } = hall();
    expect(gardenMood(g.world, x + 0.5, y, false)).toBe(false);
    g.world.set(x + 4, y, T.SPORE);
    g.world.set(x + 5, y, T.SPORE);
    expect(gardenMood(g.world, x + 0.5, y, false)).toBe(false);
    g.world.set(x + 6, y, T.SPORE);
    expect(gardenMood(g.world, x + 0.5, y, false)).toBe(true);
  });

  it('holds while walking the edge, ends once no cap is near (hysteresis)', () => {
    const { g, x, y } = hall();
    for (const c of [0, 1, 2]) g.world.set(x + c, y, T.SPORE);
    // Just outside the enter ring: off if it was off, still on if it was on.
    const edge = x + 2 + GARDEN_MUSIC.enter + 3;
    expect(gardenMood(g.world, edge + 0.5, y, false)).toBe(false);
    expect(gardenMood(g.world, edge + 0.5, y, true)).toBe(true);
    const far = x + GARDEN_MUSIC.leave + 4;
    expect(gardenMood(g.world, far + 0.5, y, true)).toBe(false);
  });

  it('the game flag follows the player into and out of a garden', () => {
    const { g, x, y } = hall();
    for (const c of [3, 4, 5, 6]) g.world.set(x + c, y, T.SPORE);
    for (let i = 0; i < Math.round(0.6 / FIXED_DT); i++) g.step(FIXED_DT, NO_CONTROLS);
    expect(g.inGarden).toBe(true);
    g.body.x = x - 30.5;
    for (let i = 0; i < Math.round(0.6 / FIXED_DT); i++) g.step(FIXED_DT, NO_CONTROLS);
    expect(g.inGarden).toBe(false);
  });

  it('composes its own whole-tone bar: bouncing bass, echoed drips, slower tempo', () => {
    const m: Mood = { biome: 0, layer: 2, night: false, boss: false, fungal: true };
    const plain: Mood = { ...m, fungal: false };
    expect(tempo(m)).toBe(66);
    const allowed = new Set<number>();
    for (let o = -4; o < 6; o++) for (const s of FUNGAL_SCALE.steps) for (const sh of [0, -2, -4]) allowed.add(Math.round(midiToFreq(FUNGAL_SCALE.root + sh + s + o * 12) * 100));
    let echoes = 0;
    for (let bar = 0; bar < 16; bar++) {
      const a = composeBar(m, bar);
      expect(a).toEqual(composeBar(m, bar));
      expect(a).not.toEqual(composeBar(plain, bar));
      const bass = a.filter((n) => n.voice === 'bass');
      expect(bass.length).toBe(4);
      expect(bass[1].freq / bass[0].freq).toBeCloseTo(2, 5);
      const lead = a.filter((n) => n.voice === 'lead');
      expect(lead.length).toBeLessThanOrEqual(6);
      for (const n of lead) if (lead.some((o) => o.beat === n.beat - 0.5 && o.freq === n.freq && o.vol > n.vol)) echoes++;
      for (const n of a) {
        expect(n.beat).toBeGreaterThanOrEqual(0);
        expect(n.beat).toBeLessThan(BEATS_PER_BAR);
        expect(n.vol).toBeLessThanOrEqual(0.2);
        expect(allowed.has(Math.round(n.freq * 100))).toBe(true);
      }
    }
    expect(echoes).toBeGreaterThan(4);
    // A boss fight overrides the garden mood.
    expect(composeBar({ ...m, boss: true }, 0)).toEqual(composeBar({ ...plain, boss: true }, 0));
  });
});

describe('area title card', async () => {
  const { AREA_TITLE, AreaTitle } = await import('../src/ui/areatitle');
  it('fades in, holds, fades out, then goes idle', () => {
    const t = new AreaTitle();
    expect(t.alpha()).toBe(0);
    expect(t.show('Fungal Caverns', 'x', '#fff')).toBe(true);
    t.tick(AREA_TITLE.fadeIn / 2);
    expect(t.alpha()).toBeCloseTo(0.5, 5);
    t.tick(AREA_TITLE.fadeIn);
    expect(t.alpha()).toBe(1);
    t.tick(AREA_TITLE.hold + AREA_TITLE.fadeOut);
    expect(t.alpha()).toBe(0);
    expect(t.age).toBe(-1);
  });
  it('does not repeat the same name within the cooldown, but other names show', () => {
    const t = new AreaTitle();
    t.show('Fungal Caverns', '', '#fff');
    t.tick(10);
    expect(t.show('Fungal Caverns', '', '#fff')).toBe(false);
    expect(t.show('Dune Sea', '', '#fff')).toBe(true);
    t.tick(AREA_TITLE.cooldown);
    expect(t.show('Fungal Caverns', '', '#fff')).toBe(true);
  });
});
