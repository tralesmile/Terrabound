/** An echo afterimage: a pink core with scrap bits closing in, and a ring that runs down to the rebuild. */
export function drawEchoGhost(ctx: CanvasRenderingContext2D, x: number, y: number, ts: number, share: number, time: number): void {
  const r = ts * 0.55;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = 'rgba(255,106,213,0.22)';
  ctx.beginPath();
  ctx.arc(x, y, r * (1.1 + 0.12 * Math.sin(time * 9)), 0, Math.PI * 2);
  ctx.fill();
  // The core swells as the machine comes back.
  const c = ts * (0.14 + 0.16 * (1 - share));
  ctx.fillStyle = '#ff9ae8';
  ctx.fillRect(x - c, y - c, c * 2, c * 2);
  ctx.fillStyle = '#ffe6fa';
  ctx.fillRect(x - c / 2, y - c / 2, c, c);
  // Six bits of scrap drift inward.
  ctx.fillStyle = '#c86bff';
  const d = ts * (0.25 + 0.7 * share);
  const s = Math.max(2, ts * 0.12);
  for (let i = 0; i < 6; i++) {
    const a = time * 2.4 + (i * Math.PI) / 3;
    ctx.fillRect(x + Math.cos(a) * d - s / 2, y + Math.sin(a) * d - s / 2, s, s);
  }
  ctx.strokeStyle = share < 0.35 ? '#ffffff' : '#ff6ad5';
  ctx.lineWidth = Math.max(2, ts * 0.09);
  ctx.beginPath();
  ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0, share));
  ctx.stroke();
  ctx.restore();
}
