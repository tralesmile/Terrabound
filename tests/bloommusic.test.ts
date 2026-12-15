import { describe, expect, it } from 'vitest';
import { BEATS_PER_BAR, BLOOM_SCALE, composeBar, midiToFreq, tempo, type Mood } from '../src/platform/composer';

describe('bloom music mood', () => {
  const m: Mood = { biome: 0, layer: 1, night: false, boss: false, bloom: true };

  it('is slow, deterministic and distinct from the plain mood', () => {
    expect(tempo(m)).toBe(62);
    for (let bar = 0; bar < 8; bar++) {
      expect(composeBar(m, bar)).toEqual(composeBar(m, bar));
      expect(composeBar(m, bar)).not.toEqual(composeBar({ ...m, bloom: false }, bar));
    }
  });

  it('beats like a heart, stays in its scale and never drums', () => {
    const allowed = new Set<number>();
    for (let o = -5; o < 6; o++) for (const s of BLOOM_SCALE.steps) allowed.add(Math.round(midiToFreq(BLOOM_SCALE.root - 2 + s + o * 12) * 100));
    for (let bar = 0; bar < 16; bar++) {
      const a = composeBar(m, bar);
      expect(a.some((n) => n.voice === 'drum')).toBe(false);
      expect(a.filter((n) => n.voice === 'bass').length).toBe(2);
      for (const n of a) {
        expect(n.beat).toBeLessThan(BEATS_PER_BAR);
        expect(allowed.has(Math.round(n.freq * 100))).toBe(true);
      }
    }
  });

  it('a boss fight overrides it', () => {
    expect(tempo({ ...m, boss: true })).toBe(132);
  });
});
