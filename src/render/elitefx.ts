/** The elite look: a soft pulsing halo, a bright floor ring, rising motes and a diamond tag. Render only. */
export function drawEliteAura(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, s: number, t: number, color: string): void {
  const pulse = 0.5 + 0.5 * Math.sin(t * 4.2);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = color;
  for (const [grow, a] of [[1, 0.08], [0.72, 0.1]] as const) {
    ctx.globalAlpha = a + 0.05 * pulse;
    ctx.beginPath();
    ctx.ellipse(x, y - h / 2, w * grow + 3 * s * pulse, h * grow + 3 * s * pulse, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 0.65 + 0.3 * pulse;
  ctx.strokeStyle = color;
  ctx.lineWidth = s;
  ctx.beginPath();
  ctx.ellipse(x, y, w * 0.75, 2.5 * s, 0, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 5; i++) {
    const f = (t * 0.9 + i * 0.23) % 1;
    ctx.globalAlpha = 0.9 * (1 - f);
    ctx.fillRect(Math.round(x + Math.sin(i * 2.6) * w * 0.7), Math.round(y - f * (h + 6 * s)), s, 2 * s);
  }
  ctx.restore();
  // Diamond tag above the health bar, outlined so it reads on any wall.
  const ty = Math.round(y - h - 13 * s + Math.sin(t * 3) * s);
  for (const [r, c] of [[4, '#101420'], [3, color], [1, '#ffffff']] as const) {
    ctx.fillStyle = c;
    for (let i = -r + 1; i < r; i++) {
      const half = r - Math.abs(i) - 0.5;
      ctx.fillRect(x - half * s, ty + i * s, half * 2 * s, s);
    }
  }
}
