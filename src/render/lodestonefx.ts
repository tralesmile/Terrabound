/** The lodestone crab's field: a ring as wide as the catch area with filings spiralling inwards. Render only. */
import { LODE } from '../sim/lodestone';

/**
 * Field centred on (x, y). `spin` 0..1 while it powers up (a growing dotted ring), 1 once it is live.
 * `time` 0 (reduce flashes) holds the filings still.
 */
export function drawField(ctx: CanvasRenderingContext2D, x: number, y: number, ts: number, spin: number, u: number, time: number): void {
  const r = LODE.radius * ts;
  ctx.save();
  if (spin < 1) {
    ctx.globalAlpha = 0.4 + 0.4 * spin;
    ctx.strokeStyle = '#9fc0ff';
    ctx.lineWidth = Math.max(1, u);
    ctx.setLineDash([u * 2, u * 3]);
    ctx.beginPath();
    ctx.arc(x, y, r * spin, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    return;
  }
  ctx.fillStyle = 'rgba(120,160,255,0.1)';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  // Two half rings in the pole colours, so it reads as a magnet and not as an attack warning.
  ctx.lineWidth = Math.max(1, u * 1.5);
  for (const [from, color] of [[Math.PI / 2, '#ff6a6a'], [-Math.PI / 2, '#6aa8ff']] as const) {
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.arc(x, y, r, from, from + Math.PI);
    ctx.stroke();
  }
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = '#dce8ff';
  const s = Math.max(1, Math.round(u * 1.2));
  for (let i = 0; i < 14; i++) {
    const k = 1 - ((i / 14 + time * 0.7) % 1);
    const a = i * 2.4 + k * 2;
    ctx.fillRect(Math.round(x + Math.cos(a) * r * k), Math.round(y + Math.sin(a) * r * k), s, s);
  }
  ctx.restore();
}

/**
 * The two poles and the eye, drawn over the darkness so the thing to hit is never lost. (x, y) are its
 * feet, `p` the screen size of one art pixel of its sprite, `facing` the way it looks.
 */
export function drawPoles(ctx: CanvasRenderingContext2D, x: number, y: number, p: number, facing: number): void {
  ctx.save();
  const s = Math.ceil(p * 2);
  for (const [dx, color] of [[-4, '#ff6a6a'], [3, '#6aa8ff']] as const) {
    const px = Math.round(x + facing * (dx + 0.5) * p - s / 2);
    const py = Math.round(y - 11 * p);
    ctx.globalAlpha = 0.25;
    ctx.fillStyle = color;
    ctx.fillRect(px - s / 2, py - s / 2, s * 2, s * 2);
    ctx.globalAlpha = 0.95;
    ctx.fillRect(px, py, s, s);
  }
  ctx.fillStyle = '#8affd0';
  ctx.fillRect(Math.round(x + facing * 4.5 * p - p / 2), Math.round(y - 5 * p), Math.ceil(p * 2), Math.ceil(p));
  ctx.restore();
}
