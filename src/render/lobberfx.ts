/** Slag lobber effects, drawn over the darkness: the landing ring, the glob and its splash. Render only. */

/** Draw scale while it stokes: it squats and swells. Pure. */
export function lobberScale(stoke: number): { sx: number; sy: number } | null {
  return stoke <= 0 ? null : { sx: 1 + 0.22 * stoke, sy: 1 - 0.18 * stoke };
}

/**
 * The mark: a dashed ring at the true splash radius `r` (pixels) that fills from the centre as the
 * throw comes due. `due` runs 0..1 from the first stoke to the landing.
 */
export function drawLobMark(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, u: number, due: number): void {
  ctx.save();
  ctx.fillStyle = 'rgba(255,150,40,0.16)';
  ctx.beginPath();
  ctx.arc(x, y, r * (0.2 + 0.8 * due), 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffb020';
  ctx.lineWidth = u * 1.5;
  ctx.setLineDash([u * 4, u * 3]);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/** The molten glob: a bright core, a darker crust and two trailing drips behind it along (tx, ty). */
export function drawGlob(ctx: CanvasRenderingContext2D, x: number, y: number, tx: number, ty: number, u: number): void {
  const dot = (cx: number, cy: number, r: number, color: string): void => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(cx - r), Math.round(cy - r), Math.round(r * 2), Math.round(r * 2));
  };
  dot(x - tx * u * 14, y - ty * u * 14, u * 1.5, 'rgba(255,110,30,0.55)');
  dot(x - tx * u * 8, y - ty * u * 8, u * 2.5, 'rgba(255,140,40,0.8)');
  dot(x, y, u * 4.5, '#7a2a10');
  dot(x, y, u * 3.2, '#ff8a2a');
  dot(x - u, y - u, u * 1.5, '#fff0a0');
}
