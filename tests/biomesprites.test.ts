import { describe, expect, it } from 'vitest';
import { ENEMY_ART_UNIT, ENEMY_FRAMES, ENEMY_LOOKS, ENEMY_W, PAL, raiderRemap } from '../src/render/sprites';
import { eyeOffset } from '../src/render/foefx';
import { ENEMIES } from '../src/sim/enemies';

const NATIVES = ['husk', 'sandworm', 'capling', 'heap', 'snatcher', 'siphon', 'lobber', 'ram', 'puffer', 'snare', 'vine', 'mite', 'ember', 'hulk', 'leaper', 'hare', 'hog', 'goat', 'lizard'] as const;

describe('biome natives and wildlife have their own sprites', () => {
  it('each sprite is about as tall as its hitbox', () => {
    for (const k of ['hare', 'hog', 'goat', 'lizard'] as const) {
      const tall = ENEMY_FRAMES[ENEMY_LOOKS[k].sprite].rows[0].length * ENEMY_ART_UNIT * ENEMY_LOOKS[k].size;
      expect(Math.abs(tall - ENEMIES[k].h), k).toBeLessThanOrEqual(0.101);
    }
  });

  it('each uses a sprite no other enemy uses', () => {
    for (const k of NATIVES) {
      const sharers = Object.entries(ENEMY_LOOKS).filter(([, l]) => l.sprite === ENEMY_LOOKS[k].sprite);
      expect(sharers.map(([n]) => n)).toEqual([k]);
    }
  });

  it('frames fit 16 px, share a height, use palette letters and move', () => {
    for (const k of NATIVES) {
      const set = ENEMY_FRAMES[ENEMY_LOOKS[k].sprite].rows;
      expect(new Set(set.map((f) => f.length)).size).toBe(1);
      for (const f of set) {
        for (const row of f) {
          expect(row.length).toBeLessThanOrEqual(ENEMY_W);
          for (const ch of row) if (ch !== ' ') expect(PAL[ch], `${k} '${ch}'`).toBeDefined();
        }
        // Feet or flame reach the bottom row, so nothing floats above the floor line.
        expect(f[f.length - 1].trim().length).toBeGreaterThan(0);
      }
      expect(new Set(set.map((f) => f.join('|'))).size).toBeGreaterThan(1);
    }
  });

  it('every one has a glowing eye on the facing side, and it flips with the body', () => {
    for (const k of NATIVES) {
      const right = eyeOffset(k, 0.4, 1)!;
      const left = eyeOffset(k, 0.4, -1)!;
      expect(right.x).toBeGreaterThan(0);
      expect(left.x).toBeLessThan(0);
    }
  });

  it('the shard mite still wears raider red (its sprite uses the shell letters)', () => {
    const letters = new Set(ENEMY_FRAMES.mite.rows[0].join(''));
    for (const ch of ['c', 'C', 'e', 'E']) {
      expect(letters.has(ch)).toBe(true);
      expect(raiderRemap('mite')[ch]).toBeDefined();
    }
  });
});
