/** Rime howler tells: an amber wedge while it draws breath, then the frost itself, and your chill. */
import { HOWLER, coneHalf } from '../sim/howler';

/** The cone outline from the mouth at (x, y): exactly the area that chills. */
function wedge(ctx: CanvasRenderingContext2D, x: number, y: number, ts: number, dir: number, len: number): void {
  const end = x + dir * len * ts;
  ctx.beginPath();
  ctx.moveTo(x, y - coneHalf(0) * ts);
  ctx.lineTo(end, y - coneHalf(len) * ts);
  ctx.lineTo(end, y + coneHalf(len) * ts);
  ctx.lineTo(x, y + coneHalf(0) * ts);
  ctx.closePath();
}

/** Wind-up: the whole wedge is marked at once (amber means "about to attack"), filling from the mouth. */
export function drawInhale(ctx: CanvasRenderingContext2D, x: number, y: number, ts: number, dir: number, share: number, u: number): void {
  ctx.save();
  ctx.fillStyle = '#ffb02e';
  ctx.globalAlpha = 0.1 + 0.12 * share;
  wedge(ctx, x, y, ts, dir, HOWLER.reach * share);
  ctx.fill();
  ctx.strokeStyle = '#ffb02e';
  ctx.globalAlpha = 0.45 + 0.5 * share;
  ctx.lineWidth = Math.max(1, u);
  ctx.setLineDash([u * 3, u * 2]);
  wedge(ctx, x, y, ts, dir, HOWLER.reach);
  ctx.stroke();
  ctx.restore();
}

/** The frost: a pale wedge with flakes streaming outwards. `time` 0 (reduce motion) holds them still. */
export function drawBreath(ctx: CanvasRenderingContext2D, x: number, y: number, ts: number, dir: number, u: number, time: number): void {
  ctx.save();
  ctx.fillStyle = '#bfe8ff';
  ctx.globalAlpha = 0.38;
  wedge(ctx, x, y, ts, dir, HOWLER.reach);
  ctx.fill();
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 18; i++) {
    const k = (i / 18 + time * 1.8) % 1;
    const along = k * HOWLER.reach;
    const off = (((i * 7) % 11) / 5.5 - 1) * coneHalf(along) * 0.85;
    const s = Math.ceil(u * (1 + (i % 3) * 0.5));
    ctx.fillRect(Math.round(x + dir * along * ts), Math.round(y + off * ts), s, s);
  }
  ctx.restore();
}

/** Its ice mane and eye, drawn over the darkness so the beast behind the frost is never lost. */
export function drawMane(ctx: CanvasRenderingContext2D, x: number, y: number, ts: number, facing: number, u: number): void {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.18;
  ctx.fillStyle = '#7fc8ff';
  ctx.beginPath();
  ctx.ellipse(x, y - ts * 0.45, ts * 0.75, ts * 0.45, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = '#e6f6ff';
  const s = Math.max(1, Math.round(u * 1.6));
  for (const [dx, dy] of [[-0.34, -0.74], [-0.1, -0.82], [0.14, -0.74]] as const) ctx.fillRect(Math.round(x + facing * dx * ts), Math.round(y + dy * ts), s, s * 2);
  ctx.fillStyle = '#ffd24a';
  ctx.fillRect(Math.round(x + facing * ts * 0.44), Math.round(y - ts * 0.52), s, s);
  ctx.restore();
}

/** Ice crystals clinging round a chilled body whose feet are at (x, y). */
export function drawChill(ctx: CanvasRenderingContext2D, x: number, y: number, ts: number, u: number, left: number): void {
  ctx.save();
  ctx.globalAlpha = Math.min(1, left * 1.5);
  const s = Math.max(1, Math.round(u));
  for (const [dx, dy] of [[-0.45, -1.3], [0.45, -1.05], [-0.4, -0.55], [0.38, -0.3], [-0.2, -0.08], [0.15, -1.75]] as const) {
    const px = Math.round(x + dx * ts);
    const py = Math.round(y + dy * ts);
    ctx.fillStyle = '#9fd8ff';
    ctx.fillRect(px - s, py, s * 3, s);
    ctx.fillRect(px, py - s, s, s * 3);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(px, py, s, s);
  }
  ctx.restore();
}
