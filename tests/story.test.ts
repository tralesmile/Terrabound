import { describe, expect, it } from 'vitest';
import { BOSSES, BOSS_IDS, FINAL_BOSS, GATE_BOSSES } from '../src/sim/bosses';
import { BOSS_BEATS, HOLLOW_RADIO, introCard, outroCard } from '../src/sim/story';
import { STORY_LIFE, storyAlpha, storyLayout } from '../src/ui/storycard';

describe('boss story cards', () => {
  it('every boss has two short intro lines and a restored line', () => {
    for (const id of BOSS_IDS) {
      const card = introCard(id, BOSSES[id].name);
      expect(card.title).toBe(BOSSES[id].name.toUpperCase());
      expect(card.lines).toHaveLength(2);
      for (const line of [...card.lines, BOSS_BEATS[id].restored]) {
        expect(line.length, line).toBeGreaterThan(0);
        expect(line.length, line).toBeLessThanOrEqual(60);
      }
    }
  });

  it('the Hollow grows less sure with each new subsystem, whatever order they fall in', () => {
    expect(HOLLOW_RADIO).toHaveLength(GATE_BOSSES.length);
    const order = [...GATE_BOSSES].reverse();
    const said = order.map((id, i) => outroCard(id, true, order.slice(0, i + 1))!.lines[1]);
    expect(new Set(said.slice(0, HOLLOW_RADIO.length)).size).toBe(Math.min(said.length, HOLLOW_RADIO.length));
    expect(said[0]).toContain(HOLLOW_RADIO[0]);
    expect(said.at(-1)).toContain(HOLLOW_RADIO.at(-1)!);
    for (const s of HOLLOW_RADIO) expect(s.length).toBeLessThanOrEqual(60);
  });

  it('the story never replays on a repeat win, and the final boss ends the loop', () => {
    expect(outroCard('colossus', false, ['colossus'])).toBeNull();
    expect(outroCard(FINAL_BOSS, true, BOSS_IDS)!.title).toBe('THE LOOP ENDS');
  });

  it('fades in, holds, and leaves', () => {
    expect(storyAlpha(0)).toBe(0);
    expect(storyAlpha(STORY_LIFE / 2)).toBe(1);
    expect(storyAlpha(STORY_LIFE)).toBe(0);
  });

  it('fits a narrow phone above the bar, with a touch-sized close box inside it', () => {
    const u = 13;
    const L = storyLayout(390, u, 700, 900, 4);
    expect(L.x).toBeGreaterThanOrEqual(0);
    expect(L.x + L.w).toBeLessThanOrEqual(390);
    expect(L.y + L.h).toBeLessThan(700);
    expect(L.rowY.at(-1)!).toBeLessThan(L.y + L.h);
    expect(L.close.x + L.close.s).toBeCloseTo(L.x + L.w);
    expect(L.close.s).toBeGreaterThanOrEqual(24);
  });
});
