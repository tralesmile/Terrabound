/** Cinder skitter tells: flames on the floor it has crossed, and a swelling glow while it rears. */
import { SKITTER, type Ember } from '../sim/skitter';

/** One flame per ember: a faint spark until it catches, then a licking tongue that shrinks as it dies. */
export function drawEmber(ctx: CanvasRenderingContext2D, x: number, y: number, m: Ember, r: number, u: number, time: number): void {
  const caught = m.t >= SKITTER.arm;
  const left = Math.max(0, 1 - m.t / SKITTER.life);
  const flick = Math.sin(time * 11 + m.x * 7) * 0.2;
  const h = caught ? r * (0.8 + left * 0.9 + flick) : r * 0.25;
  ctx.save();
  ctx.globalAlpha = caught ? 0.55 + left * 0.4 : 0.5;
  for (const [w, k, col] of [[1, 1, '#ff5a1f'], [0.55, 0.6, '#ffd24a']] as const) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(x - r * w, y);
    ctx.lineTo(x + flick * r * 0.5, y - h * k);
    ctx.lineTo(x + r * w, y);
    ctx.fill();
  }
  ctx.fillStyle = '#7a1f10';
  ctx.fillRect(Math.round(x - r), Math.round(y - u), Math.ceil(r * 2), Math.ceil(u));
  ctx.restore();
}

/** Wind-up: an amber ring that closes on the shell (amber means "about to attack"). */
export function drawRear(ctx: CanvasRenderingContext2D, x: number, y: number, ts: number, share: number, u: number): void {
  ctx.save();
  ctx.strokeStyle = '#ffb02e';
  ctx.globalAlpha = 0.4 + 0.55 * share;
  ctx.lineWidth = Math.max(1, u * 1.2);
  ctx.beginPath();
  ctx.arc(x, y, ts * (0.95 - 0.45 * share), 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}
