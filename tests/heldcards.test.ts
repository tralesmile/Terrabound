import { describe, expect, it } from 'vitest';
import { HeldCards } from '../src/ui/heldcards';

describe('first-visit arrival cards', () => {
  it('wait for the first dig, then play once in order', () => {
    const seen: string[] = [];
    const held = new HeldCards(true);
    held.show(() => seen.push('a'));
    held.show(() => seen.push('b'));
    expect(seen).toEqual([]);
    held.release();
    expect(seen).toEqual(['a', 'b']);
    held.release();
    held.show(() => seen.push('c'));
    expect(seen).toEqual(['a', 'b', 'c']);
  });

  it('hold nothing for a returning player', () => {
    const seen: string[] = [];
    const held = new HeldCards(false);
    held.show(() => seen.push('a'));
    expect(seen).toEqual(['a']);
  });
});
