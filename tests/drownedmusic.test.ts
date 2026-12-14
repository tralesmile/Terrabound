import { describe, expect, it } from 'vitest';
import { BEATS_PER_BAR, DROWNED_SCALE, composeBar, midiToFreq, tempo, type Mood } from '../src/platform/composer';

describe('drowned hall music mood', () => {
  const m: Mood = { biome: 0, layer: 0, night: false, boss: false, drowned: true };

  it('is the slowest of the area moods, deterministic and distinct', () => {
    expect(tempo(m)).toBe(58);
    for (let bar = 0; bar < 8; bar++) {
      expect(composeBar(m, bar)).toEqual(composeBar(m, bar));
      expect(composeBar(m, bar)).not.toEqual(composeBar({ ...m, drowned: false }, bar));
    }
  });

  it('pings like sonar with two fading echoes and never drums', () => {
    const allowed = new Set<number>();
    for (let o = -4; o < 6; o++) for (const s of DROWNED_SCALE.steps) allowed.add(Math.round(midiToFreq(DROWNED_SCALE.root + s + o * 12) * 100));
    for (let bar = 0; bar < 16; bar++) {
      const a = composeBar(m, bar);
      expect(a.some((n) => n.voice === 'drum')).toBe(false);
      const ping = a.filter((n) => n.voice === 'lead').slice(0, 3);
      expect(new Set(ping.map((n) => n.freq)).size).toBe(1);
      expect(ping[1].vol).toBeLessThan(ping[0].vol);
      expect(ping[2].vol).toBeLessThan(ping[1].vol);
      expect(ping[1].beat - ping[0].beat).toBe(1);
      expect(a.filter((n) => n.voice === 'lead').length).toBe(bar % 2 ? 5 : 3);
      for (const n of a) {
        expect(n.beat).toBeGreaterThanOrEqual(0);
        expect(n.beat).toBeLessThan(BEATS_PER_BAR);
        expect(allowed.has(Math.round(n.freq * 100))).toBe(true);
      }
    }
  });

  it('a boss fight overrides it', () => {
    expect(tempo({ ...m, boss: true })).toBe(132);
    expect(composeBar({ ...m, boss: true }, 0).some((n) => n.voice === 'drum' && n.freq === 60)).toBe(true);
  });
});
