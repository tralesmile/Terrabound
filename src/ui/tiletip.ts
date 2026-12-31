/**
 * What a block or machine in the world is, in words: the desktop hover tooltip when the mouse rests
 * on a tile. Pure (no canvas) so tests can check every tile has a name and the dig line is right.
 */
import { isCropTile } from '../sim/farming';
import { drillNeeded } from '../sim/drilltier';
import { ITEMS, T, TILES } from '../sim/tiles';
import type { ItemTip } from './itemtip';
import { DEFAULT_KEYS } from '../sim/keys';
import { fillKeys, promptKeys, type PromptKeys } from './keynames';

/** Seconds the mouse must rest on one tile before its tip shows (keeps mining and building quiet). */
export const TILE_TIP_DWELL = 0.5;

/** One extra line for tiles that do something (machines, base furniture, world features). */
const NOTES: Partial<Record<number, string>> = {
  [T.PAD]: 'Home base: stand here to bank loot and heal.',
  [T.BEDROCK]: 'The bottom of the world.',
  [T.GATE]: 'Opens when the boss of this layer falls.',
  [T.CHEST]: 'Click or {use} to open.',
  [T.TERMINAL]: 'Click or {use} to read the log.',
  [T.WATER]: '{jump} swims up, {down} dives. A long dive costs battery.',
  [T.ACID_POOL]: 'Burns while you swim in it.',
  [T.MAGMA]: 'Burns hard. Cools to basalt next to water.',
  [T.SOLAR]: 'Charges the base battery by day.',
  [T.SMELTER]: 'Turns rust into metal while powered.',
  [T.BATTERY]: 'Stores power for the night.',
  [T.MINER]: 'Digs ore by itself while powered.',
  [T.DRONE]: 'Sends a drone to mine nearby blocks.',
  [T.TURRET]: 'Shoots raiders near the base while powered.',
  [T.SPIKES]: 'Hurts enemies that walk over it.',
  [T.SHIELD]: 'Hardest wall there is, up to 50% tougher with a charged base battery.',
  [T.SAPLING]: 'Grows into a tree on soil.',
  [T.SPRINKLER]: 'Waters crops next to it.',
  [T.POT]: 'Unlocks meal recipes at the workshop.',
  [T.GARAGE]: 'Click or {use} to build and deploy vehicles.',
  [T.ICE]: 'Fish through it with the rod.',
  [T.JUMP_PAD]: 'Step on it to launch high.',
  [T.LIFT]: 'Climb it like a ladder, fast.',
  [T.PLATFORM]: 'Jump up through it, press {down} to drop.',
  [T.DOOR]: 'You walk through, enemies cannot.',
  [T.WINDOW]: 'Lets light in.',
  [T.AQUARIUM]: 'A tank of glowing fish. In a room wall it adds comfort.',
  [T.OBSIDIAN]: 'Glassy rock: magma quenched by water from above. Very hard.',
  [T.SPORE]: 'Springy fungus: land on it to bounce, no fall damage. Hold {down} to stand still.',
  [T.ZIP]: 'Two with a clear run link into a cable. Stand at one and press {use} to ride. Move or jump to let go.',
  [T.SGATE]: 'Solid until a wall switch within 8 tiles opens it. Flip again to close.',
  [T.STRAP]: 'Floor trap. Springs shut for 30 damage on an enemy standing on it when a pressure plate within 6 tiles is stepped on; resets after.',
  [T.TDOOR]: 'Solid. Opens for about 4 seconds when a pressure plate within 6 tiles is stepped on, then closes.',
  [T.TDOOR_OPEN]: 'Open for now: walk through. It shuts itself soon.',
  [T.SGATE_OPEN]: 'Open: walk through. A wall switch within 8 tiles closes it.',
  [T.SWITCH]: 'Tap to latch signal lamps within 8 tiles on or off. Hold to dig up.',
  [T.SIGNAL]: 'Flares for 3 s when a pressure plate within 6 tiles is stepped on.',
  [T.PLATE]: 'Step on it (you or an enemy) to light charges within 6 tiles.',
  [T.CHARGE]: 'Lit by a blast or bolt; chains to neighbouring charges.',
  [T.GRAVEL]: 'Loose: falls when nothing holds it up.',
  [T.DUNE]: 'Dune sand: a whole sea of it falls when you dig under. Break in from the side.',
  [T.BLOOM]: 'Hollow bloom: it spreads from a heart and drains the suit on touch. Dig to the heart, or set a Cleanser.',
  [T.BLOOM_HEART]: 'Bloom heart: break it and the whole growth withers.',
  [T.CLEANSER]: 'Cleanser: eats Hollow bloom around it, stops regrowth and can finish a heart in reach. Dig it up to reuse.',
  [T.SLUICE]: 'Sluice grate: dig it and the water above drains into the space below.',
  [T.HULL]: 'Station hull from a fallen wreck.',
  [T.GRAVCORE]: 'Gravity core: while it hums you float here. Break it for salvage and the weight returns.',
  [T.TILLED]: 'Crops here grow faster and give more.',
  [T.PANEL]: 'Smooth hull plating for walls and floors.',
  [T.HAZARD]: 'Warning stripes for edges and danger zones.',
  [T.BRICK]: 'Warm brick for homes.',
  [T.GRATE]: 'Solid, but light and sight pass through.',
  [T.NEON_CYAN]: 'Glows. In a room wall it adds comfort.',
  [T.NEON_PINK]: 'Glows. In a room wall it adds comfort.',
  [T.LADDER]: 'Climb with {jump} and {down}.',
};

/** Tooltip for tile `t`; `digPower` is the drill's current power (seconds = hardness / power). */
export function tileTip(t: number, digPower: number, pickLevel = Infinity, keys: PromptKeys = promptKeys(DEFAULT_KEYS, false)): ItemTip | null {
  const def = TILES[t];
  if (!def || t === T.AIR) return null;
  const lines: string[] = [];
  const note = NOTES[t];
  if (note) lines.push(fillKeys(note, keys));
  else if (isCropTile(t)) lines.push(def.name.startsWith('Ripe') ? 'Ripe: dig it to harvest.' : 'Growing. Keep it watered.');
  if (def.liquid) {
    // Liquids flow; nothing to dig.
  } else if (!Number.isFinite(def.hardness)) lines.push('Unbreakable');
  else if (drillNeeded(t) > pickLevel) lines.push(`Needs Drill bit Lv ${drillNeeded(t)} (yours: Lv ${pickLevel})`);
  else {
    const s = def.hardness / Math.max(0.01, digPower);
    const drop = def.drop ? ITEMS[def.drop]?.name : null;
    lines.push(`Dig ${s < 0.1 ? '<0.1' : s.toFixed(1)} s${drop ? `  ->  ${drop}` : ''}`);
  }
  const glows = def.glow && !def.liquid;
  return { title: def.name, lines, color: glows ? '#9fe8ff' : NOTES[t] ? '#ffcf4a' : '#ffffff' };
}

/** Tracks how long the mouse has rested on one tile; returns true once it has dwelt long enough. */
export class TileDwell {
  private key = -1;
  private held = 0;
  update(dt: number, tile: { x: number; y: number } | null, busy: boolean): boolean {
    if (!tile || busy) {
      this.key = -1;
      this.held = 0;
      return false;
    }
    const k = tile.y * 100000 + tile.x;
    if (k !== this.key) {
      this.key = k;
      this.held = 0;
    }
    this.held += dt;
    return this.held >= TILE_TIP_DWELL;
  }
}
