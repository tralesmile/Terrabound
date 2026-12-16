/**
 * Codex screen data: places (biomes + points of interest), creatures (enemies + bosses) and data logs.
 * Pure. Knowledge is derived from what the save already holds: `save.codex` for places, `save.bosses`
 * for bosses, and award counters for per-kind kills (`kill:<kind>`) and logs read (`seen:lore:<i>`),
 * so no save field is added (the award counters are sanitised generically).
 */
import type { Awards } from './achievements';
import { BOSSES, BOSS_IDS } from './bosses';
import { GEAR } from './gear';
import { ENEMIES, type EnemyKind } from './enemies';
import { CODEX, LORE, LORE_MORE } from './explore';
import type { GameEvent } from './game';
import { WARDEN_FORMS, WARDEN_FORM_IDS, WARDEN_HOME, type WardenForm } from './wardenmove';
import { NPC_INFO, NPC_ORDER, type NpcKind } from './npcs';

export type CodexSection = 'places' | 'crew' | 'creatures' | 'logs';

export interface CodexRow {
  section: CodexSection;
  id: string;
  /** Shown name, or '???' while unknown. */
  title: string;
  /** One line of detail: a hint while unknown, facts once known. */
  detail: string;
  found: boolean;
}

/** Field notes per creature: one line, shown once you have destroyed one. */
export const CREATURE_NOTES: Record<EnemyKind, string> = {
  crawler: 'Scuttles along tunnel floors in packs. Blade it before it closes in.',
  flyer: 'A stray survey drone gone feral. Fragile, but it dives at your lamp.',
  vine: 'Overgrown Ruins only. A cable vine that learned to hunt. Drops biomass.',
  mite: 'Crystal Flats only. Hops between shards and sheds crystal when broken.',
  ember: 'Ash Dunes only. A drifting coal that bites. Leaves copper wire behind.',
  borer: 'Swims through natural rock below 24 m. Cannot pass anything you built.',
  tick: 'A walking mining charge below 18 m. Destroy it before the fuse ends.',
  sentry: 'An old survey lens below 40 m. Any block between you stops its beam. Drops crystal.',
  bulwark: 'A loader plated at the front, below 32 m. Hit its back or use a blast. Drops metal.',
  mimic: 'Poses as a chest below 20 m. A real chest bobs; a mimic parts its lid and shows teeth.',
  heap: 'Rust Wastes only. Falls into two quick bolts; a bomb or charge leaves none.',
  bolt: 'Born only from a broken scrap heap. Drops nothing.',
  snatcher: 'Rust Wastes only. It steals a few materials, never tools. Destroy it to get them back.',
  tender: 'Crystal Flats only. Its beam armours a friend: break the tender, block the beam, or use a blast.',
  siphon: 'Frozen Spires only. A wall or distance snaps its thread. Destroying it returns the charge it took.',
  lobber: 'Ash Dunes only. A roof catches its globs, and it cannot throw up close. Drops copper wire.',
  lodestone: 'Rust Wastes only. Its ring swallows pistol bolts. Blade it, bomb it or wait.',
  howler: 'Frozen Spires only. Jump its frost or get behind it. A block in the way stops it.',
  skitter: 'Ash Dunes only. Hit it while it rears to stop the dash. Its embers die with it.',
  snare: 'Overgrown Ruins only. Step out of its amber ring; if caught, hit the bloom or break sight.',
  sandworm: 'Dune seas only. It bulges the sand before it lunges: land it on rock and it flops. Drops crystal and copper wire.',
  eel: 'Drowned halls only. It coils, then darts in a straight line: swim off it. Drain the hall and it is helpless.',
  drifter: 'Orbital wrecks only. It bounces off the hull, then lines up a thruster shove: step off the line. Break the core and it drops dead.',
  husk: 'Corrupted Zone only. It mends while touching bloom: lure it onto bare rock or set a Cleanser.',
  capling: 'Spore gardens only. Off a cap it springs high and drops on you: watch the caps. Drops biomass.',
  puffer: 'Overgrown Ruins only. Its spore cloud stings once and then hangs. Drops biomass.',
  nest: 'A rust mound below 28 m that breeds gnats. Break it to drop them all.',
  gnat: 'Born only from scrap nests. One swing is enough. Leaves nothing behind.',
  lurker: 'Hangs from cave roofs below 16 m. Watch for falling grit, then step aside.',
  leaper: 'A sprung scavenger below 22 m. The amber mark is where it lands. Drops metal.',
  ram: 'Crystal Flats only. Its charge cannot turn: a wall stops it and leaves it dazed.',
  hulk: 'Frozen Spires only. Slow and armoured. Keep your distance and shoot.',
  hog: 'Harmless Overgrown Ruins wildlife. Slow and sturdy; drops prime meat.',
  goat: 'Harmless Frozen Spires wildlife. Nimble; drops prime meat.',
  lizard: 'Harmless Ash Dunes wildlife. Tiny and very fast.',
  hare: 'Harmless surface wildlife. Fast and skittish; one hit and it drops meat.',
};

const BOSS_NOTES: Record<string, string> = {
  colossus: 'Rust Wastes. Watch for the slam shadow, then dodge the scrap rain.',
  vine_queen: 'Overgrown Ruins. Calls vines to her side; clear them, then strike.',
  golem: 'Crystal Flats. Its prism volley telegraphs with a glow. Move, then hit.',
  wyrm: 'Ash Dunes. Burrows and charges. Stay off the sand when it dives.',
  titan: 'Frozen Spires. Huge reach and frost minions. Patience wins this one.',
  warden: 'Circuit layer. A logic monolith that walls its arena with laser beams. Stand in the gaps.',
  hollow_ai: 'The Core. The mind under the planet. Beat it to end the Hollow.',
};

/** Crew entries: robots in move-in order, then the merchant drone. */
export const CREW_KINDS: readonly NpcKind[] = [...NPC_ORDER, 'merchant'];

const CREW_NOTES: Record<NpcKind, string> = {
  trader: 'Barters at posted rates from base storage. A cozy room adds a bonus rate.',
  medic: 'Sells medkits. While Patch lives here you keep 3/4 of your pack on a fall.',
  gunsmith: 'Builds mod chips, one per weapon slot. Swapping is free at the base.',
  scientist: 'Studies permanent perks: battery, dig speed, pack, lamp, HP and speed.',
  merchant: 'Hovers over the pad from sunrise to mid-afternoon with 3 fresh offers.',
};

const CREW_HINTS: Record<NpcKind, string> = {
  trader: 'Build a closed room with a light, a table and a bed.',
  medic: 'Build a second home room next to the first.',
  gunsmith: 'A third home room brings a weapons expert.',
  scientist: 'A fourth home room draws a researcher.',
  merchant: 'Watch the sky over the pad in the morning.',
};

/** Award-counter key that marks a crew member as met. */
export function crewKey(kind: NpcKind): string {
  return `seen:npc:${kind}`;
}

export const ENEMY_KINDS = Object.keys(ENEMIES) as EnemyKind[];

/** Award-counter key for kills of one enemy kind. */
export function killKey(kind: EnemyKind): string {
  return `kill:${kind}`;
}

/** Award-counter key that marks log `i` as read. */
export function loreKey(i: number): string {
  return `seen:lore:${i}`;
}

/** Codex knowledge from an event (folded into the award counters next to countEvent). */
export function noteCodexEvent(aw: Awards, e: GameEvent): void {
  if (e.t === 'enemykill') {
    const k = killKey(e.kind);
    aw.n[k] = Math.min(1e9, (aw.n[k] ?? 0) + 1);
  } else if ((e.t === 'merchant' && e.here) || (e.t === 'npctalk' && e.kind === 'merchant')) {
    aw.n[crewKey('merchant')] = 1;
  } else if (e.t === 'lore') {
    const i = LORE.indexOf(e.text);
    if (i >= 0) aw.n[loreKey(i)] = 1;
  }
}

export interface CodexKnowledge {
  codex: readonly string[];
  bosses: readonly string[];
  awards: Readonly<Awards>;
  /** Crew present right now (robots living here, the merchant if parked); counts as met. */
  present?: readonly NpcKind[];
  /** Owned gear ids (for each boss card's trinket line). */
  owned?: readonly string[];
  /** Warden shapes beaten (their trophy cups). */
  wardens?: readonly WardenForm[];
}

/** Every row of the codex screen in display order: places, crew, creatures, logs. */
export function codexRows(k: CodexKnowledge): CodexRow[] {
  const rows: CodexRow[] = [];
  for (const c of CODEX) {
    const found = k.codex.includes(c.id);
    const reward = Object.entries(c.reward).map(([id, n]) => `${n} ${id.replace(/_/g, ' ')}`).join(', ');
    const hint = c.id.startsWith('biome:') ? 'An unexplored biome. Walk the surface to find it.' : 'Somewhere out there. Explore to find it.';
    rows.push({ section: 'places', id: c.id, title: found ? c.name : '???', detail: found ? (c.note ? `${c.note} Paid ${reward}.` : `Found. Paid ${reward}.`) : hint, found });
  }
  for (const kind of CREW_KINDS) {
    const here = k.present?.includes(kind) ?? false;
    const found = here || (k.awards.n[crewKey(kind)] ?? 0) > 0;
    const info = NPC_INFO[kind];
    rows.push({
      section: 'crew',
      id: `crew:${kind}`,
      title: found ? `${info.name} the ${info.title}${here && kind !== 'merchant' ? '  (home)' : ''}` : `??? (${info.title.toLowerCase()})`,
      detail: found ? CREW_NOTES[kind] : CREW_HINTS[kind],
      found,
    });
  }
  for (const kind of ENEMY_KINDS) {
    const n = k.awards.n[killKey(kind)] ?? 0;
    const found = n > 0;
    rows.push({
      section: 'creatures',
      id: `enemy:${kind}`,
      title: found ? `${ENEMIES[kind].name}  x${n.toLocaleString('en-US')}` : '???',
      detail: found ? CREATURE_NOTES[kind] : 'Destroy one to learn about it.',
      found,
    });
  }
  for (const id of BOSS_IDS) {
    const found = k.bosses.includes(id);
    const trinket = BOSSES[id].trinket;
    const tline = k.owned?.includes(trinket) ? ` Trinket: ${GEAR[trinket].name}.` : ' Its trinket is still out there: fight it again.';
    rows.push({ section: 'creatures', id: `boss:${id}`, title: found ? `${BOSSES[id].name} (boss)` : '??? (boss)', detail: found ? `${BOSS_NOTES[id] ?? ''}${tline}` : 'A giant. Craft its summon beacon to face it.', found });
  }
  for (const form of WARDEN_FORM_IDS) {
    const found = k.wardens?.includes(form) ?? false;
    const f = WARDEN_FORMS[form];
    rows.push({ section: 'creatures', id: `warden:${form}`, title: found ? `${f.title} (trophy)` : `??? (${WARDEN_HOME[form]} Warden)`, detail: found ? `Dodge: ${f.dodge}. Its cup stands on your pad.` : `A rare giant under the ${WARDEN_HOME[form]}. Its cup is missing from your pad.`, found });
  }
  LORE.forEach((line, i) => {
    const found = (k.awards.n[loreKey(i)] ?? 0) > 0;
    const head = line.slice(0, line.indexOf(':'));
    rows.push({ section: 'logs', id: `lore:${i}`, title: found ? head : `${head} (missing)`, detail: found ? line.slice(line.indexOf(':') + 2) : 'Read data shrine terminals to recover it.', found });
  });
  return rows;
}

/** Found / total per section, for the tab label and the page footer. */
export function codexCounts(rows: readonly CodexRow[]): { found: number; total: number } {
  return { found: rows.filter((r) => r.found).length, total: rows.length };
}

/** Boss trinkets collected out of all of them (the creatures page footer's collection goal). Pure. */
export function trinketCount(owned: readonly string[]): { found: number; total: number } {
  return { found: BOSS_IDS.filter((id) => owned.includes(BOSSES[id].trinket)).length, total: BOSS_IDS.length };
}

/** Story order of the log reader: indices into LORE of the logs read so far. */
export function readLogs(aw: Readonly<Awards>): number[] {
  return LORE.map((_, i) => i).filter((i) => (aw.n[loreKey(i)] ?? 0) > 0);
}

/** Next read log after `i` in story order (`d` = +1 / -1), or null at either end. */
export function stepLog(aw: Readonly<Awards>, i: number, d: 1 | -1): number | null {
  const read = readLogs(aw);
  const next = d > 0 ? read.find((j) => j > i) : [...read].reverse().find((j) => j < i);
  return next ?? null;
}

/** Full log text without its "LOG nn:" head, and the head. */
export function logParts(i: number): { head: string; body: string; more: readonly string[] } {
  const line = LORE[i] ?? '';
  const c = line.indexOf(':');
  const more = LORE_MORE[i] ?? [];
  return c < 0 ? { head: line, body: '', more } : { head: line.slice(0, c), body: line.slice(c + 2), more };
}
