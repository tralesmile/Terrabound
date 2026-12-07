/** Snare bloom tells: the amber ring on the marked spot (exactly its catch radius) and the vine. */

/** Dashed amber ring that closes in as the lash nears, with a faint feeler from the flower. */
export function drawSnareMark(ctx: CanvasRenderingContext2D, fromX: number, fromY: number, x: number, y: number, r: number, share: number, u: number): void {
  ctx.save();
  ctx.strokeStyle = '#ffb02e';
  ctx.globalAlpha = 0.35;
  ctx.lineWidth = Math.max(1, u * 0.8);
  ctx.beginPath();
  ctx.moveTo(fromX, fromY);
  ctx.lineTo(x, y);
  ctx.stroke();
  ctx.globalAlpha = 0.55 + 0.4 * share;
  ctx.lineWidth = Math.max(1, u * 1.2);
  ctx.setLineDash([u * 4, u * 3]);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  // Fills from the middle: full means now.
  ctx.globalAlpha = 0.18;
  ctx.fillStyle = '#ffb02e';
  ctx.beginPath();
  ctx.arc(x, y, r * share, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** The vine itself: a thick green cord with leaf nubs, sagging a little. */
export function drawVine(ctx: CanvasRenderingContext2D, fromX: number, fromY: number, toX: number, toY: number, u: number): void {
  const n = 14;
  const at = (k: number): [number, number] => [fromX + (toX - fromX) * k, fromY + (toY - fromY) * k + Math.sin(k * Math.PI) * u * 4];
  for (const [w, c] of [[3.4, '#12301a'], [1.8, '#6fcf5a']] as const) {
    ctx.strokeStyle = c;
    ctx.lineWidth = Math.max(1, w * u);
    ctx.beginPath();
    ctx.moveTo(fromX, fromY);
    for (let i = 1; i <= n; i++) ctx.lineTo(...at(i / n));
    ctx.stroke();
  }
  ctx.fillStyle = '#c8e06a';
  for (let i = 2; i < n; i += 3) {
    const [x, y] = at(i / n);
    ctx.fillRect(Math.round(x), Math.round(y - u * (i % 2 === 0 ? 3 : -1)), Math.ceil(u * 2), Math.ceil(u * 2));
  }
}
