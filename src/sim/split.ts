/**
 * The scrap heap (P12-B, Rust Wastes native): a slow walking junk pile. Break it with a blade or a bolt
 * and it falls apart into two quick loose bolts; finish it with a blast and nothing is left to chase.
 * So a bomb or a planted charge earns its craft cost. Fair by design: the pieces fly apart first and
 * cannot hurt while they tumble, and they drop nothing (the heap's loot already fell). Pure, deterministic.
 */
import type { Enemy } from './enemies';

export const SPLIT = {
  pieces: 2,
  /** Seconds a fresh piece tumbles: no biting (above the 0.4 s telegraph rule). */
  pop: 0.7,
  /** Seconds it cannot be hit, so the swing that broke the heap does not mow the pieces too. */
  guard: 0.3,
  flingX: 5,
  flingY: 9,
} as const;

/** Does this death break into pieces? A blast leaves nothing behind. */
export function breaksApart(heap: Enemy): boolean {
  return heap.hp <= 0 && heap.smashed !== true;
}

/** Fling a fresh piece out to one side (side is -1 or 1). */
export function flingPiece(piece: Enemy, side: number): void {
  piece.dir = side;
  piece.vx = side * SPLIT.flingX;
  piece.vy = -SPLIT.flingY;
  piece.popT = SPLIT.pop;
  piece.iframes = SPLIT.guard;
}

/** A piece still in the air from the break-up is harmless. */
export function pieceHarmless(e: Enemy): boolean {
  return (e.popT ?? 0) > 0;
}
