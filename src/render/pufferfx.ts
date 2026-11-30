/** The spore puffer's look: swelling bulb pose and the drifting spore cloud. Render only. */

/** Draw scale for the bulb while it swells (round and shuddering) and just after it empties. Pure. */
export function pufferScale(swell: number, puffing: boolean, t: number): { sx: number; sy: number } | null {
  if (puffing) return { sx: 1.1, sy: 0.72 };
  if (swell <= 0) return null;
  const shake = Math.sin(t * 34) * 0.04 * swell;
  return { sx: 1 + 0.3 * swell + shake, sy: 1 + 0.22 * swell - shake };
}

/**
 * A soft yellow-green cloud with a dotted rim at its true damage radius `r` (pixels), so the edge you
 * must stay outside is exactly what you see. `fade` is 1 while it stings and falls to 0 as it clears.
 */
export function drawSporeCloud(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, s: number, t: number, fade: number, id: number): void {
  ctx.save();
  for (const [k, a] of [[1, 0.2], [0.68, 0.18], [0.38, 0.16]] as const) {
    ctx.fillStyle = `rgba(190,226,72,${(a * fade).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, r * k, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#e9ff8a';
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2 + t * 0.35;
    ctx.globalAlpha = 0.85 * fade;
    ctx.fillRect(Math.round(x + Math.cos(a) * r - s), Math.round(y + Math.sin(a) * r - s), 2 * s, 2 * s);
  }
  for (let i = 0; i < 22; i++) {
    const a = i * 2.39 + id + t * (i % 2 ? 0.5 : -0.4);
    const d = r * (0.15 + 0.75 * ((i * 0.618 + t * 0.12) % 1));
    const p = (i % 4 === 0 ? 2 : 1) * s;
    ctx.globalAlpha = (i % 3 === 0 ? 0.95 : 0.65) * fade;
    ctx.fillStyle = i % 3 === 0 ? '#fdffd0' : '#b6dc3e';
    ctx.fillRect(Math.round(x + Math.cos(a) * d), Math.round(y + Math.sin(a) * d * 0.9), p, p);
  }
  ctx.restore();
}
