/**
 * The disguised mimic: the very chest sprite real chests use, so only its movement gives it away.
 * Real chests bob; this one holds still, then parts its lid on a row of teeth.
 */
/** Art rows from the top of the 16 px chest sprite that belong to the lid. */
export const LID_ROWS = 8;
/** Art px the lid lifts at the height of a breath. */
export const LID_GAPE = 3;

/** Whole art px the lid is lifted for a twitch amount 0..1. Pure. */
export function lidLift(twitch: number): number {
  return Math.round(Math.max(0, Math.min(1, twitch)) * LID_GAPE);
}

/** Draw the chest at tile corner (dx, dy), `ts` screen px wide, its lid lifted `lift` art px. */
export function drawDisguise(ctx: CanvasRenderingContext2D, chest: CanvasImageSource, dx: number, dy: number, ts: number, lift: number): void {
  const u = ts / 16;
  if (lift <= 0) {
    ctx.drawImage(chest, 0, 0, 16, 16, dx, dy, ts, ts);
    return;
  }
  ctx.drawImage(chest, 0, LID_ROWS, 16, 16 - LID_ROWS, dx, dy + LID_ROWS * u, ts, (16 - LID_ROWS) * u);
  // The dark mouth in the gap, with teeth hanging from the lid and rising from the rim.
  ctx.fillStyle = '#1a0508';
  ctx.fillRect(dx + 2 * u, dy + (LID_ROWS - lift) * u, 12 * u, lift * u);
  ctx.fillStyle = '#fff6e0';
  for (let x = 3; x < 13; x += 3) {
    ctx.fillRect(dx + x * u, dy + (LID_ROWS - lift) * u, u, u);
    if (lift > 1) ctx.fillRect(dx + (x + 1) * u, dy + (LID_ROWS - 1) * u, u, u);
  }
  ctx.drawImage(chest, 0, 0, 16, LID_ROWS, dx, dy - lift * u, ts, LID_ROWS * u);
}
