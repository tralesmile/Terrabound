/** The scrap nest's look: its bloat pose and the glowing spore tell before it hatches. Render only. */

/** Draw scale for the mound: wider and taller as it swells (with a shudder), sagging once spent. Pure. */
export function nestScale(k: number, spent: boolean, t: number): { sx: number; sy: number } | null {
  if (spent) return { sx: 1.05, sy: 0.7 };
  if (k <= 0) return null;
  const shake = Math.sin(t * 38) * 0.05 * k;
  return { sx: 1 + 0.18 * k + shake, sy: 1 + 0.3 * k - shake };
}

/** A sickly green glow that grows with spores rising off it: "gnats are coming". */
export function drawNestSwell(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, t: number, k: number, id: number): void {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const [r, a] of [[20, 0.08], [12, 0.14]] as const) {
    ctx.fillStyle = `rgba(150,255,60,${(a * (0.3 + 0.7 * k)).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, r * s * (0.6 + 0.4 * k), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  for (let i = 0; i < 4 + Math.round(8 * k); i++) {
    const f = (t * 1.6 + i * 0.31 + id * 0.19) % 1;
    ctx.globalAlpha = 0.95 * (1 - f);
    ctx.fillStyle = i % 3 === 0 ? '#f0ffb0' : '#9aff3a';
    const p = (i % 3 === 0 ? 2 : 1) * s;
    ctx.fillRect(Math.round(x + Math.sin(i * 2.3 + id) * (5 + 8 * f) * s), Math.round(y - 4 * s - f * 18 * s), p, p);
  }
  ctx.globalAlpha = 1;
}
