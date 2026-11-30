/**
 * Dead-machine light in the deep layers: faint motifs on natural cave back walls that carry a slow
 * pulse, so dim caves near the lamp read as places instead of flat black. Circuit gets board traces,
 * Plasma gets veins, the Core gets ember cracks. They only show where some light already reaches
 * (never in full dark) and fade out in bright light. Pure data and timing; renderer.ts draws it.
 */
import { hash2 } from '../sim/rng';

export const TRACE = {
  /** Share of eligible wall cells that carry a motif. */
  density: 0.2,
  /** Light level range (lightmap levels): full strength in the dim band, gone in bright light. */
  fadeIn: 6,
  fadeOut: 40,
  gone: 72,
  maxAlpha: 0.5,
} as const;

export interface Trace {
  /** Art-pixel rects inside a 16x16 tile. */
  rects: readonly (readonly [number, number, number, number])[];
  /** The bright node the pulse lingers on. */
  node: readonly [number, number];
}


/** Board traces: straight runs with one right-angle turn, ending in a solder pad. */
const CIRCUIT: readonly Trace[] = [
  { rects: [[0, 4, 9, 1], [8, 4, 1, 8], [9, 11, 4, 1]], node: [13, 11] },
  { rects: [[3, 0, 1, 7], [3, 7, 9, 1], [11, 7, 1, 9]], node: [3, 7] },
  { rects: [[0, 12, 6, 1], [5, 6, 1, 6], [5, 6, 11, 1]], node: [5, 12] },
  { rects: [[12, 0, 1, 10], [4, 10, 9, 1]], node: [4, 10] },
];
/** Plasma veins: a stepping diagonal. */
const PLASMA: readonly Trace[] = [
  { rects: [[1, 13, 3, 1], [4, 11, 2, 2], [6, 9, 3, 1], [9, 6, 1, 3], [10, 5, 3, 1], [13, 3, 2, 1]], node: [9, 8] },
  { rects: [[2, 2, 2, 1], [4, 3, 1, 3], [5, 6, 3, 1], [8, 7, 1, 3], [9, 10, 4, 1], [13, 11, 1, 3]], node: [8, 7] },
];
/** Core ember cracks: short jagged splits. */
const CORE: readonly Trace[] = [
  { rects: [[6, 2, 1, 3], [7, 5, 1, 2], [6, 7, 1, 3], [7, 10, 2, 1], [9, 11, 1, 3], [8, 7, 3, 1]], node: [7, 6] },
  { rects: [[2, 8, 3, 1], [5, 9, 2, 1], [7, 8, 3, 1], [10, 7, 1, 1], [11, 6, 3, 1], [7, 9, 1, 3]], node: [7, 8] },
];

const STYLE: readonly ({ shapes: readonly Trace[]; color: string; node: string; speed: number } | null)[] = [
  null,
  { shapes: CIRCUIT, color: '#2fbf78', node: '#a6ffd0', speed: 1.5 },
  { shapes: PLASMA, color: '#9a55d6', node: '#eab8ff', speed: 1.1 },
  { shapes: CORE, color: '#c4502c', node: '#ffb27a', speed: 0.7 },
];

export const traceStyle = (layer: number): { color: string; node: string } | null => STYLE[layer] ?? null;

/** The motif on this wall cell, or null (most cells, and every cell of the Scrap layer). */
export function traceAt(tx: number, ty: number, layer: number): Trace | null {
  const s = STYLE[layer];
  if (!s || hash2(tx, ty, 131) >= TRACE.density) return null;
  return s.shapes[Math.floor(hash2(tx, ty, 137) * s.shapes.length)] ?? null;
}

/** Strength from the light on the cell: 0 in full dark and in bright light, 1 in the dim band. */
export function traceLight(level: number): number {
  if (level <= 0 || level >= TRACE.gone) return 0;
  if (level < TRACE.fadeIn) return level / TRACE.fadeIn;
  if (level <= TRACE.fadeOut) return 1;
  return (TRACE.gone - level) / (TRACE.gone - TRACE.fadeOut);
}

/** 0.35..1: a slow wave of current travelling across the wall. */
export function tracePulse(tx: number, ty: number, layer: number, time: number): number {
  const speed = STYLE[layer]?.speed ?? 1;
  const wave = Math.max(0, Math.sin((tx + ty) * 0.45 - time * speed * 2));
  return 0.35 + 0.65 * wave * wave * wave;
}

