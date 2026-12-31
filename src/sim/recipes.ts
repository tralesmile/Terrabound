import type { Inventory, ItemId } from './tiles';

export interface Recipe {
  id: string;
  name: string;
  out: ItemId;
  qty: number;
  cost: Inventory;
  /** Fabricator upgrade level needed to make this (default 0). */
  fab?: number;
  /** Raids cleared needed (raid blueprint, raids.ts); default 0. */
  raids?: number;
  /** Meal: needs a cooking pot in the base (farming.ts). */
  pot?: boolean;
}

/** Fabricator recipes (base only). Inputs come from the stash, outputs go to the pack. */
export const RECIPES: Recipe[] = [
  { id: 'torch', name: 'Torch x2', out: 'torch', qty: 2, cost: { rust: 2, iron_scrap: 1 } },
  { id: 'bait', name: 'Bait x4 (faster bites, better catch)', out: 'bait', qty: 4, cost: { biomass: 1, rust: 1 } },
  { id: 'biotorch', name: 'Bio torch x3', out: 'torch', qty: 3, cost: { biomass: 3 } },
  { id: 'beacon_colossus', name: 'Scrap beacon (Junk Colossus)', out: 'beacon_colossus', qty: 1, cost: { iron_scrap: 12, copper_wire: 6, metal: 6 } },
  { id: 'beacon_vine', name: 'Vine beacon (Vine Queen)', out: 'beacon_vine', qty: 1, cost: { biomass: 20, crystal: 4, copper_wire: 6 } },
  { id: 'beacon_golem', name: 'Prism beacon (Crystal Golem)', out: 'beacon_golem', qty: 1, cost: { crystal: 14, metal: 8 } },
  { id: 'beacon_wyrm', name: 'Ember beacon (Ash Wyrm)', out: 'beacon_wyrm', qty: 1, cost: { crystal: 12, copper_wire: 14, metal: 10 } },
  { id: 'beacon_ai', name: 'Core key (The Hollow AI)', out: 'beacon_ai', qty: 1, cost: { core_shard: 10, plasma: 10, circuit: 10 } },
  { id: 'beacon_warden', name: 'Logic key (Logic Warden)', out: 'beacon_warden', qty: 1, cost: { circuit: 12, copper_wire: 12, crystal: 8 } },
  { id: 'beacon_titan', name: 'Frost beacon (Frost Titan)', out: 'beacon_titan', qty: 1, cost: { crystal: 20, metal: 16, copper_wire: 10 } },
  { id: 'ladder', name: 'Ladder x4', out: 'ladder', qty: 4, cost: { rust: 3, iron_scrap: 1 } },
  { id: 'scaffold', name: 'Scaffold x6', out: 'scaffold', qty: 6, cost: { rust: 4 } },
  { id: 'platform', name: 'Platform x4', out: 'platform', qty: 4, cost: { rust: 3 } },
  { id: 'door', name: 'Door x1', out: 'door', qty: 1, cost: { rust: 2, iron_scrap: 1 } },
  { id: 'wall', name: 'Back wall x6', out: 'wall', qty: 6, cost: { rust: 3 } },
  { id: 'plate', name: 'Metal plate x2', out: 'metal', qty: 2, cost: { iron_scrap: 3, rust: 2 }, fab: 1 },
  { id: 'solar', name: 'Solar cell x1', out: 'solar', qty: 1, cost: { metal: 2, crystal: 1 }, fab: 1 },
  { id: 'battery', name: 'Battery x1', out: 'battery', qty: 1, cost: { metal: 3, copper_wire: 1 }, fab: 1 },
  { id: 'miner', name: 'Miner rig x1', out: 'miner', qty: 1, cost: { metal: 3, copper_wire: 2 }, fab: 2 },
  { id: 'drone', name: 'Drone bay x1', out: 'drone', qty: 1, cost: { metal: 4, copper_wire: 3, crystal: 1 }, fab: 2 },
  { id: 'jump_pad', name: 'Jump pad x2', out: 'jump_pad', qty: 2, cost: { metal: 2, copper_wire: 2 }, fab: 1 },
  { id: 'spikes', name: 'Spike trap x2', out: 'spikes', qty: 2, cost: { iron_scrap: 3, metal: 1 }, fab: 1 },
  { id: 'reinforced', name: 'Reinforced wall x4', out: 'reinforced', qty: 4, cost: { metal: 3, iron_scrap: 2 }, fab: 1 },
  { id: 'shield', name: 'Shield wall x4', out: 'shield', qty: 4, cost: { metal: 4, crystal: 2, copper_wire: 2 }, fab: 1, raids: 6 },
  { id: 'turret', name: 'Turret x1', out: 'turret', qty: 1, cost: { metal: 4, copper_wire: 3, crystal: 1 }, fab: 2 },
  { id: 'table', name: 'Table x1', out: 'table', qty: 1, cost: { rust: 4, iron_scrap: 1 } },
  { id: 'bed', name: 'Bunk bed x1', out: 'bed', qty: 1, cost: { rust: 4, biomass: 2 } },
  { id: 'lamp', name: 'Lamp x2', out: 'lamp', qty: 2, cost: { iron_scrap: 1, crystal: 1 } },
  { id: 'screen', name: 'Wall screen x1', out: 'screen', qty: 1, cost: { metal: 1, copper_wire: 1 }, fab: 1 },
  { id: 'potplant', name: 'Potted plant x1', out: 'potplant', qty: 1, cost: { rust: 1, biomass: 2 } },
  { id: 'signal', name: 'Signal lamp x2 (flares when a plate nearby is stepped on)', out: 'signal', qty: 2, cost: { iron_scrap: 1, copper_wire: 1, crystal: 1 } },
  { id: 'strap', name: 'Snap trap x1 (springs shut when a plate nearby is stepped on)', out: 'strap', qty: 1, cost: { iron_scrap: 3, copper_wire: 1 } },
  { id: 'tdoor', name: 'Timer door x1 (opens when a plate nearby is stepped on, then closes)', out: 'tdoor', qty: 1, cost: { iron_scrap: 2, copper_wire: 1 } },
  { id: 'sgate', name: 'Signal gate x1 (a wall switch opens and closes it)', out: 'sgate', qty: 1, cost: { iron_scrap: 2, copper_wire: 1 } },
  { id: 'switch', name: 'Wall switch x1 (tap to latch nearby signal lamps on or off)', out: 'switch', qty: 1, cost: { iron_scrap: 1, copper_wire: 1 } },
  { id: 'shelf', name: 'Wall shelf x2 (decor: a room comfort point)', out: 'shelf', qty: 2, cost: { rust: 2, crystal: 1 } },
  { id: 'chair', name: 'Chair x2', out: 'chair', qty: 2, cost: { rust: 3 } },
  { id: 'window', name: 'Window x4', out: 'window', qty: 4, cost: { rust: 2, crystal: 1 } },
  { id: 'panel', name: 'Hull panel x4', out: 'panel', qty: 4, cost: { metal: 2 } },
  { id: 'hazard', name: 'Hazard block x4', out: 'hazard', qty: 4, cost: { metal: 2, iron_scrap: 1 } },
  { id: 'brick', name: 'Red brick x4', out: 'brick', qty: 4, cost: { rust: 4, iron_scrap: 1 } },
  { id: 'grate', name: 'Grate x4', out: 'grate', qty: 4, cost: { iron_scrap: 2 } },
  { id: 'neon_cyan', name: 'Cyan neon x2', out: 'neon_cyan', qty: 2, cost: { crystal: 1, copper_wire: 1 }, fab: 1 },
  { id: 'neon_pink', name: 'Pink neon x2', out: 'neon_pink', qty: 2, cost: { crystal: 1, copper_wire: 1, biomass: 1 }, fab: 1 },
  { id: 'wall_panel', name: 'Panel wall x4', out: 'wall_panel', qty: 4, cost: { metal: 1, rust: 1 } },
  { id: 'wall_brick', name: 'Brick wall x4', out: 'wall_brick', qty: 4, cost: { rust: 3 } },
  { id: 'wall_stripe', name: 'Stripe wall x4', out: 'wall_stripe', qty: 4, cost: { metal: 1, iron_scrap: 1 } },
  { id: 'hut_kit', name: 'Hut kit (furnished home)', out: 'hut_kit', qty: 1, cost: { rust: 14, metal: 6, biomass: 2, crystal: 1 } },
  { id: 'gravel', name: 'Gravel x6 (falls when unsupported)', out: 'gravel', qty: 6, cost: { rust: 2 } },
  { id: 'charge', name: 'Blast charge x2 (a blast or bolt lights it; chains)', out: 'charge', qty: 2, cost: { iron_scrap: 2, rust: 2 } },
  { id: 'zipline', name: 'Zipline anchor x2 (two with a clear run make a cable)', out: 'zipline', qty: 2, cost: { rust: 3, iron_scrap: 2, copper_wire: 1 } },
  { id: 'pressure_plate', name: 'Pressure plate x2 (stepped on, it lights charges nearby)', out: 'pressure_plate', qty: 2, cost: { iron_scrap: 2, copper_wire: 1 } },
  { id: 'cleanser', name: 'Cleanser x1 (eats Hollow bloom around it; dig it up to reuse)', out: 'cleanser', qty: 1, cost: { iron_scrap: 4, copper_wire: 2, crystal: 2 } },
  { id: 'aquarium', name: 'Aquarium x2', out: 'aquarium', qty: 2, cost: { crystal: 2, metal: 2, fish: 1 }, fab: 1 },
  { id: 'lift', name: 'Lift shaft x4', out: 'lift', qty: 4, cost: { metal: 2, copper_wire: 1 }, fab: 1 },
  { id: 'pot', name: 'Cooking pot x1', out: 'pot', qty: 1, cost: { rust: 4, iron_scrap: 2 } },
  { id: 'garage_kit', name: 'Garage kit (build vehicles)', out: 'garage_kit', qty: 1, cost: { metal: 16, iron_scrap: 10, copper_wire: 6 } },
  { id: 'chowder', name: 'Corn chowder (Charged)', out: 'chowder', qty: 1, cost: { glowcorn: 2, fish: 1 }, pot: true },
  { id: 'stew', name: 'Root stew (Sturdy)', out: 'stew', qty: 1, cost: { rustroot: 2, biomass: 1 }, pot: true },
  { id: 'curry', name: 'Ember curry (Sturdy)', out: 'curry', qty: 1, cost: { ashpepper: 2, rustroot: 1, fish: 1 }, pot: true },
  { id: 'tart', name: 'Berry tart (Swift)', out: 'tart', qty: 1, cost: { frostberry: 2, glowcorn: 1 }, pot: true },
  { id: 'sprinkler', name: 'Sprinkler x1', out: 'sprinkler', qty: 1, cost: { rust: 4, iron_scrap: 2 } },
  { id: 'banner', name: 'Banner x1', out: 'banner', qty: 1, cost: { biomass: 2, rust: 1 } },
  { id: 'smelter', name: 'Smelter x1', out: 'smelter', qty: 1, cost: { metal: 4, copper_wire: 2 }, fab: 2 },
];

export function recipeById(id: string): Recipe | undefined {
  return RECIPES.find((r) => r.id === id);
}
