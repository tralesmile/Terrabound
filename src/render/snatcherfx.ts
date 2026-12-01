/** The snatcher's tells: a pack mark over you while it crouches, and the bulging sack as it runs. */

/** A little pouch with a grabbing arrow, pulsing over the player: "it wants your haul". */
export function drawPackMark(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, k: number, t: number): void {
  const bob = Math.round(Math.sin(t * 10) * s * k);
  const px = Math.round(x);
  const py = Math.round(y) + bob;
  ctx.globalAlpha = 0.55 + 0.45 * k;
  ctx.fillStyle = '#161a24';
  ctx.fillRect(px - 5 * s, py - 5 * s, 10 * s, 10 * s);
  ctx.fillStyle = '#ffcf4a';
  ctx.fillRect(px - 4 * s, py - 2 * s, 8 * s, 6 * s);
  ctx.fillRect(px - 2 * s, py - 4 * s, 4 * s, 2 * s);
  ctx.fillStyle = '#161a24';
  ctx.fillRect(px - s, py - s, 2 * s, 3 * s);
  ctx.fillRect(px - s, py + 3 * s - s, 2 * s, s);
  ctx.globalAlpha = 1;
}

/** The stolen goods: a sack in the item's colour riding on its back, with a glint so it shows in the dark. */
export function drawSack(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, color: string, t: number): void {
  const px = Math.round(x);
  const py = Math.round(y + Math.abs(Math.sin(t * 14)) * -s);
  ctx.fillStyle = '#161a24';
  ctx.fillRect(px - 4 * s, py - 4 * s, 8 * s, 7 * s);
  ctx.fillRect(px - 2 * s, py - 6 * s, 4 * s, 2 * s);
  ctx.fillStyle = '#b08a5a';
  ctx.fillRect(px - 3 * s, py - 3 * s, 6 * s, 5 * s);
  ctx.fillStyle = color;
  ctx.fillRect(px - 2 * s, py - 5 * s, 2 * s, 2 * s);
  ctx.fillRect(px, py - 4 * s, 2 * s, s);
  ctx.fillRect(px - s, py - s, 2 * s, 2 * s);
  if (Math.floor(t * 3) % 2 === 0) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(px + s, py - 3 * s, s, s);
  }
}
