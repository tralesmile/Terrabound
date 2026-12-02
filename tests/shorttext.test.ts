import { describe, it, expect } from 'vitest';
import { shortText } from '../src/ui/ui';

describe('shortText', () => {
  it('names only what is missing', () => {
    expect(shortText({ iron_scrap: 1 }, { iron_scrap: 3 })).toBe('2 iron to go');
  });
  it('is empty when affordable', () => {
    expect(shortText({ iron_scrap: 5 }, { iron_scrap: 3 })).toBe('');
  });
});
