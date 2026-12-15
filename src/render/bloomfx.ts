/** Hollow bloom effects (render only): a living heart beats over the dark, faster while you are touching the growth. */

/** Beat strength 0..1 at `time` seconds: a double thump, like a heart. Still (0.5) with reduced flashing. */
export function heartBeat(time: number, fast: boolean, still: boolean): number {
  if (still) return 0.5;
  const t = (time * (fast ? 1.7 : 1)) % 1.4;
  const thump = (at: number): number => Math.max(0, 1 - Math.abs(t - at) / 0.14);
  return Math.min(1, thump(0.16) + thump(0.46) * 0.7);
}

/** Glow and ring around a heart whose tile has its top-left at (px, py). */
export function drawHeartBeat(ctx: CanvasRenderingContext2D, px: number, py: number, ts: number, beat: number): void {
  const cx = px + ts / 2;
  const cy = py + ts / 2;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = `rgba(230,90,220,${(0.1 + 0.2 * beat).toFixed(3)})`;
  ctx.beginPath();
  ctx.arc(cx, cy, ts * (0.6 + 0.35 * beat), 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = `rgba(255,170,240,${(0.5 * beat).toFixed(3)})`;
  ctx.lineWidth = Math.max(1, ts * 0.07);
  ctx.beginPath();
  ctx.arc(cx, cy, ts * (0.6 + 0.9 * (1 - beat)), 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/** A working Cleanser: a thin ring that sweeps out to its reach, centred on the tile at (px, py). Still when flashing is reduced. */
export function drawCleanseRing(ctx: CanvasRenderingContext2D, px: number, py: number, ts: number, radius: number, time: number, still: boolean): void {
  const k = still ? 1 : (time % 1.6) / 1.6;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = `rgba(106,255,216,${(still ? 0.22 : 0.45 * (1 - k)).toFixed(3)})`;
  ctx.lineWidth = Math.max(1, ts * 0.08);
  ctx.beginPath();
  ctx.arc(px + ts / 2, py + ts / 2, ts * radius * k, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/** A fed husk: growth threads run from the floor into it and pink motes rise. (x, y) is its feet. */
export function drawHuskFeed(ctx: CanvasRenderingContext2D, x: number, y: number, ts: number, time: number, id: number): void {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = 'rgba(216,108,255,0.55)';
  ctx.lineWidth = Math.max(1, ts * 0.07);
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(x + side * ts * 0.55, y);
    ctx.quadraticCurveTo(x + side * ts * (0.5 + 0.12 * Math.sin(time * 5 + id + side)), y - ts * 0.45, x + side * ts * 0.15, y - ts * 0.4);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,208,248,0.8)';
  const u = Math.max(1, Math.round(ts / 12));
  for (let i = 0; i < 3; i++) {
    const k = (time * 0.9 + i / 3 + id * 0.17) % 1;
    ctx.fillRect(Math.round(x + (i - 1) * ts * 0.3), Math.round(y - k * ts * 1.1), u, u);
  }
  ctx.restore();
}
