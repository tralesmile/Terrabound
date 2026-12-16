/** Orbital wreck effects (render only): debris flecks adrift in the failed gravity, and the core's humming rings. */

/** Where fleck `i` hangs at `time`, as 0..1 fractions of the hold: slow rise with a little sway. Pure. */
export function moteAt(i: number, time: number): { x: number; y: number } {
  const fx = ((i * 0.618034) % 1) * 0.94 + 0.03;
  const rise = 0.025 + (i % 5) * 0.008;
  const fy = 1 - ((i * 0.381966 + time * rise) % 1);
  return { x: fx + Math.sin(time * 0.7 + i) * 0.012, y: fy };
}

/** Flecks over the hold whose top-left is (px, py) with size (w, h) in pixels. */
export function drawMotes(ctx: CanvasRenderingContext2D, px: number, py: number, w: number, h: number, ts: number, time: number): number {
  const n = 34;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const m = moteAt(i, time);
    const s = Math.max(1, Math.round(ts * (i % 7 === 0 ? 0.18 : 0.09)));
    ctx.fillStyle = i % 4 === 0 ? 'rgba(255,190,120,0.45)' : 'rgba(170,190,255,0.4)';
    ctx.fillRect(Math.round(px + m.x * w), Math.round(py + m.y * h), s, s);
  }
  ctx.restore();
  return n;
}

/** Rings breathing out from the core tile whose top-left is (px, py). Still when flashing is reduced. */
export function drawCoreHum(ctx: CanvasRenderingContext2D, px: number, py: number, ts: number, time: number, still: boolean): void {
  const cx = px + ts / 2;
  const cy = py + ts / 2;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = 'rgba(130,160,255,0.18)';
  ctx.beginPath();
  ctx.arc(cx, cy, ts * 0.9, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = Math.max(1, ts * 0.07);
  for (let k = 0; k < 2; k++) {
    const p = still ? 0.35 + k * 0.3 : (time * 0.45 + k * 0.5) % 1;
    ctx.strokeStyle = `rgba(160,185,255,${(0.45 * (1 - p)).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(cx, cy, ts * (0.6 + 2.4 * p), 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}
