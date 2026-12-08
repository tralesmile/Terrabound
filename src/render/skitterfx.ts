/** Cinder skitter tells: flames on the floor it has crossed, and a swelling glow while it rears. */
import { SKITTER, type Ember } from '../sim/skitter';

/** One flame per ember: a faint spark until it catches, then a licking tongue that shrinks as it dies. */
export function drawEmber(ctx: CanvasRenderingContext2D, x: number, y: number, m: Ember, r: number, u: number, time: number): void {
  const caught = m.t >= SKITTER.arm;
  const left = Math.max(0, 1 - m.t / SKITTER.life);
  const flick = Math.sin(time * 11 + m.x * 7) * 0.2;
  const h = caught ? r * (0.8 + left * 0.9 + flick) : r * 0.25;
  ctx.save();
  // A soft floor glow, added on top of the dark.
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = caught ? 0.12 + left * 0.1 : 0.08;
  ctx.fillStyle = '#ff6a20';
  ctx.beginPath();
  ctx.ellipse(x, y - r * 0.4, r * 1.5, r * 0.9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = caught ? 0.55 + left * 0.4 : 0.5;
  // A curling tongue of flame: round at the root, its tip swaying.
  for (const [w, k, col] of [[1, 1, '#ff5a1f'], [0.55, 0.6, '#ffd24a']] as const) {
    const tip = x + flick * r * 2;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(x - r * w, y);
    ctx.bezierCurveTo(x - r * w * 1.2, y - h * k * 0.6, tip - r * w * 0.1, y - h * k * 0.55, tip, y - h * k);
    ctx.bezierCurveTo(tip + r * w * 0.2, y - h * k * 0.5, x + r * w * 1.2, y - h * k * 0.55, x + r * w, y);
    ctx.fill();
  }
  ctx.fillStyle = '#7a1f10';
  ctx.fillRect(Math.round(x - r), Math.round(y - u), Math.ceil(r * 2), Math.ceil(u));
  ctx.restore();
}

/** The hot seam in its shell, drawn over the darkness so the thing to hit is never lost. */
export function drawShellGlow(ctx: CanvasRenderingContext2D, x: number, y: number, ts: number, facing: number, u: number): void {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = '#ff7a2a';
  ctx.beginPath();
  ctx.ellipse(x, y, ts * 0.55, ts * 0.35, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = '#ffb02e';
  for (const dx of [-0.28, -0.06, 0.14]) ctx.fillRect(Math.round(x + facing * dx * ts), Math.round(y - ts * 0.1), Math.ceil(u * 1.6), Math.ceil(u * 1.6));
  ctx.fillStyle = '#fff2b0';
  ctx.fillRect(Math.round(x + facing * ts * 0.34), Math.round(y), Math.ceil(u * 2), Math.ceil(u * 2));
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
