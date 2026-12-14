/** Sandworm effects (render only): the ripple over a buried worm, the bulge before a lunge and the long body trailing a leap. */

/** Gravity of the sim's lunge arc (tiles/s^2): the trail is read back along it. */
const G = 42;
/** Seconds between trail segments, and how many. */
export const WORM_TRAIL = { step: 0.024, n: 6 } as const;

/** Canvas rotation for a sprite flying at (vx, vy), for art mirrored when vx < 0. Pure. */
export function wormTilt(vx: number, vy: number): number {
  return Math.atan2(vy, Math.abs(vx) + 2) * (vx < 0 ? -1 : 1);
}

/** Where the body was `n` segments ago on its arc, as tile offsets from the head. Pure. */
export function wormTrail(vx: number, vy: number, n: number = WORM_TRAIL.n): { dx: number; dy: number; r: number }[] {
  const out: { dx: number; dy: number; r: number }[] = [];
  for (let i = 1; i <= n; i++) {
    const t = i * WORM_TRAIL.step;
    out.push({ dx: -vx * t, dy: -vy * t + 0.5 * G * t * t, r: 0.31 - i * 0.032 });
  }
  return out;
}

/** Ringed segments behind the head, far end first. (x, y) is the body's middle on screen, `ts` a tile in px. */
export function drawWormBody(ctx: CanvasRenderingContext2D, x: number, y: number, ts: number, u: number, vx: number, vy: number): void {
  const parts = wormTrail(vx, vy);
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    const cx = x + p.dx * ts;
    const cy = y + p.dy * ts;
    const r = p.r * ts;
    for (const [color, k, lift] of [['#161a24', 1, 0], ['#b0566a', 0.82, 0], ['#e89a8a', 0.4, -0.3]] as const) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(cx, cy + lift * r, Math.max(u, r * k), 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/** A sandy hump with flying grains over a buried worm; `share` > 0 swells it and rims it amber (about to lunge). */
export function drawSandWake(ctx: CanvasRenderingContext2D, x: number, y: number, ts: number, u: number, t: number, id: number, share: number): void {
  const half = (0.55 + share * 0.45) * ts;
  const high = (0.18 + share * 0.42) * ts;
  const shake = share > 0 ? Math.round(Math.sin(t * 40 + id) * u * share) : 0;
  ctx.save();
  ctx.globalAlpha = 0.95;
  ctx.fillStyle = '#e8b870';
  ctx.strokeStyle = share > 0 ? '#ffb02a' : '#7a4a2a';
  ctx.lineWidth = share > 0 ? 2 * u : u;
  ctx.beginPath();
  ctx.moveTo(x - half + shake, y);
  ctx.quadraticCurveTo(x + shake, y - high * 2, x + half + shake, y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Wind ripples on the hump, like the sand around it.
  ctx.fillStyle = '#c98a50';
  for (let i = 1; i <= 2; i++) {
    const w = half * (1 - i * 0.3);
    ctx.fillRect(Math.round(x - w + shake), Math.round(y - (high * i) / 3), Math.round(w * 2), u);
  }
  // Grains spray up, faster and higher as the lunge nears.
  for (let i = 0; i < 10; i++) {
    const k = (t * (1.6 + share * 2) + i * 0.29 + id * 0.11) % 1;
    const ox = Math.sin(i * 2.7 + id) * half;
    ctx.globalAlpha = 1 - k;
    ctx.fillStyle = i % 3 === 0 ? '#ffe2a8' : '#c98a50';
    const p = (i % 2 === 0 ? 2 : 1) * u;
    ctx.fillRect(Math.round(x + ox * (1 + k * 0.4)), Math.round(y - high * 0.6 - k * (0.4 + share) * ts), p, p);
  }
  ctx.restore();
}
