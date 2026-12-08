/**
 * The card after a cleared raid (P12-C defence): what the base did on its own, what it cost and what it
 * paid, so building turrets and spikes is seen to work. Pure; the story card draws it.
 */
import type { StoryCard } from './story';
import { ITEMS, type Inventory, type ItemId } from './tiles';

export interface RaidOutcome {
  n: number;
  /** Raiders finished off by a turret shot or a spike trap. */
  turrets: number;
  spikes: number;
  chewed: number;
  secs: number;
  reward: Inventory;
}

export function raidCard(o: RaidOutcome): StoryCard {
  const rest = Math.max(0, o.n - o.turrets - o.spikes);
  const by = ([['turrets', o.turrets], ['spikes', o.spikes], ['you and drones', rest]] as const)
    .filter(([, k]) => k > 0)
    .map(([who, k]) => `${who} ${k}`);
  const hint = o.turrets + o.spikes === 0 ? '. Turrets and spikes can share the work' : '';
  const cost = o.chewed === 0 ? 'No blocks lost' : `${o.chewed} block${o.chewed === 1 ? '' : 's'} knocked loose, yours to rebuild`;
  const pay = Object.entries(o.reward)
    .filter(([, k]) => (k ?? 0) > 0)
    .map(([id, k]) => `+${k} ${ITEMS[id as ItemId].name.toLowerCase()}`);
  return {
    title: `BASE HELD  ${o.secs} s`,
    lines: [`${o.n} raider${o.n === 1 ? '' : 's'} down: ${by.join(', ')}${hint}`, [cost, pay.join(', ')].filter(Boolean).join('. ')],
  };
}
