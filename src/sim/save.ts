import { sanitizePaint } from './paints';
import { LEGACY_WORLD, WORLD_H, WORLD_W } from './worldsize';
import { cleanPrefs, DEFAULT_PREFS, type Prefs } from './settings';
import { cleanKeys, DEFAULT_KEYS, type KeyMap } from './keys';
import { ITEM_IDS, PLACEABLE, type Inventory, type ItemId } from './tiles';
import { legacyWalls, sanitizeBase, sanitizeWalls, type BaseTiles } from './base';
import { UPGRADES, type Levels } from './upgrades';
import { CODEX_IDS } from './explore';
import { defaultGear, sanitizeGear, type GearSave } from './gear';
import { defaultGarage, sanitizeGarage, type GarageSave } from './garage';
import { defaultMods, sanitizeMods, type ModSave } from './mods';
import { BUFF_IDS, BUFF_TIME, type Buffs } from './farming';
import { legacyAwards, sanitizeAwards, type Awards } from './achievements';
import { sanitizeRecords, type WorldRecord } from './records';
import { sanitizeResearch, type ResearchId } from './research';
import { BOSS_IDS, type BossId } from './bosses';
import { sanitizeDiff, type WorldDiff } from './persist';
import { sanitizeMet } from './teach';
import { sanitizeQuests, type QuestLog } from './quests';
import { sanitizeWardens, type WardenForm } from './wardenmove';
import { validPin } from './tracker';
import type { EnemyKind } from './enemies';
import { DRONE_ROLES, sanitizeRules, type DroneRole, type DroneRule } from './drones';

export const SAVE_VERSION = 36;
/** Keep saves well under the ~5 MB localStorage quota: past this, the world diff is dropped (progress is kept). */
export const SAVE_SOFT_LIMIT = 2_500_000;
const MAX_COUNT = 1_000_000_000;

export interface SaveData {
  v: number;
  seedBase: number;
  runs: number;
  stash: Inventory;
  /** Loot carried when the game was last saved; banked on load so a refresh or crash never loses a dive. */
  carried: Inventory;
  upgrades: Levels;
  /** v14 adds raids (night raids repelled). */
  stats: { deepest: number; deaths: number; playTime: number; banked: number; raids: number };
  /** v34 lets stickSide be 2 (one-hand touch). v32 adds haptics (vibration on phones, default on). v11 adds music (background music on/off, default on); v14 adds raids (night base raids, default on); v19 adds the settings screen prefs (volumes, shake, UI size); v20 adds oreMarks and flashes; v21 adds stickSide; v22 adds keys (desktop bindings). */
  settings: { muted: boolean; music: boolean; raids: boolean; keys: KeyMap } & Prefs;
  /** v2: persistent base tiles above the landing pad (see base.ts). */
  base: BaseTiles;
  /** v3: player-built back walls in the base strip (wall-layer ids). */
  walls: BaseTiles;
  /** v4: codex entries discovered (biomes, points of interest); each pays a one-time reward. */
  codex: string[];
  /** v5: the current world persists until death: edits since generation and the explored map (persist.ts). */
  world: WorldDiff | null;
  /** v6: when the game was last saved (ms epoch, 0 = unknown), the day clock and battery charge then; drives offline production. */
  away: { savedAt: number; time: number; charge: number };
  /** v7: world seed chosen from a shared code (null = derived from seedBase and runs). */
  worldSeed: number | null;
  /** v9: crafted gear (owned forever) and what is equipped per slot. v29: `acc`, up to 3 worn accessories. v30: `prefix` per weapon and `reforges` (missing = none). */
  gear: GearSave;
  /** v10: bosses defeated (first win grants their trophy gear). */
  bosses: BossId[];
  /** v12: role per drone bay, keyed by the bay's offset from the pad ("dx,dy"); missing = survey. */
  drones: Record<string, DroneRole>;
  /** v13: IF/THEN rules per drone bay (same keys as `drones`); missing = no rules. */
  droneRules: Record<string, DroneRule[]>;
  /** v15: weapon mod chips owned and fitted (the Gunsmith). */
  mods: ModSave;
  /** v16: perks researched by the Scientist (research.ts); v15 saves load with none. */
  research: ResearchId[];
  /** v17: meal buffs with seconds left (farming.ts); v16 saves load with none. */
  buffs: Buffs;
  /** v18: local personal bests per shared world code (records.ts); v17 saves load with none. */
  records: WorldRecord[];
  /** v23: award counters and unlocked ids (achievements.ts); v22 saves are seeded from stats, bosses, codex and research. */
  awards: Awards;
  /** v24: vehicle parts and the parked vehicle (garage.ts); older saves park an owned vehicle beside the pad. */
  garage: GarageSave;
  /** v25: chosen suit paint id (paints.ts), null = default look; v24 saves load with null. */
  paint: string | null;
  /** v26: chosen helmet and vehicle paint ids (same earned paints as the suit), null = default look. */
  paintHelm: string | null;
  paintRide: string | null;
  /** v27: the player's build-bar order (placeable ids, arranged in the inventory); empty = default order. */
  hotbar: ItemId[];
  /**
   * v28: size of the current world in tiles. Worlds regenerate from their seed and replay edits by tile
   * index, so a world keeps the size it was made with: older saves stay 1400 x 420, new worlds are larger.
   */
  worldSize: { w: number; h: number };
  /** v31: enemy kinds already met (teach.ts); v30 saves load with none, so each kind teaches once. */
  met: EnemyKind[];
  /** v35: biome Wardens beaten at least once; each puts a trophy on the landing pad. */
  wardens: WardenForm[];
  /** v36: the Reboot Phase was started (reboot.ts); one-way. */
  reboot: boolean;
  /** v33: robot quests finished (quests.ts) and the tracked recipe or quest (tracker.ts), null = none. */
  quests: QuestLog;
  pin: string | null;
}

export function defaultSave(seedBase = 1337): SaveData {
  return {
    v: SAVE_VERSION,
    seedBase,
    runs: 0,
    stash: {},
    carried: {},
    upgrades: {},
    stats: { deepest: 0, deaths: 0, playTime: 0, banked: 0, raids: 0 },
    settings: { muted: false, music: true, raids: true, keys: { ...DEFAULT_KEYS }, ...DEFAULT_PREFS },
    base: [],
    walls: [],
    codex: [],
    world: null,
    away: { savedAt: 0, time: 0, charge: 0 },
    worldSeed: null,
    gear: defaultGear(),
    bosses: [],
    drones: {},
    droneRules: {},
    mods: defaultMods(),
    research: [],
    buffs: {},
    records: [],
    awards: { n: {}, done: [] },
    garage: defaultGarage(),
    paint: null,
    paintHelm: null,
    paintRide: null,
    hotbar: [],
    worldSize: { w: WORLD_W, h: WORLD_H },
    met: [],
    wardens: [],
    reboot: false,
    quests: {},
    pin: null,
  };
}

function num(v: unknown, min: number, max: number, fallback: number): number {
  if (typeof v !== 'number' || !Number.isFinite(v)) return fallback;
  return Math.min(max, Math.max(min, v));
}

function inv(v: unknown): Inventory {
  const out: Inventory = {};
  if (!v || typeof v !== 'object') return out;
  const rec = v as Record<string, unknown>;
  for (const id of ITEM_IDS) {
    const n = Math.floor(num(rec[id], 0, MAX_COUNT, 0));
    if (n > 0) out[id] = n;
  }
  return out;
}

/** Never throws. Corrupt, tampered or old data degrades to safe values instead of crashing the game. */
export function parseSave(raw: string | null | undefined): SaveData {
  const base = defaultSave();
  if (!raw) return base;
  let o: unknown;
  try {
    o = JSON.parse(raw);
  } catch {
    return base;
  }
  if (!o || typeof o !== 'object') return base;
  const r = o as Record<string, unknown>;
  // Future versions: keep what we understand, never crash. Older versions: migrate here when v2 exists.
  const levels: Levels = {};
  const up = (r.upgrades && typeof r.upgrades === 'object' ? r.upgrades : {}) as Record<string, unknown>;
  for (const def of UPGRADES) {
    const lv = Math.floor(num(up[def.id], 0, def.maxLevel, 0));
    if (lv > 0) levels[def.id] = lv;
  }
  const st = (r.stats && typeof r.stats === 'object' ? r.stats : {}) as Record<string, unknown>;
  const se = (r.settings && typeof r.settings === 'object' ? r.settings : {}) as Record<string, unknown>;
  return {
    v: SAVE_VERSION,
    seedBase: Math.floor(num(r.seedBase, 0, 4294967295, base.seedBase)),
    runs: Math.floor(num(r.runs, 0, MAX_COUNT, 0)),
    stash: inv(r.stash),
    carried: inv(r.carried),
    upgrades: levels,
    stats: {
      deepest: Math.floor(num(st.deepest, 0, 100000, 0)),
      deaths: Math.floor(num(st.deaths, 0, MAX_COUNT, 0)),
      playTime: num(st.playTime, 0, 1e10, 0),
      banked: Math.floor(num(st.banked, 0, MAX_COUNT, 0)),
      // v13 -> v14: no raids repelled yet.
      raids: Math.floor(num(st.raids, 0, MAX_COUNT, 0)),
    },
    // v10 -> v11: music defaults to on. v13 -> v14: raids default to on (opt-out in the workshop).
    // v18 -> v19: prefs missing from old saves take DEFAULT_PREFS; out-of-range values are clamped.
    // v19 -> v20: oreMarks and flashes are missing and take their defaults (off, full).
    // v20 -> v21: stickSide is missing and takes its default (move stick on the left).
    // v21 -> v22: keys is missing and takes DEFAULT_KEYS; bad or duplicate bindings reset to defaults.
    // v33 -> v34: stickSide may now be 2 (one hand); 0 and 1 keep their meaning.
    // v31 -> v32: haptics is missing and takes its default (vibration on; only phones vibrate).
    settings: { muted: se.muted === true, music: se.music !== false, raids: se.raids !== false, keys: cleanKeys(se.keys), ...cleanPrefs(se) },
    // v1 saves have no base field: sanitizeBase(undefined) yields an empty base (migration v1 -> v2).
    base: sanitizeBase(r.base),
    // v2 -> v3: back walls moved from base tiles to their own layer.
    walls: typeof r.v === 'number' && r.v >= 3 ? sanitizeWalls(r.walls) : legacyWalls(r.base),
    // v3 -> v4: no codex yet (empty); unknown or duplicate ids are dropped.
    codex: sanitizeCodex(r.codex),
    // v4 -> v5: no stored world; the game regenerates the current seed fresh.
    world: sanitizeDiff(r.world),
    // v5 -> v6: no away stamp (savedAt 0), so nothing is simulated offline.
    away: sanitizeAway(r.away),
    // v6 -> v7: no shared seed; the world derives from seedBase and runs as before.
    worldSeed: typeof r.worldSeed === 'number' && Number.isFinite(r.worldSeed) ? Math.floor(num(r.worldSeed, 0, 4294967295, 0)) : null,
    // v8 -> v9: only the starter blade and pistol.
    gear: sanitizeGear(r.gear),
    // v9 -> v10: no bosses beaten yet.
    bosses: Array.isArray(r.bosses) ? BOSS_IDS.filter((id) => (r.bosses as unknown[]).includes(id)) : [],
    // v11 -> v12: every bay keeps the survey job.
    drones: sanitizeDrones(r.drones),
    // v12 -> v13: no drone rules yet.
    droneRules: sanitizeDroneRules(r.droneRules),
    // v14 -> v15: no mod chips yet.
    mods: sanitizeMods(r.mods),
    research: sanitizeResearch(r.research),
    // v16 -> v17: no meal buffs (they used to end on reload).
    buffs: sanitizeBuffs(r.buffs),
    // v17 -> v18: no world records yet.
    records: sanitizeRecords(r.records),
    // v22 -> v23: no awards yet; counters are seeded from what the old save already proves.
    awards: r.awards !== undefined ? sanitizeAwards(r.awards) : legacyAwards(r),
    // v23 -> v24: no garage yet; an owned vehicle is parked beside the pad.
    garage: sanitizeGarage(r.garage, sanitizeGear(r.gear).owned, r.garage === undefined),
    // v24 -> v25: no paint chosen (default look); unknown ids drop to null.
    paint: sanitizePaint(r.paint),
    // v25 -> v26: helmet and vehicle keep their default look.
    paintHelm: sanitizePaint(r.paintHelm),
    paintRide: sanitizePaint(r.paintRide),
    // v26 -> v27: no arranged build bar (default order); unknown or duplicate ids are dropped.
    hotbar: sanitizeHotbar(r.hotbar),
    // v27 -> v28: an existing world keeps the size it was generated at.
    worldSize: sanitizeWorldSize(r.worldSize, num(r.v, 0, 9999, 0) < 28 && !!r.world && typeof r.world === 'object'),
    // v30 -> v31: no enemy kinds met yet; each kind's first wild spawn teaches its pattern once.
    met: sanitizeMet(r.met),
    // v34 -> v35: no Warden trophies yet.
    wardens: sanitizeWardens(r.wardens),
    // v35 -> v36: the world has not been rebooted.
    reboot: r.reboot === true,
    // v32 -> v33: no quests finished and nothing tracked.
    quests: sanitizeQuests(r.quests),
    pin: validPin(r.pin, sanitizeQuests(r.quests)) ? r.pin : null,
  };
}

function sanitizeWorldSize(v: unknown, legacy: boolean): { w: number; h: number } {
  if (legacy) return { ...LEGACY_WORLD };
  const o = v && typeof v === 'object' ? (v as Record<string, unknown>) : {};
  const w = Math.floor(num(o.w, 200, 8000, WORLD_W));
  const h = Math.floor(num(o.h, 200, 2000, WORLD_H));
  return { w, h };
}

function sanitizeHotbar(v: unknown): ItemId[] {
  if (!Array.isArray(v)) return [];
  const out: ItemId[] = [];
  for (const id of v.slice(0, 200)) if (typeof id === 'string' && (PLACEABLE as string[]).includes(id) && !out.includes(id as ItemId)) out.push(id as ItemId);
  return out;
}

function sanitizeDrones(v: unknown): Record<string, DroneRole> {
  const out: Record<string, DroneRole> = {};
  if (!v || typeof v !== 'object' || Array.isArray(v)) return out;
  let n = 0;
  for (const [k, role] of Object.entries(v as Record<string, unknown>)) {
    if (n >= 200) break;
    if (!/^-?\d{1,3},\d{1,3}$/.test(k) || typeof role !== 'string' || !(DRONE_ROLES as readonly string[]).includes(role) || role === 'survey') continue;
    out[k] = role as DroneRole;
    n++;
  }
  return out;
}

function sanitizeDroneRules(v: unknown): Record<string, DroneRule[]> {
  const out: Record<string, DroneRule[]> = {};
  if (!v || typeof v !== 'object' || Array.isArray(v)) return out;
  let n = 0;
  for (const [k, rules] of Object.entries(v as Record<string, unknown>)) {
    if (n >= 200) break;
    if (!/^-?\d{1,3},\d{1,3}$/.test(k)) continue;
    const clean = sanitizeRules(rules);
    if (clean.length === 0) continue;
    out[k] = clean;
    n++;
  }
  return out;
}

function sanitizeBuffs(v: unknown): Buffs {
  const out: Buffs = {};
  if (!v || typeof v !== 'object' || Array.isArray(v)) return out;
  const rec = v as Record<string, unknown>;
  for (const id of BUFF_IDS) {
    const t = num(rec[id], 0, BUFF_TIME, 0);
    if (t > 0) out[id] = t;
  }
  return out;
}

function sanitizeAway(v: unknown): SaveData['away'] {
  const a = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>;
  return { savedAt: Math.floor(num(a.savedAt, 0, 4e12, 0)), time: num(a.time, 0, 1e9, 0), charge: num(a.charge, 0, 1e6, 0) };
}

function sanitizeCodex(v: unknown): string[] {
  if (!Array.isArray(v)) return [];
  const out: string[] = [];
  for (const id of v) if (typeof id === 'string' && CODEX_IDS.has(id) && !out.includes(id)) out.push(id);
  return out;
}

export function serializeSave(s: SaveData): string {
  const full = JSON.stringify(s);
  if (full.length <= SAVE_SOFT_LIMIT) return full;
  return JSON.stringify({ ...s, world: null });
}
