import { describe, expect, it } from 'vitest';
import { ENEMIES, makeEnemy, spawnableKinds, stepEnemy } from '../src/sim/enemies';
import { Game, NO_CONTROLS, FIXED_DT } from '../src/sim/game';
import { B } from '../src/sim/biomes';
import { SPLIT, breaksApart, flingPiece, pieceHarmless } from '../src/sim/split';
import { T } from '../src/sim/tiles';

/** A sealed flat hall deep under the pad, with the suit standing well to the left of the foe. */
function hall(): { g: Game; x: number; y: number } {
  const g = new Game();
  const x = g.world.padX + 20;
  const y = g.world.padY + 40;
  for (let dx = -14; dx <= 14; dx++) for (let dy = -5; dy <= 0; dy++) g.world.set(x + dx, y + dy, dy === 0 ? T.METAL : T.AIR);
  g.body.x = x - 9;
  g.body.y = y;
  return { g, x, y };
}

describe('scrap heap', () => {
  it('lives only in the Rust Wastes; loose bolts never spawn on their own', () => {
    expect(spawnableKinds(40, B.WASTES)).toContain('heap');
    expect(spawnableKinds(40, B.JUNGLE)).not.toContain('heap');
    expect(spawnableKinds(40, B.WASTES)).not.toContain('bolt');
    expect(ENEMIES.bolt.loot).toEqual([]);
    expect(SPLIT.pop).toBeGreaterThanOrEqual(0.4);
    expect(SPLIT.guard).toBeLessThan(SPLIT.pop);
  });

  it('breaks into two flying bolts when a blade finishes it', () => {
    const { g, x, y } = hall();
    const heap = makeEnemy(900, 'heap', x + 0.5, y, 0);
    g.enemies = [heap];
    g.damageEnemy(heap, 99, 1, 'melee');
    for (let i = 0; i < 20; i++) g.step(FIXED_DT, NO_CONTROLS);
    const bolts = g.enemies.filter((e) => e.kind === 'bolt');
    expect(bolts).toHaveLength(SPLIT.pieces);
    expect(g.enemies.some((e) => e.kind === 'heap')).toBe(false);
    expect(Math.sign(bolts[0].x - bolts[1].x)).not.toBe(0);
    expect(new Set(bolts.map((e) => e.id)).size).toBe(2);
  });

  it('leaves nothing when a blast finishes it', () => {
    const { g, x, y } = hall();
    const heap = makeEnemy(900, 'heap', x + 0.5, y, 0);
    g.enemies = [heap];
    g.damageEnemy(heap, 99, 1, 'blast');
    for (let i = 0; i < 20; i++) g.step(FIXED_DT, NO_CONTROLS);
    expect(g.enemies.some((e) => e.kind === 'bolt' || e.kind === 'heap')).toBe(false);
  });

  it('a blast that only wounds does not stop a later blade kill from splitting it', () => {
    const heap = makeEnemy(1, 'heap', 0, 0, 0);
    const { g } = hall();
    g.damageEnemy(heap, 5, 1, 'blast');
    heap.iframes = 0;
    g.damageEnemy(heap, 99, 1, 'melee');
    expect(breaksApart(heap)).toBe(true);
  });

  it('the same swing cannot hit a fresh piece, and a tumbling piece cannot bite', () => {
    const { g, x, y } = hall();
    const piece = makeEnemy(901, 'bolt', x + 0.5, y - 0.2, 0);
    flingPiece(piece, 1);
    const hp = piece.hp;
    g.damageEnemy(piece, 99, 1, 'melee');
    expect(piece.hp).toBe(hp);
    expect(pieceHarmless(piece)).toBe(true);
    g.enemies = [piece];
    g.body.x = piece.x;
    g.body.y = y;
    const suit = g.hp;
    for (let t = 0; t < SPLIT.pop * 0.5; t += FIXED_DT) g.step(FIXED_DT, NO_CONTROLS);
    expect(g.hp).toBe(suit);
  });

  it('a tumbling piece lands, settles and then starts scurrying', () => {
    const { g, x, y } = hall();
    const piece = makeEnemy(901, 'bolt', x + 0.5, y - 0.2, 0);
    flingPiece(piece, 1);
    for (let t = 0; t < SPLIT.pop + 0.4; t += FIXED_DT) stepEnemy(g.world, piece, FIXED_DT, x - 4, y);
    expect(pieceHarmless(piece)).toBe(false);
    expect(piece.y).toBeCloseTo(y, 1);
    expect(piece.x).toBeGreaterThan(x + 0.5);
  });
});
