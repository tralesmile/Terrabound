/**
 * Craftable gear: weapons, armor, abilities and vehicles. Crafted once at the workshop, owned forever
 * (never lost on death), equipped one per slot. Pure data plus a stats aggregator.
 */
import type { Inventory } from './tiles';
import { sanitizePrefixes, type PrefixId } from './rarity';
import { setMods } from './sets';

export type GearSlot = 'melee' | 'ranged' | 'head' | 'body' | 'feet' | 'back' | 'vehicle' | 'pet' | 'acc';
/** One item each. Accessories ('acc') are not here: up to ACC_SLOTS of them are worn at once (GearSave.acc). */
export const GEAR_SLOTS: GearSlot[] = ['melee', 'ranged', 'head', 'body', 'feet', 'back', 'vehicle', 'pet'];
/** Accessory sockets (trinkets on the belt, Terraria-style accessories). */
export const ACC_SLOTS = 3;

export type RangedKind = 'pulse' | 'rail' | 'scatter' | 'bomb' | 'glaive' | 'mine' | 'turret' | 'wisp' | 'pup';

export interface GearStats {
  /** Fraction of damage blocked (summed, capped at 0.6). */
  armor: number;
  digMul: number;
  /** Extra light radius in tiles. */
  light: number;
  maxHp: number;
  /** Battery drain multiplier underground. */
  drainMul: number;
  airJumps: number;
  dash: boolean;
  jetpack: boolean;
  glider: boolean;
  /** Pickup magnet radius in tiles. */
  magnet: number;
  /** Pet that zaps nearby enemies (damage per zap, 0 = none). */
  petZap: number;
  meleeDmg: number;
  meleeRange: number;
  meleeCd: number;
  ranged: RangedKind;
  rangedDmg: number;
  rangedCd: number;
  /** Mod chips (mods.ts): every bolt pierces, bolts bounce off walls this many times, HP healed per melee hit. */
  pierce: boolean;
  bounces: number;
  leech: number;
  /** Echo edge: the swing strikes again a moment later for this share of its damage (0 = no echo). */
  echoStrike: number;
  /** Parry blade: seconds after a swing in which one hit is turned aside (0 = none). */
  parry: number;
  /** Summon staff: how many wisps may orbit at once (0 = the default of WISP.max). */
  wispMax: number;
}

export interface GearDef {
  name: string;
  slot: GearSlot;
  desc: string;
  cost: Inventory;
  /** Stat changes applied on top of the base stats. */
  mod: Partial<GearStats>;
  /** Only won from a boss (never crafted). */
  bossOnly?: boolean;
  /** Only offered in a rebooted world (reboot.ts). */
  reboot?: boolean;
  /** Built in a garage, not in the workshop. */
  garage?: boolean;
  /** Hand-tuned colours for the character (helmet, suit, boots, back item, vehicle body). */
  color: string;
  accent: string;
}

export type GearId =
  | 'energy_blade'
  | 'plasma_axe'
  | 'arc_spear'
  | 'hunter_knife'
  | 'parry_blade'
  | 'twin_blaster'
  | 'hunting_rifle'
  | 'pulse_pistol'
  | 'saw_glaive'
  | 'mine_layer'
  | 'turret_pod'
  | 'wisp_staff'
  | 'hive_staff'
  | 'lone_star_staff'
  | 'trio_staff'
  | 'gale_staff'
  | 'duo_staff'
  | 'rivet_hammer'
  | 'cutlass'
  | 'surge_ring'
  | 'ward_charm'
  | 'prospector_lens'
  | 'pup_whistle'
  | 'rail_rifle'
  | 'scatter_gun'
  | 'bomb_launcher'
  | 'scout_helm'
  | 'miner_helm'
  | 'plate_vest'
  | 'reactor_suit'
  | 'spring_boots'
  | 'dash_boots'
  | 'jetpack'
  | 'glider'
  | 'hoverbike'
  | 'sky_jet'
  | 'cargo_lifter'
  | 'buggy'
  | 'drill_tank'
  | 'junk_hammer'
  | 'thorn_whip'
  | 'prism_lance'
  | 'ember_cannon'
  | 'frost_core'
  | 'logic_repeater'
  | 'longshot'
  | 'needler'
  | 'sidewinder'
  | 'hailer'
  | 'stinger'
  | 'pike'
  | 'bolter'
  | 'ai_crown'
  | 'plasma_saber'
  | 'echo_edge'
  | 'core_plate'
  | 'circuit_visor'
  | 'trace_boots'
  | 'scout_bot'
  | 'glow_moth'
  | 'spark_pup'
  | 'magnet_ring'
  | 'vital_heart'
  | 'lamp_shard'
  | 'power_coil'
  | 'grip_gloves'
  | 'aegis_charm'
  | 'feather_charm'
  | 'scrap_core'
  | 'bloom_seed'
  | 'prism_eye'
  | 'ember_wing'
  | 'frost_heart'
  | 'logic_chip'
  | 'null_core'
  | 'ridge_helm'
  | 'plasma_carbine'
  | 'storm_scatter'
  | 'alloy_vest'
  | 'stride_boots'
  | 'volt_halberd'
  | 'core_helm'
  | 'shard_plate'
  | 'core_lance'
  | 'core_driver'
  | 'shard_treads'
  | 'void_band';

export const GEAR: Record<GearId, GearDef> = {
  energy_blade: { name: 'Energy blade', slot: 'melee', desc: 'Quick arc, 12 damage', cost: {}, mod: {}, color: '#36e0e8', accent: '#c8ffff' },
  plasma_axe: { name: 'Plasma axe', slot: 'melee', desc: 'Heavy: 24 damage, wide, slower', cost: { metal: 8, copper_wire: 4, crystal: 3 }, mod: { meleeDmg: 24, meleeRange: 2.6, meleeCd: 0.45 }, color: '#ff7a3c', accent: '#ffd24a' },
  arc_spear: { name: 'Arc spear', slot: 'melee', desc: 'Long reach 3.4 tiles, 15 damage', cost: { iron_scrap: 10, copper_wire: 6, crystal: 2 }, mod: { meleeDmg: 15, meleeRange: 3.4, meleeCd: 0.3 }, color: '#b06bff', accent: '#e2c4ff' },
  hunter_knife: { name: 'Hunter knife', slot: 'melee', desc: 'Very fast stabs, 9 damage, short reach', cost: { iron_scrap: 6, biomass: 2 }, mod: { meleeDmg: 9, meleeRange: 1.9, meleeCd: 0.16 }, color: '#d6dde8', accent: '#c9a35a' },
  twin_blaster: { name: 'Twin blaster', slot: 'ranged', desc: 'Rapid weak bolts, 5 damage', cost: { iron_scrap: 10, copper_wire: 6, crystal: 1 }, mod: { ranged: 'pulse', rangedDmg: 5, rangedCd: 0.18 }, color: '#ff7a5a', accent: '#ffd0a0' },
  hunting_rifle: { name: 'Hunting rifle', slot: 'ranged', desc: 'Slow piercing shot, 30 damage', cost: { metal: 8, iron_scrap: 8, copper_wire: 4 }, mod: { ranged: 'rail', rangedDmg: 30, rangedCd: 0.95 }, color: '#8a6a44', accent: '#e8d0a0' },
  pulse_pistol: { name: 'Pulse pistol', slot: 'ranged', desc: 'Basic bolt', cost: {}, mod: {}, color: '#ffd24a', accent: '#fff0a0' },
  saw_glaive: { name: 'Saw glaive', slot: 'ranged', desc: 'Thrown: cuts out and back, 14 damage a pass, no battery', cost: { iron_scrap: 10, metal: 6, crystal: 2 }, mod: { ranged: 'glaive', rangedDmg: 14, rangedCd: 0.3 }, color: '#d6dde8', accent: '#ff9a3c' },
  rail_rifle: { name: 'Rail rifle', slot: 'ranged', desc: 'Fast bolt that pierces enemies, 16 damage', cost: { metal: 10, copper_wire: 6, crystal: 4 }, mod: { ranged: 'rail', rangedDmg: 16, rangedCd: 0.5 }, color: '#5aa6ff', accent: '#c8e8ff' },
  scatter_gun: { name: 'Scatter gun', slot: 'ranged', desc: 'Three bolts in a spread', cost: { iron_scrap: 12, copper_wire: 6 }, mod: { ranged: 'scatter', rangedDmg: 7, rangedCd: 0.55 }, color: '#ff9a3c', accent: '#ffd8a8' },
  bomb_launcher: { name: 'Bomb launcher', slot: 'ranged', desc: 'Lobbed bomb: blasts enemies and digs a crater', cost: { metal: 8, copper_wire: 8, crystal: 4 }, mod: { ranged: 'bomb', rangedDmg: 20, rangedCd: 0.9 }, color: '#7a8a5a', accent: '#ff5a5a' },
  scout_helm: { name: 'Scout helm', slot: 'head', desc: '+2 light radius, 5% armor', cost: { metal: 4, crystal: 2 }, mod: { light: 2, armor: 0.05 }, color: '#e6f6ff', accent: '#36e0e8' },
  miner_helm: { name: 'Miner helm', slot: 'head', desc: '+30% dig speed, +1 light', cost: { iron_scrap: 8, copper_wire: 3 }, mod: { digMul: 1.3, light: 1 }, color: '#ffcf4a', accent: '#ff9a3c' },
  plate_vest: { name: 'Plate vest', slot: 'body', desc: '25% armor, +20 health', cost: { metal: 12, iron_scrap: 6 }, mod: { armor: 0.25, maxHp: 20 }, color: '#8e98b0', accent: '#5d6a80' },
  reactor_suit: { name: 'Reactor suit', slot: 'body', desc: '15% armor, battery lasts 30% longer', cost: { metal: 8, crystal: 5, copper_wire: 5 }, mod: { armor: 0.15, drainMul: 0.7 }, color: '#36e0e8', accent: '#1f6f78' },
  spring_boots: { name: 'Spring boots', slot: 'feet', desc: 'Double jump', cost: { iron_scrap: 6, copper_wire: 4 }, mod: { airJumps: 1 }, color: '#7dffb0', accent: '#2fd07a' },
  dash_boots: { name: 'Dash boots', slot: 'feet', desc: 'Dash with Shift (or DASH)', cost: { iron_scrap: 6, crystal: 2 }, mod: { dash: true }, color: '#ff5a5a', accent: '#ffb0b0' },
  jetpack: { name: 'Jetpack', slot: 'back', desc: 'Hold jump in the air to fly (uses battery)', cost: { metal: 10, copper_wire: 8, crystal: 3 }, mod: { jetpack: true }, color: '#5d6a80', accent: '#ff9a3c' },
  glider: { name: 'Glider wings', slot: 'back', desc: 'Hold jump while falling to glide', cost: { biomass: 10, copper_wire: 4 }, mod: { glider: true }, color: '#c9a35a', accent: '#f0d08a' },
  buggy: { name: 'Dune buggy', slot: 'vehicle', desc: 'Garage: fast ground car that rams enemies', cost: { metal: 12, iron_scrap: 10, copper_wire: 6 }, mod: {}, garage: true, color: '#e85a3a', accent: '#ffcf4a' },
  drill_tank: { name: 'Drill tank', slot: 'vehicle', desc: 'Garage: armored digger that tunnels as it drives', cost: { metal: 18, iron_scrap: 14, copper_wire: 8, crystal: 4 }, mod: {}, garage: true, color: '#7a8a5a', accent: '#d6dde8' },
  hoverbike: { name: 'Hoverbike', slot: 'vehicle', desc: 'Garage: twice as fast, higher jumps, no fall damage', cost: { metal: 14, copper_wire: 8, crystal: 4 }, mod: {}, garage: true, color: '#e8a33d', accent: '#36e0e8' },
  junk_hammer: { name: 'Junk hammer', slot: 'melee', desc: 'Colossus trophy: 34 damage, huge knockback', cost: {}, mod: { meleeDmg: 34, meleeRange: 2.8, meleeCd: 0.5 }, bossOnly: true, color: '#c77a5e', accent: '#ff5a2a' },
  thorn_whip: { name: 'Thorn whip', slot: 'melee', desc: 'Vine Queen trophy: 4.5 tile reach, 20 damage', cost: {}, mod: { meleeDmg: 20, meleeRange: 4.5, meleeCd: 0.32 }, bossOnly: true, color: '#7fcf5a', accent: '#ff7ab8' },
  prism_lance: { name: 'Prism lance', slot: 'ranged', desc: 'Golem trophy: piercing beam, 26 damage', cost: {}, mod: { ranged: 'rail', rangedDmg: 26, rangedCd: 0.4 }, bossOnly: true, color: '#d8b8ff', accent: '#8ff4ff' },
  ember_cannon: { name: 'Ember cannon', slot: 'ranged', desc: 'Wyrm trophy: heavy bombs, 34 damage', cost: {}, mod: { ranged: 'bomb', rangedDmg: 34, rangedCd: 0.7 }, bossOnly: true, color: '#ff8a3c', accent: '#ffd24a' },
  longshot: { name: 'Longshot', slot: 'ranged', desc: 'Slow, heavy piercing slug, 40 damage. Make it count', cost: { metal: 6, crystal: 4, circuit: 2 }, mod: { ranged: 'rail', rangedDmg: 40, rangedCd: 1.5, pierce: true }, color: '#8fb4d8', accent: '#e8f6ff' },
  sidewinder: { name: 'Sidewinder', slot: 'ranged', desc: 'Steady sidearm: 9 damage a shot, quick trigger', cost: { iron_scrap: 8, copper_wire: 5, circuit: 1 }, mod: { ranged: 'pulse', rangedDmg: 9, rangedCd: 0.2 }, color: '#d0a060', accent: '#fff0c0' },
  bolter: { name: 'Bolter', slot: 'ranged', desc: 'Heavy pulse: 14 damage a bolt, measured trigger', cost: { iron_scrap: 12, copper_wire: 6, circuit: 1 }, mod: { ranged: 'pulse', rangedDmg: 14, rangedCd: 0.38 }, color: '#b87a50', accent: '#ffe0b0' },
  hailer: { name: 'Hailer', slot: 'ranged', desc: 'Rapid short-range spread, 5 damage a bolt', cost: { iron_scrap: 16, copper_wire: 8, circuit: 1 }, mod: { ranged: 'scatter', rangedDmg: 5, rangedCd: 0.32 }, color: '#c8c0d8', accent: '#ffe0a0' },
  stinger: { name: 'Stinger', slot: 'melee', desc: 'Flurry dagger: 7 damage, very fast, short reach', cost: { iron_scrap: 10, copper_wire: 4 }, mod: { meleeDmg: 7, meleeRange: 1.8, meleeCd: 0.12 }, color: '#b8c8a0', accent: '#f0ffd0' },
  pike: { name: 'Pike', slot: 'melee', desc: 'Longest reach 4.4 tiles, 20 damage, slow thrust', cost: { iron_scrap: 14, copper_wire: 6, crystal: 2 }, mod: { meleeDmg: 20, meleeRange: 4.4, meleeCd: 0.5 }, color: '#a8b0c0', accent: '#f0f4ff' },
  needler: { name: 'Needler', slot: 'ranged', desc: 'Spits needles very fast, 3 damage each', cost: { iron_scrap: 14, copper_wire: 8, crystal: 2 }, mod: { ranged: 'pulse', rangedDmg: 3, rangedCd: 0.09 }, color: '#7be0a8', accent: '#d8ffe8' },
  logic_repeater: { name: 'Logic repeater', slot: 'ranged', desc: 'Warden trophy: rapid piercing bolts, 18 damage', cost: {}, mod: { ranged: 'rail', rangedDmg: 18, rangedCd: 0.22 }, bossOnly: true, color: '#5aff9a', accent: '#eaffd0' },
  frost_core: { name: 'Frost core armor', slot: 'body', desc: 'Titan trophy: 35% armor, +40 health', cost: {}, mod: { armor: 0.35, maxHp: 40 }, bossOnly: true, color: '#e6f6ff', accent: '#36e0e8' },
  ai_crown: { name: 'Crown of the Hollow', slot: 'head', desc: 'Final trophy: 20% armor, +4 light, +50% dig speed', cost: {}, mod: { armor: 0.2, light: 4, digMul: 1.5 }, bossOnly: true, color: '#ff5aff', accent: '#ffffff' },
  plasma_saber: { name: 'Plasma saber', slot: 'melee', desc: 'Deep-layer blade: 40 damage, 3 tile reach', cost: { plasma: 8, circuit: 6, metal: 10 }, mod: { meleeDmg: 40, meleeRange: 3, meleeCd: 0.3 }, color: '#ff5a8a', accent: '#ffd0e0' },
  pup_whistle: { name: 'Pup whistle', slot: 'ranged', desc: 'Whistle up a robot pup that runs at foes and bites for 30 s. One at a time, no battery', cost: { iron_scrap: 6, metal: 4, copper_wire: 4, circuit: 2 }, mod: { ranged: 'pup', rangedDmg: 20, rangedCd: 1 }, color: '#c9a36b', accent: '#ffe08a' },
  wisp_staff: { name: 'Wisp staff', slot: 'ranged', desc: 'Call a wisp that circles you and zaps the nearest foe for 25 s. Two at once, no battery', cost: { iron_scrap: 6, crystal: 6, plasma: 2, circuit: 3 }, mod: { ranged: 'wisp', rangedDmg: 22, rangedCd: 1 }, color: '#9be8ff', accent: '#ffffff' },
  hive_staff: { name: 'Hive staff', slot: 'ranged', desc: 'Call weak wisps that swarm you: up to five at once for 25 s, 9 damage a zap. No battery', cost: { metal: 6, crystal: 8, plasma: 3, circuit: 4 }, mod: { ranged: 'wisp', rangedDmg: 13, rangedCd: 0.6, wispMax: 5 }, color: '#b8ffb0', accent: '#ffffff' },
  lone_star_staff: { name: 'Lone star staff', slot: 'ranged', desc: 'Call one strong wisp for 25 s: 40 damage a zap, a new call replaces it. No battery', cost: { metal: 8, crystal: 10, plasma: 4, circuit: 5 }, mod: { ranged: 'wisp', rangedDmg: 57, rangedCd: 1.4, wispMax: 1 }, color: '#ffe9a0', accent: '#ffffff' },
  trio_staff: { name: 'Trio staff', slot: 'ranged', desc: 'Call three steady wisps for 25 s: 18 damage a zap, a new call replaces the oldest. No battery', cost: { metal: 7, crystal: 9, plasma: 3, circuit: 4 }, mod: { ranged: 'wisp', rangedDmg: 26, rangedCd: 0.9, wispMax: 3 }, color: '#c8b0ff', accent: '#ffffff' },
  gale_staff: { name: 'Gale staff', slot: 'ranged', desc: 'Call four quick wisps for 25 s: 12 damage a zap, a new call replaces the oldest. No battery', cost: { metal: 7, crystal: 9, plasma: 3, circuit: 4 }, mod: { ranged: 'wisp', rangedDmg: 17, rangedCd: 0.7, wispMax: 4 }, color: '#a0ffe0', accent: '#ffffff' },
  duo_staff: { name: 'Duo staff', slot: 'ranged', desc: 'Call two steady wisps for 25 s: 28 damage a zap, a new call replaces the oldest. No battery', cost: { metal: 6, crystal: 7, plasma: 2, circuit: 3 }, mod: { ranged: 'wisp', rangedDmg: 28, rangedCd: 0.9, wispMax: 2 }, color: '#c0e0ff', accent: '#ffffff' },
  rivet_hammer: { name: 'Rivet hammer', slot: 'melee', desc: 'Slow, heavy swings: 32 damage, 2 tile reach. Hits hard, misses hurt', cost: { iron_scrap: 14, metal: 8, copper_wire: 4 }, mod: { meleeDmg: 32, meleeRange: 2, meleeCd: 0.62 }, color: '#a8b0c0', accent: '#ffb347' },
  cutlass: { name: 'Cutlass', slot: 'melee', desc: 'Balanced blade: 18 damage, 2.4 tile reach, brisk swings', cost: { iron_scrap: 10, metal: 5, copper_wire: 3 }, mod: { meleeDmg: 18, meleeRange: 2.4, meleeCd: 0.28 }, color: '#c8d4e4', accent: '#ff5a5a' },
  turret_pod: { name: 'Turret pod', slot: 'ranged', desc: 'Lob a pod: it sticks and pings the nearest foe for 18 s. Two at once, no battery', cost: { iron_scrap: 8, metal: 8, copper_wire: 8, crystal: 4 }, mod: { ranged: 'turret', rangedDmg: 24, rangedCd: 0.8 }, color: '#4a6a8a', accent: '#6ee7ff' },
  mine_layer: { name: 'Mine layer', slot: 'ranged', desc: 'Lob a mine: it sticks, arms, and blasts foes that come close. Three at once, no battery', cost: { iron_scrap: 8, metal: 6, copper_wire: 6, crystal: 3 }, mod: { ranged: 'mine', rangedDmg: 26, rangedCd: 0.6 }, color: '#6b7a8a', accent: '#ffd24a' },
  parry_blade: { name: 'Parry blade', slot: 'melee', desc: 'Time a swing as a foe strikes: the hit is turned aside, it is thrown back and you get 8 battery', cost: { iron_scrap: 8, metal: 5, crystal: 2 }, mod: { meleeDmg: 10, meleeRange: 2.2, meleeCd: 0.4, parry: 0.28 }, color: '#7fd0ff', accent: '#ffffff' },
  echo_edge: { name: 'Echo edge', slot: 'melee', desc: 'Reboot blade: 30 damage, each swing strikes again for half', cost: { echo: 12, metal: 14, circuit: 6 }, mod: { meleeDmg: 30, meleeRange: 2.6, meleeCd: 0.34, echoStrike: 0.5 }, reboot: true, color: '#ff6ad5', accent: '#e2c4ff' },
  circuit_visor: { name: 'Circuit visor', slot: 'head', desc: 'Circuit-layer helm: 10% armor, +3 light, +20% dig speed', cost: { circuit: 8, copper_wire: 6, crystal: 4 }, mod: { armor: 0.1, light: 3, digMul: 1.2 }, color: '#1f4a3a', accent: '#5aff9a' },
  trace_boots: { name: 'Trace boots', slot: 'feet', desc: 'Circuit-layer boots: 10% armor, +15 health', cost: { circuit: 6, copper_wire: 6, metal: 6 }, mod: { armor: 0.1, maxHp: 15 }, color: '#1f4a3a', accent: '#5aff9a' },
  core_plate: { name: 'Core plate', slot: 'body', desc: 'Deep-layer armor: 40% armor, +50 health', cost: { core_shard: 8, plasma: 6, metal: 20 }, mod: { armor: 0.4, maxHp: 50 }, color: '#5a2a7a', accent: '#ff5aff' },
  scout_bot: { name: 'Scout bot', slot: 'pet', desc: 'Pet: pulls in loot from 7 tiles, +1 light', cost: { metal: 6, copper_wire: 6, crystal: 2 }, mod: { magnet: 7, light: 1 }, color: '#9aa3b8', accent: '#36e0e8' },
  glow_moth: { name: 'Glow moth', slot: 'pet', desc: 'Pet: lights the way (+4 light)', cost: { biomass: 12, crystal: 3 }, mod: { light: 4 }, color: '#c8ffd8', accent: '#7dffb0' },
  spark_pup: { name: 'Spark pup', slot: 'pet', desc: 'Pet: zaps enemies near you (6 damage)', cost: { iron_scrap: 10, copper_wire: 8, crystal: 3 }, mod: { petZap: 6 }, color: '#ffcf4a', accent: '#ff9a3c' },
  // Accessories: small, stackable perks; three worn at once on the belt.
  magnet_ring: { name: 'Magnet ring', slot: 'acc', desc: 'Accessory: pulls in loot from 6 tiles', cost: { iron_scrap: 6, copper_wire: 4 }, mod: { magnet: 6 }, color: '#ff5a5a', accent: '#d6dde8' },
  vital_heart: { name: 'Vital heart', slot: 'acc', desc: 'Accessory: +15 health', cost: { biomass: 8, crystal: 2 }, mod: { maxHp: 15 }, color: '#ff7ab8', accent: '#ffd0e0' },
  lamp_shard: { name: 'Lamp shard', slot: 'acc', desc: 'Accessory: +2 light radius', cost: { crystal: 3, copper_wire: 2 }, mod: { light: 2 }, color: '#ffe27a', accent: '#ffffff' },
  power_coil: { name: 'Power coil', slot: 'acc', desc: 'Accessory: battery lasts 15% longer', cost: { copper_wire: 8, metal: 3 }, mod: { drainMul: 0.85 }, color: '#36e0e8', accent: '#c8ffff' },
  grip_gloves: { name: 'Grip gloves', slot: 'acc', desc: 'Accessory: +15% dig speed', cost: { iron_scrap: 8, biomass: 4 }, mod: { digMul: 1.15 }, color: '#e8a33d', accent: '#ffd8a8' },
  aegis_charm: { name: 'Aegis charm', slot: 'acc', desc: 'Accessory: 8% armor', cost: { metal: 6, crystal: 2 }, mod: { armor: 0.08 }, color: '#8e98b0', accent: '#e6f6ff' },
  feather_charm: { name: 'Feather charm', slot: 'acc', desc: 'Accessory: one extra jump in the air', cost: { biomass: 6, crystal: 4, copper_wire: 4 }, mod: { airJumps: 1 }, color: '#7dffb0', accent: '#ffffff' },
  surge_ring: { name: 'Surge ring Mk II', slot: 'acc', desc: 'Accessory (Mk II): pulls in loot from 9 tiles, battery lasts 10% longer', cost: { metal: 6, plasma: 2, circuit: 2 }, mod: { magnet: 9, drainMul: 0.9 }, color: '#ff7a5a', accent: '#ffe0d0' },
  ward_charm: { name: 'Ward charm Mk II', slot: 'acc', desc: 'Accessory (Mk II): 14% armor, +20 health', cost: { metal: 8, plasma: 2, crystal: 4 }, mod: { armor: 0.14, maxHp: 20 }, color: '#9ab0d8', accent: '#e6f6ff' },
  prospector_lens: { name: 'Prospector lens Mk II', slot: 'acc', desc: 'Accessory (Mk II): +3 light radius, +25% dig speed', cost: { crystal: 6, plasma: 2, circuit: 2 }, mod: { light: 3, digMul: 1.25 }, color: '#ffe27a', accent: '#8ff4ff' },
  // Boss-only accessories (loot.ts bossBonus): a boss kill can drop its own trinket, stronger than the craftables.
  scrap_core: { name: 'Scrap core', slot: 'acc', desc: 'Colossus trinket: +25 health, 6% armor', cost: {}, mod: { maxHp: 25, armor: 0.06 }, bossOnly: true, color: '#c77a5e', accent: '#ff5a2a' },
  bloom_seed: { name: 'Bloom seed', slot: 'acc', desc: 'Vine Queen trinket: melee hits heal 2 HP, +10 health', cost: {}, mod: { leech: 2, maxHp: 10 }, bossOnly: true, color: '#7fcf5a', accent: '#ff7ab8' },
  prism_eye: { name: 'Prism eye', slot: 'acc', desc: 'Golem trinket: +3 light radius, +20% dig speed', cost: {}, mod: { light: 3, digMul: 1.2 }, bossOnly: true, color: '#d8b8ff', accent: '#8ff4ff' },
  ember_wing: { name: 'Ember wing', slot: 'acc', desc: 'Wyrm trinket: one extra air jump, battery lasts 10% longer', cost: {}, mod: { airJumps: 1, drainMul: 0.9 }, bossOnly: true, color: '#ff8a3c', accent: '#ffd24a' },
  frost_heart: { name: 'Frost heart', slot: 'acc', desc: 'Titan trinket: 12% armor, +20 health', cost: {}, mod: { armor: 0.12, maxHp: 20 }, bossOnly: true, color: '#e6f6ff', accent: '#36e0e8' },
  logic_chip: { name: 'Logic chip', slot: 'acc', desc: 'Warden trinket: +20% dig speed, battery lasts 15% longer', cost: {}, mod: { digMul: 1.2, drainMul: 0.85 }, bossOnly: true, color: '#5aff9a', accent: '#eaffd0' },
  null_core: { name: 'Null core', slot: 'acc', desc: 'Hollow AI trinket: battery lasts 30% longer, pulls loot from 8 tiles', cost: {}, mod: { drainMul: 0.7, magnet: 8 }, bossOnly: true, color: '#ff5aff', accent: '#ffffff' },
  // Mk II tier (mid layers): better than the first craft, cheaper than boss or deep-layer gear.
  ridge_helm: { name: 'Ridge helm Mk II', slot: 'head', desc: 'Mk II: 10% armor, +3 light, +25% dig speed', cost: { metal: 8, plasma: 3, crystal: 4 }, mod: { armor: 0.1, light: 3, digMul: 1.25 }, color: '#ffe7a0', accent: '#ff9a3c' },
  alloy_vest: { name: 'Alloy vest Mk II', slot: 'body', desc: 'Mk II: 30% armor, +30 health, battery lasts 10% longer', cost: { metal: 16, plasma: 4, circuit: 3 }, mod: { armor: 0.3, maxHp: 30, drainMul: 0.9 }, color: '#aab6d0', accent: '#36e0e8' },
  stride_boots: { name: 'Stride boots Mk II', slot: 'feet', desc: 'Mk II: double jump and dash', cost: { metal: 6, plasma: 3, circuit: 3 }, mod: { airJumps: 1, dash: true }, color: '#7dffb0', accent: '#ff5a5a' },
  volt_halberd: { name: 'Volt halberd Mk II', slot: 'melee', desc: 'Mk II: 22 damage, 3.2 tile reach, quick', cost: { metal: 10, plasma: 4, circuit: 4 }, mod: { meleeDmg: 22, meleeRange: 3.2, meleeCd: 0.28 }, color: '#b06bff', accent: '#8ff4ff' },
  plasma_carbine: { name: 'Plasma carbine Mk II', slot: 'ranged', desc: 'Mk II: piercing bolt, 22 damage, fast', cost: { metal: 10, plasma: 4, circuit: 4 }, mod: { ranged: 'rail', rangedDmg: 22, rangedCd: 0.36 }, color: '#4aa8ff', accent: '#e0f4ff' },
  storm_scatter: { name: 'Storm scatter Mk II', slot: 'ranged', desc: 'Mk II: three heavy bolts in a spread, 11 damage each', cost: { metal: 10, plasma: 4, circuit: 3 }, mod: { ranged: 'scatter', rangedDmg: 11, rangedCd: 0.5 }, color: '#ff7a3c', accent: '#fff0a0' },
  // Mk III tier (deep layers): needs core shards, so it sits beside boss gear without needing a boss kill.
  core_helm: { name: 'Core helm Mk III', slot: 'head', desc: 'Mk III: 16% armor, +4 light, +40% dig speed', cost: { metal: 12, plasma: 6, core_shard: 3 }, mod: { armor: 0.16, light: 4, digMul: 1.4 }, color: '#ffb0ff', accent: '#ffffff' },
  shard_plate: { name: 'Shard plate Mk III', slot: 'body', desc: 'Mk III: 40% armor, +50 health, battery lasts 15% longer', cost: { metal: 22, plasma: 8, core_shard: 4 }, mod: { armor: 0.4, maxHp: 50, drainMul: 0.85 }, color: '#d0a0ff', accent: '#ff5aff' },
  core_lance: { name: 'Core lance Mk III', slot: 'melee', desc: 'Mk III: 32 damage, 3.4 tile reach, quick', cost: { metal: 14, plasma: 6, core_shard: 4 }, mod: { meleeDmg: 32, meleeRange: 3.4, meleeCd: 0.28 }, color: '#ff5aff', accent: '#ffffff' },
  core_driver: { name: 'Core driver Mk III', slot: 'ranged', desc: 'Mk III: piercing bolt, 34 damage', cost: { metal: 14, plasma: 6, core_shard: 4 }, mod: { ranged: 'rail', rangedDmg: 34, rangedCd: 0.34 }, color: '#ff5aff', accent: '#ffe0ff' },
  shard_treads: { name: 'Shard treads Mk III', slot: 'feet', desc: 'Mk III: two extra air jumps and dash', cost: { metal: 10, plasma: 5, core_shard: 3 }, mod: { airJumps: 2, dash: true }, color: '#d0a0ff', accent: '#ff5aff' },
  void_band: { name: 'Void band Mk III', slot: 'acc', desc: 'Accessory (Mk III): 12% armor, pulls in loot from 10 tiles, battery lasts 15% longer', cost: { metal: 8, plasma: 4, core_shard: 3 }, mod: { armor: 0.12, magnet: 10, drainMul: 0.85 }, color: '#5a2a7a', accent: '#ff5aff' },
  sky_jet: { name: 'Sky Jet', slot: 'vehicle', desc: 'Garage: a small plane, fly anywhere (uses battery)', cost: { metal: 20, copper_wire: 12, crystal: 8 }, mod: {}, garage: true, color: '#5aa6ff', accent: '#ffffff' },
  cargo_lifter: { name: 'Cargo Lifter', slot: 'vehicle', desc: 'Garage: a heavy plane with a +30 cargo hold (uses battery)', cost: { metal: 26, iron_scrap: 12, copper_wire: 14, crystal: 10 }, mod: {}, garage: true, color: '#f0b43c', accent: '#ffffff' },
};

export const GEAR_IDS = Object.keys(GEAR) as GearId[];
/** Gear the workshop lists: reboot gear stays hidden until the world is rebooted (or already owned). */
export const gearFor = (rebooted: boolean, owned: (id: GearId) => boolean): GearId[] => GEAR_IDS.filter((id) => rebooted || !GEAR[id].reboot || owned(id));
/** Owned from the start. */
export const STARTER_GEAR: GearId[] = ['energy_blade', 'pulse_pistol'];

export type Loadout = Partial<Record<GearSlot, GearId>>;

export const BASE_STATS: GearStats = {
  armor: 0,
  digMul: 1,
  light: 0,
  maxHp: 0,
  drainMul: 1,
  airJumps: 0,
  dash: false,
  jetpack: false,
  glider: false,
  magnet: 3,
  petZap: 0,
  meleeDmg: 12,
  meleeRange: 2.1,
  meleeCd: 0.28,
  ranged: 'pulse',
  rangedDmg: 8,
  rangedCd: 0.3,
  pierce: false,
  bounces: 0,
  leech: 0,
  echoStrike: 0,
  parry: 0,
  wispMax: 0,
};

/** Combine the equipped gear and worn accessories into one stat block. */
export function gearStats(equip: Loadout, acc: readonly GearId[] = []): GearStats {
  const s: GearStats = { ...BASE_STATS };
  const worn: GearId[] = [];
  for (const slot of GEAR_SLOTS) {
    const id = equip[slot];
    if (id) worn.push(id);
  }
  for (const id of acc.slice(0, ACC_SLOTS)) if (GEAR[id]?.slot === 'acc') worn.push(id);
  for (const id of worn) {
    const m = GEAR[id].mod;
    if (m.armor) s.armor += m.armor;
    if (m.digMul) s.digMul *= m.digMul;
    if (m.light) s.light += m.light;
    if (m.maxHp) s.maxHp += m.maxHp;
    if (m.drainMul) s.drainMul *= m.drainMul;
    if (m.airJumps) s.airJumps += m.airJumps;
    if (m.dash) s.dash = true;
    if (m.jetpack) s.jetpack = true;
    if (m.glider) s.glider = true;
    if (m.magnet) s.magnet = Math.max(s.magnet, m.magnet);
    if (m.petZap) s.petZap += m.petZap;
    if (m.leech) s.leech += m.leech;
    if (m.meleeDmg !== undefined) s.meleeDmg = m.meleeDmg;
    if (m.meleeRange !== undefined) s.meleeRange = m.meleeRange;
    if (m.meleeCd !== undefined) s.meleeCd = m.meleeCd;
    if (m.ranged) s.ranged = m.ranged;
    if (m.rangedDmg !== undefined) s.rangedDmg = m.rangedDmg;
    if (m.rangedCd !== undefined) s.rangedCd = m.rangedCd;
    if (m.echoStrike !== undefined) s.echoStrike = m.echoStrike;
    if (m.parry !== undefined) s.parry = m.parry;
    if (m.wispMax !== undefined) s.wispMax = m.wispMax;
  }
  // Armor set bonuses (sets.ts): 2- and 3-piece tiers stack on top of the pieces' own stats.
  for (const m of setMods(equip)) {
    if (m.armor) s.armor += m.armor;
    if (m.digMul) s.digMul *= m.digMul;
    if (m.light) s.light += m.light;
    if (m.maxHp) s.maxHp += m.maxHp;
    if (m.drainMul) s.drainMul *= m.drainMul;
    if (m.airJumps) s.airJumps += m.airJumps;
    if (m.weaponMul) {
      s.meleeDmg = Math.round(s.meleeDmg * m.weaponMul);
      s.rangedDmg = Math.round(s.rangedDmg * m.weaponMul);
    }
  }
  s.armor = Math.min(0.6, s.armor);
  return s;
}

export interface GearSave {
  owned: GearId[];
  equip: Loadout;
  /** v29: worn accessories, in socket order (at most ACC_SLOTS, owned, unique). */
  acc: GearId[];
  /** v30: rolled weapon prefix per owned weapon (rarity.ts) and how many reforges were paid (the roll's salt). */
  prefix: Partial<Record<GearId, PrefixId>>;
  reforges: number;
}

export function defaultGear(): GearSave {
  return { owned: [...STARTER_GEAR], equip: { melee: 'energy_blade', ranged: 'pulse_pistol' }, acc: [], prefix: {}, reforges: 0 };
}

/**
 * Which gear gives each mid-air jump, in the order they are spent (slots first, then accessories),
 * so the effect can show the item that fired. Pure.
 */
export function airJumpSources(equip: Loadout, acc: readonly GearId[] = []): GearId[] {
  const out: GearId[] = [];
  const ids = [...GEAR_SLOTS.map((sl) => equip[sl]), ...acc.slice(0, ACC_SLOTS)];
  for (const id of ids) if (id) for (let i = 0; i < (GEAR[id].mod.airJumps ?? 0); i++) out.push(id);
  return out;
}

export const isAccessory = (id: GearId): boolean => GEAR[id].slot === 'acc';

/**
 * Toggle an accessory in the sockets: worn -> taken off; otherwise it goes in the first free socket.
 * Returns the new list, or null when all sockets are full (the caller tells the player). Pure.
 */
export function toggleAccessory(acc: readonly GearId[], id: GearId): GearId[] | null {
  if (acc.includes(id)) return acc.filter((x) => x !== id);
  if (acc.length >= ACC_SLOTS) return null;
  return [...acc, id];
}

/** Never throws: unknown ids dropped, starters always owned, equipped items must be owned and in their slot. */
export function sanitizeGear(v: unknown): GearSave {
  const out = defaultGear();
  if (!v || typeof v !== 'object') return out;
  const r = v as Record<string, unknown>;
  if (Array.isArray(r.owned)) for (const id of r.owned) if (typeof id === 'string' && id in GEAR && !out.owned.includes(id as GearId)) out.owned.push(id as GearId);
  if (r.equip && typeof r.equip === 'object') {
    for (const slot of GEAR_SLOTS) {
      const id = (r.equip as Record<string, unknown>)[slot];
      if (typeof id === 'string' && id in GEAR && GEAR[id as GearId].slot === slot && out.owned.includes(id as GearId)) out.equip[slot] = id as GearId;
      else if (id === null) delete out.equip[slot];
    }
  }
  if (Array.isArray(r.acc)) {
    for (const id of r.acc) {
      if (out.acc.length >= ACC_SLOTS) break;
      if (typeof id === 'string' && id in GEAR && GEAR[id as GearId].slot === 'acc' && out.owned.includes(id as GearId) && !out.acc.includes(id as GearId)) out.acc.push(id as GearId);
    }
  }
  out.prefix = sanitizePrefixes(r.prefix, out.owned, (id) => GEAR[id].slot);
  out.reforges = typeof r.reforges === 'number' && Number.isFinite(r.reforges) && r.reforges > 0 ? Math.floor(r.reforges) : 0;
  return out;
}
