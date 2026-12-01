import { afterEach, describe, expect, it } from 'vitest';
import { capLabel, forgetLayout, learnKey, learnLayout, loadLayout } from '../src/ui/keylayout';
import { promptKeys } from '../src/ui/keynames';
import { DEFAULT_KEYS } from '../src/sim/keys';

afterEach(forgetLayout);

describe('keycap names follow the keyboard', () => {
  it('shows the standard names until it learns otherwise', () => {
    expect(capLabel('KeyW')).toBe('W');
    expect(capLabel('ShiftLeft')).toBe('L-SHIFT');
  });

  it('names a French layout ZQSD from the browser layout map', () => {
    learnLayout(new Map([['KeyW', 'z'], ['KeyA', 'q'], ['KeyS', 's'], ['KeyD', 'd']]));
    expect(['KeyW', 'KeyA', 'KeyS', 'KeyD'].map(capLabel)).toEqual(['Z', 'Q', 'S', 'D']);
    expect(promptKeys(DEFAULT_KEYS, false).jump).toBe('Z');
  });

  it('learns from presses, and ignores dead keys, other scripts and keys that never vary', () => {
    learnKey('KeyW', 'z');
    learnKey('KeyA', 'Dead');
    learnKey('KeyD', 'в');
    learnKey('Space', ' ');
    learnKey('Digit1', '&');
    expect(capLabel('KeyW')).toBe('Z');
    expect(capLabel('KeyA')).toBe('A');
    expect(capLabel('KeyD')).toBe('D');
    expect(capLabel('Space')).toBe('SPACE');
    expect(capLabel('Digit1')).toBe('1');
  });

  it('survives a browser without the API, or one that refuses', () => {
    expect(() => loadLayout({})).not.toThrow();
    expect(() => loadLayout({ keyboard: { getLayoutMap: () => { throw new Error('no'); } } })).not.toThrow();
    expect(() => loadLayout({ keyboard: { getLayoutMap: () => Promise.reject(new Error('blocked')) } })).not.toThrow();
  });
});
