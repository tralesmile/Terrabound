import { BREATH, scrubbing, stepBreath, swimVy } from './breath';
import { WALL, gravityMul, stepVx, wallSide } from './movement';
import { activePaint, nextPaint, type PaintDef, type PaintSlot } from './paints';
import { CREW_KINDS, codexRows, loreKey, noteCodexEvent, trinketCount, type CodexRow } from './codex';
import { chainGoal, chainIndex, GOAL_STEPS } from './ftue';
import { foldDive, newDive, tripSince, type DiveReport, type TripReport } from './divereport';
import { unlockBar } from './unlockbar';
import { awardGift, checkAwards, countEvent, newAwards, noteMax, sanitizeAwards, type Awards, type Tier } from './achievements';
import { stepPref, type PrefKey, type Prefs } from './settings';
import { DEFAULT_KEYS, rebind, type BindId, type KeyMap } from './keys';
import { decodeSeed, encodeSeed } from './seedcode';
import { noteBoss, noteDepth, noteLoot, startAttempt, type RecordBeat, type WorldRecord } from './records';
import { hash2, mixSeed, mulberry32 } from './rng';
import { HIT_FEEL, type HitClass } from './hitfeel';
import { OPENING, openingDamage, takesOpening } from './opening';
import { drillNeeded } from './drilltier';
import { assistDig } from './digassist';
import { ambushHarmless, ceilingPerch } from './ambush';
import { leapHarmless } from './leaper';
import { chargeHarmless, RAM } from './charger';
import { WARDEN_PULSE, stepWardenPulse, eliteEligible, eliteLoot, makeElite, rollElite, rollWarden, type EliteMod } from './elite';
import { NEST, stepNest } from './nest';
import { PUFF, cloudRadius, stepPuffer } from './puffer';
import { SNARE, dropVine, stepSnare } from './snare';
import { SKITTER, emberBurns } from './skitter';
import { HOWLER, blowing, inBreath } from './howler';
import { LODE, fieldCatches, stepLodestone } from './lodestone';
import { SPORE_LINGER, WARDEN_FORMS, sanitizeWardens, wardenForm, wardenReaches, type WardenForm } from './wardenmove';
import { LOB } from './lobber';
import { TENDER, stepTender, wardHolds } from './tender';
import { siphonTake, snapLink, stepSiphon } from './siphon';
import { missSnatch, snatchPick, takeSack } from './snatcher';
import { SPLIT, breaksApart, flingPiece, pieceHarmless } from './split';
import { MIMIC, mimicHarmless, mimicHidden, openMimic } from './mimic';
import { AIM_ASSIST, pickTarget, type AimTarget } from './aimassist';
import { blastPush } from './blastjump';
import { blastBreaks } from './blastreach';
import { stepRide, zipOffer, type Ride } from './zipline';
import { pressSignals, stepSignals, toggleSwitch, strapVictims, STRAP_DMG, stepTimerDoors } from './signal';
import { CHARGE, igniteWithin, pressPlates, stepFuses, type Fuse } from './charges';
import { COLLAPSE, isCollapseDepth, pickCollapse, stepCollapse, type CollapseWarn } from './collapse';
import { FALL, FALLS, disturb, stepFalling, stepPour, type PourMeter, type FallBody, type FallWarn } from './falling';
import { TEACH_RANGE, TEACH_SHOVE, firstMeet, sanitizeMet, shouldTeach } from './teach';
import { EYE_UP, beamLine, borerHarmless, clearSight, hitsShield, segmentHitsBox } from './enemyai';
import { SQUAD, SQUADS, squadMate, squadsFor } from './squad';
import { ENEMIES, ENEMY_HIT_IFRAMES, type Enemy, type EnemyKind, enemyBoxHits, enemyOverlapsBox, makeEnemy, spawnableKinds, stepEnemy } from './enemies';
import { type Body, moveX, moveY, onLadder, probeGround, stepUp, unstick, cornerNudge, dropIn, ledgePop, BODY_H, HALF_W } from './physics';
import { defaultSave, type SaveData } from './save';
import {
  type Inventory,
  type ItemId,
  ITEMS,
  PLACEABLE,
  T,
  TILES,
  canAfford,
  barSlotItem,
  hotbarOrder,
  invAdd,
  invCount,
  invTotal,
  isMinable,
  moveInHotbar,
  pay,
} from './tiles';
import { derive, upgradesFor, upgradeById, type Derived, type Levels } from './upgrades';
import { recipeById } from './recipes';
import { bossBonus, bossWeapon, chestAccessory, chestLoot, chestWeapon } from './loot';
import { SOIL_TILES, growTime, inLavafall, stepSaplings, type Structure } from './structures';
import { ERUPT, bombHits, coneLive, craterOf, launchMarked, nearestCone, nextGap, stepBomb, type LavaBomb } from './eruptions';
import { addDrop, makeDrop, stepDrops, type Drop } from './drops';
import { ZAP_DMG, padsReached, safePads, stepZap, zapHits, zapRadius } from './arenazap';
import { GRID_DMG, gridBarHits, gridColumns, gridFiring, gridFloorY, gridHits } from './lasergrid';
import { BIOME_BOSSES, BOSS_IDS, GATE_BOSSES, FINAL_BOSS, ARENA_HALF, ATTACK_TIME, BOLT_DMG, BOSSES, SLAM_DMG, SLAM_RADIUS, bossContact, bossForBeacon, bossHits, makeBoss, stepBoss, type AttackKind, type Boss, type BossBolt, type BossId } from './bosses';
import { B, BIOMES, type BiomeId } from './biomes';
import { LAYERS, layerAt, openGates } from './layers';
import { HAIL, type HailWhy } from './hail';
import { METEOR_RATE, weatherAt, weatherDrain, weatherEnemy, weatherSolar, weatherSpawn, weatherTurret, type WeatherKind } from './weather';
import { MAX_PART, VEHICLES, bayAt, bayCharge, cargoLoad, cargoOf, defaultGarage, isVehicle, parkOffset, partCost, partsOf, vehicleStats, type PartId, type PartLevels, type VehicleId } from './garage';
import { activeTierKeys, setStates, type SetId, type SetState } from './sets';
import { ACC_SLOTS, GEAR, airJumpSources, gearStats, sanitizeGear, toggleAccessory, type GearId, type GearSlot, type GearStats, type Loadout } from './gear';
import { PUP, callPup, pupTarget, stepPup, type Pup } from './pup';
import { WISP, callWisp, wispHome, wispTarget, type Wisp } from './wisp';
import { POD, plantPod, podTarget, type Pod } from './turretpod';
import { MINE, mineTripped, plantMine, type Mine } from './mines';
import { GLAIVE, stepGlaive, turnGlaive, type GlaiveState } from './glaive';
import { FOOD, bestHeal, type Fishing, catchFor, castTarget, biteDelay, BITE_WINDOW, CAST_RANGE, BAIT_BITE_MUL } from './fishing';
import { daylight } from './daynight';
import { awaySeconds, simulateOffline, OFFLINE_MIN, type OfflineResult } from './offline';
import { automationHint, stepGrid, newPower, scanMachines, stepSmelting, stepMining, stepDrones, SMELT_RUST, type PowerState } from './power';
import { DRONE_ROLES, ENEMY_NEAR, HP_LOW, DEEP_AT, RULE_MAX, ROLE_INFO, sanitizeRules, type DroneRule, listBays, nextRole, roleOf, stepFieldDrones, surveyBays, syncDrones, type DroneEvent, type DroneRole, type FieldDrone, GUARD_DMG } from './drones';
import { FULL, LIQUID_HZ, coolMagma, flowLiquids, isLiquid, levelAt } from './liquids';
import { isNight, DAY_LENGTH } from './daynight';
import { chewNeed, chargeFrac, SPIKE_DMG, SPIKE_TICK, turretStats, machineGoal, spikeVictims, stepTurrets, syncTurrets, type Turret } from './defences';
import { findRooms, mountOk, roomHint, type Room } from './rooms';
import { RESEARCH, applyResearch, researchMissing, type ResearchId } from './research';
import { REFORGE_COST, applyPrefixes, rollReforge, type PrefixId, type WeaponSlot } from './rarity';
import { MODS, applyMods, bounce, fitMod, type ModId, type ModSlot } from './mods';
import { BUFF_TIME, CHARGED_DRAIN, MEAL_BUFF, STURDY_TAKEN, SWIFT_SPEED, hasPotIn, stepBuffs, type Buffs, GARDENER_MOODS, cropAt, cropOfSeed, grassSeed, growCrops, harvestYield, isCropTile, isWatered, plantCrop, ripeIn, stepCrops, tillUnder, type CropId } from './farming';
import { activeQuest, deliverQuest, isQuestNpc, questMemory, questReady, sanitizeQuests, type Quest, type QuestLog, type QuestNpc } from './quests';
import { trackerFor, validPin, type PinId, type Tracker } from './tracker';
import { restockKit } from './kit';
import { NPC_INFO, NPC_ORDER, TRADES, deathKeep, doTrade, moodGive, npcLine, npcMood, type Mood, npcSpots, reactNpcs, roomFloor, stepNpc, syncNpcs, tradeOpen, type Npc, type NpcKind, type Trade } from './npcs';
import { merchantDay, merchantPresent, merchantStock } from './merchant';
import { placement, removeTile } from './wide';
import { blueprintDrop, RAID_WARN, warnDue, RAID_ENTRY, baseValue, chewTarget, raidPlan, raidReward, raidSize, raidTarget, unstickEnemy, type Raid } from './raids';
import { raidTheme, themedSize, type RaidTheme } from './raidtheme';
import { applyDiff, captureDiff } from './persist';
import { FogMap, RECALL_TIME, codexEntry, discoveriesAt, loreAt } from './explore';
import { FALLER_DMG, HAZARD, type Faller, type HazardField, fallerHits, findCeiling, firstEmitterAt, EMITTER_AWAKE_X, inGas, placeHazards, stepFaller } from './hazards';
import { BASE_HALF, BASE_KEEP, BASE_ROWS, captureBase, captureWalls, isBuilt, stampBase, stampWalls } from './base';
import { heatDigMul, heatDrainMul, stepHeat } from './drillheat';
import { planHut, stampHut } from './prefab';
import { REBOOT, canReboot, seedEcho } from './reboot';
import { type EchoGhost, GHOST, leavesGhost, stepGhosts } from './echoghost';
import { PAD_HALF, SPAWN_LIGHT_MAX, W, WALL_ITEM, isBuiltWall, WORLD_H, WORLD_W, World, generateWorld } from './world';
import { duneArea, inVault } from './dunes';
import { drownedArea, inHall } from './drowned';
import { ORBITAL, lowGravAt, orbitalArea } from './orbital';
import { BLOOM, bloomArea, bloomField, stepBloom, touchingBloom, type BloomField, type Cell } from './bloom';
import { WORM, sandNear, wormHarmless, wormSpot } from './sandworm';
import { HUSK, huskSpots } from './bloomhusk';
import { EEL, eelHarmless, eelSpot, waterNear } from './sluiceeel';
import { DRIFTER, drifterHarmless, drifterSpot } from './drifter';
import { CAPLING, bounceSpeed, caplingSpot, gardenCaps, gardenMood, inHaze as hazeAt, sporeUnder } from './spores';
import { isLegacySize } from './worldsize';

export const GRAVITY = 42;
/** Auto-step: share of walking speed kept after climbing a ledge, and how fast the drawn body catches up (tiles/s). */
export const STEP_KEEP = 0.85;
export const STEP_EASE = 9;
export const MAX_FALL = 28;
/** The jump pad cell under a standing body's feet (either foot), or null. Pure. */
export function padUnder(world: World, x: number, y: number): { x: number; y: number } | null {
  const row = Math.floor(y + 0.02);
  if (Math.abs(y - Math.round(y)) > 0.05) return null;
  for (const fx of [x - HALF_W + 0.05, x + HALF_W - 0.05]) {
    const cx = Math.floor(fx);
    if (world.get(cx, row) === T.JUMP_PAD) return { x: cx, y: row };
  }
  return null;
}
/** Jump pad launch speed (tiles/s): about 12 tiles up, enough to reach the sky islands from below. */
export const PAD_V = 32;
export const JUMP_V = 15.5;
export const FALL_SAFE = 19;
/** Swimming: max stroke speed up, max sink speed, acid damage per second. */
export const SWIM_UP = 7;
export const SINK = 3;
export const LEAP_V = 14;
/** Upward kick each lava burn tick: the body flinches out of the heat (Noita-style), so contact reads. */
export const LAVA_HOP = 9;
/** Seconds the suit stays charred after a lava burn. */
export const SCORCH_T = 1.2;
/** Acid damage per second; the value lives on the tile (TILES[T.ACID_POOL].dps). */
export const ACID_DPS = 24;
export const CLIMB_UP = 5;
export const CLIMB_DOWN = 7;
/** Lift shafts ride this many times faster than ladders. */
export const LIFT_MUL = 3;
export const REACH = 4.2;
export const FIXED_DT = 1 / 60;
/** Columns around the pad where nothing spawns at night. */
export const NIGHT_SAFE = 30;

export interface Controls {
  /** -1..1 */
  moveX: number;
  jump: boolean;
  dig: boolean;
  place: boolean;
  /** Optional: descend ladders faster. */
  down?: boolean;
  /** Tile under the pointer, or null. */
  aim: { tx: number; ty: number } | null;
  /** A touch drill's finger point in tile units: near misses snap to a block (digassist.ts). */
  finger?: { x: number; y: number } | null;
  /** A controller is aiming the pistol: lock a target within `cone` radians; `level` shoots straight
   * ahead when there is none (aim stick at rest). */
  assist?: { cone: number; level: boolean } | null;
  /** Dash (needs dash boots). */
  dash?: boolean;
  /** Reel the grappling rope in (touch REEL hold button; desktop reels by holding dig). */
  reel?: boolean;
}

export const NO_CONTROLS: Controls = { moveX: 0, jump: false, dig: false, place: false, aim: null };

export type GameEvent =
  | { t: 'dig'; x: number; y: number; tile: number }
  /** The drill bit is too weak for this block (drilltier.ts): `need` is the Drill bit level it takes. */
  | { t: 'toohard'; x: number; y: number; tile: number; need: number }
  | { t: 'break'; x: number; y: number; tile: number }
  | { t: 'pickup'; item: ItemId; x: number; y: number }
  | { t: 'place'; x: number; y: number }
  | { t: 'full' }
  | { t: 'chest'; x: number; y: number; items: number; hall?: boolean; vault?: boolean }
  | { t: 'discover'; id: string; name: string }
  /** First sight of an enemy kind this save never met: the HUD names its pattern (teach.ts). */
  | { t: 'teach'; kind: EnemyKind; x: number; y: number }
  /** A sandworm bulges the sand: its lunge comes in `WORM.windup` seconds. */
  | { t: 'wormrumble'; x: number; y: number }
  /** A sluice eel coils: its dart comes in `EEL.windup` seconds. */
  | { t: 'eelcoil'; x: number; y: number }
  /** A rivet drifter lines up its shove: it goes in `DRIFTER.windup` seconds. */
  | { t: 'drifterrev'; x: number; y: number }
  /** Reboot Phase afterimages (echoghost.ts): one appears, is broken for echo, or rebuilds. */
  | { t: 'echorise'; x: number; y: number }
  | { t: 'echograb'; x: number; y: number }
  | { t: 'echorebuild'; x: number; y: number }
  /** Hollow bloom took new rock (bloom.ts). */
  | { t: 'bloomgrow'; x: number; y: number }
  /** A Cleanser at (cx, cy) turned the growth at (x, y) back to rock. */
  | { t: 'bloomclean'; x: number; y: number; cx: number; cy: number }
  /** A bloom heart died at (x, y) and these tiles turned back to rock. */
  | { t: 'gravon'; x: number; y: number }
  | { t: 'bloomwither'; x: number; y: number; cells: Cell[] }
  /** A loose block (sand, ash) lost its support and wobbles before it drops (falling.ts). */
  | { t: 'fallwarn'; x: number; y: number; tile: number }
  /** Many blocks are coming down at once (falling.ts `POUR`). */
  | { t: 'pour'; x: number; y: number; tile: number }
  /** A falling block came to rest at tile (x, y). */
  | { t: 'falland'; x: number; y: number; tile: number }
  /** A falling block broke (on the player, in water, on a torch) into a pickup. */
  | { t: 'fallbreak'; x: number; y: number; tile: number; player: boolean }
  /** A slammer (Frost hulk) landed its telegraphed ground slam at its feet (x, y), reaching `radius` tiles. */
  | { t: 'enemyslam'; x: number; y: number; radius: number; hit: boolean }
  /** A hunting pair (squad.ts) came into view: the HUD names it and how to break it. */
  | { t: 'squadspot'; kinds: readonly [EnemyKind, EnemyKind]; tip: string; x: number; y: number }
  /** A teacher's first touch: a harmless shove instead of damage. */
  | { t: 'teachtouch'; kind: EnemyKind; x: number; y: number }
  | { t: 'recallstart' }
  | { t: 'recallcancel' }
  | { t: 'recall' }
  | { t: 'nightfall' }
  | { t: 'raidstart'; n: number; side: number; theme: RaidTheme }
  | { t: 'raidchew'; x: number; y: number; tile: number }
  | { t: 'raidclear'; n: number; reward: Inventory; blueprint: string | null; chewed: number; secs: number; turrets: number; spikes: number }
  | { t: 'raidend' }
  | { t: 'roomready'; x: number; y: number }
  | { t: 'npcarrive'; kind: NpcKind }
  | { t: 'npcleave'; kind: NpcKind }
  | { t: 'npctalk'; kind: NpcKind }
  | { t: 'merchant'; here: boolean }
  | { t: 'trade'; id: string }
  | { t: 'quest'; npc: QuestNpc; quest: Quest }
  | { t: 'modbuy'; id: ModId }
  | { t: 'research'; id: ResearchId }
  | { t: 'leech'; x: number; y: number; n: number }
  | { t: 'ricochet'; x: number; y: number }
  | { t: 'raidwarn'; n: number; side: number; secs: number; theme: RaidTheme }
  | { t: 'turretshot'; x: number; y: number; tx: number; ty: number }
  | { t: 'spikehit'; x: number; y: number }
  | { t: 'lore'; text: string }
  | { t: 'eat'; item: ItemId }
  | { t: 'cast'; x: number; y: number }
  | { t: 'bite' }
  | { t: 'catch'; item: ItemId; n: number }
  | { t: 'reel' }
  | { t: 'nosoil' }
  | { t: 'nomount' }
  | { t: 'nospace' }
  | { t: 'craftgear'; id: GearId }
  | { t: 'reforge'; id: GearId; prefix: PrefixId }
  | { t: 'mount'; cargo: number }
  | { t: 'garage' }
  | { t: 'deploy'; id: VehicleId }
  | { t: 'part'; id: VehicleId; part: PartId; level: number }
  | { t: 'novehicle'; reason: string }
  /** An accessory found in a chest (tile x, y); `worn` when it went straight into a free socket. */
  | { t: 'gearfound'; id: GearId; x: number; y: number; worn: boolean; boss?: boolean }
  /** A weapon found already rolled (chest: a new weapon; boss refight: the trophy comes back honed). */
  | { t: 'throw'; x: number; y: number }
  | { t: 'parry'; x: number; y: number }
  | { t: 'minearm'; x: number; y: number }
  | { t: 'glaivecatch'; x: number; y: number }
  | { t: 'weaponfound'; id: GearId; prefix: PrefixId; x: number; y: number; boss: boolean }
  /** All accessory sockets are full: take one off first. */
  | { t: 'accfull'; id: GearId }
  /** An armor set tier switched on (sets.ts). */
  | { t: 'setbonus'; id: SetId; n: number }
  /** `over`: items carried past the suit pack once out of a cargo vehicle (they stay; pickups pause). */
  | { t: 'dismount'; over: number }
  | { t: 'hook'; x: number; y: number }
  | { t: 'unhook' }
  | { t: 'dash' }
  | { t: 'boom'; x: number; y: number }
  | { t: 'bossspawn'; id: BossId }
  | { t: 'bosswarn'; kind: AttackKind }
  | { t: 'zapwarn'; x: number; y: number }
  | { t: 'zaphit'; x: number; y: number }
  | { t: 'gridfire'; x: number; y: number; n: number }
  | { t: 'gridhit'; x: number; y: number }
  | { t: 'zappad'; x: number; y: number }
  | { t: 'bossslam'; x: number; y: number; halfW: number; accent: string }
  | { t: 'bosshit'; id: BossId; x: number; y: number; dmg: number; hx: number; hy: number; dir: number }
  | { t: 'bossdown'; id: BossId; first: boolean }
  | { t: 'bossgone' }
  | { t: 'nosummon'; reason: string }
  | { t: 'gateopen' }
  | { t: 'weather'; kind: WeatherKind }
  | { t: 'meteor'; x: number; y: number }
  | { t: 'zap'; x: number; y: number; tx: number; ty: number }
  | { t: 'victory'; first: boolean }
  | { t: 'grow' }
  | { t: 'plant'; crop: CropId; secs: number; wet: boolean }
  | { t: 'harvest'; crop: CropId; n: number; x: number; y: number }
  | { t: 'dawn' }
  | { t: 'fell'; x: number; y: number; tiles: number }
  | { t: 'hurt'; amount: number }
  | { t: 'sizzle'; x: number; y: number }
  | { t: 'rumble'; x: number; y: number }
  | { t: 'erupt'; x: number; y: number }
  | { t: 'bombhit'; x: number; y: number }
  | { t: 'bank'; total: number; trip: TripReport }
  | { t: 'death'; lost: number; medic: boolean; report: DiveReport }
  | { t: 'jump' }
  /** A mid-air jump at the feet (x, y); `by` is the gear that gave it (spring boots, feather charm). */
  | { t: 'airjump'; x: number; y: number; by: GearId | null }
  | { t: 'walljump'; x: number; y: number; side: number }
  | { t: 'pad'; x: number; y: number; spore?: true }
  | { t: 'step' }
  | { t: 'land'; speed: number }
  | { t: 'lowbattery' }
  /** Started charging under a garage bay's roof away from the pad (once per visit). */
  | { t: 'baycharge'; x: number; y: number }
  | { t: 'upgrade'; id: string }
  | { t: 'craft'; id: string }
  | { t: 'smelt'; made: number }
  | { t: 'newdive' }
  | { t: 'award'; id: string; name: string; tier: Tier; gift: Partial<Record<ItemId, number>> }
  | { t: 'goal'; id: string; next: number }
  | { t: 'record'; beat: RecordBeat; value: number; code: string }
  | { t: 'swing'; dir: number }
  | { t: 'echoswing'; dir: number }
  | { t: 'enemyhit'; x: number; y: number; dmg: number; cls?: HitClass; open?: boolean }
  | { t: 'enemykill'; x: number; y: number; kind: EnemyKind }
  | { t: 'surface'; x: number; y: number }
  | { t: 'beamaim'; x: number; y: number }
  | { t: 'beamfire'; x: number; y: number; tx: number; ty: number; hit: boolean }
  | { t: 'fuselit'; x: number; y: number }
  | { t: 'lurkwake'; x: number; y: number }
  | { t: 'leapcoil'; x: number; y: number }
  | { t: 'rampaw'; x: number; y: number }
  | { t: 'ramcrash'; x: number; y: number; dir: number }
  | { t: 'mimicopen'; x: number; y: number }
  | { t: 'trophy'; form: WardenForm; n: number }
  | { t: 'elitespot'; kind: EnemyKind; mod: EliteMod; form?: WardenForm; x: number; y: number }
  | { t: 'heapsplit'; x: number; y: number }
  | { t: 'snatcheye'; x: number; y: number }
  | { t: 'snatch'; x: number; y: number; item: ItemId; n: number }
  | { t: 'snatchgone'; x: number; y: number }
  | { t: 'snatchback'; x: number; y: number; item: ItemId; n: number }
  | { t: 'siphonlink'; x: number; y: number }
  | { t: 'wardlink'; x: number; y: number }
  | { t: 'wardclank'; x: number; y: number }
  | { t: 'snaremark'; x: number; y: number }
  | { t: 'skitterrear'; x: number; y: number }
  | { t: 'maghum'; x: number; y: number }
  | { t: 'magcatch'; x: number; y: number }
  | { t: 'howlin'; x: number; y: number }
  | { t: 'howlout'; x: number; y: number }
  | { t: 'chilled' }
  | { t: 'hail'; why: HailWhy; layer: number }
  | { t: 'snarelash'; x: number; y: number; caught: boolean }
  | { t: 'siphondrink'; x: number; y: number }
  | { t: 'siphonback'; x: number; y: number; n: number }
  | { t: 'lobstoke'; x: number; y: number }
  | { t: 'lobthrow'; x: number; y: number }
  | { t: 'lobsplat'; x: number; y: number; radius: number; hit: boolean }
  | { t: 'puffswell'; x: number; y: number }
  | { t: 'puffcloud'; x: number; y: number }
  | { t: 'nestswell'; x: number; y: number }
  | { t: 'nesthatch'; x: number; y: number }
  | { t: 'tickburst'; x: number; y: number; radius: number; hit: boolean }
  | { t: 'shieldblock'; x: number; y: number; dir: number }
  | { t: 'shoot'; x: number; y: number }
  | { t: 'shothit'; x: number; y: number }
  | { t: 'drip'; x: number; y: number }
  | { t: 'splash'; x: number; y: number; kind: 'acid' | 'debris' }
  | { t: 'steam'; x: number; y: number }
  /** The held breath ran out under water: the suit scrubbers start drawing battery. */
  | { t: 'scrubbers' }
  | { t: 'gas' }
  | { t: 'dronerole'; role: DroneRole; name: string }
  | DroneEvent;

export type Tool = 'drill' | 'blade' | 'pistol' | 'rod' | 'hook';
export const TOOLS: readonly Tool[] = ['drill', 'blade', 'pistol', 'rod', 'hook'];
export const PISTOL_DMG = 8;
export const PISTOL_CD = 0.35;
export const PISTOL_SPEED = 22;
export const PISTOL_LIFE = 0.9;
export const PISTOL_COST = 0.5;
export const HITSTOP = 0.04;

export interface Shot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  /** Damage per hit (defaults to the pistol's). */
  dmg?: number;
  /** Rail bolts pass through enemies (each hit once). */
  pierce?: boolean;
  /** Bombs fall and explode. */
  bomb?: boolean;
  /** Mines fall and stick where they land (mines.ts). */
  mine?: boolean;
  /** Pods fall and stick where they land (turretpod.ts). */
  pod?: boolean;
  /** Ricochet chip: wall bounces left. */
  bounces?: number;
  hit?: number[];
  /** Thrown glaive (glaive.ts): flies out and back. */
  glaive?: GlaiveState;
}

/** Grappling hook: anchored rope with a maximum length (pendulum constraint). */
export interface Hook {
  ax: number;
  ay: number;
  len: number;
}
export const HOOK_RANGE = 14;
export const HOOK_REEL = 9;
export const BOMB_RADIUS = 2.2;
export const JET_THRUST = 95;
export const JET_MAX = 9;
export const JET_DRAIN = 6;
export const GLIDE_FALL = 2.5;
/** How close you must stand to a parked vehicle to get in. */
export const MOUNT_RANGE = 2.5;
export const BLADE_DMG = 12;
export const BLADE_RANGE = 2.1;
export const BLADE_CD = 0.32;
export const MAX_ENEMIES = 8;
/** A pair's partner never appears closer than this to the player (tiles, sideways). */
const SQUAD_MIN_GAP = 7;
export const IFRAMES = 0.8;

/** Wildlife by biome (everywhere else, and Crystal Flats, hares). */
const WILD_BY_BIOME: Partial<Record<number, EnemyKind>> = { [B.JUNGLE]: 'hog', [B.FROST]: 'goat', [B.ASH]: 'lizard' };

/** The ash wave rolls low: any block this high above the floor stops it. */
const WAVE_EYE = 0.4;

/** How long a swing trail shows, and how long after a swing the Echo edge strikes again (seconds). */
export const SWING_TIME = 0.18;
export const ECHO_DELAY = 0.22;

export class Game {
  world: World;
  body: Body = { x: 0, y: 0, vx: 0, vy: 0, onGround: true };
  hp = 100;
  battery = 240;
  carried: Inventory = {};
  stash: Inventory = {};
  upgrades: Levels = {};
  selected: ItemId = 'rust';
  tool: Tool = 'drill';
  enemies: Enemy[] = [];
  /** Seconds of player invulnerability after a hit. */
  iframes = 0;
  /** Meal buffs with seconds left (farming.ts); saved since v17. */
  buffs: Buffs = {};
  /** Remaining swing animation time (render only). */
  swing = 0;
  /** Echo edge: the pending second strike, fixed where the first swing was made. */
  echoSwing: { t: number; x: number; y: number; dir: number; dmg: number; reach: number } | null = null;
  /** The echo strike's trail: time left and where it was struck from. */
  echoSwingT = 0;
  echoSwingAt = { x: 0, y: 0, dir: 1 };
  private rng = mulberry32(1);
  private nextEnemyId = 1;
  private spawnCd = 3;
  private bladeCd = 0;
  /** Seconds left in which a parry blade turns aside the next hit. */
  parryT = 0;
  private readonly deadNests = new Set<number>();
  private pistolCd = 0;
  /** Jumps saved by the ledge pop-up (tests and e2e). */
  ledgeSaves = 0;
  /** Jumps rescued by corner correction this session (tests read it). */
  cornerSaves = 0;
  /** What aim assist is doing, for the view: the locked target and the tile a touch drill snapped to. */
  lock: { id: number; x: number; y: number; t: number } | null = null;
  assistTile: { tx: number; ty: number } | null = null;
  shots: Shot[] = [];
  /** Planted proximity mines (mines.ts). */
  mines: Mine[] = [];
  /** Planted turret pods (turretpod.ts). */
  pods: Pod[] = [];
  /** Called wisps that circle the player (wisp.ts). */
  wisps: Wisp[] = [];
  /** The called robot pup, if any (pup.ts). */
  pup: Pup | null = null;
  fallers: Faller[] = [];
  hazards: HazardField = { emitters: [], gas: [] };
  /** True while the player stands in a gas pocket (render/HUD). */
  inGas = false;
  private debrisCd = 5;
  private gasTick = 0;
  /** Seconds of sim freeze after landing a hit (game feel). */
  hitStop = 0;
  mining: { tx: number; ty: number; progress: number } | null = null;
  facing = 1;
  time = 0;
  runDeepest = 0;
  /** This dive's tally (in memory; reset with each new world). */
  dive: DiveReport = newDive();
  /** The stash when this dive began, so the report can show what the dive added. */
  diveStash: Inventory = {};
  /** The dive tally at the last bank (the trip card shows the difference). */
  tripStart: DiveReport = newDive();
  /** Deepest point (m) since the last bank. */
  tripDeep = 0;
  events: GameEvent[] = [];
  /** Explored map for this dive. */
  fog!: FogMap;
  /** Surface recall progress in seconds (0 = idle). */
  recallT = 0;
  private discoverCd = 0;
  private wasNight = false;
  /** Tonight's base raid, if one is under way (raids.ts). */
  raid: Raid | null = null;
  /** Tonight's raid is coming: which side, how many, and the game time it should start (HUD countdown, map arrow). */
  raidWarn: { side: number; n: number; at: number; theme: RaidTheme } | null = null;
  private gearCache: GearStats | null = null;
  /** Garage whose panel is open (closes when out of reach). */
  garageOpen: { x: number; y: number } | null = null;
  private drillT = 0;
  /** The pet's position (render) and zap cooldown. */
  pet = { x: 0, y: 0, cd: 0 };
  /** Robot NPCs living in base rooms (npcs.ts); derived from the world, never saved. */
  npcs: Npc[] = [];
  private npcSync: { v: number; first: boolean } = { v: -1, first: true };
  /** Merchant presence last frame near the base (null until the first look, so loading is silent). */
  private merchantWas: boolean | null = null;
  /** Current weather or world event (weather.ts). */
  weather: WeatherKind = 'clear';
  /** Falling meteors during a shower. */
  meteors: { x: number; y: number; vx: number; vy: number }[] = [];
  /** Lava bombs in flight from a cinder cone eruption. */
  lavaBombs: LavaBomb[] = [];
  /** Lit blast charges counting down (charges.ts); not saved, a dive restarts clean. */
  fuses: Fuse[] = [];
  /** Lit signal lamps: cell index -> seconds of glow left. */
  signals = new Map<number, number>();
  /** Plates currently sunk (cell -> seconds left); drawing only. */
  platesDown = new Map<number, number>();
  /** Open timer doors: cell index -> seconds until they shut. */
  tdoors = new Map<number, number>();
  /** Wall switches that are on (cell indices); not saved. */
  switchesOn = new Set<number>();
  /** A cone that is rumbling before it erupts (t counts up to ERUPT.rumbleT), or null. */
  rumble: { cone: Structure; t: number } | null = null;
  /** Seconds until the nearest live cone next erupts (counts down only while one is near). */
  eruptCd = 12;
  private meteorAcc = 0;
  /** Active boss fight (one at a time). */
  boss: Boss | null = null;
  bossBolts: BossBolt[] = [];
  /** Telegraph currently shown (render): attack name and seconds of warning left. */
  bossWarn: { kind: AttackKind; t: number } | null = null;
  /** On the equipped vehicle. */
  riding = false;
  /** Grappling hook rope, when attached. */
  hook: Hook | null = null;
  private airJumpsLeft = 0;
  private wallJumpsLeft: number = WALL.maxJumps;
  /** -1/1 while sliding on a wall this frame (render hint), else 0. */
  wallSlide = 0;
  private dashT = 0;
  private dashCd = 0;
  private prevDash = false;
  /** Jetpack flame on this frame (render). */
  jetting = false;
  /** Gliding this frame (render). */
  gliding = false;
  /** Items lying in the world. */
  drops: Drop[] = [];
  /** Chest whose window is open (closes when out of reach). */
  chestOpen: { x: number; y: number } | null = null;
  private prevDig = false;
  /** Fishing line state (rod tool). */
  /** In the air after a jump pad launch: no jump cut, no fall damage on the next landing. */
  padLaunch = false;
  /** Riding a zipline (zipline.ts); null on foot. Not saved. */
  zip: Ride | null = null;
  fishing: Fishing | null = null;
  /** Casts so far this session (seeds the bite timer and catch). */
  private casts = 0;
  /** Liquid tile the player's body centre is in (0 = none). */
  inLiquid = 0;
  /** The helmet itself is under a liquid surface. */
  headUnder = false;
  /** Helmet inside a ripe spore garden's haze (spores.ts): it counts as under for the breath rule. */
  inHaze = false;
  /** Near a spore garden: the music switches to the fungal mood (`gardenMood`, checked twice a second). */
  inGarden = false;
  /** Inside a buried dune sea (`duneArea`, checked with the garden check). */
  inDunes = false;
  /** Inside a drowned hall's surroundings (`drownedArea`). */
  inDrowned = false;
  /** Around an orbital wreck (`orbitalArea`), and floating inside its live gravity field this frame. */
  inOrbital = false;
  /** Around a wreck whose core still hums (the music's weightless mood). */
  orbitalHum = false;
  lowGrav = false;
  /** Near a living bloom heart (`bloomArea`), and against its growth this frame. */
  inBloom = false;
  bloomTouch = false;
  private bloom: BloomField | null = null;
  private gardenT = 0;
  /** Seconds of held breath spent (breath.ts). */
  breathSpent = 0;
  /** The suit scrubbers are drawing extra battery right now. */
  scrubbersOn = false;
  private acidTick = 0;
  /** Seconds until a lavafall burns again while the player stands in it. */
  private fallBurn = 0;
  /** Seconds of charred suit left after a lava burn (render tints the player, read by e2e). */
  scorch = 0;
  /** Seconds a rime howler's frost still slows your walk. */
  chill = 0;
  /** The Hollow has already radioed this dive (hail.ts). */
  hailed = false;
  /** Render-only ease after an auto-step: tiles the drawn body still sits below the real one (decays to 0). */
  stepLift = 0;
  /** Base power grid snapshot (solar vs smelters), refreshed twice a second. */
  power: PowerState = newPower();
  private smeltProgress = 0;
  private machineCounts = { solars: 0, smelters: 0, batteries: 0, miners: 0, drones: 0 };
  /** Drone bay carry-over; not saved (at most one load is lost on reload). */
  private droneProgress = 0;
  private droneCount = 0;
  private mineProgress = 0;
  private mineCount = 0;
  private machineAcc = 0;
  /** Field drones launched from bays with a non-survey role (drones.ts). */
  drones: FieldDrone[] = [];
  /** Base turrets with their cooldown and barrel aim (defences.ts), re-synced with the machine scan. */
  turrets: Turret[] = [];
  private spikeAcc = 0;
  private surveyCount = 0;
  private liquidAcc = 0;
  private liquidTick = 0;
  private save: SaveData;
  private coyote = 0;
  private jumpBuf = 0;
  private prevJump = false;
  private placeCd = 0;
  private digTick = 0;
  private fullCd = 0;
  /** Loose blocks wobbling before they drop, and blocks in flight (falling.ts); transient, not saved. */
  fallWarns: FallWarn[] = [];
  fallBodies: FallBody[] = [];
  private readonly pour: PourMeter = { ages: [], quiet: 0 };
  collapseWarns: CollapseWarn[] = [];
  private collapseCd = COLLAPSE.period;
  private lowWarned = false;
  /** The garage bay charging the battery this step (null when not under a field garage; render + e2e). */
  bayCharging: { x: number; y: number } | null = null;
  private wasGround = true;

  constructor(save: SaveData = defaultSave()) {
    this.save = structuredClone(save);
    // Older in-memory saves (tests, fixtures) may lack awards; unlocks already earned are granted quietly.
    this.save.awards = this.save.awards ? sanitizeAwards(this.save.awards) : newAwards();
    checkAwards(this.save.awards);
    this.goalAt = chainIndex(this.save.awards, this.save.bosses);
    if (!Array.isArray(this.save.codex)) this.save.codex = [];
    this.save.met = sanitizeMet(this.save.met);
    this.save.quests = sanitizeQuests(this.save.quests);
    if (!validPin(this.save.pin, this.save.quests)) this.save.pin = null;
    this.save.gear = sanitizeGear(this.save.gear);
    if (!this.save.garage) this.save.garage = defaultGarage();
    if (!Array.isArray(this.save.bosses)) this.save.bosses = [];
    if (!this.save.drones || typeof this.save.drones !== 'object') this.save.drones = {};
    if (!this.save.droneRules || typeof this.save.droneRules !== 'object') this.save.droneRules = {};
    if (!Array.isArray(this.save.records)) this.save.records = [];
    this.stash = { ...save.stash };
    this.upgrades = { ...save.upgrades };
    this.buffs = { ...(this.save.buffs ?? {}) };
    // Crash/refresh safety: loot carried at last save is banked, never lost.
    const carried = { ...save.carried };
    let bankedTotal = 0;
    for (const id of Object.keys(carried) as ItemId[]) {
      const n = carried[id] ?? 0;
      if (ITEMS[id].kit) {
        invAdd(this.carried, id, n);
        continue;
      }
      bankedTotal += n;
      invAdd(this.stash, id, n);
    }
    this.save.stats.banked += bankedTotal;
    this.save.carried = {};
    this.restock();
    // The current world persists until death: regenerate it from its seed, then replay the player's edits.
    this.world = generateWorld(this.diveSeed(), this.save.worldSize.w, this.save.worldSize.h);
    if (this.rebootOn) seedEcho(this.world);
    this.fog = new FogMap(this.world);
    this.fog.revealSky(this.world);
    applyDiff(this.world, this.fog, this.save.world);
    stampBase(this.world, this.save.base);
    stampWalls(this.world, this.save.walls);
    openGates(this.world, this.gateBossesBeaten());
    this.respawn(false);
    this.time = this.save.away.time;
    this.power = { ...newPower(), charge: this.save.away.charge };
  }

  /**
   * Run base machines for the time spent away (cap 8 h, clock-skew safe). Call once after loading, with the wall clock in ms.
   * Returns the summary, or null if the player was away less than a minute or there is nothing to run.
   */
  /** Crops that ripened during the last applyOffline (main.ts toasts it). */
  offlineRipe = 0;

  applyOffline(now: number): OfflineResult | null {
    const secs = awaySeconds(this.save.away.savedAt, now);
    this.save.away.savedAt = 0; // never apply the same absence twice
    if (secs < OFFLINE_MIN) return null;
    // Crops keep growing while you are away (robots are not synced yet, so only ponds and sprinklers water).
    this.offlineRipe = this.world.crops.size > 0 ? growCrops(this.world, secs) : 0;
    this.machineCounts = scanMachines(this.world);
    // Field drones idle while you are away; only survey bays keep working (and drawing power).
    const m = { ...this.machineCounts, drones: surveyBays(listBays(this.world), this.save.drones) };
    if (m.smelters + m.miners + m.drones === 0 && m.batteries === 0) return null;
    const r = simulateOffline(this.stash, m, { progressSmelt: this.smeltProgress, progressMine: this.mineProgress, mineCount: this.mineCount, droneProgress: this.droneProgress, droneCount: this.droneCount, charge: this.power.charge, time: this.time }, secs);
    this.smeltProgress = r.progressSmelt;
    this.mineProgress = r.progressMine;
    this.mineCount = r.mineCount;
    this.droneProgress = r.droneProgress;
    this.droneCount = r.droneCount;
    this.time = r.time;
    this.power = { ...this.power, charge: r.charge };
    return r.metal + r.scrap + r.rust + r.wire + r.crystal > 0 ? r : null;
  }

  get derived(): Derived {
    const d = derive(this.upgrades);
    const g = this.gear;
    const r = applyResearch({ ...d, maxHp: d.maxHp + g.maxHp, digPower: d.digPower * g.digMul, lampRadius: d.lampRadius + g.light }, this.save.research);
    // A cargo hold adds pack space only while you ride the vehicle.
    const cargo = cargoOf(this.vehicle);
    return cargo > 0 ? { ...r, packCap: r.packCap + cargo } : r;
  }

  /** Prerequisite perks still missing before `id` can be studied. */
  researchNeeds(id: ResearchId): ResearchId[] {
    return researchMissing(this.save.research, id);
  }

  hasResearch(id: ResearchId): boolean {
    return this.save.research.includes(id);
  }

  /** The Scientist studies a perk: it must live in the base, prerequisites done, you can shop and pay from the stash. */
  canResearch(id: ResearchId): boolean {
    return !this.hasResearch(id) && researchMissing(this.save.research, id).length === 0 && this.hasNpc('scientist') && this.canShop() && canAfford(this.stash, this.npcPrice('scientist', RESEARCH[id].cost));
  }

  /** Study a perk for good. Battery and HP gains fill up right away so the new headroom is felt at once. */
  research(id: ResearchId): boolean {
    if (!this.canResearch(id)) return false;
    pay(this.stash, this.npcPrice('scientist', RESEARCH[id].cost));
    const before = this.derived;
    this.save.research.push(id);
    const after = this.derived;
    this.battery = Math.min(after.maxBattery, this.battery + Math.max(0, after.maxBattery - before.maxBattery));
    this.hp = Math.min(after.maxHp, this.hp + Math.max(0, after.maxHp - before.maxHp));
    this.emit({ t: 'research', id });
    return true;
  }

  /** Combined stats of the equipped gear (cached until the loadout changes). */
  get gear(): GearStats {
    if (!this.gearCache) {
      const g = this.save.gear;
      const withPrefix = applyPrefixes(gearStats(g.equip, g.acc), g.equip.melee && g.prefix[g.equip.melee], g.equip.ranged && g.prefix[g.equip.ranged]);
      this.gearCache = applyMods(withPrefix, this.save.mods.fit);
    }
    return this.gearCache;
  }

  ownsMod(id: ModId): boolean {
    return this.save.mods.owned.includes(id);
  }

  fittedMod(slot: ModSlot): ModId | undefined {
    return this.save.mods.fit[slot];
  }

  /** The Gunsmith builds a chip: it must live in the base, you must be able to shop and pay from the stash. */
  canBuyMod(id: ModId): boolean {
    return !this.ownsMod(id) && this.hasNpc('gunsmith') && this.canShop() && canAfford(this.stash, this.npcPrice('gunsmith', MODS[id].cost));
  }

  /** Buy a chip and fit it right away (like crafted gear is equipped right away). */
  buyMod(id: ModId): boolean {
    if (!this.canBuyMod(id)) return false;
    pay(this.stash, this.npcPrice('gunsmith', MODS[id].cost));
    this.save.mods.owned.push(id);
    this.fitMod(id);
    this.emit({ t: 'modbuy', id });
    return true;
  }

  /** Fit or take out an owned chip; free, wherever the workshop is open. */
  fitMod(id: ModId): boolean {
    if (!this.canShop() || !fitMod(this.save.mods, id)) return false;
    this.gearCache = null;
    return true;
  }

  /** Every owned gear id (read-only view for the UI). */
  ownedGearIds(): readonly GearId[] {
    return this.save.gear.owned;
  }

  ownsGear(id: GearId): boolean {
    return this.save.gear.owned.includes(id);
  }

  equipped(slot: GearSlot): GearId | undefined {
    return this.save.gear.equip[slot];
  }

  /** Worn accessories in socket order (at most ACC_SLOTS). */
  get accessories(): readonly GearId[] {
    return this.save.gear.acc;
  }

  /** Everything worn right now: the slot loadout, then the accessory sockets. */
  get wornGear(): GearId[] {
    const out: GearId[] = [];
    for (const id of Object.values(this.save.gear.equip)) if (id) out.push(id);
    return out.concat(this.save.gear.acc);
  }

  /** The slot loadout (read-only copy; set bonuses and tooltips read it). */
  get loadout(): Loadout {
    return { ...this.save.gear.equip };
  }

  /** Armor sets with at least one piece worn, and which tiers are on. */
  get sets(): SetState[] {
    return setStates(this.save.gear.equip);
  }

  /** Is this gear worn right now (its slot, or an accessory socket)? */
  isWorn(id: GearId): boolean {
    return GEAR[id].slot === 'acc' ? this.save.gear.acc.includes(id) : this.save.gear.equip[GEAR[id].slot] === id;
  }

  canCraftGear(id: GearId): boolean {
    return (!GEAR[id].reboot || this.rebooted) && !GEAR[id].bossOnly && !GEAR[id].garage && !this.ownsGear(id) && this.isAtBase() && canAfford(this.stash, GEAR[id].cost);
  }

  /** Build gear at the workshop from stashed materials; it is equipped right away. */
  craftGear(id: GearId): boolean {
    if (!this.canCraftGear(id)) return false;
    pay(this.stash, GEAR[id].cost);
    this.save.gear.owned.push(id);
    this.equipGear(id);
    this.emit({ t: 'craftgear', id });
    return true;
  }

  /** The rolled prefix of an owned weapon (undefined = plain). */
  prefixOf(id: GearId): PrefixId | undefined {
    return this.save.gear.prefix[id];
  }

  /** Any owned melee or ranged weapon can be reforged at the base for its visible price. */
  canReforge(id: GearId): boolean {
    const slot = GEAR[id].slot;
    return (slot === 'melee' || slot === 'ranged') && this.ownsGear(id) && this.isAtBase() && canAfford(this.stash, REFORGE_COST[slot]);
  }

  /** Pay and roll a new prefix (never the same one twice in a row). Deterministic: world seed + reforge count. */
  reforge(id: GearId): boolean {
    if (!this.canReforge(id)) return false;
    const slot = GEAR[id].slot as WeaponSlot;
    pay(this.stash, REFORGE_COST[slot]);
    const g = this.save.gear;
    const p = rollReforge(slot, id, g.reforges, this.world.seed, g.prefix[id]);
    g.reforges++;
    g.prefix[id] = p;
    this.gearCache = null;
    this.emit({ t: 'reforge', id, prefix: p });
    return true;
  }

  /** Equip owned gear in its slot (equipping the worn item again takes it off, except starter weapons). */
  equipGear(id: GearId): boolean {
    if (!this.ownsGear(id)) return false;
    const slot = GEAR[id].slot;
    const tiersBefore = activeTierKeys(this.save.gear.equip);
    if (slot === 'acc') {
      const next = toggleAccessory(this.save.gear.acc, id);
      if (!next) {
        this.emit({ t: 'accfull', id });
        return false;
      }
      this.save.gear.acc = next;
    } else if (this.save.gear.equip[slot] === id && slot !== 'melee' && slot !== 'ranged') delete this.save.gear.equip[slot];
    else this.save.gear.equip[slot] = id;
    if (slot === 'vehicle' && !this.save.gear.equip.vehicle) this.riding = false;
    this.gearCache = null;
    this.hp = Math.min(this.hp, this.derived.maxHp);
    for (const k of activeTierKeys(this.save.gear.equip)) {
      if (tiersBefore.includes(k)) continue;
      const [sid, n] = k.split(':');
      this.emit({ t: 'setbonus', id: sid as SetId, n: Number(n) });
    }
    return true;
  }

  /**
   * V: get in the parked vehicle when standing next to it, or get out (it stays parked where you leave it).
   * Vehicles come from a garage (DEPLOY); there is one deployed vehicle at a time.
   */
  toggleRide(): boolean {
    const g = this.save.garage;
    const b = this.body;
    if (this.riding) {
      const id = this.save.gear.equip.vehicle;
      this.riding = false;
      if (id && isVehicle(id)) g.parked = { id, x: b.x, y: b.y };
      this.emit({ t: 'dismount', over: Math.max(0, invTotal(this.carried) - this.derived.packCap) });
      return true;
    }
    const p = this.parkedVehicle();
    if (!p) {
      this.emit({ t: 'novehicle', reason: this.save.gear.owned.some((x) => isVehicle(x)) ? 'Deploy a vehicle from your garage first' : 'Build a garage (fabricator) to make vehicles' });
      return false;
    }
    if (Math.hypot(p.x - b.x, p.y - b.y) > MOUNT_RANGE) {
      this.emit({ t: 'novehicle', reason: 'Walk up to your vehicle to get in' });
      return false;
    }
    this.save.gear.equip.vehicle = p.id;
    this.gearCache = null;
    g.parked = null;
    this.riding = true;
    this.hook = null;
    b.x = p.x;
    this.emit({ t: 'mount', cargo: cargoOf(p.id) });
    return true;
  }

  /** The parked vehicle, resolving the "beside the pad" placeholder from old saves. */
  parkedVehicle(): { id: VehicleId; x: number; y: number } | null {
    const p = this.save.garage.parked;
    if (!p) return null;
    if (!Number.isFinite(p.x) || !Number.isFinite(p.y)) {
      p.x = this.world.padX + 3.5;
      p.y = this.world.padY;
    }
    return p;
  }

  get vehicle(): GearId | null {
    return this.riding ? (this.save.gear.equip.vehicle ?? null) : null;
  }

  /** Stats of the vehicle being ridden (with its parts), or null on foot. */
  get vstats(): ReturnType<typeof vehicleStats> | null {
    const v = this.vehicle;
    return v && isVehicle(v) ? vehicleStats(v, partsOf(this.save.garage, v)) : null;
  }

  /** How full the ridden vehicle's cargo hold is, 0..1 (crates light up in the hull). */
  get cargoFill(): number {
    const cargo = cargoOf(this.vehicle);
    return cargoLoad(invTotal(this.carried), this.derived.packCap - cargo, cargo);
  }

  /** A garage bay within reach (E). */
  garageNear(): { x: number; y: number } | null {
    const b = this.body;
    for (let y = Math.floor(b.y - 4); y <= Math.floor(b.y + 2); y++)
      for (let x = Math.floor(b.x - 4); x <= Math.floor(b.x + 4); x++) if (this.world.get(x, y) === T.GARAGE && this.reachable(x, y)) return { x, y };
    return null;
  }

  /** A carport around the bay: plate back wall and a metal roof, only where there is open air. */
  private buildGarageFrame(tx: number, ty: number): void {
    const w = this.world;
    for (let dx = -3; dx <= 3; dx++) {
      for (let dy = -3; dy <= 0; dy++) if (w.wall(tx + dx, ty + dy) === W.NONE) w.setWall(tx + dx, ty + dy, W.PLATE);
      if (w.get(tx + dx, ty - 4) === T.AIR) w.set(tx + dx, ty - 4, T.METAL);
    }
  }

  private garageOk(): boolean {
    return !!this.garageOpen && this.world.get(this.garageOpen.x, this.garageOpen.y) === T.GARAGE;
  }

  canBuildVehicle(id: VehicleId): boolean {
    return this.garageOk() && !this.ownsGear(id) && canAfford(this.stash, VEHICLES[id].cost);
  }

  /** Build a vehicle in the open garage (paid from the stash) and park it beside the bay. */
  buildVehicle(id: VehicleId): boolean {
    if (!this.canBuildVehicle(id)) return false;
    pay(this.stash, VEHICLES[id].cost);
    this.save.gear.owned.push(id);
    this.deployVehicle(id);
    this.emit({ t: 'craftgear', id });
    return true;
  }

  /** Park an owned vehicle beside the open garage's bay (it replaces the deployed one). */
  deployVehicle(id: VehicleId): boolean {
    const at = this.garageOpen;
    if (!at || !this.garageOk() || !this.ownsGear(id)) return false;
    if (this.riding) this.riding = false;
    this.save.gear.equip.vehicle = id;
    this.gearCache = null;
    // Ground vehicles under the carport roof (it spans 3 tiles each side), flyers just outside it.
    this.save.garage.parked = { id, x: at.x + parkOffset(id), y: at.y + 1 };
    this.emit({ t: 'deploy', id });
    return true;
  }

  /** Installed part levels of a vehicle (for the garage panel). */
  vehicleParts(id: VehicleId): Readonly<PartLevels> {
    return partsOf(this.save.garage, id);
  }

  /** True when the RIDE button should show: riding, or standing by the parked vehicle. */
  canMount(): boolean {
    if (this.riding) return true;
    const p = this.parkedVehicle();
    return !!p && Math.hypot(p.x - this.body.x, p.y - this.body.y) <= MOUNT_RANGE;
  }

  canUpgradePart(id: VehicleId, part: PartId): boolean {
    const lv = partsOf(this.save.garage, id)[part];
    return this.garageOk() && this.ownsGear(id) && lv < MAX_PART && canAfford(this.stash, partCost(part, lv));
  }

  upgradePart(id: VehicleId, part: PartId): boolean {
    if (!this.canUpgradePart(id, part)) return false;
    const levels = { ...partsOf(this.save.garage, id) };
    pay(this.stash, partCost(part, levels[part]));
    levels[part]++;
    this.save.garage.parts[id] = levels;
    this.emit({ t: 'part', id, part, level: levels[part] });
    return true;
  }

  /** Vehicle extras each frame: battery drain, ramming enemies, the drill tank's tunnelling. */
  private stepVehicle(dt: number): void {
    const vs = this.vstats;
    if (!vs) return;
    const b = this.body;
    if (!this.isAtBase() && !vs.flying) this.battery = Math.max(0, this.battery - vs.drain * dt);
    if (this.battery === 0 && !this.isAtBase()) {
      this.toggleRide();
      return;
    }
    if (vs.ram > 0 && Math.abs(b.vx) > 5) {
      for (const e of this.enemies) {
        if (e.hp <= 0 || e.iframes > 0 || !enemyOverlapsBox(e, b.x + Math.sign(b.vx) * 0.6, b.y - 0.6, 0.7, 0.6)) continue;
        this.damageEnemy(e, vs.ram, Math.sign(b.vx), 'ram');
      }
    }
    if (vs.drill) {
      this.drillT -= dt;
      if (this.drillT <= 0) {
        this.drillT = 0.18;
        const fx = Math.floor(b.x + this.facing * 1.1);
        for (const fy of [Math.floor(b.y - 0.5), Math.floor(b.y - 1.5)]) {
          const t = this.world.get(fx, fy);
          if (!TILES[t].solid || !isMinable(t) || t === T.PAD || t === T.CHEST) continue;
          if (Math.abs(fx - this.world.padX) <= 8 && Math.abs(fy - this.world.padY) <= 10) continue;
          const drop = TILES[t].drop;
          if (drop && invTotal(this.carried) >= this.derived.packCap) continue;
          this.world.set(fx, fy, T.AIR);
          if (drop) {
            invAdd(this.carried, drop, 1);
            this.emit({ t: 'pickup', item: drop, x: fx, y: fy });
          }
          this.emit({ t: 'break', x: fx, y: fy, tile: t });
        }
      }
    }
  }

  get depth(): number {
    return Math.max(0, this.body.y - this.world.padY);
  }

  get muted(): boolean {
    return this.save.settings.muted;
  }

  setMuted(m: boolean): void {
    this.save.settings.muted = m;
  }

  /** Settings screen options (volumes, shake, UI size). */
  get prefs(): Prefs {
    const s = this.save.settings;
    return { master: s.master, musicVol: s.musicVol, sfxVol: s.sfxVol, shake: s.shake, uiSize: s.uiSize, oreMarks: s.oreMarks, flashes: s.flashes, stickSide: s.stickSide, haptics: s.haptics };
  }

  /** Desktop key bindings. */
  get keys(): KeyMap {
    return this.save.settings.keys;
  }

  rebindKey(id: BindId, code: string): KeyMap {
    this.save.settings.keys = rebind(this.save.settings.keys, id, code);
    return this.keys;
  }

  resetKeys(): KeyMap {
    this.save.settings.keys = { ...DEFAULT_KEYS };
    return this.keys;
  }

  /** Step one option by d (clamped); returns the new prefs. */
  stepPref(key: PrefKey, d: number): Prefs {
    Object.assign(this.save.settings, stepPref(this.prefs, key, d));
    return this.prefs;
  }

  get raidsOn(): boolean {
    return this.save.settings.raids;
  }

  /** Opt in or out of night base raids; turning them off sends tonight's raiders away. */
  setRaids(on: boolean): void {
    this.save.settings.raids = on;
    if (!on) this.endRaid();
  }

  get musicOn(): boolean {
    return this.save.settings.music !== false;
  }

  setMusic(on: boolean): void {
    this.save.settings.music = on;
  }

  get stats(): SaveData['stats'] {
    return this.save.stats;
  }

  /** Echo afterimages waiting to be broken or to rebuild (this dive only, never saved). */
  ghosts: EchoGhost[] = [];

  private stepEchoes(dt: number): void {
    if (this.ghosts.length === 0) return;
    const { left, grabbed, rebuilt } = stepGhosts(this.world, this.ghosts, this.body.x, this.body.y - BODY_H / 2, dt);
    this.ghosts = left;
    for (const g of grabbed) {
      addDrop(this.drops, makeDrop('echo', 1, g.x, g.y - 0.6, 0, -6));
      this.emit({ t: 'echograb', x: g.x, y: g.y - 0.5 });
    }
    for (const g of rebuilt) {
      if (this.enemies.length >= MAX_ENEMIES + 3) continue;
      const e = makeEnemy(this.nextEnemyId++, g.kind, g.x, g.y, this.rng() * 6.28);
      e.hp *= LAYERS[layerAt(e.y - this.world.padY)].enemyHp * weatherEnemy(this.weather).hp;
      e.maxHp = e.hp;
      e.echoed = true;
      // The same grace as a fresh hit, so a rebuild on top of the player is never a free bite.
      e.iframes = 0.8;
      this.enemies.push(e);
      this.emit({ t: 'echorebuild', x: g.x, y: g.y - 0.5 });
    }
  }

  /** The Reboot Phase has been started (it stays on). */
  get rebooted(): boolean {
    return this.save.reboot;
  }

  /** Reboot effects apply to your own worlds, not to shared codes, so records compare. */
  get rebootOn(): boolean {
    return this.save.reboot && this.save.worldSeed === null;
  }

  get canReboot(): boolean {
    return canReboot(this.save.bosses, this.save.reboot);
  }

  /** Start the Reboot Phase from the pad. One-way; false when not unlocked, away from base or already on. */
  startReboot(): boolean {
    if (!this.canReboot || !this.isAtBase()) return false;
    this.save.reboot = true;
    if (this.rebootOn) seedEcho(this.world);
    return true;
  }

  get runs(): number {
    return this.save.runs;
  }

  private diveSeed(): number {
    return this.save.worldSeed ?? mixSeed(this.save.seedBase, this.save.runs);
  }

  /** Shareable code for the current world (see seedcode.ts). */
  /**
   * Your local record for this world when it came from a shared code (Daily Dive, a friend's code);
   * null on a random world. A shared world loaded from an older save gets its record on first use.
   */
  worldRecord(): WorldRecord | null {
    if (this.save.worldSeed === null) return null;
    const code = this.seedCode;
    if (this.save.records[0]?.code === code) return this.save.records[0];
    const r = this.save.records.find((k) => k.code === code);
    return r ?? startAttempt(this.save.records, code);
  }

  /** This world is smaller than new worlds (a pre-v28 save): the workshop offers a bigger one. */
  get legacyWorld(): boolean {
    return isLegacySize(this.save.worldSize);
  }

  /** Size of the world in play (from the save; new worlds take the current size). */
  get worldSize(): { w: number; h: number } {
    return { ...this.save.worldSize };
  }

  get seedCode(): string {
    return encodeSeed(this.diveSeed());
  }

  /**
   * A garage placed out in the world is a forward outpost: under its roof the battery charges at
   * BAY_CHARGE per second (faster than any drain), on foot or in a vehicle. The pad already refills.
   */
  private stepBay(dt: number, max: number): void {
    const bay = this.isAtBase() || this.hp <= 0 ? null : bayAt(this.world, this.body.x, this.body.y, T.GARAGE, this.vstats?.flying ?? false);
    if (bay && !this.bayCharging) this.emit({ t: 'baycharge', x: bay.x, y: bay.y });
    this.bayCharging = bay;
    if (!bay) return;
    this.battery = bayCharge(this.battery, max, dt);
    if (this.battery > max * 0.2) this.lowWarned = false;
  }

  isAtBase(): boolean {
    const b = this.body;
    return (
      Math.abs(b.x - (this.world.padX + 0.5)) <= PAD_HALF + 2 &&
      b.y <= this.world.padY + 0.05 &&
      b.y >= this.world.padY - 6
    );
  }

  drainEvents(): GameEvent[] {
    const e = this.events;
    this.events = [];
    return e;
  }

  private emit(e: GameEvent): void {
    if (this.events.length < 256) this.events.push(e);
    if (e.t === 'award' || e.t === 'goal') return;
    countEvent(this.save.awards, e);
    foldDive(this.dive, e);
    noteCodexEvent(this.save.awards, e);
    this.awardCheck();
  }

  /** Unlock awards whose goals are met and announce each one. */
  private awardCheck(): void {
    for (const d of checkAwards(this.save.awards)) {
      // A small one-time gift lands in the base stash with the star (nothing to claim, nothing expires).
      const gift = awardGift(d);
      for (const k of Object.keys(gift) as ItemId[]) invAdd(this.stash, k, gift[k] ?? 0);
      if (this.isAtBase()) this.restock();
      this.emit({ t: 'award', id: d.id, name: d.name, tier: d.tier, gift });
    }
    const gi = chainIndex(this.save.awards, this.save.bosses);
    if (gi > this.goalAt) {
      const done = GOAL_STEPS[this.goalAt];
      this.goalAt = gi;
      if (done) this.emit({ t: 'goal', id: done.id, next: gi });
    }
  }

  /** Pack-only goods waiting in the stash (gifts, quest rewards, what a death kept) go back into the pack. */
  private restock(): void {
    if (this.stash && this.carried) restockKit(this.stash, this.carried, this.derived.packCap);
  }

  /** Quests finished per robot. */
  get questLog(): Readonly<QuestLog> {
    return this.save.quests;
  }

  /** The robot lives here and its open quest can be handed in now (drives the "!" over its head). */
  questReady(npc: NpcKind): boolean {
    return isQuestNpc(npc) && this.hasNpc(npc) && questReady(this.save.quests, npc, this.stash);
  }

  /** Hand the robot's open quest in from the stash (it must live in your base, and you must be there). */
  deliverQuest(npc: QuestNpc): boolean {
    if (!this.canShop() || !this.hasNpc(npc)) return false;
    const quest = deliverQuest(this.save.quests, npc, this.stash);
    if (!quest) return false;
    if (this.save.pin === `q:${npc}`) this.save.pin = null;
    this.restock();
    this.emit({ t: 'quest', npc, quest });
    return true;
  }

  /** The pinned recipe or quest, or null. */
  get pin(): PinId | null {
    return this.save.pin;
  }

  /** Track a recipe or quest on the HUD; the same pin again clears it. */
  togglePin(pin: PinId): boolean {
    if (this.save.pin === pin) this.save.pin = null;
    else if (validPin(pin, this.save.quests)) this.save.pin = pin;
    else return false;
    return true;
  }

  /** Progress of the tracked goal for the HUD card. */
  get tracker(): Tracker | null {
    return trackerFor(this.save.pin, this.save.quests, this.stash, this.carried);
  }

  /** First unfinished guided goal (ftue.ts); set quietly on load. */
  private goalAt = 0;

  /** The current guided goal (first minutes, then what next) with progress, or null once the chain is done. */
  get goal(): ReturnType<typeof chainGoal> {
    return chainGoal(this.save.awards, this.save.bosses);
  }

  /** Suit paint worn now (earned and chosen), or null for the default look. */
  get paint(): PaintDef | null {
    return activePaint(this.save.awards, this.save.paint);
  }

  /** Cycle the suit paint: default -> each earned paint -> default. Returns the new paint (or null). */
  /** Helmet shell paint worn now, or null for the default look (lamp tier / crafted helmet). */
  get helmPaint(): PaintDef | null {
    return activePaint(this.save.awards, this.save.paintHelm);
  }

  /** Vehicle hull paint (every vehicle), or null for each vehicle's own colours. */
  get ridePaint(): PaintDef | null {
    return activePaint(this.save.awards, this.save.paintRide);
  }

  /** Paint worn in one slot. */
  paintIn(slot: PaintSlot): PaintDef | null {
    return slot === 'helm' ? this.helmPaint : slot === 'ride' ? this.ridePaint : this.paint;
  }

  /** Next earned paint for a slot (default -> each earned -> default). */
  cyclePaint(slot: PaintSlot = 'suit'): PaintDef | null {
    const next = nextPaint(this.save.awards, this.paintIn(slot)?.id ?? null);
    if (slot === 'helm') this.save.paintHelm = next;
    else if (slot === 'ride') this.save.paintRide = next;
    else this.save.paint = next;
    return this.paintIn(slot);
  }

  /** Codex screen rows (places, creatures, logs) from what this save knows. */
  /** Boss trinkets owned / total (codex collection line). */
  get trinkets(): { found: number; total: number } {
    return trinketCount(this.save.gear.owned);
  }

  get codexRows(): CodexRow[] {
    return codexRows({ codex: this.save.codex, bosses: this.save.bosses, awards: this.save.awards, present: CREW_KINDS.filter((k) => this.hasNpc(k)), owned: this.save.gear.owned, wardens: this.save.wardens });
  }

  /** Award progress (read-only view for the AWARDS page). */
  get awards(): Readonly<Awards> {
    return this.save.awards;
  }

  /** Put the player on the pad with full health and battery. A fresh world also gets a fresh map. */
  private respawn(freshWorld: boolean): void {
    if (freshWorld) {
      this.fog = new FogMap(this.world);
      this.fog.revealSky(this.world);
    }
    this.recallT = 0;
    this.shots = [];
    this.mines = [];
    this.pods = [];
    this.wisps = [];
    this.pup = null;
    this.drops = [];
    this.ghosts = [];
    this.boss = null;
    this.bossBolts = [];
    this.bossWarn = null;
    this.chestOpen = null;
    this.fishing = null;
    this.fallers = [];
    this.hazards = placeHazards(this.world);
    this.inGas = false;
    this.breathSpent = 0;
    this.headUnder = false;
    this.inHaze = false;
    this.inGarden = false;
    this.inDunes = false;
    this.inDrowned = false;
    this.inBloom = false;
    this.inOrbital = false;
    this.orbitalHum = false;
    this.lowGrav = false;
    this.bloomTouch = false;
    this.bloom = null;
    this.gardenT = 0;
    this.scrubbersOn = false;
    this.debrisCd = 5;
    this.gasTick = 0;
    const d = this.derived;
    this.body = { x: this.world.padX + 0.5, y: this.world.padY, vx: 0, vy: 0, onGround: true };
    unstick(this.world, this.body);
    this.hp = d.maxHp;
    this.battery = d.maxBattery;
    this.mining = null;
    this.enemies = [];
    this.ghosts = [];
    this.raid = null;
    // A new world rebuilds the base from the save: robots re-home silently.
    this.npcs = [];
    this.npcSync = { v: -1, first: true };
    this.merchantWas = null;
    this.iframes = 0;
    this.swing = 0;
    this.echoSwing = null;
    this.echoSwingT = 0;
    this.bladeCd = 0;
    this.parryT = 0;
    this.spawnCd = 3;
    this.rng = mulberry32(this.diveSeed() ^ 0x5eed);
    this.collapseWarns = [];
    this.collapseCd = COLLAPSE.period;
    this.lavaBombs = [];
    this.fuses = [];
    this.signals.clear();
    this.tdoors.clear();
    this.switchesOn.clear();
    this.rumble = null;
    this.eruptCd = 12;
    this.runDeepest = 0;
    this.hailed = false;
    this.lowWarned = false;
    this.wasGround = true;
  }

  private newWorld(worldSeed: number | null = null): void {
    this.save.base = captureBase(this.world);
    this.save.walls = captureWalls(this.world);
    this.save.runs += 1;
    this.save.worldSeed = worldSeed;
    this.dive = newDive();
    this.diveStash = { ...this.stash };
    this.tripStart = newDive();
    this.tripDeep = 0;
    // A new world gets the current (larger) size, whatever size the last one was.
    this.save.worldSize = { w: WORLD_W, h: WORLD_H };
    this.world = generateWorld(this.diveSeed(), WORLD_W, WORLD_H);
    if (this.rebootOn) seedEcho(this.world);
    this.save.world = null;
    // A new world: the deployed vehicle waits beside the new pad.
    const vid = this.save.gear.equip.vehicle;
    if (this.riding || this.save.garage.parked) this.save.garage.parked = vid && isVehicle(vid) ? { id: vid, x: Number.NaN, y: Number.NaN } : null;
    this.riding = false;
    stampBase(this.world, this.save.base);
    stampWalls(this.world, this.save.walls);
    openGates(this.world, this.gateBossesBeaten());
    this.respawn(true);
  }

  /** Move carried loot into the stash. Returns the number of items banked. */
  bank(): number {
    this.restock();
    let total = 0;
    for (const id of Object.keys(this.carried) as ItemId[]) {
      const n = this.carried[id] ?? 0;
      if (n <= 0 || ITEMS[id].kit) continue;
      total += n;
      invAdd(this.stash, id, n);
      delete this.carried[id];
    }
    if (total > 0) {
      this.save.stats.banked += total;
      const trip = tripSince(this.dive, this.tripStart, this.tripDeep, total);
      this.emit({ t: 'bank', total, trip });
      this.tripStart = { ...this.dive };
      this.tripDeep = 0;
      const rec = this.worldRecord();
      if (rec && noteLoot(rec, total)) this.emit({ t: 'record', beat: 'loot', value: rec.loot, code: rec.code });
      reactNpcs(this.npcs, 'wave');
    }
    this.save.stats.deepest = Math.max(this.save.stats.deepest, Math.floor(this.runDeepest));
    return total;
  }

  /** Abandon this world for a freshly generated one (from the workshop). Loot is banked first. */
  newDive(code?: string): boolean {
    if (!this.isAtBase()) return false;
    const seed = code === undefined ? null : decodeSeed(code);
    if (code !== undefined && seed === null) return false;
    this.bank();
    this.newWorld(seed);
    if (seed !== null) startAttempt(this.save.records, this.seedCode);
    this.emit({ t: 'newdive' });
    return true;
  }

  buyUpgrade(id: string): boolean {
    const def = upgradeById(id);
    if (!def || !this.isAtBase()) return false;
    const level = this.upgrades[def.id] ?? 0;
    if (level >= def.maxLevel) return false;
    if (this.save.stats.raids < (def.needRaids?.(level) ?? 0)) return false;
    const cost = def.cost(level);
    if (!canAfford(this.stash, cost)) return false;
    pay(this.stash, cost);
    this.upgrades[def.id] = level + 1;
    this.emit({ t: 'upgrade', id: def.id });
    return true;
  }

  /** A cooking pot stands in the base strip (meal recipes need one). */
  hasPot(): boolean {
    const w = this.world;
    return hasPotIn(w, w.padX - BASE_HALF, w.padX + BASE_HALF, w.padY - BASE_ROWS, w.padY - 1);
  }

  /** Craft at the base: pay from the stash, output goes to the pack (needs room). */
  craft(id: string): boolean {
    const r = recipeById(id);
    if (!r || !this.isAtBase() || (this.upgrades.fab ?? 0) < (r.fab ?? 0) || this.save.stats.raids < (r.raids ?? 0) || (r.pot && !this.hasPot()) || !canAfford(this.stash, r.cost)) return false;
    if (invTotal(this.carried) + r.qty > this.derived.packCap) return false;
    pay(this.stash, r.cost);
    invAdd(this.carried, r.out, r.qty);
    if (this.save.pin === `r:${r.id}`) this.save.pin = null;
    this.emit({ t: 'craft', id: r.id });
    return true;
  }

  upgradeCost(id: string): Inventory | null {
    const def = upgradeById(id);
    if (!def) return null;
    const level = this.upgrades[def.id] ?? 0;
    return level >= def.maxLevel ? null : def.cost(level);
  }

  selectPlaceable(index: number): void {
    const id = PLACEABLE[((index % PLACEABLE.length) + PLACEABLE.length) % PLACEABLE.length];
    this.selected = id;
  }

  /** Select visible build-bar slot `n` (keys 6-0 and -). Returns false when that slot is empty. */
  selectBarSlot(n: number): boolean {
    const id = barSlotItem(this.carried, this.selected, this.save.hotbar, n);
    if (!id) return false;
    this.selected = id;
    return true;
  }

  /** Select the next filled build-bar slot after the current block (controller bumper). */
  cycleBar(): boolean {
    const ids: ItemId[] = [];
    for (let n = 0; n < 6; n++) {
      const id = barSlotItem(this.carried, this.selected, this.save.hotbar, n);
      if (id && !ids.includes(id)) ids.push(id);
    }
    if (!ids.length) return false;
    this.selected = ids[(ids.indexOf(this.selected) + 1) % ids.length];
    return true;
  }

  setTool(t: Tool): void {
    this.tool = t;
    this.mining = null;
  }

  toggleTool(): void {
    this.setTool(TOOLS[(TOOLS.indexOf(this.tool) + 1) % TOOLS.length]);
  }

  cycleSelected(): void {
    const order = hotbarOrder(this.save.hotbar);
    this.selected = order[(order.indexOf(this.selected) + 1) % order.length];
  }

  /** The player's arranged build-bar order (full list of placeables). */
  get hotbar(): ItemId[] {
    return hotbarOrder(this.save.hotbar);
  }

  /** Move a placeable one slot left or right on the visible build bar (saved). Returns true when it moved. */
  moveHotbar(id: ItemId, dir: -1 | 1): boolean {
    const before = hotbarOrder(this.save.hotbar).join();
    const next = moveInHotbar(this.save.hotbar, this.carried, this.selected, id, dir);
    if (next.join() === before) return false;
    this.save.hotbar = next;
    return true;
  }

  private die(): void {
    let lost = 0;
    const medic = this.hasNpc('medic');
    for (const id of Object.keys(this.carried) as ItemId[]) {
      const n = this.carried[id] ?? 0;
      const keep = deathKeep(n, medic);
      lost += n - keep;
      invAdd(this.stash, id, keep);
    }
    this.carried = {};
    this.save.stats.deaths += 1;
    const report: DiveReport = { ...this.dive, depth: Math.max(this.dive.depth, this.runDeepest), lost, best: Math.floor(this.runDeepest) > this.save.stats.deepest };
    this.save.stats.deepest = Math.max(this.save.stats.deepest, Math.floor(this.runDeepest));
    report.next = unlockBar(this.diveStash, this.stash, this.upgrades, this.stats.raids, this.rebooted);
    this.emit({ t: 'death', lost, medic, report });
    this.newWorld();
  }

  /** Standing on open ground under the sky, away from the pad: you can beam home. */
  canRecall(): boolean {
    const b = this.body;
    const tx = Math.floor(b.x);
    if (this.isAtBase() || this.hp <= 0 || tx < 0 || tx >= this.world.w) return false;
    return b.onGround && b.y <= this.world.surface[tx] + 0.5;
  }

  /** Start channelling the recall. Moving, digging or taking damage cancels it. */
  startRecall(): boolean {
    if (this.recallT > 0 || !this.canRecall()) return false;
    this.recallT = 1e-6;
    this.emit({ t: 'recallstart' });
    return true;
  }

  private cancelRecall(): void {
    if (this.recallT <= 0) return;
    this.recallT = 0;
    this.emit({ t: 'recallcancel' });
  }

  /** Pet follows a little behind and above the player; a spark pup zaps enemies close to it. */
  private stepPet(dt: number): void {
    const id = this.save.gear.equip.pet;
    if (!id) return;
    const b = this.body;
    const tx = b.x - this.facing * 1.4;
    const ty = b.y - BODY_H - 0.6 + Math.sin(this.time * 3) * 0.3;
    const p = this.pet;
    p.x += (tx - p.x) * Math.min(1, 5 * dt);
    p.y += (ty - p.y) * Math.min(1, 5 * dt);
    if (Math.hypot(p.x - b.x, p.y - b.y) > 12) {
      p.x = tx;
      p.y = ty;
    }
    const zap = this.gear.petZap;
    if (zap <= 0) return;
    p.cd = Math.max(0, p.cd - dt);
    if (p.cd > 0) return;
    for (const e of this.enemies) {
      if (e.hp <= 0 || mimicHidden(e) || Math.hypot(e.x - p.x, e.y - 0.4 - p.y) > 4) continue;
      this.damageEnemy(e, zap, Math.sign(e.x - p.x) || 1, 'summon');
      this.emit({ t: 'zap', x: p.x, y: p.y, tx: e.x, ty: e.y - 0.4 });
      p.cd = 1;
      return;
    }
  }

  /** Weather changes, and meteors that fall near the player during a shower. */
  private stepWeather(dt: number): void {
    const w = weatherAt(this.world.seed, this.time);
    if (w !== this.weather) {
      this.weather = w;
      this.emit({ t: 'weather', kind: w });
    }
    const b = this.body;
    if (w === 'meteors' && this.depth < 25) {
      this.meteorAcc += dt * METEOR_RATE;
      while (this.meteorAcc >= 1) {
        this.meteorAcc -= 1;
        this.meteors.push({ x: b.x + (this.rng() - 0.5) * 50, y: 2, vx: (this.rng() - 0.5) * 8, vy: 18 });
      }
    }
    const keep: typeof this.meteors = [];
    for (const m of this.meteors) {
      const n = 4;
      let hit = false;
      for (let i = 0; i < n && !hit; i++) {
        m.x += (m.vx * dt) / n;
        m.y += (m.vy * dt) / n;
        if (m.y >= this.world.h - 3 || this.world.isSolid(Math.floor(m.x), Math.floor(m.y))) hit = true;
        else if (this.iframes === 0 && Math.abs(m.x - b.x) < 0.7 && m.y > b.y - BODY_H && m.y < b.y) {
          this.hurt(15);
          this.iframes = 0.6;
          hit = true;
        }
      }
      if (!hit) {
        keep.push(m);
        continue;
      }
      // Impact: a small crater and star-metal on the ground (never at the pad).
      if (Math.abs(m.x - this.world.padX) > 12) this.explode(m.x, m.y, 10, 1.4);
      const rich = hash2(Math.floor(m.x), Math.floor(m.y), this.world.seed) < 0.25;
      addDrop(this.drops, makeDrop('crystal', 2, m.x, m.y - 1, 0, -6));
      if (rich) addDrop(this.drops, makeDrop('plasma', 1, m.x, m.y - 1, 1, -7));
      this.emit({ t: 'meteor', x: m.x, y: m.y });
    }
    this.meteors = keep;
  }

  /** True when the player or a ground enemy overlaps tile (x, y). */
  private bodyTouches(x: number, y: number): boolean {
    const hit = (bx: number, by: number, hw: number, h: number) => bx + hw > x && bx - hw < x + 1 && by > y && by - h < y + 1;
    if (hit(this.body.x, this.body.y, HALF_W, 1.8)) return true;
    return this.enemies.some((e) => e.hp > 0 && hit(e.x, e.y, ENEMIES[e.kind].halfW, ENEMIES[e.kind].h));
  }

  /** Lit charges burn down and go off; each blast lights any charge next to it (chain reaction). */
  private stepCharges(dt: number): void {
    this.tripCharges();
    pressSignals(this.world, this.signals, this.body.x, this.body.y, HALF_W, 1.8, this.tdoors, this.platesDown);
    if (this.tdoors.size > 0) stepTimerDoors(this.world, this.tdoors, dt, (x, y) => this.bodyTouches(x, y));
    if (this.signals.size > 0) {
      for (const e of strapVictims(this.world, this.signals, this.enemies, (en) => ENEMIES[en.kind].halfW)) {
        if (ENEMIES[e.kind].flying) continue;
        const alive = e.hp > 0;
        this.damageEnemy(e, STRAP_DMG, -e.dir || 1, 'defence');
        if (alive && this.raid && e.raid && e.hp <= 0) this.raid.spikeKills++;
        this.emit({ t: 'spikehit', x: e.x, y: e.y });
      }
      stepSignals(this.signals, dt);
      stepSignals(this.platesDown, dt);
    }
    if (this.fuses.length < CHARGE.maxFuses) pressPlates(this.world, this.fuses, this.body.x, this.body.y, HALF_W, 1.8);
    if (this.fuses.length === 0) return;
    for (const f of stepFuses(this.fuses, dt)) this.explode(f.x, f.y, CHARGE.dmg, CHARGE.radius, true);
  }

  /** Tripwire: an enemy that touches a placed charge lights it (a trap; nothing happens at the base). */
  private tripCharges(): void {
    if (this.enemies.length === 0 || this.fuses.length >= CHARGE.maxFuses) return;
    for (const e of this.enemies) {
      const d = ENEMIES[e.kind];
      if (d.passive || mimicHidden(e)) continue;
      const x0 = Math.floor(e.x - d.halfW), x1 = Math.floor(e.x + d.halfW);
      const y0 = Math.floor(e.y - d.h), y1 = Math.floor(e.y);
      for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
        if (this.world.get(tx, ty) === T.CHARGE) igniteWithin(this.world, this.fuses, tx + 0.5, ty + 0.5, 0.4);
      }
      pressPlates(this.world, this.fuses, e.x, e.y, d.halfW, d.h);
      pressSignals(this.world, this.signals, e.x, e.y, d.halfW, d.h, this.tdoors, this.platesDown);
    }
  }

  private stepEruptions(dt: number): void {
    const b = this.body;
    if (this.rumble) {
      this.rumble.t += dt;
      if (this.rumble.t >= ERUPT.rumbleT) {
        const cone = this.rumble.cone;
        this.rumble = null;
        if (coneLive(this.world, cone)) {
          this.lavaBombs.push(...launchMarked(this.world, cone, this.rng));
          const c = craterOf(cone);
          this.emit({ t: 'erupt', x: c.x + 0.5, y: c.y });
        }
      }
    } else {
      const cone = nearestCone(this.world, b.x, b.y);
      if (cone) {
        this.eruptCd -= dt;
        if (this.eruptCd <= 0) {
          this.eruptCd = nextGap(this.rng);
          this.rumble = { cone, t: 0 };
          const c = craterOf(cone);
          this.emit({ t: 'rumble', x: c.x + 0.5, y: c.y });
        }
      }
    }
    if (this.lavaBombs.length === 0) return;
    const keep: LavaBomb[] = [];
    for (const m of this.lavaBombs) {
      const landed = stepBomb(this.world, m, dt);
      const direct = this.iframes === 0 && bombHits(m, b.x, b.y, BODY_H);
      if (!landed && !direct) {
        keep.push(m);
        continue;
      }
      if (this.iframes === 0 && (direct || Math.hypot(m.x - b.x, m.y - (b.y - BODY_H / 2)) < ERUPT.splash + BODY_H / 2)) {
        this.lavaBurn(ERUPT.dmg, false);
        b.vx += Math.sign(b.x - m.x || 1) * 6;
        b.vy = Math.min(b.vy, -6);
        this.iframes = 0.6;
      }
      this.emit({ t: 'bombhit', x: m.x, y: m.y });
    }
    this.lavaBombs = keep;
  }

  /** 0..1 how far the rumbling cone is toward erupting (render: glow, shake), and where it is. */
  rumbleState(): { k: number; x: number; y: number } | null {
    if (!this.rumble) return null;
    const c = craterOf(this.rumble.cone);
    return { k: Math.min(1, this.rumble.t / ERUPT.rumbleT), x: c.x + 0.5, y: c.y };
  }

  private stepExplore(dt: number, c: Controls): void {
    this.stepWeather(dt);
    this.stepEruptions(dt);
    this.stepCharges(dt);
    this.stepPet(dt);
    const b = this.body;
    const night = isNight(this.time);
    if (warnDue(isNight, this.time, dt)) this.warnRaid();
    if (night !== this.wasNight) {
      this.wasNight = night;
      // The wave that starts is the one that was warned about.
      const warned = this.raidWarn?.theme;
      this.raidWarn = null;
      this.emit({ t: night ? 'nightfall' : 'dawn' });
      if (night) this.startRaid(warned);
      else this.endRaid();
    }
    this.fog.reveal(b.x, b.y - BODY_H / 2);
    this.discoverCd -= dt;
    if (this.discoverCd <= 0) {
      this.discoverCd = 0.25;
      for (const id of discoveriesAt(this.world, b.x, b.y)) this.discover(id);
    }
    if (this.recallT > 0) {
      if (Math.abs(c.moveX) > 0.1 || c.jump || c.dig || c.place || !this.canRecall()) this.cancelRecall();
      else {
        this.recallT += dt;
        if (this.recallT >= RECALL_TIME) {
          this.recallT = 0;
          b.x = this.world.padX + 0.5;
          b.y = this.world.padY;
          b.vx = 0;
          b.vy = 0;
          this.mining = null;
          this.emit({ t: 'recall' });
        }
      }
    }
  }

  /** First visit to a codex entry: record it and pay its one-time reward into the stash. */
  discover(id: string): boolean {
    const entry = codexEntry(id);
    if (!entry || this.save.codex.includes(id)) return false;
    this.save.codex.push(id);
    for (const k of Object.keys(entry.reward) as ItemId[]) invAdd(this.stash, k, entry.reward[k] ?? 0);
    this.emit({ t: 'discover', id, name: entry.name });
    return true;
  }

  get codex(): readonly string[] {
    return this.save.codex;
  }

  private hurt(amount: number): void {
    if (this.parryT > 0) {
      // Parry: the blow is turned aside, whatever is close is thrown back, and the clean hit pays a little battery.
      this.parryT = 0;
      const b = this.body;
      this.strike(b.x, b.y - BODY_H / 2, this.facing, this.gear.meleeDmg * 1.5, this.gear.meleeRange + 0.8, 0);
      this.strike(b.x, b.y - BODY_H / 2, -this.facing, this.gear.meleeDmg * 1.5, 1.6, 0);
      this.battery = Math.min(this.derived.maxBattery, this.battery + 8);
      this.emit({ t: 'parry', x: b.x, y: b.y - BODY_H / 2 });
      return;
    }
    this.cancelRecall();
    this.zip = null;
    amount *= 1 - this.gear.armor;
    const vs = this.vstats;
    if (vs) amount *= 1 - vs.armor;
    if (this.buffs.sturdy) amount *= STURDY_TAKEN;
    this.hp -= amount;
    this.emit({ t: 'hurt', amount });
  }

  /** Lava contact: damage, a charred suit for a moment, a sizzle and (in a pool) a hop toward the surface. */
  private lavaBurn(amount: number, hop: boolean): void {
    this.hurt(amount);
    this.scorch = SCORCH_T;
    const b = this.body;
    if (hop) b.vy = Math.min(b.vy, -LAVA_HOP);
    this.emit({ t: 'sizzle', x: b.x, y: b.y - BODY_H / 2 });
  }

  /** The tile the drill works on: the aim, or the assisted aim for a finger (not on a robot being tapped). */
  private drillTarget(c: Controls): Controls['aim'] {
    if (!c.aim || !c.finger) return c.aim;
    if (this.npcAtTile(c.aim.tx, c.aim.ty) || this.merchantAtTile(c.aim.tx, c.aim.ty)) return c.aim;
    const w = this.world;
    return assistDig({
      cx: this.body.x,
      cy: this.body.y - BODY_H / 2,
      fx: c.finger.x,
      fy: c.finger.y,
      reach: (x, y) => this.reachable(x, y),
      usable: (x, y) => isMinable(w.get(x, y)) || (!TILES[w.get(x, y)].solid && isBuiltWall(w.wall(x, y))),
      // Chests open on a tap and base machines are the player's own work: the assist never picks them.
      target: (x, y) => this.assistTarget(x, y),
    });
  }

  /** A solid block a drill assist may choose for you: minable, in your tier, never a chest or your machine. */
  private assistTarget(x: number, y: number): boolean {
    const w = this.world;
    const t = w.get(x, y);
    return isMinable(t) && TILES[t].solid && t !== T.CHEST && !(BASE_KEEP.has(t) && isBuilt(w, x, y)) && drillNeeded(t) <= (this.upgrades.pick ?? 0);
  }

  /** May a pushed one-hand stick drill this block? Drill in hand, in reach, and nothing you placed. */
  stickDiggable(x: number, y: number): boolean {
    return this.tool === 'drill' && this.reachable(x, y) && this.assistTarget(x, y) && !isBuilt(this.world, x, y);
  }

  private reachable(tx: number, ty: number): boolean {
    const cx = this.body.x;
    const cy = this.body.y - BODY_H / 2;
    const dx = tx + 0.5 - cx;
    const dy = ty + 0.5 - cy;
    return dx * dx + dy * dy <= REACH * REACH;
  }

  /** Solar cells power smelters in the base; smelters turn stash rust into metal. Runs wherever the player is. */
  private stepMachines(dt: number): void {
    this.machineAcc += dt;
    if (this.machineAcc >= 0.5) {
      this.machineAcc = 0;
      this.machineCounts = scanMachines(this.world);
      const bays = listBays(this.world);
      this.surveyCount = surveyBays(bays, this.save.drones);
      this.drones = syncDrones(this.drones, bays, this.save.drones);
      this.turrets = syncTurrets(this.world, this.turrets);
    }
    const m = this.machineCounts;
    const want = (this.stash.rust ?? 0) >= SMELT_RUST || this.smeltProgress > 0;
    this.power = stepGrid(m.solars, m.smelters, m.batteries, daylight(this.time) * weatherSolar(this.weather), want, this.power.charge, dt, m.miners, m.drones, this.turrets.length);
    const mined = stepMining(this.stash, this.power, this.mineProgress, this.mineCount, dt);
    this.mineProgress = mined.progress;
    this.mineCount = mined.count;
    const flown = stepDrones(this.stash, { ...this.power, drones: this.surveyCount }, this.droneProgress, this.droneCount, dt);
    this.stepFieldDrones(dt);
    this.droneProgress = flown.progress;
    this.droneCount = flown.count;
    if (!this.power.working) return;
    const r = stepSmelting(this.stash, this.power, this.smeltProgress, dt);
    this.smeltProgress = r.progress;
    if (r.made > 0) this.emit({ t: 'smelt', made: r.made });
  }

  private stepFieldDrones(dt: number): void {
    if (this.drones.length === 0) return;
    const b = this.body;
    const ev = stepFieldDrones(this.drones, {
      world: this.world,
      px: b.x,
      py: b.y,
      atBase: this.isAtBase(),
      powered: this.power.ratio > 0,
      enemies: this.enemies,
      carried: this.carried,
      stash: this.stash,
      rules: this.save.droneRules,
      facts: this.ruleFacts(),
      hp: this.hp,
      maxHp: this.derived.maxHp,
    }, dt);
    for (const e of ev) {
      if (e.t === 'dronerepair') {
        this.hp = Math.min(this.derived.maxHp, this.hp + e.hp);
        continue;
      }
      if (e.t === 'droneshot') {
        const en = this.enemies.find((x) => x.id === e.id);
        if (en) this.damageEnemy(en, GUARD_DMG, Math.sign(en.x - e.x) || 1, 'summon');
        this.emit({ t: 'zap', x: e.x, y: e.y, tx: e.tx, ty: e.ty });
      } else if (e.t === 'dronemine') this.emit({ t: 'break', x: e.x, y: e.y, tile: e.tile });
      else if (e.t === 'dronebank') this.save.stats.banked += e.n;
      this.emit(e);
    }
  }

  /** Drone bay within reach of the player (nearest), or null. */
  bayNear(): { x: number; y: number; key: string } | null {
    const b = this.body;
    let best: { x: number; y: number; key: string; d: number } | null = null;
    for (const bay of listBays(this.world)) {
      const d = Math.hypot(bay.x + 0.5 - b.x, bay.y + 0.5 - (b.y - 0.9));
      if (d <= REACH && (!best || d < best.d)) best = { ...bay, d };
    }
    return best;
  }

  /** What drone rule conditions see this frame. */
  ruleFacts(): { night: boolean; enemy: boolean; packHalf: boolean; hpLow: boolean; deep: boolean; raid: boolean; day: boolean; packFull: boolean; batLow: boolean } {
    const b = this.body;
    let haul = 0;
    for (const k in this.carried) if (!ITEMS[k as ItemId].kit) haul += this.carried[k as ItemId] ?? 0;
    return {
      night: isNight(this.time),
      enemy: this.enemies.some((e) => e.hp > 0 && Math.hypot(e.x - b.x, e.y - b.y) <= ENEMY_NEAR) || this.boss !== null,
      packHalf: haul * 2 >= this.derived.packCap,
      hpLow: this.hp < this.derived.maxHp * HP_LOW,
      deep: this.depth >= DEEP_AT,
      raid: this.raid !== null,
      day: !isNight(this.time),
      packFull: haul * 10 >= this.derived.packCap * 9,
      batLow: this.battery < this.derived.maxBattery * 0.3,
    };
  }

  /** Drone bays in the base (scan order). */
  bays(): { key: string; x: number; y: number }[] {
    return listBays(this.world);
  }

  droneRules(key: string): DroneRule[] {
    return this.save.droneRules[key] ?? [];
  }

  /** Replace a bay's rules (sanitized, max RULE_MAX); an empty list removes the entry. */
  setDroneRules(key: string, rules: readonly DroneRule[]): DroneRule[] {
    const clean = sanitizeRules(rules).slice(0, RULE_MAX);
    if (clean.length === 0) delete this.save.droneRules[key];
    else this.save.droneRules[key] = clean;
    return clean;
  }

  droneRole(key: string): DroneRole {
    return roleOf(this.save.drones, key);
  }

  /** Cycle the role of the bay at `key` (survey -> miner -> guard -> hauler). */
  setDroneRole(key: string, role: DroneRole = nextRole(this.droneRole(key))): DroneRole {
    if (!DRONE_ROLES.includes(role)) return this.droneRole(key);
    if (role === 'survey') delete this.save.drones[key];
    else this.save.drones[key] = role;
    const bays = listBays(this.world);
    this.surveyCount = surveyBays(bays, this.save.drones);
    this.drones = syncDrones(this.drones, bays, this.save.drones);
    this.emit({ t: 'dronerole', role, name: ROLE_INFO[role].name });
    return role;
  }

  step(dt: number, c: Controls): void {
    if (!(dt > 0) || dt > 0.25) dt = Math.min(Math.max(dt || 0, 0), 0.25); // clamp tab-switch spikes
    if (dt === 0) return;
    if (this.hitStop > 0) {
      this.hitStop = Math.max(0, this.hitStop - dt);
      return;
    }
    this.time += dt;
    this.save.stats.playTime += dt;
    this.dive.time += dt;
    const d = this.derived;
    const b = this.body;
    this.stepExplore(dt, c);

    // Horizontal control with quick acceleration (weaker on a rope so swings keep their momentum).
    const mx = Math.max(-1, Math.min(1, c.moveX));
    const veh = this.vehicle;
    const g = this.gear;
    const vst = this.vstats;
    this.chill = Math.max(0, this.chill - dt);
    // A vehicle keeps the cold out; the pad thaws you at once.
    if (this.isAtBase()) this.chill = 0;
    const speed = d.speed * (vst ? vst.speed : 1) * (this.buffs.swift && !veh ? SWIFT_SPEED : 1) * (this.chill > 0 && !veh ? HOWLER.slow : 1);
    if (this.hook) b.vx += mx * 22 * dt;
    else if (this.dashT <= 0) b.vx = stepVx(b.vx, mx, speed, probeGround(this.world, b, false), dt);
    if (Math.abs(mx) > 0.1) this.facing = mx > 0 ? 1 : -1;

    // Dash (dash boots): a short burst, also in the air.
    this.dashCd = Math.max(0, this.dashCd - dt);
    this.dashT = Math.max(0, this.dashT - dt);
    if (g.dash && c.dash && !this.prevDash && this.dashCd === 0 && !this.riding) {
      this.dashT = 0.16;
      this.dashCd = 0.8;
      b.vx = this.facing * 24;
      b.vy = Math.min(b.vy, 0);
      this.hook = null;
      if (!this.isAtBase()) this.battery = Math.max(0, this.battery - 1.5);
      this.emit({ t: 'dash' });
    }
    this.prevDash = !!c.dash;
    if (this.zip && (this.dashT > 0 || this.hook || this.riding)) this.zip = null;

    // Jump with coyote time, input buffer and variable height; air jumps from spring boots.
    const grounded = probeGround(this.world, b, c.down);
    if (grounded) { this.airJumpsLeft = g.airJumps; this.wallJumpsLeft = WALL.maxJumps; }
    const wall = !grounded && !this.riding && !this.inLiquid && !this.hook ? wallSide((x, y) => this.world.isSolid(x, y), b.x, b.y, HALF_W, BODY_H) : 0;
    this.coyote = this.zip ? 0 : grounded ? 0.1 : this.coyote - dt;
    const jumpPress = c.jump && !this.prevJump;
    this.jumpBuf = jumpPress ? 0.12 : this.jumpBuf - dt;
    const jumpV = JUMP_V * (vst ? vst.jump : 1);
    if (this.zip && jumpPress) {
      // Hop off the cable, keeping some of the ride's speed.
      this.zip = null;
      b.vy = -JUMP_V * 0.7;
      this.jumpBuf = 0;
      this.emit({ t: 'jump' });
    } else if (this.hook && jumpPress) {
      // Let go of the rope with a little hop, keeping the swing's speed.
      this.hook = null;
      b.vy = Math.min(b.vy, -JUMP_V * 0.6);
      this.jumpBuf = 0;
      this.emit({ t: 'unhook' });
    } else if (this.jumpBuf > 0 && this.coyote > 0) {
      b.vy = -jumpV;
      this.coyote = 0;
      this.jumpBuf = 0;
      this.emit({ t: 'jump' });
    } else if (jumpPress && wall !== 0 && this.coyote <= 0 && this.wallJumpsLeft > 0) {
      this.wallJumpsLeft--;
      b.vy = -jumpV * WALL.jumpVy;
      b.vx = -wall * WALL.kickVx;
      this.facing = -wall;
      this.jumpBuf = 0;
      this.emit({ t: 'walljump', x: b.x, y: b.y, side: wall });
    } else if (jumpPress && this.airJumpsLeft > 0 && !this.riding && !this.inLiquid) {
      this.airJumpsLeft--;
      b.vy = -JUMP_V * 0.9;
      this.jumpBuf = 0;
      const src = airJumpSources(this.save.gear.equip, this.save.gear.acc);
      this.emit({ t: 'airjump', x: b.x, y: b.y, by: src[src.length - 1 - this.airJumpsLeft] ?? null });
    }
    // Jump pad under the feet (not while holding down, so a pad can be stood on to build): launch.
    const pad = grounded && !c.down && !this.riding && !this.zip && b.vy >= 0 ? padUnder(this.world, b.x, b.y) : null;
    if (pad) {
      b.vy = -PAD_V;
      this.padLaunch = true;
      this.coyote = 0;
      this.jumpBuf = 0;
      this.emit({ t: 'pad', x: pad.x, y: pad.y });
    }
    // Releasing jump cuts a normal jump short; a pad launch keeps its height.
    if (!c.jump && b.vy < -6 && !this.hook && !vst?.flying && !this.padLaunch) b.vy = -6;
    this.prevJump = c.jump;

    // Swimming once the body's middle is under the liquid's surface (cells hold levels, liquids.ts).
    const midY = b.y - BODY_H / 2;
    const swimT = this.world.get(Math.floor(b.x), Math.floor(midY));
    const swimLvl = levelAt(this.world, Math.floor(b.x), Math.floor(midY));
    const covered = isLiquid(this.world.get(Math.floor(b.x), Math.floor(midY) - 1)) || midY - Math.floor(midY) >= 1 - swimLvl / FULL;
    const wasLiquid = this.inLiquid;
    this.inLiquid = isLiquid(swimT) && covered ? swimT : 0;
    this.headUnder = this.inLiquid !== 0 && this.submergedAt(b.x, b.y - BODY_H + 0.3);
    this.inHaze = !this.headUnder && hazeAt(this.world, b.x, b.y - BODY_H + 0.3);
    this.gardenT -= dt;
    if (this.gardenT <= 0) {
      this.gardenT = 0.5;
      this.inGarden = gardenMood(this.world, b.x, b.y, this.inGarden);
      this.inDunes = duneArea(this.world, b.x, b.y, this.inDunes);
      this.inDrowned = drownedArea(this.world, b.x, b.y, this.inDrowned);
      this.inBloom = bloomArea(this.world, b.x, b.y, this.inBloom);
      this.inOrbital = orbitalArea(this.world, b.x, b.y, this.inOrbital);
      this.orbitalHum = orbitalArea(this.world, b.x, b.y, this.orbitalHum, true);
    }
    this.stepScrubbers(dt);
    this.stepGrowth(dt);
    // Falling lava (Ash Dunes lavafalls) burns like the magma it pours into.
    this.fallBurn = Math.max(0, this.fallBurn - dt);
    if (this.fallBurn <= 0 && inLavafall(this.world, b.x, b.y, HALF_W, BODY_H)) {
      this.fallBurn = 0.25;
      // Half the pool's heat: a sheet brushed in passing should sting, not kill outright.
      this.lavaBurn(((TILES[T.MAGMA].dps ?? 0) * 0.5) / 4, false);
    }
    this.scorch = Math.max(0, this.scorch - dt);
    // Breaking the surface while stroking up: leap out, so pools can be left onto a ledge.
    if (wasLiquid && !this.inLiquid && c.jump && b.vy < 0) b.vy = -LEAP_V;
    this.jetting = false;
    this.gliding = false;
    if (this.zip) {
      // On the cable: stepZip places the body after the normal collision step.
      b.vx = 0;
      b.vy = 0;
      this.wallSlide = 0;
    } else if (vst?.flying) {
      // Flying: jump climbs, down dives, otherwise a gentle sink. Battery powers it away from the pad.
      const target = c.jump ? -10 : c.down ? 12 : 1.5;
      b.vy += (target - b.vy) * Math.min(1, 6 * dt);
      this.jetting = c.jump;
      this.wasGround = true;
      if (!this.isAtBase()) this.battery = Math.max(0, this.battery - (vst?.drain ?? JET_DRAIN * 0.8) * dt);
    } else if (this.inLiquid) {
      // Swimming: slow sink, jump strokes upward, no fall damage, drag on both axes.
      b.vx *= 1 - Math.min(1, 6 * dt);
      const chinWet = this.submergedAt(b.x, b.y - BREATH.chin);
      const shallow = chinWet && !this.submergedAt(b.x, b.y - BREATH.chin - BREATH.buoyDepth);
      b.vy = swimVy(b.vy, c, chinWet, shallow, dt, { gravity: GRAVITY, up: SWIM_UP, sink: SINK });
      this.coyote = 0.05;
      this.wasGround = true;
      const dps = TILES[this.inLiquid]?.dps ?? 0;
      if (dps > 0) {
        this.acidTick -= dt;
        if (this.acidTick <= 0) {
          this.acidTick = 0.25;
          if (this.inLiquid === T.MAGMA) this.lavaBurn(dps / 4, true);
          else this.hurt(dps / 4);
        }
      }
    } else if (!this.hook && onLadder(this.world, b)) {
      // Climbing: no gravity; jump climbs, down descends, otherwise cling.
      const lift = this.onLift() ? LIFT_MUL : 1;
      b.vy = c.jump ? -CLIMB_UP * lift : c.down ? CLIMB_DOWN * lift : 0;
      b.vx *= 0.6;
      this.coyote = 0.1;
    } else if (this.dashT > 0) {
      b.vy = 0;
    } else {
      this.lowGrav = !this.riding && lowGravAt(this.world, b.x, b.y) !== null;
      const weight = this.lowGrav ? ORBITAL.gravity : 1;
      b.vy = Math.min(this.lowGrav ? ORBITAL.maxFall : MAX_FALL, b.vy + GRAVITY * weight * gravityMul(b.vy, !!c.jump && !this.padLaunch, !!c.down && !grounded) * dt);
      // Wall slide: pressing into a wall while falling slows the drop.
      this.wallSlide = wall !== 0 && mx === wall && b.vy > 0 ? wall : 0;
      if (this.wallSlide) b.vy = Math.min(b.vy, WALL.slideFall);
      // Jetpack: hold jump in the air once the jump has peaked (or with no jumps left).
      if (g.jetpack && c.jump && !grounded && !this.hook && b.vy > -4 && this.battery > 0) {
        b.vy = Math.max(-JET_MAX, b.vy - JET_THRUST * dt);
        this.jetting = true;
        this.wasGround = true;
        if (!this.isAtBase()) this.battery = Math.max(0, this.battery - JET_DRAIN * dt);
      } else if (g.glider && c.jump && !grounded && !this.hook && b.vy > 0) {
        // Glide: slow fall, carry forward.
        b.vy = Math.min(b.vy, GLIDE_FALL);
        b.vx += (this.facing * speed * 1.4 - b.vx) * Math.min(1, 3 * dt);
        this.gliding = true;
        this.wasGround = true;
      }
    }
    b.onGround = false;
    const walkVx = b.vx;
    const blocked = moveX(this.world, b, b.vx * dt);
    this.stepLift = Math.max(0, this.stepLift - dt * STEP_EASE);
    // Walking into a one-tile ledge climbs it (no jump needed for every bump in the ground).
    if (blocked && grounded && c.moveX !== 0 && Math.sign(c.moveX) === Math.sign(walkVx) && !this.inLiquid && !this.hook && !vst?.flying && b.vy >= 0 && stepUp(this.world, b, walkVx)) {
      b.vx = walkVx * STEP_KEEP;
      this.stepLift = Math.min(1, this.stepLift + 1);
      this.emit({ t: 'step' });
    } else if (blocked && !grounded && c.moveX !== 0 && Math.sign(c.moveX) === Math.sign(walkVx) && !this.inLiquid && !this.hook && !this.zip && !vst) {
      // A jump that comes up a hair short of the lip still makes the ledge.
      const short = b.y - Math.floor(b.y);
      if (ledgePop(this.world, b, walkVx)) {
        b.vx = walkVx * STEP_KEEP;
        this.stepLift = Math.min(1, this.stepLift + short);
        this.ledgeSaves++;
        this.emit({ t: 'step' });
      }
    }
    // Forgiveness: a head clipping a corner slides round it, and holding down over a hole drops in.
    if (!this.zip && !this.hook && !vst) {
      if (b.vy < 0 && cornerNudge(this.world, b, b.vy * dt, Math.abs(c.moveX) >= 0.1 ? Math.sign(c.moveX) : 0)) this.cornerSaves++;
      else if (grounded && c.down && Math.abs(c.moveX) < 0.1) dropIn(this.world, b, dt);
    }
    const impact = b.vy;
    moveY(this.world, b, b.vy * dt, c.down);
    if (this.hook) this.stepRope(dt, c);
    this.stepZip(dt, c);
    this.stepVehicle(dt);
    if (this.garageOpen && (!this.reachable(this.garageOpen.x, this.garageOpen.y) || this.world.get(this.garageOpen.x, this.garageOpen.y) !== T.GARAGE)) this.garageOpen = null;
    if (b.onGround && !this.wasGround) {
      this.emit({ t: 'land', speed: impact });
      const bounce = !c.down && !this.riding && !vst && sporeUnder(this.world, b.x, b.y, HALF_W) ? bounceSpeed(impact) : 0;
      if (bounce > 0) {
        b.vy = -bounce;
        b.onGround = false;
        this.padLaunch = true;
        this.coyote = 0;
        this.emit({ t: 'pad', x: Math.floor(b.x), y: Math.floor(b.y + 0.02), spore: true });
      } else {
        // The landing after a pad launch is cushioned (the pad's own drop is the point, not a trap).
        if (impact > FALL_SAFE && !vst?.soft && !this.padLaunch) this.hurt((impact - FALL_SAFE) * 6);
        this.padLaunch = false;
      }
    }
    if (this.hook || this.inLiquid) this.padLaunch = false;
    this.wasGround = b.onGround;

    this.runDeepest = Math.max(this.runDeepest, this.depth);
    this.tripDeep = Math.max(this.tripDeep, this.depth);
    this.dive.depth = this.runDeepest;
    if (noteMax(this.save.awards, 'depth', this.runDeepest)) this.awardCheck();
    const rec = this.worldRecord();
    if (rec) {
      rec.curTime += dt;
      if (noteDepth(rec, this.depth)) this.emit({ t: 'record', beat: 'deep', value: rec.deepest, code: rec.code });
    }
    this.stepMachines(dt);
    for (const p of stepDrops(this.world, this.drops, dt, b.x, b.y, (item) => (invTotal(this.carried) < this.derived.packCap ? this.derived.packCap - invTotal(this.carried) : 0) * (ITEMS[item] ? 1 : 0), (item, n) => invAdd(this.carried, item, n), this.gear.magnet))
      this.emit({ t: 'pickup', item: p.item, x: b.x, y: b.y - 1 });
    if (this.world.saplings.size > 0 && stepSaplings(this.world, dt) > 0) this.emit({ t: 'grow' });
    if (this.world.crops.size > 0) stepCrops(this.world, dt, this.wetFn);
    stepBuffs(this.buffs, dt);
    this.liquidAcc += dt;
    if (this.liquidAcc >= 1 / LIQUID_HZ) {
      this.liquidAcc = 0;
      // Cool first, so water that touches magma at the start of a tick reacts before it flows on.
      for (const c of coolMagma(this.world, b.x, b.y)) this.emit({ t: 'steam', x: c.x, y: c.y });
      flowLiquids(this.world, b.x, b.y, this.liquidTick++);
    }

    // Mining.
    this.placeCd = Math.max(0, this.placeCd - dt);
    this.fullCd = Math.max(0, this.fullCd - dt);
    let mining = false;
    // Chests are containers: pressing on one within reach opens it (with any tool) instead of digging.
    const pressed = c.dig && !this.prevDig;
    const onChest = c.dig && c.aim && this.world.get(c.aim.tx, c.aim.ty) === T.CHEST && this.reachable(c.aim.tx, c.aim.ty);
    if (onChest && c.aim && pressed) this.openChestAt(c.aim.tx, c.aim.ty);
    // A tap or click on a robot NPC talks to it (the UI opens its panel).
    const npcTap = pressed && c.aim ? this.npcAtTile(c.aim.tx, c.aim.ty) : null;
    if (npcTap) this.emit({ t: 'npctalk', kind: npcTap.kind });
    else if (pressed && c.aim && this.merchantAtTile(c.aim.tx, c.aim.ty)) this.emit({ t: 'npctalk', kind: 'merchant' });
    if (pressed && c.aim && this.world.get(c.aim.tx, c.aim.ty) === T.SWITCH && this.reachable(c.aim.tx, c.aim.ty)) toggleSwitch(this.world, this.signals, this.switchesOn, c.aim.tx, c.aim.ty);
    // A tap on a drone bay in the base changes its role (holding still digs it up).
    if (pressed && c.aim && this.world.get(c.aim.tx, c.aim.ty) === T.DRONE && this.reachable(c.aim.tx, c.aim.ty)) {
      const key = `${c.aim.tx - this.world.padX},${this.world.padY - c.aim.ty}`;
      if (listBays(this.world).some((bb) => bb.key === key)) this.setDroneRole(key);
    }
    if (this.chestOpen && (!this.reachable(this.chestOpen.x, this.chestOpen.y) || this.world.get(this.chestOpen.x, this.chestOpen.y) !== T.CHEST)) this.chestOpen = null;
    const dig = c.dig && !onChest;
    this.prevDig = c.dig;
    if (pressed && !onChest && this.tool === 'rod') this.pressRod(c.aim);
    if (pressed && !onChest && this.tool === 'hook' && !this.hook) this.pressHook(c.aim);
    this.stepFishing(dt);
    if (c.dig && onChest) {
      // handled above
    } else if (c.dig && this.tool === 'blade') this.blade();
    if (dig && this.tool === 'pistol') this.firePistol(c.aim, c);
    const drillAim = dig && this.tool === 'drill' ? this.drillTarget(c) : null;
    this.assistTile = drillAim && c.aim && (drillAim.tx !== c.aim.tx || drillAim.ty !== c.aim.ty) ? { tx: drillAim.tx, ty: drillAim.ty } : null;
    if (drillAim && this.reachable(drillAim.tx, drillAim.ty)) {
      const { tx, ty } = drillAim;
      const tile = this.world.get(tx, ty);
      // Nothing in front: the drill works on a player-built back wall instead.
      const onWall = !isMinable(tile) && !TILES[tile].solid && isBuiltWall(this.world.wall(tx, ty));
      const wallItem = onWall ? WALL_ITEM[this.world.wall(tx, ty)] : null;
      if (isMinable(tile) || onWall) {
        const def = onWall ? { ...TILES[T.WALL], drop: wallItem } : TILES[tile];
        const blockedByPack = def.drop !== null && invTotal(this.carried) >= d.packCap;
        const need = onWall ? 0 : drillNeeded(tile);
        if (need > (this.upgrades.pick ?? 0)) {
          // Too hard for this drill bit: no progress, and say which level it takes (about once a second).
          this.mining = null;
          if (this.fullCd === 0) {
            this.emit({ t: 'toohard', x: tx, y: ty, tile, need });
            this.fullCd = 1;
          }
        } else if (blockedByPack) {
          if (this.fullCd === 0) {
            this.emit({ t: 'full' });
            this.fullCd = 1;
          }
        } else {
          mining = true;
          if (!this.mining || this.mining.tx !== tx || this.mining.ty !== ty) this.mining = { tx, ty, progress: 0 };
          this.mining.progress += (dt * d.digPower * heatDigMul(this.heat)) / def.hardness;
          this.digTick -= dt;
          if (this.digTick <= 0) {
            this.digTick = 0.14;
            this.emit({ t: 'dig', x: tx, y: ty, tile: onWall ? T.WALL : tile });
          }
          if (this.mining.progress >= 1) {
            if (onWall) this.world.setWall(tx, ty, W.NONE);
            else {
              removeTile(this.world, tx, ty); // also clears the other half of a 2-tile bed/table
              this.loosen(tx, ty);
            }
            this.emit({ t: 'break', x: tx, y: ty, tile: onWall ? T.WALL : tile });
            if (def.drop) {
              invAdd(this.carried, def.drop, 1);
              this.emit({ t: 'pickup', item: def.drop, x: tx, y: ty });
            }
            if (tile === T.GRAVCORE) this.breakCore(tx, ty);
            if (tile === T.TERMINAL) {
              // The story reads top to bottom: shallow terminals hold early logs, and a read log gives way to the next unread.
              const aw = this.save.awards;
              this.emit({ t: 'lore', text: loreAt(this.world.seed, tx, ty, { padY: this.world.padY, h: this.world.h }, (i) => (aw.n[loreKey(i)] ?? 0) > 0) });
            }
            if (isCropTile(tile)) this.harvest(tile, tx, ty, d.packCap);
            if (tile === T.PLANT) {
              const wild = grassSeed(this.world.biome[tx] ?? 0, tx, ty, this.world.seed);
              if (wild) this.gain(wild, 1, tx, ty, d.packCap);
            }
            if (tile === T.TRUNK) this.fellTree(tx, ty, d.packCap);
            this.mining = null;
          }
        }
      }
    }
    if (!mining) this.mining = null;
    this.heat = stepHeat(this.heat, mining, dt);

    // Placing blocks (must touch existing solid, must not trap the player).
    if (c.place && c.aim && this.placeCd === 0 && this.reachable(c.aim.tx, c.aim.ty)) {
      const { tx, ty } = c.aim;
      const item = ITEMS[this.selected];
      if (this.selected === 'hut_kit') {
        // One kit stamps a furnished hut on flat ground (prefab.ts); the aimed cell is its floor row.
        if (!this.placeHut(tx, ty) && this.placeCd === 0) this.emit({ t: 'nospace' });
        this.placeCd = 0.4;
      } else if (
        item.places !== null &&
        invCount(this.carried, this.selected) > 0 &&
        // Blocks can be placed into liquid (displacing it), so players can dam and plug pools.
        (this.world.get(tx, ty) === 0 || isLiquid(this.world.get(tx, ty))) &&
        (this.hasSolidNeighbour(tx, ty) || (item.places === T.LIFT && this.liftNeighbour(tx, ty))) &&
        !this.overlapsPlayer(tx, ty)
      ) {
        if ((item.places === T.SAPLING || cropOfSeed(this.selected)) && !SOIL_TILES.has(this.world.get(tx, ty + 1))) {
          // Seeds need soil underneath (not metal, ore or built blocks).
          if (this.placeCd === 0) this.emit({ t: 'nosoil' });
          this.placeCd = 0.5;
        } else if (!mountOk(this.world, tx, ty, item.places)) {
          // Screens and banners hang on a wall (rooms.ts WALL_MOUNTED).
          if (this.placeCd === 0) this.emit({ t: 'nomount' });
          this.placeCd = 0.5;
        } else {
          const homeBefore = this.validRooms();
          // Beds and tables take the free cell beside the aimed one too (wide.ts).
          for (const c of placement(this.world, tx, ty, item.places, (x, y) => !this.overlapsPlayer(x, y))) this.world.set(c.x, c.y, c.tile);
          if (this.validRooms() > homeBefore) this.emit({ t: 'roomready', x: tx, y: ty });
          const i = ty * this.world.w + tx;
          if (item.places === T.SAPLING) this.world.saplings.set(i, growTime(this.world, i));
          const crop = cropOfSeed(this.selected);
          if (crop) {
            tillUnder(this.world, tx, ty);
            plantCrop(this.world, tx, ty, crop);
            this.emit({ t: 'plant', crop, secs: Math.round(ripeIn(this.world, tx, ty, this.wetFn)), wet: this.cropWatered(tx, ty) });
          }
          if (item.places === T.CHEST) this.world.chests.set(i, {});
          if (item.places === T.GARAGE) this.buildGarageFrame(tx, ty);
          invAdd(this.carried, this.selected, -1);
          this.placeCd = 0.12;
          this.emit({ t: 'place', x: tx, y: ty });
          if (item.places !== null && FALLS.has(item.places)) this.loosen(tx, ty + 1); // unsupported loose blocks drop at once
        }
      } else if (item.placesWall !== undefined && invCount(this.carried, this.selected) > 0 && this.canPlaceWall(tx, ty, item.placesWall)) {
        // Back walls sit behind tiles, so they may overlap the player, torches and ladders.
        const old = this.world.wall(tx, ty);
        if (isBuiltWall(old)) invAdd(this.carried, WALL_ITEM[old], 1); // repainting gives the old wall back
        this.world.setWall(tx, ty, item.placesWall);
        invAdd(this.carried, this.selected, -1);
        this.placeCd = 0.12;
        this.emit({ t: 'place', x: tx, y: ty });
      }
    }

    this.stepEnemies(dt);
    this.stepShots(dt);
    this.stepBossFight(dt);
    this.stepHazards(dt);
    this.stepFalls(dt);

    // Base services, battery and survival.
    if (this.isAtBase()) {
      this.battery = d.maxBattery;
      this.hp = Math.min(d.maxHp, this.hp + 40 * dt);
      this.lowWarned = false;
      this.bank();
    } else if (this.depth > 1.5) {
      this.battery = Math.max(0, this.battery - dt * this.gear.drainMul * LAYERS[layerAt(this.depth)].heat * heatDrainMul(this.heat) * weatherDrain(this.weather) * (this.buffs.charged ? CHARGED_DRAIN : 1));
      if (this.battery < d.maxBattery * 0.2 && !this.lowWarned) {
        this.lowWarned = true;
        this.emit({ t: 'lowbattery' });
      }
      if (this.battery === 0) this.hp -= 8 * dt;
      if (this.depth >= HAIL.depth && this.battery < d.maxBattery * HAIL.battery) this.hail('low');
    }
    if (layerAt(this.depth) > layerAt(this.save.stats.deepest)) this.hail('layer');
    this.stepBay(dt, d.maxBattery);
    if (this.hp <= 0) this.die();
  }

  /** One radio line from the Hollow per dive, never over a boss fight. */
  private hail(why: HailWhy): void {
    if (this.hailed || this.boss) return;
    this.hailed = true;
    this.emit({ t: 'hail', why, layer: layerAt(this.depth) });
  }

  /** True when the point is below the liquid surface of its cell. */
  private submergedAt(x: number, y: number): boolean {
    const tx = Math.floor(x);
    const ty = Math.floor(y);
    if (!isLiquid(this.world.get(tx, ty))) return false;
    return isLiquid(this.world.get(tx, ty - 1)) || y - ty >= 1 - levelAt(this.world, tx, ty) / FULL;
  }

  /** Held breath, then scrubbers that run off the battery (breath.ts). A sealed vehicle breathes free. */
  private stepScrubbers(dt: number): void {
    const under = (this.headUnder || this.inHaze) && !this.riding;
    this.breathSpent = stepBreath(this.breathSpent, under, dt);
    const on = scrubbing(this.breathSpent, under) && !this.isAtBase();
    if (on && !this.scrubbersOn) this.emit({ t: 'scrubbers' });
    this.scrubbersOn = on;
    if (on) this.battery = Math.max(0, this.battery - BREATH.drain * this.gear.drainMul * dt);
  }

  /** A gravity core dug out (orbital.ts): the wreck's weight returns and it pays out. */
  private breakCore(x: number, y: number): void {
    this.lowGrav = false;
    this.gain('crystal', ORBITAL.crystals, x, y, this.derived.packCap);
    this.gain('copper_wire', ORBITAL.salvage, x, y, this.derived.packCap);
    this.emit({ t: 'gravon', x, y });
  }

  /** Hollow bloom (bloom.ts): pockets creep while you are near, drain you on touch and wither with their heart. */
  private stepGrowth(dt: number): void {
    const b = this.body;
    this.bloom ??= bloomField(this.world);
    const step = stepBloom(this.world, this.bloom, b.x, b.y - BODY_H / 2, dt);
    for (const c of step.grown) this.emit({ t: 'bloomgrow', x: c.x, y: c.y });
    for (const c of step.cleaned) this.emit({ t: 'bloomclean', x: c.x, y: c.y, cx: c.from.x, cy: c.from.y });
    for (const w of step.withered) {
      this.emit({ t: 'bloomwither', x: w.x, y: w.y, cells: w.cells });
      this.gain('crystal', BLOOM.yield, w.x, w.y, this.derived.packCap);
      this.inBloom = false;
    }
    this.bloomTouch = !this.riding && !this.isAtBase() && touchingBloom(this.world, b.x, b.y, HALF_W, BODY_H);
    if (this.bloomTouch) this.battery = Math.max(0, this.battery - BLOOM.drain * this.gear.drainMul * dt);
  }

  private blade(): void {
    if (this.bladeCd > 0) return;
    const g = this.gear;
    this.bladeCd = g.meleeCd;
    this.swing = SWING_TIME;
    this.parryT = g.parry;
    const b = this.body;
    this.emit({ t: 'swing', dir: this.facing });
    this.strike(b.x, b.y, this.facing, g.meleeDmg, g.meleeRange, g.leech);
    if (g.echoStrike > 0) this.echoSwing = { t: ECHO_DELAY, x: b.x, y: b.y, dir: this.facing, dmg: Math.round(g.meleeDmg * g.echoStrike), reach: g.meleeRange };
  }

  /** One melee arc from (x, y): every enemy and the boss in reach takes the hit. */
  private strike(x: number, y: number, dir: number, dmg: number, reach: number, leech: number): void {
    for (const e of this.enemies) {
      const dx = (e.x - x) * dir;
      if (dx < -0.4 || dx > reach || Math.abs(e.y - y) > 1.8) continue;
      if (e.iframes <= 0 && e.hp > 0 && leech > 0) this.leechHeal(leech);
      this.damageEnemy(e, dmg, dir);
    }
    const bs = this.boss;
    if (bs) {
      const bd = BOSSES[bs.id];
      const dx = (bs.x - x) * dir;
      if (dx > -bd.halfW && dx < reach + bd.halfW && y > bs.y - bd.h - 1 && y - BODY_H < bs.y + 0.5) {
        if (leech > 0) this.leechHeal(leech);
        this.damageBoss(dmg);
      }
    }
  }

  /** The echo strike lands a moment after its swing; it never heals and never echoes again. */
  private stepEchoSwing(dt: number): void {
    const es = this.echoSwing;
    if (!es) return;
    es.t -= dt;
    if (es.t > 0) return;
    this.echoSwing = null;
    this.echoSwingT = SWING_TIME;
    this.echoSwingAt = { x: es.x, y: es.y, dir: es.dir };
    this.emit({ t: 'echoswing', dir: es.dir });
    this.strike(es.x, es.y, es.dir, es.dmg, es.reach, 0);
  }

  /** Leech chip: a melee hit heals a little (never past max HP). */
  private leechHeal(n: number): void {
    const before = this.hp;
    this.hp = Math.min(this.derived.maxHp, this.hp + n);
    if (this.hp > before) this.emit({ t: 'leech', x: this.body.x, y: this.body.y - BODY_H, n: this.hp - before });
  }

  /** Bomb blast: damages enemies in the radius and breaks minable solid tiles (their drops land as pickups). */
  explode(x: number, y: number, dmg: number, radius = BOMB_RADIUS, own = false): void {
    const r = radius;
    if (own) {
      // Blast jump: your own bomb pushes you away (mostly up) and never hurts you (blastjump.ts).
      const b = this.body;
      const p = blastPush(b.x - x, b.y - BODY_H / 2 - y, r);
      if (p) {
        b.vx += p.vx;
        b.vy = Math.min(b.vy, p.vy);
      }
    }
    // Charges in reach are lit first (so the crater loop does not just mine them) and go off a moment later.
    igniteWithin(this.world, this.fuses, x, y, r + 0.5);
    for (const e of this.enemies) if (Math.hypot(e.x - x, e.y - 0.4 - y) <= r + 0.5) this.damageEnemy(e, dmg, Math.sign(e.x - x) || 1, 'blast');
    if (this.boss && Math.abs(this.boss.x - x) < BOSSES[this.boss.id].halfW + r && y > this.boss.y - BOSSES[this.boss.id].h - r && y < this.boss.y + r) this.damageBoss(dmg, x, y);
    for (let ty = Math.floor(y - r); ty <= Math.ceil(y + r); ty++) {
      for (let tx = Math.floor(x - r); tx <= Math.ceil(x + r); tx++) {
        const bd = Math.hypot(tx + 0.5 - x, ty + 0.5 - y);
        if (bd > r) continue;
        const t = this.world.get(tx, ty);
        const def = TILES[t];
        if (!def.solid || !isMinable(t) || t === T.PAD || t === T.CHEST) continue;
        if (!blastBreaks(bd, r, def.hardness)) continue;
        if (this.isAtBase() && Math.abs(tx - this.world.padX) <= 8) continue;
        this.world.set(tx, ty, T.AIR);
        this.emit({ t: 'break', x: tx, y: ty, tile: t });
        if (def.drop) addDrop(this.drops, makeDrop(def.drop, 1, tx + 0.5, ty + 0.5, 0, -2));
      }
    }
    // Loose blocks above the crater lose their support.
    for (let tx = Math.floor(x - r); tx <= Math.ceil(x + r); tx++) for (let ty = Math.ceil(y + r); ty >= Math.floor(y - r); ty--) this.loosen(tx, ty);
    this.emit({ t: 'boom', x, y });
  }

  /** Carry the body along a ridden cable; a mined anchor or blocked run drops the rider. */
  private stepZip(dt: number, c: Controls): void {
    if (!this.zip) return;
    const b = this.body;
    const p = stepRide(this.world, this.zip, dt);
    if (!p) {
      this.zip = null;
      this.emit({ t: 'unhook' });
      return;
    }
    b.x = p.x;
    b.y = p.y;
    this.facing = p.vx > 0.5 ? 1 : p.vx < -0.5 ? -1 : this.facing;
    // The cable carries the weight: leaving it never counts as a long fall.
    this.wasGround = true;
    // At the far end the rider stays clipped on (a shaft has no floor there) until they steer off.
    if (p.done) {
      if (Math.abs(c.moveX) > 0.3 || c.down) {
        this.zip = null;
        this.emit({ t: 'unhook' });
      }
    } else {
      b.vx = p.vx;
      b.vy = p.vy;
    }
  }

  /** The zipline ride on offer from where the player stands, if any. */
  zipHere(down = false): ReturnType<typeof zipOffer> {
    return this.zip || this.riding ? null : zipOffer(this.world, this.body.x, this.body.y, down);
  }

  private zipSeen: { at: number; key: string; offer: ReturnType<typeof zipOffer> } | null = null;

  /** zipHere for per-frame HUD and prompt use: re-checked 5 times a second or on moving a tile. */
  zipPrompt(): ReturnType<typeof zipOffer> {
    if (this.zip || this.riding) return null;
    const key = `${Math.floor(this.body.x)},${Math.floor(this.body.y)}`;
    const s = this.zipSeen;
    if (s && s.key === key && this.time - s.at < 0.2 && this.time >= s.at) return s.offer;
    this.zipSeen = { at: this.time, key, offer: this.zipHere() };
    return this.zipSeen.offer;
  }

  /** Clip onto the offered cable. */
  startZip(down = false): boolean {
    const o = this.zipHere(down);
    if (!o) return false;
    this.zip = { ...o, s: 0, check: 0 };
    this.hook = null;
    this.dashT = 0;
    this.chill = 0;
    this.jumpBuf = 0;
    this.emit({ t: 'hook', x: o.from.x + 0.5, y: o.from.y + 0.5 });
    return true;
  }

  /** Rope: keep the body within the rope length of the anchor (pendulum); holding dig reels in. */
  private stepRope(dt: number, c: Controls): void {
    const h = this.hook;
    if (!h) return;
    const b = this.body;
    if (!this.world.isSolid(Math.floor(h.ax), Math.floor(h.ay))) {
      this.hook = null;
      this.emit({ t: 'unhook' });
      return;
    }
    if ((c.dig && this.tool === 'hook') || c.reel) h.len = Math.max(1.5, h.len - HOOK_REEL * dt);
    else if (c.down) h.len = Math.min(HOOK_RANGE, h.len + HOOK_REEL * dt);
    const cx = b.x;
    const cy = b.y - BODY_H / 2;
    const dx = cx - h.ax;
    const dy = cy - h.ay;
    const dist = Math.hypot(dx, dy);
    if (dist <= h.len || dist < 1e-6) return;
    const nx = dx / dist;
    const ny = dy / dist;
    // Pull back onto the circle through collision, then drop the outward part of the velocity.
    moveX(this.world, b, -nx * (dist - h.len));
    moveY(this.world, b, -ny * (dist - h.len), false);
    const vr = b.vx * nx + b.vy * ny;
    if (vr > 0) {
      b.vx -= vr * nx;
      b.vy -= vr * ny;
    }
    this.wasGround = true;
  }

  /** Hook press: attach to the first solid tile along the aim (up to HOOK_RANGE), or let go. */
  pressHook(aim: Controls['aim']): boolean {
    if (this.hook) {
      this.hook = null;
      this.emit({ t: 'unhook' });
      return false;
    }
    if (!aim || this.riding) return false;
    const b = this.body;
    const ox = b.x;
    const oy = b.y - BODY_H / 2;
    const dx = aim.tx + 0.5 - ox;
    const dy = aim.ty + 0.5 - oy;
    const len = Math.hypot(dx, dy);
    if (len < 0.5) return false;
    for (let d = 0.5; d <= HOOK_RANGE; d += 0.25) {
      const x = ox + (dx / len) * d;
      const y = oy + (dy / len) * d;
      if (this.world.isSolid(Math.floor(x), Math.floor(y))) {
        this.hook = { ax: x, ay: y, len: Math.max(1.5, d) };
        this.airJumpsLeft = this.gear.airJumps;
        this.emit({ t: 'hook', x, y });
        return true;
      }
    }
    return false;
  }

  /**
   * Hit an enemy with the feel of its attack class (hitfeel.ts): hit-stop, knockback, lift and screen trauma.
   * A boolean is the old form: true = melee, false = a base defence (no freeze, so raids never stutter).
   */
  damageEnemy(e: Enemy, dmg: number, dir: number, cls: HitClass | boolean = 'melee'): void {
    if (e.iframes > 0 || e.hp <= 0) return;
    const c: HitClass = cls === true ? 'melee' : cls === false ? 'defence' : cls;
    // Shots, drones and turrets cannot reach a borer inside the rock; the blade and blasts can.
    if (e.buried && c !== 'melee' && c !== 'blast') return;
    if (ENEMIES[e.kind].shield && (c === 'melee' || c === 'ranged' || c === 'summon') && hitsShield(e.dir, dir)) {
      // The shield takes it: a clank, a nudge, no damage.
      e.iframes = ENEMY_HIT_IFRAMES;
      e.vx = dir * 4;
      this.emit({ t: 'shieldblock', x: e.x + e.dir * ENEMIES[e.kind].halfW, y: e.y - ENEMIES[e.kind].h * 0.6, dir });
      return;
    }
    const f = HIT_FEEL[c];
    const open = takesOpening(e, c);
    if (open) {
      e.openSpent = true;
      dmg = openingDamage(dmg);
    }
    // A tender's ward soaks most of it; blasts and base defences go straight through.
    const warded = c !== 'blast' && c !== 'defence' && this.isWarded(e);
    if (warded) {
      dmg = Math.max(1, Math.round(dmg * TENDER.leak));
      this.emit({ t: 'wardclank', x: e.x, y: e.y - ENEMIES[e.kind].h / 2 });
    }
    e.hp -= this.rebootOn ? dmg / REBOOT.toughness : dmg;
    if (e.hp <= 0 && c === 'blast') e.smashed = true;
    e.iframes = ENEMY_HIT_IFRAMES;
    if (!ENEMIES[e.kind].rooted) {
      e.vx = dir * f.knock;
      e.vy = ENEMIES[e.kind].flying ? e.vy : -f.lift;
    }
    const stop = open ? OPENING.stop : f.stop;
    if (stop > 0) this.hitStop = Math.max(this.hitStop, stop);
    this.emit({ t: 'enemyhit', x: e.x, y: e.y - 0.5, dmg, cls: c, ...(open ? { open } : {}) });
  }

  /** Enemies and the boss as pistol targets (wildlife only when a finger picks it out). */
  private aimTargets(tapped: { x: number; y: number } | null): AimTarget[] {
    const out: AimTarget[] = [];
    for (const e of this.enemies) {
      const d = ENEMIES[e.kind];
      if (e.hp <= 0 || e.buried) continue;
      const y = e.y - d.h / 2;
      if ((d.passive || mimicHidden(e)) && !(tapped && Math.hypot(e.x - tapped.x, y - tapped.y) <= AIM_ASSIST.tap)) continue;
      out.push({ id: e.id, x: e.x, y });
    }
    if (this.boss) out.push({ id: -1, x: this.boss.x, y: this.boss.y - BOSSES[this.boss.id].h / 2 });
    return out;
  }

  /** The point a finger or controller shot should fly at, or null to use the aim as it is. */
  private assistShot(c: Controls, ox: number, oy: number, dx: number, dy: number): AimTarget | null {
    const finger = c.finger ?? null;
    if (!finger && !c.assist) return null;
    return pickTarget(
      {
        ox,
        oy,
        dx: finger ? finger.x - ox : dx,
        dy: finger ? finger.y - oy : dy,
        finger,
        cone: c.assist?.cone ?? AIM_ASSIST.cone,
        sees: (x, y) => clearSight(this.world, ox, oy, x, y),
      },
      this.aimTargets(finger),
    );
  }

  private firePistol(aim: Controls['aim'], c: Controls = NO_CONTROLS): void {
    if (this.pistolCd > 0) return;
    const b = this.body;
    const ox = b.x;
    const oy = b.y - BODY_H * 0.55;
    let dx = this.facing;
    let dy = 0;
    if (aim) {
      dx = aim.tx + 0.5 - ox;
      dy = aim.ty + 0.5 - oy;
    }
    if (c.assist?.level) {
      dx = this.facing;
      dy = 0;
    }
    const g = this.gear;
    // Lobbed bombs keep their arc; straight bolts lock onto a target near the finger or aim.
    const locked = (g.ranged === 'bomb' || g.ranged === 'mine' || g.ranged === 'turret' || g.ranged === 'wisp' || g.ranged === 'pup') ? null : this.assistShot(c, ox, oy, dx, dy);
    if (locked) {
      dx = locked.x - ox;
      dy = locked.y - oy;
      this.facing = dx < 0 ? -1 : 1;
    }
    this.lock = locked ? { id: locked.id, x: locked.x, y: locked.y, t: Math.max(0.3, g.rangedCd + 0.1) } : null;
    let len = Math.hypot(dx, dy);
    if (len < 0.3) {
      dx = this.facing;
      dy = 0;
      len = 1;
    }
    // A thrown glaive is muscle, not battery, but there is only one: wait for the catch.
    if (g.ranged === 'glaive' && this.shots.some((s) => s.glaive)) return;
    if (!this.isAtBase() && g.ranged !== 'glaive' && g.ranged !== 'mine' && g.ranged !== 'turret' && g.ranged !== 'wisp' && g.ranged !== 'pup') this.battery = Math.max(0, this.battery - PISTOL_COST * (g.ranged === 'pulse' ? 1 : 1.5));
    this.pistolCd = g.rangedCd;
    if (g.ranged === 'pup') {
      this.pup = callPup(ox, this.body.y);
      this.emit({ t: 'minearm', x: ox, y: oy });
      return;
    }
    if (g.ranged === 'wisp') {
      callWisp(this.wisps, ox, oy - 1, g.wispMax || WISP.max);
      this.emit({ t: 'minearm', x: ox, y: oy });
      return;
    }
    const ux = dx / len;
    const uy = dy / len;
    const first = this.shots.length;
    if (g.ranged === 'scatter') {
      for (const a of [-0.18, 0, 0.18]) {
        const c = Math.cos(a);
        const sn = Math.sin(a);
        this.shots.push({ x: ox, y: oy, vx: (ux * c - uy * sn) * PISTOL_SPEED, vy: (ux * sn + uy * c) * PISTOL_SPEED, life: PISTOL_LIFE * 0.7, dmg: g.rangedDmg });
      }
    } else if (g.ranged === 'rail') {
      this.shots.push({ x: ox, y: oy, vx: ux * PISTOL_SPEED * 1.7, vy: uy * PISTOL_SPEED * 1.7, life: PISTOL_LIFE, dmg: g.rangedDmg, pierce: true, hit: [] });
    } else if (g.ranged === 'glaive') {
      this.shots.push({ x: ox, y: oy, vx: ux * GLAIVE.speed, vy: uy * GLAIVE.speed, life: GLAIVE.life, dmg: g.rangedDmg, pierce: true, hit: [], glaive: { t: 0, back: false } });
      this.emit({ t: 'throw', x: ox, y: oy });
      return;
    } else if (g.ranged === 'bomb') {
      this.shots.push({ x: ox, y: oy, vx: ux * 13, vy: uy * 13 - 4, life: 3, dmg: g.rangedDmg, bomb: true });
    } else if (g.ranged === 'mine') {
      this.shots.push({ x: ox, y: oy, vx: ux * 11, vy: uy * 11 - 3, life: 3, dmg: g.rangedDmg, mine: true });
    } else if (g.ranged === 'turret') {
      this.shots.push({ x: ox, y: oy, vx: ux * 11, vy: uy * 11 - 3, life: 3, dmg: g.rangedDmg, pod: true });
    } else this.shots.push({ x: ox, y: oy, vx: ux * PISTOL_SPEED, vy: uy * PISTOL_SPEED, life: PISTOL_LIFE, dmg: g.rangedDmg });
    // Mod chips change how bolts fly (bombs keep their own rules).
    for (const sh of this.shots.slice(first)) {
      if (sh.bomb) continue;
      if (g.pierce && !sh.pierce) {
        sh.pierce = true;
        sh.hit = [];
      }
      if (g.bounces > 0) {
        sh.bounces = g.bounces;
        sh.life += 0.35 * g.bounces;
      }
    }
    this.emit({ t: 'shoot', x: ox, y: oy });
  }

  /** Sweep shots in small steps so fast bolts never tunnel through walls or enemies. */
  private stepShots(dt: number): void {
    this.pistolCd = Math.max(0, this.pistolCd - dt);
    if (this.lock) {
      this.lock.t -= dt;
      const t = this.aimTargets({ x: this.lock.x, y: this.lock.y }).find((a) => a.id === this.lock?.id);
      if (!t || this.lock.t <= 0 || this.tool !== 'pistol') this.lock = null;
      else {
        this.lock.x = t.x;
        this.lock.y = t.y;
      }
    }
    const keep: Shot[] = [];
    for (const s of this.shots) {
      s.life -= dt;
      if (s.glaive) {
        const v = stepGlaive(s.glaive, s.x, s.y, s.vx, s.vy, this.body.x, this.body.y - BODY_H * 0.55, dt);
        if (v.caught) {
          this.emit({ t: 'glaivecatch', x: this.body.x, y: this.body.y - BODY_H * 0.55 });
          continue;
        }
        if (v.turned) s.hit = [];
        s.vx = v.vx;
        s.vy = v.vy;
      }
      const dist = Math.hypot(s.vx, s.vy) * dt;
      const n = Math.max(1, Math.ceil(dist / 0.2));
      let alive = s.life > 0;
      if (s.bomb || s.mine || s.pod) s.vy = Math.min(25, s.vy + GRAVITY * 0.6 * dt);
      for (let i = 0; i < n && alive; i++) {
        const px = s.x;
        const py = s.y;
        s.x += (s.vx * dt) / n;
        s.y += (s.vy * dt) / n;
        if (this.world.isSolid(Math.floor(s.x), Math.floor(s.y)) && !s.glaive?.back) {
          if (s.glaive) {
            // Clang off the wall and come home early; on the way back it slips past rock.
            this.emit({ t: 'shothit', x: px, y: py });
            s.x = px;
            s.y = py;
            turnGlaive(s.glaive);
            s.hit = [];
            break;
          }
          if (s.mine) {
            // Sticks to the face it hit, at the last open spot.
            plantMine(this.mines, px, py);
            this.emit({ t: 'minearm', x: px, y: py });
            alive = false;
            break;
          }
          if (s.pod) {
            plantPod(this.pods, px, py);
            this.emit({ t: 'minearm', x: px, y: py });
            alive = false;
            break;
          }
          if (!s.bomb && (s.bounces ?? 0) > 0) {
            // Ricochet: step back out of the wall and reflect off the face it hit.
            const v = bounce(s.vx, s.vy, px, py, s.x, s.y, (x, y) => this.world.isSolid(x, y));
            s.vx = v.vx;
            s.vy = v.vy;
            s.x = px;
            s.y = py;
            s.bounces = (s.bounces ?? 0) - 1;
            this.emit({ t: 'ricochet', x: px, y: py });
            continue;
          }
          if (s.bomb) this.explode(s.x, s.y, s.dmg ?? 20, BOMB_RADIUS, true);
          else {
            igniteWithin(this.world, this.fuses, Math.floor(s.x) + 0.5, Math.floor(s.y) + 0.5, 0.6);
            this.emit({ t: 'shothit', x: s.x, y: s.y });
          }
          alive = false;
          break;
        }
        // A live magnet field bends the bolt into its core: nothing else along the way is touched.
        const magnet = s.bomb ? undefined : this.enemies.find((o) => fieldCatches(o, s.x, s.y));
        if (magnet) {
          if (s.glaive) {
            // Too heavy to swallow: the field only knocks it home.
            if (!s.glaive.back) {
              this.emit({ t: 'magcatch', x: s.x, y: s.y });
              turnGlaive(s.glaive);
              s.hit = [];
              break;
            }
          } else {
            const dx = magnet.x - s.x;
            const dy = magnet.y - LODE.core - s.y;
            const d = Math.hypot(dx, dy);
            if (d <= LODE.swallow) {
              this.emit({ t: 'magcatch', x: s.x, y: s.y });
              alive = false;
              break;
            }
            const speed = Math.hypot(s.vx, s.vy);
            s.vx = (dx / d) * speed;
            s.vy = (dy / d) * speed;
            continue;
          }
        }
        if (this.boss && bossHits(this.boss, s.x, s.y, s.glaive ? GLAIVE.half : 0.1, s.glaive ? GLAIVE.half : 0.1)) {
          if (s.bomb) this.explode(s.x, s.y, s.dmg ?? 20, BOMB_RADIUS, true);
          else if (!s.pierce || !s.hit?.includes(-1)) {
            this.damageBoss(s.dmg ?? PISTOL_DMG, s.x, s.y);
            s.hit?.push(-1);
            this.emit({ t: 'shothit', x: s.x, y: s.y });
          }
          if (!s.pierce || s.bomb) {
            alive = false;
            break;
          }
        }
        for (const e of this.enemies) {
          if (e.hp > 0 && enemyOverlapsBox(e, s.x, s.y + (s.glaive ? GLAIVE.half : 0.1), s.glaive ? GLAIVE.half : 0.1, s.glaive ? GLAIVE.half * 2 : 0.2)) {
            if (s.bomb) {
              this.explode(s.x, s.y, s.dmg ?? 20, BOMB_RADIUS, true);
              alive = false;
              break;
            }
            if (s.pierce) {
              if (s.hit?.includes(e.id)) continue;
              s.hit?.push(e.id);
              this.damageEnemy(e, s.dmg ?? PISTOL_DMG, Math.sign(s.vx) || 1, 'ranged');
              this.emit({ t: 'shothit', x: s.x, y: s.y });
              continue;
            }
            this.damageEnemy(e, s.dmg ?? PISTOL_DMG, Math.sign(s.vx) || 1, 'ranged');
            this.emit({ t: 'shothit', x: s.x, y: s.y });
            alive = false;
            break;
          }
        }
      }
      if (!alive || s.life > 0) {
        // fallthrough
      } else if (s.bomb) this.explode(s.x, s.y, s.dmg ?? 20, BOMB_RADIUS, true);
      if (alive) keep.push(s);
    }
    this.shots = keep;
    this.stepMines(dt);
    this.stepPods(dt);
    this.stepWisps(dt);
    this.stepPupAi(dt);
  }

  /** The pup trots after the player, runs at the nearest foe in sight and bites it. */
  private stepPupAi(dt: number): void {
    const p = this.pup;
    if (!p) return;
    const foes = this.enemies.filter((e) => e.hp > 0 && !ENEMIES[e.kind].flying).map((e) => ({ e, x: e.x, y: e.y - 0.4 }));
    const f = pupTarget(p, foes);
    const b = this.body;
    const goal = f ? f.x : Math.abs(b.x - p.x) > PUP.idle ? b.x : p.x;
    stepPup(p, dt, goal, (tx, ty) => this.world.isSolid(tx, ty));
    if (Math.hypot(b.x - p.x, b.y - p.y) > 14) {
      p.x = b.x;
      p.y = b.y;
      p.vy = 0;
    }
    if (f && p.cd <= 0 && Math.abs(f.x - p.x) <= PUP.reach && Math.abs(f.y - p.y) < 1.2) {
      const dmg = (this.gear.ranged === 'pup' ? this.gear.rangedDmg : 12) * PUP.dmgMul;
      this.damageEnemy(f.e, dmg, p.dir, 'summon');
      p.cd = PUP.cd;
    }
    if (p.t >= PUP.life) this.pup = null;
  }

  /** Wisps drift after the player and zap the nearest foe in sight. */
  private stepWisps(dt: number): void {
    if (!this.wisps.length) return;
    const foes = this.enemies.filter((e) => e.hp > 0).map((e) => ({ x: e.x, y: e.y - 0.5 }));
    const dmg = (this.gear.ranged === 'wisp' ? this.gear.rangedDmg : 12) * WISP.dmgMul;
    const ox = this.body.x;
    const oy = this.body.y - BODY_H * 0.55;
    this.wisps = this.wisps.filter((w) => {
      w.t += dt;
      w.cd -= dt;
      const h = wispHome(w, ox, oy);
      const k = Math.min(1, dt * 5);
      w.x += (h.x - w.x) * k;
      w.y += (h.y - w.y) * k;
      const f = w.cd <= 0 ? wispTarget(w, foes) : undefined;
      if (f) {
        const d = Math.hypot(f.x - w.x, f.y - w.y) || 1;
        this.shots.push({ x: w.x, y: w.y, vx: ((f.x - w.x) / d) * PISTOL_SPEED, vy: ((f.y - w.y) / d) * PISTOL_SPEED, life: PISTOL_LIFE, dmg });
        w.cd = WISP.cd;
      }
      return w.t < WISP.life;
    });
  }

  /** Planted pods ping the nearest foe in sight with a weak bolt. */
  private stepPods(dt: number): void {
    if (!this.pods.length) return;
    const foes = this.enemies.filter((e) => e.hp > 0).map((e) => ({ x: e.x, y: e.y - 0.5 }));
    const dmg = (this.gear.ranged === 'turret' ? this.gear.rangedDmg : 12) * POD.dmgMul;
    this.pods = this.pods.filter((p) => {
      p.t += dt;
      p.cd -= dt;
      const f = p.cd <= 0 ? podTarget(p, foes) : undefined;
      if (f) {
        const d = Math.hypot(f.x - p.x, f.y - p.y) || 1;
        this.shots.push({ x: p.x, y: p.y - 0.8, vx: ((f.x - p.x) / d) * PISTOL_SPEED, vy: ((f.y - (p.y - 0.8)) / d) * PISTOL_SPEED, life: PISTOL_LIFE, dmg });
        p.cd = POD.cd;
      }
      return p.t < POD.life;
    });
  }

  /** Planted mines arm, then blow when a foe comes close. */
  private stepMines(dt: number): void {
    if (!this.mines.length) return;
    const foes = this.enemies.filter((e) => e.hp > 0).map((e) => ({ x: e.x, y: e.y - 0.5 }));
    const dmg = this.gear.ranged === 'mine' ? this.gear.rangedDmg : 24;
    this.mines = this.mines.filter((m) => {
      const was = m.t;
      m.t += dt;
      if (was < MINE.arm && m.t >= MINE.arm) this.emit({ t: 'minearm', x: m.x, y: m.y });
      if (mineTripped(m, foes)) {
        this.explode(m.x, m.y, dmg, MINE.radius, true);
        return false;
      }
      return m.t < MINE.life;
    });
  }

  private stepHazards(dt: number): void {
    if (this.isAtBase()) {
      this.fallers = [];
      this.inGas = false;
      return;
    }
    const b = this.body;
    // Acid emitters near the player start a telegraphed drip.
    // Only emitters in nearby columns tick (a world has thousands; the far ones can wait).
    const ems = this.hazards.emitters;
    for (let i = firstEmitterAt(ems, b.x - EMITTER_AWAKE_X); i < ems.length && ems[i].x <= b.x + EMITTER_AWAKE_X; i++) {
      const em = ems[i];
      em.cd -= dt;
      if (em.cd > 0) continue;
      em.cd = HAZARD.acidPeriod;
      if (Math.abs(em.x - b.x) > 14 || Math.abs(em.y - b.y) > 12 || this.fallers.length >= 16) continue;
      this.fallers.push({ kind: 'acid', x: em.x, y: em.y + 0.3, vy: 0, warn: HAZARD.acidWarn });
      this.emit({ t: 'drip', x: em.x, y: em.y });
    }
    // Debris drops above the player when a ceiling is nearby.
    this.debrisCd -= dt;
    if (this.debrisCd <= 0) {
      this.debrisCd = HAZARD.debrisPeriod * (0.7 + this.rng() * 0.6);
      if (this.depth >= HAZARD.debrisMinDepth && this.fallers.length < 16) {
        const x = Math.floor(b.x + (this.rng() - 0.5) * 6);
        const row = findCeiling(this.world, x, Math.floor(b.y - 2), 10);
        if (row >= 0 && !this.world.isSolid(x, row)) {
          this.fallers.push({ kind: 'debris', x: x + 0.5, y: row + 0.2, vy: 0, warn: HAZARD.debrisWarn });
        }
      }
    }
    const keep: Faller[] = [];
    for (const f of this.fallers) {
      const hit = this.iframes === 0 && fallerHits(f, b.x, b.y, HALF_W, BODY_H);
      if (hit) {
        this.hurt(FALLER_DMG[f.kind]);
        this.iframes = IFRAMES;
        this.emit({ t: 'splash', x: f.x, y: f.y, kind: f.kind });
        continue;
      }
      if (stepFaller(this.world, f, dt)) keep.push(f);
      else this.emit({ t: 'splash', x: f.x, y: f.y, kind: f.kind });
    }
    this.fallers = keep;
    // Gas: steady damage with a pulse every half second.
    this.inGas = inGas(this.hazards.gas, b.x, b.y - BODY_H / 2);
    if (this.inGas) {
      this.gasTick += dt;
      if (this.gasTick >= 0.5) {
        this.gasTick -= 0.5;
        this.hurt(HAZARD.gasDps * 0.5);
        this.emit({ t: 'gas' });
      }
    } else this.gasTick = 0;
  }

  /** Nests (nest.ts): swell while the player is near and in sight, then spit gnats into the cave. */
  private stepBrood(nest: Enemy, dt: number): void {
    const b = this.body;
    const top = nest.y - ENEMIES.nest.h;
    const resting = nest.hatchT === undefined;
    const awake = Math.hypot(b.x - nest.x, b.y - nest.y) <= NEST.notice && clearSight(this.world, nest.x, top - 0.1, b.x, b.y - BODY_H / 2);
    const out = stepNest(nest, dt, awake, this.enemies.filter((o) => o.mother === nest.id && o.hp > 0).length);
    if (resting && nest.hatchT !== undefined) this.emit({ t: 'nestswell', x: nest.x, y: top });
    let born = 0;
    for (let i = 0; i < out; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const g = makeEnemy(this.nextEnemyId, 'gnat', nest.x + side * 0.25, top - 0.05, this.rng() * 6.28);
      if (enemyBoxHits(this.world, g)) {
        // A low roof: come out of the nest's side instead, or give the gnat back to the nest.
        g.y = nest.y - 0.05;
        if (enemyBoxHits(this.world, g)) continue;
      }
      this.nextEnemyId++;
      g.mother = nest.id;
      g.hp *= LAYERS[layerAt(nest.y - this.world.padY)].enemyHp;
      g.maxHp = g.hp;
      g.vx = side * 3;
      g.vy = -4;
      if (shouldTeach(this.save.met, 'gnat') && !this.enemies.some((o) => o.kind === 'gnat' && o.teach)) g.teach = true;
      // The list being stepped grows here on purpose: a newborn takes its first step this frame.
      this.enemies.push(g);
      born++;
    }
    nest.brooded = (nest.brooded ?? 0) - (out - born);
    if (born > 0) this.emit({ t: 'nesthatch', x: nest.x, y: top });
  }

  /** Spore puffers (puffer.ts): swell at a close player in sight, then hold a cloud that stings once. */
  private stepSpores(pod: Enemy, dt: number): void {
    const b = this.body;
    const cy = pod.y - PUFF.centre;
    const dist = Math.hypot(b.x - pod.x, b.y - BODY_H / 2 - cy);
    const sight = dist <= PUFF.notice && clearSight(this.world, pod.x, cy, b.x, b.y - BODY_H / 2);
    const resting = pod.puffT === undefined;
    stepPuffer(pod, dt, sight);
    if (resting && pod.puffT !== undefined) this.emit({ t: 'puffswell', x: pod.x, y: cy });
    if (pod.puffed) {
      pod.puffed = false;
      this.emit({ t: 'puffcloud', x: pod.x, y: cy });
    }
    if (pod.cloudT === undefined || pod.cloudSpent || this.iframes !== 0) return;
    if (dist > cloudRadius(pod.cloudT) || !clearSight(this.world, pod.x, cy, b.x, b.y - BODY_H / 2)) return;
    // One sting per cloud (a teacher's first is only a shove).
    pod.cloudSpent = true;
    this.enemyStrike(pod, true, PUFF.dmg, 4, -3);
  }

  /** Scrap snatchers (snatcher.ts): the crouch is the tell; touching you mid-dash takes from the pack. */
  private stepGrab(e: Enemy): void {
    const d = ENEMIES[e.kind];
    if (e.eyed) {
      e.eyed = false;
      this.emit({ t: 'snatcheye', x: e.x, y: e.y - d.h });
    }
    if (e.dashT === undefined || !enemyOverlapsBox(e, this.body.x, this.body.y, HALF_W, BODY_H)) return;
    const want = snatchPick(this.carried);
    if (!want) return;
    if (e.teach) {
      // A teacher's first grab fumbles: nothing leaves the pack.
      missSnatch(e);
      this.teachTouch(e);
      return;
    }
    pay(this.carried, { [want.item]: want.n });
    if (!this.carried[want.item]) delete this.carried[want.item];
    takeSack(e, want.item, want.n);
    this.emit({ t: 'snatch', x: this.body.x, y: this.body.y - BODY_H, item: want.item, n: want.n });
  }

  /** A destroyed snatcher spills everything it took. */
  private spillSack(e: Enemy, sack: { item: ItemId; n: number }): void {
    addDrop(this.drops, makeDrop(sack.item, sack.n, e.x, e.y - 0.5, 0, -8));
    this.emit({ t: 'snatchback', x: e.x, y: e.y - ENEMIES[e.kind].h, item: sack.item, n: sack.n });
  }

  /** Snare blooms (snare.ts): dodge the marked spot, or be hauled toward the flower. */
  private stepVine(e: Enemy, dt: number): void {
    const b = this.body;
    const cy = e.y - SNARE.mouth;
    const my = b.y - BODY_H / 2;
    const hauling = e.haulT !== undefined;
    const pulled = stepSnare(e, dt, b.x, my, Math.hypot(b.x - e.x, my - cy), clearSight(this.world, e.x, cy, b.x, my));
    if (e.marked) {
      e.marked = false;
      this.emit({ t: 'snaremark', x: e.x, y: cy });
    }
    if (e.lashed) {
      e.lashed = false;
      this.emit({ t: 'snarelash', x: e.markX ?? b.x, y: e.markY ?? my, caught: pulled });
    }
    if (!pulled) return;
    if (!hauling) {
      if (e.teach) {
        // A teacher's first catch lets go at once: no sting, no haul.
        dropVine(e);
        this.teachTouch(e);
        return;
      }
      this.hurt(SNARE.dmg);
      // A short hop lifts you off a one-tile lip so the haul is not stopped by a pebble.
      b.vy = Math.min(b.vy, -6);
    }
    b.vx = Math.sign(e.x - b.x) * SNARE.pull;
  }

  /** True while a prism tender's ward holds on this creature. */
  isWarded(e: Enemy): boolean {
    return this.enemies.some((t) => t.wardId === e.id && wardHolds(t));
  }

  /** Prism tenders (tender.ts): keep or pick a friend. */
  private stepWard(t: Enemy, dt: number): void {
    const cy = t.y - ENEMIES[t.kind].h / 2;
    stepTender(t, dt, this.enemies, (o) => clearSight(this.world, t.x, cy, o.x, o.y - ENEMIES[o.kind].h / 2));
    if (!t.tethered) return;
    t.tethered = false;
    this.emit({ t: 'wardlink', x: t.x, y: cy });
  }

  /** Cinder skitter embers (skitter.ts): they sting whoever stands in them, once per beat. */
  private stepEmbers(e: Enemy, atBase: boolean): void {
    if (e.reared) {
      e.reared = false;
      this.emit({ t: 'skitterrear', x: e.x, y: e.y - ENEMIES[e.kind].h });
    }
    const b = this.body;
    if (atBase || e.burnCd || this.iframes > 0 || !emberBurns(e, b.x, b.y, HALF_W)) return;
    e.burnCd = SKITTER.again;
    // A teacher's first ember shows the trick without the damage.
    if (e.teach) this.teachTouch(e);
    else this.hurt(SKITTER.dmg);
  }

  /** Lodestone crabs (lodestone.ts): the field cycles while you are near. */
  private stepMagnet(e: Enemy, dt: number): void {
    stepLodestone(e, dt, Math.hypot(this.body.x - e.x, this.body.y - e.y) <= LODE.notice);
    if (!e.hummed) return;
    e.hummed = false;
    this.emit({ t: 'maghum', x: e.x, y: e.y - LODE.core });
  }

  /** Rime howlers (howler.ts): the frost chills whoever is in the cone, once per breath. */
  private stepFrost(e: Enemy, atBase: boolean): void {
    const my = e.y - HOWLER.mouth;
    if (e.inhaled) {
      e.inhaled = false;
      this.emit({ t: 'howlin', x: e.x, y: my });
    }
    if (e.exhaled) {
      e.exhaled = false;
      this.emit({ t: 'howlout', x: e.x, y: my });
    }
    const b = this.body;
    if (atBase || !blowing(e) || e.breathSpent || !inBreath(e, b.x, b.y, HALF_W, BODY_H)) return;
    // Any block between the jaw and your chest or boots shields you.
    if (!clearSight(this.world, e.x, my, b.x, b.y - BODY_H / 2) && !clearSight(this.world, e.x, my, b.x, b.y - 0.2)) return;
    if (!this.enemyStrike(e, true, HOWLER.dmg, 3, -2)) return;
    e.breathSpent = true;
    this.chill = HOWLER.chill;
    this.emit({ t: 'chilled' });
  }

  /** Frost siphons (siphon.ts): a thread you can see, then charge drains along it. */
  private stepThread(e: Enemy, dt: number): void {
    const b = this.body;
    const cy = e.y - ENEMIES[e.kind].h / 2;
    const ty = b.y - BODY_H / 2;
    const reaching = e.linkT !== undefined;
    const drinking = stepSiphon(e, dt, Math.hypot(b.x - e.x, ty - cy), clearSight(this.world, e.x, cy, b.x, ty));
    if (e.linked) {
      e.linked = false;
      this.emit({ t: 'siphonlink', x: e.x, y: cy });
    }
    if (!drinking) return;
    if (e.teach) {
      // A teacher's first thread latches and lets go without taking anything.
      snapLink(e);
      this.teachTouch(e);
      return;
    }
    if (reaching) this.emit({ t: 'siphondrink', x: e.x, y: cy });
    const take = siphonTake(this.battery, this.derived.maxBattery, dt);
    this.battery -= take;
    e.stolen = (e.stolen ?? 0) + take;
  }

  /** A destroyed siphon spills back what it drank. */
  private refundSiphon(e: Enemy): void {
    const back = Math.min(e.stolen ?? 0, this.derived.maxBattery - this.battery);
    if (back < 0.5) return;
    this.battery += back;
    this.emit({ t: 'siphonback', x: e.x, y: e.y - ENEMIES[e.kind].h, n: Math.round(back) });
  }

  /** A heap that no blast finished falls apart: two loose bolts fly out of it. */
  private breakApart(heap: Enemy): Enemy[] {
    const y = heap.y - 0.2;
    const out: Enemy[] = [];
    for (let k = 0; k < SPLIT.pieces; k++) {
      const piece = makeEnemy(this.nextEnemyId++, 'bolt', heap.x, y, this.rng() * 6.28);
      piece.hp *= LAYERS[layerAt(heap.y - this.world.padY)].enemyHp;
      flingPiece(piece, k % 2 === 0 ? -1 : 1);
      out.push(piece);
    }
    // Teach the pieces on the heap's lesson: no separate teacher touch for them.
    this.emit({ t: 'heapsplit', x: heap.x, y: heap.y - ENEMIES.heap.h / 2 });
    return out;
  }

  /** A dead nest takes its swarm with it: gnats burst and drop nothing. */
  private wiltOrphans(alive: Enemy[]): Enemy[] {
    if (this.deadNests.size === 0) return alive;
    const dead = this.deadNests;
    const out = alive.filter((o) => {
      if (o.mother === undefined || !dead.has(o.mother)) return true;
      this.emit({ t: 'enemykill', x: o.x, y: o.y - 0.5, kind: o.kind });
      return false;
    });
    dead.clear();
    return out;
  }

  private stepEnemies(dt: number): void {
    this.bladeCd = Math.max(0, this.bladeCd - dt);
    this.parryT = Math.max(0, this.parryT - dt);
    this.swing = Math.max(0, this.swing - dt);
    this.echoSwingT = Math.max(0, this.echoSwingT - dt);
    this.stepEchoSwing(dt);
    this.iframes = Math.max(0, this.iframes - dt);
    const b = this.body;
    const atBase = this.isAtBase();
    for (const e of this.enemies) {
      if (e.raid && chewTarget(this.world, e) && e.iframes === 0) {
        // Raider at a base block: it holds still and chews (stepRaid) instead of hopping over it.
        e.age += dt;
        e.vx = 0;
      } else if (e.raid) {
        // Raiders go for the nearest machine first, then the pad.
        const goal = machineGoal(this.world, e.x);
        const tg = goal ? raidTarget(e, b.x, b.y, goal.x - 0.5, goal.y, atBase) : raidTarget(e, b.x, b.y, this.world.padX, this.world.padY, atBase);
        stepEnemy(this.world, e, dt, tg.x, tg.y);
      } else {
        const aimed = e.aimT !== undefined;
        const lit = e.fuseT !== undefined;
        if (ENEMIES[e.kind].snatch) e.greedy = !atBase && snatchPick(this.carried) !== null;
        stepEnemy(this.world, e, dt, b.x, b.y);
        if (ENEMIES[e.kind].snatch) this.stepGrab(e);
        if (!aimed && e.aimT !== undefined) this.emit({ t: 'beamaim', x: e.x, y: e.y - EYE_UP });
        if (!lit && e.fuseT !== undefined) this.emit({ t: 'fuselit', x: e.x, y: e.y - 0.3 });
      }
      if (ENEMIES[e.kind].nest && !atBase) this.stepBrood(e, dt);
      if (ENEMIES[e.kind].puffer && !atBase) this.stepSpores(e, dt);
      if (ENEMIES[e.kind].snare && !e.raid) {
        if (!atBase) this.stepVine(e, dt);
        else if (e.markT !== undefined || e.haulT !== undefined) dropVine(e);
      }
      if (ENEMIES[e.kind].skitter && !e.raid) this.stepEmbers(e, atBase);
      if (ENEMIES[e.kind].howl && !e.raid) this.stepFrost(e, atBase);
      if (ENEMIES[e.kind].magnet && !e.raid) this.stepMagnet(e, dt);
      if (ENEMIES[e.kind].tender && !e.raid) this.stepWard(e, dt);
      if (ENEMIES[e.kind].siphon && !e.raid) {
        if (!atBase) this.stepThread(e, dt);
        else if (e.linkT !== undefined || e.drinkT !== undefined) snapLink(e);
      }
      if (e.elite === 'warden' && !atBase) {
        const near = Math.hypot(b.x - e.x, b.y - e.y) <= WARDEN_PULSE.trigger;
        if (stepWardenPulse(e, dt, near)) e.vx = 0;
        if (e.pulsed) this.resolvePulse(e);
        if (e.hazeT !== undefined) this.stepHaze(e, dt);
      }
      if (e.slammed) this.resolveSlam(e, atBase);
      if (e.stoked) {
        e.stoked = false;
        this.emit({ t: 'lobstoke', x: e.x, y: e.y - ENEMIES[e.kind].h });
      }
      if (e.lobbed) {
        e.lobbed = false;
        this.emit({ t: 'lobthrow', x: e.x, y: e.y - LOB.mouth });
      }
      if (e.splat) this.resolveSplat(e, e.splat, atBase);
      if (ENEMIES[e.kind].sand && e.marked) {
        e.marked = false;
        this.emit({ t: 'wormrumble', x: e.x, y: e.y - ENEMIES[e.kind].h });
      }
      if (ENEMIES[e.kind].water && e.marked) {
        e.marked = false;
        this.emit({ t: 'eelcoil', x: e.x, y: e.y - ENEMIES[e.kind].h });
      }
      if (ENEMIES[e.kind].zerog && e.marked) {
        e.marked = false;
        this.emit({ t: 'drifterrev', x: e.x, y: e.y - ENEMIES[e.kind].h });
      }
      if (e.surfaced) {
        e.surfaced = false;
        this.emit({ t: 'surface', x: e.x, y: e.y });
      }
      if (e.woke) {
        e.woke = false;
        this.emit({ t: 'lurkwake', x: e.x, y: e.y - ENEMIES[e.kind].h });
      }
      if (e.coiled) {
        e.coiled = false;
        this.emit({ t: 'leapcoil', x: e.x, y: e.y });
      }
      if (e.pawed) {
        e.pawed = false;
        this.emit({ t: 'rampaw', x: e.x, y: e.y });
      }
      if (e.crashed) {
        e.crashed = false;
        const d = ENEMIES[e.kind];
        this.emit({ t: 'ramcrash', x: e.x + e.dir * d.halfW, y: e.y - d.h / 2, dir: e.dir });
      }
      if (e.unmasked) {
        e.unmasked = false;
        this.emit({ t: 'mimicopen', x: e.x, y: e.y - ENEMIES[e.kind].h });
      }
      if (e.thudded) {
        e.thudded = false;
        this.emit({ t: 'surface', x: e.x, y: e.y });
      }
      if (e.fired) this.resolveBeam(e, atBase);
      if (e.burst && e.hp > 0) this.resolveFuse(e, atBase);
      // A borer in the rock cannot bite; a tick only hurts with its blast.
      const bites = !(ENEMIES[e.kind].burrow && borerHarmless(e)) && !(ENEMIES[e.kind].ambush && ambushHarmless(e)) && !(ENEMIES[e.kind].mimic && mimicHarmless(e)) && !(ENEMIES[e.kind].leap && leapHarmless(e)) && !(ENEMIES[e.kind].charge && chargeHarmless(e)) && !pieceHarmless(e) && !(ENEMIES[e.kind].sand && wormHarmless(e)) && !(ENEMIES[e.kind].water && eelHarmless(e)) && !(ENEMIES[e.kind].zerog && drifterHarmless(e)) && ENEMIES[e.kind].contact > 0;
      if (bites && !atBase && this.iframes === 0 && enemyOverlapsBox(e, b.x, b.y, HALF_W, BODY_H) && e.teach) {
        // A teacher's first touch shows the move without the damage, then it fights for real.
        this.teachTouch(e);
      } else if (bites && !atBase && this.iframes === 0 && !ENEMIES[e.kind].passive && enemyOverlapsBox(e, b.x, b.y, HALF_W, BODY_H)) {
        // A ram at full tilt hits much harder than one bumping into you.
        this.hurt(e.rushT !== undefined ? RAM.dmg : ENEMIES[e.kind].contact);
        this.iframes = IFRAMES;
        b.vx = (b.x >= e.x ? 1 : -1) * 8;
        b.vy = Math.min(b.vy, -6);
      }
    }
    if (!atBase) this.meetEnemies();
    this.stepDefences(dt);
    this.stepNpcs(dt);
    // Deaths and drops.
    const alive: Enemy[] = [];
    for (const e of this.enemies) {
      // A tick that blew itself up is gone: no kill, no loot. Destroy it first to get both.
      if (e.burst && e.hp > 0) continue;
      if (e.hp > 0 && e.y < this.world.h + 2) {
        alive.push(e);
        continue;
      }
      if (e.hp <= 0) {
        this.emit({ t: 'enemykill', x: e.x, y: e.y - 0.5, kind: e.kind });
        if (ENEMIES[e.kind].nest) this.deadNests.add(e.id);
        if (ENEMIES[e.kind].siphon) this.refundSiphon(e);
        if (e.sack) this.spillSack(e, e.sack);
        if (ENEMIES[e.kind].splits && breaksApart(e)) alive.push(...this.breakApart(e));
        if (e.elite === 'warden') this.awardTrophy(e);
        const plain = ENEMIES[e.kind].loot ?? [[ENEMIES[e.kind].drop ?? 'iron_scrap', 1] as const];
        const loot = e.elite ? eliteLoot(plain, e.elite) : plain;
        loot.forEach(([item, n], i) => addDrop(this.drops, makeDrop(item, n, e.x, e.y - 0.4, (hash2(e.id, 3 + i, 77) - 0.5) * 4, -6)));
        if (this.rebootOn && !ENEMIES[e.kind].brood && !ENEMIES[e.kind].passive && hash2(e.id, 7, 113) < REBOOT.dropChance) addDrop(this.drops, makeDrop('echo', 1, e.x, e.y - 0.6, -1, -7));
        if (this.rebootOn && !this.boss && this.ghosts.length < GHOST.max && leavesGhost(e)) {
          this.ghosts.push({ id: e.id, kind: e.kind, x: e.x, y: e.y, t: GHOST.life });
          this.emit({ t: 'echorise', x: e.x, y: e.y - 0.5 });
        }
        // Eclipse kills sometimes drop a crystal too.
        if (!ENEMIES[e.kind].brood && hash2(e.id, 5, 91) < weatherEnemy(this.weather).bonus) addDrop(this.drops, makeDrop('crystal', 1, e.x, e.y - 0.6, 1, -7));
      }
    }
    this.enemies = this.wiltOrphans(alive).filter((e) => {
      if (!e.escaped) return true;
      this.emit({ t: 'snatchgone', x: e.x, y: e.y - 0.3 });
      return false;
    });
    this.stepRaid(dt);
    if (atBase) {
      // The pad is safe: wild enemies vanish, raiders keep coming for the base.
      this.enemies = this.enemies.filter((e) => e.raid);
      this.ghosts = [];
      return;
    }
    this.stepEchoes(dt);
    this.squadRest = Math.max(0, this.squadRest - dt);
    this.spawnCd -= dt;
    if (this.spawnCd <= 0) {
      this.spawnCd = (4 + this.rng() * 4) * weatherSpawn(this.weather);
      this.trySpawn();
    }
    this.wildCd -= dt;
    if (this.wildCd <= 0) {
      this.wildCd = 6 + this.rng() * 6;
      this.trySpawnWild();
    }
  }

  /** Raid size tonight if night fell now (0 = no raid): raids on, no boss, home on the surface, base worth it. */
  raidWouldStart(): number {
    if (!this.save.settings.raids || this.raid || this.boss || this.depth >= 8) return 0;
    if (Math.abs(this.body.x - this.world.padX) > NIGHT_SAFE) return 0;
    return raidSize(baseValue(this.world), this.save.stats.raids);
  }

  private tonightsTheme(day: number): RaidTheme {
    return raidTheme(this.world.seed, day, this.save.stats.raids, this.save.met);
  }

  /** RAID_WARN seconds before nightfall: tell the player tonight's wave and its side so they can prepare. */
  warnRaid(): boolean {
    const base = this.raidWouldStart();
    if (base === 0) return false;
    const at = this.time + RAID_WARN;
    const day = Math.floor(at / DAY_LENGTH);
    const side = raidPlan(this.world.seed, day, 1)[0].side;
    const theme = this.tonightsTheme(day);
    const n = themedSize(theme, base);
    this.raidWarn = { side, n, at, theme };
    this.emit({ t: 'raidwarn', n, side, secs: RAID_WARN, theme });
    return true;
  }

  /** Nightfall: start a raid when raids are on, the player is home on the surface and the base is worth it. */
  startRaid(warned?: RaidTheme): boolean {
    const base = this.raidWouldStart();
    if (base === 0) return false;
    const theme = warned ?? this.raidWarn?.theme ?? this.tonightsTheme(Math.floor(this.time / DAY_LENGTH));
    this.raidWarn = null;
    const n = themedSize(theme, base);
    const plan = raidPlan(this.world.seed, Math.floor(this.time / DAY_LENGTH), n, theme);
    this.raid = { plan, t: 0, next: 0, ids: [], total: n, theme, base, chewed: 0, turretKills: 0, spikeKills: 0 };
    this.emit({ t: 'raidstart', n, side: plan[0].side, theme });
    return true;
  }

  /** Dawn (or raids switched off): surviving raiders slink away, no reward. */
  endRaid(): void {
    if (!this.raid) return;
    this.raid = null;
    this.enemies = this.enemies.filter((e) => !e.raid);
    this.emit({ t: 'raidend' });
  }

  /** Base turrets shoot, spike traps bite (defences.ts). */
  private stepDefences(dt: number): void {
    if (this.turrets.length > 0) {
      for (const sh of stepTurrets(this.world, this.turrets, this.enemies, this.power.ratio, dt, this.upgrades.turret ?? 0, weatherTurret(this.weather))) {
        const en = this.enemies.find((x) => x.id === sh.id);
        if (en && en.hp > 0) {
          this.damageEnemy(en, turretStats(this.upgrades.turret ?? 0).dmg, Math.sign(sh.tx - sh.x) || 1, 'defence');
          if (this.raid && en.raid && en.hp <= 0) this.raid.turretKills++;
        }
        this.emit({ t: 'turretshot', x: sh.x, y: sh.y, tx: sh.tx, ty: sh.ty });
      }
    }
    this.spikeAcc += dt;
    if (this.spikeAcc < SPIKE_TICK) return;
    this.spikeAcc -= SPIKE_TICK;
    for (const e of spikeVictims(this.world, this.enemies)) {
      const alive = e.hp > 0;
      this.damageEnemy(e, SPIKE_DMG, -e.dir || 1, 'defence');
      if (alive && this.raid && e.raid && e.hp <= 0) this.raid.spikeKills++;
      this.emit({ t: 'spikehit', x: e.x, y: e.y });
    }
  }

  private stepRaid(dt: number): void {
    const r = this.raid;
    if (!r) return;
    r.t += dt;
    const w = this.world;
    while (r.next < r.plan.length && r.plan[r.next].at <= r.t) {
      const sp = r.plan[r.next++];
      const x = Math.max(2, Math.min(w.w - 3, w.padX + sp.side * (BASE_HALF + RAID_ENTRY)));
      const flying = ENEMIES[sp.kind].flying;
      const e = makeEnemy(this.nextEnemyId++, sp.kind, x + 0.5, w.surface[x] - (flying ? 3 : 0), r.next);
      e.raid = true;
      e.dir = -sp.side;
      e.hp *= weatherEnemy(this.weather).hp;
      e.maxHp = e.hp;
      unstickEnemy(w, e);
      this.enemies.push(e);
      r.ids.push(e.id);
    }
    // Chew base blocks loose: the block drops as an item, so nothing is lost for good.
    for (const e of this.enemies) {
      if (!e.raid) continue;
      const c = chewTarget(w, e);
      if (!c) {
        e.chew = 0;
        continue;
      }
      e.chew = (e.chew ?? 0) + dt;
      const tile = w.get(c.x, c.y);
      if (e.chew >= chewNeed(w, c.x, c.y, chargeFrac(this.power.charge, this.power.cap))) {
        e.chew = 0;
        r.chewed++;
        const item = removeTile(w, c.x, c.y).drop;
        if (item) addDrop(this.drops, makeDrop(item, 1, c.x + 0.5, c.y + 0.5, 0, -4));
        this.emit({ t: 'raidchew', x: c.x, y: c.y, tile });
      }
    }
    const alive = new Set(this.enemies.map((e) => e.id));
    r.ids = r.ids.filter((id) => alive.has(id));
    if (r.next >= r.plan.length && r.ids.length === 0) {
      // Paid on the plain wave size, so a swarm of weak gnats is not a payday and a siege is not a pay cut.
      const reward = raidReward(r.base);
      for (const k in reward) invAdd(this.stash, k as ItemId, reward[k as ItemId] ?? 0);
      this.save.stats.raids++;
      this.raid = null;
      reactNpcs(this.npcs, 'cheer');
      this.emit({ t: 'raidclear', n: r.total, reward, blueprint: blueprintDrop(this.save.stats.raids)?.name ?? null, chewed: r.chewed, secs: Math.round(r.t), turrets: r.turretKills, spikes: r.spikeKills });
    }
  }

  /** A tile at (x, y) was removed: a loose block resting on it starts to wobble (falling.ts). */
  private loosen(x: number, y: number): void {
    if (disturb(this.world, x, y, this.fallWarns)) {
      const w = this.fallWarns[this.fallWarns.length - 1];
      this.emit({ t: 'fallwarn', x: w.x, y: w.y, tile: this.world.get(w.x, w.y) });
    }
  }

  /** Deep roofs shake loose: a dust telegraph, then the block drops as a falling body (collapse.ts). */
  private stepCollapses(dt: number): void {
    if (this.isAtBase()) {
      this.collapseWarns.length = 0;
      return;
    }
    this.collapseCd -= dt;
    if (this.collapseCd <= 0) {
      this.collapseCd = COLLAPSE.period * (0.7 + this.rng() * 0.6);
      const c = isCollapseDepth(this.depth) && this.collapseWarns.length < 3 ? pickCollapse(this.world, this.rng, this.body.x, this.body.y) : null;
      if (c) this.collapseWarns.push({ x: c.x, y: c.y, t: COLLAPSE.warn });
    }
    // Dust every ~0.17 s while the roof block trembles.
    for (const w of this.collapseWarns) if (Math.floor((w.t + dt) * 6) !== Math.floor(w.t * 6)) this.emit({ t: 'fallwarn', x: w.x, y: w.y, tile: this.world.get(w.x, w.y) });
    for (const d of stepCollapse(this.world, this.collapseWarns, dt)) {
      this.world.set(d.x, d.y, T.AIR);
      this.fallBodies.push({ x: d.x, y: d.y, vy: 0, tile: d.tile });
      this.emit({ t: 'fallwarn', x: d.x, y: d.y, tile: d.tile });
    }
  }

  /** Drop wobbling loose blocks and move falling ones; one landing on the player hurts a little and breaks. */
  private stepFalls(dt: number): void {
    this.stepCollapses(dt);
    if (this.fallWarns.length === 0 && this.fallBodies.length === 0) {
      stepPour(this.pour, 0, dt);
      return;
    }
    const b = this.body;
    const hits = (x: number, y: number): boolean => x + 1 > b.x - HALF_W && x < b.x + HALF_W && y + 1 > b.y - BODY_H && y < b.y;
    const r = stepFalling(this.world, this.fallWarns, this.fallBodies, dt, hits);
    for (const w of r.warned) this.emit({ t: 'fallwarn', x: w.x, y: w.y, tile: this.world.get(w.x, w.y) });
    if (stepPour(this.pour, r.started.length, dt)) this.emit({ t: 'pour', x: r.started[0].x + 0.5, y: r.started[0].y, tile: r.started[0].tile });
    for (const l of r.landed) this.emit({ t: 'falland', x: l.x, y: l.y, tile: l.tile });
    for (const k of r.broke) {
      if (k.player && this.iframes === 0 && !this.isAtBase()) {
        this.hurt(FALL.dmg);
        this.iframes = IFRAMES;
      }
      const drop = TILES[k.tile]?.drop;
      if (drop) addDrop(this.drops, makeDrop(drop, 1, k.x + 0.5, k.y + 0.5, 0, -3));
      this.emit({ t: 'fallbreak', x: k.x, y: k.y, tile: k.tile, player: k.player });
    }
  }

  /** Warden trophies earned (the pad shelf). */
  get wardens(): readonly WardenForm[] {
    return this.save.wardens;
  }

  /** First Warden of a shape beaten: its trophy goes on the pad for good (cosmetic only). */
  private awardTrophy(e: Enemy): void {
    const form = e.form ?? 'ring';
    if (this.save.wardens.includes(form)) return;
    this.save.wardens = sanitizeWardens([...this.save.wardens, form]);
    this.emit({ t: 'trophy', form, n: this.save.wardens.length });
  }

  /** A Warden's move lands: hurts a player inside its shape with a clear line (wardenmove.ts). */
  resolvePulse(e: Enemy): void {
    e.pulsed = false;
    const b = this.body;
    const form = e.form ?? 'ring';
    const def = WARDEN_FORMS[form];
    const h = ENEMIES[e.kind].h;
    const from = e.y - (form === 'wave' ? WAVE_EYE : h / 2);
    const to = b.y - (form === 'wave' ? WAVE_EYE : BODY_H / 2);
    const inReach = wardenReaches(form, e.x, e.y, h, b.x, b.y) && clearSight(this.world, e.x, from, b.x, to);
    const hit = this.enemyStrike(e, inReach, def.dmg, 7, -6);
    if (hit && form === 'chill') this.battery = Math.max(0, this.battery - WARDEN_PULSE.drain);
    if (form === 'spore') {
      // The haze stays where it was breathed; one sting, whether now or on walking in.
      e.hazeT = 0;
      e.hazeX = e.x;
      e.hazeY = e.y - h / 2;
      e.hazeSpent = hit;
    }
    this.emit({ t: 'enemyslam', x: e.x, y: e.y, radius: def.reach, hit });
  }

  /** The Spore Warden's lingering haze: stings once if you walk into it. */
  private stepHaze(e: Enemy, dt: number): void {
    if (e.hazeT === undefined) return;
    e.hazeT += dt;
    if (e.hazeT >= SPORE_LINGER) {
      e.hazeT = undefined;
      return;
    }
    if (e.hazeSpent) return;
    const b = this.body;
    const x = e.hazeX ?? e.x;
    const y = e.hazeY ?? e.y;
    const inside = Math.hypot(b.x - x, b.y - BODY_H / 2 - y) <= WARDEN_FORMS.spore.reach && clearSight(this.world, x, y, b.x, b.y - BODY_H / 2);
    if (this.enemyStrike(e, inside, WARDEN_FORMS.spore.dmg, 5, -4)) e.hazeSpent = true;
  }

  /** A telegraphed slam lands: hurts a grounded player in reach (a jump dodges it); a teacher's first one only shoves. */
  private resolveSlam(e: Enemy, atBase: boolean): void {
    e.slammed = false;
    const s = ENEMIES[e.kind].slam;
    if (!s) return;
    const b = this.body;
    const inReach = !atBase && b.onGround && Math.abs(b.x - e.x) <= s.radius && Math.abs(b.y - e.y) < 1.2;
    let hit = false;
    if (inReach && this.iframes === 0) {
      if (e.teach) this.teachTouch(e);
      else {
        this.hurt(s.dmg);
        this.iframes = IFRAMES;
        b.vx = (b.x >= e.x ? 1 : -1) * 7;
        b.vy = Math.min(b.vy, -7);
        hit = true;
      }
    }
    this.emit({ t: 'enemyslam', x: e.x, y: e.y, radius: s.radius, hit });
  }

  /** A sentry's locked beam fires along the line it showed; a block or a step aside beats it. */
  private resolveBeam(e: Enemy, atBase: boolean): void {
    e.fired = false;
    const d = ENEMIES[e.kind].beam;
    if (!d) return;
    const b = this.body;
    const l = beamLine(this.world, e);
    const inLine = !atBase && segmentHitsBox(l.x0, l.y0, l.x1, l.y1, b.x, b.y, HALF_W, BODY_H);
    const hit = this.enemyStrike(e, inLine, d.dmg, 5, -4);
    this.emit({ t: 'beamfire', x: l.x0, y: l.y0, tx: l.x1, ty: l.y1, hit });
  }

  /** A tick's fuse ran out: it hurts the player in reach (blocks nothing, breaks nothing). */
  private resolveFuse(e: Enemy, atBase: boolean): void {
    const d = ENEMIES[e.kind].fuse;
    if (!d) return;
    const b = this.body;
    const inReach = !atBase && Math.hypot(b.x - e.x, b.y - e.y) <= d.radius && clearSight(this.world, e.x, e.y - 0.3, b.x, b.y - 0.9);
    const hit = this.enemyStrike(e, inReach, d.dmg, 9, -8);
    this.emit({ t: 'tickburst', x: e.x, y: e.y - 0.3, radius: d.radius, hit });
  }

  /** A lobbed glob burst: it hurts a player inside the splash who is not behind something solid. */
  private resolveSplat(e: Enemy, at: { x: number; y: number }, atBase: boolean): void {
    e.splat = undefined;
    const b = this.body;
    // Distance to the nearest part of the body, so the drawn ring is the real reach.
    const nx = Math.max(b.x - HALF_W, Math.min(at.x, b.x + HALF_W));
    const ny = Math.max(b.y - BODY_H, Math.min(at.y, b.y));
    const reaches = !atBase && Math.hypot(at.x - nx, at.y - ny) <= LOB.radius && clearSight(this.world, at.x, at.y - 0.2, b.x, b.y - BODY_H / 2);
    const hit = this.enemyStrike(e, reaches, LOB.dmg, 6, -5);
    this.emit({ t: 'lobsplat', x: at.x, y: at.y, radius: LOB.radius, hit });
  }

  /** Apply a telegraphed enemy attack; a teacher's first one only shoves. Returns true when it hurt. */
  private enemyStrike(e: Enemy, reaches: boolean, dmg: number, push: number, lift: number): boolean {
    if (!reaches || this.iframes !== 0) return false;
    if (e.teach) {
      this.teachTouch(e);
      return false;
    }
    const b = this.body;
    this.hurt(dmg);
    this.iframes = IFRAMES;
    b.vx = (b.x >= e.x ? 1 : -1) * push;
    b.vy = Math.min(b.vy, lift);
    return true;
  }

  /** First sight of an unmet kind: remember it and name its pattern once (teach.ts). */
  private meetEnemies(): void {
    this.spotElites();
    this.spotSquad();
    // A disguised mimic is not "seen" yet: naming it would give it away.
    const e = firstMeet(this.save.met, this.enemies.filter((o) => !mimicHidden(o)), this.body.x, this.body.y);
    if (!e) return;
    this.save.met.push(e.kind);
    this.emit({ t: 'teach', kind: e.kind, x: e.x, y: e.y - ENEMIES[e.kind].h });
  }

  /** Name an elite and its odds the first time it comes into view. */
  private spotElites(): void {
    for (const e of this.enemies) {
      if (!e.elite || e.eliteSeen || Math.hypot(e.x - this.body.x, e.y - this.body.y) > TEACH_RANGE) continue;
      e.eliteSeen = true;
      this.emit({ t: 'elitespot', kind: e.kind, mod: e.elite, form: e.form, x: e.x, y: e.y - ENEMIES[e.kind].h });
    }
  }

  /** Name a hunting pair the first time either partner comes into view. */
  private spotSquad(): void {
    for (const e of this.enemies) {
      if (e.squad === undefined || e.squadSeen || Math.hypot(e.x - this.body.x, e.y - this.body.y) > TEACH_RANGE) continue;
      const mate = squadMate(e, this.enemies);
      if (!mate) continue;
      const def = SQUADS.find((d) => d.kinds.includes(e.kind) && d.kinds.includes(mate.kind));
      e.squadSeen = mate.squadSeen = true;
      if (def) this.emit({ t: 'squadspot', kinds: def.kinds, tip: def.tip, x: e.x, y: e.y - ENEMIES[e.kind].h });
    }
  }

  /** A teacher touched the player: no damage, a soft shove, and every teacher of that kind is done teaching. */
  private teachTouch(e: Enemy): void {
    const b = this.body;
    this.iframes = IFRAMES;
    b.vx = (b.x >= e.x ? 1 : -1) * TEACH_SHOVE;
    b.vy = Math.min(b.vy, -4);
    if (!this.save.met.includes(e.kind)) {
      // Touched before it was seen (it dropped in from off screen): name the pattern now.
      this.save.met.push(e.kind);
      this.emit({ t: 'teach', kind: e.kind, x: e.x, y: e.y - ENEMIES[e.kind].h });
    }
    for (const o of this.enemies) if (o.kind === e.kind) o.teach = false;
    this.emit({ t: 'teachtouch', kind: e.kind, x: e.x, y: e.y - ENEMIES[e.kind].h });
  }

  /** Enemy kinds this save has met (each one taught its pattern once). */
  get metKinds(): readonly EnemyKind[] {
    return this.save.met;
  }

  /** Use a hut kit with its floor row at (tx, ty): stamps the furnished hut, or does nothing when it does not fit. */
  placeHut(tx: number, ty: number): boolean {
    const plan = invCount(this.carried, 'hut_kit') > 0 ? planHut(this.world, tx, ty) : null;
    if (!plan || plan.tiles.some((t) => this.overlapsPlayer(t.x, t.y) && TILES[t.tile].solid)) return false;
    const homeBefore = this.validRooms();
    stampHut(this.world, plan);
    invAdd(this.carried, 'hut_kit', -1);
    if (this.validRooms() > homeBefore) this.emit({ t: 'roomready', x: tx, y: ty });
    this.emit({ t: 'place', x: tx, y: ty });
    return true;
  }

  /** Drill heat 0..1 (drillheat.ts): not saved. */
  heat = 0;
  private wildCd = 5;
  /** Seconds until another hunting pair may form (squad.ts): not saved. */
  private squadRest = 0;


  /** Daytime surface wildlife: up to 3 critters (a hare by default, a hog, goat or skink in their own biome) graze on open ground away from the pad. Never hurts, drops meat. */
  trySpawnWild(): Enemy | null {
    const dark = isNight(this.time) || this.weather === 'eclipse';
    if (this.depth >= 8 || dark || this.raid || this.boss) return null;
    if (this.enemies.filter((o) => ENEMIES[o.kind].passive).length >= 3) return null;
    for (let i = 0; i < 10; i++) {
      const side = this.rng() < 0.5 ? -1 : 1;
      const x = Math.floor(this.body.x + side * (10 + this.rng() * 10));
      if (x < 2 || x >= this.world.w - 2 || Math.abs(x - this.world.padX) <= NIGHT_SAFE) continue;
      let y = Math.floor(this.body.y) - 8;
      while (y < this.world.h - 2 && !this.world.isSolid(x, y)) y++;
      const e = makeEnemy(this.nextEnemyId, WILD_BY_BIOME[this.world.biome[x]] ?? 'hare', x + 0.5, y, this.rng() * 6.28);
      if (y <= this.world.padY - 12 || y > this.world.padY + 6 || enemyBoxHits(this.world, e)) continue;
      this.nextEnemyId++;
      this.enemies.push(e);
      return e;
    }
    return null;
  }

  /** Spawn an enemy in open cave space near, but never on, the player and never inside walls. */
  trySpawn(): Enemy | null {
    if (this.enemies.filter((o) => !ENEMIES[o.kind].passive).length >= MAX_ENEMIES) return null;
    // At night, drone wisps also hunt on the surface (never near the pad).
    const dark = isNight(this.time) || this.weather === 'eclipse';
    const nightSurface = this.depth < 8 && dark && Math.abs(this.body.x - this.world.padX) > NIGHT_SAFE;
    if (this.depth < 8 && !nightSurface) return null;
    const col = Math.min(this.world.w - 1, Math.max(0, Math.floor(this.body.x)));
    const garden = !nightSurface && gardenCaps(this.world, this.body.x, this.body.y, CAPLING.reach).length > 0;
    const sea = !nightSurface && sandNear(this.world, this.body.x, this.body.y);
    const pool = !nightSurface && waterNear(this.world, this.body.x, this.body.y);
    const blight = !nightSurface && huskSpots(this.world, this.body.x, this.body.y).length > 0;
    const hold = !nightSurface && drifterSpot(this.world, this.body.x, this.body.y, () => 0) !== null;
    const kinds = spawnableKinds(this.depth, this.world.biome[col], nightSurface, garden, sea, pool, blight, hold);
    if (kinds.length === 0) return null;
    // A sea has its own hunter: while none is about, it gets the first claim on a spawn.
    const hunt = kinds.includes('sandworm') && !this.enemies.some((o) => o.kind === 'sandworm') && this.rng() < WORM.spawnShare;
    // So does a flooded hall.
    const lurk = !hunt && kinds.includes('eel') && !this.enemies.some((o) => o.kind === 'eel') && this.rng() < EEL.spawnShare;
    // And a living bloom pocket.
    const rot = !hunt && !lurk && kinds.includes('husk') && !this.enemies.some((o) => o.kind === 'husk') && this.rng() < HUSK.spawnShare;
    // And a wreck that still floats.
    const adrift = !hunt && !lurk && !rot && kinds.includes('drifter') && !this.enemies.some((o) => o.kind === 'drifter') && this.rng() < DRIFTER.spawnShare;
    const kind = hunt ? 'sandworm' : lurk ? 'eel' : rot ? 'husk' : adrift ? 'drifter' : kinds[Math.floor(this.rng() * kinds.length)];
    const rare = ENEMIES[kind].rare;
    if (rare !== undefined && (this.enemies.some((o) => o.kind === kind) || this.rng() >= rare)) return null;
    const b = this.body;
    for (let i = 0; i < 12; i++) {
      const side = this.rng() < 0.5 ? -1 : 1;
      const x = b.x + side * (9 + this.rng() * 8);
      const y = b.y + (this.rng() - 0.5) * 10;
      const e = makeEnemy(this.nextEnemyId, kind, Math.floor(x) + 0.5, Math.floor(y) + 1, this.rng() * 6.28);
      if (ENEMIES[kind].garden) {
        // Garden natives appear on a spore cap, never in bare rock halls.
        const cap = caplingSpot(this.world, b.x, b.y, this.rng());
        if (cap === null) return null;
        e.x = cap.x + 0.5;
        e.y = cap.y - 0.001;
      }
      if (ENEMIES[kind].sand) {
        // A sandworm starts under the sand of the sea around you.
        const spot = wormSpot(this.world, b.x, b.y, () => this.rng());
        if (spot === null) return null;
        e.x = spot.x + 0.5;
        e.y = spot.y + 0.5 + ENEMIES[kind].h / 2;
        e.buried = true;
      }
      if (ENEMIES[kind].blight) {
        // A husk rises off the growth itself.
        const spots = huskSpots(this.world, b.x, b.y);
        if (spots.length === 0) return null;
        const spot = spots[Math.floor(this.rng() * spots.length)];
        e.x = spot.x + 0.5;
        e.y = spot.y + 1 - 0.001;
      }
      if (ENEMIES[kind].zerog) {
        const spot = drifterSpot(this.world, b.x, b.y, () => this.rng());
        if (spot === null) return null;
        e.x = spot.x + 0.5;
        e.y = spot.y + 0.5 + ENEMIES[kind].h / 2;
      }
      if (ENEMIES[kind].water) {
        const spot = eelSpot(this.world, b.x, b.y, () => this.rng());
        if (spot === null) return null;
        e.x = spot.x + 0.5;
        e.y = spot.y + 0.5 + ENEMIES[kind].h / 2;
      }
      if (ENEMIES[kind].ambush) {
        // Roof dwellers move up from the picked spot to the ceiling, or this spot will not do.
        const perch = ceilingPerch(this.world, Math.floor(e.x), Math.floor(y));
        if (perch === null) continue;
        e.y = perch + ENEMIES[kind].h;
        e.hang = true;
      }
      // A buried worm has no floor or head room to check: its sand tile was checked, only depth matters.
      // A sluice eel swims: its water cell was checked the same way.
      // A drifter hangs in a lit hold: its cell was checked by drifterSpot.
      if (e.buried || ENEMIES[kind].water || ENEMIES[kind].zerog ? e.y < this.world.padY + 6 : !this.spawnFits(e, nightSurface)) continue;
      // Deeper layers breed tougher enemies.
      e.hp *= LAYERS[layerAt(e.y - this.world.padY)].enemyHp * weatherEnemy(this.weather).hp;
      // The first wild one of a kind this save never met teaches its pattern before it can hurt.
      if (shouldTeach(this.save.met, kind) && !this.enemies.some((o) => o.kind === kind && o.teach)) e.teach = true;
      e.maxHp = e.hp;
      // Elites (elite.ts): only a twist on a pattern already learned, and only one at a time.
      if (eliteEligible(kind, this.save.met) && !this.enemies.some((o) => o.elite)) {
        const mod = rollElite(this.rng()) ?? rollWarden(this.rng());
        if (mod) makeElite(e, mod);
        if (mod === 'warden') e.form = wardenForm(this.world.biome[Math.floor(e.x)]);
      }
      if (ENEMIES[kind].mimic) {
        e.disguised = true;
        // It breathes from the moment it settles, at its own point in the cycle.
        e.phase = this.rng() * MIMIC.breathe;
      }
      this.nextEnemyId++;
      this.enemies.push(e);
      if (!nightSurface && !e.elite) this.formSquad(e, kinds);
      return e;
    }
    return null;
  }

  /** Maybe give a fresh spawn its partner (squad.ts): only both-met kinds, one pair alive, with a rest between. */
  private formSquad(lead: Enemy, allowed: readonly EnemyKind[]): void {
    if (this.squadRest > 0 || this.enemies.some((o) => o.squad !== undefined)) return;
    if (this.enemies.filter((o) => !ENEMIES[o.kind].passive).length >= MAX_ENEMIES) return;
    const pairs = squadsFor(lead.kind, allowed, this.save.met);
    if (pairs.length === 0 || this.rng() >= SQUAD.chance) return;
    const { partner } = pairs[Math.floor(this.rng() * pairs.length)];
    for (const dx of SQUAD.dx) {
      for (const dy of SQUAD.dy) {
        const e = makeEnemy(this.nextEnemyId, partner, Math.floor(lead.x + dx) + 0.5, Math.floor(lead.y) + dy, this.rng() * 6.28);
        if (!this.spawnFits(e, false) || Math.abs(e.x - this.body.x) < SQUAD_MIN_GAP) continue;
        e.hp *= LAYERS[layerAt(e.y - this.world.padY)].enemyHp * weatherEnemy(this.weather).hp;
        e.maxHp = e.hp;
        e.squad = lead.id;
        lead.squad = lead.id;
        this.nextEnemyId++;
        this.enemies.push(e);
        this.squadRest = SQUAD.rest;
        return;
      }
    }
  }

  /** Would a wild creature be allowed to appear exactly here? */
  private spawnFits(e: Enemy, nightSurface: boolean): boolean {
    if ((!nightSurface && e.y < this.world.padY + 6) || e.y < 2 || e.y >= this.world.h - 1 || e.x < 2 || e.x >= this.world.w - 2) return false;
    if (nightSurface && Math.abs(e.x - this.world.padX) <= NIGHT_SAFE) return false;
    if (enemyBoxHits(this.world, e)) return false;
    if (this.world.lightAt(e.x, e.y - 0.5) > SPAWN_LIGHT_MAX) return false;
    // Player-built back walls make a room safe: nothing spawns in front of them.
    if (isBuiltWall(this.world.wall(Math.floor(e.x), Math.floor(e.y - 0.05)))) return false;
    return !!ENEMIES[e.kind].flying || !!e.hang || this.world.isSolid(Math.floor(e.x), Math.floor(e.y + 0.05));
  }

  /** Contents of the chest at (tx, ty): world chests roll seeded loot the first time they are opened. */
  chestContents(tx: number, ty: number): Inventory {
    const i = ty * this.world.w + tx;
    let inv = this.world.chests.get(i);
    if (!inv) {
      inv = chestLoot(this.world.seed, tx, ty, ty - this.world.padY);
      this.world.chests.set(i, inv);
      this.findAccessory(tx, ty);
    }
    return inv;
  }

  /** First look into a world chest: maybe an accessory (owned forever, worn at once if a socket is free). */
  private findAccessory(tx: number, ty: number): void {
    const id = chestAccessory(this.world.seed, tx, ty, ty - this.world.padY, this.save.gear.owned);
    if (id) {
      this.grantAccessory(id, tx, ty, false);
      return;
    }
    const w = chestWeapon(this.world.seed, tx, ty, ty - this.world.padY, this.save.gear.owned);
    if (w) this.grantWeapon(w.id, w.prefix, tx, ty, false);
  }

  /** A rolled weapon found (chest find or a boss trophy honed on a refight): owned, prefix set, not auto-equipped. */
  private grantWeapon(id: GearId, prefix: PrefixId, x: number, y: number, boss: boolean): void {
    if (!this.ownsGear(id)) this.save.gear.owned.push(id);
    this.save.gear.prefix[id] = prefix;
    this.gearCache = null;
    this.emit({ t: 'weaponfound', id, prefix, x, y, boss });
  }

  /** An accessory found (chest or boss drop): owned forever, worn at once if a socket is free. */
  private grantAccessory(id: GearId, x: number, y: number, boss: boolean): void {
    if (this.ownsGear(id)) return;
    this.save.gear.owned.push(id);
    const worn = this.save.gear.acc.length < ACC_SLOTS;
    if (worn) {
      this.save.gear.acc = [...this.save.gear.acc, id];
      this.gearCache = null;
    }
    this.emit(boss ? { t: 'gearfound', id, x, y, worn, boss } : { t: 'gearfound', id, x, y, worn });
  }

  openChestAt(tx: number, ty: number): boolean {
    if (this.world.get(tx, ty) !== T.CHEST) return false;
    this.chestContents(tx, ty);
    this.chestOpen = { x: tx, y: ty };
    this.emit({ t: 'chest', x: tx, y: ty, items: invTotal(this.chestContents(tx, ty)), ...(inHall(this.world, tx, ty) ? { hall: true } : {}), ...(inVault(this.world, tx, ty) ? { vault: true } : {}) });
    return true;
  }

  /** E: ride a zipline, else open the nearest chest within reach. */
  interact(down = false): boolean {
    if (this.zip) {
      this.zip = null;
      return true;
    }
    if (!this.chestOpen && !this.garageOpen && this.startZip(down)) return true;
    const b = this.body;
    let best: { x: number; y: number; d: number } | null = null;
    for (let y = Math.floor(b.y - 5); y <= Math.floor(b.y + 3); y++) {
      for (let x = Math.floor(b.x - 5); x <= Math.floor(b.x + 5); x++) {
        if (this.world.get(x, y) !== T.CHEST || !this.reachable(x, y)) continue;
        const d = Math.hypot(x + 0.5 - b.x, y + 0.5 - (b.y - 0.9));
        if (!best || d < best.d) best = { x, y, d };
      }
    }
    if (this.chestOpen) {
      this.chestOpen = null;
      return true;
    }
    if (this.garageOpen) {
      this.garageOpen = null;
      return true;
    }
    // "Opening" a mimic springs it, with the whole harmless reveal to back away in.
    const fake = this.enemies.find((e) => mimicHidden(e) && Math.hypot(e.x - b.x, e.y - 0.4 - (b.y - 0.9)) <= MIMIC.poke);
    if (fake && (!best || Math.hypot(fake.x - b.x, fake.y - 0.4 - (b.y - 0.9)) < best.d)) {
      openMimic(fake);
      return true;
    }
    const gar = this.garageNear();
    if (gar && (!best || Math.hypot(gar.x + 0.5 - b.x, gar.y + 0.5 - (b.y - 0.9)) < best.d)) {
      this.garageOpen = gar;
      this.emit({ t: 'garage' });
      return true;
    }
    const npc = this.npcNear();
    if (npc) {
      this.emit({ t: 'npctalk', kind: npc.kind });
      return true;
    }
    const bay = this.bayNear();
    if (bay && (!best || Math.hypot(bay.x + 0.5 - b.x, bay.y + 0.5 - (b.y - 0.9)) < best.d)) {
      this.setDroneRole(bay.key);
      return true;
    }
    // The merchant hovers over the pad, so a drone bay or chest right beside you comes first.
    if (this.merchantNear() && !best) {
      this.emit({ t: 'npctalk', kind: 'merchant' });
      return true;
    }
    return best ? this.openChestAt(best.x, best.y) : false;
  }

  /** Move items from the open (or given) chest into the pack: one item id, or everything. Returns the count. */
  takeFromChest(id: ItemId | 'all', at = this.chestOpen): number {
    if (!at) return 0;
    const inv = this.chestContents(at.x, at.y);
    let got = 0;
    for (const k of (id === 'all' ? Object.keys(inv) : [id]) as ItemId[]) {
      const n = Math.min(inv[k] ?? 0, Math.max(0, this.derived.packCap - invTotal(this.carried)));
      if (n <= 0) continue;
      invAdd(this.carried, k, n);
      invAdd(inv, k, -n);
      if ((inv[k] ?? 0) <= 0) delete inv[k];
      got += n;
      this.emit({ t: 'pickup', item: k, x: at.x, y: at.y });
    }
    if (got === 0 && invTotal(inv) > 0) this.emit({ t: 'full' });
    this.world.markChest(at.x, at.y);
    return got;
  }

  /** Store a stack from the pack in the open chest. */
  putInChest(id: ItemId, n = Infinity): number {
    const at = this.chestOpen;
    if (!at) return 0;
    const k = Math.min(n, invCount(this.carried, id));
    if (k <= 0) return 0;
    invAdd(this.carried, id, -k);
    invAdd(this.chestContents(at.x, at.y), id, k);
    this.world.markChest(at.x, at.y);
    return k;
  }

  /** Remove the open chest: its contents spill on the ground and the chest goes into the pack. */
  breakChest(): boolean {
    const at = this.chestOpen;
    if (!at) return false;
    const inv = this.chestContents(at.x, at.y);
    for (const k of Object.keys(inv) as ItemId[]) if ((inv[k] ?? 0) > 0) addDrop(this.drops, makeDrop(k, inv[k] ?? 0, at.x + 0.5, at.y + 0.5));
    this.world.chests.delete(at.y * this.world.w + at.x);
    this.world.set(at.x, at.y, T.AIR);
    this.world.markChest(at.x, at.y);
    addDrop(this.drops, makeDrop('chest', 1, at.x + 0.5, at.y + 0.5));
    this.chestOpen = null;
    return true;
  }

  /** Compatibility: take everything a chest holds (as much as fits). */
  openChest(tx: number, ty: number, _cap?: number): number {
    return this.takeFromChest('all', { x: tx, y: ty });
  }

  /** Rod press: cast at water, land a biting fish, or reel the line in. */
  pressRod(aim: Controls['aim']): void {
    const f = this.fishing;
    if (f) {
      if (f.bite > 0) {
        const got = catchFor(this.world.seed, f.cast, this.depth, isNight(this.time), f.ice === true, f.bait === true);
        const room = Math.max(0, this.derived.packCap - invTotal(this.carried));
        const n = Math.min(room, got.n);
        if (n > 0) invAdd(this.carried, got.item, n);
        if (got.n > n) addDrop(this.drops, makeDrop(got.item, got.n - n, this.body.x, this.body.y - 1));
        this.emit({ t: 'catch', item: got.item, n: got.n });
        this.emit({ t: 'pickup', item: got.item, x: f.x, y: f.y });
      } else this.emit({ t: 'reel' });
      this.fishing = null;
      return;
    }
    if (!aim) return;
    const at = castTarget(this.world, this.body.x, this.body.y, aim.tx, aim.ty);
    if (!at) return;
    const cast = this.casts++;
    // A bait in the pack is used up on the cast: quicker bite, better catch.
    const bait = invCount(this.carried, 'bait') > 0;
    if (bait) invAdd(this.carried, 'bait', -1);
    this.fishing = { x: at.x, y: at.y, t: 0, biteAt: biteDelay(this.world.seed, cast) * (bait ? BAIT_BITE_MUL : 1), bite: 0, cast, ...(at.ice ? { ice: true } : {}), ...(bait ? { bait: true } : {}) };
    this.emit({ t: 'cast', x: at.x, y: at.y });
  }

  private stepFishing(dt: number): void {
    const f = this.fishing;
    if (!f) return;
    // Walking away, switching tools or the water vanishing breaks the line.
    if (this.tool !== 'rod' || this.world.get(f.x, f.y) !== T.WATER || Math.hypot(f.x + 0.5 - this.body.x, f.y - this.body.y) > CAST_RANGE + 3) {
      this.fishing = null;
      return;
    }
    f.t += dt;
    if (f.bite > 0) {
      f.bite -= dt;
      if (f.bite <= 0) {
        // It got away: wait for the next bite.
        f.bite = 0;
        f.biteAt = f.t + biteDelay(this.world.seed, f.cast + 1000) * (f.bait ? BAIT_BITE_MUL : 1);
      }
    } else if (f.t >= f.biteAt) {
      f.bite = BITE_WINDOW;
      this.emit({ t: 'bite' });
    }
  }

  /** Use a beacon in the boss's own biome, away from the pad: the boss lands nearby and the arena locks. */
  summonBoss(id: BossId): boolean {
    const d = BOSSES[id];
    const col = Math.min(this.world.w - 1, Math.max(0, Math.floor(this.body.x)));
    const beacon = d.beacon;
    if (this.boss) return this.noSummon('A boss is already here');
    if (invCount(this.carried, beacon) <= 0) return this.noSummon('You need the beacon');
    if (Math.abs(this.body.x - this.world.padX) < 40) return this.noSummon('Too close to the pad');
    if (d.layer !== undefined) {
      if (layerAt(this.depth) < d.layer) return this.noSummon(`Use it in the ${LAYERS[d.layer].name}`);
    } else if (this.world.biome[col] !== d.biome) return this.noSummon(`Use it in the ${BIOMES[d.biome as BiomeId].name}`);
    invAdd(this.carried, beacon, -1);
    const x = this.body.x + this.facing * 10;
    this.boss = makeBoss(id, x, Math.max(3, this.body.y - 8));
    this.boss.ax0 = Math.min(this.body.x, x) - ARENA_HALF;
    this.boss.ax1 = Math.max(this.body.x, x) + ARENA_HALF;
    this.emit({ t: 'bossspawn', id });
    return true;
  }

  private noSummon(reason: string): boolean {
    this.emit({ t: 'nosummon', reason });
    return false;
  }

  biomeBossesBeaten(): number {
    return BIOME_BOSSES.filter((id) => this.save.bosses.includes(id)).length;
  }

  /** Every boss beaten at least once (read-only; the story cards read it). */
  beatenBosses(): readonly string[] {
    return this.save.bosses;
  }

  /** Bosses that open the layer gates: the biome bosses plus the Circuit layer's Logic Warden. */
  gateBossesBeaten(): number {
    return GATE_BOSSES.filter((id) => this.save.bosses.includes(id)).length;
  }

  /** Depth layer the player is in (layers.ts). */
  get layer(): number {
    return layerAt(this.depth);
  }

  bossDefeated(id: BossId): boolean {
    return this.save.bosses.includes(id);
  }

  /** `fromX/fromY`: where the hit came from (player, shot, blast); defaults to the player. */
  damageBoss(dmg: number, fromX = this.body.x, fromY = this.body.y - BODY_H / 2): void {
    const bs = this.boss;
    if (!bs || bs.iframes > 0 || bs.hp <= 0) return;
    bs.hp -= dmg;
    bs.iframes = 0.12;
    this.hitStop = HITSTOP;
    const c = bossContact(bs, fromX, fromY);
    this.emit({ t: 'bosshit', id: bs.id, x: bs.x, y: bs.y - BOSSES[bs.id].h / 2, dmg, hx: c.x, hy: c.y, dir: Math.sign(fromX - bs.x) || 1 });
    if (bs.hp <= 0) this.defeatBoss();
  }

  private defeatBoss(): void {
    const bs = this.boss;
    if (!bs) return;
    const d = BOSSES[bs.id];
    const first = !this.save.bosses.includes(bs.id);
    for (const k of Object.keys(d.reward) as ItemId[]) addDrop(this.drops, makeDrop(k, d.reward[k] ?? 0, bs.x + (hash2(k.length, 1, bs.age) - 0.5) * 2, bs.y - 1, (hash2(k.length, 2, 3) - 0.5) * 6, -8));
    if (first) {
      this.save.bosses.push(bs.id);
      if (!this.ownsGear(d.gear)) this.save.gear.owned.push(d.gear);
    }
    this.emit({ t: 'bossdown', id: bs.id, first });
    const bonus = bossBonus(this.world.seed, d.trinket, Math.floor(bs.age * 60) + BOSS_IDS.indexOf(bs.id) * 7919, first, this.save.gear.owned);
    if (bonus) this.grantAccessory(bonus, Math.floor(bs.x), Math.floor(bs.y - 1), true);
    const salt = Math.floor(bs.age * 60) + BOSS_IDS.indexOf(bs.id) * 7919;
    const honed = this.ownsGear(d.gear) ? bossWeapon(this.world.seed, d.gear, salt, first, this.save.gear.prefix[d.gear]) : null;
    if (honed) this.grantWeapon(d.gear, honed, Math.floor(bs.x), Math.floor(bs.y - 1), true);
    const rec = this.worldRecord();
    if (rec && noteBoss(rec)) this.emit({ t: 'record', beat: 'boss', value: rec.boss, code: rec.code });
    if (openGates(this.world, this.gateBossesBeaten()) > 0) this.emit({ t: 'gateopen' });
    if (bs.id === FINAL_BOSS) this.emit({ t: 'victory', first });
    this.boss = null;
    this.bossBolts = [];
    this.bossWarn = null;
  }

  /** Boss AI, its attacks against the player, and leaving the arena (the boss withdraws). */
  private stepBossFight(dt: number): void {
    const bs = this.boss;
    const b = this.body;
    if (!bs) return;
    if (b.x < bs.ax0 - 20 || b.x > bs.ax1 + 20 || this.isAtBase()) {
      this.boss = null;
      this.bossBolts = [];
      this.bossWarn = null;
      this.emit({ t: 'bossgone' });
      return;
    }
    const d = BOSSES[bs.id];
    const wasLive = gridFiring(bs);
    const out = stepBoss(bs, this.world, dt, b.x, b.y, this.rng);
    // Logic Warden laser grid: beams stand across the arena for a moment; the lanes between are safe.
    if (!wasLive && gridFiring(bs)) this.emit({ t: 'gridfire', x: bs.x, y: bs.y - d.h / 2, n: gridColumns(bs).length });
    if (this.iframes === 0 && (gridHits(bs, b.x, HALF_W) || (gridFiring(bs) && gridBarHits(bs, gridFloorY((x, y) => this.world.isSolid(x, y), bs), b.y, b.x)))) {
      this.hurt(GRID_DMG);
      this.iframes = 0.6;
      b.vy = Math.min(b.vy, -6);
      this.emit({ t: 'gridhit', x: b.x, y: b.y });
    }
    if (out.warn) {
      this.bossWarn = { kind: out.warn, t: ATTACK_TIME[out.warn].warn };
      this.emit({ t: 'bosswarn', kind: out.warn });
    }
    if (this.bossWarn) {
      this.bossWarn.t -= dt;
      if (this.bossWarn.t <= 0) this.bossWarn = null;
    }
    this.bossBolts.push(...out.bolts);
    for (const x of out.rain) this.fallers.push({ kind: 'debris', x, y: b.y - 12, vy: 0, warn: 0.7 });
    for (let i = 0; i < out.minions && this.enemies.length < MAX_ENEMIES + 3; i++) this.enemies.push(makeEnemy(this.nextEnemyId++, d.minion, bs.x + (i - 1) * 2, bs.y - 1));
    if (out.slam) {
      this.emit({ t: 'bossslam', x: bs.x, y: bs.y, halfW: d.halfW, accent: d.accent });
      if (b.onGround && Math.abs(b.x - bs.x) < SLAM_RADIUS && this.iframes === 0) {
        this.hurt(SLAM_DMG);
        this.iframes = 0.6;
        b.vy = -10;
        b.vx = Math.sign(b.x - bs.x) * 12;
      }
    }
    // Phase-2 floor zaps: a telegraphed wave rolls out along the floor; jump over the crest.
    const wave = bs.zap;
    const r0 = wave ? zapRadius(wave) : -1;
    if (stepZap(bs, dt, (x, y) => this.world.isSolid(x, y)) && bs.zap) this.emit({ t: 'zapwarn', x: bs.zap.x0, y: bs.zap.y0 });
    // The crest dies at each insulator pad it reaches: a small event for the tink and sparks.
    if (wave) for (const x of padsReached(safePads(bs), wave, r0, zapRadius(wave))) this.emit({ t: 'zappad', x, y: wave.y0 });
    if (this.iframes === 0 && zapHits(bs.zap, b.x, b.y, b.onGround, safePads(bs))) {
      this.hurt(ZAP_DMG);
      this.iframes = 0.5;
      b.vy = -7;
      this.emit({ t: 'zaphit', x: b.x, y: b.y });
    }
    if (this.iframes === 0 && bossHits(bs, b.x, b.y - BODY_H / 2, HALF_W, BODY_H / 2)) {
      this.hurt(d.contact);
      this.iframes = 0.8;
      b.vx = Math.sign(b.x - bs.x) * 14;
      b.vy = -8;
    }
    // Boss bolts.
    const keep: BossBolt[] = [];
    for (const s of this.bossBolts) {
      s.life -= dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      if (s.life <= 0 || this.world.isSolid(Math.floor(s.x), Math.floor(s.y))) continue;
      if (this.iframes === 0 && Math.abs(s.x - b.x) < HALF_W + 0.2 && s.y > b.y - BODY_H && s.y < b.y) {
        this.hurt(BOLT_DMG);
        this.iframes = 0.5;
        continue;
      }
      keep.push(s);
    }
    this.bossBolts = keep;
  }

  /** Detonator: light every placed charge within reach of the player for a small battery cost. Returns charges lit. */
  detonate(): number {
    const b = this.body;
    const n = igniteWithin(this.world, this.fuses, b.x, b.y - 1, CHARGE.detonateReach);
    if (n > 0 && !this.isAtBase()) this.battery = Math.max(0, this.battery - CHARGE.detonateCost);
    return n;
  }

  /** Eat food from the pack. */
  useItem(id: ItemId): boolean {
    const bossId = bossForBeacon(id);
    if (bossId) return this.summonBoss(bossId);
    const food = FOOD[id];
    if (!food || invCount(this.carried, id) <= 0) return false;
    invAdd(this.carried, id, -1);
    this.hp = Math.min(this.derived.maxHp, this.hp + food.hp);
    this.battery = Math.min(this.derived.maxBattery, this.battery + food.battery);
    const buff = MEAL_BUFF[id];
    if (buff) this.buffs[buff] = BUFF_TIME;
    this.emit({ t: 'eat', item: id });
    return true;
  }

  /** Quick heal (H / HUD button): eats the best healing item for the HP missing. 'full', 'none' or the item eaten. */
  quickHeal(): ItemId | 'full' | 'none' {
    const missing = this.derived.maxHp - this.hp;
    if (missing <= 0.5) return 'full';
    const id = bestHeal(this.carried, missing);
    if (!id || !this.useItem(id)) return 'none';
    return id;
  }

  /** Throw a stack from the pack in front of the player (it cannot be picked up for a moment). */
  dropItem(id: ItemId, n = Infinity): number {
    const k = Math.min(n, invCount(this.carried, id));
    if (k <= 0) return 0;
    invAdd(this.carried, id, -k);
    addDrop(this.drops, makeDrop(id, k, this.body.x + this.facing * 0.8, this.body.y - 1.2, this.facing * 5, -4, 1.5));
    return k;
  }

  /** Item into the pack (with a pickup toast), or onto the ground beside (x, y) when the pack is full. */
  private gain(item: ItemId, n: number, x: number, y: number, cap: number): void {
    const room = ITEMS[item].kit ? n : Math.min(n, Math.max(0, cap - invTotal(this.carried)));
    if (room > 0) {
      invAdd(this.carried, item, room);
      this.emit({ t: 'pickup', item, x, y });
    }
    if (n > room) addDrop(this.drops, makeDrop(item, n - room, x + 0.5, y + 0.5, 0, -2));
  }

  /** Cutting a crop: ripe ones give produce and seeds, unripe ones their seed back. */
  private harvest(tile: number, x: number, y: number, cap: number): void {
    const got = harvestYield(tile, x, y, this.world.seed, this.world.get(x, y + 1) === T.TILLED);
    for (const g of got) this.gain(g.item, g.n, x, y, cap);
    const c = cropAt(tile);
    if (c && c.stage >= 2) this.emit({ t: 'harvest', crop: c.crop, n: got[0]?.n ?? 0, x, y });
  }

  /** Cutting a trunk fells the whole connected tree: biomass for each trunk, a little for leaves. */
  fellTree(tx: number, ty: number, cap: number): number {
    const wl = this.world;
    const stack: [number, number][] = [[tx, ty - 1], [tx - 1, ty], [tx + 1, ty]];
    let trunks = 0;
    let leaves = 0;
    let guard = 0;
    while (stack.length > 0 && guard++ < 400) {
      const [x, y] = stack.pop() as [number, number];
      const t = wl.get(x, y);
      if (t !== T.TRUNK && t !== T.LEAVES) continue;
      // Only what stood above the cut falls.
      if (y > ty) continue;
      wl.set(x, y, T.AIR);
      if (t === T.TRUNK) trunks++;
      else leaves++;
      this.emit({ t: 'break', x, y, tile: t });
      stack.push([x + 1, y], [x - 1, y], [x, y - 1], [x, y + 1]);
    }
    const total = trunks + Math.ceil(leaves / 6);
    const n = Math.min(total, Math.max(0, cap - invTotal(this.carried)));
    if (n > 0) {
      invAdd(this.carried, 'biomass', n);
      this.emit({ t: 'pickup', item: 'biomass', x: tx, y: ty });
    }
    // What does not fit lands on the ground, plus seeds to plant new trees.
    if (total > n) addDrop(this.drops, makeDrop('biomass', total - n, tx + 0.5, ty));
    if (trunks > 0) addDrop(this.drops, makeDrop('seed', 1 + (hash2(tx, ty, this.world.seed) < 0.5 ? 1 : 0), tx + 0.5, ty - 1, 1.5, -5));
    this.emit({ t: 'fell', x: tx, y: ty, tiles: trunks + leaves });
    return n;
  }

  /** A back wall needs an open (non-solid) cell with no built wall, touching a block or another built wall. */
  canPlaceWall(x: number, y: number, style: number = W.PLATE): boolean {
    const wl = this.world;
    if (x < 0 || y < 0 || x >= wl.w || y >= wl.h) return false;
    if (wl.isSolid(x, y) || wl.wall(x, y) === style) return false;
    if (isBuiltWall(wl.wall(x, y))) return true; // repaint a built wall in another style
    if (wl.wall(x, y) !== W.NONE) return true; // lining an existing cave wall
    const nb: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    return this.hasSolidNeighbour(x, y) || nb.some(([dx, dy]) => isBuiltWall(wl.wall(x + dx, y + dy)));
  }

  /** A lift shaft can hang from the shaft above or stand on the one below. */
  private liftNeighbour(x: number, y: number): boolean {
    return this.world.get(x, y - 1) === T.LIFT || this.world.get(x, y + 1) === T.LIFT;
  }

  /** The player's torso or feet are in a lift shaft. */
  onLift(): boolean {
    const b = this.body;
    const x = Math.floor(b.x);
    return this.world.get(x, Math.floor(b.y - BODY_H / 2)) === T.LIFT || this.world.get(x, Math.floor(b.y - 0.1)) === T.LIFT;
  }

  private hasSolidNeighbour(x: number, y: number): boolean {
    return (
      this.world.isSolid(x + 1, y) || this.world.isSolid(x - 1, y) || this.world.isSolid(x, y + 1) || this.world.isSolid(x, y - 1)
    );
  }

  private overlapsPlayer(tx: number, ty: number): boolean {
    const b = this.body;
    return tx + 1 > b.x - HALF_W && tx < b.x + HALF_W && ty + 1 > b.y - BODY_H && ty < b.y;
  }

  toSave(now = 0): SaveData {
    return {
      ...this.save,
      away: { savedAt: now, time: this.time, charge: this.power.charge },
      base: captureBase(this.world),
      walls: captureWalls(this.world),
      stash: { ...this.stash },
      carried: { ...this.carried },
      upgrades: { ...this.upgrades },
      stats: { ...this.save.stats },
      settings: { ...this.save.settings },
      codex: [...this.save.codex],
      met: [...this.save.met],
      quests: { ...this.save.quests },
      pin: this.save.pin,
      gear: { owned: [...this.save.gear.owned], equip: { ...this.save.gear.equip }, acc: [...this.save.gear.acc], prefix: { ...this.save.gear.prefix }, reforges: this.save.gear.reforges },
      bosses: [...this.save.bosses],
      drones: { ...this.save.drones },
      research: [...this.save.research],
      buffs: { ...this.buffs },
      records: this.save.records.map((r) => ({ ...r })),
      world: captureDiff(this.world, this.fog),
      // While riding, the vehicle is saved parked where the player is.
      garage: {
        parts: { ...this.save.garage.parts },
        parked: this.riding && this.save.gear.equip.vehicle && isVehicle(this.save.gear.equip.vehicle) ? { id: this.save.gear.equip.vehicle, x: this.body.x, y: this.body.y } : this.save.garage.parked ? { ...this.save.garage.parked } : null,
      },
    };
  }

  /** Tutorial line for the first automation, shown at the base only. */
  hintAutomation(touch: boolean, useKey = 'E'): string | null {
    // Robots can live in rooms beyond the pad strip (upstairs, next door), so they talk anywhere in the base.
    const npc = this.npcNear();
    if (npc) {
      const info = NPC_INFO[npc.kind];
      const act = `${touch ? 'Tap' : useKey} to ${npc.kind === 'medic' ? 'get medkits' : npc.kind === 'gunsmith' ? 'fit weapon mods' : npc.kind === 'scientist' ? 'research perks' : 'trade'}`;
      if (npc.pose === 'sleep' && this.raid) return `${info.name} hides under the covers: "Tell me when it is over!"  ${act}`;
      if (isQuestNpc(npc.kind) && this.questReady(npc.kind)) {
        // The robot asks for its delivery, and still says what else it does.
        return `${info.name} the ${info.title}: "${activeQuest(this.save.quests, npc.kind)?.ask}"  ${act} (delivery ready in QUESTS)`;
      }
      const memory = isQuestNpc(npc.kind) ? questMemory(this.save.quests, npc.kind) : null;
      return `${info.name} the ${info.title}: "${npcLine(npc.kind, this.time, this.npcMood(npc.kind), memory)}"  ${act}`;
    }
    if (!this.isAtBase()) return null;
    const room = roomHint(this.roomHere());
    if (room) return room;
    const bay = this.bayNear();
    if (bay) {
      const r = this.droneRole(bay.key);
      return `Drone bay: ${ROLE_INFO[r].name} (${ROLE_INFO[r].desc}). ${touch ? 'Tap the bay' : `Press ${useKey}`} to change role, DRONES for rules`;
    }
    if (this.merchantNear()) {
      const info = NPC_INFO.merchant;
      return `${info.name} the ${info.title}: "${npcLine('merchant', this.time)}"  ${touch ? 'Tap' : useKey} for today's stock`;
    }
    return automationHint(this.machineCounts, this.stash, this.power.ratio, touch, this.upgrades.fab ?? 0);
  }

  private roomCache: { w: World; v: number; px: number; py: number; rooms: Room[] } | null = null;

  /** Enclosed rooms in the base strip (rooms.ts), recomputed only when the world changes. */
  get rooms(): Room[] {
    const w = this.world;
    const c = this.roomCache;
    if (c && c.w === w && c.v === w.roomVersion && c.px === w.padX && c.py === w.padY) return c.rooms;
    const rooms = findRooms(w);
    this.roomCache = { w, v: w.roomVersion, px: w.padX, py: w.padY, rooms };
    return rooms;
  }

  /** Valid robot homes in the base (counted only near the base, where rooms can exist). */
  validRooms(): number {
    if (Math.abs(this.body.x - this.world.padX) > 30) return 0;
    return this.rooms.filter((r) => r.valid).length;
  }

  /** The room the player is standing in, or null. */
  roomHere(): Room | null {
    const i = Math.floor(this.body.y - 0.5) * this.world.w + Math.floor(this.body.x);
    return this.rooms.find((r) => r.cells.includes(i)) ?? null;
  }

  /** Move robots in and out as rooms change, then let them pace. Only near the base, where rooms exist. */
  private stepNpcs(dt: number): void {
    const w = this.world;
    const b = this.body;
    if (Math.abs(b.x - w.padX) > 30) return;
    if (this.npcSync.v !== w.roomVersion) {
      const res = syncNpcs(w, this.rooms, this.npcs);
      this.npcs = res.npcs;
      // Robots already home when the game loads are not announced again.
      if (!this.npcSync.first) {
        for (const kind of res.arrived) this.emit({ t: 'npcarrive', kind });
        for (const kind of res.left) this.emit({ t: 'npcleave', kind });
      }
      this.npcSync = { v: w.roomVersion, first: false };
    }
    const here = this.merchantHere();
    if (this.merchantWas !== null && here !== this.merchantWas) this.emit({ t: 'merchant', here });
    this.merchantWas = here;
    const near = this.npcNear();
    const mood = { night: isNight(this.time), raid: this.raid !== null };
    for (const n of this.npcs) {
      const room = this.rooms.find((r) => r.y0 * w.w + r.x0 === n.home);
      const floor = room ? roomFloor(w, room) : null;
      if (room && floor) stepNpc(n, floor, dt, n === near ? b.x : null, npcSpots(w, room, floor), mood);
    }
  }

  /** The robot NPC within talking range of the player, or null. */
  npcNear(): Npc | null {
    const b = this.body;
    let best: Npc | null = null;
    let bd = Infinity;
    for (const n of this.npcs) {
      const d = Math.abs(n.x - b.x);
      if (d < 2.2 && Math.abs(n.y - b.y) < 2.5 && d < bd) {
        best = n;
        bd = d;
      }
    }
    return best;
  }

  /** The robot NPC drawn over tile (tx, ty) (1 wide, 2 tall), or null. */
  npcAtTile(tx: number, ty: number): Npc | null {
    return this.npcs.find((n) => Math.floor(n.x) === tx && ty >= Math.floor(n.y) - 2 && ty < Math.floor(n.y)) ?? null;
  }

  /** The workshop can stay open: on the pad, or talking to a robot in a room nearby. */
  canShop(): boolean {
    return this.isAtBase() || this.npcNear() !== null;
  }

  /** Is a robot of this kind living in the base (for the merchant: parked on the pad now)? */
  hasNpc(kind: NpcKind): boolean {
    if (kind === 'merchant') return this.merchantHere();
    return this.npcs.some((n) => n.kind === kind);
  }

  /** The merchant drone is parked on the pad: by day, and never during a raid. */
  merchantHere(): boolean {
    return merchantPresent(this.time) && this.raid === null;
  }

  /** Where the merchant drone hovers (tile coords of its centre): over the right end of the pad. */
  merchantPos(): { x: number; y: number } {
    return { x: this.world.padX + 4.5, y: this.world.padY - 2.2 };
  }

  /** The player stands next to the parked merchant drone. */
  merchantNear(): boolean {
    if (!this.merchantHere()) return false;
    const p = this.merchantPos();
    return Math.abs(p.x - this.body.x) < 2.4 && Math.abs(p.y - (this.body.y - 1)) < 2.6;
  }

  /** The parked merchant drone is drawn over tile (tx, ty) (about 2x2 tiles around its centre). */
  merchantAtTile(tx: number, ty: number): boolean {
    if (!this.merchantHere()) return false;
    const p = this.merchantPos();
    return Math.abs(tx + 0.5 - p.x) <= 1 && Math.abs(ty + 0.5 - p.y) <= 1.2;
  }

  /** Every posted rate: the robots' fixed ones, then the merchant's stock for today (or its next visit). */
  tradeList(): Trade[] {
    return [...TRADES, ...merchantStock(this.world.seed, merchantDay(this.time))];
  }

  /** Comfort (0..4) of the room a robot lives in, 0 when it is not home. */
  npcComfort(kind: NpcKind): number {
    const n = this.npcs.find((k) => k.kind === kind);
    if (!n) return 0;
    return this.rooms.find((r) => r.y0 * this.world.w + r.x0 === n.home)?.comfort ?? 0;
  }

  /** Other robots living in the base besides `kind` (the visiting merchant does not count). */
  npcNeighbours(kind: NpcKind): number {
    return this.npcs.filter((n) => n.kind !== kind && NPC_ORDER.includes(n.kind)).length;
  }

  /** How a robot feels about its home (comfort + neighbours); 'content' for the merchant or a robot not home. */
  /** A happy or delighted robot living in the base: it waters every crop in the base strip. */
  gardener(): NpcKind | null {
    for (const n of this.npcs) if (NPC_ORDER.includes(n.kind) && GARDENER_MOODS.includes(this.npcMood(n.kind))) return n.kind;
    return null;
  }

  /** Watered by a pond or sprinkler, or (inside the base strip) by a happy robot gardener. */
  cropWatered(x: number, y: number): boolean {
    if (isWatered(this.world, x, y)) return true;
    const w = this.world;
    return Math.abs(x - w.padX) <= BASE_HALF && y < w.padY && y >= w.padY - BASE_ROWS && this.gardener() !== null;
  }

  private readonly wetFn = (_w: World, x: number, y: number): boolean => this.cropWatered(x, y);

  npcMood(kind: NpcKind): Mood {
    if (kind === 'merchant' || !this.hasNpc(kind)) return 'content';
    return npcMood(this.npcComfort(kind), this.npcNeighbours(kind));
  }

  /** What a robot asks for a posted price right now: happy robots knock a little off, never more. */
  npcPrice(kind: NpcKind, cost: Inventory): Inventory {
    return moodGive(cost, this.npcMood(kind));
  }

  /** A posted rate at today's mood price. */
  tradeNow(t: Trade): Trade {
    const give = this.npcPrice(t.npc, t.give);
    return give === t.give ? t : { ...t, give };
  }

  /** Swap with a robot at its posted rate (mood price; base only, it must live here). */
  trade(id: string): boolean {
    const posted = this.tradeList().find((k) => k.id === id);
    const t = posted && this.tradeNow(posted);
    if (!t || !this.canShop() || !tradeOpen(t, this.hasNpc(t.npc), this.npcComfort(t.npc)) || !doTrade(this.stash, t, this.carried)) return false;
    this.emit({ t: 'trade', id });
    return true;
  }

  /** The base room containing tile (tx, ty), or null. */
  roomAtTile(tx: number, ty: number): Room | null {
    if (Math.abs(this.body.x - this.world.padX) > 30) return null;
    const i = ty * this.world.w + tx;
    return this.rooms.find((r) => r.cells.includes(i)) ?? null;
  }

  /** Cheapest affordable upgrade hint for UI badges. */
  affordableUpgrades(): string[] {
    return upgradesFor(this.rebooted).filter((u) => {
      const lv = this.upgrades[u.id] ?? 0;
      return lv < u.maxLevel && this.save.stats.raids >= (u.needRaids?.(lv) ?? 0) && canAfford(this.stash, u.cost(lv));
    }).map((u) => u.id);
  }
}
