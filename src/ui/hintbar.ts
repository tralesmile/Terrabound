/**
 * First-minute controls as keycap chips on a dark strip, instead of one long line of text over the
 * terrain. Layout is pure so it can be tested; ui.ts only draws it.
 */
export type HintId = 'move' | 'jump' | 'dig' | 'build' | 'tools' | 'blocks' | 'pack' | 'use' | 'menu';

export interface Hint {
  id: HintId;
  key: string;
  label: string;
}

/** Seconds of play the strip stays up, and how long it takes to fade at the end. */
export const HINT_TIME = 40;
export const HINT_FADE = 4;

export function hintAlpha(playTime: number): number {
  return Math.max(0, Math.min(1, (HINT_TIME - playTime) / HINT_FADE));
}

/** How many separate uses show that a control is known; its chip then leaves the strip. */
export const HINT_NEED: Record<HintId, number> = { move: 3, jump: 3, dig: 3, build: 2, tools: 2, blocks: 2, pack: 1, use: 1, menu: 1 };
/** Seconds a learned chip takes to fade out. */
export const HINT_DROP = 0.8;

/** Counts the controls the player has used this session, so the strip only lists what is still new. */
export class HintLearn {
  private uses: Partial<Record<HintId, number>> = {};
  private age: Partial<Record<HintId, number>> = {};
  private down: Partial<Record<HintId, boolean>> = {};

  use(id: HintId): void {
    this.uses[id] = (this.uses[id] ?? 0) + 1;
  }

  /** A held control (movement, digging): one use per fresh press, not one per frame. */
  held(id: HintId, on: boolean): void {
    if (on && !this.down[id]) this.use(id);
    this.down[id] = on;
  }

  tick(dt: number): void {
    for (const id of Object.keys(this.uses) as HintId[]) if ((this.uses[id] ?? 0) >= HINT_NEED[id]) this.age[id] = (this.age[id] ?? 0) + dt;
  }

  alpha(id: HintId): number {
    return Math.max(0, 1 - (this.age[id] ?? 0) / HINT_DROP);
  }

  left(hints: Hint[]): Hint[] {
    return hints.filter((h) => this.alpha(h.id) > 0);
  }
}

/** Keyboard and mouse hints, most important first (narrow screens drop from the end). */
export function deskHints(k: { left: string; right: string; jump: string; inventory: string; interact: string }): Hint[] {
  return [
    { id: 'move', key: `${k.left} ${k.right}`, label: 'move' },
    { id: 'jump', key: k.jump, label: 'jump' },
    { id: 'dig', key: 'CLICK', label: 'dig' },
    { id: 'build', key: 'R-CLICK', label: 'build' },
    { id: 'tools', key: '1-5', label: 'tools' },
    { id: 'blocks', key: '6-0', label: 'blocks' },
    { id: 'pack', key: k.inventory, label: 'pack' },
    { id: 'use', key: k.interact, label: 'use' },
  ];
}

/** The same strip while a controller is in use. */
export function padHints(): Hint[] {
  return [
    { id: 'move', key: 'STICK', label: 'move' },
    { id: 'jump', key: 'A', label: 'jump' },
    { id: 'dig', key: 'RT', label: 'dig' },
    { id: 'build', key: 'LT', label: 'build' },
    { id: 'tools', key: 'RB', label: 'tool' },
    { id: 'blocks', key: 'LB', label: 'wheel' },
    { id: 'pack', key: 'Y', label: 'pack' },
    { id: 'use', key: 'X', label: 'use' },
    { id: 'menu', key: 'START', label: 'menu' },
  ];
}

export interface HintChip extends Hint {
  x: number;
  keyW: number;
}

/**
 * Lay the hints out in one centred row no wider than `maxW`. `measure` is text width at the chip font,
 * `u` the HUD unit. Trailing hints that do not fit are dropped.
 */
export function layoutHints(hints: Hint[], measure: (s: string) => number, centre: number, maxW: number, u: number): { x: number; w: number; chips: HintChip[] } {
  const pad = u * 0.35;
  const gap = u * 0.8;
  const sized = hints.map((h) => {
    const keyW = measure(h.key) + pad * 2;
    return { ...h, keyW, w: keyW + pad + measure(h.label) };
  });
  const total = (n: number): number => sized.slice(0, n).reduce((a, c) => a + c.w, 0) + gap * Math.max(0, n - 1) + pad * 2;
  let n = sized.length;
  while (n > 0 && total(n) > maxW) n--;
  const w = n ? total(n) : 0;
  let x = centre - w / 2 + pad;
  const chips = sized.slice(0, n).map((c) => {
    const chip = { id: c.id, key: c.key, label: c.label, keyW: c.keyW, x };
    x += c.w + gap;
    return chip;
  });
  return { x: centre - w / 2, w, chips };
}
