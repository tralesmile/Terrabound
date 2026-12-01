/** The siphon's thread, drawn over the darkness so it can never drink unseen. Render only. */

/** A slow-breathing halo and a bright pinprick over the lantern's core. */
export function drawCoreGlow(ctx: CanvasRenderingContext2D, x: number, y: number, u: number, t: number, id: number): void {
  const breathe = 1 + Math.sin(t * 2.4 + id) * 0.12;
  ctx.save();
  for (const [r, a] of [[13, 0.1], [8, 0.16], [4.5, 0.28]] as const) {
    ctx.fillStyle = `rgba(150,226,255,${a})`;
    ctx.beginPath();
    ctx.arc(x, y, r * u * breathe, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(240,253,255,0.9)';
  ctx.fillRect(Math.round(x - u), Math.round(y - u), u * 2, u * 2);
  ctx.restore();
}

/**
 * From the siphon (sx, sy) to the player (px, py), in pixels. Reaching: a thin dotted line growing out
 * toward the player (`share` 0..1). Drinking: a solid wavering line with beads running back to the
 * siphon, so the direction of the theft is plain.
 */
export function drawThread(ctx: CanvasRenderingContext2D, sx: number, sy: number, px: number, py: number, u: number, t: number, share: number, drinking: boolean): void {
  const len = Math.hypot(px - sx, py - sy) || 1;
  const nx = -(py - sy) / len;
  const ny = (px - sx) / len;
  const at = (k: number): [number, number] => {
    const wave = drinking ? Math.sin(k * 14 - t * 9) * u * 2 * Math.sin(Math.PI * k) : 0;
    return [sx + (px - sx) * k + nx * wave, sy + (py - sy) * k + ny * wave];
  };
  const end = drinking ? 1 : share;
  ctx.save();
  ctx.lineCap = 'round';
  const path = (width: number, color: string): void => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    for (let i = 0; i <= 24; i++) {
      const [x, y] = at((i / 24) * end);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  };
  if (drinking) {
    path(u * 5, 'rgba(90,200,255,0.28)');
    path(u * 1.6, '#c8f6ff');
    for (let i = 0; i < 6; i++) {
      // Beads flow from the player (k = 1) to the siphon (k = 0).
      const [x, y] = at(1 - ((t * 1.3 + i / 6) % 1));
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(Math.round(x - u * 1.5), Math.round(y - u * 1.5), u * 3, u * 3);
    }
  } else {
    ctx.setLineDash([u * 2, u * 4]);
    path(u * 1.4, '#9fe8ff');
    const [x, y] = at(end);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(Math.round(x - u * 2), Math.round(y - u * 2), u * 4, u * 4);
  }
  ctx.restore();
}
