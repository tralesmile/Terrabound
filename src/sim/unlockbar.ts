/**
 * How close the stash is to the next suit upgrade, for the dive report: even a poor dive should
 * move a visible bar. Pure.
 */
import { ITEM_IDS, type Inventory } from './tiles';
import { upgradesFor, type Levels } from './upgrades';

export interface UnlockBar {
  name: string;
  /** What buying it gives, e.g. "+60 battery". */
  desc: string;
  cost: Inventory;
  /** Cost items already in the stash. */
  have: number;
  /** Cost items in total. */
  need: number;
  /** How many of `have` arrived during this dive. */
  gained: number;
}

const toward = (stash: Inventory, cost: Inventory): number =>
  ITEM_IDS.reduce((a, id) => a + Math.min(stash[id] ?? 0, cost[id] ?? 0), 0);

/** The upgrade to show: the fullest bar among those this dive moved, else the fullest bar. */
export function unlockBar(before: Inventory, after: Inventory, levels: Levels, raids: number, rebooted = false): UnlockBar | null {
  let best: UnlockBar | null = null;
  const score = (b: UnlockBar): number => (b.gained > 0 ? 2 : 0) + b.have / b.need;
  for (const up of upgradesFor(rebooted)) {
    const lv = levels[up.id] ?? 0;
    if (lv >= up.maxLevel || raids < (up.needRaids?.(lv) ?? 0)) continue;
    const cost = up.cost(lv);
    const need = ITEM_IDS.reduce((a, id) => a + (cost[id] ?? 0), 0);
    const have = toward(after, cost);
    const bar: UnlockBar = { name: up.name, desc: up.desc, cost, have, need, gained: Math.max(0, have - toward(before, cost)) };
    if (!best || score(bar) > score(best)) best = bar;
  }
  return best;
}
