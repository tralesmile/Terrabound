/** The snatcher's tells: a pack mark over you while it crouches, and the bulging sack as it runs. */

/** A tied loot sack: flared neck, dark cord, round belly. */
const SACK = ['##    ##', ' ##  ## ', '  ----  ', '  ####  ', ' ###### ', '########', '########', ' ###### '];

/** The sack mark pulsing over the player while it crouches: "it wants your haul". */
export function drawPackMark(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, k: number, t: number): void {
  const left = Math.round(x - 4 * s);
  const top = Math.round(y - 4 * s) + Math.round(Math.sin(t * 10) * s * k);
  ctx.globalAlpha = 0.55 + 0.45 * k;
  // Dark outline first, then the amber warning body.
  for (const [pad, body, cord] of [
    [1, '#161a24', '#161a24'],
    [0, '#ffcf4a', '#8a4a20'],
  ] as const) {
    SACK.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] === ' ') continue;
        ctx.fillStyle = row[i] === '-' ? cord : body;
        ctx.fillRect(left + (i - pad) * s, top + (j - pad) * s, (1 + 2 * pad) * s, (1 + 2 * pad) * s);
      }
    });
  }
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
