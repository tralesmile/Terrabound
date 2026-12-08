/**
 * Detail for the Rust Wastes skyline: the ruined towers were flat cut-outs. Each near tower now has
 * floor bands, a lit edge on the side facing the sun or moon, sometimes a bare girder frame above the
 * roof or a blast hole you can see the sky through, and a haze band separates the two depth layers.
 * `towerDetail` is pure (same slot, same ruin).
 */
import { hash2 } from '../sim/rng';
import type { TowerShape } from './decor';

export interface TowerDetail {
  /** Floor band heights above the ground (tiles), each with the span it crosses. */
  floors: { x: number; y: number; w: number }[];
  /** Open steel frame standing on the roof, or null. */
  girder: { x: number; y: number; w: number; h: number } | null;
  /** Blast hole through the main body (tiles, y up from the ground), or null. */
  breach: { x: number; y: number; w: number; h: number } | null;
}

export const FLOOR_GAP = 1.1;

/** Torn outline of a blast hole, as shares of its box (x right, y up). */
const BREACH_OUTLINE: readonly (readonly [number, number])[] = [
  [0, 0.45], [0.18, 0.62], [0.12, 0.9], [0.4, 0.78], [0.55, 1], [0.68, 0.72], [0.95, 0.8], [0.82, 0.5], [1, 0.22], [0.66, 0.26], [0.55, 0], [0.34, 0.24], [0.1, 0.12],
];

export function towerDetail(i: number, shape: TowerShape): TowerDetail {
  const body = shape.rects[0];
  const upper = shape.rects[1];
  const floors: TowerDetail['floors'] = [];
  for (const r of [body, upper]) {
    for (let y = r.y + FLOOR_GAP; y < r.y + r.h - 0.3; y += FLOOR_GAP) floors.push({ x: r.x, y, w: r.w });
  }
  const roof = upper.y + upper.h;
  // Only a bare roof gets a frame (a mast or a stub already stands on the others).
  const girder = shape.rects.length === 2 && hash2(i, 20, 3) < 0.7 ? { x: upper.x, y: roof, w: upper.w, h: 0.9 + hash2(i, 21, 3) * 0.9 } : null;
  let breach: TowerDetail['breach'] = null;
  if (body.h >= 3 && hash2(i, 22, 3) < 0.45) {
    const w = body.w * (0.3 + hash2(i, 23, 3) * 0.25);
    const h = 0.7 + hash2(i, 24, 3) * 0.6;
    breach = { x: 0.15 + hash2(i, 25, 3) * (body.w - w - 0.3), y: 1.5 + hash2(i, 26, 3) * (body.h - h - 1.5), w, h };
  }
  return { floors, girder, breach };
}

export interface TowerInk {
  /** Floor shadow, sunlit edge and the sky seen through a hole. */
  floor: string;
  lit: string;
  hole: string;
}

/** Draw one tower's detail over its silhouette. `x` = left edge, `base` = ground line, px. */
export function drawTowerDetail(
  ctx: CanvasRenderingContext2D, shape: TowerShape, d: TowerDetail, x: number, base: number, ts: number, u: number,
  ink: TowerInk, silhouette: string, litLeft: boolean,
): void {
  const px = (v: number): number => Math.round(x + v * ts);
  const py = (v: number): number => Math.round(base - v * ts);
  const line = Math.max(1, Math.round(u));
  ctx.fillStyle = ink.floor;
  for (const f of d.floors) ctx.fillRect(px(f.x), py(f.y), Math.round(f.w * ts), line);
  ctx.fillStyle = ink.lit;
  for (const r of [shape.rects[0], shape.rects[1]]) {
    ctx.fillRect(litLeft ? px(r.x) : px(r.x + r.w) - line * 2, py(r.y + r.h), line * 2, Math.round(r.h * ts));
    ctx.fillRect(px(r.x), py(r.y + r.h), Math.round(r.w * ts), line);
  }
  const b = d.breach;
  if (b) {
    // A ragged hole with torn edges, and the floor it cut through still hanging across it.
    ctx.fillStyle = ink.hole;
    ctx.beginPath();
    BREACH_OUTLINE.forEach(([hx, hy], n) => (n === 0 ? ctx.moveTo(px(b.x + hx * b.w), py(b.y + hy * b.h)) : ctx.lineTo(px(b.x + hx * b.w), py(b.y + hy * b.h))));
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = silhouette;
    ctx.lineWidth = line;
    ctx.beginPath();
    ctx.moveTo(px(b.x), py(b.y + b.h * 0.55));
    ctx.lineTo(px(b.x + b.w * 0.65), py(b.y + b.h * 0.35));
    ctx.stroke();
  }
  const g = d.girder;
  if (g) {
    ctx.fillStyle = silhouette;
    const bar = line * 2;
    ctx.fillRect(px(g.x), py(g.y + g.h), bar, Math.round(g.h * ts));
    ctx.fillRect(px(g.x + g.w * 0.55), py(g.y + g.h * 0.7), bar, Math.round(g.h * 0.7 * ts));
    ctx.fillRect(px(g.x), py(g.y + g.h * 0.65), Math.round(g.w * 0.75 * ts), bar);
    ctx.strokeStyle = silhouette;
    ctx.lineWidth = line;
    ctx.beginPath();
    ctx.moveTo(px(g.x), py(g.y));
    ctx.lineTo(px(g.x + g.w * 0.55), py(g.y + g.h * 0.65));
    ctx.stroke();
  }
}
