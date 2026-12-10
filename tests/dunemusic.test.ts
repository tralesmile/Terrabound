import { describe, expect, it } from 'vitest';
import { BEATS_PER_BAR, DUNE_SCALE, composeBar, midiToFreq, tempo, type Mood } from '../src/platform/composer';

describe('dune sea music mood', () => {
  const m: Mood = { biome: 3, layer: 1, night: false, boss: false, dunes: true };

  it('has its own slower tempo and is deterministic and distinct', () => {
    expect(tempo(m)).toBe(72);
    for (let bar = 0; bar < 8; bar++) {
      expect(composeBar(m, bar)).toEqual(composeBar(m, bar));
      expect(composeBar(m, bar)).not.toEqual(composeBar({ ...m, dunes: false }, bar));
    }
  });

  it('holds a root drone, blows wind gusts and plays a falling phrase every other bar', () => {
    const allowed = new Set<number>();
    for (let o = -4; o < 6; o++) for (const s of DUNE_SCALE.steps) for (const sh of [0, -2, -4]) allowed.add(Math.round(midiToFreq(DUNE_SCALE.root + sh + s + o * 12) * 100));
    for (let bar = 0; bar < 16; bar++) {
      const a = composeBar(m, bar);
      const bass = a.filter((n) => n.voice === 'bass');
      expect(bass.length).toBe(1);
      expect(bass[0].len).toBe(BEATS_PER_BAR);
      const gusts = a.filter((n) => n.voice === 'drum');
      expect(gusts.length).toBe(bar % 2 ? 2 : 1);
      for (const g of gusts) {
        expect(g.len).toBeGreaterThan(1); // long enough to swell like wind, not tick like a hat
        expect(g.freq).toBeGreaterThan(1000); // noise path
        expect(g.vol).toBeLessThan(0.04);
      }
      const lead = a.filter((n) => n.voice === 'lead');
      if (bar % 2) expect(lead.length).toBe(0);
      else {
        expect(lead.length).toBeGreaterThanOrEqual(3);
        for (let i = 1; i < lead.length; i++) expect(lead[i].freq).toBeLessThan(lead[i - 1].freq);
      }
      for (const n of a) {
        expect(n.beat).toBeGreaterThanOrEqual(0);
        expect(n.beat + Math.min(n.len, 1)).toBeLessThanOrEqual(BEATS_PER_BAR + 0.5);
        expect(n.beat).toBeLessThan(BEATS_PER_BAR);
        if (n.voice !== 'drum') expect(allowed.has(Math.round(n.freq * 100))).toBe(true);
      }
    }
  });

  it('a boss fight overrides the dune mood', () => {
    const boss = { ...m, boss: true };
    expect(tempo(boss)).toBe(132);
    expect(composeBar(boss, 0).some((n) => n.voice === 'drum' && n.freq === 60)).toBe(true);
  });
});
