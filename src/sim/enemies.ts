/** Data-driven enemies with deterministic AI. No DOM, no Math.random: all randomness comes from the seeded rng passed in. */
import type { World } from './world';
import type { ItemId } from './tiles';
import { B } from './biomes';
import { LURK, stepAmbush } from './ambush';
import { LEAP, stepLeaper } from './leaper';
import { stepMimic } from './mimic';
import { CAPLING, sporeUnder } from './spores';
import { daze } from './opening';
import { stepCharger, endRush, RAM } from './charger';
import { ELITES, type EliteMod } from './elite';
import type { WardenForm } from './wardenmove';
import { stepLobber } from './lobber';
import { missSnatch, stepSnatcher } from './snatcher';
import { hoverDir } from './siphon';
import { stepHowler } from './howler';
import { tenderGoal } from './tender';
import { stepSkitter, type Ember } from './skitter';
import { stepWorm } from './sandworm';
import { stepEel } from './sluiceeel';
import { stepDrifter } from './drifter';
import { feedHusk, HUSK } from './bloomhusk';
import { pieceHarmless } from './split';
import { type BeamDef, type FuseDef, stepBeam, stepBorer, stepFuse, stepShieldTurn } from './enemyai';

export type EnemyKind = 'crawler' | 'flyer' | 'vine' | 'mite' | 'ember' | 'hulk' | 'hare' | 'hog' | 'goat' | 'lizard' | 'borer' | 'tick' | 'sentry' | 'bulwark' | 'lurker' | 'mimic' | 'nest' | 'gnat' | 'leaper' | 'puffer' | 'ram' | 'lobber' | 'siphon' | 'snatcher' | 'heap' | 'bolt' | 'snare' | 'tender' | 'skitter' | 'howler' | 'lodestone' | 'capling' | 'sandworm' | 'eel' | 'husk' | 'drifter';

export interface EnemyDef {
  name: string;
  hp: number;
  speed: number;
  contact: number;
  halfW: number;
  h: number;
  flying: boolean;
  /** Minimum depth (tiles below the pad) where it may spawn. */
  minDepth: number;
  /** Spawns only when the player is in this surface biome's columns. Undefined = anywhere. */
  biome?: number;
  /** Item dropped on death (default iron scrap). */
  drop?: ItemId;
  /** Ground enemy that leaps toward the player every few seconds. */
  hop?: boolean;
  /** Telegraphed ground slam (anticipation): plants its feet, winds up, then hits everything grounded nearby. */
  slam?: SlamDef;
  /** Swims through natural rock toward the player (never through anything built). */
  burrow?: boolean;
  /** Telegraphed aim line, then an instant beam. Blocks stop it. */
  beam?: BeamDef;
  /** Runs in, lights a fuse and blows up. Kill it or step away. */
  fuse?: FuseDef;
  /** Winds up, then pounces on a marked spot and sits dazed (leaper.ts). */
  leap?: boolean;
  /** Paws, then charges in a straight line until a wall or its breath stops it (charger.ts). */
  charge?: boolean;
  /** Stokes while the landing spot shows, then lobs a glob in an arc (lobber.ts). */
  lob?: boolean;
  /** Hangs back and drinks battery along a thread (siphon.ts). */
  siphon?: boolean;
  /** Crouches, dashes in and runs off with some of your haul (snatcher.ts). */
  snatch?: boolean;
  /** Falls apart into loose bolts unless a blast finishes it (split.ts). */
  splits?: boolean;
  /** Never joins the night's surface fliers. */
  deepOnly?: boolean;
  /** Hangs from the roof and drops on whoever walks under it (ambush.ts). */
  ambush?: boolean;
  /** Poses as a chest until disturbed (mimic.ts). */
  mimic?: boolean;
  /** Never moves or gets knocked back (a growth on the floor). */
  rooted?: boolean;
  /** Lives only in spore gardens: spawns on a cap near the player, and its hop springs higher off one (spores.ts). */
  garden?: boolean;
  /** Swims only through dune sand and lunges out of it (sandworm.ts); spawns only near a sea. */
  sand?: boolean;
  /** Lives in the water of drowned halls (sluiceeel.ts); spawns only beside one. */
  water?: boolean;
  /** Fed by Hollow bloom (bloomhusk.ts); spawns only in a living pocket. */
  blight?: boolean;
  /** Flies only inside a wreck's failed gravity (drifter.ts); spawns only beside a live core. */
  zerog?: boolean;
  /** Breathes a lingering spore cloud when you come close (puffer.ts). */
  puffer?: boolean;
  /** Marks your spot, lashes it and drags you in (snare.ts). */
  snare?: boolean;
  /** Breathes a chilling cone of frost (howler.ts). */
  howl?: boolean;
  /** Raises a field that swallows pistol bolts (lodestone.ts). */
  magnet?: boolean;
  /** Dashes past you, laying burning embers (skitter.ts). */
  skitter?: boolean;
  /** Beams a damage ward onto a friend (tender.ts). */
  tender?: boolean;
  /** Spits gnats (nest.ts). */
  nest?: boolean;
  /** Only ever born from a nest: never picked by the spawner. */
  brood?: boolean;
  /** Share of spawn picks that go through; a rare kind also never has two alive. */
  rare?: number;
  /** Everything it drops when destroyed (replaces `drop`). */
  loot?: readonly (readonly [ItemId, number])[];
  /** A front shield stops blade and bolts; it turns slowly, so get behind it. Blasts ignore it. */
  shield?: boolean;
  /** Wildlife: never hurts, runs from the player, spawns on the sunlit surface (see Game.trySpawnWild). */
  passive?: boolean;
}

export interface SlamDef {
  /** Starts winding up when the player is this close (tiles, level with it). */
  range: number;
  /** Wind-up seconds (at least the 0.4 s telegraph rule). */
  windup: number;
  /** Hits a grounded player this close (tiles) when it lands. */
  radius: number;
  dmg: number;
  /** Seconds before it can wind up again. */
  cd: number;
}

export const ENEMIES: Record<EnemyKind, EnemyDef> = {
  crawler: { name: 'Scrap crawler', hp: 24, speed: 2.2, contact: 12, halfW: 0.4, h: 0.7, flying: false, minDepth: 8 },
  flyer: { name: 'Drone wisp', hp: 14, speed: 3, contact: 8, halfW: 0.3, h: 0.5, flying: true, minDepth: 14 },
  vine: { name: 'Vine stalker', hp: 30, speed: 3.0, contact: 12, halfW: 0.4, h: 0.7, flying: false, minDepth: 8, biome: B.JUNGLE, drop: 'biomass' },
  mite: { name: 'Shard mite', hp: 16, speed: 3.2, contact: 9, halfW: 0.3, h: 0.5, flying: false, minDepth: 8, biome: B.CRYSTAL, drop: 'crystal', hop: true },
  ember: { name: 'Ember wisp', hp: 18, speed: 3.8, contact: 10, halfW: 0.3, h: 0.5, flying: true, minDepth: 10, biome: B.ASH, drop: 'copper_wire' },
  hare: { name: 'Scrap hare', hp: 8, speed: 3.2, contact: 0, halfW: 0.3, h: 0.45, flying: false, minDepth: 0, drop: 'hare_meat', passive: true },
  hog: { name: 'Moss hog', hp: 16, speed: 2, contact: 0, halfW: 0.45, h: 0.6, flying: false, minDepth: 0, drop: 'prime_meat', passive: true },
  goat: { name: 'Frost goat', hp: 12, speed: 2.8, contact: 0, halfW: 0.4, h: 0.65, flying: false, minDepth: 0, drop: 'prime_meat', passive: true },
  lizard: { name: 'Ash skink', hp: 6, speed: 3.6, contact: 0, halfW: 0.3, h: 0.35, flying: false, minDepth: 0, drop: 'hare_meat', passive: true },
  borer: { name: 'Rock borer', hp: 26, speed: 2.3, contact: 11, halfW: 0.4, h: 0.6, flying: false, minDepth: 24, burrow: true },
  tick: { name: 'Fuse tick', hp: 12, speed: 3.4, contact: 0, halfW: 0.3, h: 0.55, flying: false, minDepth: 18, drop: 'copper_wire', fuse: { trigger: 1.5, fuse: 0.75, radius: 2.3, dmg: 18 } },
  sentry: { name: 'Lens sentry', hp: 22, speed: 0.9, contact: 6, halfW: 0.35, h: 0.85, flying: false, minDepth: 40, drop: 'crystal', beam: { range: 10, track: 0.7, lock: 0.45, dmg: 13, cd: 2.4 } },
  bulwark: { name: 'Bulwark', hp: 34, speed: 1.5, contact: 14, halfW: 0.5, h: 0.8, flying: false, minDepth: 32, drop: 'metal', shield: true },
  lurker: { name: 'Roof lurker', hp: 20, speed: 2.5, contact: 14, halfW: 0.4, h: 0.65, flying: false, minDepth: 16, ambush: true },
  mimic: { name: 'Mimic chest', hp: 30, speed: 3.1, contact: 14, halfW: 0.45, h: 0.8, flying: false, minDepth: 20, hop: true, mimic: true, rare: 0.2, loot: [['crystal', 3], ['copper_wire', 3], ['iron_scrap', 2]] },
  nest: { name: 'Scrap nest', hp: 42, speed: 0, contact: 0, halfW: 0.5, h: 0.8, flying: false, minDepth: 28, rooted: true, nest: true, rare: 0.25, loot: [['iron_scrap', 3], ['copper_wire', 2], ['crystal', 1]] },
  gnat: { name: 'Rust gnat', hp: 5, speed: 3.4, contact: 4, halfW: 0.2, h: 0.35, flying: true, minDepth: 28, brood: true, loot: [] },
  leaper: { name: 'Piston leaper', hp: 22, speed: 1.8, contact: 13, halfW: 0.4, h: 0.65, flying: false, minDepth: 22, leap: true, drop: 'metal' },
  puffer: { name: 'Spore puffer', hp: 28, speed: 0, contact: 0, halfW: 0.45, h: 0.7, flying: false, minDepth: 12, biome: B.JUNGLE, rooted: true, puffer: true, rare: 0.5, loot: [['biomass', 3]] },
  snare: { name: 'Snare bloom', hp: 24, speed: 0, contact: 0, halfW: 0.45, h: 0.8, flying: false, minDepth: 16, biome: B.JUNGLE, rooted: true, snare: true, rare: 0.4, loot: [['biomass', 2], ['crystal', 1]] },
  tender: { name: 'Prism tender', hp: 16, speed: 2.6, contact: 0, halfW: 0.35, h: 0.7, flying: true, deepOnly: true, minDepth: 16, biome: B.CRYSTAL, tender: true, rare: 0.45, loot: [['crystal', 2], ['copper_wire', 1]] },
  ram: { name: 'Shard ram', hp: 32, speed: 1.7, contact: 8, halfW: 0.45, h: 0.7, flying: false, minDepth: 12, biome: B.CRYSTAL, charge: true, loot: [['crystal', 2]] },
  howler: { name: 'Rime howler', hp: 34, speed: 1.5, contact: 8, halfW: 0.5, h: 0.7, flying: false, minDepth: 14, biome: B.FROST, howl: true, rare: 0.45, loot: [['crystal', 1], ['iron_scrap', 2]] },
  skitter: { name: 'Cinder skitter', hp: 20, speed: 1.8, contact: 7, halfW: 0.4, h: 0.5, flying: false, minDepth: 10, biome: B.ASH, skitter: true, rare: 0.5, loot: [['iron_scrap', 2], ['copper_wire', 1]] },
  lobber: { name: 'Slag lobber', hp: 30, speed: 1.4, contact: 8, halfW: 0.45, h: 0.75, flying: false, minDepth: 14, biome: B.ASH, lob: true, rare: 0.6, loot: [['copper_wire', 2], ['iron_scrap', 1]] },
  siphon: { name: 'Frost siphon', hp: 20, speed: 2.4, contact: 0, halfW: 0.35, h: 0.7, flying: true, deepOnly: true, minDepth: 18, biome: B.FROST, siphon: true, rare: 0.45, loot: [['crystal', 1], ['copper_wire', 1]] },
  snatcher: { name: 'Scrap snatcher', hp: 18, speed: 2.4, contact: 0, halfW: 0.4, h: 0.65, flying: false, minDepth: 14, biome: B.WASTES, snatch: true, rare: 0.4, loot: [['iron_scrap', 1], ['copper_wire', 1]] },
  heap: { name: 'Scrap heap', hp: 30, speed: 1.2, contact: 11, halfW: 0.5, h: 0.85, flying: false, minDepth: 18, biome: B.WASTES, splits: true, rare: 0.5, loot: [['iron_scrap', 3], ['copper_wire', 1]] },
  lodestone: { name: 'Lodestone crab', hp: 30, speed: 1.3, contact: 10, halfW: 0.5, h: 0.7, flying: false, minDepth: 14, biome: B.WASTES, magnet: true, rare: 0.45, loot: [['iron_scrap', 3], ['copper_wire', 2]] },
  capling: { name: 'Capling', hp: 14, speed: 2.6, contact: 8, halfW: 0.35, h: 0.6, flying: false, minDepth: 12, hop: true, garden: true, rare: 0.6, loot: [['biomass', 2]] },
  sandworm: { name: 'Sandworm', hp: 34, speed: 3.8, contact: 14, halfW: 0.45, h: 0.7, flying: false, minDepth: 30, sand: true, rare: 0.7, loot: [['crystal', 2], ['copper_wire', 2]] },
  eel: { name: 'Sluice eel', hp: 30, speed: 2.6, contact: 11, halfW: 0.45, h: 0.55, flying: false, minDepth: 24, water: true, rare: 0.7, loot: [['crystal', 1], ['copper_wire', 2]] },
  husk: { name: 'Bloom husk', hp: 32, speed: 1.4, contact: 11, halfW: 0.4, h: 0.75, flying: false, minDepth: 40, blight: true, rare: 0.7, loot: [['biomass', 2], ['crystal', 1]] },
  drifter: { name: 'Rivet drifter', hp: 24, speed: 2.2, contact: 11, halfW: 0.4, h: 0.6, flying: true, deepOnly: true, minDepth: 24, zerog: true, rare: 0.7, loot: [['copper_wire', 2], ['iron_scrap', 2]] },
  bolt: { name: 'Loose bolt', hp: 7, speed: 3.2, contact: 6, halfW: 0.25, h: 0.4, flying: false, minDepth: 18, brood: true, loot: [] },
  hulk: { name: 'Frost hulk', hp: 60, speed: 1.4, contact: 18, halfW: 0.55, h: 0.95, flying: false, minDepth: 12, biome: B.FROST, slam: { range: 2.4, windup: 0.55, radius: 2.2, dmg: 16, cd: 2.6 } },
};

/** Kinds allowed at this depth in this biome (biome kinds only in their biome). */
export function spawnableKinds(depth: number, biome: number, flyingOnly = false, nearGarden = false, nearSand = false, nearWater = false, nearBloom = false, nearWreck = false): EnemyKind[] {
  return (Object.keys(ENEMIES) as EnemyKind[]).filter((k) => {
    const d = ENEMIES[k];
    if (d.passive || d.brood) return false;
    if (d.garden && (!nearGarden || flyingOnly)) return false;
    if (d.sand && !nearSand) return false;
    if (d.water && !nearWater) return false;
    if (d.zerog && !nearWreck) return false;
    if (d.blight && (!nearBloom || flyingOnly)) return false;
    if (flyingOnly && (!d.flying || d.deepOnly)) return false;
    if (!flyingOnly && depth < d.minDepth) return false;
    return d.biome === undefined || d.biome === biome;
  });
}

export interface Enemy {
  id: number;
  kind: EnemyKind;
  /** Bottom-centre. */
  x: number;
  y: number;
  vx: number;
  vy: number;
  hp: number;
  dir: number;
  /** Seconds of invulnerability left after a hit. */
  iframes: number;
  age: number;
  /** Phase offset for the flyer hover. */
  phase: number;
  /** Rebuilt from an echo afterimage (echoghost.ts): it leaves no second one. */
  echoed?: boolean;
  /** Hunting pair (squad.ts): both partners share this number. */
  squad?: number;
  /** The pair has been named on the HUD. */
  squadSeen?: boolean;
  /** Night raider (raids.ts): marches on its target instead of patrolling, climbs walls by hopping. */
  raid?: boolean;
  /** Seconds spent chewing the base block in front of it. */
  chew?: number;
  /** Render-only ease after an auto-step (1 = just stepped up a tile, decays to 0). */
  lift?: number;
  /** First of its kind this save has met (teach.ts): its first touch is harmless. */
  teach?: boolean;
  /** Slam wind-up seconds so far (undefined = not winding up), cooldown left, and the landing frame flag. */
  slamT?: number;
  slamCd?: number;
  slammed?: boolean;
  /** Borer: inside rock, pause after breaking out, and the break-out frame flag. */
  buried?: boolean;
  surfaceT?: number;
  surfaced?: boolean;
  /** Sentry: aim seconds (undefined = not aiming), aim point, cooldown and the firing frame flag. */
  aimT?: number;
  aimX?: number;
  aimY?: number;
  beamCd?: number;
  fired?: boolean;
  /** Tick: fuse seconds (undefined = unlit) and the explode frame flag. */
  fuseT?: number;
  burst?: boolean;
  /** Lurker: on the roof, shake seconds, dropping, daze seconds, and the wake and landing frame flags. */
  hang?: boolean;
  dropT?: number;
  falling?: boolean;
  stunT?: number;
  /** The opening hit of this daze has been taken (opening.ts). */
  openSpent?: boolean;
  woke?: boolean;
  thudded?: boolean;
  /** Leaper: crouch seconds, the locked landing spot, airborne, cooldown and the wind-up frame flag. */
  crouchT?: number;
  leapX?: number;
  leapY?: number;
  leaping?: boolean;
  leapCd?: number;
  coiled?: boolean;
  /** Charger: paw seconds, run seconds, cooldown, and the paw and wall-hit frame flags. */
  pawT?: number;
  rushT?: number;
  chargeCd?: number;
  pawed?: boolean;
  crashed?: boolean;
  /** Lobber: stoke seconds, glob flight seconds, the locked arc, cooldown and the frame flags. */
  stokeT?: number;
  lobT?: number;
  lobX0?: number;
  lobY0?: number;
  lobX1?: number;
  lobY1?: number;
  lobCd?: number;
  stoked?: boolean;
  lobbed?: boolean;
  splat?: { x: number; y: number };
  /** Siphon: thread wind-up, drinking seconds, rest left, charge taken so far and the tell frame flag. */
  linkT?: number;
  drinkT?: number;
  siphonCd?: number;
  stolen?: number;
  linked?: boolean;
  /** Snatcher: crouch and dash seconds, rest, whether your pack tempts it, the sack, getaway time, a bolt past a dead end, and the frame flags. */
  eyeT?: number;
  dashT?: number;
  snatchCd?: number;
  greedy?: boolean;
  sack?: { item: ItemId; n: number };
  fleeT?: number;
  boltT?: number;
  eyed?: boolean;
  escaped?: boolean;
  /** Mimic: posing as a chest, reveal seconds, and the lid-opened frame flag. */
  disguised?: boolean;
  revealT?: number;
  unmasked?: boolean;
  /** Elite modifier (elite.ts), whether the player was told about it, and full health at spawn. */
  elite?: EliteMod;
  /** Warden pulse (elite.ts): wind-up seconds, cooldown left, landing frame flag. */
  pulseT?: number;
  pulseCd?: number;
  pulsed?: boolean;
  /** Warden shape (wardenmove.ts); spore haze: age, where it was breathed, whether it has stung. */
  form?: WardenForm;
  hazeT?: number;
  hazeX?: number;
  hazeY?: number;
  hazeSpent?: boolean;
  eliteSeen?: boolean;
  maxHp?: number;
  /** Heap: finished by a blast (no pieces). Bolt: seconds left tumbling from the break-up. */
  smashed?: boolean;
  popT?: number;
  /** Nest: swell seconds (undefined = resting), rest left and gnats made. A gnat's mother nest id. */
  hatchT?: number;
  hatchCd?: number;
  brooded?: number;
  mother?: number;
  /** Puffer: swell seconds, cloud age, rest left, whether this cloud already stung, and the puff frame flag. */
  puffT?: number;
  cloudT?: number;
  puffCd?: number;
  cloudSpent?: boolean;
  puffed?: boolean;
  /** Snare bloom: wind-up seconds, marked spot, haul seconds, rest left, and the mark / lash frame flags. */
  markT?: number;
  markX?: number;
  markY?: number;
  haulT?: number;
  snareCd?: number;
  marked?: boolean;
  lashed?: boolean;
  /** Cinder skitter: rear-and-dash seconds, rest left, ember timer, the embers, burn rest and the rear frame flag. */
  sprintT?: number;
  sprintCd?: number;
  emberCd?: number;
  trail?: Ember[];
  burnCd?: number;
  /** Bloom husk: it is against growth, mending and quick. */
  fed?: boolean;
  /** Sluice eel: the water has left it. Rivet drifter: the field that held it up has gone. */
  dry?: boolean;
  reared?: boolean;
  /** Rime howler: breath seconds (wind-up then blow), rest left, whether this breath already caught you, and the sound flags. */
  howlT?: number;
  howlCd?: number;
  breathSpent?: boolean;
  inhaled?: boolean;
  exhaled?: boolean;
  /** Lodestone crab: field cycle seconds, recharge left and the field-up frame flag. */
  magT?: number;
  magCd?: number;
  hummed?: boolean;
  /** Prism tender: its friend's id, beam seconds, where the friend was last, and the new-beam frame flag. */
  wardId?: number;
  wardT?: number;
  wardX?: number;
  wardY?: number;
  tethered?: boolean;
  /** Bulwark: seconds the player has been behind it. */
  turnT?: number;
}

/** Slam wind-up 0..1 for the render pose (0 when not winding up). Pure. */
export function slamWindup(e: Enemy): number {
  const d = ENEMIES[e.kind].slam;
  if (!d || e.slamT === undefined) return 0;
  return Math.min(1, e.slamT / d.windup);
}

/**
 * Advance a slammer's wind-up. Returns true while it is planted (winding up, or the landing frame, which
 * sets `slammed` for the game to resolve). `canStart` = grounded with the player in range and level.
 */
export function stepSlam(e: Enemy, d: SlamDef, dt: number, canStart: boolean): boolean {
  e.slamCd = Math.max(0, (e.slamCd ?? 0) - dt);
  if (e.slamT === undefined) {
    if (!canStart || e.slamCd > 0) return false;
    e.slamT = 0;
  }
  e.slamT += dt;
  if (e.slamT >= d.windup) {
    e.slamT = undefined;
    e.slamCd = d.cd;
    e.slammed = true;
  }
  return true;
}

/** Seconds between a hopper's leaps, and the crouch telegraph before each leap (the 0.4 s rule). */
export const HOP_PERIOD = 1.6;
export const HOP_WINDUP = 0.4;

/** Crouch amount 0..1 in the last HOP_WINDUP seconds before a hopper leaps (0 for other kinds). Pure. */
export function hopWindup(kind: EnemyKind, age: number, phase: number): number {
  if (!ENEMIES[kind].hop) return 0;
  const t = (((age + phase) % HOP_PERIOD) + HOP_PERIOD) % HOP_PERIOD;
  const start = HOP_PERIOD - HOP_WINDUP;
  return t < start ? 0 : (t - start) / HOP_WINDUP;
}

/** How fast a walker's drawn body catches up after an auto-step (per second). */
export const ENEMY_STEP_EASE = 9;

/** Invulnerability after an enemy is hit (also the length of the hit flash and squash). */
export const ENEMY_HIT_IFRAMES = 0.15;

const EPS = 1e-9;
const G = 42;

export function enemyBoxHits(world: World, e: Enemy): boolean {
  const d = ENEMIES[e.kind];
  const x0 = Math.floor(e.x - d.halfW);
  const x1 = Math.floor(e.x + d.halfW - EPS);
  const y0 = Math.floor(e.y - d.h);
  const y1 = Math.floor(e.y - EPS);
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) if (world.blocksEnemy(tx, ty)) return true;
  return false;
}

export function makeEnemy(id: number, kind: EnemyKind, x: number, y: number, phase = 0): Enemy {
  return { id, kind, x, y, vx: 0, vy: 0, hp: ENEMIES[kind].hp, dir: 1, iframes: 0, age: 0, phase };
}

function moveAxis(world: World, e: Enemy, dx: number, dy: number): { hitX: boolean; hitY: boolean } {
  let hitX = false;
  let hitY = false;
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 0.25));
  for (let i = 0; i < steps; i++) {
    e.x += dx / steps;
    if (enemyBoxHits(world, e)) {
      e.x -= dx / steps;
      hitX = true;
    }
    e.y += dy / steps;
    if (enemyBoxHits(world, e)) {
      e.y -= dy / steps;
      hitY = true;
    }
  }
  return { hitX, hitY };
}

/**
 * Walker auto-step: pressed into a one-tile ledge with headroom, climb it instead of stopping.
 * Two-tile walls and low ceilings refuse. Returns true when the walker moved up one tile.
 */
export function enemyStepUp(world: World, e: Enemy, dir: number): boolean {
  if (dir === 0) return false;
  const ox = e.x;
  const oy = e.y;
  e.x = ox + Math.sign(dir) * 0.06;
  const blocked = enemyBoxHits(world, e);
  e.y = oy - 1;
  const clearAhead = !enemyBoxHits(world, e);
  e.x = ox;
  const clearHere = !enemyBoxHits(world, e);
  if (!blocked || !clearAhead || !clearHere) {
    e.x = ox;
    e.y = oy;
    return false;
  }
  e.x = ox + Math.sign(dir) * 0.06;
  e.lift = Math.min(1, (e.lift ?? 0) + 1);
  return true;
}

/** Advance one enemy. `px`,`py` is the player's feet position. */
export function stepEnemy(world: World, e: Enemy, dt: number, px: number, py: number): void {
  const base = ENEMIES[e.kind];
  const d = e.elite ? { ...base, speed: base.speed * ELITES[e.elite].speed } : base;
  e.age += dt;
  e.iframes = Math.max(0, e.iframes - dt);
  if (d.zerog) {
    stepDrifter(world, e, d.h, d.speed, dt, px, py, (dx, dy) => moveAxis(world, e, dx, dy));
    return;
  }
  if (d.flying) {
    // A tender flies to its post behind a friend, not at you (tender.ts).
    const goal = d.tender && !e.raid ? tenderGoal(e, e.wardId !== undefined ? { x: e.wardX ?? e.x, y: e.wardY ?? e.y } : null, px, py) : null;
    const dx = (goal ? goal.x : px) - e.x;
    const dy = (goal ? goal.y : py - 0.9) + Math.sin(e.age * 3 + e.phase) * (goal ? 0.25 : 0.8) - e.y;
    const dist = Math.hypot(dx, dy);
    const chase = (e.raid || dist < 12) && dist > 0.01;
    // A siphon holds its distance instead of ramming: toward, away or hanging still.
    // Close to its post a tender eases off instead of overshooting it.
    const toward = d.siphon ? hoverDir(dist) : goal ? Math.min(1, dist) : 1;
    const tvx = chase ? toward * (dx / dist) * d.speed : Math.sin(e.age + e.phase) * d.speed * 0.4;
    // Backing off it still drifts level with you, so the thread stays easy to see.
    const tvy = chase ? (d.siphon ? Math.max(-1, Math.min(1, dy)) : dy / dist) * d.speed : Math.cos(e.age * 1.3 + e.phase) * d.speed * 0.3;
    const k = Math.min(1, 4 * dt);
    e.vx += (tvx - e.vx) * k;
    e.vy += (tvy - e.vy) * k;
    const r = moveAxis(world, e, e.vx * dt, e.vy * dt);
    if (r.hitX) e.vx = -e.vx * 0.5;
    if (r.hitY) e.vy = -e.vy * 0.5;
    if (Math.abs(e.vx) > 0.2) e.dir = e.vx > 0 ? 1 : -1;
    return;
  }
  if (d.rooted) {
    // Rooted: it only falls if the floor under it is dug away.
    e.vx = 0;
    e.vy = Math.min(28, Math.max(0, e.vy) + G * dt);
    if (moveAxis(world, e, 0, e.vy * dt).hitY) e.vy = 0;
    return;
  }
  if (d.ambush) {
    if (stepAmbush(world, e, d.h, e.maxHp ?? d.hp, dt, px, py)) return;
    if (e.falling) {
      e.vy = Math.min(LURK.maxFall, e.vy + LURK.gravity * dt);
      if (moveAxis(world, e, 0, e.vy * dt).hitY) {
        e.falling = false;
        e.vy = 0;
        daze(e, LURK.stun);
        e.thudded = true;
      }
      return;
    }
  }
  if (d.mimic && stepMimic(e, e.maxHp ?? d.hp, dt, px, py)) {
    // A chest does not walk: it only falls if the floor under it is dug away.
    e.vx = 0;
    e.vy = Math.min(28, e.vy + G * dt);
    if (moveAxis(world, e, 0, e.vy * dt).hitY) e.vy = 0;
    return;
  }
  if (d.water) {
    stepEel(world, e, d.h, d.speed, dt, px, py, (dx, dy) => moveAxis(world, e, dx, dy));
    return;
  }
  if (d.sand) {
    stepWorm(world, e, d.h, d.speed, dt, px, py, (dx, dy) => moveAxis(world, e, dx, dy));
    return;
  }
  if (d.burrow) {
    stepBorer(world, e, d.halfW, d.h, d.speed, dt, px, py);
    return;
  }
  if (d.leap) {
    const grounded = world.isSolid(Math.floor(e.x), Math.floor(e.y + 0.05));
    const mode = stepLeaper(e, dt, px, py, grounded, Math.abs(e.vx) > d.speed * 1.5, G);
    if (mode) {
      if (mode === 'hold') e.vx = 0;
      e.vy = Math.min(28, e.vy + G * dt);
      const r = moveAxis(world, e, e.vx * dt, e.vy * dt);
      // A wall stops the pounce short; it still comes down and sits dazed.
      if (r.hitX) e.vx = 0;
      if (r.hitY) {
        if (mode === 'fly' && e.vy > 0) {
          e.leaping = false;
          e.vx = 0;
          daze(e, LEAP.daze);
          e.thudded = true;
        }
        e.vy = 0;
      }
      return;
    }
  }
  if (d.charge && !e.raid) {
    const grounded = world.isSolid(Math.floor(e.x), Math.floor(e.y + 0.05));
    const mode = stepCharger(e, dt, px, py, grounded);
    if (mode) {
      if (mode === 'hold') e.vx = 0;
      e.vy = Math.min(28, e.vy + G * dt);
      const r = moveAxis(world, e, e.vx * dt, e.vy * dt);
      if (r.hitY) e.vy = 0;
      // Any wall stops the run cold, a single block too: that is the counter.
      if (r.hitX && mode === 'rush') endRush(e, RAM.crash, true);
      return;
    }
  }
  if (d.snatch && !e.raid) {
    const grounded = world.isSolid(Math.floor(e.x), Math.floor(e.y + 0.05));
    const mode = stepSnatcher(e, dt, px, py, grounded, e.greedy === true);
    if (mode) {
      if (mode === 'hold') e.vx = 0;
      e.vy = Math.min(28, e.vy + G * dt);
      if (e.lift) e.lift = Math.max(0, e.lift - dt * ENEMY_STEP_EASE);
      const r = moveAxis(world, e, e.vx * dt, e.vy * dt);
      if (r.hitY) e.vy = 0;
      if (!r.hitX || enemyStepUp(world, e, e.dir)) return;
      if (mode === 'dash') missSnatch(e);
      else if (mode === 'flee' && grounded) {
        // A getaway hops a wall; cornered against a tall one, it bolts back past you.
        if (cliff(world, e, d.halfW, d.h)) {
          e.dir = -e.dir;
          e.boltT = 1.2;
        } else e.vy = -11;
      }
      return;
    }
  }
  if (d.howl && !e.raid) {
    const grounded = world.isSolid(Math.floor(e.x), Math.floor(e.y + 0.05));
    if (stepHowler(e, dt, px, py, grounded)) {
      e.vx = 0;
      e.vy = Math.min(28, e.vy + G * dt);
      if (e.lift) e.lift = Math.max(0, e.lift - dt * ENEMY_STEP_EASE);
      if (moveAxis(world, e, 0, e.vy * dt).hitY) e.vy = 0;
      return;
    }
  }
  if (d.skitter && !e.raid) {
    const grounded = world.isSolid(Math.floor(e.x), Math.floor(e.y + 0.05));
    const mode = stepSkitter(e, dt, px, py, grounded);
    if (mode) {
      if (mode === 'hold') e.vx = 0;
      e.vy = Math.min(28, e.vy + G * dt);
      if (e.lift) e.lift = Math.max(0, e.lift - dt * ENEMY_STEP_EASE);
      const r = moveAxis(world, e, e.vx * dt, e.vy * dt);
      if (r.hitY) e.vy = 0;
      // It climbs a one-tile ledge and turns back from anything taller.
      if (r.hitX && !enemyStepUp(world, e, e.dir)) e.dir = -e.dir;
      return;
    }
  }
  if (pieceHarmless(e)) {
    // Tumbling from the break-up: no steering, just the arc, slowing once it skids on the floor.
    e.popT = Math.max(0, (e.popT ?? 0) - dt);
    e.vy = Math.min(28, e.vy + G * dt);
    const r = moveAxis(world, e, e.vx * dt, e.vy * dt);
    if (r.hitX) e.vx = 0;
    if (r.hitY) {
      e.vy = 0;
      e.vx *= Math.max(0, 1 - 8 * dt);
    }
    return;
  }
  // Crawler: patrol, turn at walls and ledges, chase when the player is level and near.
  const near = e.raid ? Math.abs(px - e.x) > 0.3 : Math.abs(px - e.x) < 7 && Math.abs(py - e.y) < 2.5;
  // A shield turns late (stepShieldTurn): until then it keeps facing, and walking, the old way.
  const turning = d.shield === true && stepShieldTurn(e, dt, px, near);
  if (near && !d.shield) e.dir = (px > e.x ? 1 : -1) * (d.passive ? -1 : 1); // wildlife runs away
  if (d.blight) e.fed = feedHusk(world, e, d.halfW, d.h, dt);
  const pace = e.fed ? d.speed * HUSK.fedSpeed : d.speed;
  const knock = Math.abs(e.vx) > pace * 1.5;
  if (!knock) e.vx = e.dir * pace * (d.passive ? (near ? 1.6 : 0.3 * (Math.sin(e.age * 0.7 + e.phase) > 0 ? 1 : 0)) : near ? 1.2 : 0.7);
  else e.vx *= Math.max(0, 1 - 6 * dt);
  if (turning && !knock) e.vx = 0;
  e.vy = Math.min(28, e.vy + G * dt);
  const grounded = world.isSolid(Math.floor(e.x), Math.floor(e.y + 0.05));
  const planted =
    (d.slam !== undefined && !e.raid && stepSlam(e, d.slam, dt, grounded && !knock && Math.abs(px - e.x) < d.slam.range && Math.abs(py - e.y) < 1.5)) ||
    (d.beam !== undefined && stepBeam(world, e, d.beam, dt, px, py)) ||
    (d.lob === true && !e.raid && stepLobber(world, e, dt, px, py, grounded)) ||
    (d.fuse !== undefined && stepFuse(e, d.fuse, dt, grounded && Math.hypot(px - e.x, py - e.y) < d.fuse.trigger));
  if (planted) {
    // Planted for the wind-up: only gravity (and any knockback already under way) moves it.
    if (!knock) e.vx = 0;
    const rs = moveAxis(world, e, e.vx * dt, e.vy * dt);
    if (rs.hitY) e.vy = 0;
    return;
  }
  // Hoppers leap at a nearby player on a fixed rhythm (phase keeps a pack out of sync).
  if (d.hop && grounded && near && Math.floor((e.age + e.phase) / HOP_PERIOD) !== Math.floor((e.age + e.phase - dt) / HOP_PERIOD))
    e.vy = d.garden && sporeUnder(world, e.x, e.y, d.halfW) ? -CAPLING.capHop : -11;
  if (e.lift) e.lift = Math.max(0, e.lift - dt * ENEMY_STEP_EASE);
  const r = moveAxis(world, e, e.vx * dt, e.vy * dt);
  if (r.hitY) e.vy = 0;
  // One-tile ledges are no obstacle (Starbound-style auto-step), so chases flow over hills.
  const stepped = r.hitX && grounded && !knock && e.vy >= 0 && enemyStepUp(world, e, e.dir);
  if (e.raid) {
    // Raiders never turn back: they hop up taller walls in their way and walk off ledges.
    if (r.hitX && grounded && !stepped) e.vy = -11;
    return;
  }
  if (stepped) return;
  if (r.hitX) {
    e.dir = -e.dir;
    e.vx = 0;
  } else if (grounded && !knock) {
    // Walk down one-tile drops too; turn only at a real ledge (two or more tiles down).
    const ahead = Math.floor(e.x + e.dir * (d.halfW + 0.3));
    const fy = Math.floor(e.y + 0.05);
    if (!world.isSolid(ahead, fy) && !world.isSolid(ahead, fy + 1)) e.dir = -e.dir;
  }
}

/** True when the wall ahead is too tall to hop (three tiles above the feet are not all clearable). */
function cliff(world: World, e: Enemy, halfW: number, h: number): boolean {
  const x = Math.floor(e.x + e.dir * (halfW + 0.3));
  const top = Math.floor(e.y - 1e-6) - 1;
  for (let y = top; y > top - Math.ceil(h); y--) if (world.blocksEnemy(x, y)) return true;
  return false;
}

export function enemyOverlapsBox(e: Enemy, x: number, y: number, halfW: number, h: number): boolean {
  const d = ENEMIES[e.kind];
  return Math.abs(e.x - x) < d.halfW + halfW && e.y > y - h && e.y - d.h < y;
}
