/** Sluice eel effects (render only): the tail that waves behind the head and the bubble line that marks its dart. */

/** Tail segments as tile offsets from the body's middle, facing `dir`; beached it lies flat and twitches. Pure. */
export function eelTail(dir: number, t: number, id: number, dry: boolean, n = 5): { dx: number; dy: number; r: number }[] {
  const out: { dx: number; dy: number; r: number }[] = [];
  for (let i = 1; i <= n; i++) {
    const wave = dry ? Math.sin(t * 14 + id + i * 2) * 0.03 : Math.sin(t * 7 + id - i * 1.1) * 0.035 * i;
    out.push({ dx: -dir * (0.34 + i * 0.16), dy: wave + (dry ? 0.12 : 0), r: 0.17 - i * 0.022 });
  }
  return out;
}

export function drawEelBody(ctx: CanvasRenderingContext2D, x: number, y: number, ts: number, u: number, dir: number, t: number, id: number, dry: boolean): void {
  const parts = eelTail(dir, t, id, dry);
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    for (const [color, k, lift] of [['#161a24', 1.3, 0], ['#4a9a7a', 1, 0], ['#ffd24a', 0.35, -0.7]] as const) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x + p.dx * ts, y + p.dy * ts + lift * p.r * ts, Math.max(u * 0.6, p.r * k * ts), 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/** Bubbles stepping from the eel to the spot it will strike, filling in and turning amber as the dart nears. */
export function drawEelAim(ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, u: number, t: number, share: number): void {
  const n = Math.max(3, Math.round(Math.hypot(x1 - x0, y1 - y0) / (7 * u)));
  ctx.save();
  ctx.lineWidth = u;
  for (let i = 1; i <= n; i++) {
    const k = i / n;
    const lit = k <= share;
    ctx.strokeStyle = lit ? '#ffcf4a' : '#d8fff0';
    ctx.globalAlpha = lit ? 1 : 0.55;
    ctx.beginPath();
    ctx.arc(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k + Math.sin(t * 12 + i) * u, (1 + (i % 2)) * u, 0, Math.PI * 2);
    ctx.stroke();
  }
  // The struck spot itself: a small cross.
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#ffcf4a';
  ctx.fillRect(x1 - 3 * u, y1 - u / 2, 6 * u, u);
  ctx.fillRect(x1 - u / 2, y1 - 3 * u, u, 6 * u);
  ctx.restore();
}

/** Its lit fin and eye, drawn over the darkness so it can be followed through deep water. */
export function drawEelGlow(ctx: CanvasRenderingContext2D, x: number, y: number, ts: number, u: number, dir: number, t: number, id: number): void {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = '#ffb83a';
  for (const [r, a] of [[0.55, 0.1], [0.3, 0.16]] as const) {
    ctx.globalAlpha = a;
    ctx.beginPath();
    ctx.arc(x + dir * 0.3 * ts, y, r * ts, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = '#ffd24a';
  for (const p of eelTail(dir, t, id, false)) ctx.fillRect(Math.round(x + p.dx * ts), Math.round(y + p.dy * ts - p.r * ts), u, u);
  ctx.fillStyle = '#fff2b0';
  ctx.fillRect(Math.round(x + dir * 0.45 * ts), Math.round(y - 0.08 * ts), 2 * u, 2 * u);
  ctx.restore();
}
