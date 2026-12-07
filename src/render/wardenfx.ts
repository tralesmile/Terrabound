/** Warden telegraphs: the amber shape drawn is exactly the area the move will hit (sim/wardenmove.ts). */
import { SHARD_ANGLES, SHARD_HALF, WARDEN_FORMS, WAVE_BAND, type WardenForm } from '../sim/wardenmove';

/**
 * Draw one winding-up move. (x, feet) is the Warden's feet on screen, `h` its height in pixels,
 * `ts` the tile size, `k` the wind-up share 0..1 (the inner fill reaches the edge as it lands).
 */
export function drawWardenMove(ctx: CanvasRenderingContext2D, form: WardenForm, x: number, feet: number, h: number, ts: number, u: number, k: number): void {
  const reach = WARDEN_FORMS[form].reach * ts;
  const edge = `rgba(255,190,60,${0.35 + 0.5 * k})`;
  ctx.save();
  ctx.strokeStyle = edge;
  ctx.fillStyle = `rgba(255,190,60,${0.08 + 0.12 * k})`;
  ctx.lineWidth = Math.max(2, u * 0.3);
  if (form === 'wave') {
    const top = feet - WAVE_BAND.up * ts;
    const tall = (WAVE_BAND.up + WAVE_BAND.down) * ts;
    ctx.fillRect(x - reach, top, reach * 2, tall);
    ctx.strokeRect(x - reach, top, reach * 2, tall);
    // Flame teeth march out from the Warden to the ends as the wave builds.
    ctx.fillStyle = edge;
    const n = Math.floor((reach * k) / ts);
    for (let i = 1; i <= n; i++) {
      for (const side of [-1, 1]) {
        const fx = x + side * i * ts;
        ctx.beginPath();
        ctx.moveTo(fx - ts * 0.25, feet);
        ctx.lineTo(fx, top);
        ctx.lineTo(fx + ts * 0.25, feet);
        ctx.fill();
      }
    }
  } else if (form === 'shards') {
    ctx.translate(x, feet - h / 2);
    for (const a of SHARD_ANGLES) {
      ctx.save();
      ctx.rotate(-a);
      ctx.fillRect(0, -SHARD_HALF * ts, reach, SHARD_HALF * 2 * ts);
      ctx.strokeRect(0, -SHARD_HALF * ts, reach, SHARD_HALF * 2 * ts);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(reach * k, 0);
      ctx.stroke();
      ctx.restore();
    }
  } else {
    const y = feet - h / 2;
    // Spore rings are dotted: the cloud that follows stays where this was.
    if (form === 'spore') ctx.setLineDash([u * 1.2, u * 0.8]);
    ctx.beginPath();
    ctx.arc(x, y, reach, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, reach * k, 0, Math.PI * 2);
    ctx.stroke();
    if (form === 'chill') {
      // Frost spokes biting inward: this one takes battery.
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(a) * reach, y + Math.sin(a) * reach);
        ctx.lineTo(x + Math.cos(a) * reach * 0.8, y + Math.sin(a) * reach * 0.8);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}
