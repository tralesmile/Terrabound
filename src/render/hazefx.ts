/**
 * Spore haze over a ripe garden (sim/spores.ts `inHaze`): a low, pale green mist that fills the
 * HAZE.rise rows above each ripe cap and thins upward, with slow motes drifting up through it.
 * Render-only; `seedId` only staggers the drift so neighbouring columns do not move in step.
 */
import { HAZE } from '../sim/spores';

/** Opacity of the mist band `k` rows up from the cap (0 = just above it); thins with height. */
export function hazeAlpha(k: number): number {
  return Math.max(0, 0.26 * (1 - k / HAZE.rise));
}

/** One cap's column of haze. (px, py) is the cap tile's top-left on screen, `ts` the tile size. */
export function drawHaze(ctx: CanvasRenderingContext2D, px: number, py: number, ts: number, t: number, seedId: number, still: boolean): void {
  ctx.save();
  const sway = still ? 0 : Math.sin(t * 0.7 + seedId * 1.7) * ts * 0.18;
  for (let k = 0; k < HAZE.rise; k++) {
    ctx.fillStyle = `rgba(170,232,150,${hazeAlpha(k).toFixed(3)})`;
    const w = ts * (1.25 - k * 0.12);
    const cx = px + ts / 2 + sway * (k + 1) * 0.5;
    ctx.beginPath();
    ctx.ellipse(cx, py - ts * (k + 0.5), w / 2 + ts * 0.3, ts * 0.52, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Motes rise through the column and fade out at the top.
  const p = Math.max(1, Math.round(ts / 8));
  for (let i = 0; i < 3; i++) {
    const f = still ? (i + 0.5) / 3 : (t * 0.22 + i / 3 + seedId * 0.37) % 1;
    ctx.globalAlpha = 0.9 * (1 - f);
    ctx.fillStyle = i === 0 ? '#f1ffd6' : '#a8e27a';
    const mx = px + ts * (0.2 + 0.6 * ((i * 0.618 + seedId * 0.13) % 1)) + (still ? 0 : Math.sin(t * 1.3 + i * 2) * ts * 0.12);
    ctx.fillRect(Math.round(mx), Math.round(py - f * ts * HAZE.rise), p, p);
  }
  ctx.restore();
}
