/** Warden trophies on the landing pad: one small gold cup per biome Warden beaten (cosmetic). */
import type { WardenForm } from '../sim/wardenmove';

/** Gem colour of each cup, by the biome it came from. */
export const TROPHY_GEM: Record<WardenForm, string> = { ring: '#e8552f', chill: '#8ad8ff', spore: '#7ddc5a', wave: '#ff9a2a', shards: '#d79aff' };

/** 10 rows of 8: o outline, g gold, l gold light, x gem, b base. */
export const TROPHY_ROWS: readonly string[] = [
  'oooooooo',
  'ollggggo',
  'oolxxgoo',
  '.olxxgo.',
  '.oggggo.',
  '..oggo..',
  '...go...',
  '..oggo..',
  '.obbbbo.',
  '.oooooo.',
];

const PAL: Record<string, string> = { o: '#2a1c08', g: '#e0a526', l: '#ffe08a', b: '#5a6b80' };

/** Draw one cup standing with its base on `floor`, centred on `cx`. `u` is one art pixel. */
export function drawTrophy(ctx: CanvasRenderingContext2D, cx: number, floor: number, u: number, form: WardenForm): void {
  const x0 = Math.round(cx - 4 * u);
  const y0 = Math.round(floor - TROPHY_ROWS.length * u);
  TROPHY_ROWS.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const c = row[x];
      if (c === '.') continue;
      ctx.fillStyle = c === 'x' ? TROPHY_GEM[form] : PAL[c];
      ctx.fillRect(x0 + x * u, y0 + y * u, Math.ceil(u), Math.ceil(u));
    }
  });
}
