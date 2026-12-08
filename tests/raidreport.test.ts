import { describe, expect, it } from 'vitest';
import { raidCard } from '../src/sim/raidreport';

const base = { n: 6, turrets: 3, spikes: 1, chewed: 0, secs: 41, reward: { metal: 3, crystal: 1 } };

describe('raid report card', () => {
  it('says who did the work, that nothing was lost and what it paid', () => {
    const c = raidCard(base);
    expect(c.title).toBe('BASE HELD  41 s');
    expect(c.lines[0]).toBe('6 raiders down: turrets 3, spikes 1, you and drones 2');
    expect(c.lines[1]).toMatch(/^No blocks lost\. \+3 .+, \+1 .+/);
  });

  it('nudges toward defences when none helped, and counts lost blocks', () => {
    const c = raidCard({ ...base, turrets: 0, spikes: 0, chewed: 2, reward: {} });
    expect(c.lines[0]).toContain('you and drones 6. Turrets and spikes can share the work');
    expect(c.lines[1]).toBe('2 blocks knocked loose, yours to rebuild');
  });
});
