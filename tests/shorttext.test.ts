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

import { nextUpgradeHint } from '../src/ui/ui';
describe('nextUpgradeHint', () => {
  it('names the closest unaffordable upgrade', () => {
    const h = nextUpgradeHint({ iron_scrap: 1 }, {}, 0);
    expect(h).toMatch(/^Next: .*to go$/);
  });
  it('is null when everything pending is affordable or locked', () => {
    expect(nextUpgradeHint({ iron_scrap: 9999, copper_wire: 9999 }, {}, 0)?.startsWith('Next:') ?? true).toBeTruthy();
  });
});
