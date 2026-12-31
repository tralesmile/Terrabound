import { PUFFER_ROWS } from './pufferart';
import { SNARE_ROWS } from './snareart';
import { LOBBER_ROWS } from './lobberart';
import { SIPHON_ROWS } from './siphonart';
import { TENDER_ROWS } from './tenderart';
import { SKITTER_ROWS } from './skitterart';
import { HOWLER_ROWS } from './howlerart';
import { LODESTONE_ROWS } from './lodestoneart';
import { SNATCHER_ROWS } from './snatcherart';
import { BOLT_ROWS, HEAP_ROWS } from './heapart';
import { GOAT_ROWS, HARE_ROWS, HOG_ROWS, SKINK_ROWS } from './wildart';
import { GEAR } from '../sim/gear';
import { PET_ART, petPalette, petRows, type PetArtId } from './petart';
import { hash2 } from '../sim/rng';
import { T, TILES } from '../sim/tiles';
import type { EnemyKind } from '../sim/enemies';
import { ICON, drawIcon, iconDef } from './icons';
import { outlinePixels } from './heldfx';
import { charRemap, emberAt, hurtRemap } from './scorchfx';
import { ambientRemap, litRemap, type Ambient } from './ambient';
import { drawBossArt } from './bossart';
import type { BossId } from '../sim/bosses';
import { EDGE_E, EDGE_N, EDGE_S, EDGE_W, MASKS, SHAPES, edgeMask, edgePixel, growsMoss, slopePixel } from './autotile';

/** Tile size in logical pixels. All art is generated in code: zero asset files, zero asset cost, tiny bundle. */
export const TS = 16;
export const VARIANTS = 4;

interface Look {
  base: string;
  light: string;
  dark: string;
  speck?: string;
  speckCount?: number;
  /** Bright pixel on each speck (ore glint). */
  glint?: string;
  detail?: 'tank' | 'furrows' | 'panel' | 'hazard' | 'grate' | 'neon' | 'rivets' | 'flakes' | 'cracks' | 'frame' | 'pad' | 'bricks' | 'facets' | 'ripples' | 'roots' | 'traces' | 'prisms' | 'gills' | 'dunes' | 'sluice' | 'bloom' | 'heart' | 'cleanser' | 'hull' | 'core';
  /** Built-metal frame on exposed sides: bright band, inner shadow line, a bolt in each exposed corner. */
  trim?: Trim;
}

export interface Trim {
  hi: string;
  lo: string;
  bolt: string;
}

const LOOK: Record<number, Look> = {
  [T.RUST]: { base: '#7a4a3a', light: '#935c48', dark: '#5f382c', detail: 'flakes' },
  [T.METAL]: { base: '#4a5568', light: '#5d6a80', dark: '#384154', detail: 'rivets', trim: { hi: '#8e98b0', lo: '#2c3444', bolt: '#c8d0dc' } },
  [T.IRON]: { base: '#4a5568', light: '#5d6a80', dark: '#384154', speck: '#d6c7b8', speckCount: 7, glint: '#fff6e8' },
  [T.COPPER]: { base: '#4a5568', light: '#5d6a80', dark: '#384154', speck: '#e08a3c', speckCount: 7, glint: '#ffd0a0' },
  [T.BEDROCK]: { base: '#1a1d29', light: '#252938', dark: '#101219', detail: 'cracks' },
  [T.SCAFFOLD]: { base: '#3b4658', light: '#7d8da6', dark: '#2a3242', speck: '#c9a35a', speckCount: 0, detail: 'frame' },
  [T.PAD]: { base: '#2b3a4a', light: '#36e0e8', dark: '#1d2733', detail: 'pad' },
  [T.SOIL]: { base: '#4a3a2a', light: '#5e4a34', dark: '#33281d', speck: '#3f6a34', speckCount: 3, detail: 'roots' },
  // Calm ash gets pale cinders; the orange heat lives in clustered crust cracks (src/render/ashfx.ts).
  [T.ASH]: { base: '#4a4446', light: '#5e5759', dark: '#343032', speck: '#8a7d78', speckCount: 2, detail: 'ripples' },
  [T.FROST]: { base: '#5a7390', light: '#7f9ab8', dark: '#41566e', speck: '#cfe8ff', speckCount: 3, detail: 'cracks' },
  // Crystal sand stays calm: a grid of bright specks made the Flats read as one wallpaper.
  [T.SAND]: { base: '#6a5a8a', light: '#8272a6', dark: '#4e4268', speck: '#a892d0', speckCount: 1, detail: 'prisms' },
  [T.CRYSTAL]: { base: '#3a2a5e', light: '#8a5fd6', dark: '#261c40', detail: 'facets' },
  [T.RUIN]: { base: '#3d4152', light: '#525870', dark: '#2a2d3a', detail: 'bricks' },
  [T.CIRCUIT]: { base: '#1f3a2a', light: '#2f5a3e', dark: '#142a1e', speck: '#c9a35a', speckCount: 3, detail: 'frame' },
  [T.CIRCUIT_ORE]: { base: '#1f3a2a', light: '#ffe08a', dark: '#142a1e', speck: '#ffcf4a', speckCount: 6, glint: '#ffffff', detail: 'facets' },
  [T.PLASMA_ROCK]: { base: '#3a1a22', light: '#5a2a34', dark: '#260e16', speck: '#ff5a8a', speckCount: 2, detail: 'cracks' },
  [T.PLASMA_ORE]: { base: '#3a1a22', light: '#ff9ab8', dark: '#260e16', speck: '#ff5a8a', speckCount: 6, glint: '#ffffff', detail: 'facets' },
  [T.CORE_ROCK]: { base: '#1e1028', light: '#2e1a3e', dark: '#12081a', speck: '#9a2aa8', speckCount: 2, detail: 'cracks' },
  [T.CORE_ORE]: { base: '#1e1028', light: '#ff9aff', dark: '#12081a', speck: '#ff5aff', speckCount: 6, glint: '#ffffff', detail: 'facets' },
  [T.BASALT]: { base: '#24232b', light: '#3a3842', dark: '#141319', speck: '#ff6028', speckCount: 1, detail: 'cracks' },
  [T.REINFORCED]: { base: '#3f4a5e', light: '#8a9ab8', dark: '#262d3c', speck: '#ffb03a', speckCount: 2, glint: '#e6eeff', detail: 'rivets', trim: { hi: '#b8c4dc', lo: '#1e2430', bolt: '#ffb03a' } },
  [T.SHIELD]: { base: '#1d4a66', light: '#5ad8ff', dark: '#10283a', speck: '#c8f6ff', speckCount: 4, glint: '#ffffff', detail: 'rivets' },
  [T.GATE]: { base: '#0b2a3a', light: '#36e0e8', dark: '#061620', speck: '#c8ffff', speckCount: 4, detail: 'pad' },
  [T.ICE]: { base: '#8fc4e0', light: '#e6f6ff', dark: '#5a8cb0', speck: '#ffffff', speckCount: 3, glint: '#ffffff', detail: 'cracks' },
  [T.AQUARIUM]: { base: '#1c6a9a', light: '#6ac8f0', dark: '#0f3f66', detail: 'tank', trim: { hi: '#c8eaff', lo: '#0a2a44', bolt: '#9ad8ff' } },
  [T.OBSIDIAN]: { base: '#1a1030', light: '#6a4aa8', dark: '#0a0618', speck: '#b89aff', speckCount: 3, glint: '#ffffff', detail: 'facets' },
  [T.BLOOM]: { base: '#3a1446', light: '#c85ae8', dark: '#1c0824', speck: '#ff9cf0', speckCount: 0, detail: 'bloom' },
  [T.BLOOM_HEART]: { base: '#2a0c34', light: '#ff7ad8', dark: '#12041a', speck: '#fff0fc', speckCount: 0, detail: 'heart' },
  [T.CLEANSER]: { base: '#46566c', light: '#8fa2bc', dark: '#232c3a', speck: '#6affd8', speckCount: 0, detail: 'cleanser' },
  // Station hull: pale off-white plating, so a wreck reads as a fallen ship, not as rock.
  [T.HULL]: { base: '#8d93a8', light: '#cdd3e4', dark: '#545a70', speck: '#ff7a3a', speckCount: 0, detail: 'hull' },
  // Echo ore: magenta prisms in near-black rock, unlike any earlier ore.
  [T.ECHO]: { base: '#1e1428', light: '#ff6ad5', dark: '#0e0814', speck: '#ffd0f4', speckCount: 0, detail: 'facets' },
  [T.GRAVCORE]: { base: '#1a2250', light: '#8fa8ff', dark: '#0a0e28', speck: '#ffffff', speckCount: 0, detail: 'core' },
  [T.SPORE]: { base: '#2a6a5a', light: '#5ae8b8', dark: '#143a34', speck: '#e8fff0', speckCount: 0, detail: 'gills' },
  [T.CHARGE]: { base: '#6a2a1a', light: '#ff8a4a', dark: '#2a0e08', speck: '#ffd23a', speckCount: 2, detail: 'hazard' },
  // Dune sand: warm sandstone with wind-ripple crests (lit top, shadowed lee) so a sea reads as desert, not crystal.
  [T.DUNE]: { base: '#a47c4c', light: '#d0a86e', dark: '#74532e', speck: '#f0daa8', speckCount: 1, detail: 'dunes' },
  [T.GRAVEL]: { base: '#7a756c', light: '#a8a296', dark: '#55514a', speck: '#cfc8b8', speckCount: 10, detail: 'ripples' },
  [T.TILLED]: { base: '#3f2f22', light: '#5e4a34', dark: '#281d14', detail: 'furrows' },
  [T.PANEL]: { base: '#56627a', light: '#7d8ba6', dark: '#3c4659', detail: 'panel', trim: { hi: '#a9b6cf', lo: '#2a3242', bolt: '#d0d8e6' } },
  [T.HAZARD]: { base: '#2b2d33', light: '#e8b82a', dark: '#1a1b20', detail: 'hazard', trim: { hi: '#f4d25a', lo: '#14151a', bolt: '#e8b82a' } },
  [T.BRICK]: { base: '#8a4434', light: '#b06048', dark: '#5c2c22', detail: 'bricks' },
  [T.GRATE]: { base: '#2a303c', light: '#8a96a8', dark: '#161a22', detail: 'grate' },
  [T.SLUICE]: { base: '#4a3a26', light: '#d89a3c', dark: '#241a10', detail: 'sluice' },
  [T.NEON_CYAN]: { base: '#0f3a44', light: '#7ff6ff', dark: '#082228', detail: 'neon', trim: { hi: '#c8ffff', lo: '#0a2a32', bolt: '#36e0e8' } },
  [T.NEON_PINK]: { base: '#44102f', light: '#ff9ae0', dark: '#2a081c', detail: 'neon', trim: { hi: '#ffd0f0', lo: '#2a081c', bolt: '#ff5ac8' } },
  [T.WRECK]: { base: '#3a3f4a', light: '#6b7080', dark: '#22252c', speck: '#e8a33d', speckCount: 2, glint: '#36e0e8', detail: 'rivets' },
};

const OUTLINE = '#161a24';

const PRISM_HI = '#b9a6dc';

/** Crystal-sand marks for one tile variant as [x, y, width, shade] runs on the 16 px tile. Pure. */
export function prismMarks(v: number): readonly (readonly [number, number, number, 'hi' | 'mid' | 'lo'])[] {
  const kinds = [
    // A shard leaning right, lit on its left face.
    [[9, 4, 1, 'hi'], [8, 5, 1, 'hi'], [9, 5, 1, 'mid'], [7, 6, 1, 'hi'], [8, 6, 2, 'mid'], [6, 7, 1, 'hi'], [7, 7, 2, 'mid'], [9, 7, 1, 'lo'], [6, 8, 2, 'mid'], [8, 8, 1, 'lo'], [6, 9, 2, 'lo']],
    // Two short sediment seams.
    [[2, 5, 6, 'mid'], [3, 6, 5, 'lo'], [9, 12, 5, 'mid'], [10, 13, 4, 'lo']],
    // Plain grain.
    [[4, 11, 2, 'lo'], [11, 3, 2, 'mid']],
    // A small shard leaning left, low in the tile.
    [[4, 9, 1, 'hi'], [4, 10, 2, 'mid'], [5, 11, 2, 'mid'], [4, 11, 1, 'hi'], [6, 12, 1, 'mid'], [5, 12, 1, 'lo'], [6, 13, 2, 'lo']],
  ] as const;
  return kinds[((v % kinds.length) + kinds.length) % kinds.length];
}

/**
 * Dune sand marks: three wind-ripple crests per tile, each a lit crest pixel with a shadowed lee under it.
 * The crest wave has a 16 px period so ripples run on across neighbouring tiles; variants shift the phase
 * and break one crest so a sea does not read as wallpaper. [x, y, shade]. Pure.
 */
/** Bloom veins: two wandering strands and a few lit pustules, different per variant. */
export function bloomMarks(v: number): [number, number, 'hi' | 'lo' | 'bud'][] {
  const out: [number, number, 'hi' | 'lo' | 'bud'][] = [];
  for (let s = 0; s < 2; s++) {
    let y = 3 + s * 7 + Math.floor(hash2(s, v, 61) * 4);
    for (let x = 0; x < TS; x++) {
      if (hash2(x, v + s * 7, 62) > 0.6) y += hash2(x, v + s, 63) > 0.5 ? 1 : -1;
      y = Math.max(1, Math.min(TS - 2, y));
      out.push([x, y, 'hi'], [x, y + 1, 'lo']);
    }
  }
  for (let i = 0; i < 3; i++) out.push([1 + Math.floor(hash2(i, v, 64) * (TS - 2)), 1 + Math.floor(hash2(i, v, 65) * (TS - 2)), 'bud']);
  return out;
}

export function duneMarks(v: number): [number, number, 'hi' | 'lo'][] {
  const out: [number, number, 'hi' | 'lo'][] = [];
  const wave = [0, 0, 1, 1, 1, 2, 2, 2, 2, 1, 1, 1, 0, 0, 0, 0];
  const gap = (v * 5) % 16;
  for (let r = 0; r < 3; r++) {
    const y0 = 1 + r * 5;
    for (let x = 0; x < 16; x++) {
      if (r === v % 3 && Math.abs(x - gap) < 3) continue;
      const y = y0 + wave[(x + v * 3 + r * 6) % 16];
      out.push([x, y, 'hi']);
      if (y + 1 < 16) out.push([x, y + 1, 'lo']);
    }
  }
  return out;
}

/**
 * Spore cap marks: a rounded cap (lit crown, dark rim at row 6) over a stem of vertical gills, so the
 * block reads as a mushroom, not a circuit board. Variants shift the gill phase. [x, y, shade].
 */
export function gillMarks(v: number): [number, number, 'hi' | 'mid' | 'lo' | 'spot'][] {
  const out: [number, number, 'hi' | 'mid' | 'lo' | 'spot'][] = [];
  // A clean cap and underside: wipe the shared stone noise so spots and gills read.
  for (let y = 3; y < 16; y++) for (let x = 0; x < 16; x++) out.push([x, y, 'mid']);
  // Round the cap's top corners into the dark, then a bright crown line and a lit upper band.
  for (const [x, y] of [[0, 0], [1, 0], [2, 0], [0, 1], [15, 0], [14, 0], [13, 0], [15, 1]]) out.push([x, y, 'lo']);
  for (let x = 3; x < 13; x++) out.push([x, 0, 'hi']);
  for (let x = 2; x < 14; x++) out.push([x, 1, (x + v) % 5 === 0 ? 'mid' : 'hi']);
  for (let x = 1; x < 15; x++) out.push([x, 2, (x + v) % 4 === 0 ? 'hi' : 'mid']);
  for (let x = 0; x < 16; x++) out.push([x, 6, 'lo']);
  // Pale spots on the crown: the mark that reads "mushroom" at a glance. Two per tile, placed by variant.
  const sx = [[3, 9], [2, 10], [5, 11], [4, 12]][((v % 4) + 4) % 4];
  for (const [i, x0] of sx.entries()) {
    const y0 = 2 + ((v + i) % 2);
    for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1], [-1, 1], [2, 1]]) if (!(dy === 0 && (dx < 0 || dx > 1))) out.push([x0 + dx, y0 + dy, 'spot']);
  }
  // Underside shadow, then gills that fan in from the rim toward the stem (parallel stripes read as a vent grille).
  for (let x = 0; x < 16; x++) out.push([x, 7, (x + v) % 3 === 0 ? 'lo' : 'mid']);
  for (let g = 0; g < 5; g++) {
    const x0 = 1 + g * 3.25 + (v % 2) * 0.5;
    for (let y = 8; y < 16; y++) {
      if (y > 13 && (g + y) % 2) continue;
      const x = Math.round(x0 + (7.5 - x0) * ((y - 8) / 11));
      out.push([x, y, 'lo']);
    }
  }
  return out;
}

/** Base texture of one tile variant as TS*TS colours (null = transparent). Pure apart from hash2. */
export function tileTexture(id: number, v: number): (string | null)[] {
  const look = LOOK[id];
  const px: (string | null)[] = new Array(TS * TS).fill(look ? look.base : null);
  if (!look) return px;
  const put = (x: number, y: number, c: string): void => {
    if (x >= 0 && y >= 0 && x < TS && y < TS) px[y * TS + x] = c;
  };
  for (let y = 0; y < TS; y++) {
    for (let x = 0; x < TS; x++) {
      const h = hash2(x + v * 31, y + id * 17, 1234);
      if (h > 0.88) put(x, y, look.light);
      else if (h < 0.08) put(x, y, look.dark);
    }
  }
  switch (look.detail) {
    case 'rivets':
      if (v % 2 === 0) {
        for (const [rx, ry] of [[3, 3], [12, 3], [3, 12], [12, 12]]) {
          put(rx, ry, '#8e98b0');
          put(rx + 1, ry + 1, look.dark);
        }
      } else if (v === 1) {
        for (let x = 0; x < TS; x++) {
          put(x, 7, look.dark);
          put(x, 8, look.light);
        }
      }
      break;
    case 'panel':
      // Smooth plate: a seam down the middle on alternate variants, no speckle noise.
      for (let i = 0; i < TS; i++) {
        if (v % 2 === 0) { put(7, i, look.dark); put(8, i, look.light); }
        else { put(i, 7, look.dark); put(i, 8, look.light); }
      }
      break;
    case 'tank': {
      // Water with a gravel bed, weed and a couple of fish; the fish differ per variant.
      for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) put(x, y, y < 3 ? look.light : look.base);
      for (let x = 0; x < TS; x++) { put(x, TS - 2, '#c9b98a'); put(x, TS - 3, '#9a8a62'); }
      for (let y = 8; y < TS - 3; y++) put(2 + (v % 3) * 4, y, '#3fbf5a');
      const fy = 5 + (v % 3);
      const fx = 4 + ((v * 5) % 6);
      for (let i = 0; i < 3; i++) put(fx + i, fy, '#ffb03a');
      put(fx - 1, fy - 1, '#ff8a2a'); put(fx - 1, fy + 1, '#ff8a2a');
      put(fx + 2, fy - 1, '#ffffff');
      put(12 - (v % 4), 9 + (v % 2), '#7ff6ff');
      break;
    }
    case 'furrows':
      for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) {
        if (y % 4 === 1) put(x, y, look.dark);
        else if (y % 4 === 2) put(x, y, look.light);
      }
      break;
    case 'hazard':
      for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) {
        if (((x + y + v * 2) >> 2) % 2 === 0) put(x, y, look.light);
        else put(x, y, look.dark);
      }
      break;
    case 'grate':
      for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) {
        if (x % 4 === 1 || y % 4 === 1) put(x, y, look.light);
        else if (x % 4 === 2 || y % 4 === 2) put(x, y, look.dark);
        else put(x, y, '#0c0f15');
      }
      break;
    case 'sluice':
      // A rusted hatch: amber frame rails top and bottom, drain slots with water showing below.
      for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) {
        if (y < 2 || y >= TS - 2) put(x, y, y === 0 || y === TS - 2 ? look.light : look.dark);
        else if (x % 4 === 1 || x % 4 === 2) put(x, y, y >= TS - 6 ? '#1d5a8a' : '#0c0f15');
        else put(x, y, x % 4 === 3 ? look.light : look.base);
      }
      put(1, 1, '#ffe0a0');
      put(TS - 2, 1, '#ffe0a0');
      break;
    case 'neon':
      for (let y = 3; y < TS - 3; y++) for (let x = 3; x < TS - 3; x++) put(x, y, look.light);
      for (let y = 5; y < TS - 5; y++) for (let x = 5; x < TS - 5; x++) put(x, y, '#ffffff');
      break;
    case 'flakes':
      for (let i = 0; i < 4; i++) {
        const fx = 2 + Math.floor(hash2(i, v, 41) * 11);
        const fy = 2 + Math.floor(hash2(v, i, 43) * 11);
        put(fx, fy, '#a8705a');
        put(fx + 1, fy, '#a8705a');
        put(fx, fy + 1, look.dark);
        put(fx + 1, fy + 1, look.dark);
      }
      break;
    case 'cracks': {
      let cx = 3 + Math.floor(hash2(v, 5, 77) * 10);
      for (let y = 2; y < 14; y++) {
        put(cx, y, look.dark);
        if (hash2(y, v, 78) > 0.5) cx += hash2(y, v, 79) > 0.5 ? 1 : -1;
      }
      break;
    }
    case 'frame':
      for (let i = 0; i < TS; i++) {
        put(i, 1, look.light);
        put(1, i, look.light);
        put(i, TS - 2, look.dark);
        put(TS - 2, i, look.dark);
        put(i, i, '#55627a');
        put(TS - 1 - i, i, '#55627a');
      }
      put(7, 7, '#c9a35a');
      put(8, 8, '#c9a35a');
      break;
    case 'bricks':
      for (let y = 0; y < TS; y++) {
        const row = Math.floor(y / 4);
        for (let x = 0; x < TS; x++) {
          if (y % 4 === 3) put(x, y, look.dark);
          else if ((x + (row % 2) * 4 + v) % 8 === 0) put(x, y, look.dark);
          else if (y % 4 === 0) put(x, y, look.light);
        }
      }
      if (v === 3) for (let i = 0; i < 4; i++) put(6 + i, 9 + (i % 2), '#4f9a3f');
      break;
    case 'facets': {
      // Two or three bright crystal prisms in dark matrix.
      const n = 2 + (v % 2);
      for (let k = 0; k < n; k++) {
        const cx = 3 + Math.floor(hash2(k, v, 71) * 10);
        const cy = 3 + Math.floor(hash2(v, k, 73) * 9);
        for (let i = 0; i < 5; i++) {
          put(cx, cy + i, look.light);
          put(cx + 1, cy + i, look.speck ?? (i < 2 ? '#e8d8ff' : '#b08ae8'));
          if (i > 1) put(cx - 1, cy + i, '#6a48b0');
        }
        put(cx, cy - 1, '#ffffff');
      }
      break;
    }
    case 'ripples':
      for (let y = 3; y < TS; y += 5) for (let x = 0; x < TS; x++) if (hash2(x >> 2, y, v + 81) > 0.35) put(x, y + ((x >> 3) & 1), look.light);
      break;
    case 'dunes':
      for (const [x, y, c] of duneMarks(v)) put(x, y, c === 'hi' ? look.light : look.dark);
      break;
    case 'bloom':
      for (const [x, y, c] of bloomMarks(v)) put(x, y, c === 'hi' ? look.light : c === 'lo' ? look.dark : (look.speck ?? look.light));
      break;
    case 'hull':
      // Two offset plates with a lit top edge, a seam and rivets; one variant carries an orange stripe.
      for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) {
        const seam = y % 8 === 7 || x === (y < 8 ? 5 : 11);
        if (seam) put(x, y, look.dark);
        else if (y % 8 === 0) put(x, y, look.light);
      }
      for (const [x, y] of [[2, 2], [13, 2], [2, 10], [8, 10]]) { put(x, y, look.light); put(x, y + 1, look.dark); }
      if (v === 2) for (let x = 0; x < TS; x++) if ((x >> 1) % 2 === 0) put(x, 4, look.speck ?? look.light);
      break;
    case 'core':
      // A caged orb: corner clamps around a bright centre.
      for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) {
        const d = Math.hypot(x - 7.5, y - 7.5);
        if (d < 2) put(x, y, look.speck ?? look.light);
        else if (d < 4.5) put(x, y, look.light);
        else if (d < 6 && d >= 5) put(x, y, look.light);
        else if ((x < 3 || x > 12) && (y < 3 || y > 12)) put(x, y, '#cdd3e4');
      }
      break;
    case 'cleanser':
      // A squat tank with a lit intake vial and a nozzle on top.
      for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) {
        if (y < 2 || y > TS - 3) put(x, y, look.dark);
        else if (x >= 5 && x <= 10 && y >= 4 && y <= 11) put(x, y, x === 5 || x === 10 || y === 4 || y === 11 ? look.dark : (look.speck ?? look.light));
        else if (x === 2 || x === TS - 3) put(x, y, look.light);
      }
      break;
    case 'heart':
      // A swollen knot: dark rim, pink flesh, a white-hot core and four roots to the corners.
      for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) {
        const d = Math.hypot(x - (TS - 1) / 2, y - (TS - 1) / 2);
        if (d < 2) put(x, y, look.speck ?? look.light);
        else if (d < 4.5) put(x, y, look.light);
        else if (d < 6) put(x, y, look.dark);
        else if (Math.abs(Math.abs(x - (TS - 1) / 2) - Math.abs(y - (TS - 1) / 2)) < 1) put(x, y, '#8a2a9a');
      }
      break;
    case 'gills':
      for (const [x, y, c] of gillMarks(v)) put(x, y, c === 'hi' ? look.light : c === 'lo' ? look.dark : c === 'spot' ? (look.speck ?? look.light) : look.base);
      break;
    case 'prisms':
      // Each variant is its own piece of ground: a leaning shard, a short seam, or plain grain.
      for (const [dx, dy, w, c] of prismMarks(v)) for (let i = 0; i < w; i++) put(dx + i, dy, c === 'hi' ? PRISM_HI : c === 'lo' ? look.dark : look.light);
      break;
    case 'roots':
      for (let i = 0; i < 2; i++) {
        let rx = 3 + Math.floor(hash2(i, v, 83) * 10);
        for (let y = 0; y < 9; y++) {
          put(rx, y, '#6b4a2e');
          if (hash2(y, i + v, 84) > 0.6) rx += hash2(y, v, 85) > 0.5 ? 1 : -1;
        }
      }
      break;
    case 'pad':
      for (let x = 1; x < TS - 1; x++) {
        put(x, 1, look.light);
        put(x, 2, look.light);
      }
      put(3 + (v % 2) * 6, 6, '#ffcf4a');
      put(4 + (v % 2) * 6, 6, '#ffcf4a');
      put(3 + (v % 2) * 6, 7, '#ffcf4a');
      put(4 + (v % 2) * 6, 7, '#ffcf4a');
      break;
  }
  if (look.speck) {
    for (let i = 0; i < (look.speckCount ?? 0); i++) {
      const x = 2 + Math.floor(hash2(i, v, id * 91) * 11);
      const y = 2 + Math.floor(hash2(v, i, id * 57) * 11);
      put(x, y, look.speck);
      put(x + 1, y, look.speck);
      put(x, y + 1, look.speck);
      put(x + 1, y + 1, look.dark);
      if (look.glint && i % 2 === 0) put(x, y, look.glint);
    }
  }
  return px;
}

/** Texture plus autotile edges for one neighbour mask. */
export function autotilePixels(id: number, v: number, mask: number): (string | null)[] {
  const look = LOOK[id];
  const px = tileTexture(id, v);
  if (!look) return px;
  const slope = mask >= MASKS;
  for (let y = 0; y < TS; y++) {
    for (let x = 0; x < TS; x++) {
      const e = slope ? slopePixel(mask, x, y, TS) : edgePixel(mask, x, y, TS);
      if (e === 'x') px[y * TS + x] = null;
      else if (e === 'o') px[y * TS + x] = OUTLINE;
      else if (e === 'l') px[y * TS + x] = look.light;
      else if (e === 'd') px[y * TS + x] = look.dark;
    }
  }
  if (look.trim && !slope) applyTrim(px, mask, look.trim);
  return px;
}

/** Look of a block id, for tests and the gallery. */
export function tileTrim(id: number): Trim | undefined {
  return LOOK[id]?.trim;
}

/**
 * Frames the exposed sides of a built block so walls read as architecture, not rock: a bright band
 * one pixel in on top/left, a lip on bottom/right, a shadow line inside it, bolts in exposed corners.
 */
function applyTrim(px: (string | null)[], mask: number, t: Trim): void {
  const L = TS - 1;
  const set = (x: number, y: number, c: string): void => {
    if (px[y * TS + x] !== null && px[y * TS + x] !== OUTLINE) px[y * TS + x] = c;
  };
  for (let i = 1; i < L; i++) {
    if (mask & EDGE_N) {
      set(i, 1, t.hi);
      set(i, 2, t.lo);
    }
    if (mask & EDGE_W) {
      set(1, i, t.hi);
      set(2, i, t.lo);
    }
    if (mask & EDGE_S) set(i, L - 2, t.lo);
    if (mask & EDGE_E) set(L - 2, i, t.lo);
  }
  const corners: [number, number, number][] = [
    [EDGE_N | EDGE_W, 3, 3],
    [EDGE_N | EDGE_E, L - 4, 3],
    [EDGE_S | EDGE_W, 3, L - 4],
    [EDGE_S | EDGE_E, L - 4, L - 4],
  ];
  for (const [m, x, y] of corners) {
    if ((mask & m) !== m) continue;
    set(x, y, t.bolt);
    set(x + 1, y + 1, t.lo);
  }
}

/** Atlas column for a variant and neighbour mask. */
export function atlasCol(v: number, mask: number): number {
  return mask * VARIANTS + v;
}

export const TILE_COLORS: Record<number, string> = {
  [T.RUST]: '#935c48',
  [T.METAL]: '#6c7a92',
  [T.IRON]: '#d6c7b8',
  [T.COPPER]: '#e08a3c',
  [T.BEDROCK]: '#252938',
  [T.PAD]: '#36e0e8',
  [T.TORCH]: '#ffb03a',
  [T.LADDER]: '#c9a35a',
  [T.SCAFFOLD]: '#7d8da6',
  [T.PLATFORM]: '#9fb0c8',
  [T.DOOR]: '#6fa8c9',
  [T.WALL]: '#3a4356',
  [T.SOIL]: '#5e4a34',
  [T.ASH]: '#5e5759',
  [T.FROST]: '#9fcbe8',
  [T.SAND]: '#8272a6',
  [T.ICE]: '#bfe6f5',
  [T.JUMP_PAD]: '#36e0e8',
  [T.CRYSTAL]: '#c08cff',
  [T.RUIN]: '#525870',
  [T.TRUNK]: '#6b4a2e',
  [T.LEAVES]: '#4f9a3f',
  [T.PLANT]: '#7fcf5a',
  [T.CHEST]: '#c9a35a',
  [T.TERMINAL]: '#36e0e8',
  [T.WRECK]: '#e8a33d',
  [T.WATER]: '#2a82dc',
  [T.CIRCUIT]: '#2f5a3e',
  [T.CIRCUIT_ORE]: '#ffcf4a',
  [T.PLASMA_ROCK]: '#5a2a34',
  [T.PLASMA_ORE]: '#ff5a8a',
  [T.CORE_ROCK]: '#2e1a3e',
  [T.CORE_ORE]: '#ff5aff',
  [T.GATE]: '#36e0e8',
  [T.ACID_POOL]: '#7fff4a',
  [T.MAGMA]: '#ff6028',
  [T.BASALT]: '#3a3842',
  [T.TURRET]: '#ff6a4a',
  [T.SPIKES]: '#c9d0e4',
  [T.REINFORCED]: '#8a9ab8',
  [T.SHIELD]: '#5ad8ff',
  [T.TABLE]: '#a07a4a',
  [T.LAMP]: '#ffe08a',
  [T.SCREEN]: '#36e0e8',
  [T.POT_PLANT]: '#5ac85a',
  [T.BANNER]: '#e04a5a',
  [T.BED]: '#6a8ad8',
  [T.BED_FOOT]: '#6a8ad8',
  [T.TABLE_END]: '#a07a4a',
  [T.CHAIR]: '#c9a35a',
  [T.SHELF]: '#b08a52',
  [T.SIGNAL]: '#ff6a3a',
  [T.SWITCH]: '#7be0a8',
  [T.SGATE]: '#5a8cc9',
  [T.SGATE_OPEN]: '#2b3f5c',
  [T.STRAP]: '#d9b25a',
  [T.TDOOR]: '#c98a5a',
  [T.TDOOR_OPEN]: '#4a3828',
  [T.WINDOW]: '#9fd8ff',
  [T.LIFT]: '#5ad8ff',
  [T.AQUARIUM]: '#6ac8f0',
  [T.GRAVEL]: '#a8a296',
  [T.CHARGE]: '#ff8a4a',
  [T.PLATE]: '#c9a23a',
  [T.ZIP]: '#5ae0d0',
  [T.SPORE]: '#5ae8b8',
  [T.BLOOM]: '#c85ae8',
  [T.BLOOM_HEART]: '#ff7ad8',
  [T.CLEANSER]: '#6affd8',
  [T.HULL]: '#cdd3e4',
  [T.GRAVCORE]: '#8fa8ff',
  [T.ECHO]: '#ff6ad5',
  [T.DUNE]: '#d0a86e',
  [T.OBSIDIAN]: '#6a4aa8',
  [T.TILLED]: '#5e4a34',
  [T.PANEL]: '#7d8ba6',
  [T.HAZARD]: '#e8b82a',
  [T.BRICK]: '#a8503c',
  [T.GRATE]: '#8a96a8',
  [T.SLUICE]: '#ffb648',
  [T.NEON_CYAN]: '#36e0e8',
  [T.NEON_PINK]: '#ff5ac8',
};

export function makeCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function hexRgb(c: string): [number, number, number] {
  const n = parseInt(c.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Atlas: one row per tile id; columns are SHAPES x VARIANTS autotile cells (16 edge masks + 2 slope caps; see atlasCol). */
export function buildAtlas(): HTMLCanvasElement {
  const cols = SHAPES * VARIANTS;
  const canvas = makeCanvas(TS * cols, TS * TILES.length);
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  const img = ctx.createImageData(canvas.width, canvas.height);
  const cache = new Map<string, [number, number, number]>();
  for (let id = 1; id < TILES.length; id++) {
    if (!LOOK[id]) continue;
    for (let mask = 0; mask < SHAPES; mask++) {
      for (let v = 0; v < VARIANTS; v++) {
        const px = autotilePixels(id, v, mask);
        const ox = atlasCol(v, mask) * TS;
        const oy = id * TS;
        for (let i = 0; i < px.length; i++) {
          const c = px[i];
          if (!c) continue;
          let rgb = cache.get(c);
          if (!rgb) cache.set(c, (rgb = hexRgb(c)));
          const o = ((oy + Math.floor(i / TS)) * canvas.width + ox + (i % TS)) * 4;
          img.data[o] = rgb[0];
          img.data[o + 1] = rgb[1];
          img.data[o + 2] = rgb[2];
          img.data[o + 3] = 255;
        }
      }
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

/** Back-wall looks by wall id (W in world.ts): dark, low-contrast so the foreground reads first. */
const WALL_LOOK: Record<number, Look> = {
  1: { base: '#2e2026', light: '#3a2a2f', dark: '#22171c', detail: 'flakes' },
  2: { base: '#1e2230', light: '#272c3c', dark: '#161923', detail: 'cracks' },
  3: { base: '#2f3748', light: '#3d475c', dark: '#232a38', detail: 'rivets' },
  4: { base: '#38425a', light: '#46526c', dark: '#29314a', detail: 'panel' },
  5: { base: '#4a2a26', light: '#5e3830', dark: '#341c1a', detail: 'bricks' },
  6: { base: '#2c2e34', light: '#5a4c1c', dark: '#1c1d22', detail: 'hazard' },
};
export const WALL_KINDS = 7;
/**
 * Natural cave walls in the deeper layers (index = layer). Each is well below its layer's rock in
 * brightness, so a lit open cave reads as a hollow behind the blocks, never brighter than them:
 * dark circuit mesh with faint traces, plasma basalt with dim veins, core obsidian.
 */
export const LAYER_WALL_LOOK: (Look | null)[] = [
  null,
  { base: '#0e1a13', light: '#15281c', dark: '#09120d', speck: '#4a3f22', detail: 'traces' },
  { base: '#190a0f', light: '#241016', dark: '#10060a', speck: '#5a1e34', detail: 'cracks' },
  { base: '#0c0612', light: '#150b1e', dark: '#07030b', speck: '#3e1448', detail: 'cracks' },
];
/** Atlas rows: the WALL_KINDS W ids, then one row per deeper layer's natural cave wall. */
export const WALL_ROWS = WALL_KINDS + LAYER_WALL_LOOK.length - 1;

/** Atlas row for wall `wall` in depth layer `layer`: natural cave walls (rust or rock) take the layer's look; plates never change. */
export function wallRow(wall: number, layer: number): number {
  if ((wall === 1 || wall === 2) && layer > 0 && LAYER_WALL_LOOK[layer]) return WALL_KINDS + layer - 1;
  return wall;
}

/** One wall variant as TS*TS colours (null for W.NONE). Panels get a bevel so built rooms read as rooms. */
export function wallTexture(wall: number, v: number): (string | null)[] {
  const look = wall >= WALL_KINDS ? LAYER_WALL_LOOK[wall - WALL_KINDS + 1] : WALL_LOOK[wall];
  if (!look) return new Array(TS * TS).fill(null);
  const px: string[] = new Array(TS * TS).fill(look.base);
  const put = (x: number, y: number, c: string): void => {
    if (x >= 0 && y >= 0 && x < TS && y < TS) px[y * TS + x] = c;
  };
  for (let y = 0; y < TS; y++) {
    for (let x = 0; x < TS; x++) {
      const h = hash2(x + v * 13, y + wall * 29, 4321);
      if (h > 0.9) put(x, y, look.light);
      else if (h < 0.1) put(x, y, look.dark);
    }
  }
  if (look.detail === 'flakes') {
    for (let i = 0; i < 3; i++) put(2 + Math.floor(hash2(i, v, 51) * 12), 2 + Math.floor(hash2(v, i, 53) * 12), look.light);
  } else if (look.detail === 'cracks') {
    let cx = 3 + Math.floor(hash2(v, 7, 61) * 10);
    for (let y = 0; y < TS; y++) {
      // Deep-layer walls carry a dim glowing vein in some cracks (plasma, core).
      put(cx, y, look.speck && v % 2 === 0 && y > 3 && y < TS - 3 ? look.speck : look.dark);
      if (hash2(y, v, 62) > 0.6) cx += hash2(y, v, 63) > 0.5 ? 1 : -1;
    }
  } else if (look.detail === 'traces') {
    // Circuit mesh: a faint board grid with one trace bending across and a dim solder pad.
    for (let i = 0; i < TS; i += 4) {
      for (let j = 0; j < TS; j++) {
        if (hash2(i, j + v * 7, 71) > 0.35) put(i, j, look.dark);
        if (hash2(j + v * 5, i, 72) > 0.35) put(j, i, look.dark);
      }
    }
    let ty = 2 + Math.floor(hash2(v, 3, 73) * 12);
    for (let x = 0; x < TS; x++) {
      put(x, ty, look.light);
      if (x % 5 === 4 && hash2(x, v, 74) > 0.5) ty = Math.max(1, Math.min(TS - 2, ty + (hash2(v, x, 75) > 0.5 ? 1 : -1)));
    }
    const sx = 1 + Math.floor(hash2(v, 9, 76) * 14);
    if (look.speck) put(sx, ty, look.speck);
  } else if (look.detail === 'rivets') {
    for (let i = 0; i < TS; i++) {
      put(i, 0, look.light);
      put(0, i, look.light);
      put(i, TS - 1, look.dark);
      put(TS - 1, i, look.dark);
    }
    for (const [rx, ry] of [[2, 2], [13, 2], [2, 13], [13, 13]]) put(rx, ry, '#566077');
  } else if (look.detail === 'panel') {
    for (let i = 0; i < TS; i++) {
      put(i, 0, look.light); put(0, i, look.light); put(i, TS - 1, look.dark); put(TS - 1, i, look.dark);
      put(i, 7, look.dark); put(i, 8, look.light);
    }
  } else if (look.detail === 'bricks') {
    for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) {
      if (y % 4 === 3) put(x, y, look.dark);
      else if ((x + (Math.floor(y / 4) % 2) * 4) % 8 === 0) put(x, y, look.dark);
    }
  } else if (look.detail === 'hazard') {
    for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) if (((x + y) >> 2) % 2 === 0) put(x, y, look.light);
  }
  return px;
}

export function buildWallAtlas(): HTMLCanvasElement {
  const c = makeCanvas(TS * VARIANTS, TS * WALL_ROWS);
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  for (let wl = 1; wl < WALL_ROWS; wl++) {
    for (let v = 0; v < VARIANTS; v++) {
      const px = wallTexture(wl, v);
      for (let i = 0; i < px.length; i++) {
        const col = px[i];
        if (!col) continue;
        ctx.fillStyle = col;
        ctx.fillRect(v * TS + (i % TS), wl * TS + Math.floor(i / TS), 1, 1);
      }
    }
  }
  return c;
}

/** Lichen strips for exposed surface tops: VARIANTS cells of TS x MOSS_H, drips hang down. */
export const MOSS_H = 5;
export function mossPixels(v: number): (string | null)[] {
  const px: (string | null)[] = new Array(TS * MOSS_H).fill(null);
  for (let x = 0; x < TS; x++) {
    px[x] = hash2(x, v, 301) > 0.5 ? '#7fd36a' : '#4f9a3f';
    px[TS + x] = '#4f9a3f';
    const drip = Math.floor(hash2(x, v, 302) * 6) - 2;
    for (let y = 2; y < 2 + drip && y < MOSS_H; y++) px[y * TS + x] = y === 1 + drip ? '#2f6a34' : '#4f9a3f';
  }
  return px;
}

export function buildMoss(): HTMLCanvasElement {
  const c = makeCanvas(TS * VARIANTS, MOSS_H);
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  for (let v = 0; v < VARIANTS; v++) {
    const px = mossPixels(v);
    for (let i = 0; i < px.length; i++) {
      const col = px[i];
      if (!col) continue;
      ctx.fillStyle = col;
      ctx.fillRect(v * TS + (i % TS), Math.floor(i / TS), 1, 1);
    }
  }
  return c;
}

/** Cave backdrop so tunnels read as depth, not as the sky. */
export function buildBackdrop(): HTMLCanvasElement {
  const c = makeCanvas(TS * 2, TS * 2);
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  ctx.fillStyle = '#17141f';
  ctx.fillRect(0, 0, c.width, c.height);
  for (let y = 0; y < c.height; y++) {
    for (let x = 0; x < c.width; x++) {
      const h = hash2(x, y, 777);
      if (h > 0.9) {
        ctx.fillStyle = '#1f1b2b';
        ctx.fillRect(x, y, 1, 1);
      } else if (h < 0.06) {
        ctx.fillStyle = '#100e17';
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  return c;
}

/** Palette-indexed pixel maps. Rows are right-padded with transparent pixels to the sprite width. */
export const PAL: Record<string, string> = {
  o: '#161a24',
  h: '#d9dde8',
  H: '#8e98b0',
  v: '#1fb8c0',
  V: '#c6fbff',
  s: '#e8a33d',
  S: '#b87a1f',
  p: '#3a4356',
  P: '#566077',
  b: '#36e0e8',
  l: '#2b2f3a',
  L: '#4a5266',
  g: '#c47f1f',
  e: '#ff4a3a',
  E: '#ffd0a0',
  c: '#d9663a',
  C: '#8f3d22',
  d: '#f0a070',
  m: '#6d4bd0',
  M: '#b48aff',
  w: '#ffffff',
  a: '#5aa6ff',
  A: '#2f64b4',
  n: '#b4dcff',
  y: '#ffe68a',
  Y: '#ff7a3c',
};

export const PLAYER_W = 16;
export const PLAYER_H = 24;

const HEAD = [
  '     oooooo',
  '    ohhhhhHo',
  '   ohhhhhhhHo',
  '   ohhhvvvvvo',
  '   ohhhvVVVvo',
  '   ohhhvvvvvo',
  '   oHhhhhhhHo',
  '    oooooooo',
];
const TORSO = [
  '  ooosssssso',
  ' oppossssSso',
  ' opbosssSSsog',
  ' opbosssSSSgo',
  ' oppoSSSSSSo',
  '  oooooooooo',
];
const LEGS: Record<string, string[]> = {
  stand: ['    olllLlo', '    olllLlo', '    olo olo', '    olo olo', '    olo olo', '    olo olo', '   olLo olLo', '   oooo oooo'],
  runA: ['    olllLlo', '   olllo oLlo', '  olLo   olo', '  olo    olo', ' olLo     olLo', ' olo       olo', 'olLo       olLo', 'oooo       oooo'],
  runB: ['    olllLlo', '    olo olo', '    olo olo', '    olo olo', '    olo olo', '   olLo olLo', '   oooo oooo', ''],
  runC: ['    olllLlo', '    olLollo', '    ollo olo', '    olo  olo', '    olo  olo', '    olLo olLo', '    oooo oooo', ''],
  climbA: ['    olllLlo', '    olo olo', '    olLo olo', '    olo  olLo', '    olo olo', '    oLo olo', '    ooo ooo', ''],
  climbB: ['    olllLlo', '    olo olo', '    olo olLo', '    olLo olo', '    olo  olo', '    olo oLo', '    ooo ooo', ''],
  jump: ['    olllLlo', '   ollo ollo', '   olo   olo', '   olLo  olLo', '   oooo  oooo', '', '', ''],
  fall: ['    olllLlo', '    olo olo', '    olo olo', '    olLo olLo', '    oooo oooo', '', '', ''],
  // Flutter kick (the renderer tilts the whole body toward the swim direction).
  kickA: ['    olllLlo', '    olo olo', '    olo olo', '    olo  olo', '    olo  olo', '    olo   olLo', '   olLo   oooo', '   oooo'],
  kickB: ['    olllLlo', '    olo olo', '    olo olo', '   olo  olo', '   olo  olo', '  olLo  olo', '  oooo  olLo', '        oooo'],
  // Seated on a vehicle: thighs forward, shins down to the footrest.
  sit: ['    olllLlo', '    ollllllllo', '    oolllllllLo', '           olo', '           olo', '          olLo', '          oooo', ''],
};

export type PlayerFrame = 'stand' | 'runA' | 'runB' | 'runC' | 'jump' | 'fall' | 'climbA' | 'climbB' | 'kickA' | 'kickB' | 'sit';
export const PLAYER_FRAMES: PlayerFrame[] = ['stand', 'runA', 'runB', 'runC', 'jump', 'fall', 'climbA', 'climbB', 'kickA', 'kickB', 'sit'];

/** Suit colours by armor tier (0-3+): shirt, shade. */
export const SUIT_TIERS: [string, string][] = [
  ['#e8a33d', '#b87a1f'],
  ['#7fd36a', '#4f9a3f'],
  ['#5aa6ff', '#3a70c0'],
  ['#d98aff', '#9a52c8'],
];

/** Full player sprite rows (24 rows) for a frame. */
export function playerRows(frame: PlayerFrame, bob = 0): string[] {
  const rows = [...HEAD, ...TORSO, ...LEGS[frame]];
  while (rows.length < PLAYER_H) rows.push('');
  // Breathing / run bob: shift head+torso down by `bob` rows, legs stay planted.
  if (bob > 0) {
    const upper = rows.slice(0, 14);
    return [...Array(bob).fill(''), ...upper, ...rows.slice(14 + bob)].slice(0, PLAYER_H);
  }
  return rows.slice(0, PLAYER_H);
}

const CRAWLER_BODY = [
  '    ooooooo',
  '  oodddccccoo o',
  ' odcccccccCCoo',
  'occcccccccCCoooo',
  'occcccccccColeeo',
  'oCcccccccCColEeo',
  ' oCCCCCCCCCooooo',
  '  ooooooooooo',
];
const CRAWLER_LEGS = [
  ['  o  o   o  o', ' o  o   o  o'],
  ['  o  o   o  o', '  o  o   o  o'],
  ['  o  o   o  o', '   o  o   o  o'],
  ['  o  o   o  o', '  o  o   o  o'],
];
/** Scrap crawler: beetle shell, head with glowing eye on the right, 4-step scuttle. 16x10. */
export const CRAWLER_ROWS: string[][] = CRAWLER_LEGS.map((legs) => [...CRAWLER_BODY, ...legs]);

const LEGS2 = (a: string, b: string): string[][] => [[a, b], [a, a], [b, a], [a, a]];

/** Rock borer: a ringed worm with a steel drill nose (right). The rings ripple as it moves. 16x8. */
const BORER_RINGS = [
  [
    '    oo  oo  o',
    '  ooddooddooHoo',
    ' occcCccCcceHhHoo',
    'occCcccCccCcHhhhh',
    'oCcCCccCCcCcHHHHo',
    ' oCCooCCooCCoHoo',
    '  oo  oo  oo o',
  ],
  [
    '  oo  oo  oo',
    ' oddooddooddHoo',
    'occCccCccCceHHhoo',
    'oCcccCcccCccHhhhh',
    'oCCccCCccCCcHHHHo',
    ' ooCCooCCooCoHoo',
    '    oo  oo   o',
  ],
];
export const BORER_ROWS: string[][] = [BORER_RINGS[0], BORER_RINGS[0], BORER_RINGS[1], BORER_RINGS[1]].map((r) => r.map((x) => x.slice(0, 16)));

/** Fuse tick: a round powder shell with a fuse stub and a spark on top, on four little legs. 16x10. */
const TICK_BODY = ['          y', '        ooY', '      ooHo', '    oocccco', '   ocddccccCo', '   ocdccceeCo', '   occcccccCo', '    oCCCCCCo'];
export const TICK_ROWS: string[][] = LEGS2('   o o  o o', '    oo   oo').map((l) => [...TICK_BODY, ...l]);

/** Lens sentry: one big survey lens in a steel hood on a tripod, looking right. 16x12. */
const SENTRY_BODY = ['     oooooo', '    ohhhhhhoo', '   ohHHHHHHHHo', '   oHcccooooo', '   oHcccoeeEo', '   oHcccooooo', '    oHHHHHHo', '     oooooo', '       ohHo'];
export const SENTRY_ROWS: string[][] = [
  ['      ooHoo', '     oH o Ho', '    oo  o  oo'],
  ['      ooHoo', '     oH o Ho', '    oo  o  oo'],
  ['      ooHoo', '      oHoHo', '     oo o oo'],
  ['      ooHoo', '     oH o Ho', '    oo  o  oo'],
].map((l) => [...SENTRY_BODY, ...l]);

/** Bulwark: a squat loader behind a tall slab shield (the bright plate on the right). 16x11. */
const BULWARK_BODY = [
  '           oooo',
  '    ooooo ohhHo',
  '  oodddccoohdHo',
  ' odccccccCohhHo',
  'occccccceeohhHo',
  'occccccccCohdHo',
  'oCccccccCCohhHo',
  ' oCCCCCCCCohhHo',
  '  oooooooo ohHo',
];
export const BULWARK_ROWS: string[][] = LEGS2('  oo  oo   oooo', '   oo  oo  oooo').map((l) => [...BULWARK_BODY, ...l]);

/**
 * Roof lurker: a hunched shell with one low eye and hooked claws that grip (drawn flipped while it
 * hangs, so the claws hold the roof). 16x10.
 */
const LURKER_BODY = ['      oooo', '    ooddddoo', '   oddccccccoo', '  odccccccccCco', '  occcccccceeco', '  occcccccceEco', '  oCCccccccCCCo', '   ooCCCCCCoo'];
export const LURKER_ROWS: string[][] = [
  [' ohoooooooooho', ' h h      h  h'],
  [' ohoooooooooho', '  h h    h h'],
].map((l) => [...LURKER_BODY, ...l]);

/** Mimic chest, sprung: the gaping lid with a row of teeth over a tongue, on stubby clawed legs. 16x13. */
const MIMIC_BODY = ['  oooooooooooo', ' odddddddddddddo', ' occcccccccccccco', ' oCCCCCCCCCCeeCo', ' ohohohohohohoho', '  ooooooooooooo', '  oo   mmmmm  oo', '  ohohohohohohoo', ' occcccHHccccccco', ' oCCCCCHHCCCCCCo', '  oooooooooooo'];
export const MIMIC_ROWS: string[][] = [
  ['  oo        oo', ' h h        h h'],
  ['   oo      oo', '  h h      h h'],
].map((l) => [...MIMIC_BODY, ...l].map((r) => r.slice(0, 16)));

/** Scrap nest: a lumpy rust mound studded with pale egg sacs round one watching eye. 16x11. */
const NEST_BODY = ['      oooo', '    ooddddooo', '   odVvddccdVo', '  odcVvccccVvco', '  occcccceeccccdo', ' odVvcccceeccVVo', ' ocVvcCCccccCvvco', 'occccCVVCCcccCCco', 'oCCccCvvCCCccCCCo', 'oCCCCCCCCCCCCCCCo', 'oooooooooooooooo'].map((r) => r.slice(0, 16));
export const NEST_ROWS: string[][] = [NEST_BODY];

/** Rust gnat: a tiny two-eyed biter on beating wings. 16x6, mostly empty so it reads as small. */
export const GNAT_ROWS: string[][] = [
  ['    ww    ww', '     wwoowww', '      occo', '      oeeo', '       oo'].map((r) => r.slice(0, 16)),
  ['', '      oooo', '    wwoccoww', '   ww oeeo ww', '       oo'],
];

/**
 * Biome natives with their own silhouettes (they were recolours of the crawler and the wisp).
 * All face right with an 'e' eye; colours come from each kind's remap in ENEMY_LOOKS.
 */
/** Vine stalker: a low leafy hunter, leaf mane up its back, thorn jaws and root legs. 16x11. */
const VINE_BODY = [
  '   o    o',
  '  odo  odo',
  '  oddooddo  oo',
  '  ooddddddooddo',
  'odooccccccocccoo',
  'oddccccccccoceeo',
  ' oocCcccCcccoEeo',
  '  oCCCCCCCCohoho',
  '  oooooooooo o',
];
export const VINE_ROWS: string[][] = LEGS2(' oCo oCo  oCo', '  oCo oCo oCo').map((l) => [...VINE_BODY, l[0], l[1].replace(/C/g, 'o')]);

/** Shard mite: a small body carrying tall crystal spikes. 16x10. */
const MITE_BODY = [
  '       oo',
  '   oo  oho  oo',
  '   oho ohdo oho',
  '    ohoohdoohdo',
  '   ohdohddohdooo',
  '  occcccccccceeo',
  ' occcccccccccEeo',
  '  oCCCCCCCCCCCCo',
];
export const MITE_ROWS: string[][] = LEGS2('  oo oo  oo oo', ' o  o o  o  o').map((l) => [...MITE_BODY, ...l]);

/** Sandworm (Dune Sea native): ringed body, toothed maw, cyan eye; faces right. 16x9. */
export const SANDWORM_ROWS: string[][] = [
  [
    '         ooooo',
    '   ooo  oddddco',
    '  odddoodccceEco',
    ' odccCodccccccohh',
    'odcccCocccccCoo',
    'occcCCocccccCohh',
    'oCCCCooCccccccco',
    ' oCCo  oCCCCCCo',
    '  oo    oooooo',
  ],
  [
    '         ooooo',
    '        oddddco',
    '   ooooodccceEcco',
    '  oddcCodccccccco',
    ' odccCCocccccCooo',
    'odccCCooccccCohh',
    'occCCo oCccccccco',
    'oCCoo  oCCCCCCo',
    ' oo     oooooo',
  ],
].map((f) => f.map((r) => r.slice(0, 16)));

/** Bloom husk (Corrupted Zone native): a hunched scrap shell with growth bursting from its back; faces right. 16x11. */
export const HUSK_ROWS: string[][] = [
  [
    '    vv   v      ',
    '   vVv  vVv     ',
    '    v ooovoo    ',
    '    oovvccccoo  ',
    '   ocvvcccccdco ',
    '  occccCCccceEco',
    '  oCccccccccccco',
    '  oCCCCcccCCooo ',
    '   oooooooooo   ',
    '   hHo    ohH   ',
    '  oooo    oooo  ',
  ],
  [
    '     v   vv     ',
    '    vVv  vVv    ',
    '     voooov     ',
    '    oovvccccoo  ',
    '   ocvvcccccdco ',
    '  occccCCccceEco',
    '  oCccccccccccco',
    '  oCCCCcccCCooo ',
    '   oooooooooo   ',
    '     hHo ohH    ',
    '    oooo oooo   ',
  ],
];

/** Rivet drifter (Orbital Wreck native): a riveted maintenance pod with a lens and two thruster stubs; faces right. 16x10. */
export const DRIFTER_ROWS: string[][] = [
  [
    '       h        ',
    '     ooooooo    ',
    '    ocdccccdo   ',
    '  oooccccccooo  ',
    '  hHoccCCcoEEeo ',
    '  oooccCCcoeeeo ',
    '  hHoccccccoooo ',
    '  ooodCCCCdo    ',
    '     ooooooo    ',
    '      H   H     ',
  ],
  [
    '       v        ',
    '     ooooooo    ',
    '    ocdccccdo   ',
    '  oooccccccooo  ',
    '  hHoccCCcoEEeo ',
    '  oooccCCcoeeeo ',
    '  hHoccccccoooo ',
    '  ooodCCCCdo    ',
    '     ooooooo    ',
    '     H     H    ',
  ],
];

/** Sluice eel (Flooded Ruins native): a long ribbon with a lit fin and a lamp of an eye; faces right. 16x9. */
export const EEL_ROWS: string[][] = [
  [
    '                ',
    '          ooooo ',
    ' oo      ocddcco',
    'oveo  ooocccceEo',
    'ovcooocccccccooh',
    'ovcccccCCCccco  ',
    ' oCCCCCooCCCCoh ',
    '  ovvvvo  oooo  ',
    '   oooo         ',
  ],
  [
    '   oooo         ',
    '  ovvvvo        ',
    ' occccccoo ooooo',
    'ovcCCCCcccocddco',
    'ovo oooCcccccceE',
    'oo     oCCcccooo',
    '        oCCCCo h',
    '         ooooh  ',
    '                ',
  ],
];

/** Capling (Fungal Caverns native): a cap-headed hopper with glowing spots and gill stripes. 15x12; eye faces right. */
const CAPLING_TOP = [
  '     oooooo',
  '   oobccccboo',
  '  ocbccdcccdbo',
  ' occcdccbccccco',
  ' oCcCcCcCcCcCco',
  '  ooooohhhoooo',
  '     ohhhheEo',
  '     ohhhhhho',
  '     oHhhhHHo',
  '      oHHHHo',
];
export const CAPLING_ROWS: string[][] = [
  [...CAPLING_TOP, '     oo   oo', '    oo     oo'],
  [...CAPLING_TOP.map((r, i) => (i === 1 ? '   oobccccdoo' : i === 3 ? ' occcdccbccccco' : r)), '      oo oo', '      o   o'],
];

/** Ember wisp: a ball of flame with tongues trailing behind that flicker over three frames. 16x11. */
const EMBER_CORE = [
  '  MMmmmmmooomMM',
  '  MmmmwwmmoeemM',
  ' MMmmwwwwmoeemM',
  '  MmmmwwmmmooMM',
  '  MMmmmmmmmmMM',
  '   MMMmmmmMMM',
  '     MMMMMM',
];
const EMBER_TONGUES = [
  ['  M', '  MM   M', '   MM MM  M', '    MMMMMMMM'],
  ['     M', ' M   MM', '  MM MM  M', '    MMMMMMMM'],
  ['', '   M    M', ' M MM  MM', '  MMMMMMMMMM'],
];
export const EMBER_ROWS: string[][] = EMBER_TONGUES.map((t) => [...t, ...EMBER_CORE]);

/** Frost hulk: a hunched ice golem with spiked shoulders, a low head and two heavy fists. 16x12. */
const HULK_BODY = [
  '    oo   oo',
  '   ohdo ohdo',
  '  oohddoohddoo',
  ' oddddddddddddo',
  ' odccccccccccooo',
  'odccccccccccoddo',
  'occccCCcccccoeeo',
  'occcCCCCccccoEEo',
  'ocdooCCCCcoocooo',
  'oddco oooo  ocdo',
];
export const HULK_ROWS: string[][] = LEGS2('oddco oCo  oddco', ' oddcooCo  odcco').map((l) => [...HULK_BODY, l[0], 'oooo  ooo  ooooo']);

/** Piston leaper: a plated body slung low between two tall folded spring legs. 16x11. */
const LEAPER_BODY = [
  '   oo',
  '  ohho   ooooo',
  '  ohHo oodddcoo',
  '  oHhoodcccccceo',
  '  ohHocccccccEeo',
  '  oHhoCCCCCCCCoo',
  ' ohHoooooooooo',
  ' oHhoo  oHo',
];
export const LEAPER_ROWS: string[][] = [
  [...LEAPER_BODY, '  ohHo   ohHo', '   oHho   oHho', '  oooooo oooooo'],
  [...LEAPER_BODY, '  oHhoo  oHho', '   ohHo   ohHo', '  oooooo oooooo'],
];

/** Shard ram: a low, heavy beast under a ridge of crystal, with one long prism horn thrust forward. 16x11. */
const RAM_BODY = [
  '       o',
  '   o  oho',
  '  oho ohho    oo',
  '  ohHoohHho ooho',
  ' oohHooHHooohho',
  ' oddddddddddho',
  'odccccccccccceo',
  'occcccccccccEeo',
  ' oCCCCCCCCCCCo',
];
export const RAM_ROWS: string[][] = [
  [...RAM_BODY, ' oCCo ooo  oCCo', ' oooo      oooo'],
  [...RAM_BODY, '  oCCo oo oCCo', '  oooo    oooo'],
];

const FLYER_BODY = ['  oooommoooo', '    ommMmmo', '    omeemmo', '    ommmmmo', '     oooooo', '      oo'];
const ROTORS = ['wwwwwo    owwwww', '  wwwo    owww', '     o    o'];
/** Drone wisp: rotor spins over 3 frames; the eye blinks via a remap at draw time. 16x7. */
export const FLYER_ROWS: string[][] = ROTORS.map((r) => [r, ...FLYER_BODY]);

/** Field drone hull (16 wide): mast, eye band in the job colour (`e` remapped), plated belly. */
const DRONE_HULL = [
  '       oo',
  '   oooooooooo',
  '  oHhhhhhhhhHo',
  ' oHhoeeeeeeohHo',
  ' oPppoooooopppPo',
  '  oPPPPPPPPPPPo',
  '   oooooooooooo',
];
const DRONE_ROTORS = [' wwwwwo  owwwww', '    wwwo  owww'];
/** Job attachments under the hull: drill bit, twin barrels, cargo claws, repair emitter. */
const DRONE_TOOLS: Record<string, string[]> = {
  miner: ['      osSo', '       sSo', '       oo'],
  guard: ['    oLLo  oLLo', '    oLo    oLo', '     o      o'],
  hauler: ['   oPo     oPo', '   oPoo   ooPo', '    ooo   ooo'],
  repair: ['      oVVVo', '       oVo', '        o'],
  home: [],
};
export const DRONE_W = 16;

/** Rows for a field drone doing `act` at time t (rotor spins at 24 fps). Pure. */
export function droneRows(act: string, t: number): string[] {
  const rotor = DRONE_ROTORS[Math.floor(Math.max(0, t) * 24) % DRONE_ROTORS.length];
  return [rotor, ...DRONE_HULL, ...(DRONE_TOOLS[act] ?? [])];
}

/** Trader robot (14 wide, 20 tall, facing right): antenna light, screen face, gold merchant vest, coin badge. */
const TRADER_TOP = [
  '      oyo',
  '       o',
  '   ooooooooo',
  '  oHhhhhhhhhHo',
  '  ohoooooooohHo',
  '  ohobbooobbhHo',
  '  ohoooooooohHo',
  '  ohoooEEoooho',
  '  oHhhhhhhhhHo',
  '   ooooooooooo',
  '     oPPPPo',
  '  oooggggggooo',
  ' oPogSSSSSSgoPo',
  ' oPogSyyyySgoPo',
  ' oHogSSyySSgoHo',
  '  oogggggggoo',
  '    oPPPPPPo',
];
const TRADER_LEGS = [
  ['    oLLooLLo', '    oLLooLLo', '   ooooooooo'],
  ['   oLLo  oLLo', '  oLLo    oLLo', ' oooo     oooo'],
  ['    oLLooLLo', '     oLLLLo', '    oooooo'],
];
export const TRADER_W = 15;

/** Rows for the trader at time t: legs cycle while walking, eyes blink, the antenna blinks. Pure. */
export function traderRows(t: number, walking: boolean): string[] {
  const k = Math.max(0, t);
  const legs = walking ? TRADER_LEGS[1 + (Math.floor(k * 8) % 2)] : TRADER_LEGS[0];
  const blink = k % 3.2 > 3.05;
  const top = TRADER_TOP.map((r, i) => (i === 5 && blink ? r.replace(/b/g, 'o') : i === 0 && k % 1 > 0.5 ? r.replace('y', 'Y') : r));
  return [...top, ...legs];
}

/** Medic colours over the trader rig: white coat, red cross and beacon, teal trim. */
export const MEDIC_REMAP: Record<string, string> = { g: '#eef2f8', y: '#e8343a', Y: '#ff9a9a', P: '#2fb8b0', S: '#c8d0dc' };

/** Rows for the Medic: the trader rig with a red cross on the chest plate. Pure. */
export function medicRows(t: number, walking: boolean): string[] {
  const rows = traderRows(t, walking);
  rows[12] = ' oPogSSyySSgoPo';
  rows[13] = ' oPogSyyyySgoPo';
  rows[14] = ' oHogSSyySSgoHo';
  return rows;
}

/** Gunsmith colours over the trader rig: gunmetal apron, orange trim and amber visor (V), chip badge. */
export const GUNSMITH_REMAP: Record<string, string> = { g: '#5d6470', y: '#ff9a3c', Y: '#ffd8a8', P: '#ff9a3c', S: '#343944', V: '#ffb23a' };

/** Rows for the Gunsmith: the trader rig with a welding visor and a mod chip on the chest. Pure. */
export function gunsmithRows(t: number, walking: boolean): string[] {
  const rows = traderRows(t, walking);
  rows[5] = '  ohoVVVVVVVhHo';
  rows[12] = ' oPogSyyyySgoPo';
  rows[13] = ' oPogSySSySgoPo';
  rows[14] = ' oHogSyyyySgoHo';
  return rows;
}

/** Scientist colours over the trader rig: lavender lab coat, green goggle lenses (G) and a bubbling flask. */
export const SCIENTIST_REMAP: Record<string, string> = { g: '#d8cff0', y: '#7dffb0', Y: '#d8ffe8', P: '#9a6ae8', S: '#b0a6cc', G: '#5aff9a' };

/** Rows for the Scientist: the trader rig with round goggles and a flask on the chest; the flask bubbles. Pure. */
export function scientistRows(t: number, walking: boolean): string[] {
  const rows = traderRows(t, walking);
  rows[5] = '  ohoGGoooGGhHo';
  const bub = Math.floor(Math.max(0, t) * 3) % 2 === 0;
  rows[12] = bub ? ' oPogSSYSSSgoPo' : ' oPogSSSYSSgoPo';
  rows[13] = ' oPogSyyyySgoPo';
  rows[14] = ' oHogyyyyyygoHo';
  return rows;
}

export type RobotKind = 'trader' | 'medic' | 'gunsmith' | 'scientist';

/** Standing rows for any room robot. Pure. */
export function robotRows(kind: RobotKind, t: number, walking: boolean): string[] {
  return (kind === 'medic' ? medicRows : kind === 'gunsmith' ? gunsmithRows : kind === 'scientist' ? scientistRows : traderRows)(t, walking);
}

/** Merchant drone colours over the field-drone hull: gold plating, cyan eye band. */
export const MERCHANT_REMAP: Record<string, string> = { P: '#ffd23a', p: '#b8862a', e: '#5ad8ff', H: '#c99a2a', h: '#ffe8a0' };
/** Cargo crate the merchant carries under its claws (11 px wide). */
export const MERCHANT_CRATE = ['   oPo   oPo', '  ooooooooooo', '  oCCCCCCCCCo', '  oCcCcCcCcCo', '  oCCCCCCCCCo', '  ooooooooooo'];

/** Hop height in art px for a reaction with `left` seconds to go: a cheer bounces, a wave hops once. Pure. */
export function npcHop(react: 'wave' | 'cheer', left: number): number {
  if (left <= 0) return 0;
  if (react === 'cheer') return Math.abs(Math.sin(left * 9)) * 4;
  const k = Math.max(0, left - 1.1);
  return k > 0 ? Math.sin((k / 0.5) * Math.PI) * 3 : 0;
}

/** Bent legs for a robot sitting on a chair (thighs forward over the seat, shins down to the floor). */
const SIT_LEGS = ['    oLLLLLLLLLo', '    ooooooooLLo', '           oLLo', '           oLLo', '          ooooo'];
/** Rows of a robot sitting (facing right): top half of its standing rig over bent legs. Pure. */
export function npcSitRows(kind: RobotKind, t: number): string[] {
  const rows = robotRows(kind, t, false);
  return [...rows.slice(0, TRADER_TOP.length), ...SIT_LEGS];
}

/** Rows of a robot's head peeking out of bed: eyes shut and antenna dimmed, or wide awake in a raid. Pure. */
export function npcBedHeadRows(awake: boolean): string[] {
  // Shut eyes are dim slits ('q', remapped by the renderer to a dark teal).
  return TRADER_TOP.slice(0, 10).map((r, i) => (i === 5 && !awake ? r.replace(/b/g, 'q') : i === 0 && !awake ? r.replace('y', 'o') : r));
}

/** Blanket mound over a sleeping robot, `w` px wide (palette chars a/b/e, remapped by the renderer). Pure. */
export function blanketRows(w: number): string[] {
  const n = Math.max(6, w);
  return [
    '  ' + 'o'.repeat(n - 4) + '  ',
    ' o' + 'b'.repeat(n - 4) + 'o ',
    'o' + 'a'.repeat(n - 3) + 'bo',
    'o' + 'a'.repeat(n - 2) + 'o',
    'o' + 'e'.repeat(n - 2) + 'o',
  ];
}

/**
 * Vehicle sprite maps, nose/handlebar facing right (flip for left). Rows are top-down; the
 * renderer puts row 0 `VEHICLES[id].top` art px above the player's feet.
 */
const SKY_JET = [
  '  oo',
  '  oAo',
  '  oaAo           oooooo',
  '  oaaAo        ooVVVVwVoo',
  '  oaaaAoooooooooVVVVVVVVVoooo',
  ' oonnnnnnnnnnnnnnnnnnnnnnnnnnoo',
  'oLaaaaaaaaaaaaaaaaaaaaaaaaaaaaaoo',
  'oLaaaaaaaaaaaaaaaaaaaaaaaaaaaaawwo',
  ' ooAAAAAAAAAAAAAAAAAAAAAAAAAAAAoo',
  '   ooooAAAAAAAAAAAAAAAAAAAAoooo',
  '        ooAAAAAAAAAAAAAoo',
  '          ooooooooooooo',
];
/** Cargo Lifter: a longer, heavier plane with a belly hold of four crate bays (L = empty bay). */
const CARGO_LIFTER = [
  '  oo',
  '  oAo',
  '  oaAo             oooooo',
  '  oaaAo          ooVVVVwVoo',
  '  oaaaAooooooooooVVVVVVVVVoooo',
  ' oonnnnnnnnnnnnnnnnnnnnnnnnnnnnnoo',
  'oLaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaoo',
  'oLaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaawwo',
  ' ooAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAoo',
  '   ooAAAAoLLLLoLLLLoLLLLoLLLLoAAoo',
  '     oooAoLLLLoLLLLoLLLLoLLLLoAo',
  '        ooooooooooooooooooooooo',
];
/** Columns where each crate bay starts in the hold rows (9 and 10) of CARGO_LIFTER. */
export const CARGO_BAYS = [10, 15, 20, 25];
const HOVERBIKE = [
  '                    oo',
  '                   oLo',
  '  ooooooooooooooooooLoooo',
  ' osssssssssssssssssssssbbo',
  'oSssssssssssssssssssssssso',
  'oSSSSSSSSSSSSSSSSSSSSSSSo',
  ' oolllllllllllllllllllloo',
];
const HOVER_GLOW = ['    obbbo        obbbo', '     oVo          oVo', '     obo          obo'];
const JET_FLAME = [
  ['Y', 'yY'],
  ['YYy', 'yyYYY'],
  ['Yy', 'YyyY'],
];

/** Art px a ground vehicle rolls between wheel / tread frames. */
export const WHEEL_STEP_PX = 3;

/**
 * The `t` to pass vehicleRows for a buggy or drill tank that has rolled `dist` tiles: the wheel
 * and tread frames advance with distance, not with the clock, so they turn as fast as the ground
 * goes by and stop when the vehicle stops. Pure.
 */
export function wheelSpinTime(dist: number): number {
  return (Math.max(0, dist) * 16) / WHEEL_STEP_PX / 20;
}

/** Dune buggy: roll cage, red body, two big wheels (spokes turn with time). */
const BUGGY = [
  '       oooooooooo',
  '      oL        Lo',
  '     oL          Lo',
  '  oooLoooooooooooLoooooo',
  ' oaaaaaaaaaaaaaaaaaaaaaaoo',
  'oAaaaaaaaaaaaaaaaaaaaaaaawo',
  'oAAAAAAAAAAAAAAAAAAAAAAAAAo',
  ' ooooooooooooooooooooooooo',
];
const WHEEL_A = [' oooo ', 'oLnnLo', 'onLLno', 'onLLno', 'oLnnLo', ' oooo '];
const WHEEL_B = [' oooo ', 'onLLno', 'oLnnLo', 'oLnnLo', 'onLLno', ' oooo '];
/** Drill tank: armored hull, tread band and a striped drill cone at the front. */
const DRILL_TANK = [
  '      oooooooooo',
  '     oaaaaaaaaaao',
  '    oaaVVVVaaaaaAo',
  '  ooaaaaaaaaaaaaAoooo',
  ' oaaaaaaaaaaaaaaaAoLLoo',
  'oAaaaaaaaaaaaaaaaaoLnLLoo',
  'oAAAAAAAAAAAAAAAAAoLLnLLLo',
  'onLnLnLnLnLnLnLnLnooLLnoo',
  'oLnLnLnLnLnLnLnLnLo ooo',
  ' oooooooooooooooooo',
];

export type VehicleSpriteId = 'hoverbike' | 'sky_jet' | 'buggy' | 'drill_tank' | 'cargo_lifter';
export const VEHICLES: Record<VehicleSpriteId, { w: number; top: number }> = {
  hoverbike: { w: 26, top: 6 },
  sky_jet: { w: 37, top: 13 },
  cargo_lifter: { w: 40, top: 13 },
  buggy: { w: 27, top: 13 },
  drill_tank: { w: 26, top: 11 },
};
/** Body colours per vehicle (a = body, A = shade). */
export const VEHICLE_REMAP: Partial<Record<VehicleSpriteId, Record<string, string>>> = {
  buggy: { a: '#e85a3a', A: '#a8361f', L: '#c9d0e4', n: '#2b2f3a' },
  drill_tank: { a: '#7a8a5a', A: '#4e5a38', L: '#d6dde8', n: '#2b2f3a' },
  cargo_lifter: { a: '#f0b43c', A: '#a8701c', n: '#ffe2a0', L: '#3a3f4c' },
};

/** Hull colour chars per vehicle: the hoverbike's body uses s/S, the others a/A. */
const HULL_CHARS: Record<VehicleSpriteId, [string, string]> = { hoverbike: ['s', 'S'], sky_jet: ['a', 'A'], cargo_lifter: ['a', 'A'], buggy: ['a', 'A'], drill_tank: ['a', 'A'] };

/** Colour remap for a vehicle, with an earned hull paint (main, shade) over its own colours. Pure. */
export function vehicleRemap(id: VehicleSpriteId, paint?: readonly [string, string]): Record<string, string> | undefined {
  const base = VEHICLE_REMAP[id];
  if (!paint) return base;
  const [a, b] = HULL_CHARS[id];
  return { ...base, [a]: paint[0], [b]: paint[1] };
}

/**
 * Rows for a vehicle at time t: hover pads pulse, the jet's exhaust flickers (longer when boosting).
 * Flame columns sit left of the tail so they flip with the vehicle. Pure.
 */
export function vehicleRows(id: VehicleSpriteId, t: number, boost: boolean, load = 0, lift: readonly number[] = []): string[] {
  const f = Math.floor(Math.max(0, t) * 20);
  if (id === 'buggy') {
    const wh = f % 2 ? WHEEL_A : WHEEL_B;
    // Wheels hang below the body under the rear and front axles.
    const rows = BUGGY.map((r) => r.padEnd(27));
    for (let i = 0; i < wh.length; i++) {
      const line = ' '.repeat(2) + wh[i] + ' '.repeat(11) + wh[i];
      if (i < 2) rows[rows.length - 2 + i] = overlay(rows[rows.length - 2 + i], line);
      else rows.push(line);
    }
    return rows;
  }
  if (id === 'drill_tank') {
    // The drill's stripes scroll; the tread band shifts every other frame.
    return DRILL_TANK.map((r, i) => (i >= 4 && i <= 6 && f % 2 ? r.replace(/Ln/g, 'nL') : i >= 7 && f % 2 ? r.replace(/Ln/g, 'nL') : r));
  }
  if (id === 'hoverbike') {
    const glow = HOVER_GLOW.slice(0, 1 + (f % 3));
    return [...HOVERBIKE, ...glow];
  }
  // Exhaust leaves the nozzle (rows 6 and 7) to the left, in a 3-column margin; boosting uses
  // the long flame frames.
  const flame = boost ? JET_FLAME[1 + (f % 2)] : JET_FLAME[0];
  const flick = boost || f % 2 === 0;
  return (id === 'cargo_lifter' ? cargoHold(load, lift) : SKY_JET).map((r, i) => {
    const fl = i === 6 && flick ? flame[0] : i === 7 && flick ? flame[1] : '';
    return fl.slice(-3).padStart(3) + r;
  });
}

/** Flight speed (tiles/s) above which the Cargo Lifter's crates rattle in their bays. */
export const RATTLE_SPEED = 8;

/**
 * Per-bay lift (0 or 1 art px) for the Cargo Lifter's crates at time t: below RATTLE_SPEED all sit
 * still; above it each crate jolts up out of step with its neighbours, more often the faster you
 * fly. Pure.
 */
export function cargoRattle(speed: number, t: number): number[] {
  if (!(speed > RATTLE_SPEED)) return CARGO_BAYS.map(() => 0);
  const rate = 10 + Math.min(10, (speed - RATTLE_SPEED) * 2);
  return CARGO_BAYS.map((_, k) => (Math.floor(Math.max(0, t) * rate + k * 1.7 + (k % 2) * 0.5) % 3 === 0 ? 1 : 0));
}

/**
 * The Cargo Lifter with its hold filled: bay k shows a crate once the load passes k/4. A crate
 * with lift[k] = 1 is drawn one row higher (popping over the hull edge, an empty slot under it).
 * Pure.
 */
export function cargoHold(load: number, lift: readonly number[] = []): string[] {
  const full = Math.max(0, Math.min(CARGO_BAYS.length, Math.ceil(load * CARGO_BAYS.length - 1e-9)));
  const rows = CARGO_LIFTER.slice();
  const put = (i: number, c: number, s: string): void => {
    rows[i] = rows[i].slice(0, c) + s + rows[i].slice(c + 4);
  };
  for (let k = 0; k < full; k++) {
    const c = CARGO_BAYS[k];
    const top = lift[k] ? 8 : 9;
    put(top, c, 'cddc');
    put(top + 1, c, 'CccC');
  }
  return rows;
}

/** Paint `top` over `base` wherever `top` is not a space. */
function overlay(base: string, top: string): string {
  const n = Math.max(base.length, top.length);
  let out = '';
  for (let i = 0; i < n; i++) out += top[i] && top[i] !== ' ' ? top[i] : base[i] ?? ' ';
  return out;
}

export type EnemySpriteKind = 'heap' | 'bolt' | 'snatcher' | 'siphon' | 'lobber' | 'puffer' | 'hare' | 'hog' | 'goat' | 'lizard' | 'crawler' | 'flyer' | 'vine' | 'mite' | 'ember' | 'hulk' | 'borer' | 'tick' | 'sentry' | 'bulwark' | 'lurker' | 'mimic' | 'capling' | 'nest' | 'gnat' | 'leaper' | 'ram' | 'snare' | 'tender' | 'skitter' | 'howler' | 'lodestone' | 'sandworm' | 'eel' | 'husk' | 'drifter';

export const ENEMY_FRAMES: Record<EnemySpriteKind, { rows: string[][]; fps: number }> = {
  crawler: { rows: CRAWLER_ROWS, fps: 10 },
  flyer: { rows: FLYER_ROWS, fps: 24 },
  vine: { rows: VINE_ROWS, fps: 10 },
  mite: { rows: MITE_ROWS, fps: 12 },
  ember: { rows: EMBER_ROWS, fps: 9 },
  hulk: { rows: HULK_ROWS, fps: 6 },
  borer: { rows: BORER_ROWS, fps: 12 },
  tick: { rows: TICK_ROWS, fps: 12 },
  sentry: { rows: SENTRY_ROWS, fps: 4 },
  bulwark: { rows: BULWARK_ROWS, fps: 8 },
  lurker: { rows: LURKER_ROWS, fps: 5 },
  mimic: { rows: MIMIC_ROWS, fps: 8 },
  leaper: { rows: LEAPER_ROWS, fps: 6 },
  ram: { rows: RAM_ROWS, fps: 7 },
  nest: { rows: NEST_ROWS, fps: 1 },
  gnat: { rows: GNAT_ROWS, fps: 18 },
  puffer: { rows: PUFFER_ROWS, fps: 3 },
  capling: { rows: CAPLING_ROWS, fps: 5 },
  sandworm: { rows: SANDWORM_ROWS, fps: 6 },
  eel: { rows: EEL_ROWS, fps: 5 },
  husk: { rows: HUSK_ROWS, fps: 4 },
  drifter: { rows: DRIFTER_ROWS, fps: 3 },
  snare: { rows: SNARE_ROWS, fps: 3 },
  lobber: { rows: LOBBER_ROWS, fps: 4 },
  siphon: { rows: SIPHON_ROWS, fps: 4 },
  tender: { rows: TENDER_ROWS, fps: 3 },
  skitter: { rows: SKITTER_ROWS, fps: 10 },
  howler: { rows: HOWLER_ROWS, fps: 5 },
  lodestone: { rows: LODESTONE_ROWS, fps: 4 },
  snatcher: { rows: SNATCHER_ROWS, fps: 6 },
  heap: { rows: HEAP_ROWS, fps: 4 },
  bolt: { rows: BOLT_ROWS, fps: 14 },
  hare: { rows: HARE_ROWS, fps: 7 },
  hog: { rows: HOG_ROWS, fps: 5 },
  goat: { rows: GOAT_ROWS, fps: 6 },
  lizard: { rows: SKINK_ROWS, fps: 10 },
};

/** Picks the animation frame for an enemy at time t. Pure. */
export function enemyFrame(kind: EnemySpriteKind, t: number): string[] {
  const f = ENEMY_FRAMES[kind];
  return f.rows[Math.floor(Math.max(0, t) * f.fps) % f.rows.length];
}

export const ENEMY_W = 16;
/** Enemies draw at 0.8 of the player's art scale; one enemy art px in tiles. */
export const ENEMY_SCALE = 0.8;
export const ENEMY_ART_UNIT = ENEMY_SCALE / TS;

export interface DebrisPiece {
  /** Offset from the sprite's bottom-centre, in art px (y negative is up). */
  dx: number;
  dy: number;
  color: string;
}

/**
 * Splits a sprite into chunk x chunk art-px pieces, each coloured by its first
 * opaque pixel. Used for the death "shatter" so debris matches the enemy. Pure.
 */
export function spriteDebris(rows: string[], width: number, flip: boolean, chunk = 2): DebrisPiece[] {
  const out: DebrisPiece[] = [];
  const h = rows.length;
  for (let r0 = 0; r0 < h; r0 += chunk) {
    for (let c0 = 0; c0 < width; c0 += chunk) {
      let color: string | undefined;
      for (let r = r0; r < Math.min(h, r0 + chunk) && !color; r++) {
        for (let c = c0; c < c0 + chunk && !color; c++) color = PAL[rows[r][c] ?? ' '];
      }
      if (!color) continue;
      const cx = c0 + chunk / 2;
      out.push({ dx: (flip ? width - cx : cx) - width / 2, dy: (r0 + Math.min(h, r0 + chunk)) / 2 - h, color });
    }
  }
  return out;
}

export function drawRows(
  ctx: CanvasRenderingContext2D,
  rows: string[],
  x: number,
  y: number,
  s: number,
  flip: boolean,
  width: number,
  tint?: string,
  remap?: Record<string, string>,
): void {
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    for (let c = 0; c < row.length; c++) {
      const ch = row[c];
      const color = remap?.[ch] ?? PAL[ch];
      if (!color) continue;
      const cx = flip ? width - 1 - c : c;
      ctx.fillStyle = tint ?? color;
      ctx.fillRect(Math.round(x + cx * s), Math.round(y + r * s), Math.ceil(s), Math.ceil(s));
    }
  }
}

/** Glowing ember speckles over the sprite's filled pixels (charred suit). */
function drawEmbers(ctx: CanvasRenderingContext2D, rows: string[], x: number, y: number, s: number, flip: boolean, tick: number, k: number): void {
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    for (let c = 0; c < row.length; c++) {
      // Only on filled suit pixels, never the dark outline.
      if (!PAL[row[c]] || row[c] === 'o') continue;
      const e = emberAt(r, c, tick, k);
      if (!e) continue;
      const cx = flip ? PLAYER_W - 1 - c : c;
      ctx.fillStyle = e;
      ctx.fillRect(Math.round(x + cx * s), Math.round(y + r * s), Math.ceil(s), Math.ceil(s));
    }
  }
}

export interface PlayerPose {
  /** Deep-layer light colour the suit picks up (render only; none on the surface or in the Scrap layer). */
  ambient?: Ambient | null;
  facing: number;
  walking: boolean;
  t: number;
  airborne: boolean;
  vy?: number;
  climbing?: boolean;
  hurt?: boolean;
  swing?: boolean;
  tier?: number;
  /** Visible gear: upgrade levels change helmet, visor, backpack, battery light and boots. */
  gear?: PlayerGear;
  /** Tool shown in the hand (a gear id draws that weapon in its own colours). */
  held?: string;
  /** Rarity rim around the held weapon (rare/epic prefix). */
  heldRim?: { color: string; alpha: number };
  /** Crafted armor colours (main, accent) that override the upgrade-tier look. */
  wear?: { head?: [string, string]; body?: [string, string]; feet?: [string, string] };
  /** Landing squash scale about the feet (1, 1 = none). */
  squash?: { sx: number; sy: number };
  /** Earned suit paint (main, shade): vanity, drawn over the armour tier and crafted body armour. */
  paint?: [string, string];
  /** Earned helmet paint (shell, shade): drawn over the lamp tier and a crafted helmet. */
  helm?: [string, string];
  /** Swimming: flutter-kick legs and a stroking arm; `moving` speeds the stroke up. */
  swim?: { moving: boolean };
  /** Seated on a vehicle (hoverbike, Sky Jet). */
  seated?: boolean;
  /** Charred by lava, 0..1: colours darken toward soot and embers flicker on the suit. */
  scorch?: number;
  /** Worn accessories' gem colours, set into the belt (at most 3). */
  trinkets?: string[];
}

export interface PlayerGear {
  lamp: number;
  pick: number;
  pack: number;
  battery: number;
  boots: number;
}

const HELMETS: [string, string][] = [['#d9dde8', '#8e98b0'], ['#e6ebf2', '#9aa8bc'], ['#ffe08a', '#c9a35a'], ['#ffffff', '#c08cff']];
const VISORS: [string, string][] = [['#1fb8c0', '#c6fbff'], ['#2fd07a', '#c8ffd8'], ['#ff9a3c', '#ffe0b0'], ['#b06bff', '#f0d8ff']];
const PACKS = ['#3a4356', '#4a5a6e', '#5a4a2e', '#4a2e5a'];
const LIGHTS = ['#36e0e8', '#7dffb0', '#ffcf4a', '#ff7ab8'];
const BOOTS: [string, string][] = [['#2b2f3a', '#4a5266'], ['#3a2a1e', '#6b4a2e'], ['#1f4a8a', '#5aa6ff'], ['#5a2a1a', '#ff8a3c']];

/** Gear tier 0-3 from an upgrade level (every 2 levels is a visible step). */
export function gearTier(level: number): number {
  return Math.max(0, Math.min(3, Math.floor((level + 1) / 2)));
}

/** Colour remap for the player's sprite from gear and armor tier. */
export function gearRemap(gear: PlayerGear | undefined, tier: number): Record<string, string> {
  const [c1, c2] = SUIT_TIERS[Math.min(SUIT_TIERS.length - 1, tier)];
  const m: Record<string, string> = { s: c1, S: c2 };
  if (!gear) return m;
  const [h, H] = HELMETS[gearTier(gear.lamp)];
  const [v, V] = VISORS[gearTier(gear.pick)];
  const [l, L] = BOOTS[gearTier(gear.boots)];
  return { ...m, h, H, v, V, p: PACKS[gearTier(gear.pack)], b: LIGHTS[gearTier(gear.battery)], l, L };
}

export function poseFrame(pose: PlayerPose): { frame: PlayerFrame; bob: number } {
  if (pose.seated) return { frame: 'sit', bob: 0 };
  if (pose.swim) return { frame: Math.floor(pose.t * (pose.swim.moving ? 9 : 3)) % 2 ? 'kickA' : 'kickB', bob: 0 };
  if (pose.climbing) return { frame: Math.floor(pose.t * 8) % 2 ? 'climbA' : 'climbB', bob: 0 };
  if (pose.airborne) return { frame: (pose.vy ?? 0) > 0 ? 'fall' : 'jump', bob: 0 };
  if (pose.walking) {
    const seq: PlayerFrame[] = ['runA', 'runB', 'runC', 'runB'];
    const i = Math.floor(pose.t * 10) % 4;
    return { frame: seq[i], bob: i % 2 === 1 ? 1 : 0 };
  }
  return { frame: 'stand', bob: Math.floor(pose.t * 2) % 2 };
}

/** Draws the Salvager; (x, y) is the bottom-centre in screen px, s is px per art unit. */
export function drawPlayer(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, pose: PlayerPose): void {
  const sq = pose.squash;
  if (sq && (sq.sx !== 1 || sq.sy !== 1)) {
    // Scale about the feet so the boots stay planted.
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sq.sx, sq.sy);
    drawPlayer(ctx, 0, 0, s, { ...pose, squash: undefined });
    ctx.restore();
    return;
  }
  const { frame, bob } = poseFrame(pose);
  let rows = playerRows(frame, bob);
  const ox = x - (PLAYER_W / 2) * s;
  const oy = y - PLAYER_H * s;
  const flip = pose.facing < 0;
  if (pose.swing) rows = rows.map((r, i) => (i >= 9 && i <= 11 ? r.padEnd(PLAYER_W - 2) + 'gg' : r));
  const remap = gearRemap(pose.gear, pose.tier ?? 0);
  const wr = pose.wear;
  if (wr?.head) [remap.h, remap.H] = wr.head;
  if (wr?.body) [remap.s, remap.S] = wr.body;
  if (wr?.feet) [remap.l, remap.L] = wr.feet;
  if (pose.paint) [remap.s, remap.S] = pose.paint;
  if (pose.helm) [remap.h, remap.H] = pose.helm;
  const k = pose.hurt ? 0 : pose.scorch ?? 0;
  // Hurt flash tints the suit red (shape and shading stay readable) instead of a flat white silhouette.
  drawRows(ctx, rows, ox, oy, s, flip, PLAYER_W, undefined, pose.hurt ? hurtRemap(PAL, remap) : ambientRemap(PAL, k > 0 ? charRemap(PAL, remap, k) : remap, pose.ambient ?? null));
  if (k > 0) drawEmbers(ctx, rows, ox, oy, s, flip, Math.floor(pose.t * 10), k);
  if (pose.trinkets?.length && !pose.hurt) drawTrinkets(ctx, pose.trinkets, ox, oy, s, flip, bob, pose.t);
  if (pose.swim && !pose.hurt) drawStrokeArm(ctx, ox, oy, s, flip, pose.t, pose.swim.moving, remap.s ?? SUIT_TIERS[0][0]);
  // Held tool at the front hand (art col ~11, row ~10), drawn at 3/4 scale.
  if (pose.held && !pose.hurt && !pose.climbing && !pose.swim) {
    const hs = s * 0.75;
    const hx = flip ? ox + (PLAYER_W - 12) * s - 12 * hs + 3 * s : ox + 11 * s - 2 * s;
    const hy = oy + (8 + (bobOf(pose) ? 1 : 0)) * s;
    if (pose.heldRim) {
      ctx.save();
      ctx.globalAlpha = pose.heldRim.alpha;
      ctx.fillStyle = pose.heldRim.color;
      for (const p of heldOutline(pose.held)) {
        const cx = flip ? ICON - 1 - p.c : p.c;
        ctx.fillRect(Math.round(hx + cx * hs), Math.round(hy + p.r * hs), Math.ceil(hs), Math.ceil(hs));
      }
      ctx.restore();
    }
    drawIcon(ctx, pose.held, hx, hy, hs, flip);
  }
}

const outlineCache = new Map<string, { c: number; r: number }[]>();
function heldOutline(id: string): { c: number; r: number }[] {
  let o = outlineCache.get(id);
  if (!o) outlineCache.set(id, (o = outlinePixels(iconDef(id).rows, ICON)));
  return o;
}

/** Belt row (art row) and the columns accessory gems sit in, front to back. */
export const BELT_ROW = 13;
const TRINKET_COLS = [9, 7, 5];

/** Art-pixel positions of the worn accessory gems on the belt (mirrored when facing left). */
export function trinketPixels(n: number, bob: number, flip: boolean): { c: number; r: number }[] {
  return TRINKET_COLS.slice(0, Math.min(n, TRINKET_COLS.length)).map((c) => ({ c: flip ? PLAYER_W - 1 - c : c, r: BELT_ROW + bob }));
}

/** Accessory gems: a coloured stud per worn accessory with a soft halo and a glint that walks along them. */
function drawTrinkets(ctx: CanvasRenderingContext2D, cols: string[], ox: number, oy: number, s: number, flip: boolean, bob: number, t: number): void {
  const px = trinketPixels(cols.length, bob, flip);
  px.forEach((p, i) => {
    const x = Math.round(ox + p.c * s);
    const y = Math.round(oy + p.r * s);
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = cols[i];
    ctx.fillRect(x - Math.round(s * 0.5), y - Math.round(s * 0.5), Math.ceil(s * 2), Math.ceil(s * 2));
    ctx.globalAlpha = 1;
    ctx.fillRect(x, y, Math.ceil(s), Math.ceil(s));
    // Glint: one gem at a time flashes white for a moment.
    if (Math.floor(t * 1.5) % (px.length + 2) === i && (t * 1.5) % 1 < 0.35) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x, y, Math.ceil(s / 2), Math.ceil(s / 2));
    }
  });
}

/** Swim stroke: the front arm sweeps from reaching ahead over the head back to the hip. */
export function strokeAngle(t: number, moving: boolean): number {
  // 0 = arm straight down; negative = forward and up (toward the visor side).
  return moving ? -1.3 + Math.sin(t * 7) * 1.5 : -0.6 + Math.sin(t * 3) * 0.6;
}

function drawStrokeArm(ctx: CanvasRenderingContext2D, ox: number, oy: number, s: number, flip: boolean, t: number, moving: boolean, suit: string): void {
  const a = strokeAngle(t, moving);
  // Shoulder at art (9, 9) facing right; mirrored when facing left.
  const sx = ox + (flip ? PLAYER_W - 9 : 9) * s;
  const sy = oy + 9 * s;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(flip ? -a : a);
  ctx.fillStyle = PAL.o;
  ctx.fillRect(-1.5 * s, -0.5 * s, 3 * s, 7 * s);
  ctx.fillStyle = suit;
  ctx.fillRect(-0.5 * s, 0, s, 5 * s);
  ctx.fillStyle = '#c9d0e4';
  ctx.fillRect(-0.5 * s, 5 * s, s, s);
  ctx.restore();
}

function bobOf(pose: PlayerPose): number {
  return poseFrame(pose).bob;
}

/** Per-kind look: base sprite, palette swap and size relative to the base sprite. */
export interface EnemyLook {
  sprite: EnemySpriteKind;
  remap?: Record<string, string>;
  size: number;
  /** Debris colour when it shatters. */
  burst: string;
}

export const ENEMY_LOOKS: Record<EnemyKind, EnemyLook> = {
  crawler: { sprite: 'crawler', size: 1, burst: '#ff7a5a' },
  flyer: { sprite: 'flyer', size: 1, burst: '#36e0e8' },
  vine: { sprite: 'vine', remap: { c: '#4f9a3f', C: '#2a5e2b', d: '#9fe07a', e: '#ff7ab8', E: '#ffd0e8', h: '#f0f4c8' }, size: 1.1, burst: '#7fcf5a' },
  mite: { sprite: 'mite', remap: { c: '#8a5fd6', C: '#4f3a8a', d: '#c9a2ff', h: '#c8fbff', e: '#8ff4ff', E: '#ffffff' }, size: 0.8, burst: '#c08cff' },
  ember: { sprite: 'ember', remap: { M: '#e8501e', m: '#ff9a3c', w: '#fff0b0', e: '#ffffff', o: '#3a0e08' }, size: 1.05, burst: '#ff8a3c' },
  hog: { sprite: 'hog', remap: { c: '#8a6a48', C: '#54402c', d: '#7fae4a', h: '#f0e4c4', e: '#14100a', E: '#14100a' }, size: 1, burst: '#8ab060' },
  goat: { sprite: 'goat', remap: { c: '#d4e4f2', C: '#88a6c0', d: '#ffffff', h: '#b89868', e: '#2a3a4a', E: '#2a3a4a' }, size: 1, burst: '#cfe8ff' },
  lizard: { sprite: 'lizard', remap: { c: '#c8502e', C: '#7a2a18', d: '#ffb040', h: '#ffd890', e: '#1a0a04', E: '#1a0a04' }, size: 1, burst: '#ff8a50' },
  borer: { sprite: 'borer', remap: { c: '#c98a4a', C: '#7a4a26', d: '#f4c890', h: '#e8eef8', H: '#8e98b0', e: '#ffe14a', E: '#fff6b0' }, size: 1.1, burst: '#e0a060' },
  tick: { sprite: 'tick', remap: { c: '#3f4558', C: '#242838', d: '#8a93ad', H: '#c9a37a', e: '#ffb02a', E: '#fff0a0' }, size: 1, burst: '#ffb02a' },
  sentry: { sprite: 'sentry', remap: { c: '#2a3a52', h: '#cfd8ea', H: '#7a86a6', e: '#ff3a5a', E: '#ffd0d8' }, size: 1.05, burst: '#ff6a80' },
  bulwark: { sprite: 'bulwark', remap: { c: '#6a7a52', C: '#3a4630', d: '#a8ba84', h: '#e6eefc', H: '#8fa0c4', e: '#ffd24a', E: '#fff2b0' }, size: 1.15, burst: '#c0d09a' },
  lurker: { sprite: 'lurker', remap: { c: '#6a4a72', C: '#3a2842', d: '#a884b4', h: '#e8dcc0', e: '#c8ff4a', E: '#f2ffc0' }, size: 1.1, burst: '#b48ac8' },
  leaper: { sprite: 'leaper', remap: { c: '#b8862e', C: '#6e4a18', d: '#f0c868', h: '#dfe6f4', H: '#8a94ac', e: '#ff5a3a', E: '#ffd0b0' }, size: 1.15, burst: '#e0b050' },
  ram: { sprite: 'ram', remap: { c: '#848cc8', C: '#4a4f80', d: '#c8d0fa', h: '#d9fbff', H: '#b57cf0', e: '#ffcf4a', E: '#fff2b0' }, size: 1.2, burst: '#c8a0ff' },
  mimic: { sprite: 'mimic', remap: { c: '#a8742e', C: '#6a461c', d: '#e0b060', h: '#fff6e0', H: '#ffd75a', m: '#d8486a', e: '#ff4a3a', E: '#ffd0b0' }, size: 1.2, burst: '#e0b060' },
  nest: { sprite: 'nest', remap: { c: '#8a4a30', C: '#4e2618', d: '#c07a4a', v: '#c8e06a', V: '#f0ffb0', e: '#9aff3a', E: '#e8ffc0' }, size: 1.3, burst: '#c8e06a' },
  gnat: { sprite: 'gnat', remap: { c: '#a85a34', w: '#e8f0c8', e: '#9aff3a' }, size: 1, burst: '#c8e06a' },
  hare: { sprite: 'hare', remap: { c: '#c9a37a', C: '#8a6842', d: '#e8b8a0', h: '#fff4e4', e: '#2a1a14', E: '#2a1a14' }, size: 1, burst: '#d8b890' },
  lobber: { sprite: 'lobber', remap: { c: '#8a5a48', C: '#4e302a', d: '#c08a68', v: '#ff8a2a', V: '#ffe27a', e: '#ffd23a', E: '#fff4b0', h: '#6a5048', H: '#352622' }, size: 1.2, burst: '#ff8a2a' },
  snatcher: { sprite: 'snatcher', remap: { c: '#b89a80', C: '#72584a', d: '#ecd6bc', h: '#e0b874', H: '#a8824c', e: '#5affe0', E: '#d0fff4' }, size: 1.15, burst: '#c49a62' },
  heap: { sprite: 'heap', remap: { c: '#8e7a6a', C: '#52443c', d: '#c8b4a0', h: '#d98a4a', H: '#9fa8b8', v: '#ffd24a', e: '#ff6a3a', E: '#ffd0a0' }, size: 1.3, burst: '#d98a4a' },
  bolt: { sprite: 'bolt', remap: { c: '#a8b2c4', C: '#5c667a', d: '#e4ecfa', h: '#d98a4a', H: '#9fa8b8', e: '#ffd24a', E: '#fff2b0' }, size: 0.9, burst: '#c8d2e4' },
  siphon: { sprite: 'siphon', remap: { c: '#6fb8e8', C: '#356a9a', d: '#b8e4ff', v: '#e0fbff', V: '#ffffff', e: '#ff7ad0', E: '#ffd0f0', h: '#cfeeff', H: '#7fb0d8' }, size: 1.2, burst: '#9fe8ff' },
  howler: { sprite: 'howler', remap: { c: '#7fa8c8', C: '#3c5a7c', d: '#e6f6ff', v: '#1a2438', V: '#9fd8ff', e: '#ffd24a', E: '#fff2b0', h: '#5a7a9c', H: '#2c4460' }, size: 1.3, burst: '#bfe8ff' },
  lodestone: { sprite: 'lodestone', remap: { c: '#8a8078', C: '#4a423e', d: '#b8ada2', v: '#d84a4a', V: '#4a7ad8', e: '#8affd0', E: '#eef4ff', h: '#6a5a4a', H: '#3a3028' }, size: 1.25, burst: '#9fc0ff' },
  skitter: { sprite: 'skitter', remap: { c: '#4a3a40', C: '#241a20', d: '#7a626a', v: '#ff7a2a', V: '#ffd24a', e: '#ffd24a', E: '#fff2b0', h: '#c86a3a', H: '#6a3220' }, size: 1.15, burst: '#ff7a2a' },
  tender: { sprite: 'tender', remap: { c: '#9a6ee0', C: '#56368c', d: '#d8bcff', v: '#f0e4ff', V: '#ffffff', e: '#ffcf4a', E: '#fff2b0', h: '#7ff4ff', H: '#2f9ab0' }, size: 1.2, burst: '#d8bcff' },
  snare: { sprite: 'snare', remap: { c: '#d8486a', C: '#7a2244', d: '#ff8aa0', v: '#c8e06a', V: '#fff4c0', e: '#e9ff5a', E: '#fdffd0', h: '#5fae45', H: '#2a5e2b' }, size: 1.15, burst: '#ff8aa0' },
  sandworm: { sprite: 'sandworm', remap: { c: '#b0566a', C: '#6a2e44', d: '#e89a8a', h: '#fff2d8', e: '#5af0ff', E: '#e0fdff' }, size: 1.35, burst: '#e89a8a' },
  eel: { sprite: 'eel', remap: { c: '#4a9a7a', C: '#1f5a50', d: '#a8e8c0', v: '#ffd24a', h: '#e8fff4', e: '#ffcf4a', E: '#fff2b0' }, size: 1.3, burst: '#8ae0c0' },
  husk: { sprite: 'husk', remap: { c: '#6a5a72', C: '#382c42', d: '#b8a8c0', v: '#d86cff', V: '#ffd0f8', e: '#e9ff5a', E: '#fdffd0', h: '#8a8078', H: '#4a423e' }, size: 1.2, burst: '#d86cff' },
  drifter: { sprite: 'drifter', remap: { c: '#8d93a8', C: '#545a70', d: '#cdd3e4', v: '#ff5a4a', e: '#8fc8ff', E: '#e8f6ff', h: '#ff9a4a', H: '#a85a28' }, size: 1.2, burst: '#8fa8ff' },
  capling: { sprite: 'capling', remap: { c: '#a862c0', C: '#5a2e70', d: '#e2b0f0', h: '#e8dcc0', H: '#a89870', b: '#b4ff5a', e: '#9aff5a', E: '#f4ffd0' }, size: 1.2, burst: '#c8ff7a' },
  puffer: { sprite: 'puffer', remap: { c: '#7a4a8a', C: '#46285a', d: '#c47ab0', v: '#c8e06a', V: '#f4ffb0', e: '#e9ff5a', E: '#fdffd0', h: '#4f9a3f', H: '#2a5e2b' }, size: 1.2, burst: '#c8e06a' },
  hulk: { sprite: 'hulk', remap: { c: '#9fcbe8', C: '#4e6a88', d: '#d6ecfa', h: '#ffffff', e: '#36e0e8', E: '#c8ffff' }, size: 1.4, burst: '#cfe8ff' },
};

/**
 * Raiders wear red war-armour over their usual body: crawler shells and flyer wings go crimson with
 * steel highlights and a hot gold eye, so the night's wave reads at a glance. Pure.
 */
export function raiderRemap(kind: EnemyKind): Record<string, string> {
  const flyer = ENEMY_LOOKS[kind].sprite === 'flyer';
  return flyer ? { m: '#5a1418', M: '#e0463a', w: '#c9d0e4', e: '#ffcf4a', b: '#ffcf4a' } : { c: '#a8322a', C: '#4a1418', d: '#d9dde8', e: '#ffcf4a', E: '#fff2b0' };
}

export function drawEnemySprite(
  ctx: CanvasRenderingContext2D,
  kind: EnemyKind,
  x: number,
  y: number,
  s: number,
  dir: number,
  t: number,
  flash: boolean,
  raider = false,
  ambient: Ambient | null = null,
): void {
  const base = ENEMY_LOOKS[kind];
  const look = raider ? { ...base, remap: { ...(base.remap ?? {}), ...raiderRemap(kind) } } : base;
  const rows = enemyFrame(look.sprite, t);
  const sz = s * look.size;
  // Flyer eye blinks off briefly every 1.5 s; crawler eye pulses brighter.
  const blink =
    look.sprite === 'flyer'
      ? Math.floor(t * 4) % 6 === 0
        ? { e: PAL.b }
        : undefined
      : Math.floor(t * 3) % 4 === 0
        ? { e: look.remap?.E ?? PAL.E }
        : undefined;
  const own = look.remap || blink ? { ...(look.remap ?? {}), ...(blink ?? {}) } : undefined;
  // Deep layers light the body with the cave colour; the glowing eye keeps its own colour.
  const remap = ambient ? litRemap(PAL, own ?? {}, ambient) : own;
  drawRows(ctx, rows, x - (ENEMY_W / 2) * sz, y - rows.length * sz, sz, dir < 0, ENEMY_W, flash ? '#ffffff' : undefined, remap);
}

/** The sprite gallery page is this size (the e2e screenshot viewport). */
export const GALLERY_W = 1100;
export const GALLERY_H = 1040;
/** Individually placed enemies in the gallery, by bottom-centre. A test keeps every one on the page. */
export const GALLERY_SPOTS: Partial<Record<EnemyKind, [number, number]>> = {
  nest: [940, 470],
  gnat: [1030, 470],
  leaper: [960, 570],
  puffer: [1040, 580],
  snare: [1060, 520],
  lobber: [960, 400],
  siphon: [1050, 400],
  tender: [550, 1010],
  skitter: [470, 1010],
  howler: [230, 1010],
  lodestone: [1030, 1010],
  ram: [1020, 660],
  snatcher: [310, 1010],
  heap: [390, 1010],
  bolt: [150, 1010],
  capling: [540, 660],
  sandworm: [1040, 880],
  eel: [70, 1010],
  husk: [940, 885],
  drifter: [320, 660],
};

/** Gallery: every tile, the player frames and enemies at 4x. Used by `?gallery=1` and the e2e screenshot. */
export function drawGallery(canvas: HTMLCanvasElement): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const atlas = buildAtlas();
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = '#2a2f40';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const z = 4;
  let x = 8;
  for (let id = 1; id < TILES.length; id++) {
    if (!LOOK[id]) continue;
    ctx.drawImage(atlas, atlasCol(0, MASKS - 1) * TS, id * TS, TS, TS, x, 8, TS * 3, TS * 3);
    x += TS * 3 + 6;
    if (x > canvas.width - TS * 3) break;
  }
  // Back walls (cave rust, cave rock, built plate) after the tiles.
  const walls = buildWallAtlas();
  for (let wl = 1; wl < WALL_KINDS; wl++, x += TS * 3 + 6) ctx.drawImage(walls, 0, wl * TS, TS, TS, x + 20, 8, TS * 3, TS * 3);
  x = 8;
  for (const f of PLAYER_FRAMES) {
    drawRows(ctx, playerRows(f), x, 100, z, false, PLAYER_W);
    x += PLAYER_W * z + 10;
  }
  // Autotiled terrain sample: rust crust with lichen over metal, a cave, ores and a scaffold.
  const MAP = [
    '..........##.......',
    '....RRRRRRRRRR.....',
    '..RRRRRRRRRRRRRR...',
    '.RRRMMMM...MMMMRR..',
    '.RMMMIMM....MMCMMR.',
    '.MMMMMMM...SMMMMMM.',
    '..BBBBBBBBBBBBBBB..',
  ];
  const code: Record<string, number> = { R: T.RUST, M: T.METAL, I: T.IRON, C: T.COPPER, B: T.BEDROCK, S: T.SCAFFOLD, '#': T.PAD };
  const mapGet = (mx: number, my: number): number => code[MAP[my]?.[mx] ?? '.'] ?? T.AIR;
  const mz = 3;
  const moss = buildMoss();
  for (let my = 0; my < MAP.length; my++) {
    for (let mx = 0; mx < MAP[my].length; mx++) {
      const t = mapGet(mx, my);
      const gx0 = 8 + mx * TS * mz;
      const gy0 = 280 + my * TS * mz;
      const inside = my > 0 && MAP.slice(0, my).some((r) => r[mx] === 'R' || r[mx] === 'M');
      if (inside) ctx.drawImage(walls, 0, (my < 3 ? 1 : 2) * TS, TS, TS, gx0, gy0, TS * mz, TS * mz);
      if (t === T.AIR) continue;
      const mask = edgeMask(mapGet, mx, my);
      const v = (mx * 7 + my * 3) % VARIANTS;
      const gx = 8 + mx * TS * mz;
      const gy = 280 + my * TS * mz;
      ctx.drawImage(atlas, atlasCol(v, mask) * TS, t * TS, TS, TS, gx, gy, TS * mz, TS * mz);
      const above = mapGet(mx, my - 1);
      if (mask & EDGE_N && growsMoss(t) && above === T.AIR && (my === 0 || !MAP.slice(0, my).some((r) => r[mx] && r[mx] !== '.'))) {
        ctx.drawImage(moss, v * TS, 0, TS, MOSS_H, gx, gy, TS * mz, MOSS_H * mz);
      }
    }
  }
  // Enemies: every frame in a row underneath the player frames.
  let ex = 8 + (ENEMY_W / 2) * z;
  for (let i = 0; i < CRAWLER_ROWS.length; i++, ex += ENEMY_W * z + 10) drawEnemySprite(ctx, 'crawler', ex, 210 + 10 * z, z, 1, (i + 0.01) / 10 + 0.4, false);
  ex += 20;
  for (let i = 0; i < FLYER_ROWS.length; i++, ex += ENEMY_W * z + 10) drawEnemySprite(ctx, 'flyer', ex, 210 + 10 * z, z, 1, (i + 0.01) / 24 + 0.5, false);
  ex += 30;
  for (const k of ['vine', 'mite', 'ember', 'hulk'] as EnemyKind[]) {
    drawEnemySprite(ctx, k, ex, 210 + 10 * z, z, 1, 0.4, false);
    ex += ENEMY_W * z * ENEMY_LOOKS[k].size + 12;
  }
  // The second wave on its own row so each silhouette can be judged.
  let nx = 620;
  for (const k of ['borer', 'tick', 'sentry', 'bulwark', 'lurker', 'mimic'] as EnemyKind[]) {
    drawEnemySprite(ctx, k, nx, 330, z, 1, 0.4, false);
    nx += ENEMY_W * z * ENEMY_LOOKS[k].size + 14;
  }
  for (const [k, [sx, sy]] of Object.entries(GALLERY_SPOTS) as [EnemyKind, [number, number]][]) drawEnemySprite(ctx, k, sx, sy, z, 1, 0.1, false);
  // Surface wildlife in its own block, so each can be judged.
  (['hare', 'hog', 'goat', 'lizard'] as const).forEach((k, i) => drawEnemySprite(ctx, k, 640 + i * 90, 660, z, 1, 0.4, false));
  // Field drones for every job (eye band in the job colour), to the right of the player frames.
  const DRONE_COLS: Record<string, string> = { miner: '#ffb03a', guard: '#ff5a6a', hauler: '#7dff9a', repair: '#5affd8', home: '#8a90a2' };
  let dxg = 620;
  for (const act of Object.keys(DRONE_COLS)) {
    drawRows(ctx, droneRows(act, 0.01), dxg, 110, z, false, DRONE_W, undefined, { e: DRONE_COLS[act] });
    dxg += DRONE_W * z + 14;
  }
  // Pets at 4x (both frames each), beside the drones.
  let pxg = 620;
  for (const id of ['scout_bot', 'glow_moth', 'spark_pup'] as PetArtId[]) {
    const g = GEAR[id];
    for (const t of [0.01, 0.09]) {
      drawRows(ctx, petRows(id, t, false), pxg, 182, 4, false, PET_ART[id].w, undefined, petPalette(g.color ?? '#9aa3b8', g.accent ?? '#36e0e8'));
      pxg += PET_ART[id].w * 4 + 8;
    }
  }
  // Bosses at 2x in the free space bottom right: four walkers, then the wyrm and the core.
  const pose = { facing: 1, age: 0.3, flash: false, lift: 0, reach: 0, enraged: false, lookX: -1, lookY: 0.4 };
  let bx = 600;
  for (const id of ['colossus', 'vine_queen', 'golem', 'titan'] as BossId[]) {
    drawBossArt(ctx, id, bx, 820, 2, pose);
    bx += 130;
  }
  drawBossArt(ctx, 'wyrm', 900, 990, 2, { ...pose, facing: 1 });
  drawBossArt(ctx, 'hollow_ai', 640, 1010, 2, pose);
}
