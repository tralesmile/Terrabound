import { TDOOR_OPEN_S } from '../sim/signal';
import { SPIRE_MAX, SPIRE_SPACING, drawSpire, spireAt } from './spires';
import { clumpPieces } from './clumpfx';
import { aoRects } from './ao';
import { drawFoeRim, edgePixels, foeRimAlpha } from './foerim';
import { computeRims, floorGlowBands, rimColor, type Rim } from './rimlight';
import { buriedDecal, decalRects, hasStrata, rootThreads, strataShade, topsoilShade } from './strata';
import type { Game, Hook, Shot } from '../sim/game';
import { petSwimPose, petWater, type PetWater } from './petfx';
import { PET_ART, petPalette, petRows, type PetArtId } from './petart';
import { coneCrater, lavafallSpan } from '../sim/structures';
import { apronLights, bayArc, chargeMotes, dockCable } from './bayfx';
import { APRON_FROM, APRON_TO, VEHICLES as GARAGE_VEHICLES, bayAt } from '../sim/garage';
import { magnetTint, pullBeads, pulledDrops } from './magnetfx';
import { FALL_W, LAVA_BLOCK, crustRim, SHIMMER_ROW, SHIMMER_ROWS, fallShade, lavaDepthShade, lavaShade, shimmerRuns, shimmerShift, narrowEdges } from './lavafx';
import { acidBubble, causticDapples, depthRamp, liquidFalling, splashDrops, streamGap, streamLanding, streamWidth, surfaceGlint, waveOffsets, underwaterLook, lightShaft, poolWeeds, weedSway } from './liquidfx';
import { cropAt, isCropTile, isWatered } from '../sim/farming';
import { cropSway, drawCropTile, ripeSparkle, sprinklerDrops } from './crops';
import { NPC_INFO, type Mood, type Npc } from '../sim/npcs';
import { roomEdges } from '../sim/rooms';
import { furnitureArt, screenLines } from './furniture';
import { wideSide } from '../sim/wide';
import { REACH, SWING_TIME } from '../sim/game';
import { onLadder, stepEase } from '../sim/physics';
import { ENEMIES, hopWindup, slamWindup } from '../sim/enemies';
import { drawDisguise, lidLift } from './mimicart';
import { drawNestSwell, nestScale } from './nestfx';
import { drawSporeCloud, pufferScale } from './pufferfx';
import { drawGlob, drawLobMark, lobberScale } from './lobberfx';
import { drawCoreGlow, drawThread } from './siphonfx';
import { drawPrismGem, drawWardBeam, drawWardShell } from './tenderfx';
import { wardShare } from '../sim/tender';
import { drawSnareMark, drawVine } from './snarefx';
import { drawSandWake, drawWormBody, wormTilt } from './wormfx';
import { drawEelAim, drawEelBody, drawEelGlow } from './eelfx';
import { drawEchoGhost } from './echofx';
import { GHOST } from '../sim/echoghost';
import { drawCleanseRing, drawHeartBeat, drawHuskFeed, heartBeat } from './bloomfx';
import { BLOOM, CLEANSE, cleansersNear, heartOf } from '../sim/bloom';
import { drawCoreHum, drawMotes, drawThrust } from './orbitalfx';
import { drifterShare } from '../sim/drifter';
import { coreAlive, coreOf } from '../sim/orbital';
import { eelShare } from '../sim/sluiceeel';
import { wormShare } from '../sim/sandworm';
import { drawEmber, drawRear, drawShellGlow } from './skitterfx';
import { SKITTER, rearShare } from '../sim/skitter';
import { drawBreath, drawChill, drawInhale, drawMane } from './howlerfx';
import { drawField, drawPoles } from './lodestonefx';
import { LODE, fieldUp, spinShare } from '../sim/lodestone';
import { HOWLER, blowing, inhaleShare } from '../sim/howler';
import { SNARE, snareShare } from '../sim/snare';
import { drawPackMark, drawSack } from './snatcherfx';
import { snatchWindup } from '../sim/snatcher';
import { linkShare } from '../sim/siphon';
import { LOB, arcPoint, globAt, lobArc, stokeShare } from '../sim/lobber';
import { PUFF, cloudRadius, puffSwell } from '../sim/puffer';
import { drawEliteAura } from './elitefx';
import { drawSquadTag } from './squadfx';
import { squadMate } from '../sim/squad';
import { FlashGate } from './flashfx';
import { ELITES, pulseShare } from '../sim/elite';
import { SPORE_LINGER, WARDEN_FORMS, type WardenForm } from '../sim/wardenmove';
import { drawWardenMove } from './wardenfx';
import { drawTrophy } from './trophyfx';
import { nestSpent, nestSwell } from '../sim/nest';
import { MIMIC, mimicTwitch } from '../sim/mimic';
import { easeLead, leadTarget, type Lead } from './camlead';
import { traumaOffset } from './trauma';
import { digCrackPixels, crackStage } from './digfx';
import { hash2 } from '../sim/rng';
import { ITEMS, T, TILES, invTotal, type ItemId } from '../sim/tiles';
import { isLiquid, levelAt as liquidLevel } from '../sim/liquids';
import { W } from '../sim/world';
import { chewTarget } from '../sim/raids';
import { chewNeed, chargeFrac } from '../sim/defences';
import { BODY_H } from '../sim/physics';
import { clingPose } from './cling';
import { HIT_SQUASH_TIME, hitSquash, hurtSquash, hurtVignette, softFlash, magmaBubble, magmaEmber, magmaPulse, squashScale, type Fx, crouchSquash, rearScale, stretchScale } from './fx';
import type { PlayerGear, VehicleSpriteId } from './sprites';
import { ICON, drawIcon } from './icons';
import { vehicleRemap } from './sprites';
import { PAD_PAL, padDeckRows, padLight, padRun } from './padfx';
import { RECALL_TIME } from '../sim/explore';
import { heatColor } from '../sim/drillheat';
import { arrivalBeam, beamMotes, chargeBeam, hexRgb, lootBeam, type BeamShape } from './beamfx';
/**
 * Swim tilt in radians (canvas rotation; positive leans the head right): head-first toward the
 * swim direction, but never upside down.
 */
export function swimTilt(vx: number, vy: number): number {
  // Sinking counts for less than stroking, so a sideways swim stays roughly level.
  const a = Math.atan2(vx, -vy * (vy > 0 ? 0.4 : 1));
  return Math.max(-1.8, Math.min(1.8, a));
}
/** #rrggbb plus alpha as rgba(). */
function hexA(hex: string, a: number): string {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return hex;
  const n = parseInt(hex.slice(1, 7), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a.toFixed(3)})`;
}
/** Vehicle tilt from the ground rows under the left and right wheels (positive: right side lower). */
export function vehicleTilt(gyLeft: number, gyRight: number): number {
  // A wall in front is not a slope: steps count as one tile at most.
  const d = Math.max(-1, Math.min(1, gyRight - gyLeft));
  return Math.max(-0.3, Math.min(0.3, Math.atan2(d, 2.6)));
}
export const LAND_SQUASH_TIME = 0.28;
/** Suspension squash 0..0.12 over the landing: compress fast, spring back. */
export function landSquash(left: number): number {
  if (left <= 0) return 0;
  const k = 1 - left / LAND_SQUASH_TIME;
  return 0.12 * Math.sin(Math.PI * Math.min(1, k * 1.3)) * (1 - k * 0.4);
}
/** Pixel-art scale of ground vehicles relative to the player sprite. */
const VEHICLE_ART_SCALE = 1.5;
/** Sprite row where a ground vehicle's hull starts (above it: roll cage / cab). */
const HULL_ROW = 3;
/** Sprite row of a ground vehicle's floor pan: the pilot is not drawn below it (no legs through the floor). */
const HULL_FLOOR: Record<'buggy' | 'drill_tank', number> = { buggy: 7, drill_tank: 9 };
import { GEAR, type RangedKind } from '../sim/gear';
import { ATTACK_TIME, BOSSES, phase as bossPhase } from '../sim/bosses';
import { BOSS_ART, SHELL_PLATES, drawBossArt, shade, shellPlates, slamRaise } from './bossart';
import { FloorMemo, arenaFloor, drawArenaFloor, drawArenaZap } from './arenafx';
import { safePads } from '../sim/arenazap';
import { drawGridBeams } from './gridfx';
import { boltTrail, drawBossMuzzle, drawBossTelegraph, drawSummonTelegraph } from './bosstele';
import { ACT_INFO } from '../sim/drones';
import { drawLock } from './lockfx';
import { LURK } from '../sim/ambush';
import { CELLS, TONES, detailAt, detailRects, hasTerrainVariety, toneAt } from './terrain';
import { EDGE_N, MASKS, edgeMask, growsMoss, growsSnow, isBlock, isCeilingSlope, leafMask, nextSink, slopeSink, SLOPE_CR, SLOPE_R, slopeBottom, slopeShape, slopeTop } from './autotile';
import { drawTowerDetail, towerDetail } from './skylinefx';
import { CAVE_ROW, LEAF_VARIANTS, NIGHT_SKY, PLANT_VARIANTS, NEAR_LAYER, SKYLINE_LAYERS, SNOW_H, blendSky, buildDecor, mixHex, nearPieces, towerShape, trunkKind, wearsBough } from './decor';
import { BANDS, BRUSH_PX, SETTLE, WIND_PX, bandOffsets, breeze, brushes, pliancy, springBack } from './foliage';
import { daylight, sunHeight, dayPhase } from '../sim/daynight';
import { weatherLight } from '../sim/weather';
import { B, BIOME_IDS } from '../sim/biomes';
import { contactShadow, groundGap } from './footshadow';
import { ENEMY_SCALE, MOSS_H, TILE_COLORS, TS, VARIANTS, atlasCol, buildAtlas, buildMoss, buildWallAtlas, DRONE_W, TRADER_W, robotRows, MEDIC_REMAP, GUNSMITH_REMAP, SCIENTIST_REMAP, type RobotKind, npcSitRows, npcBedHeadRows, blanketRows, npcHop, MERCHANT_REMAP, MERCHANT_CRATE, drawEnemySprite, enemyFrame, ENEMY_LOOKS, ENEMY_W, drawPlayer, drawRows, PAL, droneRows, makeCanvas, wallRow, VEHICLES, vehicleRows, wheelSpinTime, cargoRattle } from './sprites';
import { beamLine } from '../sim/enemyai';
import { isOpen } from '../sim/opening';
import { EYE_DARK, drawAimLine, drawBurrowMound, drawEyeGlow, drawFuseRing, drawDaze, drawDropWarning, drawLandingMark, drawChargeLane, floorUnder, fuseFlash } from './foefx';
import { glintColor, glintPhase, glintsAt, tracked } from './glint';
import { TRACE, traceAt, traceLight, tracePulse, traceStyle, type Trace } from './walltrace';
import { drawHaze } from './hazefx';
import { HAZE, ripeCap } from '../sim/spores';
import { AIR_COST, DARK_MAX, LEVEL_CAP, SKY_LEVEL, brightness, computeLight, frameSources, levelAt, sporeGlow, type LightGrid } from './lightmap';
import { drawGlyph, hasGlyph } from './glyphs';
import { ropePoints, ropeSag, twangAmp } from './ropefx';
import { ZIP_LIFT, drawAnchor, drawCable, drawMast, drawTrolley, drawZipPrompt } from './zipfx';
import { ZIP, cablesNear, type Cable } from '../sim/zipline';
import { scorchK } from './scorchfx';
import { CONE_PUFFS, CRACK_VARIANTS, DRIFT_H, DRIFT_VARIANTS, conePuff, crackAt, crackPixels, driftPixels } from './ashfx';
import { GRIME_VARIANTS, HANG_H, HANG_VARIANTS, RCRACK_VARIANTS, grimeAt, grimePixels, SOOT_VARIANTS, hangAt, hangKind, hangPixels, ruinCrackAt, ruinCrackPixels, sootAt, sootPixels } from './ruinfx';
import { layerAt } from '../sim/layers';
import { leapWindup } from '../sim/leaper';
import { chargeLane, chargeWindup } from '../sim/charger';
import { setAura, type SetAura } from './setfx';
import { boltHalo, crescent, swingStyle, swingSweep, type SwingStyle, type SwingSweep } from './swingfx';
import { heldArt, type HeldArt } from './heldfx';
import { RARITY, rarityOf } from '../sim/rarity';
import { ambientColor, layerAmbient, litRemap, type Ambient } from './ambient';

/** Paints pixel arrays (TS wide) side by side into one strip canvas. */
function stripOf(n: number, h: number, pixels: (v: number) => (string | null)[]): HTMLCanvasElement {
  const c = makeCanvas(TS * n, h);
  const x = c.getContext('2d');
  if (x) {
    for (let v = 0; v < n; v++) {
      const px = pixels(v);
      for (let i = 0; i < px.length; i++) {
        const col = px[i];
        if (!col) continue;
        x.fillStyle = col;
        x.fillRect(v * TS + (i % TS), Math.floor(i / TS), 1, 1);
      }
    }
  }
  return c;
}

/** Chunk size in tiles for the render cache. */
/** Per-robot colours: sprite remap, name tag, blanket. */
export const ROBOT_LOOK: Record<RobotKind, { remap?: Record<string, string>; tag: string; blanket: Record<string, string> }> = {
  trader: { tag: '#ffd23a', blanket: { a: '#4a6ab8', b: '#a8c0ff', e: '#34508f' } },
  medic: { remap: MEDIC_REMAP, tag: '#ff8a8a', blanket: { a: '#d8dee8', b: '#ffffff', e: '#9aa4b4' } },
  gunsmith: { remap: GUNSMITH_REMAP, tag: '#ffb23a', blanket: { a: '#8a4a2a', b: '#d88a4a', e: '#5a2e1a' } },
  scientist: { remap: SCIENTIST_REMAP, tag: '#c08aff', blanket: { a: '#5a3e9a', b: '#a888e8', e: '#3a2870' } },
};

/** Tracer colour of a player bolt: ricochet green, piercing blue, scatter orange, plain pulse gold. Pure. */
const HEART = ['.#.#.', '#####', '.###.', '..#..'];

/**
 * Mood bubble over a robot that is awake: happy robots float a pink heart every few seconds,
 * delighted ones more often in gold, lonely ones a grey one. Null while nothing shows. Pure.
 */
export function moodHeart(mood: Mood, t: number): { rise: number; alpha: number; color: string } | null {
  if (mood === 'content') return null;
  const period = mood === 'delighted' ? 2.5 : 4.5;
  const p = (((t % period) + period) % period) / 1.4; // shows for the first 1.4 s of each period
  if (p >= 1) return null;
  const color = mood === 'delighted' ? '#ffd23a' : mood === 'happy' ? '#ff7aa8' : '#8a90a2';
  return { rise: p, alpha: Math.min(1, (1 - p) * 2.5), color };
}

export function boltColor(sh: Shot, ranged: RangedKind): string {
  if (sh.bounces !== undefined) return '#7dffb0';
  if (sh.pierce) return ranged === 'rail' ? '#8fd0ff' : '#5aa6ff';
  return ranged === 'scatter' ? '#ff9a3c' : '#ffd24a';
}

export const CHUNK = 32;
/** Cache size before far chunks are evicted. */
export const MAX_CHUNKS = 48;
/** Liquid body colours (chunk fill and the per-frame crest fill must match). */
/** Liquid body colours by depth (one step per 8 art px): bright shallows to deep blue / murky green. */
const WATER_DEPTH = depthRamp([70, 165, 235, 0.5], [14, 42, 110, 0.86], 12);
const ACID_DEPTH = depthRamp([140, 255, 90, 0.5], [30, 90, 20, 0.86], 12);
/** Lava crust shades by lavaShade value (1 = base melt, not drawn). */
const LAVA_SHADES = ['rgba(96,22,12,0.78)', '', '#ffa53a', '#ffe8a0'] as const;
const chunkKey = (cx: number, cy: number): number => cy * 4096 + cx;

/** Gear levels shown on the character (shared by the world view and the inventory preview). */
export function playerGear(game: Game): PlayerGear {
  const u = game.upgrades;
  return { lamp: u.lamp ?? 0, pick: u.pick ?? 0, pack: u.pack ?? 0, battery: u.battery ?? 0, boots: u.boots ?? 0 };
}

export interface Aim {
  tx: number;
  ty: number;
}

const REBOOT_SKY = '#7a1f9a';

export class Renderer {
  private atlas = buildAtlas();
  /** Buried details baked into chunks so far (tests read it). */
  terrainDetails = 0;
  /** The aim box and lock reticle of the last frame (tests read them). */
  aimBoxAt: { tx: number; ty: number } | null = null;
  lockDrawn = false;
  /** Screen shake multiplier from the settings screen (0 off, 0.45 low, 1 full). */
  shakeMul = 1;
  /** Settings: shape marks on ores and hazards (colour-blind assist). Set through setOreMarks. */
  oreMarks = false;
  /** Settings: no strobing (hurt blink, enemy hit flash, boss blink) and a softer red vignette. */
  reduceFlash = false;
  /** Rate limit on the boss's white blink (flashfx.ts). */
  private readonly bossGate = new FlashGate();
  /** OS "reduce motion": no idle breeze in the plants. */
  reduceMotion = false;
  /** The player's body this frame (plants bend away from it). */
  private walker: Game['body'] | null = null;

  setOreMarks(on: boolean): void {
    if (on === this.oreMarks) return;
    this.oreMarks = on;
    this.chunks.clear();
  }
  private moss = buildMoss();
  /** Ash Dunes: wind-blown drift caps and glowing crust cracks. */
  private ashDrift = stripOf(DRIFT_VARIANTS, DRIFT_H, driftPixels);
  private ashCracks = stripOf(CRACK_VARIANTS, TS, crackPixels);
  /** Ash tiles drawn with cracked crust since the last reset (read by e2e). */
  ashCracksDrawn = 0;
  /** Ash drift caps drawn since the last reset (read by e2e). */
  ashDriftsDrawn = 0;
  /** Slope caps baked into chunks (e2e reads it). */
  slopesDrawn = 0;
  /** Of those, cave-ceiling caps (cut underneath). */
  ceilSlopesDrawn = 0;
  /** Ruin weathering: cracked bricks, soot streaks, vines and icicles hanging off undersides. */
  private ruinCracks = stripOf(RCRACK_VARIANTS, TS, ruinCrackPixels);
  private ruinSoot = stripOf(SOOT_VARIANTS, TS, sootPixels);
  private ruinVines = stripOf(HANG_VARIANTS, HANG_H, (v) => hangPixels('vine', v));
  private ruinIcicles = stripOf(HANG_VARIANTS, HANG_H, (v) => hangPixels('icicle', v));
  private plateGrime = stripOf(GRIME_VARIANTS, TS, grimePixels);
  /** Ruin weathering overlays drawn since the last reset (read by e2e): cracks, soot, hanging. */
  ruinWeather = { cracks: 0, soot: 0, hang: 0, grime: 0 };
  private wallAtlas = buildWallAtlas();
  private decor = buildDecor();
  /** Frost pine boughs painted into chunks so far (read by e2e). */
  boughsDrawn = 0;
  /** Snare bloom tells and vines drawn last frame (e2e). */
  wakesShown = 0;
  /** Sluice eel dart lines drawn last frame (e2e). */
  aimsShown = 0;
  /** Echo afterimages drawn last frame (e2e). */
  echoesShown = 0;
  /** Bloom hearts beating on screen last frame (e2e). */
  bloomBeats = 0;
  /** Live orbital wrecks drawn adrift last frame (e2e). */
  wrecksAdrift = 0;
  /** Cleanser sweep rings drawn last frame (e2e). */
  cleanseRings = 0;
  /** Fed husks drawn last frame (e2e). */
  husksFed = 0;
  snaresShown = 0;
  /** Skitter embers and rear rings drawn last frame (e2e). */
  embersShown = 0;
  /** Howler wedges (warning or frost) and chill crystals drawn last frame (e2e). */
  howlsShown = 0;
  /** Lodestone fields drawn last frame (e2e). */
  fieldsShown = 0;
  /** Blended sky palette for the camera position (updated each frame). */
  private sky: [string, string, string, string] = ['#0b1026', '#2a1f4d', '#e87f5b', '#1a1536'];
  /** Daylight 0..1 of the current frame. */
  private day = 1;
  private ropeHook: Hook | null = null;
  private ropeT0 = 0;
  /** Last drawn rope shape (for e2e checks). */
  ropeInfo: { sag: number; twang: number; points: number } | null = null;
  /** True while a ground vehicle's hull is drawn over the pilot (for e2e checks). */
  pilotTucked = false;
  /** Swim pose this frame (e2e): body tilt in radians, whether stroking. */
  swimInfo: { angle: number; moving: boolean } | null = null;
  private swimAngle = 0;
  /** Vehicle tilt (radians) and landing squash (0-1) this frame (e2e). */
  vehPose: { tilt: number; squash: number } | null = null;
  /** Per-bay crate lift drawn last frame (e2e probe; empty unless riding a loaded Cargo Lifter). */
  lastRattle: number[] = [];
  private vehTilt = 0;
  private vehSquashT = 0;
  private vehAir = false;
  private vehVy = 0;
  private lastDrawTime = 0;
  /** Device pixels. */
  w = 1;
  h = 1;
  scale = 3;
  camX = 0;
  camY = 0;
  /** Last frame's player char strength 0..1 after lava contact (read by e2e). */
  scorchShown = 0;
  /** Magnet tethers drawn last frame and their tint (read by e2e). */
  pullShown = 0;
  /** A dock cable was drawn to the parked vehicle last frame (read by e2e). */
  dockShown = false;
  pullTint: string | null = null;
  /** Layer ambient strength last drawn on the player (0 = none). Debug/e2e. */
  ambientShown = 0;
  /** e2e: the style of the last melee swing trail drawn (weapon colour + rarity glow). */
  swingShown: SwingStyle | null = null;
  /** e2e: an Echo edge ghost slash was drawn this frame. */
  echoSwingShown = false;
  /** e2e: the swept angles of the last swing smear drawn. */
  swingSweepShown: SwingSweep | null = null;
  /** e2e: the colour of the full-set aura drawn this frame (null when no set is complete). */
  setAuraShown: string | null = null;
  /** Debug/e2e switch: draw the player, enemies, pets and NPCs without the layer ambient. */
  noAmbient = false;
  /** Sprites (enemies, pet, NPCs) drawn with a layer ambient this frame. Debug/e2e. */
  ambientLit = 0;
  private ambPadY = 0;

  /** Layer ambient at a world row (null on the surface / Scrap layer or when switched off); counts lit sprites. */
  private ambientAt(y: number): Ambient | null {
    if (this.noAmbient) return null;
    const a = layerAmbient(layerAt(y - this.ambPadY));
    if (a) this.ambientLit++;
    return a;
  }
  /** Last frame's hurt vignette alpha (read by e2e). */
  lastHurtAlpha = 0;
  /** Mood hearts drawn last frame (read by e2e). */
  heartsShown = 0;
  /** Robots showing a ready-delivery "!" this frame (e2e). */
  questMarks = 0;
  /** Crops and sprinklers drawn by the per-frame pass last frame (read by e2e). */
  farmShown = 0;
  /** Watered test for crops this frame (sprinklers, ponds, robot gardeners in the base). */
  private cropWet: ((x: number, y: number) => boolean) | null = null;
  private snapped = false;
  /** Loose blocks drawn wobbling or falling this frame (read by e2e). */
  fallsShown = 0;
  /** Crack stage drawn on the block being mined this frame (read by e2e). */
  crackShown = 0;
  /** Eased camera lead in tiles (look-ahead and fall lead). */
  lead: Lead = { x: 0, y: 0 };

  constructor(private ctx: CanvasRenderingContext2D) {}

  resize(w: number, h: number): void {
    this.w = Math.max(1, w);
    this.h = Math.max(1, h);
    // Integer pixel scaling keeps pixel art crisp: roughly 16 tiles across the short side.
    this.scale = Math.max(2, Math.round(Math.min(this.w, this.h) / (TS * 16)));
  }

  /** Smooth camera, clamped to the world so we never show the void. */
  follow(game: Game, dt: number): void {
    // Look ahead where the player is heading, and below during a long fall (camlead.ts).
    const b = game.body;
    this.lead = this.snapped ? easeLead(this.lead, leadTarget(b.vx, b.vy, b.onGround), dt) : { x: 0, y: 0 };
    const tx = b.x + this.lead.x;
    const ty = b.y - BODY_H / 2 + this.lead.y;
    const k = this.snapped ? Math.min(1, 9 * dt) : 1;
    this.snapped = true;
    this.camX += (tx - this.camX) * k;
    this.camY += (ty - this.camY) * k;
    const halfW = this.w / (2 * TS * this.scale);
    const halfH = this.h / (2 * TS * this.scale);
    const { w, h } = game.world;
    this.camX = w <= halfW * 2 ? w / 2 : Math.min(w - halfW, Math.max(halfW, this.camX));
    this.camY = h <= halfH * 2 ? h / 2 : Math.min(h - halfH + 2, Math.max(-6 + halfH, this.camY));
  }

  /** How far below the physical feet the player is drawn so it walks the slope-cap diagonals (tiles). */
  footSink = 0;
  /** Same drawn slope sink per walking enemy (by id), so crawlers and hulks walk the diagonals too. */
  readonly enemySinks = new Map<number, number>();

  /** Eased drawn sink for one walking enemy; grounded = resting on whole-tile feet with no vertical speed. */
  enemySink(id: number, get: (x: number, y: number) => number, built: (x: number, y: number) => boolean, x: number, y: number, vy: number, dt: number): number {
    const grounded = Math.abs(vy) < 0.5 && Math.abs(y - Math.round(y)) < 1e-3;
    let room = 2;
    for (let k = 0; k <= 2; k++) {
      if (isBlock(get(Math.floor(x), Math.floor(y) + k))) {
        room = Math.floor(y) + k - y;
        break;
      }
    }
    const next = nextSink(this.enemySinks.get(id) ?? 0, grounded ? slopeSink(get, x, y, built) : null, vy, Math.max(0, room), dt);
    this.enemySinks.set(id, next);
    return next;
  }

  /** Back-wall layer: cave walls underground, player-built plates; nothing (sky) otherwise. */
  private drawBack(ctx: CanvasRenderingContext2D, world: Game['world'], tx: number, ty: number, dx: number, dy: number, ts: number): void {
    const wl = world.wall(tx, ty);
    if (wl === 0) return;
    const v = Math.floor(hash2(tx, ty, 11) * VARIANTS);
    // Natural cave walls take the depth layer's look (circuit mesh, plasma basalt, core obsidian).
    const row = wallRow(wl, layerAt(ty - world.padY));
    ctx.drawImage(this.wallAtlas, v * TS, row * TS, TS, TS, dx, dy, ts, ts);
    // Old worldgen plates (ruins, towers) are stained and cracked; plates the player builds stay clean.
    if (wl === W.PLATE && !world.wallEdits.has(ty * world.w + tx)) {
      const gv = grimeAt(tx, ty);
      if (gv >= 0) {
        ctx.drawImage(this.plateGrime, gv * TS, 0, TS, TS, dx, dy, ts, ts);
        this.ruinWeather.grime++;
      }
    }
    // Contact shadow where the wall meets solid blocks (baked into the chunk, free per frame).
    const k = ts / TS;
    for (const r of aoRects(world, tx, ty, TS)) {
      ctx.fillStyle = `rgba(6,4,12,${r.alpha.toFixed(3)})`;
      ctx.fillRect(dx + r.x * k, dy + r.y * k, r.w * k, r.h * k);
    }
  }

  screenToTile(sx: number, sy: number): Aim {
    const ts = TS * this.scale;
    return {
      tx: Math.floor(this.camX + (sx - this.w / 2) / ts),
      ty: Math.floor(this.camY + (sy - this.h / 2) / ts),
    };
  }

  /** Device px to world coords in tiles (fractional), for hovering things smaller than a tile. */
  screenToWorld(sx: number, sy: number): { x: number; y: number } {
    const ts = TS * this.scale;
    return { x: this.camX + (sx - this.w / 2) / ts, y: this.camY + (sy - this.h / 2) / ts };
  }

  /** World tile coords to device px (no shake), for screen-space effects like pickup flyers. */
  worldToScreen(wx: number, wy: number): { x: number; y: number } {
    return { x: this.sx(wx, 0), y: this.sy(wy, 0) };
  }

  private sx(wx: number, shakeX: number): number {
    return Math.round(this.w / 2 + (wx - this.camX) * TS * this.scale + shakeX);
  }

  private sy(wy: number, shakeY: number): number {
    return Math.round(this.h / 2 + (wy - this.camY) * TS * this.scale + shakeY);
  }

  draw(game: Game, fx: Fx, aim: Aim | null, time: number): void {
    this.fx = fx;
    this.ambPadY = game.world.padY;
    this.ambientLit = 0;
    const ctx = this.ctx;
    const { w, h, scale } = this;
    const ts = TS * scale;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
    // Trauma shake: offset grows with trauma squared on smooth noise (trauma.ts); the setting scales it.
    const shk = traumaOffset(fx.shake, time, this.shakeMul);
    const shakeX = Math.round(shk.x * scale);
    const shakeY = Math.round(shk.y * scale);
    const world = game.world;
    const dtFrame = Math.min(0.1, Math.max(0, time - this.lastDrawTime));
    this.lastDrawTime = time;

    // Underground base colour, then the sky above the surface.
    ctx.fillStyle = '#17141f';
    ctx.fillRect(0, 0, w, h);
    const skyBottom = this.sy(world.padY + 12, shakeY);
    if (skyBottom > 0) {
      const horizon = this.sy(world.padY, shakeY);
      const g = ctx.createLinearGradient(0, Math.min(0, horizon - ts * 22), 0, horizon);
      const dl = daylight(game.time) * weatherLight(game.weather);
      this.day = dl;
      const base = this.skyAt(world);
      this.sky = [0, 1, 2, 3].map((k) => mixHex(base[k], NIGHT_SKY[k], 1 - dl)) as [string, string, string, string];
      // A rebooted planet keeps a violet sky (the skyline takes its colour from it too).
      if (game.rebootOn) this.sky = this.sky.map((c) => mixHex(c, REBOOT_SKY, 0.45)) as [string, string, string, string];
      g.addColorStop(0, this.sky[0]);
      g.addColorStop(0.55, this.sky[1]);
      g.addColorStop(1, this.sky[2]);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, Math.min(h, skyBottom));
      this.drawSkyDecor(ctx, horizon, time, world, game.time);
    }
    this.drawSpires(ctx, world, shakeX, shakeY, time);

    // Tiles: cached chunks, then per-frame animated tiles.
    const x0 = Math.floor(this.camX - w / 2 / ts) - 1;
    const x1 = Math.ceil(this.camX + w / 2 / ts) + 1;
    const y0 = Math.floor(this.camY - h / 2 / ts) - 1;
    const y1 = Math.ceil(this.camY + h / 2 / ts) + 1;
    this.syncChunks(world);
    const cx0 = Math.floor(Math.max(0, x0) / CHUNK);
    const cx1 = Math.floor(Math.min(world.w - 1, x1) / CHUNK);
    const cy0 = Math.floor(Math.max(0, y0) / CHUNK);
    const cy1 = Math.floor(Math.min(world.h - 1, y1) / CHUNK);
    for (let cy = cy0; cy <= cy1; cy++) {
      for (let cx = cx0; cx <= cx1; cx++) {
        ctx.drawImage(this.chunk(world, cx, cy), this.sx(cx * CHUNK, shakeX), this.sy(cy * CHUNK, shakeY), CHUNK * ts, CHUNK * ts);
      }
    }
    this.prefetchChunk(world, cx0, cy0, cx1, cy1);
    this.machinesOn = game.power.working;
    this.minersOn = game.power.miners > 0 && game.power.ratio > 0;
    this.dronesOn = game.power.drones > 0 && game.power.ratio > 0;
    this.machinesSun = game.power.supply > 0;
    this.turretsOn = game.power.ratio > 0;
    this.signalsLit = game.signals;
    this.platesDown = game.platesDown;
    this.tdoors = game.tdoors;
    this.switchesOn = game.switchesOn;
    this.trophies = game.wardens;
    this.trophiesShown = 0;
    this.turretAim.clear();
    for (const tu of game.turrets) this.turretAim.set(tu.y * world.w + tu.x, tu.aim);
    this.batteryFill = game.power.cap > 0 ? game.power.charge / game.power.cap : 0;
    this.cropWet = (x, y) => game.cropWatered(x, y);
    this.apronGame = game;
    this.apronDocked = false;
    this.walker = game.body;
    this.drawDynamic(ctx, world, x0, y0, x1, y1, shakeX, shakeY, time);
    this.drawLavafalls(ctx, world, x0, y0, x1, y1, shakeX, shakeY, time);
    this.drawBoings(ctx, game, shakeX, shakeY, Math.min(0.1, Math.max(0, time - this.boingClock)));
    this.boingClock = time;
    this.drawHazes(ctx, world, x0, y0, x1, y1, shakeX, shakeY, time);
    this.drawCones(ctx, world, x0, y0, x1, y1, shakeX, shakeY, time, game.rumbleState());
    this.drawBeams(ctx, game, shakeX, shakeY, time);
    this.drawBayCharge(ctx, game, shakeX, shakeY, time);
    this.drawDockCable(ctx, game, shakeX, shakeY, time);

    // Aim highlight and crack overlay.
    // A finger the drill assist redirected: the box marks the block that is really being dug.
    const box = game.assistTile ?? aim;
    if (box) {
      const near = this.reachable(game, box);
      ctx.strokeStyle = near ? 'rgba(54,224,232,0.9)' : 'rgba(255,255,255,0.25)';
      ctx.lineWidth = Math.max(1, scale / 2);
      ctx.strokeRect(this.sx(box.tx, shakeX) + 0.5, this.sy(box.ty, shakeY) + 0.5, ts - 1, ts - 1);
    }
    this.aimBoxAt = box;
    this.lockDrawn = !!game.lock;
    if (game.lock) drawLock(ctx, this.sx(game.lock.x, shakeX), this.sy(game.lock.y, shakeY), ts, scale, time);
    this.drawRoomOutline(ctx, game, aim, shakeX, shakeY, time);
    if (game.mining) {
      const m = game.mining;
      const dx = this.sx(m.tx, shakeX);
      const dy = this.sy(m.ty, shakeY);
      // Darken a little as it weakens, then draw the staged crack in art pixels: a dark seam with a
      // light lip on its lower right (top-left light, docs/ART.md), growing from one impact point.
      ctx.fillStyle = `rgba(0,0,0,${(m.progress * 0.3).toFixed(3)})`;
      ctx.fillRect(dx, dy, ts, ts);
      const stage = crackStage(m.progress);
      const px = digCrackPixels(m.tx, m.ty, stage);
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      for (const [cx, cy] of px) ctx.fillRect(dx + (cx + 1) * scale, dy + (cy + 1) * scale, scale, scale);
      ctx.fillStyle = 'rgba(8,6,12,0.85)';
      for (const [cx, cy] of px) ctx.fillRect(dx + cx * scale, dy + cy * scale, scale, scale);
      this.crackShown = stage;
    }

    // Player and mining beam.
    const b = game.body;
    const px = this.sx(b.x, shakeX);
    // After an auto-step the body rises over ~0.1 s instead of popping up a whole tile.
    const lift = game.stepLift;
    // Floor slope caps are drawn diagonals: the feet follow them (render only; the sim floor stays square).
    const solidAt = (x: number, y: number): boolean => world.isSolid(x, y);
    let room = 2;
    for (let k = 0; k <= 2; k++) {
      if (solidAt(Math.floor(b.x), Math.floor(b.y) + k)) {
        room = Math.floor(b.y) + k - b.y;
        break;
      }
    }
    const sinkTarget = b.onGround && !game.riding ? slopeSink((x, y) => world.get(x, y), b.x, b.y, (x, y) => world.edits.has(y * world.w + x)) : game.riding ? 0 : null;
    this.footSink = nextSink(this.footSink, sinkTarget, b.vy, Math.max(0, room), dtFrame);
    const py = Math.round(this.sy(b.y + Math.max(stepEase(lift), this.footSink), shakeY));
    if (game.mining) {
      const hx = px + game.facing * 5 * scale;
      const hy = py - 14 * scale;
      const ex = this.sx(game.mining.tx + 0.5, shakeX);
      const ey = this.sy(game.mining.ty + 0.5, shakeY);
      const [hr, hg, hb] = heatColor(game.heat);
      ctx.strokeStyle = `rgba(${hr},${hg},${hb},${0.55 + 0.35 * Math.sin(time * 40)})`;
      ctx.lineWidth = scale * 1.5;
      ctx.beginPath();
      ctx.moveTo(hx, hy);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(200,255,255,0.9)';
      ctx.lineWidth = scale * 0.6;
      ctx.stroke();
    }
    for (const g of game.hazards.gas) {
      const gx = this.sx(g.x, shakeX);
      const gy = this.sy(g.y, shakeY);
      if (gx < -g.r * ts || gx > this.w + g.r * ts) continue;
      const grad = ctx.createRadialGradient(gx, gy, 0, gx, gy, g.r * ts);
      grad.addColorStop(0, 'rgba(120,255,90,0.38)');
      grad.addColorStop(1, 'rgba(120,255,90,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(gx - g.r * ts, gy - g.r * ts, g.r * 2 * ts, g.r * 2 * ts);
    }
    for (const f of game.fallers) {
      const fx = this.sx(f.x, shakeX);
      const fy = this.sy(f.y, shakeY);
      const acid = f.kind === 'acid';
      if (f.warn > 0) {
        // Telegraph: pulsing marker and a faint line down to the floor.
        const pulse = 0.5 + 0.5 * Math.sin(f.warn * 24);
        ctx.fillStyle = acid ? `rgba(140,255,70,${0.4 + 0.5 * pulse})` : `rgba(255,200,80,${0.4 + 0.5 * pulse})`;
        ctx.beginPath();
        ctx.arc(fx, fy, ts * (acid ? 0.18 : 0.35) * (1 + 0.3 * pulse), 0, Math.PI * 2);
        ctx.fill();
        if (!acid) {
          ctx.fillStyle = `rgba(255,200,80,${0.15 * pulse})`;
          ctx.fillRect(fx - ts * 0.35, fy, ts * 0.7, ts * 6);
        }
      } else {
        ctx.fillStyle = acid ? '#8aff4a' : '#8b7f72';
        const r = ts * (acid ? 0.14 : 0.32);
        ctx.fillRect(fx - r, fy - r * (acid ? 2.2 : 1), r * 2, r * (acid ? 2.2 : 2));
      }
    }
    const getTile = (x: number, y: number): number => world.get(x, y);
    const builtAt = (x: number, y: number): boolean => world.edits.has(y * world.w + x);
    if (this.enemySinks.size > game.enemies.length * 2 + 8) {
      const alive = new Set(game.enemies.map((en) => en.id));
      for (const id of this.enemySinks.keys()) if (!alive.has(id)) this.enemySinks.delete(id);
    }
    this.mimicsShown = { hidden: 0, gaping: 0, opening: 0 };
    this.shadowsShown = 0;
    for (const e of game.enemies) {
      const d = ENEMIES[e.kind];
      const ex = this.sx(e.x, shakeX);
      // Walkers follow floor slope caps like the player (render only); flyers never sink.
      const sink = d.flying ? 0 : this.enemySink(e.id, getTile, builtAt, e.x, e.y, e.vy, dtFrame);
      // After an auto-step the drawn body eases up from the old floor instead of popping.
      const ey = this.sy(e.y + Math.max(stepEase(e.lift ?? 0), sink), shakeY);
      const w = d.halfW * 2 * ts;
      const h = d.h * ts;
      if (!e.buried && !e.disguised) this.drawFootShadow(ctx, e.x, e.y, ey, d.halfW * ts, shakeX, shakeY, (x, y) => world.isSolid(x, y));
      if (e.raid) {
        // Raiders carry a red war-glow and a bobbing chevron so they read as tonight's wave.
        ctx.fillStyle = 'rgba(255,60,50,0.22)';
        ctx.beginPath();
        ctx.arc(ex, ey - h / 2, Math.max(w, h) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      const hit = hitSquash(e.iframes);
      // Hoppers crouch for 0.4 s before each leap (sim-timed telegraph); a hit squash wins over it.
      const crouch = hit.sx === 1 && e.vy === 0 ? (crouchSquash(Math.max(hopWindup(e.kind, e.age, e.phase), leapWindup(e))) ?? rearScale(slamWindup(e))) : null;
      // A nest puffs up and shudders before it hatches; spent, it sags.
      const bloat = d.nest && hit.sx === 1 ? nestScale(nestSwell(e), nestSpent(e), this.reduceFlash ? 0 : time) : null;
      const spores = d.puffer && hit.sx === 1 ? pufferScale(puffSwell(e), e.cloudT !== undefined, this.reduceFlash ? 0 : time) : null;
      const stoke = d.lob && hit.sx === 1 ? lobberScale(stokeShare(e)) : null;
      const sq = bloat ?? spores ?? stoke ?? crouch ?? hit;
      const blink = !this.reduceFlash && d.fuse !== undefined && fuseFlash(e.fuseT, d.fuse.fuse);
      // Under the sand a worm is only its wake (drawFoeSigns).
      if (e.buried && d.sand) continue;
      // A borer inside the rock is only a faint shape under its dust mound (drawFoeSigns).
      if (e.buried) ctx.globalAlpha = 0.3;
      // A lunging worm pulls its long body out behind it.
      if (d.water) drawEelBody(ctx, ex, ey - h / 2, ts, scale, e.dir, this.reduceFlash ? 0 : time, e.id, e.dry === true);
      if (d.sand && e.leaping) drawWormBody(ctx, ex, ey - h / 2, ts, scale, e.vx, e.vy);
      if (e.disguised) {
        const lift = lidLift(mimicTwitch(e.age, e.phase));
        drawDisguise(ctx, this.decor.chest, this.sx(e.x - 0.5, shakeX), this.sy(e.y - 1, shakeY), ts, lift);
        this.mimicsShown.hidden++;
        if (lift > 0) this.mimicsShown.gaping++;
        // No bar, no "!" and no rim: anything extra would give the disguise away.
        continue;
      }
      if (e.revealT !== undefined) {
        // Sprung: it rears up and rattles while the lid swings open.
        const k = e.revealT / MIMIC.reveal;
        const jit = this.reduceFlash ? 0 : Math.round(Math.sin(time * 55)) * scale;
        this.mimicsShown.opening++;
        ctx.save();
        ctx.translate(ex + jit, ey);
        ctx.scale(1, 0.7 + 0.45 * Math.min(1, k * 2));
        drawEnemySprite(ctx, e.kind, 0, 0, scale * ENEMY_SCALE, e.dir, 0, false, false, this.ambientAt(e.y));
        ctx.restore();
      } else if (e.hang) {
        // Upside down on the roof, trembling before it lets go.
        const jit = e.dropT !== undefined && !this.reduceFlash ? Math.round(Math.sin(time * 60)) * scale : 0;
        ctx.save();
        ctx.translate(ex + jit, ey - h);
        ctx.scale(1, -1);
        drawEnemySprite(ctx, e.kind, 0, 0, scale * ENEMY_SCALE, e.dir, e.dropT !== undefined ? time * 3 : 0, !this.reduceFlash && e.iframes > HIT_SQUASH_TIME * 0.4, false, this.ambientAt(e.y));
        ctx.restore();
      } else if (sq.sx !== 1) {
        // Squash and stretch about the feet so every hit lands with weight.
        ctx.save();
        ctx.translate(ex, ey);
        ctx.scale(sq.sx, sq.sy);
        drawEnemySprite(ctx, e.kind, 0, 0, scale * ENEMY_SCALE, e.dir, time, !this.reduceFlash && e.iframes > HIT_SQUASH_TIME * 0.4, !!e.raid, this.ambientAt(e.y));
        ctx.restore();
      } else if ((d.sand || d.water) && e.leaping) {
        // The head tips along its arc: up as it bursts out, down as it dives back.
        ctx.save();
        ctx.translate(ex, ey - h / 2);
        ctx.rotate(wormTilt(e.vx, e.vy));
        drawEnemySprite(ctx, e.kind, 0, h / 2, scale * ENEMY_SCALE, e.dir, time, blink, false, this.ambientAt(e.y));
        ctx.restore();
      } else drawEnemySprite(ctx, e.kind, ex, ey, scale * ENEMY_SCALE, e.dir, time, blink, !!e.raid, this.ambientAt(e.y));
      ctx.globalAlpha = 1;
      if (e.raid) {
        const cy = ey - h - 7 * scale + Math.round(Math.sin(time * 6 + e.id) * scale);
        ctx.fillStyle = (e.chew ?? 0) > 0 && Math.floor(time * 8) % 2 ? '#ffcf4a' : '#ff4a3a';
        ctx.fillRect(ex - 2 * scale, cy, scale, scale);
        ctx.fillRect(ex - scale, cy + scale, 2 * scale, scale);
        ctx.fillRect(ex + scale, cy, scale, scale);
      }
      if (e.raid && (e.chew ?? 0) > 0) {
        // Wall HP: a bar over the block being chewed that drains as the raider gnaws through it.
        const c = chewTarget(game.world, e);
        if (c) {
          const frac = Math.min(1, (e.chew ?? 0) / chewNeed(game.world, c.x, c.y, chargeFrac(game.power.charge, game.power.cap)));
          const bx = this.sx(c.x, shakeX);
          const by = this.sy(c.y, shakeY) - 3 * scale;
          ctx.fillStyle = '#1a0d00';
          ctx.fillRect(bx, by, ts, 2 * scale);
          ctx.fillStyle = frac > 0.66 ? '#ff4a3a' : '#ffcf4a';
          ctx.fillRect(bx, by, Math.round(ts * (1 - frac)), 2 * scale);
        }
      }
      if (e.teach) {
        // A teacher (first of its kind) wears a bobbing amber "!" until its harmless first touch.
        const ty = ey - h - 9 * scale + Math.round(Math.sin(time * 5 + e.id) * scale);
        ctx.fillStyle = '#1a0d00';
        ctx.fillRect(ex - 1.5 * scale, ty - scale, 3 * scale, 7 * scale);
        ctx.fillStyle = '#ffcf4a';
        ctx.fillRect(ex - 0.5 * scale, ty, scale, 3 * scale);
        ctx.fillRect(ex - 0.5 * scale, ty + 4 * scale, scale, scale);
      }
      const full = e.maxHp ?? d.hp;
      if (e.hp < full) {
        ctx.fillStyle = '#300';
        ctx.fillRect(ex - w / 2, ey - h - 4 * scale, w, 2 * scale);
        ctx.fillStyle = '#6f6';
        ctx.fillRect(ex - w / 2, ey - h - 4 * scale, (w * Math.max(0, e.hp)) / full, 2 * scale);
      }
    }
    // Loose blocks (falling.ts): a wobbling block jitters a pixel over its own tile; falling ones draw free.
    for (const fw of game.fallWarns) {
      const jx = Math.round(Math.sin(time * 47 + fw.x) * 1.2) * scale;
      const t = world.get(fw.x, fw.y);
      ctx.drawImage(this.atlas, atlasCol(0, edgeMask(getTile, fw.x, fw.y)) * TS, t * TS, TS, TS, this.sx(fw.x, shakeX) + jx, this.sy(fw.y, shakeY), ts, ts);
    }
    for (const fb of game.fallBodies) {
      const col = atlasCol(0, MASKS - 1) * TS;
      const x = this.sx(fb.x, shakeX);
      const y = this.sy(fb.y, shakeY);
      const u = ts / TS;
      for (const p of clumpPieces(fb.x, time)) ctx.drawImage(this.atlas, col + p.sx, fb.tile * TS + p.sy, p.w, p.h, x + p.dx * u, y + p.dy * u, p.w * u, p.h * u);
    }
    this.fallsShown = game.fallWarns.length + game.fallBodies.length;
    this.echoSwingShown = false;
    if (game.swing > 0) {
      // Swing trail in the weapon's own colours; a rare or epic prefix adds a rarity glow and sparkles.
      const wid = game.equipped('melee');
      const wg = wid ? GEAR[wid] : null;
      const rar = rarityOf(wid ? game.prefixOf(wid) : undefined);
      const st = swingStyle(wg?.color ?? '#78ffff', wg?.accent ?? '#e8ffff', rar, RARITY[rar].color);
      this.swingShown = st;
      this.swingSweepShown = this.drawSwing(ctx, st, rar, 1 - game.swing / SWING_TIME, game.facing, px, py - 12 * scale, scale, ts, time, 1);
    }
    if (game.echoSwingT > 0) {
      // The Echo edge's second strike: a violet ghost of the slash, left where the first one was made.
      const at = game.echoSwingAt;
      const st = swingStyle('#b06bff', '#ff6ad5', 'common', '#ffffff');
      this.drawSwing(ctx, st, 'common', 1 - game.echoSwingT / SWING_TIME, at.dir, this.sx(at.x, shakeX), this.sy(at.y, shakeY) - 12 * scale, scale, ts * 1.12, time, 0.75);
      this.echoSwingShown = true;
    }
    // Boss: big procedural body, attack telegraph and its bolts.
    if (game.boss) this.drawBoss(ctx, game, shakeX, shakeY, time);
    // Boss bolts: a fading accent trail along their path (reads against busy backgrounds), then the bolt.
    if (game.bossBolts.length > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = BOSSES[game.boss?.id ?? 'colossus'].accent;
      for (const bb of game.bossBolts) {
        for (const p of boltTrail(bb)) {
          ctx.globalAlpha = p.a;
          ctx.beginPath();
          ctx.arc(this.sx(p.x, shakeX), this.sy(p.y, shakeY), scale * p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }
    for (const bb of game.bossBolts) {
      ctx.fillStyle = BOSSES[game.boss?.id ?? 'colossus'].eye;
      ctx.beginPath();
      ctx.arc(this.sx(bb.x, shakeX), this.sy(bb.y, shakeY), scale * 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(this.sx(bb.x, shakeX) - scale, this.sy(bb.y, shakeY) - scale, scale * 2, scale * 2);
    }
    // Pet companion.
    const petId = game.equipped('pet');
    this.petSwim = 'dry';
    if (petId) {
      const u = scale;
      // Swimming: a pet that trails the player into a pool paddles (petfx.ts) instead of hovering.
      const pcx = Math.floor(game.pet.x);
      const water = petWater(isLiquid(world.get(pcx, Math.floor(game.pet.y))), isLiquid(world.get(pcx, Math.floor(game.pet.y - 0.45))));
      const pose = petSwimPose(time, water, game.facing < 0 ? -1 : 1);
      this.petSwim = water;
      const pxp = this.sx(game.pet.x, shakeX);
      const pyp = this.sy(game.pet.y, shakeY) + pose.bob * u;
      const pg = GEAR[petId];
      const pa = this.ambientAt(game.pet.y);
      const pd = pa ? { color: ambientColor(pg.color, pa), accent: ambientColor(pg.accent, pa) } : pg;
      if (pose.bubble) {
        const b = pose.bubble;
        ctx.strokeStyle = `rgba(220,245,255,${(0.85 * b.alpha).toFixed(3)})`;
        ctx.lineWidth = Math.max(1, u * 0.6);
        ctx.strokeRect(pxp + b.dx * u - u, pyp + b.dy * u - u, u * 2, u * 2);
      }
      if (pose.wake) {
        // Wake on the surface line: two short bright dashes trailing behind.
        const sy = this.sy(Math.floor(game.pet.y), shakeY);
        ctx.fillStyle = 'rgba(230,248,255,0.75)';
        const off = pose.paddle ? u : 0;
        ctx.fillRect(pxp - game.facing * u * (6 + off) - u * 2, sy, u * 3, u);
        ctx.fillRect(pxp - game.facing * u * (10 + off) - u, sy + u, u * 2, u);
      }
      ctx.save();
      if (pose.tilt !== 0) {
        ctx.translate(pxp, pyp);
        ctx.rotate(pose.tilt);
        ctx.translate(-pxp, -pyp);
      }
      const art = PET_ART[petId as PetArtId];
      if (art) {
        const swimming = water !== 'dry';
        const rows = petRows(petId as PetArtId, time, swimming);
        const pw = art.w;
        const ph = rows.length;
        if (petId === 'glow_moth') {
          // Soft additive glow (not a flat disc) and a little glitter trailing behind.
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const g = ctx.createRadialGradient(pxp, pyp, u, pxp, pyp, u * 12);
          g.addColorStop(0, hexA(pd.accent, 0.32));
          g.addColorStop(1, hexA(pd.accent, 0));
          ctx.fillStyle = g;
          ctx.fillRect(pxp - u * 12, pyp - u * 12, u * 24, u * 24);
          for (let k = 0; k < 3; k++) {
            const ph2 = (time * 0.8 + k / 3) % 1;
            ctx.fillStyle = hexA(pd.accent, 0.8 * (1 - ph2));
            ctx.fillRect(pxp - game.facing * u * (6 + ph2 * 10) + Math.sin(time * 3 + k * 2) * u * 2, pyp + u * (2 + ph2 * 4), u, u);
          }
          ctx.restore();
        } else if (!swimming) {
          // Hover thrusters / pads flicker under the bot and the pup.
          ctx.fillStyle = hexA(pd.accent, Math.floor(time * 16) % 2 ? 0.9 : 0.5);
          const fy = pyp + (ph / 2) * u;
          if (petId === 'scout_bot') {
            ctx.fillRect(pxp - u * 3, fy, u * 2, u * (Math.floor(time * 16) % 2 ? 2 : 1));
            ctx.fillRect(pxp + u * 2, fy, u * 2, u * (Math.floor(time * 16 + 1) % 2 ? 2 : 1));
          } else {
            ctx.fillRect(pxp - u * 4, fy, u * 3, u);
            ctx.fillRect(pxp + u * 3, fy, u * 3, u);
          }
        }
        drawRows(ctx, rows, pxp - (pw / 2) * u, pyp - (ph / 2) * u, u, game.facing < 0, pw, undefined, petPalette(pd.color, pd.accent));
      }
      ctx.restore();
    }
    this.drawFieldDrones(ctx, game, shakeX, shakeY, time);
    this.drawNpcs(ctx, game, shakeX, shakeY, time);
    this.drawMerchant(ctx, game, shakeX, shakeY, time);
    // Back gear and vehicles behind / under the player.
    const veh = game.vehicle;
    const eq = (slot: 'head' | 'body' | 'feet' | 'back'): [string, string] | undefined => {
      const id = game.equipped(slot);
      return id ? [GEAR[id].color, GEAR[id].accent] : undefined;
    };
    const back = game.equipped('back');
    if (back === 'glider' && game.gliding) {
      ctx.fillStyle = GEAR.glider.color;
      ctx.beginPath();
      ctx.moveTo(px - 18 * scale, py - 14 * scale);
      ctx.lineTo(px, py - 20 * scale);
      ctx.lineTo(px + 18 * scale, py - 14 * scale);
      ctx.lineTo(px, py - 17 * scale);
      ctx.fill();
    }
    if (back === 'jetpack') {
      ctx.fillStyle = GEAR.jetpack.color;
      ctx.fillRect(px - game.facing * 7 * scale - 2 * scale, py - 15 * scale, 4 * scale, 7 * scale);
      if (game.jetting && !veh) {
        ctx.fillStyle = Math.floor(time * 30) % 2 ? '#ffcf4a' : '#ff7a3c';
        ctx.fillRect(px - game.facing * 7 * scale - 1.5 * scale, py - 8 * scale, 3 * scale, (3 + (Math.floor(time * 40) % 3)) * scale);
      }
    }
    const rp = game.ridePaint;
    const rideRemap = (id: VehicleSpriteId): Record<string, string> | undefined => vehicleRemap(id, rp ? [rp.c1, rp.c2] : undefined);
    // Vehicle body language: ground vehicles tilt to the slope under their wheels, fliers pitch with
    // their climb, and a hard landing squashes the suspension. Applied to the vehicle and its pilot.
    const vt = veh ? this.vehiclePose(game, veh, dtFrame) : { tilt: 0, squash: 0 };
    this.vehPose = veh ? vt : null;
    const vehXf = (): void => {
      if (!veh) return;
      ctx.translate(px, py);
      ctx.rotate(vt.tilt);
      ctx.scale(1 + vt.squash * 0.5, 1 - vt.squash);
      ctx.translate(-px, -py);
    };
    let hullOver: { clipY: number; floorY: number; draw: () => void } | null = null;
    if (veh === 'hoverbike' || veh === 'sky_jet' || veh === 'cargo_lifter' || veh === 'buggy' || veh === 'drill_tank') {
      const vd = VEHICLES[veh];
      if (veh === 'hoverbike') {
        // Soft hover field on the ground under the pads.
        ctx.fillStyle = 'rgba(54,224,232,0.22)';
        ctx.fillRect(px - 11 * scale, py + 2 * scale, 22 * scale, 2 * scale);
      }
      const bob = veh === 'sky_jet' || veh === 'cargo_lifter' ? Math.round(Math.sin(time * 5)) * 0.5 : 0;
      const ground = veh === 'buggy' || veh === 'drill_tank';
      // Wheels and treads turn with the distance rolled, so they match the ground speed.
      if (ground) this.wheelDist += Math.abs(b.vx) * dtFrame;
      const moving = wheelSpinTime(this.wheelDist);
      // Ground vehicles are drawn larger so the pilot sits inside, not on top of a toy.
      const vs = ground ? scale * VEHICLE_ART_SCALE : scale;
      // A loaded Cargo Lifter's crates jolt in their bays when flying fast.
      this.lastRattle = veh === 'cargo_lifter' && game.cargoFill > 0 ? cargoRattle(Math.hypot(b.vx, b.vy), time) : [];
      const drawVeh = (): void => drawRows(ctx, vehicleRows(veh, ground ? moving : time, game.jetting, game.cargoFill, this.lastRattle), px - (vd.w / 2) * vs, py - (vd.top - bob) * vs, vs, game.facing < 0, vd.w, undefined, rideRemap(veh));
      ctx.save();
      vehXf();
      drawVeh();
      ctx.restore();
      // Ground vehicles: the hull (rows below the cab) is drawn again over the pilot after the
      // player, so the pilot sits inside with only helmet and shoulders showing.
      if (ground) hullOver = { clipY: Math.round(py - (vd.top - HULL_ROW) * vs), floorY: Math.round(py - (vd.top - HULL_FLOOR[veh]) * vs), draw: drawVeh };
    }
    // The parked vehicle waits where you left it, with a hint when you are close.
    const parked = game.riding ? null : game.parkedVehicle();
    if (parked) {
      const vd = VEHICLES[parked.id];
      const vx = this.sx(parked.x, shakeX);
      const vy = this.sy(parked.y, shakeY);
      const vs = parked.id === 'buggy' || parked.id === 'drill_tank' ? scale * VEHICLE_ART_SCALE : scale;
      drawRows(ctx, vehicleRows(parked.id, 0, false), vx - (vd.w / 2) * vs, vy - vd.top * vs, vs, false, vd.w, undefined, rideRemap(parked.id));
      if (Math.hypot(parked.x - b.x, parked.y - b.y) < 2.5) {
        ctx.fillStyle = '#ffcf4a';
        ctx.font = `bold ${Math.round(scale * 6)}px monospace`;
        ctx.textAlign = 'center';
        ctx.fillText('RIDE', vx, vy - (vd.top + 4) * vs);
      }
    }
    // Grappling rope: sags while slack, twangs on attach, two-tone with a claw at the anchor.
    if (game.hook) {
      const hk = game.hook;
      if (hk !== this.ropeHook) {
        this.ropeHook = hk;
        this.ropeT0 = time;
      }
      const age = time - this.ropeT0;
      const hy = b.y - 12 / TS;
      const pts = ropePoints(b.x, hy, hk.ax, hk.ay, hk.len, age);
      this.ropeInfo = { sag: ropeSag(Math.hypot(hk.ax - b.x, hk.ay - hy), hk.len), twang: twangAmp(age), points: pts.length };
      const trace = (): void => {
        ctx.beginPath();
        pts.forEach((p, i) => {
          const x = this.sx(p.x, shakeX);
          const y = this.sy(p.y, shakeY);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.stroke();
      };
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#2a3346';
      ctx.lineWidth = Math.max(2, scale * 1.6);
      trace();
      ctx.strokeStyle = '#d9ecf7';
      ctx.lineWidth = Math.max(1, scale * 0.7);
      trace();
      // Braid ticks so the rope reads as cord, not a laser.
      ctx.fillStyle = '#8fa6bd';
      for (let i = 1; i < pts.length - 1; i += 2) {
        ctx.fillRect(this.sx(pts[i].x, shakeX) - scale * 0.5, this.sy(pts[i].y, shakeY) - scale * 0.5, scale, scale);
      }
      // Claw: a small hub with three prongs biting into the rock.
      const ax = this.sx(hk.ax, shakeX);
      const ay = this.sy(hk.ay, shakeY);
      const ang = Math.atan2(hk.ay - hy, hk.ax - b.x);
      ctx.strokeStyle = '#c3cbd9';
      ctx.lineWidth = Math.max(1, scale * 0.8);
      for (const off of [-0.8, 0, 0.8]) {
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(ax + Math.cos(ang + off) * scale * 3, ay + Math.sin(ang + off) * scale * 3);
        ctx.stroke();
      }
      ctx.fillStyle = '#6f7a8f';
      ctx.fillRect(ax - scale * 1.5, ay - scale * 1.5, scale * 3, scale * 3);
      ctx.lineCap = 'butt';
      ctx.lineJoin = 'miter';
    } else {
      this.ropeHook = null;
      this.ropeInfo = null;
    }
    const paint = game.paint;
    const helmPaint = game.helmPaint;
    if (veh) {
      ctx.save();
      vehXf();
    }
    this.drawZiplines(ctx, game, shakeX, shakeY, time);
    if (hullOver) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(-w, -h, w * 3, hullOver.floorY + h);
      ctx.clip();
    }
    // Swimming: tilt the whole body toward the swim direction (smoothed), tread water when still.
    const swimming = game.inLiquid !== 0 && !veh && !b.onGround;
    const swimMoving = swimming && Math.hypot(b.vx, b.vy) > 1.2;
    const target = swimMoving ? swimTilt(b.vx, b.vy) : 0;
    this.swimAngle += (target - this.swimAngle) * Math.min(1, dtFrame * 8);
    if (!swimming) this.swimAngle = 0;
    const tread = swimming && !swimMoving ? Math.round(Math.sin(time * 3)) * scale : 0;
    const seated = veh === 'hoverbike' || veh === 'sky_jet' || veh === 'cargo_lifter';
    if (swimming) {
      this.drawSwimRipples(ctx, game, shakeX, shakeY, time, swimMoving);
      ctx.save();
      const pivotY = py - 12 * scale;
      ctx.translate(px, pivotY + tread);
      ctx.rotate(this.swimAngle);
      ctx.translate(-px, -pivotY);
    }
    const ambient = this.noAmbient ? null : layerAmbient(layerAt(b.y - game.world.padY));
    this.ambientShown = ambient?.k ?? 0;
    // Full armour set: a faint breathing glow in the set colour and motes rising from the boots.
    const aura = game.riding ? null : setAura(game.sets, time);
    this.setAuraShown = aura?.color ?? null;
    if (aura) this.drawSetAura(ctx, px, py, scale, aura);
    if (!veh && !swimming) this.drawFootShadow(ctx, b.x, b.y, py, 0.45 * ts, shakeX, shakeY, (x, y) => world.isSolid(x, y));
    drawPlayer(ctx, px, py + (seated ? 2 * scale : 0), scale, {
      ambient,
      swim: swimming ? { moving: swimMoving } : undefined,
      seated,
      wear: { head: eq('head'), body: eq('body'), feet: eq('feet') },
      trinkets: game.accessories.map((id) => GEAR[id].color),
      paint: paint ? [paint.c1, paint.c2] : undefined,
      helm: helmPaint ? [helmPaint.c1, helmPaint.c2] : undefined,
      facing: game.facing,
      walking: Math.abs(b.vx) > 1,
      t: time,
      airborne: !b.onGround,
      vy: b.vy,
      climbing: !!game.zip || clingPose(onLadder(game.world, b), game.wallSlide, b.onGround),
      hurt: game.iframes > 0 && (this.reduceFlash ? game.iframes > 0.3 : Math.floor(time * 20) % 2 === 0),
      swing: game.swing > 0,
      tier: game.upgrades.armor ?? 0,
      gear: playerGear(game),
      ...this.heldPose(game, time),
      scorch: (this.scorchShown = scorchK(game.scorch)),
      squash: fx.hurtLeft > 0 ? hurtSquash(fx.hurtLeft) : fx.squashLeft > 0 ? squashScale(fx.squashLeft, fx.squashPower) : stretchScale(fx.stretchLeft),
    });
    if (swimming) ctx.restore();
    this.swimInfo = swimming ? { angle: this.swimAngle, moving: swimMoving } : null;
    this.pilotTucked = hullOver !== null;
    if (hullOver) {
      ctx.restore();
      ctx.save();
      ctx.beginPath();
      ctx.rect(-w, hullOver.clipY, w * 3, h * 2);
      ctx.clip();
      hullOver.draw();
      ctx.restore();
    }
    if (veh) ctx.restore();

    this.drawPullLines(ctx, game, shakeX, shakeY, time);
    if (game.zip) drawTrolley(ctx, px, this.sy(b.y - ZIP.hang - ZIP_LIFT, shakeY), TS * scale, time);
    const offer = game.zipPrompt();
    this.zipPromptShown = !!offer;
    if (offer) drawZipPrompt(ctx, this.sx(offer.from.x + 0.5, shakeX), this.sy(offer.from.y + 0.5, shakeY), TS * scale, this.zipLabel, time);
    // Items on the ground: bobbing icons with a soft glow so they read as pickups.
    for (const d of game.drops) {
      const isz = ICON * scale * 0.7;
      const bob = Math.sin(time * 4 + d.x * 3) * scale * 1.2;
      const dx = this.sx(d.x, shakeX) - isz / 2;
      const dy = this.sy(d.y, shakeY) - isz - scale * 2 + bob;
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.beginPath();
      ctx.arc(dx + isz / 2, dy + isz / 2, isz * 0.7, 0, Math.PI * 2);
      ctx.fill();
      drawIcon(ctx, d.item, dx, dy, scale * 0.7);
      if (d.n > 1) {
        ctx.font = `bold ${Math.round(scale * 5)}px monospace`;
        ctx.fillStyle = '#fff';
        ctx.textAlign = 'left';
        ctx.fillText(`${d.n}`, dx + isz * 0.8, dy + isz);
      }
    }
    // Fishing line and bobber.
    this.iceHoles = 0;
    if (game.fishing) {
      const f = game.fishing;
      const hx = px + game.facing * 9 * scale;
      const hy = py - 15 * scale;
      const bx2 = this.sx(f.x + 0.5, shakeX);
      const dip = f.bite > 0 ? scale * 3 + Math.sin(time * 30) * scale : Math.sin(time * 3) * scale * 0.8;
      const by2 = this.sy(f.y, shakeY) + dip;
      if (f.ice) {
        // Ice fishing: a dark hole cut in the ice above the bobber, with a pale rim.
        const hx0 = this.sx(f.x + 0.2, shakeX);
        const hy0 = this.sy(f.y - 1, shakeY);
        ctx.fillStyle = '#e6f6ff';
        ctx.fillRect(hx0 - scale, hy0, ts * 0.6 + scale * 2, scale * 2);
        ctx.fillStyle = '#1a3a52';
        ctx.fillRect(hx0, hy0, ts * 0.6, ts);
        ctx.fillStyle = 'rgba(90,180,230,0.55)';
        ctx.fillRect(hx0, hy0 + ts * 0.7, ts * 0.6, ts * 0.3);
        this.iceHoles++;
      }
      ctx.strokeStyle = 'rgba(230,246,255,0.8)';
      ctx.lineWidth = Math.max(1, scale * 0.5);
      ctx.beginPath();
      ctx.moveTo(hx, hy);
      ctx.quadraticCurveTo((hx + bx2) / 2, Math.max(hy, by2) + ts * 0.8, bx2, by2);
      ctx.stroke();
      ctx.fillStyle = '#ff5a5a';
      ctx.fillRect(bx2 - scale * 1.5, by2 - scale * 3, scale * 3, scale * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(bx2 - scale * 1.5, by2 - scale, scale * 3, scale * 1.5);
      if (f.bite > 0) {
        ctx.fillStyle = '#ffcf4a';
        ctx.font = `bold ${Math.round(scale * 8)}px monospace`;
        ctx.textAlign = 'center';
        ctx.fillText('!', bx2, by2 - scale * 6);
      }
    }

    // Lava bombs: a glowing mark where each will land (brighter as it falls), then the bomb itself.
    this.marksShown = 0;
    for (const m of game.lavaBombs) {
      if (m.lx === undefined || m.ly === undefined) continue;
      const k = Math.min(1, m.life / 1.2);
      const gx = this.sx(m.lx, shakeX);
      const gy = this.sy(m.ly, shakeY);
      if (gx < -40 || gy < -40 || gx > this.w + 40 || gy > this.h + 40) continue;
      this.marksShown++;
      const u = scale;
      const blink = 0.6 + 0.4 * Math.sin(time * (10 + 10 * k));
      const hw = Math.round(5 + 4 * k);
      ctx.fillStyle = `rgba(255,${Math.round(120 + 60 * k)},40,${(0.25 + 0.45 * k * blink).toFixed(3)})`;
      ctx.fillRect(Math.round(gx / u - hw) * u, Math.round(gy / u) * u - u, hw * 2 * u, u);
      ctx.fillRect(Math.round(gx / u - hw + 2) * u, Math.round(gy / u) * u - 2 * u, (hw - 2) * 2 * u, u);
    }
    this.bombsShown = 0;
    for (const m of game.lavaBombs) {
      const mx = this.sx(m.x, shakeX);
      const my = this.sy(m.y, shakeY);
      if (mx < -50 || my < -50 || mx > this.w + 50 || my > this.h + 50) continue;
      this.bombsShown++;
      const u = scale;
      const tr = ctx.createLinearGradient(mx, my, mx - m.vx * u * 2.2, my - m.vy * u * 2.2);
      tr.addColorStop(0, 'rgba(255,160,60,0.8)');
      tr.addColorStop(1, 'rgba(120,30,10,0)');
      ctx.strokeStyle = tr;
      ctx.lineWidth = u * 4;
      ctx.beginPath();
      ctx.moveTo(mx, my);
      ctx.lineTo(mx - m.vx * u * 2.2, my - m.vy * u * 2.2);
      ctx.stroke();
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const gl = ctx.createRadialGradient(mx, my, u, mx, my, u * 14);
      gl.addColorStop(0, 'rgba(255,150,50,0.55)');
      gl.addColorStop(1, 'rgba(255,60,10,0)');
      ctx.fillStyle = gl;
      ctx.fillRect(mx - u * 14, my - u * 14, u * 28, u * 28);
      ctx.restore();
      const px = Math.round(mx / u) * u;
      const py = Math.round(my / u) * u;
      ctx.fillStyle = '#3a1a10';
      ctx.fillRect(px - 4 * u, py - 3 * u, 8 * u, 6 * u);
      ctx.fillRect(px - 3 * u, py - 4 * u, 6 * u, 8 * u);
      ctx.fillStyle = '#ff6a1a';
      ctx.fillRect(px - 3 * u, py - 3 * u, 6 * u, 6 * u);
      ctx.fillStyle = '#ffb347';
      ctx.fillRect(px - 2 * u, py - 2 * u, 4 * u, 3 * u);
      ctx.fillStyle = '#fff2c0';
      ctx.fillRect(px - u, py - 2 * u, 2 * u, 2 * u);
    }

    // Meteors: bright head with a long fading trail.
    for (const m of game.meteors) {
      const mx = this.sx(m.x, shakeX);
      const my = this.sy(m.y, shakeY);
      const g = ctx.createLinearGradient(mx, my, mx - m.vx * scale * 3, my - m.vy * scale * 3);
      g.addColorStop(0, 'rgba(255,240,180,0.95)');
      g.addColorStop(1, 'rgba(255,120,60,0)');
      ctx.strokeStyle = g;
      ctx.lineWidth = scale * 3;
      ctx.beginPath();
      ctx.moveTo(mx, my);
      ctx.lineTo(mx - m.vx * scale * 3, my - m.vy * scale * 3);
      ctx.stroke();
      ctx.fillStyle = '#fff6d0';
      ctx.fillRect(mx - scale * 2, my - scale * 2, scale * 4, scale * 4);
    }

    this.drawShimmer(ctx, shakeX, shakeY, time);

    // Dust storm haze on the surface (fades out underground).
    if (game.weather === 'dust' && game.depth < 20) {
      const k = Math.max(0, 1 - game.depth / 20);
      ctx.fillStyle = `rgba(150,110,70,${(0.45 * k).toFixed(3)})`;
      ctx.fillRect(0, 0, this.w, this.h);
      ctx.fillStyle = `rgba(220,180,130,${(0.35 * k).toFixed(3)})`;
      for (let i = 0; i < 60; i++) {
        const sx = (hash2(i, 1, 4) * this.w + time * (220 + i * 3)) % this.w;
        const sy = hash2(i, 2, 4) * this.h;
        ctx.fillRect(sx, sy, scale * 6, scale);
      }
    }

    // Particles and floating text.
    for (const p of fx.particles) {
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life / p.max + 0.2));
      ctx.fillStyle = p.color;
      const px = this.sx(p.x, shakeX);
      const py = this.sy(p.y, shakeY);
      const ps = p.size * scale;
      if (p.hollow) {
        // Air bubble: a 1 art px ring with a bright fleck, so it reads as air, not a speck.
        ctx.fillRect(px + scale, py, ps - scale * 2, scale);
        ctx.fillRect(px + scale, py + ps - scale, ps - scale * 2, scale);
        ctx.fillRect(px, py + scale, scale, ps - scale * 2);
        ctx.fillRect(px + ps - scale, py + scale, scale, ps - scale * 2);
        if (p.size >= 4) ctx.fillRect(px + scale, py + scale, scale, scale);
      } else ctx.fillRect(px, py, ps, ps);
    }
    ctx.globalAlpha = 1;
    for (const tr of fx.tracers) {
      const k = tr.life / tr.max;
      ctx.globalAlpha = Math.max(0, k);
      ctx.strokeStyle = tr.color;
      ctx.lineWidth = scale * (1 + k);
      ctx.beginPath();
      ctx.moveTo(this.sx(tr.x, shakeX), this.sy(tr.y, shakeY));
      ctx.lineTo(this.sx(tr.tx, shakeX), this.sy(tr.ty, shakeY));
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    for (const r of fx.rings) {
      const k = 1 - r.life / r.max;
      ctx.globalAlpha = Math.max(0, 1 - k);
      ctx.strokeStyle = r.color;
      ctx.lineWidth = scale * (2.5 - 1.5 * k);
      ctx.beginPath();
      const rad = Math.max(1, r.r * ts * (0.2 + 0.8 * k));
      // Flat rings (splashes) are ellipses lying on the surface.
      ctx.ellipse(this.sx(r.x, shakeX), this.sy(r.y, shakeY), rad, rad * (r.flat ?? 1), 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.font = `bold ${Math.round(scale * 5)}px ui-monospace, Menlo, Consolas, monospace`;
    ctx.textAlign = 'center';
    const small = ctx.font;
    const big = `bold ${Math.round(scale * 8)}px ui-monospace, Menlo, Consolas, monospace`;
    for (const t of fx.texts) {
      ctx.font = t.big ? big : small;
      ctx.globalAlpha = Math.max(0, Math.min(1, t.life / 0.5));
      ctx.fillStyle = '#000';
      ctx.fillText(t.text, this.sx(t.x, shakeX) + scale, this.sy(t.y, shakeY) + scale);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, this.sx(t.x, shakeX), this.sy(t.y, shakeY));
    }
    ctx.globalAlpha = 1;

    this.drawDarkness(ctx, game, px, py - 14 * scale, time, shakeX, shakeY);
    this.drawFoeSigns(ctx, game, shakeX, shakeY, time);
    this.drawHearts(ctx, game, shakeX, shakeY, time);
    this.drawWrecks(ctx, game, shakeX, shakeY, time);
    // Bolts are light sources: drawn over the darkness with an additive glow so they read in deep caves.
    this.drawBolts(ctx, game, shakeX, shakeY, time);
    this.drawMines(ctx, game, shakeX, shakeY, time);
    this.drawPods(ctx, game, shakeX, shakeY, time);
    this.drawWisps(ctx, game, shakeX, shakeY, time);
    this.drawPup(ctx, game, shakeX, shakeY, time);
    this.drawUnderwater(ctx, game);
    this.drawHurt(ctx, game, fx, time);
  }

  /** Red screen-edge vignette: flashes on a hit, beats slowly while HP is low. */
  private drawSetAura(ctx: CanvasRenderingContext2D, px: number, py: number, scale: number, aura: SetAura): void {
    const cy = py - 11 * scale;
    const r = 15 * scale;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const grad = ctx.createRadialGradient(px, cy, r * 0.2, px, cy, r);
    grad.addColorStop(0, aura.color + '00');
    grad.addColorStop(0.55, aura.color + Math.round(aura.alpha * 255).toString(16).padStart(2, '0'));
    grad.addColorStop(1, aura.color + '00');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(px, cy, r * 0.75, r, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = aura.color;
    for (const m of aura.motes) {
      ctx.globalAlpha = m.a * 0.85;
      ctx.fillRect(Math.round(px + m.dx * scale - scale / 2), Math.round(py - m.dy * scale - scale / 2), scale, scale);
    }
    ctx.restore();
  }

  /** Strength of the under-water wash, eased so bobbing at the surface does not flicker (e2e reads it). */
  underK = 0;
  private underKind: 'water' | 'acid' | 'magma' = 'water';

  private drawUnderwater(ctx: CanvasRenderingContext2D, game: Game): void {
    const under = game.headUnder && !game.riding;
    if (under) this.underKind = game.inLiquid === T.ACID_POOL ? 'acid' : game.inLiquid === T.MAGMA ? 'magma' : 'water';
    this.underK += ((under ? 1 : 0) - this.underK) * 0.15;
    if (this.underK < 0.02) return;
    const look = underwaterLook(this.underKind, this.underK, game.scrubbersOn);
    ctx.fillStyle = look.tint;
    ctx.fillRect(0, 0, this.w, this.h);
    const r = Math.hypot(this.w, this.h) / 2;
    const g = ctx.createRadialGradient(this.w / 2, this.h / 2, r * 0.3, this.w / 2, this.h / 2, r);
    g.addColorStop(0, 'rgba(2,10,26,0)');
    g.addColorStop(1, look.rim);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, this.w, this.h);
  }

  private drawHurt(ctx: CanvasRenderingContext2D, game: Game, fx: Fx, time: number): void {
    const a = softFlash(hurtVignette(fx.hurtLeft, fx.hurtPower, game.hp / Math.max(1, game.derived.maxHp), time), this.reduceFlash);
    this.lastHurtAlpha = a;
    if (a <= 0.005) return;
    const r = Math.hypot(this.w, this.h) / 2;
    const g = ctx.createRadialGradient(this.w / 2, this.h / 2, r * 0.45, this.w / 2, this.h / 2, r);
    g.addColorStop(0, 'rgba(200,20,30,0)');
    g.addColorStop(1, `rgba(200,20,30,${a.toFixed(3)})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, this.w, this.h);
  }

  /** Halo of the last player bolt drawn (e2e). */
  boltHaloShown: { color: string; radius: number } | null = null;

  /** Held weapon art for the e2e: icon id and rim colour drawn last frame. */
  heldShown: HeldArt | null = null;

  /** The equipped weapon in the hand, rimmed in its rarity colour (rare/epic). */
  private heldPose(game: Game, time: number): { held: string; heldRim?: { color: string; alpha: number } } {
    const h = heldArt(game.tool, game.equipped('melee'), game.equipped('ranged'), (id) => game.prefixOf(id), time);
    this.heldShown = h;
    // A thrown glaive has left the hand until it is caught.
    if (game.tool === 'pistol' && game.shots.some((s) => s.glaive)) return { held: '' };
    return { held: h.icon, heldRim: h.rim ? { color: h.rim, alpha: h.rimAlpha } : undefined };
  }

  /** The thrown glaive: a spinning three-tooth saw with a faint motion ring. */
  private drawGlaive(ctx: CanvasRenderingContext2D, x: number, y: number, time: number): void {
    const s = this.scale;
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = 0.25;
    ctx.strokeStyle = '#ff9a3c';
    ctx.lineWidth = s * 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, s * 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.rotate(time * 22);
    ctx.fillStyle = '#d6dde8';
    ctx.strokeStyle = '#1c2233';
    ctx.lineWidth = s;
    ctx.beginPath();
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3;
      ctx.lineTo(Math.cos(a) * s * 6.5, Math.sin(a) * s * 6.5);
      ctx.lineTo(Math.cos(a + 1) * s * 2.4, Math.sin(a + 1) * s * 2.4);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.fill();
    ctx.fillStyle = '#ff9a3c';
    ctx.fillRect(-s, -s, s * 2, s * 2);
    ctx.restore();
  }

  /** Planted mines: a flat disc with a light that blinks while arming and glows steady once live. */
  private drawMines(ctx: CanvasRenderingContext2D, game: Game, shakeX: number, shakeY: number, time: number): void {
    const scale = this.scale;
    for (const m of game.mines) {
      const x = this.sx(m.x, shakeX);
      const y = this.sy(m.y, shakeY);
      ctx.fillStyle = '#3a4350';
      ctx.fillRect(x - scale * 3, y - scale * 2, scale * 6, scale * 2.4);
      const live = m.t >= 0.7;
      ctx.fillStyle = live ? '#ff4a3a' : Math.floor(time * 14) % 2 ? '#ffd24a' : '#3a4350';
      ctx.fillRect(x - scale * 0.8, y - scale * 3, scale * 1.6, scale * 1.4);
      if (live) {
        ctx.strokeStyle = 'rgba(255,74,58,0.25)';
        ctx.beginPath();
        ctx.arc(x, y, scale * 8 * (1 + 0.05 * Math.sin(time * 6)), 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }

  /** Called wisps: a pale glowing orb with a flickering halo and a short fade at the end. */
  private drawWisps(ctx: CanvasRenderingContext2D, game: Game, shakeX: number, shakeY: number, time: number): void {
    const scale = this.scale;
    for (const w of game.wisps) {
      const x = this.sx(w.x, shakeX);
      const y = this.sy(w.y, shakeY);
      const fade = Math.max(0, Math.min(1, (25 - w.t) / 2));
      ctx.globalAlpha = 0.35 * fade;
      ctx.fillStyle = '#6ee7ff';
      const r = scale * (3.2 + Math.sin(time * 9 + w.ph * 6) * 0.5);
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
      ctx.globalAlpha = fade;
      ctx.fillStyle = '#e8fbff';
      ctx.fillRect(x - scale * 1.2, y - scale * 1.2, scale * 2.4, scale * 2.4);
    }
    ctx.globalAlpha = 1;
  }

  /** The robot pup: a small boxy body, head with a blinking eye, and wagging tail. */
  private drawPup(ctx: CanvasRenderingContext2D, game: Game, shakeX: number, shakeY: number, time: number): void {
    const p = game.pup;
    if (!p) return;
    const s = this.scale;
    const x = this.sx(p.x, shakeX);
    const y = this.sy(p.y, shakeY);
    const d = p.dir;
    ctx.fillStyle = '#8a6b3f';
    ctx.fillRect(x - s * 4, y - s * 5, s * 8, s * 4);
    const step = Math.floor(time * 12) % 2;
    ctx.fillRect(x - s * 3.5, y - s * 1.2 + step * s * 0.4, s * 1.4, s * 1.2);
    ctx.fillRect(x + s * 2, y - s * 1.2 - step * s * 0.4 + s * 0.4, s * 1.4, s * 1.2);
    ctx.fillStyle = '#c9a36b';
    ctx.fillRect(x + d * s * 3 - s * 2, y - s * 7, s * 4, s * 3.4);
    ctx.fillStyle = Math.floor(time * 3) % 7 ? '#ffe08a' : '#3a2a14';
    ctx.fillRect(x + d * s * 4 - s * 0.5, y - s * 6, s * 1.2, s * 1.2);
    ctx.fillStyle = '#8a6b3f';
    ctx.fillRect(x - d * s * 5.5, y - s * 6 + Math.sin(time * 14) * s * 0.6, s * 1.5, s * 2);
  }

  /** Planted turret pods: a stubby base with a swivel eye. */
  private drawPods(ctx: CanvasRenderingContext2D, game: Game, shakeX: number, shakeY: number, time: number): void {
    const scale = this.scale;
    for (const p of game.pods) {
      const x = this.sx(p.x, shakeX);
      const y = this.sy(p.y, shakeY);
      ctx.fillStyle = '#34465a';
      ctx.fillRect(x - scale * 3, y - scale * 2, scale * 6, scale * 2);
      ctx.fillStyle = '#4a6a8a';
      ctx.fillRect(x - scale * 1.5, y - scale * 5, scale * 3, scale * 3);
      ctx.fillStyle = Math.floor(time * 8) % 2 ? '#6ee7ff' : '#c8f6ff';
      ctx.fillRect(x - scale * 0.6, y - scale * 4, scale * 1.2, scale * 1.2);
    }
  }

  /** Player bolts: additive glow, then the tracer itself (bombs are plain shells). */
  private drawBolts(ctx: CanvasRenderingContext2D, game: Game, shakeX: number, shakeY: number, time: number): void {
    const scale = this.scale;
    const ts = TS * scale;
    ctx.globalCompositeOperation = 'lighter';
    const rid = game.equipped('ranged');
    const rar = rarityOf(rid ? game.prefixOf(rid) : undefined);
    this.boltHaloShown = null;
    for (const sh of game.shots) {
      if (sh.bomb || sh.glaive || sh.mine) continue;
      const gx = this.sx(sh.x, shakeX);
      const gy = this.sy(sh.y, shakeY);
      const halo = boltHalo(boltColor(sh, game.gear.ranged), rar, RARITY[rar].color);
      this.boltHaloShown = halo;
      const rr = ts * halo.radius;
      const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, rr);
      g.addColorStop(0, halo.color + '5a');
      g.addColorStop(1, halo.color + '00');
      ctx.fillStyle = g;
      ctx.fillRect(gx - rr, gy - rr, rr * 2, rr * 2);
    }
    ctx.globalCompositeOperation = 'source-over';
    for (const sh of game.shots) {
      const sxp = this.sx(sh.x, shakeX);
      const syp = this.sy(sh.y, shakeY);
      const len = Math.hypot(sh.vx, sh.vy) || 1;
      if (sh.glaive) {
        this.drawGlaive(ctx, sxp, syp, time);
        continue;
      }
      if (sh.bomb || sh.mine) {
        // A dark shell with a blinking fuse light.
        ctx.fillStyle = '#2b3a2a';
        ctx.beginPath();
        ctx.arc(sxp, syp, scale * 2.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = Math.floor(time * 12) % 2 ? '#ff5a5a' : '#ffd24a';
        ctx.fillRect(sxp - scale * 0.6, syp - scale * 2.8, scale * 1.4, scale * 1.4);
        continue;
      }
      // Glowing tracer: a soft wide halo, a coloured body and a white-hot head (colour says what the bolt does).
      const col = boltColor(sh, game.gear.ranged);
      const tail = ts * (sh.pierce ? 1.5 : 1.05);
      const tx0 = sxp - (sh.vx / len) * tail;
      const ty0 = syp - (sh.vy / len) * tail;
      ctx.lineCap = 'round';
      ctx.globalAlpha = 0.28;
      ctx.strokeStyle = col;
      ctx.lineWidth = scale * 5;
      ctx.beginPath();
      ctx.moveTo(tx0, ty0);
      ctx.lineTo(sxp, syp);
      ctx.stroke();
      ctx.globalAlpha = 1;
      const grad = ctx.createLinearGradient(tx0, ty0, sxp, syp);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, col);
      ctx.strokeStyle = grad;
      ctx.lineWidth = scale * 2;
      ctx.beginPath();
      ctx.moveTo(tx0, ty0);
      ctx.lineTo(sxp, syp);
      ctx.stroke();
      ctx.lineCap = 'butt';
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(sxp - scale, syp - scale, scale * 2, scale * 2);
    }
  }

  /** Static art of one tile (cached in chunks): back wall, block, decor, lichen. */
  private drawTile(ctx: CanvasRenderingContext2D, world: Game['world'], tx: number, ty: number, dx: number, dy: number, ts: number, scale: number): void {
    const t = world.tiles[ty * world.w + tx];
    const get = (x: number, y: number): number => world.get(x, y);
    if (t === T.AIR) {
      this.drawBack(ctx, world, tx, ty, dx, dy, ts);
      if (get(tx, ty - 1) === T.RUIN) this.drawRuinHang(ctx, world, tx, ty, dx, dy, ts, scale);
      return;
    }
    if (t === T.TORCH) {
      // Flame flickers: drawn each frame by drawDynamic, only the wall is cached.
      this.drawBack(ctx, world, tx, ty, dx, dy, ts);
      return;
    }
    if (t === T.LADDER) {
      this.drawBack(ctx, world, tx, ty, dx, dy, ts);
      this.drawLadder(ctx, dx, dy, ts);
      return;
    }
    if (t === T.WINDOW) {
      // The pane shows the live sky: drawn each frame by drawDynamic.
      this.drawBack(ctx, world, tx, ty, dx, dy, ts);
      return;
    }
    if (t === T.LIFT) {
      this.drawBack(ctx, world, tx, ty, dx, dy, ts);
      this.drawLiftShaft(ctx, dx, dy, ts);
      return;
    }
    if (t === T.PLATFORM) {
      this.drawBack(ctx, world, tx, ty, dx, dy, ts);
      ctx.fillStyle = '#9fb0c8';
      ctx.fillRect(dx, dy, ts, Math.max(2, ts * 0.22));
      ctx.fillStyle = '#55627a';
      ctx.fillRect(dx, dy + Math.max(2, ts * 0.22), ts, Math.max(1, ts * 0.08));
      return;
    }
    if (t === T.ZIP) {
      this.drawBack(ctx, world, tx, ty, dx, dy, ts);
      drawAnchor(ctx, dx, dy, ts);
      return;
    }
    if (t === T.PLATE) {
      this.drawBack(ctx, world, tx, ty, dx, dy, ts);
      const down = this.platesDown.has(ty * world.w + tx);
      const sink = down ? ts * 0.08 : 0;
      ctx.fillStyle = '#6a5418';
      ctx.fillRect(dx + ts * 0.08, dy + ts * 0.78, ts * 0.84, ts * 0.22);
      ctx.fillStyle = down ? '#8fe86a' : '#e8c64a';
      ctx.fillRect(dx + ts * 0.12, dy + ts * 0.72 + sink, ts * 0.76, ts * 0.12 - sink * 0.5);
      ctx.fillStyle = down ? '#d8ffb0' : '#ff5a2a';
      ctx.fillRect(dx + ts * 0.44, dy + ts * 0.72 + sink, ts * 0.12, ts * 0.06);
      return;
    }
    if (t === T.TDOOR_OPEN) {
      this.drawBack(ctx, world, tx, ty, dx, dy, ts);
      const left = Math.min(1, (this.tdoors.get(ty * world.w + tx) ?? 0) / TDOOR_OPEN_S);
      ctx.fillStyle = '#3a4a2a';
      ctx.fillRect(dx, dy, ts * 0.14, ts);
      ctx.fillStyle = left > 0.3 ? '#8fe86a' : '#ff8a4a';
      ctx.fillRect(dx + ts * 0.02, dy + ts * (1 - left), ts * 0.1, ts * left);
      return;
    }
    if (t === T.SGATE || t === T.SGATE_OPEN) {
      const open = t === T.SGATE_OPEN;
      this.drawBack(ctx, world, tx, ty, dx, dy, ts);
      ctx.fillStyle = open ? '#3a4a2a' : '#5a6a7a';
      ctx.fillRect(dx, dy, ts * 0.14, ts);
      ctx.fillRect(dx + ts * 0.86, dy, ts * 0.14, ts);
      if (!open) for (let i = 0; i < 3; i++) ctx.fillRect(dx + ts * (0.2 + i * 0.25), dy, ts * 0.12, ts);
      ctx.fillStyle = open ? '#8fe86a' : '#ff5a2a';
      ctx.fillRect(dx + ts * 0.42, dy + ts * 0.42, ts * 0.16, ts * 0.16);
      return;
    }
    if (t === T.SPIKES) {
      this.drawBack(ctx, world, tx, ty, dx, dy, ts);
      this.drawSpikes(ctx, dx, dy, ts);
      return;
    }
    if (t === T.STRAP) {
      this.drawBack(ctx, world, tx, ty, dx, dy, ts);
      const sprung = this.signalsLit.has(ty * world.w + tx);
      ctx.fillStyle = '#6b5420';
      ctx.fillRect(dx, dy + ts * 0.8, ts, ts * 0.2);
      ctx.fillStyle = sprung ? '#ff6a4a' : '#d9b25a';
      const h = sprung ? ts * 0.7 : ts * 0.3;
      for (let i = 0; i < 4; i++) {
        const x = dx + ts * (0.06 + i * 0.25);
        ctx.beginPath();
        ctx.moveTo(x, dy + ts * 0.8);
        ctx.lineTo(x + ts * 0.11, dy + ts * 0.8 - h);
        ctx.lineTo(x + ts * 0.22, dy + ts * 0.8);
        ctx.fill();
      }
      return;
    }
    if (t === T.JUMP_PAD) {
      this.drawBack(ctx, world, tx, ty, dx, dy, ts);
      this.drawJumpPad(ctx, dx, dy, ts, 0);
      return;
    }
    if (t === T.PAD) {
      // Riveted steel deck with hazard ends and a landing ring (padfx); runway lights are per frame.
      const run = padRun((k) => get(tx + k, ty) === T.PAD);
      drawRows(ctx, padDeckRows(run.i, run.n), dx, dy, ts / 16, false, 16, undefined, PAD_PAL);
      return;
    }
    const art = furnitureArt(t, wideSide(world, tx, ty));
    if (art) {
      this.drawBack(ctx, world, tx, ty, dx, dy, ts);
      drawRows(ctx, art.rows, dx, dy, ts / 16, false, 16, undefined, art.pal);
      return;
    }
    if (t === T.SOLAR || t === T.SMELTER || t === T.BATTERY || t === T.MINER || t === T.DRONE || t === T.TURRET) {
      this.drawBack(ctx, world, tx, ty, dx, dy, ts);
      this.drawMachine(ctx, t, dx, dy, ts);
      return;
    }
    if (t === T.WATER || t === T.ACID_POOL || t === T.MAGMA) {
      // Liquids hold levels and move every flow tick: the chunk keeps only the wall behind them and the
      // body is drawn per frame at its real level (drawLiquid, drawMagma).
      this.drawBack(ctx, world, tx, ty, dx, dy, ts);
      return;
    }
    if (t === T.SPRINKLER || t === T.POT || isCropTile(t)) {
      this.drawBack(ctx, world, tx, ty, dx, dy, ts);
      // Crops sway and sprinklers spray: drawn each frame by drawDynamic.
      if (t === T.POT) drawCropTile(ctx, t, dx, dy, ts, false, false, true);
      return;
    }
    if (t === T.SAPLING) {
      this.drawBack(ctx, world, tx, ty, dx, dy, ts);
      const u = ts / 16;
      const leaf = ['#9fd36a', '#5fe0e0', '#d8b8ff', '#c9a35a', '#7fa8b8'][world.biome[tx] ?? 0] ?? '#9fd36a';
      ctx.fillStyle = '#6b4a2e';
      ctx.fillRect(dx + 7 * u, dy + 7 * u, 2 * u, 9 * u);
      ctx.fillStyle = leaf;
      ctx.fillRect(dx + 3 * u, dy + 6 * u, 4 * u, 3 * u);
      ctx.fillRect(dx + 9 * u, dy + 4 * u, 4 * u, 3 * u);
      ctx.fillRect(dx + 6 * u, dy + 2 * u, 4 * u, 4 * u);
      ctx.fillStyle = '#14181f';
      ctx.fillRect(dx + 5 * u, dy + 15 * u, 6 * u, u);
      return;
    }
    if (t === T.GARAGE) {
      // Garage bay: a roll-up door panel with a glowing control light.
      this.drawBack(ctx, world, tx, ty, dx, dy, ts);
      const u = ts / 16;
      ctx.fillStyle = '#14181f';
      ctx.fillRect(dx, dy, ts, ts);
      ctx.fillStyle = '#5d6a80';
      ctx.fillRect(dx + u, dy + u, ts - 2 * u, ts - 2 * u);
      ctx.fillStyle = '#3a4356';
      for (let r = 0; r < 4; r++) ctx.fillRect(dx + u, dy + (3 + r * 3) * u, ts - 2 * u, u);
      ctx.fillStyle = '#e8a33d';
      ctx.fillRect(dx + u, dy + u, ts - 2 * u, 2 * u);
      ctx.fillStyle = '#36e0e8';
      ctx.fillRect(dx + 12 * u, dy + 5 * u, 2 * u, 2 * u);
      return;
    }
    if (t === T.TERMINAL) {
      this.drawBack(ctx, world, tx, ty, dx, dy, ts);
      const u = ts / 16;
      ctx.fillStyle = '#14181f';
      ctx.fillRect(dx + 2 * u, dy + 2 * u, 12 * u, 14 * u);
      ctx.fillStyle = '#3d4152';
      ctx.fillRect(dx + 3 * u, dy + 3 * u, 10 * u, 12 * u);
      ctx.fillStyle = '#0b2a2c';
      ctx.fillRect(dx + 4 * u, dy + 4 * u, 8 * u, 6 * u);
      ctx.fillStyle = '#36e0e8';
      for (let r = 0; r < 3; r++) ctx.fillRect(dx + 5 * u, dy + (5 + r * 2) * u, (3 + ((tx + r) % 4)) * u, u);
      ctx.fillStyle = '#ffcf4a';
      ctx.fillRect(dx + 5 * u, dy + 12 * u, 2 * u, u);
      return;
    }
    if (t === T.TRUNK || t === T.LEAVES || t === T.PLANT || t === T.CHEST) {
      this.drawBack(ctx, world, tx, ty, dx, dy, ts);
      const bio = world.biome[tx] ?? 0;
      const v2 = Math.floor(hash2(tx, ty, 7) * 4);
      if (t === T.TRUNK) {
        // Inside a canopy, foliage continues behind the trunk so crowns never split in two.
        if (get(tx - 1, ty) === T.LEAVES && get(tx + 1, ty) === T.LEAVES) {
          const m = leafMask(get, tx, ty) & ~(2 | 8);
          ctx.drawImage(this.decor.leaves, (m * LEAF_VARIANTS + (v2 % LEAF_VARIANTS)) * TS, bio * TS, TS, TS, dx, dy, ts, ts);
        }
        const below = get(tx, ty + 1);
        const kind = trunkKind(v2, below !== T.TRUNK && isBlock(below), get(tx, ty - 1) === T.TRUNK, below === T.TRUNK, get(tx - 1, ty) === T.AIR, get(tx + 1, ty) === T.AIR, hash2(tx, ty, 23));
        ctx.drawImage(this.decor.trunks, kind * TS, bio * TS, TS, TS, dx, dy, ts, ts);
        // Frost pines: needles hang in front of the upper trunk, so the crown reads as one tree.
        if (bio === B.FROST && wearsBough(get, tx, ty, T.TRUNK, T.LEAVES)) {
          // Inside a wide row the foliage closes over the bark; a bare stretch gets its own bough.
          if (get(tx - 1, ty) === T.LEAVES && get(tx + 1, ty) === T.LEAVES) {
            const m = leafMask(get, tx, ty) & ~(2 | 8);
            ctx.drawImage(this.decor.leaves, (m * LEAF_VARIANTS + (v2 % LEAF_VARIANTS)) * TS, bio * TS, TS, TS, dx, dy, ts, ts);
          } else ctx.drawImage(this.decor.boughs, (v2 % LEAF_VARIANTS) * TS, 0, TS, TS, dx, dy, ts, ts);
          this.boughsDrawn++;
        }
      }
      else if (t === T.LEAVES) {
        const m = leafMask(get, tx, ty);
        ctx.drawImage(this.decor.leaves, (m * LEAF_VARIANTS + (v2 % LEAF_VARIANTS)) * TS, bio * TS, TS, TS, dx, dy, ts, ts);
      } else if (t === T.PLANT) {
        // Plants lean in the breeze and brush aside: drawn each frame by drawDynamic.
      }
      // Chests bob: drawn each frame by drawDynamic.
      return;
    }
    if (t === T.WALL || t === T.DOOR) {
      // T.WALL is legacy (pre-v3 saves migrate it to the wall layer); still drawn if ever present.
      this.drawBack(ctx, world, tx, ty, dx, dy, ts);
      ctx.fillStyle = t === T.WALL ? '#3a4356' : '#6fa8c9';
      const inset = t === T.WALL ? 0 : ts * 0.25;
      ctx.fillRect(dx + inset, dy, ts - inset * 2, ts);
      ctx.fillStyle = t === T.WALL ? '#2f3748' : '#3d6e8a';
      ctx.fillRect(dx + inset, dy, Math.max(1, ts * 0.08), ts);
      if (t === T.DOOR) {
        ctx.fillStyle = '#ffd36b';
        ctx.fillRect(dx + ts * 0.58, dy + ts * 0.5, Math.max(2, ts * 0.1), Math.max(2, ts * 0.1));
      }
      return;
    }
    const v = Math.floor(hash2(tx, ty, 7) * VARIANTS);
    const mask = isBlock(t) ? edgeMask(get, tx, ty) : MASKS - 1;
    // Step corners on a staircase become 45 degree half-tile caps (softer hills; render only).
    const slope = mask !== 0 && mask !== MASKS - 1 ? slopeShape(get, tx, ty, (x, y) => world.edits.has(y * world.w + x)) : 0;
    if (slope) {
      this.slopesDrawn++;
      if (isCeilingSlope(slope)) this.ceilSlopesDrawn++;
    }
    // Rounded corners are transparent: show the cave wall behind them underground. A surface slope
    // shows the sky instead (its own back wall would read as a dark notch above the ground line).
    if (mask !== 0 && !(slope && !isCeilingSlope(slope) && ty <= world.surface[tx])) this.drawBack(ctx, world, tx, ty, dx, dy, ts);
    ctx.drawImage(this.atlas, atlasCol(v, slope || mask) * TS, t * TS, TS, TS, dx, dy, ts, ts);
    if (hasStrata(t) && !world.edits.has(ty * world.w + tx)) this.drawStrata(ctx, tx, ty - world.surface[tx], ty, dx, dy, ts, mask, slope, t === T.RUST || t === T.SOIL || t === T.SAND);
    if (hasTerrainVariety(t) && !slope && !world.edits.has(ty * world.w + tx)) this.drawTerrain(ctx, tx, ty, dx, dy, ts, mask);
    if (this.oreMarks && hasGlyph(t)) drawGlyph(ctx, t, dx, dy, ts);
    if (t === T.RUIN) this.drawRuinWeather(ctx, world, tx, ty, dx, dy, ts);
    if (slope) {
      if (!isCeilingSlope(slope) && ty <= world.surface[tx]) this.drawSlopeCap(ctx, world, t, v, slope, tx, dx, dy, scale);
      return;
    }
    if (t === T.ASH && !world.edits.has(ty * world.w + tx)) {
      const cv = crackAt(tx, ty, ty - world.surface[tx]);
      if (cv >= 0) {
        ctx.drawImage(this.ashCracks, cv * TS, 0, TS, TS, dx, dy, ts, ts);
        this.ashCracksDrawn++;
      }
    }
    if (mask & EDGE_N && ty <= world.surface[tx]) {
      if (growsMoss(t) && world.biome[tx] !== B.ASH) ctx.drawImage(this.moss, v * TS, 0, TS, MOSS_H, dx, dy, ts, MOSS_H * scale);
      else if (growsSnow(t)) ctx.drawImage(this.decor.snow, v * TS, 0, TS, SNOW_H, dx, dy, ts, SNOW_H * scale);
      else if (t === T.ASH) {
        ctx.drawImage(this.ashDrift, (((tx % DRIFT_VARIANTS) + DRIFT_VARIANTS) % DRIFT_VARIANTS) * TS, 0, TS, DRIFT_H, dx, dy, ts, DRIFT_H * scale);
        this.ashDriftsDrawn++;
      }
    }
  }

  /** Moss, snow or an ash drift laid along a slope cap, one art column at a time (baked into the chunk). */
  private drawSlopeCap(ctx: CanvasRenderingContext2D, world: Game['world'], t: number, v: number, slope: number, tx: number, dx: number, dy: number, scale: number): void {
    let src: HTMLCanvasElement | null = null;
    let sx = v * TS;
    let h = MOSS_H;
    if (growsMoss(t) && world.biome[tx] !== B.ASH) src = this.moss;
    else if (growsSnow(t)) {
      src = this.decor.snow;
      h = SNOW_H;
    } else if (t === T.ASH) {
      src = this.ashDrift;
      sx = (((tx % DRIFT_VARIANTS) + DRIFT_VARIANTS) % DRIFT_VARIANTS) * TS;
      h = DRIFT_H;
    }
    if (!src) return;
    for (let i = 0; i < TS; i++) {
      const top = slopeTop(slope, i, TS);
      const rows = Math.min(h, TS - top);
      if (rows > 0) ctx.drawImage(src, sx + i, 0, 1, rows, dx + i * scale, dy + top * scale, scale, rows * scale);
    }
  }

  /** Cracks and soot streaks on a ruin brick (baked into the chunk). */
  private drawRuinWeather(ctx: CanvasRenderingContext2D, world: Game['world'], tx: number, ty: number, dx: number, dy: number, ts: number): void {
    const cv = ruinCrackAt(tx, ty);
    if (cv >= 0) {
      ctx.drawImage(this.ruinCracks, cv * TS, 0, TS, TS, dx, dy, ts, ts);
      this.ruinWeather.cracks++;
    }
    const sv = sootAt(tx, ty, world.get(tx, ty - 1) === T.AIR, world.get(tx, ty - 2) === T.AIR, world.biome[tx] ?? 0);
    if (sv >= 0) {
      ctx.drawImage(this.ruinSoot, sv * TS, 0, TS, TS, dx, dy, ts, ts);
      this.ruinWeather.soot++;
    }
  }

  /** Vines (icicles in the Frozen Spires) hanging into the air cell under a ruin brick. */
  private drawRuinHang(ctx: CanvasRenderingContext2D, world: Game['world'], tx: number, ty: number, dx: number, dy: number, ts: number, scale: number): void {
    const kind = hangKind(world.biome[tx] ?? 0);
    const hv = kind ? hangAt(tx, ty) : -1;
    if (!kind || hv < 0) return;
    ctx.drawImage(kind === 'vine' ? this.ruinVines : this.ruinIcicles, hv * TS, 0, TS, HANG_H, dx, dy, ts, HANG_H * scale);
    this.ruinWeather.hang++;
  }

  /** Tone patches (4 art px cells) and the odd buried detail on natural ground (terrain.ts). */
  private drawTerrain(ctx: CanvasRenderingContext2D, tx: number, ty: number, dx: number, dy: number, ts: number, mask: number): void {
    const u = ts / 16;
    // Edge tiles have cut corner pixels: keep one art pixel clear of every side.
    const inset = mask === 0 ? 0 : u;
    const cell = TS / CELLS;
    for (let row = 0; row < CELLS; row++) {
      // Equal neighbours in a row merge into one fill.
      let from = 0;
      let tone = TONES[toneAt(tx + 0.5 / CELLS, ty + (row + 0.5) / CELLS)];
      for (let c = 1; c <= CELLS; c++) {
        const next = c < CELLS ? TONES[toneAt(tx + (c + 0.5) / CELLS, ty + (row + 0.5) / CELLS)] : null;
        if (c < CELLS && next === tone) continue;
        if (tone) {
          const x0 = Math.max(inset, from * cell * u);
          const y0 = Math.max(inset, row * cell * u);
          ctx.fillStyle = tone;
          ctx.fillRect(dx + x0, dy + y0, Math.min(ts - inset, c * cell * u) - x0, Math.min(ts - inset, (row + 1) * cell * u) - y0);
        }
        from = c;
        tone = next;
      }
    }
    const detail = mask === 0 ? detailAt(tx, ty) : null;
    if (!detail) return;
    this.terrainDetails++;
    for (const [x, y, w, h, c] of detailRects(detail, ((tx ^ ty) & 1) === 1)) {
      ctx.fillStyle = c;
      ctx.fillRect(dx + x * u, dy + y * u, w * u, h * u);
    }
  }

  /** Soil strata bands, band seams and rare buried bones / pipes in natural ground near the surface. */
  private drawStrata(ctx: CanvasRenderingContext2D, tx: number, depth: number, ty: number, dx: number, dy: number, ts: number, mask: number, slope = 0, roots = false): void {
    const sh = strataShade(depth, tx);
    const u = ts / 16;
    if (slope) {
      // Slope caps: shade only the solid wedge under the diagonal, no seam (it would float in the cut).
      if (sh.dark <= 0) return;
      ctx.fillStyle = `rgba(10,6,14,${sh.dark.toFixed(3)})`;
      const ceil = isCeilingSlope(slope);
      for (let i = 0; i < TS; i++) {
        // Skip the outline pixel on the cut: the row under it on floors, the row above it on ceilings.
        const top = ceil ? 0 : slopeTop(slope, i, TS) + 1;
        const bottom = ceil ? slopeBottom(slope, i, TS) - 1 : TS - 1;
        if (bottom >= top) ctx.fillRect(dx + i * u, dy + top * u, u, (bottom - top + 1) * u);
      }
      return;
    }
    const topsoil = topsoilShade(depth);
    const totalDark = sh.dark + topsoil;
    if (totalDark > 0) {
      ctx.fillStyle = `rgba(10,6,14,${Math.min(0.5, totalDark).toFixed(3)})`;
      if (mask === 0) ctx.fillRect(dx, dy, ts, ts);
      else {
        // Edge tiles have cut (transparent) corner pixels: a cross shape keeps the overlay off them.
        ctx.fillRect(dx, dy + u, ts, ts - 2 * u);
        ctx.fillRect(dx + u, dy, ts - 2 * u, u);
        ctx.fillRect(dx + u, dy + ts - u, ts - 2 * u, u);
      }
    }
    if (sh.seam > 0) {
      ctx.fillStyle = `rgba(255,226,190,${sh.seam.toFixed(3)})`;
      ctx.fillRect(dx, dy, ts, Math.max(1, ts / 8));
    }
    if (mask !== 0) return;
    // Fine root threads give the shallow topsoil its cross-section texture (warm soil only).
    const threads = roots ? rootThreads(tx, ty, depth) : null;
    if (threads) { this.lastRootCount++; for (const [x, y, w, h, c] of threads) {
      ctx.fillStyle = c;
      ctx.fillRect(dx + x * u, dy + y * u, w * u, h * u);
    } }
    const decal = buriedDecal(tx, ty, depth);
    if (!decal) return;
    for (const [x, y, w, h, c] of decalRects(decal, ((tx + ty) & 1) === 1)) {
      ctx.fillStyle = c;
      ctx.fillRect(dx + x * u, dy + y * u, w * u, h * u);
    }
  }

  /** Machines: a solar panel on a post, and a smelter with a furnace mouth (glow is added per frame). */
  private drawMachine(ctx: CanvasRenderingContext2D, t: number, dx: number, dy: number, ts: number): void {
    const u = ts / 16;
    if (t === T.SOLAR) {
      ctx.fillStyle = '#2b3447';
      ctx.fillRect(dx + 7 * u, dy + 9 * u, 2 * u, 7 * u);
      ctx.fillStyle = '#1b2438';
      ctx.fillRect(dx + 1 * u, dy + 3 * u, 14 * u, 7 * u);
      ctx.fillStyle = '#3a8fe0';
      for (let i = 0; i < 3; i++) ctx.fillRect(dx + (2 + i * 4.3) * u, dy + 4 * u, 3.5 * u, 5 * u);
      ctx.fillStyle = '#9fd8ff';
      ctx.fillRect(dx + 2 * u, dy + 4 * u, 3.5 * u, 1 * u);
      return;
    }
    if (t === T.MINER) {
      ctx.fillStyle = '#3d4458';
      ctx.fillRect(dx + 2 * u, dy + 2 * u, 12 * u, 6 * u);
      ctx.fillStyle = '#ffd23a';
      ctx.fillRect(dx + 2 * u, dy + 2 * u, 12 * u, 1.5 * u);
      ctx.fillStyle = '#566078';
      ctx.fillRect(dx + 7 * u, dy + 8 * u, 2 * u, 6 * u);
      ctx.fillStyle = '#c9d4e8';
      ctx.fillRect(dx + 6 * u, dy + 14 * u, 4 * u, 2 * u);
      return;
    }
    if (t === T.BATTERY) {
      ctx.fillStyle = '#2b3447';
      ctx.fillRect(dx + 3 * u, dy + 3 * u, 10 * u, 13 * u);
      ctx.fillStyle = '#566078';
      ctx.fillRect(dx + 6 * u, dy + 1 * u, 4 * u, 2 * u);
      ctx.fillStyle = '#14171f';
      ctx.fillRect(dx + 5 * u, dy + 5 * u, 6 * u, 9 * u);
      return;
    }
    if (t === T.TURRET) {
      // Tripod mount and a domed housing; the barrel is drawn per frame so it can track its target.
      ctx.fillStyle = '#2b3447';
      ctx.fillRect(dx + 3 * u, dy + 14 * u, 10 * u, 2 * u);
      ctx.fillRect(dx + 7 * u, dy + 10 * u, 2 * u, 4 * u);
      ctx.fillStyle = '#161a24';
      ctx.fillRect(dx + 3 * u, dy + 5 * u, 10 * u, 6 * u);
      ctx.fillStyle = '#5d6a80';
      ctx.fillRect(dx + 4 * u, dy + 6 * u, 8 * u, 4 * u);
      ctx.fillStyle = '#8e98b0';
      ctx.fillRect(dx + 4 * u, dy + 6 * u, 8 * u, 1 * u);
      ctx.fillStyle = '#566078';
      ctx.fillRect(dx + 2 * u, dy + 15 * u, 12 * u, 1 * u);
      return;
    }
    if (t === T.DRONE) {
      ctx.fillStyle = '#3d4458';
      ctx.fillRect(dx + 1 * u, dy + 13 * u, 14 * u, 3 * u);
      ctx.fillStyle = '#566078';
      ctx.fillRect(dx + 1 * u, dy + 13 * u, 14 * u, 1 * u);
      ctx.fillStyle = '#2b3447';
      ctx.fillRect(dx + 4 * u, dy + 9 * u, 8 * u, 4 * u);
      ctx.fillStyle = '#8ad8ff';
      ctx.fillRect(dx + 6 * u, dy + 10 * u, 4 * u, 2 * u);
      return;
    }
    ctx.fillStyle = '#3d4458';
    ctx.fillRect(dx + 1 * u, dy + 3 * u, 14 * u, 13 * u);
    ctx.fillStyle = '#566078';
    ctx.fillRect(dx + 1 * u, dy + 3 * u, 14 * u, 2 * u);
    ctx.fillStyle = '#2b3140';
    ctx.fillRect(dx + 11 * u, dy + 0 * u, 3 * u, 4 * u);
    ctx.fillStyle = '#14171f';
    ctx.fillRect(dx + 4 * u, dy + 8 * u, 8 * u, 6 * u);
  }

  /** Floor spikes: a dark plate with five steel teeth, lit on the left edge. */
  /** Jump pad: a dark base, a zig-zag spring and a teal top plate; `squash` 0..1 presses the plate down. */
  private drawJumpPad(ctx: CanvasRenderingContext2D, dx: number, dy: number, ts: number, squash: number): void {
    const u = ts / 16;
    const top = Math.round(3 + squash * 6);
    ctx.fillStyle = '#161a24';
    ctx.fillRect(dx, dy + 11 * u, ts, 5 * u);
    ctx.fillStyle = '#3d4458';
    ctx.fillRect(dx + u, dy + 12 * u, ts - 2 * u, 3 * u);
    ctx.fillStyle = '#ffb03a';
    ctx.fillRect(dx + 2 * u, dy + 13 * u, 2 * u, u);
    ctx.fillRect(dx + 12 * u, dy + 13 * u, 2 * u, u);
    // Spring coil between the plate and the base.
    const coilTop = top + 3;
    const coilH = 11 - coilTop;
    ctx.fillStyle = '#c9d0e4';
    const turns = 3;
    for (let i = 0; i < turns * 2; i++) {
      const y = dy + (coilTop + (i * coilH) / (turns * 2)) * u;
      const x = dx + (i % 2 ? 4 : 6) * u;
      ctx.fillRect(x, y, 6 * u, Math.max(1, u));
    }
    ctx.fillStyle = '#161a24';
    ctx.fillRect(dx, dy + top * u, ts, 3 * u);
    ctx.fillStyle = '#36e0e8';
    ctx.fillRect(dx + u, dy + (top + 0.5) * u, ts - 2 * u, 2 * u);
    ctx.fillStyle = '#c8ffff';
    ctx.fillRect(dx + 2 * u, dy + (top + 0.5) * u, 4 * u, u);
  }

  /** Recent pad launches (cell + age), so the plate springs back over the chunk-baked rest pose. */
  private boings: { x: number; y: number; t: number }[] = [];
  /** Arrival pillar at the pad after a beam home (t in s since landing, null when idle). */
  private arrival: { x: number; y: number; t: number } | null = null;
  /** Boss-drop loot beams (feet at x, y in tiles) in the dropped gear's colour. */
  private lootBeams: { x: number; y: number; t: number; rgb: [number, number, number]; gem: string }[] = [];
  /** e2e probe: loot beams drawn last frame. */
  lootShown = 0;

  /** Stand a loot beam over a boss drop: the column lands on the floor under (x, y). */
  lootBeamAt(game: Game, x: number, y: number, color: string, gem: string): void {
    let fy = Math.floor(y);
    for (let i = 0; i < 12 && !game.world.isSolid(Math.floor(x), fy + 1); i++) fy++;
    this.lootBeams.push({ x: Math.floor(x) + 0.5, y: fy + 1, t: 0, rgb: hexRgb(color), gem });
  }
  private beamClock = 0;
  /** e2e probes: arrivals started and the alpha of the last beam drawn (charge or arrival). */
  beamsArrived = 0;
  lastBeam = 0;

  /** Start the arrival pillar at the pad (feet at x, y in tiles). */
  beamArrive(x: number, y: number): void {
    this.arrival = { x, y, t: 0 };
    this.beamsArrived++;
    // A teleport is a cut: snap the camera to the pad so the pillar lands on screen, not mid-pan.
    this.snapped = false;
  }

  /** Charging column over the player while recall runs, and the arrival pillar at the pad. */
  private drawBeams(ctx: CanvasRenderingContext2D, game: Game, shakeX: number, shakeY: number, time: number): void {
    const dt = Math.min(0.1, Math.max(0, time - this.beamClock));
    this.beamClock = time;
    this.lastBeam = 0;
    const p = game.recallT > 0 ? game.recallT / RECALL_TIME : 0;
    if (p > 0) this.drawBeam(ctx, game.body.x, game.body.y, chargeBeam(p), shakeX, shakeY, time);
    if (this.arrival) {
      this.arrival.t += dt;
      const shape = arrivalBeam(this.arrival.t);
      if (shape.alpha <= 0) this.arrival = null;
      else this.drawBeam(ctx, this.arrival.x, this.arrival.y, shape, shakeX, shakeY, time);
    }
    this.lootShown = 0;
    for (const lb of this.lootBeams) {
      lb.t += dt;
      const shape = lootBeam(lb.t);
      if (shape.alpha <= 0) continue;
      this.lootShown++;
      this.drawBeam(ctx, lb.x, lb.y, shape, shakeX, shakeY, time, lb.rgb);
      this.drawLootGem(ctx, lb.x, lb.y, lb.t, shape.alpha, lb.gem, lb.rgb, shakeX, shakeY);
    }
    this.lootBeams = this.lootBeams.filter((lb) => lootBeam(lb.t).alpha > 0);
  }

  /** The trinket at the base of a loot beam: a bobbing diamond gem with a white glint. */
  private drawLootGem(ctx: CanvasRenderingContext2D, x: number, y: number, t: number, alpha: number, gem: string, rgb: [number, number, number], shakeX: number, shakeY: number): void {
    const ts = TS * this.scale;
    const cx = this.sx(x, shakeX);
    const cy = this.sy(y, shakeY) - ts * (0.9 + 0.15 * Math.sin(t * 4));
    const r = ts * 0.32;
    ctx.save();
    ctx.globalAlpha = Math.min(1, alpha * 1.3);
    ctx.fillStyle = `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
    ctx.beginPath();
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx + r * 0.75, cy);
    ctx.lineTo(cx, cy + r);
    ctx.lineTo(cx - r * 0.75, cy);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = gem;
    ctx.fillRect(Math.round(cx - r * 0.2), Math.round(cy - r * 0.5), Math.max(2, Math.round(r * 0.4)), Math.max(2, Math.round(r * 0.5)));
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(Math.round(cx - r * 0.45), Math.round(cy - r * 0.25), Math.max(1, Math.round(this.scale)), Math.max(1, Math.round(this.scale)));
    ctx.restore();
  }

  /** Charge arcs drawn last frame and whether the bay showed its full lamp (e2e). */
  bayArcs = 0;
  bayFull = false;

  /**
   * Garage bay charging: a crackling green arc from the bay's control light to the suit while the
   * battery fills, "+" motes rising off the player; once full, the bay's light turns steady green.
   */
  /** Magnet tethers: a faint line in the magnet gear's colour from each drop being reeled in, beads sliding in. */
  /** Cables in view; the list is rebuilt a few times a second (finding anchors scans a wide window). */
  private zipCache: { at: number; key: string; cables: Cable[] } | null = null;
  /** Cables drawn last frame and whether a ride prompt showed (debug/e2e). */
  zipCount = 0;
  zipPromptShown = false;
  /** Prompt text over an anchor; main sets it from the key binding or touch mode. */
  zipLabel = 'E RIDE';

  /** Bodies drawn with a contact shadow this frame (e2e reads it). */
  shadowsShown = 0;

  /** Soft ellipse on the floor under a body (footshadow.ts); on the ground it sits at the drawn feet. */
  private drawFootShadow(ctx: CanvasRenderingContext2D, x: number, feetY: number, drawnFeet: number, halfW: number, shakeX: number, shakeY: number, isSolid: (x: number, y: number) => boolean): void {
    const gap = groundGap(isSolid, x, feetY);
    const s = contactShadow(gap, halfW);
    if (!s || gap === null) return;
    const gy = gap < 0.05 ? drawnFeet : this.sy(feetY + gap, shakeY);
    ctx.fillStyle = `rgba(0,0,0,${s.alpha.toFixed(3)})`;
    ctx.beginPath();
    // Centre a little below the surface line so most of it lands on the ground face, not the backdrop.
    const ry = Math.max(1, 2 * this.scale);
    ctx.ellipse(this.sx(x, shakeX), gy + ry * 0.5, s.rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    this.shadowsShown++;
  }

  private drawZiplines(ctx: CanvasRenderingContext2D, game: Game, shakeX: number, shakeY: number, time: number): void {
    const ts = TS * this.scale;
    const hw = Math.ceil(this.w / 2 / ts) + 1;
    const hh = Math.ceil(this.h / 2 / ts) + 1;
    const cx = Math.floor(this.camX);
    const cy = Math.floor(this.camY);
    const key = `${game.world.seed},${cx >> 2},${cy >> 2},${hw},${hh}`;
    let c = this.zipCache;
    if (!c || c.key !== key || time - c.at > 0.25 || time < c.at) c = this.zipCache = { at: time, key, cables: cablesNear(game.world, cx - hw, cy - hh, cx + hw, cy + hh) };
    this.zipCount = c.cables.length;
    for (const { a, b } of c.cables) {
      // Dropped at once when either end is mined, without waiting for the next rebuild.
      if (game.world.get(a.x, a.y) !== T.ZIP || game.world.get(b.x, b.y) !== T.ZIP) continue;
      const z = game.zip;
      const ridden = !!z && [z.from, z.to].every((p) => (p.x === a.x && p.y === a.y) || (p.x === b.x && p.y === b.y));
      const ax = this.sx(a.x + 0.5, shakeX);
      const bx = this.sx(b.x + 0.5, shakeX);
      // The cable runs overhead, on a mast above each anchor, so the rider hangs beneath it.
      const ay = this.sy(a.y + 0.5 - ZIP_LIFT, shakeY);
      const by = this.sy(b.y + 0.5 - ZIP_LIFT, shakeY);
      drawMast(ctx, ax, ay, ts);
      drawMast(ctx, bx, by, ts);
      drawCable(ctx, ax, ay, bx, by, ts, time, ridden);
    }
  }

  private drawPullLines(ctx: CanvasRenderingContext2D, game: Game, shakeX: number, shakeY: number, time: number): void {
    this.pullShown = 0;
    const b = game.body;
    const full = invTotal(game.carried) >= game.derived.packCap;
    const pulled = pulledDrops(game.drops, b.x, b.y, game.gear.magnet, full);
    this.pullTint = pulled.length ? magnetTint(game.wornGear) : null;
    if (!pulled.length || !this.pullTint) return;
    const scale = this.scale;
    const tx = this.sx(b.x, shakeX);
    const ty = this.sy(b.y - 0.8, shakeY);
    ctx.save();
    ctx.strokeStyle = this.pullTint;
    ctx.fillStyle = this.pullTint;
    ctx.lineWidth = Math.max(1, scale * 0.6);
    for (const { i, k } of pulled) {
      const d = game.drops[i];
      // Start at the icon's centre (icons draw above the drop's feet).
      const sx0 = this.sx(d.x, shakeX);
      const sy0 = this.sy(d.y, shakeY) - ICON * scale * 0.35 - scale * 2;
      ctx.globalAlpha = 0.18 + 0.4 * k;
      ctx.beginPath();
      ctx.moveTo(sx0, sy0);
      ctx.lineTo(tx, ty);
      ctx.stroke();
      ctx.globalAlpha = 0.5 + 0.5 * k;
      const r = Math.max(1, scale * 0.9);
      for (const f of pullBeads(time, 3, i)) {
        ctx.fillRect(Math.round(sx0 + (tx - sx0) * f - r), Math.round(sy0 + (ty - sy0) * f - r), r * 2, r * 2);
      }
      this.pullShown++;
    }
    ctx.restore();
  }

  private apronGame: Game | null = null;
  /** Apron strips drawn this frame (e2e). */
  apronShown = 0;
  /** Apron lights drawn in the steady "docked" glow this frame (e2e). */
  apronDocked = false;

  /**
   * The open apron right of a garage carport: a hazard-striped landing strip on the floor where flyers park
   * and charge (they cannot fit under the roof), with edge lights that chase outward like a runway, or hold
   * a steady green while a flyer charges there. Drawn only over floor columns with open air above.
   */
  private drawApron(ctx: CanvasRenderingContext2D, world: Game['world'], gx: number, gy: number, shakeX: number, shakeY: number, ts: number, time: number): void {
    const u = ts / 16;
    const fy = gy + 1;
    const docked = !!this.apronGame?.bayCharging && this.apronGame.bayCharging.x === gx && this.apronGame.bayCharging.y === gy && !!this.apronGame.vstats?.flying;
    const lights = apronLights(time, APRON_TO - APRON_FROM + 1, docked);
    let drawn = 0;
    for (let c = APRON_FROM; c <= APRON_TO; c++) {
      const cx = gx + c;
      if (!world.isSolid(cx, fy) || world.get(cx, gy) !== T.AIR) continue;
      const x = this.sx(cx, shakeX);
      const y = this.sy(fy, shakeY);
      ctx.fillStyle = '#20242c';
      ctx.fillRect(x, y, ts, 3 * u);
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, ts, 3 * u);
      ctx.clip();
      ctx.fillStyle = '#e8b43d';
      for (let k = -1; k < 4; k++) {
        const sx = x + k * 4 * u;
        for (let r = 0; r < 3; r++) ctx.fillRect(sx + r * u, y + r * u, 2 * u, u);
      }
      ctx.restore();
      // Edge light at the column's outer end: a tiny post with a lamp.
      const b = lights[c - APRON_FROM];
      const lx = x + 12 * u;
      ctx.fillStyle = '#3a4356';
      ctx.fillRect(lx, y - 2 * u, u, 2 * u);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = docked ? `rgba(110,255,130,${b.toFixed(3)})` : `rgba(255,200,90,${b.toFixed(3)})`;
      ctx.fillRect(lx - u, y - 4 * u, 3 * u, 2 * u);
      if (b > 0.5) {
        ctx.fillStyle = docked ? 'rgba(110,255,130,0.18)' : 'rgba(255,200,90,0.18)';
        ctx.fillRect(lx - 3 * u, y - 6 * u, 7 * u, 6 * u);
      }
      ctx.restore();
      drawn++;
    }
    if (drawn) {
      this.apronShown++;
      if (docked) this.apronDocked = true;
    }
  }

  /** A vehicle parked under a field carport hangs on a charge cable from the bay light, a green pulse running in. */
  private drawDockCable(ctx: CanvasRenderingContext2D, game: Game, shakeX: number, shakeY: number, time: number): void {
    this.dockShown = false;
    const p = game.riding ? null : game.parkedVehicle();
    if (!p) return;
    const bay = bayAt(game.world, p.x, p.y, T.GARAGE, GARAGE_VEHICLES[p.id].flying);
    if (!bay) return;
    const u = this.scale;
    const lx = this.sx(bay.x, shakeX) + 13 * u;
    const ly = this.sy(bay.y, shakeY) + 6 * u;
    // Plug into the hull's near side, about a tile up from the wheels.
    const side = p.x >= bay.x + 0.5 ? -1 : 1;
    const vx = this.sx(p.x + side * 0.9, shakeX);
    const vy = this.sy(p.y - 0.9, shakeY);
    const { pts, pulse } = dockCable(lx, ly, vx, vy, time, 8);
    ctx.save();
    ctx.strokeStyle = '#1c2420';
    ctx.lineWidth = Math.max(1, 1.5 * u);
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.stroke();
    const k = Math.min(pts.length - 2, Math.floor(pulse * (pts.length - 1)));
    const f = pulse * (pts.length - 1) - k;
    const qx = pts[k][0] + (pts[k + 1][0] - pts[k][0]) * f;
    const qy = pts[k][1] + (pts[k + 1][1] - pts[k][1]) * f;
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = 'rgba(110,255,130,0.9)';
    ctx.fillRect(Math.round(qx - u), Math.round(qy - u), 2 * u, 2 * u);
    ctx.fillStyle = 'rgba(110,255,130,0.5)';
    ctx.fillRect(Math.round(vx - u), Math.round(vy - u), 2 * u, 2 * u);
    ctx.restore();
    this.dockShown = true;
  }

  private drawBayCharge(ctx: CanvasRenderingContext2D, game: Game, shakeX: number, shakeY: number, time: number): void {
    this.bayArcs = 0;
    this.bayFull = false;
    const bay = game.bayCharging;
    if (!bay) return;
    const u = this.scale;
    const ts = TS * u;
    const lx = this.sx(bay.x, shakeX) + 13 * u;
    const ly = this.sy(bay.y, shakeY) + 6 * u;
    const full = game.battery >= game.derived.maxBattery - 0.01;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    if (full) {
      this.bayFull = true;
      const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, ts * 0.8);
      g.addColorStop(0, `rgba(120,255,140,${(0.55 + 0.15 * Math.sin(time * 3)).toFixed(3)})`);
      g.addColorStop(1, 'rgba(120,255,140,0)');
      ctx.fillStyle = g;
      ctx.fillRect(lx - ts, ly - ts, ts * 2, ts * 2);
      ctx.restore();
      return;
    }
    const px = this.sx(game.body.x, shakeX);
    const py = this.sy(game.body.y - 1.1, shakeY);
    // Two strands: a wide faint glow and a bright core, plus a white spark at each end.
    const pts = bayArc(lx, ly, px, py, time, 9, 3 * u);
    for (const [w, col] of [[4 * u, 'rgba(90,255,120,0.28)'], [Math.max(1, u), 'rgba(210,255,200,0.95)']] as const) {
      ctx.strokeStyle = col;
      ctx.lineWidth = w;
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.stroke();
      this.bayArcs++;
    }
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(lx - u, ly - u, 2 * u, 2 * u);
    ctx.fillRect(px - u, py - u, 2 * u, 2 * u);
    for (const m of chargeMotes(time, 4)) {
      ctx.fillStyle = `rgba(140,255,150,${m.a.toFixed(3)})`;
      const mx = Math.round(px + m.dx * ts);
      const my = Math.round(this.sy(game.body.y + m.dy - 1, shakeY));
      ctx.fillRect(mx - u, my, 3 * u, u);
      ctx.fillRect(mx, my - u, u, 3 * u);
    }
    ctx.restore();
  }

  private drawBeam(ctx: CanvasRenderingContext2D, x: number, y: number, s: BeamShape, shakeX: number, shakeY: number, time: number, rgb: [number, number, number] = [54, 224, 232]): void {
    if (s.alpha <= 0) return;
    this.lastBeam = Math.max(this.lastBeam, s.alpha);
    const ts = TS * this.scale;
    const cx = this.sx(x, shakeX);
    const fy = this.sy(y, shakeY);
    const top = fy - s.height * ts;
    const half = s.half * ts;
    // The beam-home teal keeps its hand-picked highlights; other tints mix toward white.
    const teal = rgb[0] === 54 && rgb[1] === 224 && rgb[2] === 232;
    const lt = teal ? '160,250,255' : rgb.map((c) => Math.round(c + (255 - c) * 0.6)).join(',');
    const wt = teal ? '220,255,255' : rgb.map((c) => Math.round(c + (255 - c) * 0.85)).join(',');
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    // Soft halo three times the core width, fading toward the sky.
    const halo = ctx.createLinearGradient(0, top, 0, fy);
    halo.addColorStop(0, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0)`);
    halo.addColorStop(1, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${(0.35 * s.alpha).toFixed(3)})`);
    ctx.fillStyle = halo;
    ctx.fillRect(cx - half * 3, top, half * 6, fy - top);
    // Bright core with a white centre line.
    const core = ctx.createLinearGradient(0, top, 0, fy);
    core.addColorStop(0, `rgba(${lt},0)`);
    core.addColorStop(0.35, `rgba(${lt},${(0.6 * s.alpha).toFixed(3)})`);
    core.addColorStop(1, `rgba(${wt},${(0.85 * s.alpha).toFixed(3)})`);
    ctx.fillStyle = core;
    ctx.fillRect(cx - half, top, half * 2, fy - top);
    ctx.fillStyle = `rgba(255,255,255,${(0.7 * s.alpha).toFixed(3)})`;
    ctx.fillRect(cx - Math.max(1, half * 0.25), top + (fy - top) * 0.3, Math.max(2, half * 0.5), (fy - top) * 0.7);
    // Rising motes inside the column.
    const u = this.scale;
    ctx.fillStyle = `rgba(${wt},${(0.8 * s.alpha).toFixed(3)})`;
    beamMotes(time, s.height, 7).forEach((h, i) => {
      const mx = cx + Math.sin(time * 5 + i * 2.1) * half * 1.4;
      ctx.fillRect(Math.round(mx), Math.round(fy - h * ts), 2 * u, 2 * u);
    });
    // Ground ring: a flat ellipse at the feet.
    if (s.ring > 0) {
      ctx.strokeStyle = `rgba(${lt},${(0.8 * s.alpha).toFixed(3)})`;
      ctx.lineWidth = Math.max(1, u * 1.5);
      ctx.beginPath();
      ctx.ellipse(cx, fy, s.ring * ts, Math.max(2, s.ring * ts * 0.22), 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
  padsBoinged = 0;
  private boingClock = 0;
  padBoing(x: number, y: number): void {
    this.boings = this.boings.filter((b) => b.x !== x || b.y !== y).slice(-7);
    this.boings.push({ x, y, t: 0 });
    this.padsBoinged++;
  }

  /** Haze columns drawn last frame (e2e reads it). */
  hazesDrawn = 0;

  /** Spore haze over every ripe, open cap in view (sim/spores.ts `ripeCap`, render/hazefx.ts). */
  private drawHazes(ctx: CanvasRenderingContext2D, world: Game['world'], x0: number, y0: number, x1: number, y1: number, shakeX: number, shakeY: number, time: number): void {
    const ts = TS * this.scale;
    this.hazesDrawn = 0;
    for (let y = Math.max(1, y0); y <= Math.min(world.h - 1, y1 + HAZE.rise); y++) {
      for (let x = Math.max(0, x0); x <= Math.min(world.w - 1, x1); x++) {
        if (world.tiles[y * world.w + x] !== T.SPORE || world.get(x, y - 1) !== T.AIR || !ripeCap(x, y, world.seed)) continue;
        drawHaze(ctx, this.sx(x, shakeX), this.sy(y, shakeY), ts, time, x * 7 + y, this.reduceMotion);
        this.hazesDrawn++;
      }
    }
  }

  /** Living bloom hearts beat over the darkness, so the way to them reads. */
  private drawHearts(ctx: CanvasRenderingContext2D, game: Game, shakeX: number, shakeY: number, time: number): void {
    this.bloomBeats = 0;
    this.cleanseRings = 0;
    const ts = TS * this.scale;
    for (const st of game.world.structures) {
      if (st.kind !== 'bloom') continue;
      const h = heartOf(st);
      const px = this.sx(h.x, shakeX);
      const py = this.sy(h.y, shakeY);
      // Cleansers sweep while their pocket still lives, even with the heart just off screen.
      const reach = (BLOOM.maxR + CLEANSE.radius) * ts;
      if (px < -reach || py < -reach || px > ctx.canvas.width + reach || py > ctx.canvas.height + reach) continue;
      if (game.world.get(h.x, h.y) !== T.BLOOM_HEART) continue;
      for (const c of cleansersNear(game.world, h)) {
        drawCleanseRing(ctx, this.sx(c.x, shakeX), this.sy(c.y, shakeY), ts, CLEANSE.radius, time, this.reduceFlash);
        this.cleanseRings++;
      }
      drawHeartBeat(ctx, px, py, ts, heartBeat(time, game.bloomTouch, this.reduceFlash));
      this.bloomBeats++;
    }
  }

  /** Live wrecks: flecks hang in the hold and the core hums over the dark. */
  private drawWrecks(ctx: CanvasRenderingContext2D, game: Game, shakeX: number, shakeY: number, time: number): void {
    this.wrecksAdrift = 0;
    const ts = TS * this.scale;
    for (const s of game.world.structures) {
      if (s.kind !== 'orbital' || !coreAlive(game.world, s)) continue;
      const px = this.sx(s.x0 + 1, shakeX);
      const py = this.sy(s.y0 + 1, shakeY);
      const w = (s.x1 - s.x0 - 1) * ts;
      const h = (s.y1 - s.y0 - 1) * ts;
      if (px > ctx.canvas.width || py > ctx.canvas.height || px + w < 0 || py + h < 0) continue;
      // Flecks only once you can see in: they must not give the wreck away through solid rock.
      if (!game.inOrbital) continue;
      drawMotes(ctx, px, py, w, h, ts, this.reduceFlash ? 0 : time);
      const c = coreOf(s);
      drawCoreHum(ctx, this.sx(c.x, shakeX), this.sy(c.y, shakeY), ts, time, this.reduceFlash);
      this.wrecksAdrift++;
    }
  }

  private drawBoings(ctx: CanvasRenderingContext2D, game: Game, shakeX: number, shakeY: number, dt: number): void {
    if (!this.boings.length) return;
    const ts = TS * this.scale;
    for (const b of this.boings) {
      b.t += dt;
      const tile = game.world.get(b.x, b.y);
      if (tile === T.SPORE) {
        // A spore cap flattens and bulges wide, then wobbles back; a pale rim lights while it is pressed.
        const k = Math.max(0, 1 - b.t / 0.4) * Math.abs(Math.cos(b.t * 20));
        const px = this.sx(b.x, shakeX);
        const py = this.sy(b.y, shakeY);
        const press = ts * 0.3 * k;
        ctx.fillStyle = '#0b0e16';
        ctx.fillRect(px - ts * 0.12 * k, py, ts * (1 + 0.24 * k), press + 1);
        ctx.fillStyle = '#2a6a5a';
        ctx.fillRect(px - ts * 0.12 * k, py + press, ts * (1 + 0.24 * k), ts * 0.22);
        ctx.fillStyle = '#9ff5d8';
        ctx.fillRect(px - ts * 0.12 * k, py + press, ts * (1 + 0.24 * k), Math.max(2, ts * 0.06));
        continue;
      }
      if (tile !== T.JUMP_PAD) continue;
      // Pressed flat at once, then a damped wobble back to rest over ~0.4 s.
      const k = Math.max(0, 1 - b.t / 0.4);
      const squash = k * Math.abs(Math.cos(b.t * 22));
      const dx = this.sx(b.x, shakeX);
      const dy = this.sy(b.y, shakeY);
      ctx.fillStyle = '#0b0e16';
      ctx.fillRect(dx, dy, ts, ts * 0.72);
      this.drawJumpPad(ctx, dx, dy, ts, squash);
    }
    this.boings = this.boings.filter((b) => b.t < 0.4);
  }

  private drawSpikes(ctx: CanvasRenderingContext2D, dx: number, dy: number, ts: number): void {
    const u = ts / 16;
    ctx.fillStyle = '#161a24';
    ctx.fillRect(dx, dy + 13 * u, ts, 3 * u);
    ctx.fillStyle = '#3d4458';
    ctx.fillRect(dx, dy + 14 * u, ts, 2 * u);
    for (let i = 0; i < 5; i++) {
      const x = dx + (1 + i * 3) * u;
      ctx.fillStyle = '#161a24';
      ctx.fillRect(x, dy + 8 * u, 3 * u, 5 * u);
      ctx.fillStyle = '#9aa3b8';
      ctx.fillRect(x + 0.5 * u, dy + 9 * u, 2 * u, 4 * u);
      ctx.fillStyle = '#e6eeff';
      ctx.fillRect(x + 1 * u, dy + 7 * u, 1 * u, 3 * u);
    }
  }

  /** Turret barrel and status light: aims at the last target, red eye when powered, dim when not. */
  private drawTurretTop(ctx: CanvasRenderingContext2D, x: number, y: number, ts: number, aim: number, on: boolean, time: number): void {
    const u = ts / 16;
    const cx = x + 8 * u;
    const cy = y + 6 * u;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(aim);
    ctx.fillStyle = '#161a24';
    ctx.fillRect(-1 * u, -2 * u, 10 * u, 4 * u);
    ctx.fillStyle = '#9aa3b8';
    ctx.fillRect(0, -1 * u, 9 * u, 2 * u);
    ctx.fillStyle = '#e6eeff';
    ctx.fillRect(0, -1 * u, 9 * u, 0.7 * u);
    ctx.restore();
    ctx.fillStyle = on ? (Math.floor(time * 3) % 3 === 0 ? '#ffcf4a' : '#ff4a3a') : '#3a2a2a';
    ctx.fillRect(x + 7 * u, y + 8 * u, 2 * u, 1.5 * u);
    if (!on && Math.floor(time * 1.5) % 2 === 0) {
      // "No power": a blinking red bolt so a failed defence explains itself at a glance.
      ctx.fillStyle = '#ff5a4a';
      ctx.fillRect(x + 8 * u, y - 5 * u, 2 * u, 2 * u);
      ctx.fillRect(x + 7 * u, y - 3 * u, 2 * u, 2 * u);
      ctx.fillRect(x + 8 * u, y - 1 * u, 1 * u, 2 * u);
    }
  }

  /** Wall switch: a lever knob that sits up (green) when on and down (red) when off. */
  private drawSwitchLever(ctx: CanvasRenderingContext2D, on: boolean, x: number, y: number, ts: number): void {
    const u = ts / 16;
    ctx.fillStyle = on ? '#5aff9a' : '#e0503a';
    ctx.fillRect(x + 7 * u, y + (on ? 5.5 : 8.5) * u, 2 * u, 2 * u);
  }

  /** Signal lamp: a red flare with a halo and a fading pulse while a plate nearby was just stepped on. */
  private drawSignalGlow(ctx: CanvasRenderingContext2D, left: number, x: number, y: number, ts: number, time: number): void {
    if (left <= 0) return;
    const u = ts / 16;
    const f = Math.min(1, left / 0.6) * (0.75 + 0.25 * Math.sin(time * 18));
    ctx.fillStyle = `rgba(255,90,58,${0.22 * f})`;
    ctx.beginPath();
    ctx.arc(x + 8 * u, y + 6 * u, 9 * u, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(255,200,170,${0.85 * f})`;
    ctx.fillRect(x + 6 * u, y + 4 * u, 4 * u, 4 * u);
  }

  /** Lamp halo and a live wall screen (scrolling readout and a blinking cursor). */
  private drawFurnitureGlow(ctx: CanvasRenderingContext2D, t: number, x: number, y: number, ts: number, time: number, tx: number): void {
    const u = ts / 16;
    if (t === T.LAMP) {
      const f = 0.85 + 0.15 * Math.sin(time * 2.3 + tx);
      ctx.fillStyle = `rgba(255,224,138,${0.16 * f})`;
      ctx.beginPath();
      ctx.arc(x + 8 * u, y + 4 * u, 7 * u, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(255,246,208,${0.5 * f})`;
      ctx.fillRect(x + 5 * u, y + 3 * u, 6 * u, 2 * u);
      return;
    }
    const s = screenLines(time, tx);
    for (let i = 0; i < s.length; i++) {
      ctx.fillStyle = i === 1 ? '#9ff6a0' : '#36e0e8';
      ctx.fillRect(x + 3 * u, y + (4 + i * 2) * u, s[i] * u, u);
    }
    if (Math.floor(time * 2) % 2 === 0) {
      ctx.fillStyle = '#e6eeff';
      ctx.fillRect(x + (3 + s[s.length - 1]) * u, y + (4 + (s.length - 1) * 2) * u, u, u);
    }
  }

  private turretAim = new Map<number, number>();
  private turretsOn = false;
  private signalsLit: ReadonlyMap<number, number> = new Map();
  private platesDown: ReadonlyMap<number, number> = new Map();
  private tdoors: ReadonlyMap<number, number> = new Map();
  private switchesOn: ReadonlySet<number> = new Set();
  private machinesOn = false;
  private minersOn = false;
  private dronesOn = false;
  private machinesSun = false;
  private batteryFill = 0;

  /** Per-frame tile art: torch flames and bobbing chests over the cached chunks. */
  private drawDynamic(ctx: CanvasRenderingContext2D, world: Game['world'], x0: number, y0: number, x1: number, y1: number, shakeX: number, shakeY: number, time: number): void {
    const ts = TS * this.scale;
    this.farmShown = 0;
    this.plantsShown = 0;
    this.plantsBent = 0;
    this.padLightsShown = 0;
    this.padLightsLit = 0;
    this.liquidShown = 0;
    this.weedsShown = 0;
    this.splashes.length = 0;
    this.lavaShown = 0;
    this.lavaRims = 0;
    this.lavaStreams = 0;
    this.shimmerCells.length = 0;
    this.apronShown = 0;
    for (let ty = Math.max(0, y0); ty <= Math.min(world.h - 1, y1); ty++) {
      for (let tx = Math.max(0, x0); tx <= Math.min(world.w - 1, x1); tx++) {
        const t = world.tiles[ty * world.w + tx];
        if (t === T.PLANT) this.drawPlant(ctx, world, tx, ty, this.sx(tx, shakeX), this.sy(ty, shakeY), ts, time);
        else if (t === T.GARAGE) this.drawApron(ctx, world, tx, ty, shakeX, shakeY, ts, time);
        else if (t === T.TORCH) this.drawTorch(ctx, this.sx(tx, shakeX), this.sy(ty, shakeY), ts, time + tx);
        else if (t === T.PAD) this.drawPadLight(ctx, world, tx, ty, this.sx(tx, shakeX), this.sy(ty, shakeY), ts, time);
        else if (t === T.SPRINKLER || isCropTile(t)) this.drawFarmTile(ctx, world, t, tx, ty, this.sx(tx, shakeX), this.sy(ty, shakeY), ts, time);
        else if (t === T.WINDOW) this.drawWindow(ctx, world, tx, ty, this.sx(tx, shakeX), this.sy(ty, shakeY), ts, time);
        else if (t === T.LIFT) this.drawLiftGlow(ctx, this.sx(tx, shakeX), this.sy(ty, shakeY), ts, time, ty);
        else if (t === T.SWITCH) this.drawSwitchLever(ctx, this.switchesOn.has(ty * world.w + tx), this.sx(tx, shakeX), this.sy(ty, shakeY), ts)
        else if (t === T.SIGNAL) this.drawSignalGlow(ctx, this.signalsLit.get(ty * world.w + tx) ?? 0, this.sx(tx, shakeX), this.sy(ty, shakeY), ts, time)
        else if (t === T.LAMP || t === T.SCREEN) this.drawFurnitureGlow(ctx, t, this.sx(tx, shakeX), this.sy(ty, shakeY), ts, time, tx);
        else if (t === T.TURRET) this.drawTurretTop(ctx, this.sx(tx, shakeX), this.sy(ty, shakeY), ts, this.turretAim.get(ty * world.w + tx) ?? -Math.PI / 2, this.turretsOn, time);
        else if (t === T.BATTERY) {
          const n = Math.round(this.batteryFill * 4);
          const bx = this.sx(tx, shakeX);
          const by = this.sy(ty, shakeY);
          const u = ts / 16;
          ctx.fillStyle = '#7dff9a';
          for (let i = 0; i < n; i++) ctx.fillRect(bx + 6 * u, by + (12 - i * 2) * u, 4 * u, 1.4 * u);
        } else if (t === T.SMELTER && this.machinesOn) {
          const f = 0.6 + 0.4 * Math.sin(time * 9 + tx);
          ctx.fillStyle = `rgba(255,${120 + 80 * f | 0},40,${0.7 + 0.3 * f})`;
          ctx.fillRect(this.sx(tx, shakeX) + ts * 0.3, this.sy(ty, shakeY) + ts * 0.55, ts * 0.4, ts * 0.3);
        } else if (t === T.MINER && this.minersOn) {
          const bob = Math.abs(Math.sin(time * 8 + tx)) * ts * 0.12;
          ctx.fillStyle = '#c9d4e8';
          ctx.fillRect(this.sx(tx, shakeX) + ts * 0.4, this.sy(ty, shakeY) + ts * 0.62 + bob, ts * 0.2, ts * 0.2);
        } else if (t === T.DRONE && this.dronesOn) {
          const a = time * 2.2 + tx;
          ctx.fillStyle = '#8ad8ff';
          ctx.fillRect(this.sx(tx, shakeX) + ts * (0.45 + 0.35 * Math.cos(a)), this.sy(ty, shakeY) + ts * (0.2 + 0.12 * Math.sin(a * 2)), ts * 0.14, ts * 0.1);
        } else if (t === T.SOLAR && this.machinesSun) {
          ctx.fillStyle = 'rgba(159,216,255,0.35)';
          const gx = this.sx(tx, shakeX) + ts * (0.1 + 0.8 * ((time * 0.4 + tx * 0.37) % 1));
          ctx.fillRect(gx, this.sy(ty, shakeY) + ts * 0.2, ts * 0.12, ts * 0.45);
        } else if (t === T.WATER || t === T.ACID_POOL) {
          this.drawLiquid(ctx, world, t, tx, ty, this.sx(tx, shakeX), this.sy(ty, shakeY), ts, time);
        } else if (t === T.MAGMA) {
          this.drawMagma(ctx, world, tx, ty, this.sx(tx, shakeX), this.sy(ty, shakeY), ts, time);
        } else if (t === T.CHEST) {
          const bob = Math.sin(time * 3 + tx) > 0.6 ? this.scale : 0;
          ctx.drawImage(this.decor.chest, 0, 0, TS, TS, this.sx(tx, shakeX), this.sy(ty, shakeY) - bob, ts, ts);
        }
      }
    }
    this.drawSplashes(ctx, ts, time);
  }

  /** Plants drawn last frame, and how many of them were still ringing from a brush (e2e). */
  plantsShown = 0;
  plantsBent = 0;
  private brushed = new Map<number, { dir: number; at: number }>();

  /** One ground plant, sliced into bands so the tip leans while the root stays put (foliage.ts). */
  private drawPlant(ctx: CanvasRenderingContext2D, world: Game['world'], tx: number, ty: number, dx: number, dy: number, ts: number, time: number): void {
    const row = ty > world.surface[tx] + 1 ? CAVE_ROW : world.biome[tx] ?? 0;
    const v = Math.floor(hash2(tx, ty, 7) * 4) % PLANT_VARIANTS;
    const give = pliancy(row, v);
    const key = ty * world.w + tx;
    let tip = 0;
    if (give > 0) {
      const b = this.walker;
      if (b && brushes(b.x, b.y, b.vx, tx, ty)) this.brushed.set(key, { dir: Math.sign(b.vx), at: time });
      const hit = this.brushed.get(key);
      if (hit) {
        const age = time - hit.at;
        if (age >= SETTLE || age < 0) this.brushed.delete(key);
        else {
          tip = springBack(hit.dir, age) * BRUSH_PX;
          this.plantsBent++;
        }
      }
      if (!this.reduceMotion) tip += breeze(time, tx) * WIND_PX;
      tip *= give;
    }
    const off = bandOffsets(tip);
    const h = TS / BANDS;
    const u = ts / TS;
    for (let b = 0; b < BANDS; b++) {
      ctx.drawImage(this.decor.plants, v * TS, row * TS + b * h, TS, h, dx + off[b] * u, dy + b * h * u, ts, h * u);
    }
    this.plantsShown++;
  }

  /** Crops (swaying in the wind, ripe ones twinkle) and sprinklers (spray arcs), per frame. */
  private drawFarmTile(ctx: CanvasRenderingContext2D, world: Game['world'], t: number, tx: number, ty: number, dx: number, dy: number, ts: number, time: number): void {
    const u = ts / 16;
    if (t === T.SPRINKLER) {
      drawCropTile(ctx, t, dx, dy, ts, false, true);
      ctx.fillStyle = '#9fd8ff';
      for (const d of sprinklerDrops(time, tx)) {
        ctx.globalAlpha = d.a;
        ctx.fillRect(dx + d.x * u, dy + d.y * u, u, u);
      }
      ctx.globalAlpha = 1;
      this.farmShown++;
      return;
    }
    const c = cropAt(t);
    if (!c) return;
    drawCropTile(ctx, t, dx, dy, ts, this.cropWet ? this.cropWet(tx, ty) : isWatered(world, tx, ty), false, false, cropSway(time, tx, c.stage));
    this.farmShown++;
    if (c.stage === 2) {
      const sp = ripeSparkle(time, tx);
      if (sp) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(dx + sp.x * u, dy + sp.y * u, u, u);
        ctx.fillRect(dx + (sp.x - 1) * u, dy + sp.y * u, 3 * u, u * 0.5);
      }
    }
  }

  /** Field drones: a dark hull with a role-coloured eye, spinning rotor, drill beam or cargo pod. */
  /**
   * Outline of the room you stand in or point at (base only): green when it is a robot home,
   * amber while it still needs something. Brighter when the cursor is inside it.
   */
  private drawRoomOutline(ctx: CanvasRenderingContext2D, game: Game, aim: Aim | null, shakeX: number, shakeY: number, time: number): void {
    if (!game.isAtBase() && Math.abs(game.body.x - game.world.padX) > 20) return;
    const aimed = aim ? game.roomAtTile(aim.tx, aim.ty) : null;
    const room = aimed ?? game.roomHere();
    if (!room) return;
    const ts = TS * this.scale;
    const e = roomEdges(room, game.world.w);
    const a = (aimed ? 0.65 : 0.42) + 0.15 * Math.sin(time * 3);
    ctx.strokeStyle = room.valid ? `rgba(125,255,176,${a.toFixed(3)})` : `rgba(255,176,58,${a.toFixed(3)})`;
    ctx.lineWidth = Math.max(1, this.scale * 0.75);
    ctx.setLineDash([ts / 4, ts / 6]);
    ctx.lineDashOffset = -time * ts * 0.5;
    ctx.beginPath();
    for (const [x, y] of e.h) {
      ctx.moveTo(this.sx(x, shakeX), this.sy(y, shakeY));
      ctx.lineTo(this.sx(x + 1, shakeX), this.sy(y, shakeY));
    }
    for (const [x, y] of e.v) {
      ctx.moveTo(this.sx(x, shakeX), this.sy(y, shakeY));
      ctx.lineTo(this.sx(x, shakeX), this.sy(y + 1, shakeY));
    }
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.lineDashOffset = 0;
    // A faint wash inside, so the room's shape reads even with busy walls.
    ctx.fillStyle = room.valid ? 'rgba(125,255,176,0.05)' : 'rgba(255,176,58,0.06)';
    for (const i of room.cells) ctx.fillRect(this.sx(i % game.world.w, shakeX), this.sy(Math.floor(i / game.world.w), shakeY), ts, ts);
  }

  /** Robot NPCs in their rooms: pixel sprite, a soft glow under the antenna, a name tag when you are close. */
  private drawNpcs(ctx: CanvasRenderingContext2D, game: Game, shakeX: number, shakeY: number, time: number): void {
    const near = game.npcNear();
    const s = this.scale;
    this.heartsShown = 0;
    this.questMarks = 0;
    for (const n of game.npcs) {
      const x = this.sx(n.x, shakeX);
      const hop = n.react && n.pose !== 'sit' ? npcHop(n.react, n.reactT ?? 0) * s : 0;
      const y = this.sy(n.y, shakeY) - hop;
      const info = NPC_INFO[n.kind];
      const kind = n.kind === 'merchant' ? 'trader' : n.kind;
      const look = ROBOT_LOOK[kind];
      const na = this.ambientAt(n.y);
      const remap = na ? litRemap(PAL, look.remap ?? {}, na) : look.remap;
      const t = time + n.home * 0.01;
      if (n.pose === 'sleep') this.drawNpcAsleep(ctx, game, n, x, y, t, kind, game.raid !== null);
      else if (n.pose === 'sit') {
        // On the chair seat, shifted forward so the chair back shows behind; legs bend towards the table.
        drawRows(ctx, npcSitRows(kind, t), Math.round(x - (TRADER_W / 2 - 4) * s), Math.round(y - 21 * s), s, false, TRADER_W, undefined, remap);
      } else {
        const rows = robotRows(kind, t, n.to !== null);
        drawRows(ctx, rows, Math.round(x - (TRADER_W / 2) * s), Math.round(y - 20 * s), s, n.face < 0, TRADER_W, undefined, remap);
      }
      const quest = n.pose !== 'sleep' && game.questReady(n.kind);
      if (n.react) this.drawNpcBubble(ctx, x, y - (n.pose === 'sit' ? 23 : 22) * s, n.react === 'cheer' ? 'Yay!' : 'Hi!', n.react === 'cheer' ? '#7dffb0' : '#ffffff', time);
      else if (quest) {
        // Above the name tag when you are close, so the two never overlap.
        this.questMarks++;
        this.drawQuestMark(ctx, x, y - (n === near ? 32 : 23) * s, time + n.home * 0.37);
      }
      if (!n.react && n.pose !== 'sleep' && n !== near) {
        const h = moodHeart(game.npcMood(n.kind), t + n.home * 0.37);
        if (h) this.heartsShown++;
        if (h) this.drawHeart(ctx, x + (quest ? 8 : 5) * s, y - (22 + h.rise * 6) * s, h.alpha, h.color);
      }
      if (n === near && !n.react) {
        const label = `${info.name.toUpperCase()}  ${info.title}`;
        ctx.font = `bold ${Math.round(s * 4)}px monospace`;
        const tw = ctx.measureText(label).width + s * 4;
        const ty = y - 26 * s + Math.sin(time * 3) * s;
        ctx.fillStyle = 'rgba(10,12,20,0.8)';
        ctx.fillRect(x - tw / 2, ty - s * 3.5, tw, s * 5);
        ctx.strokeStyle = look.tag;
        ctx.lineWidth = Math.max(1, s * 0.5);
        ctx.strokeRect(x - tw / 2, ty - s * 3.5, tw, s * 5);
        ctx.fillStyle = look.tag;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, x, ty - s);
      }
    }
  }

  /** Dex, the merchant drone, hovering over the pad with its crate while it is parked there (merchant.ts). */
  private drawMerchant(ctx: CanvasRenderingContext2D, game: Game, shakeX: number, shakeY: number, time: number): void {
    if (!game.merchantHere()) return;
    const s = this.scale;
    const p = game.merchantPos();
    const x = this.sx(p.x, shakeX);
    const y = this.sy(p.y + Math.sin(time * 2.2) * 0.12, shakeY);
    const rows = [...droneRows('home', time), ...MERCHANT_CRATE];
    // A soft cyan landing beam under the crate.
    const g = ctx.createLinearGradient(0, y, 0, this.sy(game.world.padY, shakeY));
    g.addColorStop(0, 'rgba(90,216,255,0.22)');
    g.addColorStop(1, 'rgba(90,216,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 5 * s, y + 4 * s, 10 * s, this.sy(game.world.padY, shakeY) - y - 4 * s);
    drawRows(ctx, rows, Math.round(x - (DRONE_W / 2) * s), Math.round(y - 8 * s), s, false, DRONE_W, undefined, { ...MERCHANT_REMAP, C: '#a07a4a', c: '#6b5028' });
    if (game.merchantNear()) {
      const label = 'DEX  Merchant';
      ctx.font = `bold ${Math.round(s * 4)}px monospace`;
      const tw = ctx.measureText(label).width + s * 4;
      const ty = y - 13 * s + Math.sin(time * 3) * s;
      ctx.fillStyle = 'rgba(10,12,20,0.8)';
      ctx.fillRect(x - tw / 2, ty - s * 3.5, tw, s * 5);
      ctx.strokeStyle = '#5ad8ff';
      ctx.lineWidth = Math.max(1, s * 0.5);
      ctx.strokeRect(x - tw / 2, ty - s * 3.5, tw, s * 5);
      ctx.fillStyle = '#5ad8ff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, x, ty - s);
    }
  }

  /** A bobbing gold "!" badge: this robot's delivery is ready to hand in. (x, y) is its bottom edge. */
  private drawQuestMark(ctx: CanvasRenderingContext2D, x: number, y: number, t: number): void {
    const s = this.scale;
    const by = Math.round(y - 10 * s + Math.sin(t * 4) * s);
    const left = Math.round(x - 3.5 * s);
    const u = Math.ceil(s);
    const glow = ctx.createRadialGradient(x, by + 4.5 * s, 0, x, by + 4.5 * s, 11 * s);
    glow.addColorStop(0, 'rgba(255,210,58,0.4)');
    glow.addColorStop(1, 'rgba(255,210,58,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 11 * s, by - 6.5 * s, 22 * s, 22 * s);
    ctx.fillStyle = '#3a2606';
    ctx.fillRect(left, by, Math.round(7 * s), Math.round(9 * s));
    ctx.fillStyle = '#ffd23a';
    ctx.fillRect(left + u, by + u, Math.round(5 * s), Math.round(7 * s));
    ctx.fillStyle = '#3a2606';
    ctx.fillRect(Math.round(x - s), by + Math.round(2 * s), Math.ceil(2 * s), Math.ceil(3 * s));
    ctx.fillRect(Math.round(x - s), by + Math.round(6 * s), Math.ceil(2 * s), u);
  }

  /** A 5x4 pixel heart (or a grey sigh for a lonely robot) centred on (x, y). */
  private drawHeart(ctx: CanvasRenderingContext2D, x: number, y: number, alpha: number, color: string): void {
    const s = this.scale;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    for (let r = 0; r < HEART.length; r++) for (let c = 0; c < 5; c++) {
      if (HEART[r][c] === '#') ctx.fillRect(Math.round(x + (c - 2.5) * s), Math.round(y + (r - 2) * s), Math.ceil(s), Math.ceil(s));
    }
    ctx.globalAlpha = 1;
  }

  /** A little speech bubble with a tail, centred over (x, y) (its bottom edge). */
  private drawNpcBubble(ctx: CanvasRenderingContext2D, x: number, y: number, text: string, color: string, time: number): void {
    const s = this.scale;
    ctx.font = `bold ${Math.round(s * 5)}px monospace`;
    const w = ctx.measureText(text).width + s * 4;
    const h = s * 7;
    const by = y - h - s * 2 + Math.sin(time * 6) * s * 0.5;
    ctx.fillStyle = 'rgba(10,12,20,0.85)';
    ctx.fillRect(Math.round(x - w / 2), Math.round(by), Math.round(w), Math.round(h));
    ctx.fillRect(Math.round(x - s), Math.round(by + h), Math.round(s * 2), Math.round(s * 2));
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1, s * 0.5);
    ctx.strokeRect(Math.round(x - w / 2), Math.round(by), Math.round(w), Math.round(h));
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, by + h / 2);
  }

  /**
   * A robot in bed: its head on the pillow under a blanket mound that runs to the foot of the bed,
   * with drifting z's. In a raid it is wide awake and trembling under the covers, with a "!" over it.
   */
  private drawNpcAsleep(ctx: CanvasRenderingContext2D, game: Game, n: Npc, x: number, y: number, t: number, kind: RobotKind, raid: boolean): void {
    const s = this.scale;
    const bed = Math.floor(n.x);
    const left = x - 8 * s;
    const top = y - 16 * s;
    const jit = raid ? Math.round(Math.sin(t * 40)) * s * 0.5 : 0;
    const remap = ROBOT_LOOK[kind].remap;
    drawRows(ctx, npcBedHeadRows(raid), Math.round(left + s + jit), Math.round(top - 1 * s), s, false, TRADER_W, undefined, { ...remap, q: '#2a6878' });
    // The blanket covers the body from the pillow's edge to the foot (one cell for an old 1-tile bed).
    const wide = game.world.get(bed + 1, Math.floor(n.y) - 1) === T.BED_FOOT;
    const bw = wide ? 18 : 6;
    const bx = wide ? 11 : 10;
    const pal = ROBOT_LOOK[kind].blanket;
    drawRows(ctx, blanketRows(bw), Math.round(left + bx * s + jit), Math.round(top + 5 * s), s, false, bw, undefined, pal);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (raid) {
      ctx.font = `bold ${Math.round(s * 7)}px monospace`;
      ctx.fillStyle = '#ff5a4a';
      ctx.fillText('!', left + 8 * s, top - 6 * s + Math.sin(t * 12) * s);
      return;
    }
    for (let i = 0; i < 3; i++) {
      const k = (t * 0.5 + i / 3) % 1;
      ctx.globalAlpha = Math.min(1, (1 - k) * 1.6);
      ctx.font = `bold ${Math.round(s * (3 + k * 3))}px monospace`;
      ctx.fillStyle = '#bcd4ff';
      ctx.fillText('z', left + (10 + k * 6 + Math.sin((k + i) * 6) * 1.5) * s, top - (2 + k * 12) * s);
    }
    ctx.globalAlpha = 1;
  }

  private drawFieldDrones(ctx: CanvasRenderingContext2D, game: Game, shakeX: number, shakeY: number, time: number): void {
    const u = this.scale;
    for (const d of game.drones) {
      if (d.mode === 'dock') continue;
      const x = this.sx(d.x, shakeX);
      const y = this.sy(d.y + Math.sin(time * 4 + d.bayX) * 0.08, shakeY);
      const col = ACT_INFO[d.act].color;
      // Inside rock the drone phases through: draw it faint.
      ctx.globalAlpha = game.world.isSolid(Math.floor(d.x), Math.floor(d.y)) ? 0.45 : 1;
      const s = u * 0.6;
      const rows = droneRows(d.act, time + d.bayX * 0.013);
      if (d.mode === 'drill' && d.target && Math.hypot(d.target.x + 0.5 - d.x, d.target.y - 0.2 - d.y) < 0.2) {
        ctx.fillStyle = `rgba(255,190,80,${0.6 + 0.4 * Math.sin(time * 30)})`;
        ctx.fillRect(x - u, y + u * 5, u * 2, u * 4);
      }
      if (d.act === 'repair' && game.hp < game.derived.maxHp && d.mode === 'follow') {
        // Repair beam: a pulsing line to the player's chest with a few motes.
        const px = this.sx(game.body.x, shakeX);
        const py = this.sy(game.body.y - BODY_H * 0.6, shakeY);
        ctx.strokeStyle = `rgba(90,255,216,${0.45 + 0.3 * Math.sin(time * 14)})`;
        ctx.lineWidth = Math.max(1, u * 1.2);
        ctx.beginPath();
        ctx.moveTo(x, y + u * 4);
        ctx.lineTo(px, py);
        ctx.stroke();
        const k = (time * 2) % 1;
        ctx.fillStyle = '#c8fff0';
        ctx.fillRect(x + (px - x) * k - u, y + u * 4 + (py - y - u * 4) * k - u, u * 2, u * 2);
      }
      drawRows(ctx, rows, x - (DRONE_W / 2) * s, y - u * 3, s, d.x > game.body.x, DRONE_W, undefined, { e: col });
      if (Object.keys(d.cargo).length > 0) {
        ctx.fillStyle = '#ffcf4a';
        ctx.fillRect(x - u * 1.5, y + u * 3, u * 3, u * 2);
        ctx.fillStyle = '#14181f';
        ctx.fillRect(x - u * 1.5, y + u * 3, u * 3, Math.max(1, u * 0.5));
      }
      ctx.globalAlpha = 1;
    }
  }

  /** Molten rock moves: a travelling heat band, bubbles that swell and pop, embers and shimmer above the surface. */
  /** Water and acid per frame: depth shade, rolling crest, drifting glint, caustics, acid bubbles. */
  private vehiclePose(game: Game, veh: string, dt: number): { tilt: number; squash: number } {
    const b = game.body;
    const ground = veh === 'buggy' || veh === 'drill_tank';
    let target = 0;
    if (ground && b.onGround) {
      // Slope under the wheels: ground height one tile left and right of the body.
      const gy = (x: number): number => {
        for (let y = Math.floor(b.y - 1.5); y <= Math.floor(b.y + 2); y++) if (TILES[game.world.get(Math.floor(x), y)]?.solid) return y;
        return b.y + 2;
      };
      target = vehicleTilt(gy(b.x - 1.1), gy(b.x + 1.1));
    } else if (!ground) target = Math.max(-0.3, Math.min(0.3, game.facing * b.vy * 0.03));
    else target = Math.max(-0.25, Math.min(0.25, game.facing * b.vy * 0.02));
    this.vehTilt += (target - this.vehTilt) * Math.min(1, dt * 10);
    if (this.vehAir && b.onGround && this.vehVy > 7) this.vehSquashT = LAND_SQUASH_TIME;
    this.vehAir = !b.onGround;
    this.vehVy = b.vy;
    this.vehSquashT = Math.max(0, this.vehSquashT - dt);
    return { tilt: this.vehTilt, squash: landSquash(this.vehSquashT) };
  }

  /** Rings spreading on the surface while the swimmer's head is near it (faster and wider when stroking). */
  private drawSwimRipples(ctx: CanvasRenderingContext2D, game: Game, shakeX: number, shakeY: number, time: number, moving: boolean): void {
    const b = game.body;
    const w = game.world;
    const tx = Math.floor(b.x);
    let top = Math.floor(b.y - 0.2);
    while (isLiquid(w.get(tx, top - 1)) && top > b.y - 4) top--;
    if (isLiquid(w.get(tx, top - 1)) || b.y - BODY_H > top + 1.2) return;
    const scale = this.scale;
    const cx = this.sx(b.x, shakeX);
    const cy = this.sy(top, shakeY) + scale;
    const period = moving ? 0.7 : 1.4;
    ctx.fillStyle = 'rgba(220,242,255,0.75)';
    for (let k = 0; k < 2; k++) {
      const ph = ((time / period + k / 2) % 1 + 1) % 1;
      const r = (4 + ph * (moving ? 18 : 12)) * scale;
      ctx.globalAlpha = 1 - ph;
      ctx.fillRect(cx - r - 3 * scale, cy, 3 * scale, scale);
      ctx.fillRect(cx + r, cy, 3 * scale, scale);
    }
    ctx.globalAlpha = 1;
  }

  private drawLiquid(ctx: CanvasRenderingContext2D, world: Game['world'], t: number, tx: number, ty: number, dx: number, dy: number, ts: number, time: number): void {
    const u = ts / 16;
    const acid = t === T.ACID_POOL;
    const pal = acid ? ACID_DEPTH : WATER_DEPTH;
    const lvl = liquidLevel(world, tx, ty);
    this.liquidShown++;
    const above = world.get(tx, ty - 1);
    const covered = above === t;
    // Falling liquid (nothing to rest on yet) draws as a stream, its width set by how much is pouring.
    if (liquidFalling(world, tx, ty, t)) {
      const wpx = streamWidth(lvl);
      const sx = dx + Math.floor((16 - wpx) / 2) * u;
      ctx.fillStyle = pal[2];
      ctx.fillRect(sx, dy, wpx * u, ts + streamGap(world, tx, ty, t) * ts);
      ctx.fillStyle = acid ? 'rgba(220,255,160,0.7)' : 'rgba(200,235,255,0.7)';
      for (const k of [0, 1]) {
        const yy = Math.floor((time * 40 + tx * 7 + k * 8) % 16);
        ctx.fillRect(sx + (k ? wpx - 2 : 1) * u, dy + yy * u, u, 3 * u);
      }
      // Where the stream hits a pool it throws droplets and churns foam (drawn after the pool cells).
      const land = streamLanding(world, tx, ty, t);
      if (land !== null) this.splashes.push({ dx, surf: dy + (land - ty) * ts + (16 - liquidLevel(world, tx, land)) * u, tx, wpx, acid });
      return;
    }
    // Depth in art px at the top of this cell (counting the cells of liquid above), for a smooth gradient.
    let cells = 0;
    while (cells < 6 && world.get(tx, ty - cells - 1) === t) cells++;
    const topPx = covered ? 0 : 16 - lvl;
    const depth0 = cells * 16 - (cells > 0 ? 16 - liquidLevel(world, tx, ty - cells) : 0);
    for (let y = topPx; y < 16; y += 4) {
      const h = Math.min(4, 16 - y);
      ctx.fillStyle = pal[Math.min(pal.length - 1, Math.floor((depth0 + y - topPx) / 8))];
      ctx.fillRect(dx, dy + y * u, ts, h * u);
    }
    // Daylight shafts, weeds on the floor and a shaded lip against the banks give a pool its depth.
    if (!acid) {
      for (let y = topPx; y < 16; y += 2) {
        const sh = lightShaft(time, tx, depth0 + y - topPx);
        if (!sh) continue;
        ctx.fillStyle = `rgba(200,240,255,${sh.a})`;
        ctx.fillRect(dx + sh.x * u, dy + y * u, sh.w * u, Math.min(2, 16 - y) * u);
      }
      if (lvl >= 12 && world.isSolid(tx, ty + 1)) this.drawPoolWeeds(ctx, tx, dx, dy, u, time);
    }
    const left = world.isSolid(tx - 1, ty);
    const right = world.isSolid(tx + 1, ty);
    ctx.fillStyle = 'rgba(2,8,28,0.3)';
    if (left) ctx.fillRect(dx, dy + topPx * u, 2 * u, (16 - topPx) * u);
    if (right) ctx.fillRect(dx + 14 * u, dy + topPx * u, 2 * u, (16 - topPx) * u);
    if (acid) {
      const b = acidBubble(time, tx, ty);
      if (b && b.y >= topPx + 2) {
        ctx.fillStyle = 'rgba(220,255,160,0.8)';
        ctx.fillRect(dx + b.x * u, dy + b.y * u, b.r * u, b.r * u);
      }
    }
    // Light dapples drift under the surface (short dashes, not bars).
    if (depth0 < 40) {
      for (const d of causticDapples(time, tx, ty)) {
        if (d.y < topPx + 2) continue;
        ctx.fillStyle = acid ? `rgba(220,255,160,${d.a})` : `rgba(190,232,255,${d.a})`;
        ctx.fillRect(dx + d.x * u, dy + d.y * u, d.w * u, u);
      }
    }
    if (covered) return;
    // Surface: a rolling crest at the real level (thin puddles stay flat), soft foam under it, glints.
    const crest = acid ? '#c8ff8a' : '#cfeeff';
    const offs = lvl >= 4 ? waveOffsets(time, tx) : [1, 1, 1, 1];
    for (let c = 0; c < 4; c++) {
      const o = Math.min(1, offs[c] ?? 1);
      const cy = Math.max(0, topPx - 1 + o);
      ctx.fillStyle = crest;
      ctx.fillRect(dx + c * 4 * u, dy + cy * u, 4 * u, u);
      ctx.fillStyle = acid ? 'rgba(200,255,140,0.3)' : 'rgba(170,220,255,0.3)';
      ctx.fillRect(dx + c * 4 * u, dy + (cy + 1) * u, 4 * u, u);
    }
    const g = surfaceGlint(time, tx);
    if (g && lvl >= 4) {
      ctx.fillStyle = `rgba(255,255,255,${0.9 * g.a})`;
      ctx.fillRect(dx + g.x * u, dy + topPx * u, 2 * u, u);
    }
    // A lick of foam where the surface meets a bank, lapping out and back.
    if (lvl >= 4 && (left || right)) {
      const lap = (2 + Math.round(1 + Math.sin(time * 2.4 + tx * 1.7))) * u;
      ctx.fillStyle = acid ? 'rgba(230,255,180,0.85)' : 'rgba(240,252,255,0.85)';
      if (left) ctx.fillRect(dx, dy + topPx * u, lap, 2 * u);
      if (right) ctx.fillRect(dx + ts - lap, dy + topPx * u, lap, 2 * u);
    }
  }

  /** Pool weeds drawn last frame (e2e). */
  weedsShown = 0;

  private drawPoolWeeds(ctx: CanvasRenderingContext2D, tx: number, dx: number, dy: number, u: number, time: number): void {
    for (const b of poolWeeds(tx)) {
      this.weedsShown++;
      for (let y = 0; y < b.h; y += 2) {
        const bend = weedSway(time, tx, y / b.h);
        ctx.fillStyle = y + 2 >= b.h ? '#7ee8b4' : '#2f9a7c';
        ctx.fillRect(dx + (b.x + bend) * u, dy + (14 - y) * u, 2 * u, 2 * u);
      }
    }
  }

  /** Pad runway lights drawn last frame and how many were lit bright (e2e). */
  padLightsShown = 0;
  padLightsLit = 0;

  /** Warden trophies to stand on the pad, and how many were drawn this frame (e2e). */
  private trophies: readonly WardenForm[] = [];
  trophiesShown = 0;

  /** One runway light on the pad lip: a pulse chases from both ends toward the centre. */
  private drawPadLight(ctx: CanvasRenderingContext2D, world: Game['world'], tx: number, ty: number, dx: number, dy: number, ts: number, time: number): void {
    const run = padRun((k) => world.get(tx + k, ty) === T.PAD);
    const b = padLight(time, run.i, run.n);
    const u = ts / 16;
    // The shelf: one cup per tile from the pad's left end.
    if (run.i < this.trophies.length) {
      drawTrophy(ctx, dx + ts / 2, dy, u, this.trophies[run.i]);
      this.trophiesShown++;
    }
    const x = dx + 7 * u;
    const y = dy;
    this.padLightsShown++;
    if (b > 0.5) {
      this.padLightsLit++;
      const g = ctx.createRadialGradient(x + u, y + u, 0, x + u, y + u, 6 * u);
      g.addColorStop(0, `rgba(120,250,255,${(0.55 * b).toFixed(2)})`);
      g.addColorStop(1, 'rgba(120,250,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - 5 * u, y - 5 * u, 12 * u, 12 * u);
    }
    ctx.fillStyle = '#1b2430';
    ctx.fillRect(x - u, y + u, 4 * u, u);
    ctx.fillStyle = b > 0.5 ? '#e6ffff' : `rgba(54,224,232,${(0.35 + b).toFixed(2)})`;
    ctx.fillRect(x, y, 2 * u, u);
  }

  /** Liquid cells drawn last frame (e2e). */
  liquidShown = 0;
  /** Stream splashes drawn last frame (e2e). */
  splashesShown = 0;
  private splashes: { dx: number; surf: number; tx: number; wpx: number; acid: boolean }[] = [];

  /** Foam and thrown droplets where falling streams land in pools (after every liquid cell is drawn). */
  private drawSplashes(ctx: CanvasRenderingContext2D, ts: number, time: number): void {
    const u = ts / 16;
    for (const sp of this.splashes) {
      const cx = sp.dx + 8 * u;
      ctx.fillStyle = sp.acid ? 'rgba(220,255,170,0.55)' : 'rgba(225,245,255,0.6)';
      // Churning foam: broken dashes along the surface that flicker, a narrower row under them.
      const fw = sp.wpx + 6;
      for (let i = 0; i < fw; i++) {
        const k = Math.sin(time * 11 + i * 1.9 + sp.tx * 3.1);
        if (k > -0.2) ctx.fillRect(cx + (i - fw / 2) * u, sp.surf - (k > 0.7 ? u : 0), u, u);
        if (i > 1 && i < fw - 2 && k < 0.5) ctx.fillRect(cx + (i - fw / 2) * u, sp.surf + u, u, u);
      }
      const drop = sp.acid ? '220,255,170' : '215,240,255';
      for (const d of splashDrops(time, sp.tx, sp.wpx)) {
        ctx.fillStyle = `rgba(${drop},${d.a})`;
        ctx.fillRect(cx + d.x * u, sp.surf + (d.y - 1) * u, u, u);
      }
    }
    this.splashesShown = this.splashes.length;
    this.splashes.length = 0;
  }
  /** Tiles the ridden ground vehicle has rolled (drives the wheel frames; e2e). */
  wheelDist = 0;
  /** Lava cells drawn last frame and shimmer rows copied (e2e). */
  lavaShown = 0;
  shimmerRows = 0;
  private shimmerCells: { tx: number; ty: number }[] = [];

  /**
   * Heat shimmer: the picture just above surface lava is copied back onto itself in thin rows,
   * each nudged a whole art px left or right, so the air over a lava pool wobbles.
   */
  private drawShimmer(ctx: CanvasRenderingContext2D, shakeX: number, shakeY: number, time: number): void {
    this.shimmerRows = 0;
    if (this.shimmerCells.length === 0) return;
    const u = this.scale;
    const canvas = ctx.canvas;
    const rh = SHIMMER_ROW * u;
    const bandH = SHIMMER_ROWS * u;
    const runs = shimmerRuns(this.shimmerCells);
    // One snapshot of the union of every run's band into a scratch canvas. A canvas drawn onto
    // itself forces a flush and a copy per call (12-19 ms a frame over a pool in the e2e probe);
    // one readback a frame costs a fraction of that.
    let bx0 = this.w;
    let by0 = this.h;
    let bx1 = 0;
    let by1 = 0;
    for (const run of runs) {
      const x = this.sx(run.tx, shakeX);
      const top = this.sy(run.ty, shakeY);
      bx0 = Math.min(bx0, x);
      bx1 = Math.max(bx1, x + run.n * TS * u);
      by0 = Math.min(by0, top - bandH);
      by1 = Math.max(by1, top);
    }
    const sx0 = Math.max(0, Math.floor(bx0));
    const sy0 = Math.max(0, Math.floor(by0));
    const sw = Math.min(this.w, Math.ceil(bx1)) - sx0;
    const sh = Math.min(this.h, Math.ceil(by1)) - sy0;
    if (sw <= 0 || sh <= 0) {
      this.shimmerCells.length = 0;
      return;
    }
    const snap = this.shimmerSnap(sw, sh);
    const sc = snap.getContext('2d');
    if (!sc) {
      this.shimmerCells.length = 0;
      return;
    }
    sc.clearRect(0, 0, sw, sh);
    sc.drawImage(canvas, sx0, sy0, sw, sh, 0, 0, sw, sh);
    for (const run of runs) {
      const x = Math.max(sx0, Math.round(this.sx(run.tx, shakeX)));
      const w = Math.min(sx0 + sw, Math.round(this.sx(run.tx, shakeX) + run.n * TS * u)) - x;
      const top = this.sy(run.ty, shakeY);
      if (w <= 0) continue;
      for (let r = 0; r < SHIMMER_ROWS / SHIMMER_ROW; r++) {
        const off = shimmerShift(time, r, run.tx);
        if (off === 0) continue;
        const y = Math.round(top - (r + 1) * rh);
        if (y < sy0 || y + rh > sy0 + sh) continue;
        ctx.drawImage(snap, x - sx0, y - sy0, w, rh, x + off * u, y, w, rh);
        this.shimmerRows++;
      }
    }
    this.shimmerCells.length = 0;
  }

  private snapCanvas: HTMLCanvasElement | null = null;
  /** Scratch canvas at least w x h for the shimmer snapshot (grown, never shrunk). */
  private shimmerSnap(w: number, h: number): HTMLCanvasElement {
    let c = this.snapCanvas;
    if (!c || c.width < w || c.height < h) {
      c = makeCanvas(Math.max(w, c?.width ?? 0), Math.max(h, c?.height ?? 0));
      this.snapCanvas = c;
    }
    return c;
  }

  /** Where the pet is this frame: dry, at the surface or under (e2e). */
  petSwim: PetWater = 'dry';
  /** Fx of the frame being drawn (for render-side debris like the Hollow AI's shell plates). */
  private fx: Fx | null = null;
  /** Hollow AI shell plates seen last frame (a drop throws debris). */
  shellLeft = SHELL_PLATES;
  /** How many times a shell drop threw debris (e2e hook). */
  shellBreaks = 0;
  shellDebris = '';
  /** Falling lava cells drawn last frame (e2e). */
  lavaStreams = 0;

  /**
   * A pouring ribbon of lava `width` art px wide and `rows` tall from screen (left, top): ragged edges
   * and streaks that scroll down. `from` is the art row of the top, so stacked cells read as one pour.
   */
  private drawLavaSheet(ctx: CanvasRenderingContext2D, left: number, top: number, rows: number, width: number, from: number, time: number): void {
    const u = this.scale;
    for (let k = 0; k < rows; k += LAVA_BLOCK) {
      const ay = from + k;
      const [inL, inR] = narrowEdges(ay, time, width);
      ctx.fillStyle = '#ff5a1f';
      ctx.fillRect(left + inL * u, top + k * u, (width - inL - inR) * u, LAVA_BLOCK * u);
      ctx.fillStyle = '#a8260e';
      ctx.fillRect(left + inL * u, top + k * u, u, LAVA_BLOCK * u);
      ctx.fillRect(left + (width - inR - 1) * u, top + k * u, u, LAVA_BLOCK * u);
      for (let ax = inL + 1; ax < width - inR - 1; ax++) {
        const s = fallShade(ax, ay, time, width);
        if (s === 1) continue;
        ctx.fillStyle = s === 0 ? '#a8260e' : LAVA_SHADES[s];
        ctx.fillRect(left + ax * u, top + k * u, u, LAVA_BLOCK * u);
      }
    }
  }

  /** Lavafall sheets drawn last frame (e2e) and the air cells they pour through (light sources). */
  lavafallsShown = 0;
  private fallCells = new Set<number>();

  /**
   * Ash Dunes lavafalls: lava spills over the crag lip and pours down the face in a sheet of
   * downward-scrolling streaks, lights the rock beside it, and spatters and throws embers where it
   * meets the catch pool. The sheet stops at whatever blocks it (lavafallSpan, shared with the burn).
   */
  private drawLavafalls(ctx: CanvasRenderingContext2D, world: Game['world'], x0: number, y0: number, x1: number, y1: number, shakeX: number, shakeY: number, time: number): void {
    this.lavafallsShown = 0;
    this.fallCells.clear();
    const u = this.scale;
    const ts = TS * u;
    for (const st of world.structures) {
      if (st.kind !== 'lavafall' || st.x1 < x0 - 1 || st.x0 > x1 + 1 || st.y1 < y0 - 1 || st.y0 > y1 + 1) continue;
      const f = lavafallSpan(world, st);
      for (let y = f.y0; y < f.y1; y++) this.fallCells.add(y * world.w + f.x);
      this.lavafallsShown++;
      const left = this.sx(f.x, shakeX);
      const top = this.sy(f.y0, shakeY);
      const rows = (f.y1 - f.y0) * 16 + 2;
      // Warm light on the crag face and the ground around the foot (additive, so it reads at night too).
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const pulse = 0.5 + 0.5 * Math.sin(time * 3.1 + f.x);
      // Fades away from the pour on both sides (a flat rect read as a pale stripe of fog).
      const side = ctx.createLinearGradient(left - ts * 1.2, 0, left + (FALL_W + 19) * u, 0);
      const a = (0.16 + 0.07 * pulse).toFixed(3);
      side.addColorStop(0, 'rgba(255,110,30,0)');
      side.addColorStop(0.4, `rgba(255,110,30,${a})`);
      side.addColorStop(0.6, `rgba(255,110,30,${a})`);
      side.addColorStop(1, 'rgba(255,110,30,0)');
      ctx.fillStyle = side;
      ctx.fillRect(left - ts * 1.2, top, ts * 1.2 + (FALL_W + 19) * u, (f.y1 - f.y0) * ts);
      const fy = this.sy(f.y1, shakeY);
      const g = ctx.createRadialGradient(left + 5 * u, fy, u, left + 5 * u, fy, ts * 2.2);
      g.addColorStop(0, `rgba(255,150,50,${(0.35 + 0.1 * pulse).toFixed(3)})`);
      g.addColorStop(1, 'rgba(255,90,20,0)');
      ctx.fillStyle = g;
      ctx.fillRect(left - ts * 2, fy - ts * 2.2, ts * 4.5, ts * 3.2);
      ctx.restore();
      // Overflow: a thin skin of lava rolling over the lip into the sheet.
      for (let bx = 4; bx < 16; bx += LAVA_BLOCK) {
        const s = lavaShade((f.x - 1) * 16 + bx, f.y0 * 16, time * 3, false);
        ctx.fillStyle = s === 1 ? '#ff5a1f' : LAVA_SHADES[s];
        ctx.fillRect(left - ts + bx * u, top, LAVA_BLOCK * u, 3 * u);
      }
      // Soft glow around the pour, so it reads as hot liquid rather than a painted slab.
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = `rgba(255,120,40,${(0.14 + 0.05 * pulse).toFixed(3)})`;
      ctx.fillRect(left - 3 * u, top, (FALL_W + 6) * u, rows * u);
      ctx.restore();
      // The sheet: wavy ragged edges that ripple downward, base melt, then streaks in whole art px.
      this.drawLavaSheet(ctx, left, top, rows, FALL_W, 0, time);
      // Spatter at the foot: hot droplets hop out of the pool in little arcs.
      for (let k = 0; k < 5; k++) {
        const ph = (time * 1.7 + k * 0.37) % 1;
        const dir = k % 2 === 0 ? 1 : -1;
        const ox = 5 + dir * (2 + k) * ph * 2;
        const oy = -Math.sin(ph * Math.PI) * (4 + k);
        ctx.fillStyle = k === 0 ? '#fff0b0' : '#ffa53a';
        ctx.fillRect(left + Math.round(ox) * u, fy + Math.round(oy) * u, u, u);
      }
      // Embers drift up from the splash and fade.
      for (let k = 0; k < 4; k++) {
        const ph = (time * 0.45 + k * 0.29) % 1;
        const ex = 5 + Math.round(Math.sin(time * 1.3 + k * 2.1) * 4 + (k - 1.5) * 3);
        const ey = -Math.round(ph * 40);
        ctx.fillStyle = `rgba(255,${170 + k * 15},80,${(1 - ph).toFixed(3)})`;
        ctx.fillRect(left + ex * u, fy + ey * u, u, u);
      }
    }
  }

  /** Cinder cones on screen in the last frame (read by e2e). */
  conesShown = 0;
  /** Cones drawn rumbling last frame, and lava bombs drawn (e2e). */
  conesRumbling = 0;
  bombsShown = 0;
  marksShown = 0;
  /** Ice-fishing holes drawn last frame (e2e). */
  iceHoles = 0;

  /**
   * Ash Dunes cinder cones: the crater glows and pulses, a plume of smoke rises and leans downwind,
   * and now and then embers spit out of the mouth. Puffs are big soft pixels, not gradients.
   */
  private drawCones(ctx: CanvasRenderingContext2D, world: Game['world'], x0: number, y0: number, x1: number, y1: number, shakeX: number, shakeY: number, time: number, rumble: { k: number; x: number; y: number } | null = null): void {
    this.conesShown = 0;
    this.conesRumbling = 0;
    const u = this.scale;
    const ts = TS * u;
    for (const st of world.structures) {
      if (st.kind !== 'cone' || st.x1 < x0 - 2 || st.x0 > x1 + 2 || st.y1 < y0 - 4 || st.y0 > y1 + 1) continue;
      const c = coneCrater(st);
      // A block dropped in the crater plugs it: no glow, no smoke.
      if (world.get(c.x, c.y) !== T.MAGMA) continue;
      this.conesShown++;
      const mx = this.sx(c.x + 0.5, shakeX);
      const my = this.sy(c.y, shakeY);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      // Rumbling: the glow swells and flickers fast as the eruption nears (the telegraph).
      const rk = rumble && Math.floor(rumble.x) === c.x && rumble.y === c.y ? rumble.k : 0;
      if (rk > 0) this.conesRumbling++;
      const pulse = rk > 0 ? 0.5 + 0.5 * Math.sin(time * (8 + 10 * rk)) : 0.5 + 0.5 * Math.sin(time * 2.3 + c.x);
      const R = ts * (2 + 2.5 * rk);
      const g = ctx.createRadialGradient(mx, my, u, mx, my, R);
      g.addColorStop(0, `rgba(255,${Math.round(140 + 60 * rk)},${Math.round(40 + 40 * rk)},${Math.min(0.95, 0.32 + 0.12 * pulse + 0.5 * rk).toFixed(3)})`);
      g.addColorStop(1, 'rgba(255,80,20,0)');
      ctx.fillStyle = g;
      ctx.fillRect(mx - R, my - R, R * 2, R * 1.5);
      ctx.restore();
      for (let k = 0; k < CONE_PUFFS; k++) {
        const p = conePuff(k, time, c.x);
        if (p.a <= 0.01) continue;
        const r = Math.round(p.r);
        const px = mx + Math.round(p.x) * u;
        const py = my - Math.round(p.y) * u;
        // Lit from below near the mouth, grey higher up.
        const warm = Math.max(0, 1 - p.y / 18);
        ctx.fillStyle = `rgba(${Math.round(70 + 110 * warm)},${Math.round(64 + 30 * warm)},${Math.round(66 - 10 * warm)},${p.a.toFixed(3)})`;
        ctx.fillRect(px - r * u, py - (r - 1) * u, r * 2 * u, (r - 1) * 2 * u);
        ctx.fillRect(px - (r - 1) * u, py - r * u, (r - 1) * 2 * u, r * 2 * u);
      }
      // Ember spits: a short burst every few seconds, arcing out and falling back.
      const cyc = (time + c.x * 0.37) % 3.5;
      if (cyc < 1.2) {
        for (let k = 0; k < 5; k++) {
          const t = cyc - k * 0.06;
          if (t < 0) continue;
          const vx = (k - 2) * 7;
          const ex = vx * t;
          const ey = 30 * t - 26 * t * t;
          if (ey < -2) continue;
          ctx.fillStyle = k % 2 ? '#ffd27a' : '#ff7a2a';
          ctx.fillRect(mx + Math.round(ex) * u, my - Math.round(ey) * u - 2 * u, u, u);
        }
      }
      if (rk > 0) {
        // Magma welling over the lip: a bright bead that grows in the crater mouth. Drawn last, so
        // its own smoke and embers never hide the eruption warning.
        const bh = Math.max(1, Math.round(rk * 5));
        ctx.fillStyle = '#ffd27a';
        ctx.fillRect(mx - 3 * u, my - bh * u, 6 * u, bh * u);
        ctx.fillStyle = '#fff2c0';
        ctx.fillRect(mx - u, my - bh * u, 2 * u, Math.max(1, bh - 1) * u);
      }
    }
  }

  private drawMagma(ctx: CanvasRenderingContext2D, world: Game['world'], tx: number, ty: number, dx: number, dy: number, ts: number, time: number): void {
    const p = magmaPulse(tx, ty, time);
    const u = ts / 16;
    let depth = 0;
    while (depth < 3 && world.get(tx, ty - depth - 1) === T.MAGMA) depth++;
    this.lavaShown++;
    const lvl = liquidLevel(world, tx, ty);
    // Falling lava: a glowing rope with a white-hot core, width set by how much is pouring.
    if (liquidFalling(world, tx, ty, T.MAGMA)) {
      const wpx = streamWidth(lvl);
      const sx = dx + Math.floor((16 - wpx) / 2) * u;
      const hgt = ts + streamGap(world, tx, ty, T.MAGMA) * ts;
      // A soft halo, then the same streaked sheet as a lavafall (rows keyed to world art px, so cells join up).
      ctx.fillStyle = 'rgba(255,110,30,0.14)';
      ctx.fillRect(sx - 2 * u, dy, (wpx + 4) * u, hgt);
      this.drawLavaSheet(ctx, sx, dy, Math.round(hgt / u), wpx, ty * 16, time);
      this.lavaStreams++;
      return;
    }
    // Flowing crust: world-space ridged noise, so plates and glowing cracks run across cell edges.
    const surface = depth === 0;
    const topPx = surface ? 16 - lvl : 0;
    ctx.fillStyle = '#ff5a1f';
    ctx.fillRect(dx, dy + topPx * u, ts, (16 - topPx) * u);
    for (let by = topPx - (topPx % LAVA_BLOCK); by < 16; by += LAVA_BLOCK) {
      for (let bx = 0; bx < 16; bx += LAVA_BLOCK) {
        const s = lavaShade(tx * 16 + bx, ty * 16 + by, time, surface);
        if (s === 1) continue;
        ctx.fillStyle = LAVA_SHADES[s];
        const y0 = Math.max(by, topPx);
        ctx.fillRect(dx + bx * u, dy + y0 * u, LAVA_BLOCK * u, (by + LAVA_BLOCK - y0) * u);
      }
    }
    const shade = lavaDepthShade(depth);
    if (shade > 0) {
      ctx.fillStyle = `rgba(70,0,0,${shade})`;
      ctx.fillRect(dx, dy + topPx * u, ts, (16 - topPx) * u);
    }
    this.drawCrustRim(ctx, world, tx, ty, dx, dy, topPx, u, time);
    if (!surface) return;
    const above = world.get(tx, ty - 1);
    // Rolling crest at the real level: the bright surface line rises and falls a pixel.
    const crest = Math.sin(time * 2.4 + tx * 1.3) > 0 && lvl >= 4 ? u : 0;
    ctx.fillStyle = '#fff0b0';
    ctx.fillRect(dx, dy + topPx * u - crest, ts, Math.max(1, u));
    if (topPx > 0) {
      // Bubbles and embers below sit on the real surface.
      dy += topPx * u;
    }
    if (above !== T.AIR) return;
    // Heat haze: a faint warm glow one tile tall; the picture above also wobbles (drawShimmer).
    ctx.fillStyle = `rgba(255,140,60,${0.05 + 0.05 * p})`;
    ctx.fillRect(dx, dy - ts, ts, ts);
    this.shimmerCells.push({ tx, ty });
    const b = magmaBubble(tx, ty, time);
    if (b) {
      const bx = dx + b.x * ts;
      if (!b.pop) {
        const r = Math.max(1, b.r * 4 * u);
        ctx.fillStyle = '#ffd27a';
        ctx.fillRect(bx - r, dy - r * 0.8, r * 2, r);
        ctx.fillStyle = '#ff8a3a';
        ctx.fillRect(bx - r * 0.4, dy - r * 0.6, r * 0.8, r * 0.4);
      } else {
        const s = (b.k - 0.7) / 0.3;
        ctx.fillStyle = `rgba(255,220,120,${1 - s})`;
        for (const side of [-1, 1]) ctx.fillRect(bx + side * (2 + 5 * s) * u, dy - (2 + 4 * s - 3 * s * s) * u, u * 1.5, u * 1.5);
      }
    }
    const e = magmaEmber(tx, ty, time);
    if (e) {
      ctx.fillStyle = `rgba(255,190,80,${e.a})`;
      ctx.fillRect(dx + e.dx * ts, dy - e.up * ts, u * 1.5, u * 1.5);
    }
  }

  /** Magma rim cells drawn last frame (e2e). */
  lavaRims = 0;

  /**
   * Where molten rock meets stone or air at its sides or floor: a lumpy dark crust with a hot line just
   * inside it, and a soft spill of light beyond, so lone cells stop reading as flat orange squares.
   */
  private drawCrustRim(ctx: CanvasRenderingContext2D, world: Game['world'], tx: number, ty: number, dx: number, dy: number, topPx: number, u: number, time: number): void {
    // side: neighbour offset; the edge runs along y for the walls and along x for the floor.
    for (const [ox, oy] of [[-1, 0], [1, 0], [0, 1]] as const) {
      if (world.get(tx + ox, ty + oy) === T.MAGMA) continue;
      this.lavaRims++;
      for (let k = oy ? 0 : topPx; k < 16; k += LAVA_BLOCK) {
        const len = Math.min(LAVA_BLOCK, 16 - k);
        const d = crustRim((oy ? tx : ty) * 16 + k + ox * 31, time);
        for (const [from, deep, colour] of [[0, d, '#5a1408'], [d, 1, '#ffb040']] as const) {
          ctx.fillStyle = colour;
          if (oy) ctx.fillRect(dx + k * u, dy + (16 - from - deep) * u, len * u, deep * u);
          else ctx.fillRect(dx + (ox < 0 ? from : 16 - from - deep) * u, dy + k * u, deep * u, len * u);
        }
      }
      ctx.fillStyle = 'rgba(255,110,30,0.13)';
      if (oy) ctx.fillRect(dx, dy + 16 * u, 16 * u, 3 * u);
      else ctx.fillRect(dx + (ox < 0 ? -3 : 16) * u, dy + topPx * u, 3 * u, (16 - topPx) * u);
    }
  }

  /** Chunk cache: CHUNK x CHUNK tiles pre-drawn at 1x; redrawn only when a tile in or next to it changes. */
  private chunks = new Map<number, HTMLCanvasElement>();
  private chunkWorld: Game['world'] | null = null;
  private chunkSeen = 0;

  private syncChunks(world: Game['world']): void {
    if (this.chunkWorld !== world) {
      this.chunks.clear();
      this.chunkWorld = world;
      this.chunkSeen = world.changes.length;
      return;
    }
    if (world.changesOverflow) {
      world.changesOverflow = false;
      world.changes.length = 0;
      this.chunks.clear();
      return;
    }
    const ch = world.changes;
    for (let k = this.chunkSeen; k < ch.length; k++) {
      const i = ch[k];
      const x = i % world.w;
      const y = Math.floor(i / world.w);
      // Neighbours change autotile edges, leaf masks and AO corners (diagonals), so touch adjacent chunks too.
      for (const [ox, oy] of [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        this.chunks.delete(chunkKey(Math.floor((x + ox) / CHUNK), Math.floor((y + oy) / CHUNK)));
      }
    }
    world.changes.length = 0;
    this.chunkSeen = 0;
    // Bound memory (each chunk is 512x512, ~1 MB): evict chunks far from the camera.
    if (this.chunks.size > MAX_CHUNKS) {
      const ccx = this.camX / CHUNK;
      const ccy = this.camY / CHUNK;
      for (const key of this.chunks.keys()) {
        const kx = key % 4096;
        const ky = Math.floor(key / 4096);
        if (Math.abs(kx + 0.5 - ccx) > 3 || Math.abs(ky + 0.5 - ccy) > 3) this.chunks.delete(key);
      }
    }
  }

  /** Build at most one missing chunk per frame in a one-chunk ring around the view, so walking never stalls. */
  private prefetchChunk(world: Game['world'], cx0: number, cy0: number, cx1: number, cy1: number): void {
    const maxCx = Math.floor((world.w - 1) / CHUNK);
    const maxCy = Math.floor((world.h - 1) / CHUNK);
    for (let cy = Math.max(0, cy0 - 1); cy <= Math.min(maxCy, cy1 + 1); cy++) {
      for (let cx = Math.max(0, cx0 - 1); cx <= Math.min(maxCx, cx1 + 1); cx++) {
        if (!this.chunks.has(chunkKey(cx, cy))) {
          this.chunk(world, cx, cy);
          return;
        }
      }
    }
  }

  private chunk(world: Game['world'], cx: number, cy: number): HTMLCanvasElement {
    const key = chunkKey(cx, cy);
    let c = this.chunks.get(key);
    if (c) return c;
    c = makeCanvas(CHUNK * TS, CHUNK * TS);
    const cctx = c.getContext('2d');
    if (cctx) {
      cctx.imageSmoothingEnabled = false;
      for (let y = 0; y < CHUNK; y++) {
        const ty = cy * CHUNK + y;
        if (ty < 0 || ty >= world.h) continue;
        for (let x = 0; x < CHUNK; x++) {
          const tx = cx * CHUNK + x;
          if (tx < 0 || tx >= world.w) continue;
          this.drawTile(cctx, world, tx, ty, x * TS, y * TS, TS, 1);
        }
      }
    }
    this.chunks.set(key, c);
    return c;
  }

  /** Number of cached chunks (debug/e2e). */
  chunkCount(): number {
    return this.chunks.size;
  }

  private reachable(game: Game, aim: Aim): boolean {
    const dx = aim.tx + 0.5 - game.body.x;
    const dy = aim.ty + 0.5 - (game.body.y - BODY_H / 2);
    return dx * dx + dy * dy <= REACH * REACH;
  }

  /** Sky palette blended from the biomes around the camera, so walking between biomes fades the sky. */
  private skyAt(world: Game['world']): [string, string, string, string] {
    const weights = BIOME_IDS.map(() => 0);
    const cx = Math.floor(this.camX);
    for (let dx = -60; dx <= 60; dx += 6) {
      const x = Math.min(world.w - 1, Math.max(0, cx + dx));
      weights[world.biome[x] ?? 0] += 1 - Math.abs(dx) / 66;
    }
    return blendSky(weights);
  }

  private drawSkyDecor(ctx: CanvasRenderingContext2D, horizon: number, time: number, world: Game['world'], gameTime: number): void {
    const ts = TS * this.scale;
    // Sun by day, moon by night, arcing across the sky with the day phase.
    const ph = dayPhase(gameTime);
    const sh = sunHeight(gameTime);
    const arc = (p: number): number => this.w * (0.1 + 0.8 * ((p % 0.5) / 0.5));
    const body = (x: number, hgt: number, core: string, glow: string, r: number): void => {
      const y = horizon - ts * 2 - hgt * ts * 12;
      const g = ctx.createRadialGradient(x, y, 0, x, y, ts * r * 2.5);
      g.addColorStop(0, glow);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - ts * r * 2.5, y - ts * r * 2.5, ts * r * 5, ts * r * 5);
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(x, y, ts * r * 0.45, 0, Math.PI * 2);
      ctx.fill();
    };
    if (sh > -0.2) body(arc(ph), sh, 'rgba(255,214,150,0.95)', 'rgba(255,184,107,0.5)', 2);
    else body(arc(ph - 0.5), -sh, 'rgba(220,230,255,0.9)', 'rgba(160,180,255,0.25)', 1.2);
    // Stars: faint by day, bright at night.
    ctx.fillStyle = `rgba(255,255,255,${(0.15 + 0.75 * (1 - this.day)).toFixed(3)})`;
    for (let i = 0; i < 90; i++) {
      const sx = hash2(i, 1, 9) * this.w;
      const sy = hash2(i, 2, 9) * Math.max(1, horizon - ts * 6);
      if (sy < horizon - ts * 4) ctx.fillRect(sx, sy, this.scale, this.scale);
    }
    // Parallax skyline in two depth layers: a pale far haze, then the near silhouettes.
    // The sun's (or moon's) screen x, so the near ruins are lit from the right side.
    const lightX = arc(sh > -0.2 ? ph : ph - 0.5);
    this.towersDetailed = 0;
    this.drawSkyline(ctx, horizon, time, world, 1, mixHex(this.sky[3], this.sky[1], 0.45), lightX);
    // A band of haze between the layers, so the far ruins sit further back.
    const haze = ctx.createLinearGradient(0, horizon - ts * 5, 0, horizon + ts);
    haze.addColorStop(0, 'rgba(0,0,0,0)');
    haze.addColorStop(1, this.sky[2]);
    ctx.save();
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = haze;
    ctx.fillRect(0, horizon - ts * 5, this.w, ts * 7);
    ctx.restore();
    this.drawSkyline(ctx, horizon, time, world, 0, this.sky[3], lightX);
    this.drawNearLayer(ctx, horizon, world, mixHex(this.sky[3], '#000000', 0.4));
  }

  /** Near foliage silhouettes just above the ground line, scrolling faster than the skyline. */
  private drawNearLayer(ctx: CanvasRenderingContext2D, horizon: number, world: Game['world'], color: string): void {
    const ts = TS * this.scale;
    const { par, spacing: sp } = NEAR_LAYER;
    const left = Math.floor(this.camX * par - this.w / 2 / ts) - 3;
    const right = Math.ceil(this.camX * par + this.w / 2 / ts) + 3;
    const base = horizon + ts * 0.6;
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    // A ground band under the clumps, so where the terrain dips below the horizon the
    // backdrop reads as a nearer ridge instead of shapes floating on the sky.
    ctx.fillRect(0, base - 1, this.w, ts * 10);
    for (let i = Math.floor(left / sp); i <= Math.ceil(right / sp); i++) {
      const wx = i * sp;
      const col = Math.min(world.w - 1, Math.max(0, Math.round(this.camX + (wx - this.camX * par))));
      const x0 = this.w / 2 + (wx - this.camX * par) * ts;
      for (const p of nearPieces(i, world.biome[col] ?? 0)) {
        const x = x0 + p.x * ts;
        const pw = p.w * ts;
        const ph = p.h * ts;
        if (p.k === 'hump') {
          ctx.beginPath();
          ctx.ellipse(x + pw / 2, base, pw / 2, ph, 0, Math.PI, 0);
          ctx.fill();
        } else if (p.k === 'spike') {
          ctx.beginPath();
          ctx.moveTo(x, base);
          ctx.lineTo(x + pw * 0.45, base - ph);
          ctx.lineTo(x + pw, base);
          ctx.fill();
        } else if (p.k === 'stalk') {
          // A curved frond or bent rebar.
          ctx.lineWidth = Math.max(1, this.scale * 1.5);
          ctx.beginPath();
          ctx.moveTo(x, base);
          ctx.quadraticCurveTo(x, base - ph, x + ts * 0.6, base - ph * 0.85);
          ctx.stroke();
        } else {
          ctx.fillRect(Math.round(x), Math.round(base - ph), Math.max(1, Math.round(pw)), Math.ceil(ph));
        }
      }
    }
  }

  /** Ruined towers given floors and a lit edge last frame (e2e probe). */
  towersDetailed = 0;

  /** Crystal growths drawn last frame (e2e probe). */
  spiresDrawn = 0;

  /** Crystal Flats growths: world-anchored scenery behind every tile (spires.ts). */
  private drawSpires(ctx: CanvasRenderingContext2D, world: Game['world'], shakeX: number, shakeY: number, time: number): void {
    const ts = TS * this.scale;
    const reach = this.w / 2 / ts + 5;
    this.spiresDrawn = 0;
    const last = Math.ceil((this.camX + reach) / SPIRE_SPACING);
    for (let i = Math.floor((this.camX - reach) / SPIRE_SPACING); i <= last; i++) {
      const s = spireAt(world, i);
      // Dig out the ground under one and it is gone, so nothing is left hanging.
      if (!s || !world.isSolid(s.col, world.surface[s.col])) continue;
      const foot = Math.max(world.surface[s.col], world.surface[Math.max(0, s.col - 1)], world.surface[Math.min(world.w - 1, s.col + 1)]) + 0.6;
      const base = this.sy(foot, shakeY);
      if (base - (SPIRE_MAX + 1) * ts > this.h || base < 0) continue;
      const wave = this.reduceFlash ? 0 : Math.sin(time * 0.9 + i * 2.3);
      drawSpire(ctx, s, this.sx(s.col + 0.5, shakeX), base, ts, this.scale, this.day, Math.max(0, (wave - 0.9) / 0.1));
      this.spiresDrawn++;
    }
  }

  /** One skyline layer; each silhouette takes the shape of the biome it stands over. */
  private drawSkyline(ctx: CanvasRenderingContext2D, horizon: number, time: number, world: Game['world'], layer: number, color: string, lightX: number): void {
    const ts = TS * this.scale;
    const L = SKYLINE_LAYERS[layer];
    const ink = { floor: mixHex(color, '#000000', 0.35), lit: mixHex(color, this.sky[2], 0.42), hole: mixHex(color, this.sky[2], 0.5) };
    const par = L.par;
    const sp = L.spacing;
    const left = Math.floor(this.camX * par - this.w / 2 / ts) - 3;
    const right = Math.ceil(this.camX * par + this.w / 2 / ts) + 3;
    const base = horizon + ts * 2;
    const far = layer > 0;
    for (let i = Math.floor(left / sp); i <= Math.ceil(right / sp); i++) {
      const wx = i * sp + hash2(i, 3, L.salt) * (sp - 1);
      const col = Math.min(world.w - 1, Math.max(0, Math.round(this.camX + (wx - this.camX * par))));
      const bio = world.biome[col] ?? 0;
      const th = L.minH + Math.floor(hash2(i, 4, L.salt) * L.varH);
      const tw = L.minW + hash2(i, 5, L.salt) * L.varW;
      const x = Math.round(this.w / 2 + (wx - this.camX * par) * ts);
      ctx.fillStyle = color;
      if (bio === B.JUNGLE) {
        // Giant alien trees.
        ctx.fillRect(x + ts * 0.5, base - th * ts, Math.max(2, ts * 0.5), th * ts);
        ctx.beginPath();
        ctx.ellipse(x + ts * 0.75, base - th * ts, ts * (1.6 + tw), ts * (1 + tw * 0.4), 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (bio === B.CRYSTAL || bio === B.FROST || bio === B.ASH) {
        // Spires, mountains or ash cones.
        const half = bio === B.CRYSTAL ? tw * ts * 0.5 : tw * ts * (bio === B.FROST ? 2.4 : 2);
        const peak = bio === B.ASH ? th * 0.6 : th;
        ctx.beginPath();
        ctx.moveTo(x - half, base);
        ctx.lineTo(x + (bio === B.ASH ? -half * 0.25 : 0), base - peak * ts);
        if (bio === B.ASH) ctx.lineTo(x + half * 0.25, base - peak * ts);
        ctx.lineTo(x + half, base);
        ctx.fill();
        if (far) {
          // Haze layer: shapes only.
        } else if (bio === B.FROST) {
          ctx.fillStyle = 'rgba(230,246,255,0.55)';
          ctx.beginPath();
          ctx.moveTo(x - half * 0.25, base - peak * ts * 0.75);
          ctx.lineTo(x, base - peak * ts);
          ctx.lineTo(x + half * 0.25, base - peak * ts * 0.75);
          ctx.fill();
        } else if (bio === B.ASH && Math.floor(time * 2 + i) % 3 !== 0) {
          ctx.fillStyle = 'rgba(255,120,50,0.7)';
          ctx.fillRect(x - half * 0.2, base - peak * ts, half * 0.4, this.scale * 2);
        } else if (bio === B.CRYSTAL) {
          ctx.fillStyle = 'rgba(200,170,255,0.6)';
          ctx.fillRect(x - this.scale, base - peak * ts * 0.7, this.scale * 2, this.scale * 2);
        }
      } else {
        // Ruined towers: setbacks, broken crowns and antennas, with a few lit windows.
        const shape = towerShape(i, layer);
        for (const r of shape.rects) {
          ctx.fillRect(Math.round(x + r.x * ts), Math.round(base - (r.y + r.h) * ts), Math.max(1, Math.round(r.w * ts)), Math.ceil(r.h * ts));
        }
        if (!far) {
          drawTowerDetail(ctx, shape, towerDetail(i, shape), x, base, ts, this.scale, ink, color, lightX < x);
          this.towersDetailed++;
          const warm = hash2(i, 6, 5) > 0.5;
          ctx.fillStyle = warm ? 'rgba(232,127,91,0.75)' : 'rgba(54,224,232,0.65)';
          shape.windows.forEach((wn, n) => {
            if (Math.floor(time * 0.5 + i + n * 3) % 7 === 0) return;
            ctx.fillRect(Math.round(x + wn.x * ts), Math.round(base - wn.y * ts), this.scale * 2, this.scale * 2);
          });
        }
      }
    }
  }

  /** Floor cells the Hollow AI arena circuit was last drawn on (e2e reads it). */
  arenaCells: { x: number; y: number }[] = [];
  /** Arena floor scan, redone only when the world or the arena changes. */
  readonly arenaMemo = new FloorMemo();
  private arenaWorld: object | null = null;
  /** Floor cells the Hollow AI's zap lit last frame (e2e probe). */
  zapLit = 0;
  /** Insulator pad cells drawn in the Hollow AI arena last frame (e2e probe). */
  padCells = 0;
  /** Logic Warden grid beams (or telegraph guides) drawn last frame (e2e probe). */
  gridBeams = 0;

  /** One crescent slash around (cx, cy); k runs 0 to 1 over the swing. */
  private drawSwing(ctx: CanvasRenderingContext2D, st: SwingStyle, rar: ReturnType<typeof rarityOf>, k: number, facing: number, cx: number, cy: number, scale: number, ts: number, time: number, alpha: number): SwingSweep {
    // A filled crescent smear: thick at the blade, tapering back along the swept path to where the
    // swing began, so it reads as one slash from the shoulder rather than a dash in front of the suit.
    const sw = swingSweep(k, facing);
    const R = 1.7 * ts;
    const fade = Math.min(1, (1 - k) * 2.5) * alpha;
    ctx.save();
    for (const l of st.layers) {
      ctx.globalAlpha = l.alpha * fade;
      ctx.fillStyle = l.color;
      const pts = crescent(cx, cy, sw, R * l.r, scale * l.width * 2.2);
      ctx.beginPath();
      ctx.moveTo(pts[0], pts[1]);
      for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
      ctx.closePath();
      ctx.fill();
    }
    if (st.sparkles > 0) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = RARITY[rar].color;
      for (let i = 0; i < st.sparkles; i++) {
        const a = sw.tail + ((sw.head - sw.tail) * (i + 0.5)) / st.sparkles;
        const tw = 0.5 + 0.5 * Math.sin(time * 40 + i * 2.1);
        ctx.globalAlpha = fade * tw;
        const sz = scale * (1 + tw);
        ctx.fillRect(cx + Math.cos(a) * R * 1.08 - sz / 2, cy + Math.sin(a) * R * 1.08 - sz / 2, sz, sz);
      }
    }
    ctx.restore();
    return sw;
  }

  private drawBoss(ctx: CanvasRenderingContext2D, game: Game, shakeX: number, shakeY: number, time: number): void {
    const bs = game.boss;
    if (!bs) return;
    const d = BOSSES[bs.id];
    const ts = TS * this.scale;
    const u = this.scale;
    const cx = this.sx(bs.x, shakeX);
    const by = this.sy(bs.y, shakeY);
    const h = d.h * ts;
    const warn = bs.attack !== null && bs.at < 0;
    const flash = this.reduceFlash ? warn : this.bossGate.lit(bs.iframes > 0 || warn, time);
    const lift = !d.flying && bs.attack === 'slam' && bs.at < 0 ? Math.round(-bs.at * 10) : 0;
    const reach = bs.attack === 'charge' && bs.at >= 0 ? 8 : 0;
    const tv = { sx: (x: number) => this.sx(x, shakeX), sy: (y: number) => this.sy(y, shakeY), ts, u };
    if (BOSS_ART[bs.id].style === 'core' || BOSS_ART[bs.id].style === 'logic') {
      const w = game.world;
      if (this.arenaWorld !== w) {
        this.arenaWorld = w;
        this.arenaMemo.reset();
      }
      const key = `${w.version}|${bs.ax0}|${bs.ax1}|${Math.floor(bs.y - 1)}`;
      this.arenaCells = this.arenaMemo.get(key, () => arenaFloor((x, y) => w.isSolid(x, y), bs.ax0, bs.ax1, bs.y - 1, 20));
      this.padCells = drawArenaFloor(ctx, bs, this.arenaCells, tv, time);
      this.zapLit = bs.zap ? drawArenaZap(ctx, bs.zap, this.arenaCells, tv, time, safePads(bs)) : 0;
    }
    drawBossTelegraph(ctx, bs, tv, time);
    drawSummonTelegraph(ctx, bs, tv, time);
    this.gridBeams = drawGridBeams(ctx, bs, tv, time, (x, y) => game.world.isSolid(x, y));
    drawBossArt(ctx, bs.id, cx, by, u, {
      facing: bs.facing,
      age: bs.age,
      flash,
      lift,
      reach,
      enraged: bossPhase(bs) === 2,
      lookX: game.body.x - bs.x,
      lookY: game.body.y - BODY_H / 2 - (bs.y - d.h / 2),
      raise: d.flying ? 0 : slamRaise(bs.attack, bs.at, ATTACK_TIME.slam.warn),
      hp: bs.hp / d.hp,
    });
    // A shell plate breaking off throws chunks of armour and a flash of the core's light.
    const plates = shellPlates(bs.hp / d.hp).filter(Boolean).length;
    if (BOSS_ART[bs.id].style === 'core' && this.fx && plates < this.shellLeft) {
      const cy = bs.y - d.h / 2;
      this.shellBreaks++;
      this.shellDebris = shade(d.color, 0.32);
      this.fx.burst(bs.x, cy, this.shellDebris, 14, 7);
      this.fx.burst(bs.x, cy, d.accent, 8, 5);
      this.fx.ring(bs.x, cy, d.h * 0.7, d.accent, 0.35);
      this.fx.addShake(0.3);
    }
    this.shellLeft = plates;
    drawBossMuzzle(ctx, bs, tv, time);
    if (warn) {
      ctx.fillStyle = '#ffcf4a';
      ctx.font = `bold ${Math.round(u * 10)}px monospace`;
      ctx.textAlign = 'center';
      ctx.fillText('!', cx, by - h - ts * 0.6);
      if (bs.attack === 'slam') {
        ctx.strokeStyle = 'rgba(255,90,90,0.6)';
        ctx.lineWidth = u * 2;
        ctx.strokeRect(cx - 6 * ts, by - u, 12 * ts, u * 2);
      }
    }
  }

  private drawLadder(ctx: CanvasRenderingContext2D, dx: number, dy: number, ts: number): void {
    const u = ts / 16;
    ctx.fillStyle = '#8a6a36';
    ctx.fillRect(dx + 3 * u, dy, 2 * u, ts);
    ctx.fillRect(dx + 11 * u, dy, 2 * u, ts);
    ctx.fillStyle = '#c9a35a';
    for (let r = 2; r < 16; r += 5) ctx.fillRect(dx + 3 * u, dy + r * u, 10 * u, 2 * u);
  }

  /** Lift shaft (cached): dark guide channel with two metal rails and rivets. */
  private drawLiftShaft(ctx: CanvasRenderingContext2D, dx: number, dy: number, ts: number): void {
    const u = ts / 16;
    ctx.fillStyle = 'rgba(20,24,34,0.55)';
    ctx.fillRect(dx + 3 * u, dy, 10 * u, ts);
    ctx.fillStyle = '#55627a';
    ctx.fillRect(dx + u, dy, 2 * u, ts);
    ctx.fillRect(dx + 13 * u, dy, 2 * u, ts);
    ctx.fillStyle = '#9fb0c8';
    ctx.fillRect(dx + u, dy, u, ts);
    ctx.fillRect(dx + 13 * u, dy, u, ts);
    ctx.fillStyle = '#c9d4e8';
    ctx.fillRect(dx + 2 * u, dy + 3 * u, u, u);
    ctx.fillRect(dx + 13 * u, dy + 11 * u, u, u);
  }

  /** Lift shaft (per frame): cyan chevrons drifting upward so the shaft reads as powered. */
  private drawLiftGlow(ctx: CanvasRenderingContext2D, dx: number, dy: number, ts: number, time: number, ty: number): void {
    const u = ts / 16;
    const off = ((time * 10 + ty * 16) % 16 + 16) % 16;
    ctx.fillStyle = 'rgba(90,216,255,0.75)';
    for (const base of [0, 8]) {
      const cy = (((base - off) % 16) + 16) % 16;
      ctx.fillRect(dx + 7 * u, dy + cy * u, 2 * u, u);
      if (cy + 1 < 16) {
        ctx.fillRect(dx + 5 * u, dy + (cy + 1) * u, 2 * u, u);
        ctx.fillRect(dx + 9 * u, dy + (cy + 1) * u, 2 * u, u);
      }
    }
  }

  /**
   * Window (per frame): metal frame and cross bar over a pane that shows the sky colour by day
   * and glows warm at night, like a lit home seen from outside. Underground it is dark glass.
   */
  private drawWindow(ctx: CanvasRenderingContext2D, world: Game['world'], tx: number, ty: number, dx: number, dy: number, ts: number, time: number): void {
    const u = ts / 16;
    const above = ty < (world.surface[tx] ?? 0) + 2;
    const night = Math.max(0, Math.min(1, (0.6 - this.day) / 0.4));
    const pane = above ? mixHex(this.sky[1], '#ffc46e', night * 0.85) : '#1c2a3a';
    ctx.fillStyle = '#55627a';
    ctx.fillRect(dx, dy, ts, ts);
    ctx.fillStyle = pane;
    ctx.fillRect(dx + 2 * u, dy + 2 * u, 12 * u, 12 * u);
    // Glint: two diagonal streaks that slide across slowly.
    const g = Math.floor(((time * 0.6 + tx * 0.37) % 1) * 12);
    ctx.fillStyle = `rgba(255,255,255,${(0.18 + 0.12 * (1 - night)).toFixed(3)})`;
    for (let i = 0; i < 4; i++) {
      const gx = 2 + ((g + i) % 12);
      const gy = 2 + ((9 - i + 12) % 12);
      ctx.fillRect(dx + gx * u, dy + gy * u, u, u);
    }
    ctx.fillStyle = '#8794a8';
    ctx.fillRect(dx + 7.5 * u, dy + 2 * u, u, 12 * u);
    ctx.fillRect(dx + 2 * u, dy + 7.5 * u, 12 * u, u);
    ctx.fillStyle = '#9fb0c8';
    ctx.fillRect(dx, dy, ts, u);
    ctx.fillStyle = '#2a3346';
    ctx.fillRect(dx, dy + 15 * u, ts, u);
  }

  private drawTorch(ctx: CanvasRenderingContext2D, dx: number, dy: number, ts: number, t: number): void {
    const u = ts / 16;
    ctx.fillStyle = '#5a4630';
    ctx.fillRect(dx + 7 * u, dy + 7 * u, 2 * u, 8 * u);
    ctx.fillStyle = Math.floor(t * 8) % 2 === 0 ? '#ffd24a' : '#ff9a3c';
    ctx.fillRect(dx + 6 * u, dy + 3 * u, 4 * u, 5 * u);
    ctx.fillStyle = '#fff3b0';
    ctx.fillRect(dx + 7 * u, dy + 5 * u, 2 * u, 2 * u);
  }

  /** Flood-fill light map for the visible region (plus a margin so off-screen torches still reach in). */
  private lightKey = '';
  private light: LightGrid | null = null;
  private lightCanvas: HTMLCanvasElement | null = null;
  private rims: Rim[] = [];
  /** Rims drawn last frame (e2e reads it to check caves get a rim and open sky does not). */
  lastRimCount = 0;
  /** Deep-layer lit floor tiles that got the soft glow last frame (e2e check). */
  lastFloorGlowCount = 0;
  /** Root-thread tiles drawn into chunks since the last reset (e2e check). */
  lastRootCount = 0;

  /** Thin warm highlights on lit cave faces, 1 art px thick. */
  private drawRims(ctx: CanvasRenderingContext2D, shakeX: number, shakeY: number, padY: number): void {
    const u = this.scale;
    const ts = TS * u;
    let n = 0;
    let glow = 0;
    for (const r of this.rims) {
      const x = this.sx(r.x, shakeX);
      const y = this.sy(r.y, shakeY);
      if (x < -ts || y < -ts || x > this.w || y > this.h) continue;
      // Deep layers tint the rim with their own glow; lit floors there get a soft fading sheen below the edge.
      const layer = layerAt(r.y - padY);
      const [cr, cg, cb] = rimColor(layer);
      ctx.fillStyle = `rgba(${cr},${cg},${cb},${r.alpha.toFixed(3)})`;
      // Inset 1 art px only at a real corner, so a long wall reads as one continuous edge.
      const a = r.joinA ? 0 : u;
      const len = ts - a - (r.joinB ? 0 : u);
      const bands = floorGlowBands(r.alpha, r.side, layer);
      if (bands.length > 0) {
        glow++;
        bands.forEach((ba, k) => {
          ctx.fillStyle = `rgba(${cr},${cg},${cb},${ba.toFixed(3)})`;
          ctx.fillRect(x + a, y + u * (k + 1), len, u);
        });
        ctx.fillStyle = `rgba(${cr},${cg},${cb},${r.alpha.toFixed(3)})`;
      }
      if (r.side === 0) ctx.fillRect(x + a, y, len, u);
      else if (r.side === 2) ctx.fillRect(x + a, y + ts - u, len, u);
      else if (r.side === 1) ctx.fillRect(x + ts - u, y + a, u, len);
      else ctx.fillRect(x, y + a, u, len);
      n++;
    }
    this.lastRimCount = n;
    this.lastFloorGlowCount = glow;
  }

  /** Current light level at a tile (debug/e2e). */
  lightLevel(tx: number, ty: number): number {
    return this.light ? levelAt(this.light, tx, ty) : -1;
  }

  /** Eyes glowing in the dark and the warnings of the second enemy wave (foefx.ts), over the darkness. */
  private drawFoeSigns(ctx: CanvasRenderingContext2D, game: Game, shakeX: number, shakeY: number, time: number): void {
    const u = this.scale;
    const ts = TS * u;
    let eyes = 0;
    let signs = 0;
    let rimmed = 0;
    let elites = 0;
    let paired = 0;
    this.snaresShown = 0;
    this.wakesShown = 0;
    this.aimsShown = 0;
    this.embersShown = 0;
    this.howlsShown = 0;
    this.husksFed = 0;
    this.fieldsShown = 0;
    this.echoesShown = 0;
    for (const g of game.ghosts) {
      drawEchoGhost(ctx, this.sx(g.x, shakeX), this.sy(g.y - 0.5, shakeY), ts, g.t / GHOST.life, this.reduceFlash ? 0 : time);
      this.echoesShown++;
    }
    for (const e of game.enemies) {
      const d = ENEMIES[e.kind];
      const x = this.sx(e.x, shakeX);
      const y = this.sy(e.y, shakeY);
      if (e.disguised || x < -ts * 12 || y < -ts * 12 || x > this.w + ts * 12 || y > this.h + ts * 12) continue;
      if (e.buried && d.sand) {
        // The wake rides the surface of the sand above the worm.
        let top = Math.floor(e.y - d.h / 2);
        for (let i = 0; i < 6 && game.world.isSolid(Math.floor(e.x), top - 1); i++) top--;
        drawSandWake(ctx, x, this.sy(top, shakeY), ts, u, time, e.id, wormShare(e));
        this.wakesShown++;
        signs++;
        continue;
      }
      if (e.buried) {
        drawBurrowMound(ctx, x, y - (d.h * ts) / 2, u, time, e.id);
        signs++;
        continue;
      }
      if (d.blight && e.fed) {
        drawHuskFeed(ctx, x, y, ts, this.reduceFlash ? 0 : time, e.id);
        this.husksFed++;
      }
      if (d.zerog && !e.dry) {
        const cy = y - (d.h * ts) / 2;
        drawThrust(ctx, x, cy, ts, e.dir, this.reduceFlash ? 0 : time, e.markT !== undefined || e.leaping === true);
        if (e.markT !== undefined && e.markX !== undefined && e.markY !== undefined) {
          drawEelAim(ctx, x, cy, this.sx(e.markX, shakeX), this.sy(e.markY, shakeY), u, this.reduceFlash ? 0 : time, drifterShare(e));
          this.aimsShown++;
          signs++;
        }
      }
      if (d.water && !e.dry) drawEelGlow(ctx, x, y - (d.h * ts) / 2, ts, u, e.dir, this.reduceFlash ? 0 : time, e.id);
      if (d.water && e.markT !== undefined && e.markX !== undefined && e.markY !== undefined) {
        drawEelAim(ctx, x, y - (d.h * ts) / 2, this.sx(e.markX, shakeX), this.sy(e.markY, shakeY), u, this.reduceFlash ? 0 : time, eelShare(e));
        this.aimsShown++;
        signs++;
      }
      if (d.ambush && e.dropT !== undefined) {
        drawDropWarning(ctx, x, y - d.h * ts, this.sy(floorUnder(game.world, e.x, e.y), shakeY), u, time, Math.min(1, e.dropT / LURK.shake), e.id);
        signs++;
      }
      if (d.leap && (e.crouchT !== undefined || e.leaping) && e.leapX !== undefined && e.leapY !== undefined) {
        const floor = this.sy(floorUnder(game.world, e.leapX, e.leapY - 1), shakeY);
        drawLandingMark(ctx, this.sx(e.leapX, shakeX), floor, u, e.leaping ? 1 : leapWindup(e));
        signs++;
      }
      if (d.charge && e.pawT !== undefined) {
        const len = chargeLane(game.world, e.x, e.y, d.halfW, d.h, e.dir);
        drawChargeLane(ctx, this.sx(e.x + e.dir * d.halfW, shakeX), this.sx(e.x + e.dir * len, shakeX), this.sy(floorUnder(game.world, e.x, e.y - 1), shakeY), u, chargeWindup(e), time);
        signs++;
      }
      // Hooves tear grit loose all through the run (cosmetic).
      if (d.charge && e.rushT !== undefined && Math.random() < 0.6) this.fx?.dust(e.x - e.dir * d.halfW, e.y, '#b9a6d8', 1, 1.5);
      if ((d.ambush || d.leap || d.charge || d.sand || d.zerog) && (e.stunT ?? 0) > 0) drawDaze(ctx, x, y - d.h * ts - 3 * u, u, time, isOpen(e));
      if (this.light) {
        const lit = brightness(levelAt(this.light, Math.floor(e.x), Math.floor(e.y - d.h / 2)));
        const b = game.body;
        const rim = foeRimAlpha(lit, Math.hypot(e.x - b.x, e.y - b.y), !!d.passive);
        if (rim > 0.04 && hitSquash(e.iframes).sx === 1) {
          const look = ENEMY_LOOKS[e.kind];
          const rows = enemyFrame(look.sprite, e.hang ? 0 : time);
          const pixels = edgePixels(rows, ENEMY_W, e.dir < 0, b.x < e.x ? -1 : 1);
          const feet = e.hang ? y - d.h * ts : this.sy(e.y + stepEase(e.lift ?? 0), shakeY);
          drawFoeRim(ctx, pixels, x, feet, u * ENEMY_SCALE * look.size, ENEMY_W, rows.length, rimColor(layerAt(e.y - game.world.padY)), rim, !!e.hang);
          rimmed++;
        }
        if (drawEyeGlow(ctx, e, x, this.sy(e.y + stepEase(e.lift ?? 0), shakeY), u * ENEMY_SCALE, time, Math.min(1, (EYE_DARK - lit) / 0.25))) eyes++;
      }
      if (d.beam && e.aimT !== undefined) {
        const l = beamLine(game.world, e);
        drawAimLine(ctx, this.sx(l.x0, shakeX), this.sy(l.y0, shakeY), this.sx(l.x1, shakeX), this.sy(l.y1, shakeY), u, e.aimT >= d.beam.track, time);
        signs++;
      }
      if (e.pulseT !== undefined) {
        // Warden telegraph (wardenfx.ts): amber, in the exact shape that will hit.
        drawWardenMove(ctx, e.form ?? 'ring', this.sx(e.x, shakeX), this.sy(e.y, shakeY), d.h * ts, ts, u, pulseShare(e));
        signs++;
      }
      if (e.hazeT !== undefined) {
        const fade = Math.min(1, (SPORE_LINGER - e.hazeT) / 0.4) * (e.hazeSpent ? 0.6 : 1);
        drawSporeCloud(ctx, this.sx(e.hazeX ?? e.x, shakeX), this.sy(e.hazeY ?? e.y, shakeY), WARDEN_FORMS.spore.reach * ts, u, time, fade, e.id);
        signs++;
      }
      if (e.elite) {
        // Elites glow in their modifier's colour, dark cave or not.
        drawEliteAura(ctx, x, this.sy(e.y + stepEase(e.lift ?? 0), shakeY), d.halfW * 2 * ts, d.h * ts, u, time, ELITES[e.elite].color);
        elites++;
      }
      if (squadMate(e, game.enemies)) {
        drawSquadTag(ctx, x, y - d.h * ts, u, time);
        paired++;
      }
      // Its cold core shows in any dark: you can find the thing that is after your battery.
      if (d.snatch) {
        // Over the darkness: the mark on you while it crouches, and the sack while it runs.
        const w = snatchWindup(e);
        if (w > 0) {
          drawPackMark(ctx, this.sx(game.body.x, shakeX), this.sy(game.body.y - 2.5, shakeY), u, w, this.reduceFlash ? 0 : time);
          signs++;
        }
        if (e.sack) {
          drawSack(ctx, x - e.dir * 0.2 * ts, y - d.h * ts, u, ITEMS[e.sack.item].color, this.reduceFlash ? 0 : time);
          signs++;
        }
      }
      if (d.tender && e.wardId !== undefined) {
        const friend = game.enemies.find((o) => o.id === e.wardId);
        if (friend) {
          const fd = ENEMIES[friend.kind];
          const fx = this.sx(friend.x, shakeX);
          const fy = this.sy(friend.y - fd.h / 2, shakeY);
          drawWardBeam(ctx, x, y - (d.h * ts) / 2, fx, fy, u, wardShare(e));
          if (wardShare(e) >= 1) drawWardShell(ctx, fx, fy, fd.halfW * 2 * ts, fd.h * ts, u, this.reduceFlash ? 0 : time);
          signs++;
        }
      }
      if (d.tender) drawPrismGem(ctx, x, y - (d.h * ts) / 2, u, this.reduceFlash ? 0 : time, e.id);
      if (d.siphon) drawCoreGlow(ctx, x, y - (d.h * ts) / 2, u, this.reduceFlash ? 0 : time, e.id);
      if (d.siphon && (e.linkT !== undefined || e.drinkT !== undefined)) {
        const flow = this.reduceFlash ? 0 : time;
        drawThread(ctx, x, y - (d.h * ts) / 2, this.sx(game.body.x, shakeX), this.sy(game.body.y - 0.9, shakeY), u, flow, linkShare(e), e.drinkT !== undefined);
        signs++;
      }
      const throwing = d.lob && (e.stokeT !== undefined || e.lobT !== undefined) ? lobArc(e) : null;
      if (throwing) {
        const due = ((e.stokeT ?? LOB.windup) + (e.lobT ?? 0)) / (LOB.windup + LOB.flight);
        drawLobMark(ctx, this.sx(throwing.x1, shakeX), this.sy(throwing.y1, shakeY), LOB.radius * ts, u, due);
        const glob = globAt(e);
        if (glob) {
          const from = arcPoint(throwing, Math.max(0, (e.lobT ?? 0) / LOB.flight - 0.05));
          const len = Math.hypot(glob.x - from.x, glob.y - from.y) || 1;
          drawGlob(ctx, this.sx(glob.x, shakeX), this.sy(glob.y, shakeY), (glob.x - from.x) / len, (glob.y - from.y) / len, u);
        }
        signs++;
      }
      if (d.skitter) {
        // Embers draw over the darkness at the width that stings.
        for (const m of e.trail ?? []) {
          drawEmber(ctx, this.sx(m.x, shakeX), this.sy(m.y, shakeY), m, SKITTER.radius * ts, u, this.reduceFlash ? 0 : time);
          this.embersShown++;
        }
        drawShellGlow(ctx, x, y - (d.h * ts) / 2, ts, e.dir, u);
        const share = rearShare(e);
        if (share > 0) {
          drawRear(ctx, x, y - (d.h * ts) / 2, ts, share, u);
          this.embersShown++;
          signs++;
        }
      }
      if (d.magnet) {
        drawPoles(ctx, x, this.sy(e.y + stepEase(e.lift ?? 0), shakeY), u * ENEMY_SCALE * ENEMY_LOOKS[e.kind].size, e.dir);
        const spin = fieldUp(e) ? 1 : spinShare(e);
        if (spin > 0) {
          drawField(ctx, x, y - LODE.core * ts, ts, spin, u, this.reduceFlash ? 0 : time);
          this.fieldsShown++;
          signs++;
        }
      }
      if (d.howl) {
        drawMane(ctx, x, y, ts, e.dir, u);
        const my = y - HOWLER.mouth * ts;
        const share = inhaleShare(e);
        if (share > 0) {
          drawInhale(ctx, x, my, ts, e.dir, share, u);
          this.howlsShown++;
          signs++;
        } else if (blowing(e)) {
          drawBreath(ctx, x, my, ts, e.dir, u, this.reduceFlash ? 0 : time);
          this.howlsShown++;
        }
      }
      if (d.snare && e.markT !== undefined) {
        drawSnareMark(ctx, x, y - SNARE.mouth * ts, this.sx(e.markX ?? e.x, shakeX), this.sy(e.markY ?? e.y, shakeY), SNARE.catch * ts, snareShare(e), u);
        this.snaresShown++;
        signs++;
      }
      if (d.snare && e.haulT !== undefined) {
        drawVine(ctx, x, y - SNARE.mouth * ts, this.sx(game.body.x, shakeX), this.sy(game.body.y - BODY_H / 2, shakeY), u);
        this.snaresShown++;
        signs++;
      }
      if (d.puffer && e.cloudT !== undefined) {
        // The cloud draws over the darkness at its true damage radius.
        const fade = Math.min(1, (PUFF.linger - e.cloudT) / 0.4) * (e.cloudSpent ? 0.6 : 1);
        drawSporeCloud(ctx, x, y - PUFF.centre * ts, cloudRadius(e.cloudT) * ts, u, time, fade, e.id);
        signs++;
      }
      if (d.puffer && e.puffT !== undefined) {
        // Same spores as the nest's tell: something is about to come out.
        drawNestSwell(ctx, x, y - (d.h * ts) / 2, u, time, puffSwell(e), e.id);
        signs++;
      }
      if (d.nest && e.hatchT !== undefined) {
        // About to hatch: the sacs glow and spit spores, over the darkness (the swarm tell).
        drawNestSwell(ctx, x, y - (d.h * ts) / 2, u, time, nestSwell(e), e.id);
        signs++;
      }
      if (d.fuse && e.fuseT !== undefined) {
        drawFuseRing(ctx, x, y - 0.3 * ts, d.fuse.radius * ts, Math.min(1, e.fuseT / d.fuse.fuse), u);
        signs++;
      }
    }
    // Your own frost, over the darkness with the rest of the warnings.
    if (game.chill > 0) {
      drawChill(ctx, this.sx(game.body.x, shakeX), this.sy(game.body.y, shakeY), ts, u, game.chill);
      this.howlsShown++;
    }
    this.foeSigns = { eyes, signs, rimmed };
    this.elitesShown = elites;
    this.pairedShown = paired;
  }

  /** Hunting-pair tags drawn last frame (e2e). */
  pairedShown = 0;

  /** Elite auras drawn last frame (e2e). */
  elitesShown = 0;

  /** Mimic poses drawn last frame (e2e). */
  mimicsShown = { hidden: 0, gaping: 0, opening: 0 };

  /** Glowing eyes and warning signs drawn last frame (e2e). */
  foeSigns = { eyes: 0, signs: 0, rimmed: 0 };

  /** Ore cells the light only just reaches, collected with the lightmap. */
  private glintCells: { x: number; y: number; tile: number }[] = [];
  /** Sparkles drawn last frame, and how many of them were the tracked material (e2e). */
  glintsDrawn = { n: 0, tracked: 0 };

  /** Deep-layer wall motifs the light reaches, collected with the lightmap. */
  private traceCells: { x: number; y: number; layer: number; light: number; shape: Trace }[] = [];
  /** Wall motifs drawn last frame (e2e). */
  tracesShown = 0;
  /** Test switch: draw the frame without wall motifs. */
  noTraces = false;

  /** Dead-machine light on deep cave walls (walltrace.ts): faint traces with a slow travelling pulse. */
  private drawTraces(ctx: CanvasRenderingContext2D, shakeX: number, shakeY: number, time: number): void {
    const u = this.scale;
    const size = TS * u;
    let n = 0;
    for (const c of this.noTraces ? [] : this.traceCells) {
      const x = this.sx(c.x, shakeX);
      const y = this.sy(c.y, shakeY);
      const style = traceStyle(c.layer);
      if (!style || x < -size || y < -size || x > this.w || y > this.h) continue;
      const pulse = tracePulse(c.x, c.y, c.layer, time);
      ctx.globalAlpha = TRACE.maxAlpha * c.light * pulse;
      ctx.fillStyle = style.color;
      for (const [rx, ry, rw, rh] of c.shape.rects) ctx.fillRect(x + rx * u, y + ry * u, rw * u, rh * u);
      ctx.globalAlpha = Math.min(1, TRACE.maxAlpha * 1.7 * c.light * pulse);
      ctx.fillStyle = style.node;
      ctx.fillRect(x + c.shape.node[0] * u, y + c.shape.node[1] * u, 2 * u, 2 * u);
      n++;
    }
    ctx.globalAlpha = 1;
    this.tracesShown = n;
  }

  /** Dim ore twinkles over the darkness (glint.ts): a small plus in art pixels at a fixed spot per tile. */
  private drawGlints(ctx: CanvasRenderingContext2D, game: Game, shakeX: number, shakeY: number, time: number): void {
    const u = this.scale;
    const card = game.tracker;
    const wanted = new Set<ItemId>(card ? card.rows.filter((r) => r.have < r.need).map((r) => r.item) : []);
    let n = 0;
    let mine = 0;
    for (const c of this.glintCells) {
      const isTracked = wanted.size > 0 && tracked(c.tile, wanted);
      const k = glintPhase(c.x, c.y, time, isTracked);
      if (k <= 0.05) continue;
      const x = this.sx(c.x, shakeX) + (4 + Math.floor(hash2(c.x, c.y, 17) * 8)) * u;
      const y = this.sy(c.y, shakeY) + (4 + Math.floor(hash2(c.x, c.y, 29) * 8)) * u;
      if (x < 0 || y < 0 || x > this.w || y > this.h) continue;
      const arm = (isTracked ? 3 : 2) * u * (k > 0.6 ? 1 : 0.5);
      ctx.globalAlpha = Math.min(1, 0.35 + k * 0.65);
      ctx.fillStyle = glintColor(c.tile) ?? '#ffffff';
      ctx.fillRect(x - arm, y, arm * 2 + u, u);
      ctx.fillRect(x, y - arm, u, arm * 2 + u);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x, y, u, u);
      n++;
      if (isTracked) mine++;
    }
    ctx.globalAlpha = 1;
    this.glintsDrawn = { n, tracked: mine };
  }

  private drawDarkness(ctx: CanvasRenderingContext2D, game: Game, _cx: number, _cy: number, time: number, shakeX = 0, shakeY = 0): void {
    const world = game.world;
    const ts = TS * this.scale;
    const margin = Math.ceil(LEVEL_CAP / AIR_COST / 2);
    const x0 = Math.floor(this.camX - this.w / 2 / ts) - margin;
    const y0 = Math.floor(this.camY - this.h / 2 / ts) - margin;
    const lw = Math.ceil(this.w / ts) + margin * 2 + 2;
    const lh = Math.ceil(this.h / ts) + margin * 2 + 2;
    const b = game.body;
    const ptx = Math.floor(b.x);
    const pty = Math.floor(b.y - BODY_H / 2);
    const lampR = game.derived.lampRadius;
    // Night dims the open sky (but keeps it readable); steps of 4 levels so the cache is not rebuilt every frame.
    const skyLevel = Math.round((SKY_LEVEL * (0.45 + 0.55 * daylight(game.time) * weatherLight(game.weather))) / 4) * 4;
    const key = `${x0},${y0},${lw},${lh},${ptx},${pty},${lampR},${world.version},${world.torches.size},${skyLevel},${this.signalsLit.size}`;
    if (key !== this.lightKey || !this.light) {
      this.lightKey = key;
      const sources = frameSources(world.torches, world.w, { x: ptx, y: pty, radius: lampR }, { x: world.padX, y: world.padY });
      // Crystals and cave mushrooms glow faintly, so deep caves have landmarks.
      for (let yy = Math.max(0, y0); yy < Math.min(world.h, y0 + lh); yy++) {
        for (let xx = Math.max(0, x0); xx < Math.min(world.w, x0 + lw); xx++) {
          const tt = world.tiles[yy * world.w + xx];
          if (tt === T.TERMINAL) sources.push({ x: xx, y: yy, level: 22 });
          else if (tt === T.ZIP) sources.push({ x: xx, y: yy, level: 12 });
          else if (tt === T.SIGNAL && this.signalsLit.has(yy * world.w + xx)) sources.push({ x: xx, y: yy, level: 20 });
          else if (tt === T.CHARGE || tt === T.PLATE) sources.push({ x: xx, y: yy, level: tt === T.CHARGE ? 14 : 10 });
          else if (tt === T.CLEANSER) sources.push({ x: xx, y: yy, level: 24 });
          else if ((tt === T.GATE || tt === T.CIRCUIT_ORE || tt === T.PLASMA_ORE || tt === T.CORE_ORE) && !world.isSolid(xx, yy - 1)) sources.push({ x: xx, y: yy, level: tt === T.GATE ? 16 : 12 });
          else if (tt === T.ACID_POOL && world.get(xx, yy - 1) !== T.ACID_POOL) sources.push({ x: xx, y: yy, level: 14 });
          else if (tt === T.MAGMA) sources.push({ x: xx, y: yy, level: world.get(xx, yy - 1) !== T.MAGMA ? 28 : 22 });
          else if (tt === T.AIR && this.fallCells.has(yy * world.w + xx)) sources.push({ x: xx, y: yy, level: 24 });
          else if (tt === T.CRYSTAL && !world.isSolid(xx, yy - 1) || tt === T.CRYSTAL && !world.isSolid(xx, yy + 1)) sources.push({ x: xx, y: yy, level: 18 });
          else if (tt === T.PLANT && yy > world.surface[xx] + 1) sources.push({ x: xx, y: yy, level: 14 });
          else if (tt === T.ECHO && !world.isSolid(xx, yy - 1)) sources.push({ x: xx, y: yy, level: 16 });
          else if (tt === T.GRAVCORE) sources.push({ x: xx, y: yy, level: 26 });
          else if (tt === T.BLOOM_HEART) sources.push({ x: xx, y: yy, level: 24 });
          else if (tt === T.BLOOM && !world.isSolid(xx, yy - 1)) sources.push({ x: xx, y: yy, level: 12 });
          else if (tt === T.SPORE && sporeGlow(world, xx, yy) > 0) sources.push({ x: xx, y: yy, level: sporeGlow(world, xx, yy) });
        }
      }
      this.light = computeLight(world, x0, y0, lw, lh, sources, skyLevel);
      const lit = this.light;
      this.glintCells = [];
      this.traceCells = [];
      for (let yy = Math.max(0, y0 + margin); yy < Math.min(world.h, y0 + lh - margin); yy++) {
        for (let xx = Math.max(0, x0 + margin); xx < Math.min(world.w, x0 + lw - margin); xx++) {
          const tt = world.tiles[yy * world.w + xx];
          if (glintsAt(tt, levelAt(lit, xx, yy))) this.glintCells.push({ x: xx, y: yy, tile: tt });
          const wl = tt === T.AIR ? world.wall(xx, yy) : W.NONE;
          if (wl === W.CAVE_RUST || wl === W.CAVE_ROCK) {
            const layer = layerAt(yy - world.padY);
            const shape = traceAt(xx, yy, layer);
            const light = shape ? traceLight(levelAt(lit, xx, yy)) : 0;
            if (shape && light > 0) this.traceCells.push({ x: xx, y: yy, layer, light, shape });
          }
        }
      }
      // Faces of cave rock toward lit air get a thin warm rim, strongest toward the lamp (3D read in caves).
      this.rims = computeRims(world, this.light, x0 + margin, y0 + margin, lw - margin * 2, lh - margin * 2, b.x, b.y - BODY_H / 2);
      this.rims = this.rims.filter((r) => !rimOnCut(world, r));
      if (!this.lightCanvas || this.lightCanvas.width !== lw || this.lightCanvas.height !== lh) this.lightCanvas = makeCanvas(lw, lh);
      const lctx = this.lightCanvas.getContext('2d');
      if (lctx) {
        const img = lctx.createImageData(lw, lh);
        const lv = this.light.levels;
        for (let k = 0; k < lv.length; k++) {
          img.data[k * 4] = 5;
          img.data[k * 4 + 1] = 4;
          img.data[k * 4 + 2] = 10;
          img.data[k * 4 + 3] = Math.round(255 * DARK_MAX * (1 - brightness(lv[k])));
        }
        lctx.putImageData(img, 0, 0);
      }
    }
    if (this.lightCanvas) {
      // One pixel per tile, scaled with smoothing: per-tile light with soft interpolation between tiles.
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(this.lightCanvas, 0, 0, lw, lh, this.sx(x0, 0), this.sy(y0, 0), lw * ts, lh * ts);
      ctx.imageSmoothingEnabled = false;
    }
    this.drawRims(ctx, shakeX, shakeY, world.padY);
    this.drawTraces(ctx, shakeX, shakeY, time);
    this.drawGlints(ctx, game, shakeX, shakeY, time);
    const low = game.battery / game.derived.maxBattery;
    if (low < 0.2 && !game.isAtBase()) {
      const pulse = 0.12 + 0.1 * Math.sin(time * 6);
      const g = ctx.createRadialGradient(this.w / 2, this.h / 2, Math.min(this.w, this.h) * 0.3, this.w / 2, this.h / 2, Math.max(this.w, this.h) * 0.7);
      g.addColorStop(0, 'rgba(255,40,40,0)');
      g.addColorStop(1, `rgba(255,40,40,${pulse + (low === 0 ? 0.2 : 0)})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, this.w, this.h);
    }
  }
}

export { TILE_COLORS };

/** A rim on the cut side (top or open side) of a slope cap would float in the air: skip it. */
function rimOnCut(world: Game['world'], r: Rim): boolean {
  const shape = slopeShape((x, y) => world.get(x, y), r.x, r.y, (x, y) => world.edits.has(y * world.w + x));
  if (!shape) return false;
  const ceil = isCeilingSlope(shape);
  if (r.side === (ceil ? 2 : 0)) return true;
  return r.side === (shape === SLOPE_R || shape === SLOPE_CR ? 1 : 3);
}
