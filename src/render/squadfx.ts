/** The hunting-pair tag: two linked rings over each partner while both live. Render only. */
export const SQUAD_COLOR = '#9fe8ff';

/** `x` is the centre, `y` the creature's head, `s` the pixel size. */
export function drawSquadTag(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, t: number): void {
  const top = Math.round(y - 12 * s + Math.sin(t * 3) * s);
  const px = Math.round(x);
  // Two 5x5 pixel rings sharing one column, dark outline first so they read on any wall.
  const ring = (ox: number, grow: number): void => {
    ctx.fillRect(px + (ox + 1 - grow) * s, top - grow * s, (3 + grow * 2) * s, (1 + grow * 2) * s);
    ctx.fillRect(px + (ox + 1 - grow) * s, top + (4 - grow) * s, (3 + grow * 2) * s, (1 + grow * 2) * s);
    ctx.fillRect(px + (ox - grow) * s, top + (1 - grow) * s, (1 + grow * 2) * s, (3 + grow * 2) * s);
    ctx.fillRect(px + (ox + 4 - grow) * s, top + (1 - grow) * s, (1 + grow * 2) * s, (3 + grow * 2) * s);
  };
  ctx.fillStyle = '#101420';
  ring(-4, 1);
  ring(0, 1);
  ctx.fillStyle = SQUAD_COLOR;
  ring(-4, 0);
  ring(0, 0);
}
