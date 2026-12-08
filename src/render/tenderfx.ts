/** The prism tender's ward beam and the crystal shell on its friend, drawn over the darkness. Render only. */

/** Dotted while it takes hold (`share` 0..1), then a solid violet beam. */
export function drawWardBeam(ctx: CanvasRenderingContext2D, sx: number, sy: number, tx: number, ty: number, u: number, share: number): void {
  const end = share >= 1 ? 1 : share;
  const ex = sx + (tx - sx) * end;
  const ey = sy + (ty - sy) * end;
  ctx.save();
  ctx.lineCap = 'round';
  const line = (width: number, color: string): void => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(ex, ey);
    ctx.stroke();
  };
  if (share >= 1) {
    line(u * 5, 'rgba(190,140,255,0.3)');
    line(u * 1.6, '#e6d4ff');
  } else {
    ctx.setLineDash([u * 2, u * 4]);
    line(u * 1.4, '#c8a0ff');
  }
  ctx.restore();
}

/** A hexagon of crystal facets around the warded creature, as big as it is. */
export function drawWardShell(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, u: number, t: number): void {
  const rx = w / 2 + u * 5;
  const ry = h / 2 + u * 5;
  const turn = Math.sin(t * 1.5) * 0.08;
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 - Math.PI / 2 + turn;
    const px = x + Math.cos(a) * rx;
    const py = y + Math.sin(a) * ry;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = 'rgba(190,140,255,0.2)';
  ctx.fill();
  ctx.strokeStyle = '#d8bcff';
  ctx.lineWidth = u * 1.6;
  ctx.stroke();
  ctx.restore();
}

/** The tender itself as a lit prism over the dark, so the thing to break is never the hardest to see. */
export function drawPrismGem(ctx: CanvasRenderingContext2D, x: number, y: number, u: number, t: number, id: number): void {
  const bob = 1 + Math.sin(t * 3 + id) * 0.1;
  const gem = (r: number, color: string): void => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y - r * u * 1.4);
    ctx.lineTo(x + r * u, y);
    ctx.lineTo(x, y + r * u * 1.4);
    ctx.lineTo(x - r * u, y);
    ctx.closePath();
    ctx.fill();
  };
  ctx.save();
  gem(11 * bob, 'rgba(190,140,255,0.22)');
  gem(6, '#9a6ee0');
  gem(3.5, '#d8bcff');
  ctx.fillStyle = '#ffcf4a';
  ctx.fillRect(Math.round(x - u), Math.round(y - u), u * 2, u * 2);
  ctx.restore();
}
